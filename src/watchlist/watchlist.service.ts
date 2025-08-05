import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Watchlist } from './entities/watchlist.entity';
import { Movie } from '../movies/entities/movie.entity';
import { User } from '../users/entities/user.entity';
import { CreateWatchlistDto } from './dto/create-watchlist.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class WatchlistService {
  constructor(
    @InjectRepository(Watchlist)
    private watchlistRepository: Repository<Watchlist>,
    @InjectRepository(Movie)
    private movieRepository: Repository<Movie>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async addToWatchlist(createWatchlistDto: CreateWatchlistDto, userId: number): Promise<Watchlist> {
    const { movieId } = createWatchlistDto;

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

    // Check if movie is already in watchlist
    const existingEntry = await this.watchlistRepository.findOne({
      where: { user: { id: userId }, movie: { id: movieId } },
    });

    if (existingEntry) {
      throw new ConflictException('Movie is already in watchlist');
    }

    const watchlistEntry = this.watchlistRepository.create({
      user,
      movie,
    });

    return this.watchlistRepository.save(watchlistEntry);
  }

  async getUserWatchlist(userId: number, paginationDto: PaginationDto): Promise<{ watchlist: Watchlist[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20 } = paginationDto;

    const [watchlist, total] = await this.watchlistRepository.findAndCount({
      where: { user: { id: userId } },
      relations: ['movie', 'movie.genres'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { watchlist, total, page, limit };
  }

  async removeFromWatchlist(movieId: number, userId: number): Promise<void> {
    const watchlistEntry = await this.watchlistRepository.findOne({
      where: { user: { id: userId }, movie: { id: movieId } },
    });

    if (!watchlistEntry) {
      throw new NotFoundException('Movie not found in watchlist');
    }

    await this.watchlistRepository.remove(watchlistEntry);
  }
}