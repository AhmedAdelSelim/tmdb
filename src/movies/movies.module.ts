import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MoviesService } from './movies.service';
import { MoviesController } from './movies.controller';
import { Movie } from './entities/movie.entity';
import { Genre } from '../genres/entities/genre.entity';
import { TmdbModule } from '../tmdb/tmdb.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Movie, Genre]),
    TmdbModule,
  ],
  controllers: [MoviesController],
  providers: [MoviesService],
  exports: [MoviesService],
})
export class MoviesModule {}