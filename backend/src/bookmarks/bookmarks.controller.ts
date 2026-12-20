
import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  UseGuards,
  Req,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { BookmarksService } from './bookmarks.service.js';
import { CreateBookmarkDto } from './dto/create-bookmark.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@ApiTags('Bookmarks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/bookmarks')
export class BookmarksController {
  constructor(
    private readonly bookmarksService: BookmarksService,
  ) {}

  @Post('tasks')
  @ApiOperation({ summary: 'Bookmark a task' })
  createTaskBookmark(
    @Req() request: any,
    @Body() body: CreateBookmarkDto,
  ) {
    return this.bookmarksService.createTaskBookmark(
      request.user.id,
      body.targetId,
    );
  }

  @Post('projects')
  @ApiOperation({ summary: 'Bookmark a project' })
  createProjectBookmark(
    @Req() request: any,
    @Body() body: CreateBookmarkDto,
  ) {
    return this.bookmarksService.createProjectBookmark(
      request.user.id,
      body.targetId,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get my bookmarks' })
  findMyBookmarks(@Req() request: any) {
    return this.bookmarksService.findAllForEmployee(
      request.user.id,
    );
  }
    @Delete(':id')
  @ApiOperation({ summary: 'Remove my bookmark' })
  removeBookmark(
    @Req() request: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.bookmarksService.removeBookmark(
      request.user.id,
      id,
    );
  }
  
}
