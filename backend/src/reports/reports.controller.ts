
import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';

import { ReportsService } from './reports.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('api/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Manager')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
  ) {}

  @Get('overdue-tasks')
  @ApiOperation({
    summary: 'Get overdue tasks report (Manager only)',
  })
  getOverdueTasks() {
    return this.reportsService.getOverdueTasks();
  }
  @Get('task-status')
@ApiOperation({
  summary: 'Get task status report (Manager only)',
})
getTaskStatusReport() {
  return this.reportsService.getTaskStatusReport();
}

@Get('project-performance')
@ApiOperation({
  summary: 'Get project performance report (Manager only)',
})
getProjectPerformanceReport() {
  return this.reportsService.getProjectPerformanceReport();
}

@Get('task-activities')
@ApiOperation({
  summary: 'Get task activity report (Manager only)',
})
getTaskActivityReport() {
  return this.reportsService.getTaskActivityReport();
}



}

