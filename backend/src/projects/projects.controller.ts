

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


import { ProjectsService } from './projects.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('api/projects')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Manager')
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
  ) {}

 @Post()
@ApiOperation({ summary: 'Create a new project' })
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        example: 'Website Redesign',
      },
    },
    required: ['name'],
  },
})
@ApiResponse({ status: 201, description: 'Project created successfully' })
@ApiResponse({ status: 400, description: 'Project name is required' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
create(@Body() body: { name?: string }) {
    if (typeof body?.name !== 'string' || !body.name.trim()) {
      throw new BadRequestException('Project name is required');
    }
    

    return this.projectsService.create(body.name.trim());
  }
  

  @Get()
@ApiOperation({ summary: 'Get all projects' })
@ApiResponse({ status: 200, description: 'List of projects retrieved successfully' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
findAll() {
    return this.projectsService.findAll();
  }

  @Get(':id')
@ApiOperation({ summary: 'Get a project by ID' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiResponse({ status: 200, description: 'Project retrieved successfully' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Project not found' })
findOne(@Param('id', ParseIntPipe) id: number) {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
@ApiOperation({ summary: 'Update a project' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        example: 'Mobile Application',
      },
    },
    required: ['name'],
  },
})
@ApiResponse({ status: 200, description: 'Project updated successfully' })
@ApiResponse({ status: 400, description: 'Project name is required' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Project not found' })
update(
  @Param('id', ParseIntPipe) id: number,
  @Body() body: { name?: string },
  @Req() request: { user: { id: number } },
) {
  if (typeof body?.name !== 'string' || !body.name.trim()) {
    throw new BadRequestException('Project name is required');
  }

  return this.projectsService.update(
    id,
    body.name.trim(),
    request.user.id,
  );
}


  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a project' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Project deleted successfully' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.projectsService.remove(id);
  }

  @Patch(':id/restore')
  @ApiOperation({ summary: 'Restore a soft-deleted project' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Project restored successfully' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.projectsService.restore(id);
  }
  
@Post(':id/members')
@ApiOperation({ summary: 'Add an employee to a project' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      employeeId: {
        type: 'number',
        example: 4,
      },
    },
    required: ['employeeId'],
  },
})
@ApiResponse({ status: 201, description: 'Project member added successfully' })
@ApiResponse({ status: 404, description: 'Project or employee not found' })
@ApiResponse({ status: 409, description: 'Employee is already a member' })
addMember(
  @Param('id', ParseIntPipe) projectId: number,
  @Body() body: { employeeId?: number },
) {
  const employeeId = body?.employeeId;

  if (
    typeof employeeId !== 'number' ||
    !Number.isInteger(employeeId) ||
    employeeId <= 0
  ) {
    throw new BadRequestException('A valid employeeId is required');
  }

  return this.projectsService.addMember(projectId, employeeId);
}

@Get(':id/members')
@ApiOperation({ summary: 'Get all members of a project' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiResponse({ status: 200, description: 'Project members retrieved successfully' })
getProjectMembers(
  @Param('id', ParseIntPipe) projectId: number,
) {
  return this.projectsService.getProjectMembers(projectId);
}
@Delete(':id/members/:employeeId')
@ApiOperation({ summary: 'Remove an employee from a project' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiParam({ name: 'employeeId', type: Number, example: 4 })
@ApiResponse({ status: 200, description: 'Project member removed successfully' })
@ApiResponse({ status: 404, description: 'Active membership not found' })
removeMember(
  @Param('id', ParseIntPipe) projectId: number,
  @Param('employeeId', ParseIntPipe) employeeId: number,
) {
  return this.projectsService.removeMember(projectId, employeeId);
}
@Patch(':id/members/:employeeId/restore')
@ApiOperation({ summary: 'Restore a removed project member' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiParam({ name: 'employeeId', type: Number, example: 4 })
@ApiResponse({ status: 200, description: 'Project member restored successfully' })
@ApiResponse({ status: 404, description: 'Membership record not found' })
@ApiResponse({ status: 409, description: 'Membership is already active' })
restoreMember(
  @Param('id', ParseIntPipe) projectId: number,
  @Param('employeeId', ParseIntPipe) employeeId: number,
) {
  return this.projectsService.restoreMember(projectId, employeeId);
}
  
}

