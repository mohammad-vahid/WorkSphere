
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Task } from '../tasks/task.entity.js';
import { Project } from '../projects/project.entity.js';
import { TaskActivity } from '../tasks/task-activity.entity.js';


import { ReportsService } from './reports.service.js';
import { ReportsController } from './reports.controller.js';

@Module({
  imports: [
  TypeOrmModule.forFeature([
  Task,
  Project,
  TaskActivity,
]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
