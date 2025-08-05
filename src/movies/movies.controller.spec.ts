import { Test, TestingModule } from '@nestjs/testing';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { MovieQueryDto } from './dto/movie-query.dto';

describe('MoviesController', () => {
  let controller: MoviesController;
  let moviesService: jest.Mocked<MoviesService>;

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
    const mockMoviesService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      search: jest.fn(),
      importFromTmdb: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MoviesController],
      providers: [
        {
          provide: MoviesService,
          useValue: mockMoviesService,
        },
      ],
    }).compile();

    controller = module.get<MoviesController>(MoviesController);
    moviesService = module.get(MoviesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a movie', async () => {
      const createMovieDto: CreateMovieDto = {
        tmdbId: 123,
        title: 'Test Movie',
        overview: 'Test overview',
      };

      moviesService.create.mockResolvedValue(mockMovie as any);

      const result = await controller.create(createMovieDto);

      expect(moviesService.create).toHaveBeenCalledWith(createMovieDto);
      expect(result).toEqual(mockMovie);
    });
  });

  describe('findAll', () => {
    it('should return paginated movies', async () => {
      const movieQueryDto: MovieQueryDto = { page: 1, limit: 20 };
      const expectedResult = {
        movies: [mockMovie],
        total: 1,
        page: 1,
        limit: 20,
      };

      moviesService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll(movieQueryDto);

      expect(moviesService.findAll).toHaveBeenCalledWith({ page: 1, limit: 20 }, undefined);
      expect(result).toEqual(expectedResult);
    });

    it('should return paginated movies filtered by genre', async () => {
      const movieQueryDto: MovieQueryDto = { page: 1, limit: 20, genreId: 1 };
      const expectedResult = {
        movies: [mockMovie],
        total: 1,
        page: 1,
        limit: 20,
      };

      moviesService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll(movieQueryDto);

      expect(moviesService.findAll).toHaveBeenCalledWith({ page: 1, limit: 20 }, 1);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should return a movie by id', async () => {
      moviesService.findOne.mockResolvedValue(mockMovie as any);

      const result = await controller.findOne('1');

      expect(moviesService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockMovie);
    });
  });

  describe('search', () => {
    it('should return search results', async () => {
      const paginationDto: PaginationDto = { page: 1, limit: 20 };
      const query = 'test';
      const expectedResult = {
        movies: [mockMovie],
        total: 1,
        page: 1,
        limit: 20,
      };

      moviesService.search.mockResolvedValue(expectedResult);

      const result = await controller.search(query, paginationDto);

      expect(moviesService.search).toHaveBeenCalledWith(query, paginationDto);
      expect(result).toEqual(expectedResult);
    });
  });
});