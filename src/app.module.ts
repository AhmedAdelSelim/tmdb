import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
// Remove the Redis cache import for now
// import * as redisStore from 'cache-manager-redis-store';
import { MoviesModule } from './movies/movies.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { TmdbModule } from './tmdb/tmdb.module';
import { Movie } from './movies/entities/movie.entity';
import { User } from './users/entities/user.entity';
import { Rating } from './ratings/entities/rating.entity';
import { Watchlist } from './watchlist/entities/watchlist.entity';
import { Genre } from './genres/entities/genre.entity';
import { RatingsModule } from './ratings/ratings.module';
import { WatchlistModule } from './watchlist/watchlist.module';
import { GenresModule } from './genres/genres.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST'),
        port: +configService.get('DATABASE_PORT'),
        username: configService.get('DATABASE_USERNAME'),
        password: configService.get('DATABASE_PASSWORD'),
        database: configService.get('DATABASE_NAME'),
        entities: [Movie, User, Rating, Watchlist, Genre],
        synchronize: true, // Set to false in production
      }),
      inject: [ConfigService],
    }),
    CacheModule.register({
      ttl: 300, // 5 minutes
      isGlobal: true,
    }),
    MoviesModule,
    UsersModule,
    AuthModule,
    TmdbModule,
    RatingsModule,
    WatchlistModule,
    GenresModule,
  ],
})
export class AppModule {}