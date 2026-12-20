
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { TaskComment } from './task-comment.entity.js';
import { Task } from './task.entity.js';
import { Employee } from '../employees/employee.entity.js';

@Injectable()
export class TaskCommentsService {
  constructor(
    @InjectRepository(TaskComment)
    private readonly commentRepository: Repository<TaskComment>,

    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,

    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
  ) {}

  // Check whether the user can access the task
  private async checkTaskAccess(
    taskId: number,
    employeeId: number,
    role: string,
  ): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id: taskId },
      relations: {
        assignedTo: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (
      role === 'Employee' &&
      task.assignedTo.id !== employeeId
    ) {
      throw new ForbiddenException(
        'You can only access comments on your assigned tasks',
      );
    }

    return task;
  }

  // Add a comment
  async create(
    taskId: number,
    employeeId: number,
    role: string,
    content: string,
  ): Promise<TaskComment> {
    const trimmedContent = content.trim();

    if (!trimmedContent) {
      throw new BadRequestException('Comment cannot be empty');
    }

    const task = await this.checkTaskAccess(
      taskId,
      employeeId,
      role,
    );

    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new ForbiddenException('Active employee not found');
    }

    const comment = this.commentRepository.create({
      taskId,
      employeeId,
      content: trimmedContent,
      task,
      employee,
    });

    return this.commentRepository.save(comment);
  }

  // Get comments for a task
  async findByTask(
    taskId: number,
    employeeId: number,
    role: string,
  ): Promise<TaskComment[]> {
    await this.checkTaskAccess(taskId, employeeId, role);

    return this.commentRepository.find({
      where: { taskId },
      relations: {
        employee: true,
      },
      order: {
        createdAt: 'ASC',
      },
    });
  }

  // Edit your own comment
  async update(
    commentId: number,
    employeeId: number,
    content: string,
  ): Promise<TaskComment> {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.employeeId !== employeeId) {
      throw new ForbiddenException(
        'You can only edit your own comments',
      );
    }

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      throw new BadRequestException('Comment cannot be empty');
    }

    comment.content = trimmedContent;

    return this.commentRepository.save(comment);
  }

  // Delete a comment
  async remove(
    commentId: number,
    employeeId: number,
    role: string,
  ): Promise<{ message: string }> {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (
      role !== 'Manager' &&
      comment.employeeId !== employeeId
    ) {
      throw new ForbiddenException(
        'You can only delete your own comments',
      );
    }

    await this.commentRepository.softDelete(commentId);

    return {
      message: 'Comment deleted successfully',
    };
  }
}
