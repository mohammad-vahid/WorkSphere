
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Task } from './task.entity.js';
import { TaskComment } from './task-comment.entity.js';
import { TaskActivity } from './task-activity.entity.js';

import { Employee } from '../employees/employee.entity.js';
import { Project } from '../projects/project.entity.js';
import { TaskChecklist } from './task-checklist.entity.js';

import { TasksService } from './tasks.service.js';
import { TasksController } from './tasks.controller.js';

import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Task,
      TaskComment,
      TaskActivity,
      TaskChecklist,
      Employee,
      Project,
    ]),
    NotificationsModule,
  ],
  controllers: [TasksController],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
