import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class TmdbService {
  private readonly axiosInstance: AxiosInstance;
  private readonly apiKey: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('TMDB_API_KEY');
    this.axiosInstance = axios.create({
      baseURL: this.configService.get<string>('TMDB_BASE_URL'),
      params: {
        api_key: this.apiKey,
      },
    });
  }

  async getPopularMovies(page: number = 1) {
    try {
      const response = await this.axiosInstance.get('/movie/popular', {
        params: { page },
      });
      return response.data;
    } catch (error) {
      throw new HttpException('Failed to fetch popular movies', HttpStatus.BAD_REQUEST);
    }
  }

  async getMovieDetails(movieId: number) {
    try {
      const response = await this.axiosInstance.get(`/movie/${movieId}`);
      return response.data;
    } catch (error) {
      throw new HttpException('Failed to fetch movie details', HttpStatus.BAD_REQUEST);
    }
  }

  async searchMovies(query: string, page: number = 1) {
    try {
      const response = await this.axiosInstance.get('/search/movie', {
        params: { query, page },
      });
      return response.data;
    } catch (error) {
      throw new HttpException('Failed to search movies', HttpStatus.BAD_REQUEST);
    }
  }

  async getGenres() {
    try {
      const response = await this.axiosInstance.get('/genre/movie/list');
      return response.data;
    } catch (error) {
      throw new HttpException('Failed to fetch genres', HttpStatus.BAD_REQUEST);
    }
  }

  async getMoviesByGenre(genreId: number, page: number = 1) {
    try {
      const response = await this.axiosInstance.get('/discover/movie', {
        params: { with_genres: genreId, page },
      });
      return response.data;
    } catch (error) {
      throw new HttpException('Failed to fetch movies by genre', HttpStatus.BAD_REQUEST);
    }
  }
}