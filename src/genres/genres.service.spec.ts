import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GenresService } from './genres.service';
import { Genre } from './entities/genre.entity';

describe('GenresService', () => {
  let service: GenresService;
  let genreRepository: jest.Mocked<Repository<Genre>>;

  const mockGenre = {
    id: 1,
    name: 'Action',
    tmdbId: 28,
    movies: [],
  };

  beforeEach(async () => {
    const mockGenreRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GenresService,
        {
          provide: getRepositoryToken(Genre),
          useValue: mockGenreRepository,
        },
      ],
    }).compile();

    service = module.get<GenresService>(GenresService);
    genreRepository = module.get(getRepositoryToken(Genre));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all genres', async () => {
      const mockGenres = [mockGenre];
      genreRepository.find.mockResolvedValue(mockGenres as any);

      const result = await service.findAll();

      expect(genreRepository.find).toHaveBeenCalled();
      expect(result).toEqual(mockGenres);
    });
  });

  describe('findOne', () => {
    it('should return a genre by id', async () => {
      genreRepository.findOne.mockResolvedValue(mockGenre as any);

      const result = await service.findOne(1);

      expect(genreRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toEqual(mockGenre);
    });
  });
});