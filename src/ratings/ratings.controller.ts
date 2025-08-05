import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('ratings')
@Controller('ratings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  @ApiOperation({ summary: 'Rate a movie' })
  @ApiResponse({ status: 201, description: 'Rating created successfully' })
  create(@Body() createRatingDto: CreateRatingDto, @Request() req) {
    return this.ratingsService.create(createRatingDto, req.user.id);
  }

  @Get('my-ratings')
  @ApiOperation({ summary: 'Get current user ratings' })
  @ApiResponse({ status: 200, description: 'User ratings retrieved successfully' })
  findMyRatings(@Request() req) {
    return this.ratingsService.findUserRatings(req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a rating' })
  @ApiResponse({ status: 200, description: 'Rating updated successfully' })
  update(@Param('id') id: string, @Body() updateRatingDto: UpdateRatingDto, @Request() req) {
    return this.ratingsService.update(+id, updateRatingDto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a rating' })
  @ApiResponse({ status: 200, description: 'Rating deleted successfully' })
  remove(@Param('id') id: string, @Request() req) {
    return this.ratingsService.remove(+id, req.user.id);
  }
}