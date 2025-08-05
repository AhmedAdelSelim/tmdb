import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { NotFoundException } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { Movie } from './entities/movie.entity';
import { Genre } from '../genres/entities/genre.entity';
import { TmdbService } from '../tmdb/tmdb.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

describe('MoviesService', () => {
  let service: MoviesService;
  let movieRepository: jest.Mocked<Repository<Movie>>;
  let genreRepository: jest.Mocked<Repository<Genre>>;
  let tmdbService: jest.Mocked<TmdbService>;
  let cacheManager: jest.Mocked<any>;

  const mockMovie = {
    id: 1,
    tmdbId: 123,
    title: 'Test Movie',
    overview: 'Test overview',
    releaseDate: new Date('2023-01-01'),
    tmdbRating: 8.5,
    posterPath: '/test-poster.jpg',
    backdropPath: '/test-backdrop.jpg',
    budget: 1000000,
    revenue: 5000000,
    runtime: 120,
    averageRating: 0,
    ratingCount: 0,
    genres: [],
    ratings: [],
    watchlistEntries: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockMovieRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const mockGenreRepository = {
      findByIds: jest.fn(),
    };

    const mockTmdbService = {
      searchMovies: jest.fn(),
      getMovieDetails: jest.fn(),
    };

    const mockCacheManager = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MoviesService,
        {
          provide: getRepositoryToken(Movie),
          useValue: mockMovieRepository,
        },
        {
          provide: getRepositoryToken(Genre),
          useValue: mockGenreRepository,
        },
        {
          provide: TmdbService,
          useValue: mockTmdbService,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
      ],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
    movieRepository = module.get(getRepositoryToken(Movie));
    genreRepository = module.get(getRepositoryToken(Genre));
    tmdbService = module.get(TmdbService);
    cacheManager = module.get(CACHE_MANAGER);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new movie', async () => {
      const createMovieDto: CreateMovieDto = {
        tmdbId: 123,
        title: 'Test Movie',
        overview: 'Test overview',
      };

      movieRepository.create.mockReturnValue(mockMovie as any);
      movieRepository.save.mockResolvedValue(mockMovie as any);

      const result = await service.create(createMovieDto);

      expect(movieRepository.create).toHaveBeenCalledWith(createMovieDto);
      expect(movieRepository.save).toHaveBeenCalledWith(mockMovie);
      expect(result).toEqual(mockMovie);
    });
  });

  describe('findAll', () => {
    it('should return paginated movies from cache if available', async () => {
      const paginationDto: PaginationDto = { page: 1, limit: 20 };
      const cachedResult = {
        movies: [mockMovie],
        total: 1,
        page: 1,
        limit: 20,
      };

      cacheManager.get.mockResolvedValue(cachedResult);

      const result = await service.findAll(paginationDto);

      expect(cacheManager.get).toHaveBeenCalledWith('movies:1:20:all');
      expect(result).toEqual(cachedResult);
    });

    it('should fetch movies from database and cache result when not cached', async () => {
      const paginationDto: PaginationDto = { page: 1, limit: 20 };
      const queryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[mockMovie], 1]),
      };

      cacheManager.get.mockResolvedValue(null);
      movieRepository.createQueryBuilder.mockReturnValue(queryBuilder as any);

      const result = await service.findAll(paginationDto);

      expect(movieRepository.createQueryBuilder).toHaveBeenCalledWith('movie');
      expect(queryBuilder.leftJoinAndSelect).toHaveBeenCalledWith('movie.genres', 'genre');
      expect(queryBuilder.leftJoinAndSelect).toHaveBeenCalledWith('movie.ratings', 'rating');
      expect(cacheManager.set).toHaveBeenCalled();
      expect(result).toEqual({
        movies: [mockMovie],
        total: 1,
        page: 1,
        limit: 20,
      });
    });
  });

  describe('findOne', () => {
    it('should return movie from cache if available', async () => {
      cacheManager.get.mockResolvedValue(mockMovie);

      const result = await service.findOne(1);

      expect(cacheManager.get).toHaveBeenCalledWith('movie:1');
      expect(result).toEqual(mockMovie);
    });

    it('should fetch movie from database and cache it when not cached', async () => {
      cacheManager.get.mockResolvedValue(null);
      movieRepository.findOne.mockResolvedValue(mockMovie as any);

      const result = await service.findOne(1);

      expect(movieRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['genres', 'ratings'],
      });
      expect(cacheManager.set).toHaveBeenCalledWith('movie:1', mockMovie, 300);
      expect(result).toEqual(mockMovie);
    });

    it('should throw NotFoundException when movie not found', async () => {
      cacheManager.get.mockResolvedValue(null);
      movieRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update movie and invalidate cache', async () => {
      const updateMovieDto: UpdateMovieDto = { title: 'Updated Title' };
      const updatedMovie = { ...mockMovie, title: 'Updated Title' };

      cacheManager.get.mockResolvedValue(mockMovie);
      movieRepository.save.mockResolvedValue(updatedMovie as any);

      const result = await service.update(1, updateMovieDto);

      expect(movieRepository.save).toHaveBeenCalled();
      expect(cacheManager.del).toHaveBeenCalledWith('movie:1');
      expect(result.title).toBe('Updated Title');
    });
  });

  describe('updateAverageRating', () => {
    it('should update movie average rating and invalidate cache', async () => {
      const queryBuilder = {
        leftJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({
          averageRating: '8.5',
          ratingCount: '10',
        }),
      };

      movieRepository.createQueryBuilder.mockReturnValue(queryBuilder as any);
      movieRepository.update.mockResolvedValue({} as any);

      await service.updateAverageRating(1);

      expect(movieRepository.update).toHaveBeenCalledWith(1, {
        averageRating: 8.5,
        ratingCount: 10,
      });
      expect(cacheManager.del).toHaveBeenCalledWith('movie:1');
    });
  });
});