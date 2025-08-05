import { IsOptional, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class MovieQueryDto extends PaginationDto {
  @ApiProperty({ required: false, description: 'Filter by genre ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  genreId?: number;
}