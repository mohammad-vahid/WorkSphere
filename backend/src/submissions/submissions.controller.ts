
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  BadRequestException,
  UseGuards,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { SubmissionsService } from './submissions.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    email: string;
    role: string;
  };
}

@ApiTags('Submissions')
@ApiBearerAuth()
@Controller('api/submissions')
@UseGuards(JwtAuthGuard, RolesGuard)export class SubmissionsController {
  constructor(
    private readonly submissionsService: SubmissionsService,
  ) {}

  // Employees submit their own JavaScript code
    @Post()
  @Roles('Employee')
  @ApiOperation({
    summary: 'Submit JavaScript code for an assigned task (Employee only)',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        taskId: {
          type: 'integer',
          example: 1,
        },
        code: {
          type: 'string',
          example: 'function add(a, b) { return a + b; }',
        },
      },
      required: ['taskId', 'code'],
    },
  })
  @ApiResponse({ status: 201, description: 'Code submitted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid task ID or JavaScript code' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden: Employee access required' })
  create(
    @Body()
    body: {
      taskId?: number;
      code?: string;
    },
    @Req() request: AuthenticatedRequest,
  ) {
    if (!Number.isInteger(body?.taskId)) {
      throw new BadRequestException('Valid taskId is required');
    }

    if (typeof body.code !== 'string' || !body.code.trim()) {
      throw new BadRequestException('JavaScript code is required');
    }

    return this.submissionsService.create({
      taskId: body.taskId!,
      employeeId: request.user.id,
      code: body.code,
    });
  }

  // Only Managers can retrieve all submissions
    @Get()
  @Roles('Manager')
  @ApiOperation({ summary: 'Get all code submissions (Manager only)' })
  @ApiResponse({ status: 200, description: 'Submissions retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
  findAll() {
    return this.submissionsService.findAll();
  }

  // Only Managers can retrieve one submission
     // Only Managers can retrieve submissions for a specific task
  @Get('task/:taskId')
  @Roles('Manager')
  @ApiOperation({
    summary: 'Get all code submissions for a task (Manager only)',
  })
  @ApiParam({
    name: 'taskId',
    type: Number,
    example: 1,
    description: 'ID of the task',
  })
  @ApiResponse({
    status: 200,
    description: 'Task submissions retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Manager access required',
  })
  @ApiResponse({ status: 404, description: 'Task not found' })
  findByTask(@Param('taskId', ParseIntPipe) taskId: number) {
    return this.submissionsService.findByTask(taskId);
  }
    // Managers soft-delete submissions
  @Delete(':id')
  @Roles('Manager')
  @ApiOperation({
    summary: 'Soft-delete a submission (Manager only)',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Submission deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Submission not found' })
    remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.submissionsService.remove(
      id,
      request.user.id,
    );
  }

  // Managers restore deleted submissions
  @Patch(':id/restore')
  @Roles('Manager')
  @ApiOperation({
    summary: 'Restore a soft-deleted submission (Manager only)',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Submission restored successfully',
  })
  @ApiResponse({ status: 404, description: 'Submission not found' })
    restore(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.submissionsService.restore(
      id,
      request.user.id,
    );
  }
}
