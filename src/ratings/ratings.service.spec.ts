import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { Rating } from './entities/rating.entity';
import { Movie } from '../movies/entities/movie.entity';
import { User } from '../users/entities/user.entity';
import { MoviesService } from '../movies/movies.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';

describe('RatingsService', () => {
  let service: RatingsService;
  let ratingRepository: jest.Mocked<Repository<Rating>>;
  let movieRepository: jest.Mocked<Repository<Movie>>;
  let userRepository: jest.Mocked<Repository<User>>;
  let moviesService: jest.Mocked<MoviesService>;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    username: 'testuser',
    password: 'hashedpassword',
    ratings: [],
    watchlist: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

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
    averageRating: 8.0,
    ratingCount: 100,
    genres: [],
    ratings: [],
    watchlistEntries: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRating = {
    id: 1,
    rating: 8.5,
    user: mockUser,
    movie: mockMovie,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRatingRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      remove: jest.fn(),
    };

    const mockMovieRepository = {
      findOne: jest.fn(),
    };

    const mockUserRepository = {
      findOne: jest.fn(),
    };

    const mockMoviesService = {
      updateAverageRating: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RatingsService,
        {
          provide: getRepositoryToken(Rating),
          useValue: mockRatingRepository,
        },
        {
          provide: getRepositoryToken(Movie),
          useValue: mockMovieRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: MoviesService,
          useValue: mockMoviesService,
        },
      ],
    }).compile();

    service = module.get<RatingsService>(RatingsService);
    ratingRepository = module.get(getRepositoryToken(Rating));
    movieRepository = module.get(getRepositoryToken(Movie));
    userRepository = module.get(getRepositoryToken(User));
    moviesService = module.get(MoviesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createRatingDto: CreateRatingDto = {
      movieId: 1,
      rating: 8.5,
    };

    it('should create a new rating', async () => {
      movieRepository.findOne.mockResolvedValue(mockMovie as any);
      userRepository.findOne.mockResolvedValue(mockUser as any);
      ratingRepository.findOne.mockResolvedValue(null);
      ratingRepository.create.mockReturnValue(mockRating as any);
      ratingRepository.save.mockResolvedValue(mockRating as any);

      const result = await service.create(createRatingDto, 1);

      expect(movieRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(userRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(ratingRepository.findOne).toHaveBeenCalledWith({
        where: { user: { id: 1 }, movie: { id: 1 } },
      });
      expect(moviesService.updateAverageRating).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockRating);
    });

    it('should throw NotFoundException when movie not found', async () => {
      movieRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createRatingDto, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when user not found', async () => {
      movieRepository.findOne.mockResolvedValue(mockMovie as any);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createRatingDto, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when user already rated the movie', async () => {
      movieRepository.findOne.mockResolvedValue(mockMovie as any);
      userRepository.findOne.mockResolvedValue(mockUser as any);
      ratingRepository.findOne.mockResolvedValue(mockRating as any);

      await expect(service.create(createRatingDto, 1)).rejects.toThrow(ConflictException);
    });
  });

  describe('findUserRatings', () => {
    it('should return user ratings', async () => {
      const mockRatings = [
        {
          id: 1,
          rating: 5,
          user: mockUser,
          movie: mockMovie,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      ratingRepository.find.mockResolvedValue(mockRatings as Rating[]);

      const result = await service.findUserRatings(1);

      expect(ratingRepository.find).toHaveBeenCalledWith({
        where: { user: { id: 1 } },
        relations: ['movie'],
      });
      expect(result).toEqual(mockRatings);
    });
  });
});