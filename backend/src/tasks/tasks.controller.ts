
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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateTaskDto } from './dto/create-task.dto.js';
import type { Request } from 'express';
import { CreateTaskCommentDto } from './dto/create-task-comment.dto.js';

import { UpdateTaskCommentDto } from './dto/update-task-comment.dto.js';

import { UpdateTaskDto } from './dto/update-task.dto.js';

import { TasksService } from './tasks.service.js';
import { CreateTaskChecklistDto } from './dto/create-task-checklist.dto.js';
import { UpdateTaskChecklistDto } from './dto/update-task-checklist.dto.js';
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

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('api/tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // Manager creates tasks
 @Post()
@Roles('Manager')
@ApiOperation({ summary: 'Create a new task (Manager only)' })
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        example: 'Complete website design',
      },
      projectId: {
        type: 'integer',
        example: 1,
      },
      employeeId: {
        type: 'integer',
        example: 2,
      },
      priority: {
        type: 'string',
        example: 'High',
      },
      status: {
        type: 'string',
        example: 'To Do',
      },
      dueDate: {
  type: 'string',
  format: 'date-time',
  nullable: true,
  example: '2026-12-20T15:00:00.000Z',
  description: 'Optional task deadline',
},
    },
    required: ['title', 'projectId', 'employeeId'],
  },
})
@ApiResponse({ status: 201, description: 'Task created successfully' })
@ApiResponse({ status: 400, description: 'Invalid task information' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
create(
  @Body() body: CreateTaskDto,
  @Req() request: AuthenticatedRequest,
) {
  return this.tasksService.create(
    body,
    request.user.id,
  );
}

  // Employee sees only their own tasks
 @Get('my-tasks')
@Roles('Employee')
@ApiOperation({ summary: 'Get tasks assigned to the logged-in employee' })
@ApiResponse({ status: 200, description: 'Employee tasks retrieved successfully' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Employee access required' })
findMyTasks(@Req() request: AuthenticatedRequest) {
    return this.tasksService.findMyTasks(request.user.id);
  }


  // Manager sees all tasks
 @Get()
@Roles('Manager')
@ApiOperation({ summary: 'Get all tasks (Manager only)' })
@ApiResponse({ status: 200, description: 'List of tasks retrieved successfully' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
findAll() {
    return this.tasksService.findAll();
  }

  // Manager sees one task
 @Get(':id')
@Roles('Manager')
@ApiOperation({ summary: 'Get a task by ID (Manager only)' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiResponse({ status: 200, description: 'Task retrieved successfully' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Task not found' })
findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tasksService.findOne(id);
  }


  // Employee and Manager update tasks through one endpoint
  @Patch(':id')
  @Roles('Employee', 'Manager')
  @ApiOperation({
    summary: 'Update a task (Employee and Manager)',
    description:
      'Employees can update only the status of their assigned tasks. Managers can update task details and status.',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          example: 'Complete website design',
        },
        projectId: {
          type: 'integer',
          example: 1,
        },
        employeeId: {
          type: 'integer',
          example: 2,
        },
        priority: {
          type: 'string',
          example: 'High',
        },
        status: {
          type: 'string',
          example: 'In Progress',
          enum: ['To Do', 'In Progress', 'Completed'],
        },
        
        dueDate: {
  type: 'string',
  format: 'date-time',
  nullable: true,
  example: '2026-12-22T15:00:00.000Z',
  description: 'Update or clear the task deadline',
},
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Task updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid task information' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden: Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'Task not found or not assigned to this employee' })
  update(
    @Param('id', ParseIntPipe) id: number,
   @Body() body: UpdateTaskDto,
    @Req() request: AuthenticatedRequest,
  ) {
    // Employee can update only the status
    if (request.user.role === 'Employee') {
      const keys = Object.keys(body ?? {}).filter(
  (key) => body[key as keyof UpdateTaskDto] !== undefined,
);

if (
  keys.length !== 1 ||
  keys[0] !== 'status' ||
  typeof body.status !== 'string'
) {
        throw new BadRequestException(
          'Employees can update only the task status',
        );
      }

      return this.tasksService.updateMyTaskStatus(
        id,
        request.user.id,
        body.status,
      );
    }

    // Manager can update task details
    if (body.projectId !== undefined && !Number.isInteger(body.projectId)) {
      throw new BadRequestException('Invalid projectId');
    }

    if (body.employeeId !== undefined && !Number.isInteger(body.employeeId)) {
      throw new BadRequestException('Invalid employeeId');
    }

return this.tasksService.update(
  id,
  body,
  request.user.id,
);  }


  // Manager deletes tasks


  // Manager soft-deletes tasks
  @Delete(':id')
  @Roles('Manager')
  @ApiOperation({ summary: 'Soft-delete a task (Manager only)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Task deleted successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  remove(
  @Param('id', ParseIntPipe) id: number,
  @Req() request: AuthenticatedRequest,
) {
  return this.tasksService.remove(
    id,
    request.user.id,
  );
}
  @Post(':id/comments')
@Roles('Employee', 'Manager')
@ApiOperation({ summary: 'Add a comment to a task' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiBody({ type: CreateTaskCommentDto })
@ApiResponse({ status: 201, description: 'Comment added successfully' })
@ApiResponse({ status: 400, description: 'Invalid comment content' })
@ApiResponse({ status: 404, description: 'Task or employee not found' })
addComment(
  @Param('id', ParseIntPipe) id: number,
  @Body() body: CreateTaskCommentDto,
  @Req() request: AuthenticatedRequest,
) {
 return this.tasksService.addComment(
  id,
  request.user.id,
  request.user.role,
  body.content,
);
}
@Get(':id/comments')
@Roles('Employee', 'Manager')
@ApiOperation({ summary: 'Get comments for a task' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiResponse({ status: 200, description: 'Task comments retrieved successfully' })
@ApiResponse({ status: 404, description: 'Task not found' })
getComments(
  @Param('id', ParseIntPipe) id: number,
  @Req() request: AuthenticatedRequest,
) {
  return this.tasksService.getComments(
    id,
    request.user.id,
    request.user.role,
  );
}
@Patch('comments/:commentId')
@Roles('Employee', 'Manager')
@ApiOperation({ summary: 'Update your own task comment' })
@ApiParam({ name: 'commentId', type: Number })
@ApiBody({ type: UpdateTaskCommentDto })
@ApiResponse({ status: 200, description: 'Comment updated successfully' })
@ApiResponse({ status: 404, description: 'Comment not found' })
updateComment(
  @Param('commentId', ParseIntPipe) commentId: number,
  @Body() body: UpdateTaskCommentDto,
  @Req() request: AuthenticatedRequest,
) {
  return this.tasksService.updateComment(
    commentId,
    request.user.id,
    body.content,
  );
}
@Delete('comments/:commentId')
@Roles('Employee', 'Manager')
@ApiOperation({ summary: 'Delete a task comment' })
@ApiParam({ name: 'commentId', type: Number })
@ApiResponse({ status: 200, description: 'Comment deleted successfully' })
@ApiResponse({ status: 404, description: 'Comment not found' })
removeComment(
  @Param('commentId', ParseIntPipe) commentId: number,
  @Req() request: AuthenticatedRequest,
) {
  return this.tasksService.removeComment(
    commentId,
    request.user.id,
    request.user.role,
  );
}
@Get(':id/activities')
@Roles('Employee', 'Manager')
@ApiOperation({ summary: 'Get activity history for a task' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiResponse({ status: 200, description: 'Activity history retrieved successfully' })
@ApiResponse({ status: 404, description: 'Task not found' })
getActivities(
  @Param('id', ParseIntPipe) id: number,
  @Req() request: AuthenticatedRequest,
) {
  return this.tasksService.getActivities(
    id,
    request.user.id,
    request.user.role,
  );
}
  // Manager restores soft-deleted tasks
  @Patch(':id/restore')
  @Roles('Manager')
  @ApiOperation({ summary: 'Restore a soft-deleted task (Manager only)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Task restored successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
restore(
  @Param('id', ParseIntPipe) id: number,
  @Req() request: AuthenticatedRequest,
) {
  return this.tasksService.restore(
    id,
    request.user.id,
  );
}
  // Task checklist endpoints

  @Get(':id/checklists')
  @Roles('Employee', 'Manager')
  @ApiOperation({ summary: 'Get checklist items for a task' })
  getChecklists(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.getChecklists(
      id,
      request.user.id,
      request.user.role,
    );
  }

  @Post(':id/checklists')
  @Roles('Employee', 'Manager')
  @ApiOperation({ summary: 'Add a checklist item to a task' })
  @ApiBody({ type: CreateTaskChecklistDto })
  addChecklist(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateTaskChecklistDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.addChecklist(
      id,
      request.user.id,
      request.user.role,
      body.title,
    );
  }

  @Patch('checklists/:checklistId')
  @Roles('Employee', 'Manager')
  @ApiOperation({ summary: 'Update a checklist item' })
  @ApiBody({ type: UpdateTaskChecklistDto })
  updateChecklist(
    @Param('checklistId', ParseIntPipe) checklistId: number,
    @Body() body: UpdateTaskChecklistDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.updateChecklist(
      checklistId,
      request.user.id,
      request.user.role,
      body,
    );
  }

  @Delete('checklists/:checklistId')
  @Roles('Employee', 'Manager')
  @ApiOperation({ summary: 'Delete a checklist item' })
  removeChecklist(
    @Param('checklistId', ParseIntPipe) checklistId: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.removeChecklist(
      checklistId,
      request.user.id,
      request.user.role,
    );
  }
}


