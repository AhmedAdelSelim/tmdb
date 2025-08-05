import { Entity, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, Unique } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Movie } from '../../movies/entities/movie.entity';

@Entity('watchlist')
@Unique(['user', 'movie'])
export class Watchlist {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, user => user.watchlist)
  user: User;

  @ManyToOne(() => Movie, movie => movie.watchlistEntries)
  movie: Movie;

  @CreateDateColumn()
  createdAt: Date;
}