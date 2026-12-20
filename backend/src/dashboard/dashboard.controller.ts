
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

import { DashboardService } from './dashboard.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('api/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Manager')
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
  ) {}

  @Get('overview')
  @ApiOperation({
    summary: 'Get overall dashboard statistics (Manager only)',
  })
  getOverview() {
    return this.dashboardService.getOverview();
  }

  @Get('projects')
  @ApiOperation({
    summary: 'Get project progress statistics (Manager only)',
  })
  getProjectStatistics() {
    return this.dashboardService.getProjectStatistics();
  }


  @Get('employees')
  @ApiOperation({
    summary: 'Get employee workload statistics (Manager only)',
  })
  getEmployeeStatistics() {
    return this.dashboardService.getEmployeeStatistics();
  }


  

}
