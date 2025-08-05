import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { WatchlistService } from './watchlist.service';
import { Watchlist } from './entities/watchlist.entity';
import { Movie } from '../movies/entities/movie.entity';
import { User } from '../users/entities/user.entity';
import { CreateWatchlistDto } from './dto/create-watchlist.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

describe('WatchlistService', () => {
  let service: WatchlistService;
  let watchlistRepository: jest.Mocked<Repository<Watchlist>>;
  let movieRepository: jest.Mocked<Repository<Movie>>;
  let userRepository: jest.Mocked<Repository<User>>;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    username: 'testuser',
    password: 'hashedpassword',
  };

  const mockMovie = {
    id: 1,
    tmdbId: 123,
    title: 'Test Movie',
    overview: 'Test overview',
  };

  const mockWatchlistEntry = {
    id: 1,
    user: mockUser,
    movie: mockMovie,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockWatchlistRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      remove: jest.fn(),
    };

    const mockMovieRepository = {
      findOne: jest.fn(),
    };

    const mockUserRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WatchlistService,
        {
          provide: getRepositoryToken(Watchlist),
          useValue: mockWatchlistRepository,
        },
        {
          provide: getRepositoryToken(Movie),
          useValue: mockMovieRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<WatchlistService>(WatchlistService);
    watchlistRepository = module.get(getRepositoryToken(Watchlist));
    movieRepository = module.get(getRepositoryToken(Movie));
    userRepository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('addToWatchlist', () => {
    const createWatchlistDto: CreateWatchlistDto = {
      movieId: 1,
    };

    it('should add movie to watchlist', async () => {
      movieRepository.findOne.mockResolvedValue(mockMovie as any);
      userRepository.findOne.mockResolvedValue(mockUser as any);
      watchlistRepository.findOne.mockResolvedValue(null);
      watchlistRepository.create.mockReturnValue(mockWatchlistEntry as any);
      watchlistRepository.save.mockResolvedValue(mockWatchlistEntry as any);

      const result = await service.addToWatchlist(createWatchlistDto, 1);

      expect(movieRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(userRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(watchlistRepository.findOne).toHaveBeenCalledWith({
        where: { user: { id: 1 }, movie: { id: 1 } },
      });
      expect(result).toEqual(mockWatchlistEntry);
    });

    it('should throw NotFoundException when movie not found', async () => {
      movieRepository.findOne.mockResolvedValue(null);

      await expect(service.addToWatchlist(createWatchlistDto, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when user not found', async () => {
      movieRepository.findOne.mockResolvedValue(mockMovie as any);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.addToWatchlist(createWatchlistDto, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when movie already in watchlist', async () => {
      movieRepository.findOne.mockResolvedValue(mockMovie as any);
      userRepository.findOne.mockResolvedValue(mockUser as any);
      watchlistRepository.findOne.mockResolvedValue(mockWatchlistEntry as any);

      await expect(service.addToWatchlist(createWatchlistDto, 1)).rejects.toThrow(ConflictException);
    });
  });

  describe('getUserWatchlist', () => {
    it('should return user watchlist with pagination', async () => {
      const paginationDto: PaginationDto = { page: 1, limit: 20 };
      const mockWatchlist = [mockWatchlistEntry];
      
      watchlistRepository.findAndCount.mockResolvedValue([mockWatchlist as any, 1]);

      const result = await service.getUserWatchlist(1, paginationDto);

      expect(watchlistRepository.findAndCount).toHaveBeenCalledWith({
        where: { user: { id: 1 } },
        relations: ['movie', 'movie.genres'],
        skip: 0,
        take: 20,
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual({
        watchlist: mockWatchlist,
        total: 1,
        page: 1,
        limit: 20,
      });
    });
  });
});