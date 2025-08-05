import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { Rating } from '../../ratings/entities/rating.entity';
import { Watchlist } from '../../watchlist/entities/watchlist.entity';
import { Genre } from '../../genres/entities/genre.entity';

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  tmdbId: number;

  @Column()
  title: string;

  @Column('text', { nullable: true })
  overview: string;

  @Column({ nullable: true })
  releaseDate: Date;

  @Column('decimal', { precision: 3, scale: 1, nullable: true })
  tmdbRating: number;

  @Column({ nullable: true })
  posterPath: string;

  @Column({ nullable: true })
  backdropPath: string;

  @Column('decimal', { precision: 15, scale: 2, nullable: true })
  budget: number;

  @Column('decimal', { precision: 15, scale: 2, nullable: true })
  revenue: number;

  @Column({ nullable: true })
  runtime: number;

  @Column('decimal', { precision: 3, scale: 1, default: 0 })
  averageRating: number;

  @Column({ default: 0 })
  ratingCount: number;

  @ManyToMany(() => Genre, genre => genre.movies)
  @JoinTable()
  genres: Genre[];

  @OneToMany(() => Rating, rating => rating.movie)
  ratings: Rating[];

  @OneToMany(() => Watchlist, watchlist => watchlist.movie)
  watchlistEntries: Watchlist[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}