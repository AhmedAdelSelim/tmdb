import { Test, TestingModule } from '@nestjs/testing';
import { GenresController } from './genres.controller';
import { GenresService } from './genres.service';

describe('GenresController', () => {
  let controller: GenresController;
  let genresService: jest.Mocked<GenresService>;

  const mockGenre = {
    id: 1,
    name: 'Action',
    tmdbId: 28,
    movies: [],
  };

  beforeEach(async () => {
    const mockGenresService = {
      findAll: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GenresController],
      providers: [
        {
          provide: GenresService,
          useValue: mockGenresService,
        },
      ],
    }).compile();

    controller = module.get<GenresController>(GenresController);
    genresService = module.get(GenresService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all genres', async () => {
      const mockGenres = [mockGenre];
      genresService.findAll.mockResolvedValue(mockGenres as any);

      const result = await controller.findAll();

      expect(genresService.findAll).toHaveBeenCalled();
      expect(result).toEqual(mockGenres);
    });
  });

  describe('findOne', () => {
    it('should return a genre by id', async () => {
      genresService.findOne.mockResolvedValue(mockGenre as any);

      const result = await controller.findOne('1');

      expect(genresService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockGenre);
    });
  });
});