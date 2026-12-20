
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Bookmark } from './bookmark.entity.js';
import { Task } from '../tasks/task.entity.js';
import { Project } from '../projects/project.entity.js';

import { BookmarksService } from './bookmarks.service.js';
import { BookmarksController } from './bookmarks.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Bookmark,
      Task,
      Project,
    ]),
  ],
  providers: [BookmarksService],
  exports: [BookmarksService],
  controllers: [BookmarksController],
})
export class BookmarksModule {}
