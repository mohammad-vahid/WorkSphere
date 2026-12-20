
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Submission } from './submission.entity.js';
import { Task } from '../tasks/task.entity.js';
import { Employee } from '../employees/employee.entity.js';

import { SubmissionsService } from './submissions.service.js';
import { SubmissionsController } from './submissions.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Submission,
      Task,
      Employee,
    ]),
  ],
  controllers: [SubmissionsController],
  providers: [SubmissionsService],
  exports: [SubmissionsService],
})
export class SubmissionsModule {}
