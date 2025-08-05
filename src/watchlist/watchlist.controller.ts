import { Controller, Get, Post, Body, Delete, Param, UseGuards, Request, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { WatchlistService } from './watchlist.service';
import { CreateWatchlistDto } from './dto/create-watchlist.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('watchlist')
@Controller('watchlist')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WatchlistController {
  constructor(private readonly watchlistService: WatchlistService) {}

  @Post()
  @ApiOperation({ summary: 'Add movie to watchlist' })
  @ApiResponse({ status: 201, description: 'Movie added to watchlist successfully' })
  addToWatchlist(@Body() createWatchlistDto: CreateWatchlistDto, @Request() req) {
    return this.watchlistService.addToWatchlist(createWatchlistDto, req.user.id);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get user watchlist' })
  @ApiResponse({ status: 200, description: 'Watchlist retrieved successfully' })
  @Get('my')
  async getMyWatchlist(
    @Query() paginationDto: PaginationDto,
    @Request() req: any,
  ) {
    return this.watchlistService.getUserWatchlist(req.user.id, paginationDto);
  }

  @Delete(':movieId')
  @ApiOperation({ summary: 'Remove movie from watchlist' })
  @ApiResponse({ status: 200, description: 'Movie removed from watchlist successfully' })
  removeFromWatchlist(@Param('movieId') movieId: string, @Request() req) {
    return this.watchlistService.removeFromWatchlist(+movieId, req.user.id);
  }
}