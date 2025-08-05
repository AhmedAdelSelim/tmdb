import { IsString, IsOptional, IsNumber, IsDateString, IsDecimal } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateMovieDto {
  @ApiProperty()
  @IsNumber()
  tmdbId: number;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  overview?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Date)
  releaseDate?: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  tmdbRating?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  posterPath?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  backdropPath?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  budget?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  revenue?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  runtime?: number;
}