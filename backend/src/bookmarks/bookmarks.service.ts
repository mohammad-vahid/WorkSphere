import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Bookmark } from './bookmark.entity.js';
import { Task } from '../tasks/task.entity.js';
import { Project } from '../projects/project.entity.js';

@Injectable()
export class BookmarksService {
  constructor(
    @InjectRepository(Bookmark)
    private readonly bookmarksRepository: Repository<Bookmark>,

    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,

    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
  ) {}

  async createTaskBookmark(employeeId: number, taskId: number) {
    const task = await this.tasksRepository.findOne({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const bookmark = this.bookmarksRepository.create({
      employeeId,
      taskId,
      projectId: null,
    });

    try {
      return await this.bookmarksRepository.save(bookmark);
    } catch (error: any) {
      if (error?.driverError?.code === '23505') {
        throw new ConflictException('You have already bookmarked this item');
      }

      throw error;
    }
  }

  async createProjectBookmark(employeeId: number, projectId: number) {
    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const bookmark = this.bookmarksRepository.create({
      employeeId,
      taskId: null,
      projectId,
    });

    try {
      return await this.bookmarksRepository.save(bookmark);
    } catch (error: any) {
      if (error?.driverError?.code === '23505') {
        throw new ConflictException('You have already bookmarked this item');
      }

      throw error;
    }
  }

  async findAllForEmployee(employeeId: number) {
    return this.bookmarksRepository.find({
      where: { employeeId },
      relations: {
        task: true,
        project: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async removeBookmark(employeeId: number, bookmarkId: number) {
    const bookmark = await this.bookmarksRepository.findOne({
      where: { id: bookmarkId },
    });

    if (!bookmark) {
      throw new NotFoundException('Bookmark not found');
    }

    if (bookmark.employeeId !== employeeId) {
      throw new ForbiddenException(
        "You cannot delete another employee's bookmark",
      );
    }

    await this.bookmarksRepository.remove(bookmark);

    return {
      message: 'Bookmark removed successfully',
    };
  }
}
