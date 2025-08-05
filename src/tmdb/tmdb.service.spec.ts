import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { TmdbService } from './tmdb.service';
import { of } from 'rxjs';

describe('TmdbService', () => {
  let service: TmdbService;
  let httpService: jest.Mocked<HttpService>;
  let configService: jest.Mocked<ConfigService>;

  const mockTmdbResponse = {
    data: {
      results: [
        {
          id: 123,
          title: 'Test Movie',
          overview: 'Test overview',
          release_date: '2023-01-01',
          vote_average: 8.5,
          poster_path: '/test-poster.jpg',
          backdrop_path: '/test-backdrop.jpg',
        },
      ],
      total_results: 1,
      total_pages: 1,
    },
  };

  beforeEach(async () => {
    const mockConfigService = {
      get: jest.fn().mockReturnValue('test-api-key'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TmdbService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<TmdbService>(TmdbService);
    // Remove the type annotation to fix the type error
    configService = module.get(ConfigService);

    // Mock axios directly
    jest.spyOn(service['axiosInstance'], 'get').mockImplementation();
  });

  describe('searchMovies', () => {
    it('should search movies from TMDB API', async () => {
      const query = 'test movie';
      const mockResponse = {
        data: {
          results: [
            {
              id: 123,
              title: 'Test Movie',
              overview: 'Test overview',
            },
          ],
        },
      };

      (service['axiosInstance'].get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await service.searchMovies(query);

      expect(service['axiosInstance'].get).toHaveBeenCalledWith('/search/movie', {
        params: { query, page: 1 },
      });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getMovieDetails', () => {
    it('should get movie details from TMDB API', async () => {
      const movieId = 123;
      const mockResponse = {
        data: {
          id: 123,
          title: 'Test Movie',
          overview: 'Test overview',
        },
      };

      (service['axiosInstance'].get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await service.getMovieDetails(movieId);

      expect(service['axiosInstance'].get).toHaveBeenCalledWith(`/movie/${movieId}`);
      expect(result).toEqual(mockResponse.data);
    });
  });
});