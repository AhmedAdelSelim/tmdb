import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { Movie } from '../movies/entities/movie.entity';
import { User } from '../users/entities/user.entity';
import { MoviesService } from '../movies/movies.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingRepository: Repository<Rating>,
    @InjectRepository(Movie)
    private movieRepository: Repository<Movie>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private moviesService: MoviesService,
  ) {}

  async create(createRatingDto: CreateRatingDto, userId: number): Promise<Rating> {
    const { movieId, rating } = createRatingDto;

    // Check if movie exists
    const movie = await this.movieRepository.findOne({ where: { id: movieId } });
    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    // Check if user exists
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user already rated this movie
    const existingRating = await this.ratingRepository.findOne({
      where: { user: { id: userId }, movie: { id: movieId } },
    });

    if (existingRating) {
      throw new ConflictException('User has already rated this movie');
    }

    const newRating = this.ratingRepository.create({
      rating,
      user,
      movie,
    });

    const savedRating = await this.ratingRepository.save(newRating);
    
    // Update movie average rating
    await this.moviesService.updateAverageRating(movieId);
    
    return savedRating;
  }

  async update(id: number, updateRatingDto: UpdateRatingDto, userId: number): Promise<Rating> {
    const rating = await this.ratingRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['movie'],
    });

    if (!rating) {
      throw new NotFoundException('Rating not found or unauthorized');
    }

    rating.rating = updateRatingDto.rating;
    const updatedRating = await this.ratingRepository.save(rating);
    
    // Update movie average rating
    await this.moviesService.updateAverageRating(rating.movie.id);
    
    return updatedRating;
  }

  async remove(id: number, userId: number): Promise<void> {
    const rating = await this.ratingRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['movie'],
    });

    if (!rating) {
      throw new NotFoundException('Rating not found or unauthorized');
    }

    const movieId = rating.movie.id;
    await this.ratingRepository.remove(rating);
    
    // Update movie average rating
    await this.moviesService.updateAverageRating(movieId);
  }

  async findUserRatings(userId: number): Promise<Rating[]> {
    return this.ratingRepository.find({
      where: { user: { id: userId } },
      relations: ['movie'],
    });
  }
}