import { Test, TestingModule } from '@nestjs/testing';
import { WatchlistController } from './watchlist.controller';
import { WatchlistService } from './watchlist.service';
import { CreateWatchlistDto } from './dto/create-watchlist.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

describe('WatchlistController', () => {
  let controller: WatchlistController;
  let watchlistService: jest.Mocked<WatchlistService>;

  const mockWatchlistEntry = {
    id: 1,
    user: { id: 1, email: 'test@example.com', username: 'testuser' },
    movie: { id: 1, title: 'Test Movie' },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRequest = {
    user: { id: 1, email: 'test@example.com', username: 'testuser' },
  };

  beforeEach(async () => {
    const mockWatchlistService = {
      addToWatchlist: jest.fn(),
      getUserWatchlist: jest.fn(),
      removeFromWatchlist: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WatchlistController],
      providers: [
        {
          provide: WatchlistService,
          useValue: mockWatchlistService,
        },
      ],
    }).compile();

    controller = module.get<WatchlistController>(WatchlistController);
    watchlistService = module.get(WatchlistService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('addToWatchlist', () => {
    it('should add movie to watchlist', async () => {
      const createWatchlistDto: CreateWatchlistDto = { movieId: 1 };
      
      watchlistService.addToWatchlist.mockResolvedValue(mockWatchlistEntry as any);

      const result = await controller.addToWatchlist(createWatchlistDto, mockRequest as any);

      expect(watchlistService.addToWatchlist).toHaveBeenCalledWith(createWatchlistDto, 1);
      expect(result).toEqual(mockWatchlistEntry);
    });
  });

  describe('getMyWatchlist', () => {
    it('should return user watchlist', async () => {
      const paginationDto: PaginationDto = { page: 1, limit: 20 };
      const expectedResult = {
        watchlist: [{
          id: 1,
          user: {
            id: 1,
            email: 'test@example.com',
            username: 'testuser',
            password: 'hashedPassword',
            ratings: [],
            watchlist: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          movie: {
            id: 1,
            title: 'Test Movie',
            tmdbId: 123,
            overview: 'Test overview',
            releaseDate: new Date(),
            tmdbRating: 8.5,
            posterPath: '/test.jpg',
            backdropPath: '/test-backdrop.jpg',
            budget: 1000000,
            revenue: 2000000,
            runtime: 120,
            averageRating: 0,
            ratingCount: 0,
            genres: [],
            ratings: [],
            watchlistEntries: [], // Add this missing property
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        }],
        total: 1,
        page: 1,
        limit: 10,
      };
      
      watchlistService.getUserWatchlist.mockResolvedValue(expectedResult);
      
      const result = await controller.getMyWatchlist(paginationDto, mockRequest as any);

      expect(watchlistService.getUserWatchlist).toHaveBeenCalledWith(1, paginationDto);
      expect(result).toEqual(expectedResult);
    });
  });
});