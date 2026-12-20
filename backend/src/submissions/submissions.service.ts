
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Submission } from './submission.entity.js';
import { Task } from '../tasks/task.entity.js';
import { Employee } from '../employees/employee.entity.js';

@Injectable()
export class SubmissionsService {
  constructor(
    @InjectRepository(Submission)
    private readonly submissionRepository: Repository<Submission>,

    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,

    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
  ) {}

  // Submit JavaScript code
  async create(data: {
    taskId: number;
    employeeId: number;
    code: string;
  }) {
    const { taskId, employeeId, code } = data;

    if (!code || !code.trim()) {
      throw new BadRequestException('JavaScript code is required');
    }

    const task = await this.taskRepository.findOne({
      where: { id: taskId },
      relations: {
        assignedTo: true,
        project: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (task.assignedTo.id !== employee.id) {
      throw new BadRequestException(
        'This employee is not assigned to this task',
      );
    }

    const submission = this.submissionRepository.create({
      task,
      employee,
      code: code.trim(),
    });

    return this.submissionRepository.save(submission);
  }

  // Retrieve all active submissions
  async findAll() {
    return this.submissionRepository.find({
      relations: {
        task: true,
        employee: true,
      },
      order: { submittedAt: 'DESC' },
    });
  }

  // Retrieve submissions for a specific task
  async findByTask(taskId: number) {
    const task = await this.taskRepository.findOne({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return this.submissionRepository.find({
      where: {
        task: { id: taskId },
      },
      relations: {
        task: true,
        employee: true,
      },
      order: {
        submittedAt: 'DESC',
      },
    });
  }

  // Retrieve one submission, including only active records
  async findOne(id: number): Promise<Submission> {
    const submission = await this.submissionRepository.findOne({
      where: { id },
      relations: {
        task: true,
        employee: true,
      },
    });

    if (!submission) {
      throw new NotFoundException(`Submission with ID ${id} not found`);
    }

    return submission;
  }

  // Soft-delete a submission
   async remove(
    id: number,
    managerId: number,
  ): Promise<{ message: string }> {
    const submission = await this.findOne(id);

    submission.updatedById = managerId;
    await this.submissionRepository.save(submission);

    await this.submissionRepository.softDelete(submission.id);

    return { message: 'Submission deleted successfully' };
  }

  // Restore a soft-deleted submission
    async restore(
    id: number,
    managerId: number,
  ): Promise<{ message: string }> {
    const submission = await this.submissionRepository.findOne({
      where: { id },
      withDeleted: true,
    });

    if (!submission) {
      throw new NotFoundException(`Submission with ID ${id} not found`);
    }

    if (!submission.deletedAt) {
      throw new ConflictException('This submission is already active');
    }

    await this.submissionRepository.restore(id);

    submission.deletedAt = null;
    submission.updatedById = managerId;

    await this.submissionRepository.save(submission);

    return { message: 'Submission restored successfully' };
  }
}
