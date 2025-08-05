import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Movie } from './entities/movie.entity';
import { Genre } from '../genres/entities/genre.entity';
import { TmdbService } from '../tmdb/tmdb.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private movieRepository: Repository<Movie>,
    @InjectRepository(Genre)
    private genreRepository: Repository<Genre>,
    private tmdbService: TmdbService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async create(createMovieDto: CreateMovieDto): Promise<Movie> {
    const movie = this.movieRepository.create(createMovieDto);
    return this.movieRepository.save(movie);
  }

  async findAll(paginationDto: PaginationDto, genreId?: number): Promise<{ movies: Movie[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20 } = paginationDto;
    const cacheKey = `movies:${page}:${limit}:${genreId || 'all'}`;
    
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      return cached as any;
    }

    const queryBuilder = this.movieRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.genres', 'genre')
      .leftJoinAndSelect('movie.ratings', 'rating');

    if (genreId) {
      queryBuilder.where('genre.id = :genreId', { genreId });
    }

    const [movies, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const result = { movies, total, page, limit };
    await this.cacheManager.set(cacheKey, result, 300); // Cache for 5 minutes
    
    return result;
  }

  async findOne(id: number): Promise<Movie> {
    const cacheKey = `movie:${id}`;
    const cached = await this.cacheManager.get(cacheKey);
    
    if (cached) {
      return cached as Movie;
    }

    const movie = await this.movieRepository.findOne({
      where: { id },
      relations: ['genres', 'ratings'],
    });

    if (!movie) {
      throw new NotFoundException(`Movie with ID ${id} not found`);
    }

    await this.cacheManager.set(cacheKey, movie, 300);
    return movie;
  }

  async update(id: number, updateMovieDto: UpdateMovieDto): Promise<Movie> {
    const movie = await this.findOne(id);
    Object.assign(movie, updateMovieDto);
    
    const updatedMovie = await this.movieRepository.save(movie);
    
    // Invalidate cache
    await this.cacheManager.del(`movie:${id}`);
    
    return updatedMovie;
  }

  async remove(id: number): Promise<void> {
    const movie = await this.findOne(id);
    await this.movieRepository.remove(movie);
    
    // Invalidate cache
    await this.cacheManager.del(`movie:${id}`);
  }

  async search(query: string, paginationDto: PaginationDto): Promise<{ movies: Movie[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20 } = paginationDto;
    
    const [movies, total] = await this.movieRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.genres', 'genre')
      .where('movie.title ILIKE :query', { query: `%${query}%` })
      .orWhere('movie.overview ILIKE :query', { query: `%${query}%` })
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { movies, total, page, limit };
  }

  async syncFromTmdb(): Promise<void> {
    // Sync popular movies from TMDB
    const popularMovies = await this.tmdbService.getPopularMovies();
    
    for (const tmdbMovie of popularMovies.results) {
      const existingMovie = await this.movieRepository.findOne({
        where: { tmdbId: tmdbMovie.id },
      });

      if (!existingMovie) {
        const movieDetails = await this.tmdbService.getMovieDetails(tmdbMovie.id);
        
        const movie = this.movieRepository.create({
          tmdbId: movieDetails.id,
          title: movieDetails.title,
          overview: movieDetails.overview,
          releaseDate: new Date(movieDetails.release_date),
          tmdbRating: movieDetails.vote_average,
          posterPath: movieDetails.poster_path,
          backdropPath: movieDetails.backdrop_path,
          budget: movieDetails.budget,
          revenue: movieDetails.revenue,
          runtime: movieDetails.runtime,
        });

        // Handle genres
        const genres = [];
        for (const genreData of movieDetails.genres) {
          let genre = await this.genreRepository.findOne({
            where: { tmdbId: genreData.id },
          });
          
          if (!genre) {
            genre = this.genreRepository.create({
              tmdbId: genreData.id,
              name: genreData.name,
            });
            genre = await this.genreRepository.save(genre);
          }
          
          genres.push(genre);
        }
        
        movie.genres = genres;
        await this.movieRepository.save(movie);
      }
    }
  }

  async updateAverageRating(movieId: number): Promise<void> {
    const result = await this.movieRepository
      .createQueryBuilder('movie')
      .leftJoin('movie.ratings', 'rating')
      .select('AVG(rating.rating)', 'averageRating')
      .addSelect('COUNT(rating.id)', 'ratingCount')
      .where('movie.id = :movieId', { movieId })
      .getRawOne();

    await this.movieRepository.update(movieId, {
      averageRating: parseFloat(result.averageRating) || 0,
      ratingCount: parseInt(result.ratingCount) || 0,
    });

    // Invalidate cache
    await this.cacheManager.del(`movie:${movieId}`);
  }
}