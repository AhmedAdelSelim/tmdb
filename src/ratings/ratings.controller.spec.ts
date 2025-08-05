import { Test, TestingModule } from '@nestjs/testing';
import { RatingsController } from './ratings.controller';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';

describe('RatingsController', () => {
  let controller: RatingsController;
  let ratingsService: jest.Mocked<RatingsService>;

  const mockRating = {
    id: 1,
    rating: 8.5,
    user: { id: 1, email: 'test@example.com', username: 'testuser' },
    movie: { id: 1, title: 'Test Movie' },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRequest = {
    user: { id: 1, email: 'test@example.com', username: 'testuser' },
  };

  beforeEach(async () => {
    const mockRatingsService = {
      create: jest.fn(),
      findUserRatings: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RatingsController],
      providers: [
        {
          provide: RatingsService,
          useValue: mockRatingsService,
        },
      ],
    }).compile();

    controller = module.get<RatingsController>(RatingsController);
    ratingsService = module.get(RatingsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a rating', async () => {
      const createRatingDto: CreateRatingDto = {
        movieId: 1,
        rating: 8.5,
      };

      ratingsService.create.mockResolvedValue(mockRating as any);

      const result = await controller.create(createRatingDto, mockRequest as any);

      expect(ratingsService.create).toHaveBeenCalledWith(createRatingDto, 1);
      expect(result).toEqual(mockRating);
    });
  });

  describe('findMyRatings', () => {
    it('should return user ratings', async () => {
      const mockRatings = [mockRating];
      ratingsService.findUserRatings.mockResolvedValue(mockRatings as any);

      const result = await controller.findMyRatings(mockRequest as any);

      expect(ratingsService.findUserRatings).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockRatings);
    });
  });

  describe('update', () => {
    it('should update a rating', async () => {
      const updateRatingDto: UpdateRatingDto = { rating: 9.0 };
      const updatedRating = { ...mockRating, rating: 9.0 };

      ratingsService.update.mockResolvedValue(updatedRating as any);

      const result = await controller.update('1', updateRatingDto, mockRequest as any);

      expect(ratingsService.update).toHaveBeenCalledWith(1, updateRatingDto, 1);
      expect(result).toEqual(updatedRating);
    });
  });

  describe('remove', () => {
    it('should remove a rating', async () => {
      ratingsService.remove.mockResolvedValue(undefined);

      const result = await controller.remove('1', mockRequest as any);

      expect(ratingsService.remove).toHaveBeenCalledWith(1, 1);
      expect(result).toBeUndefined();
    });
  });
});