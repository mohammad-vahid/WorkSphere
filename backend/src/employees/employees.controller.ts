
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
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


import { AssignMentorDto } from './dto/assign-mentor.dto.js';
import { PromoteEmployeeDto } from './dto/promote-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';
import { EmployeesService } from './employees.service.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { SetEmployeeCredentialsDto } from './dto/set-employee-credentials.dto.js';

@ApiTags('🔋Employees')
@ApiBearerAuth()
@Controller('api/employees')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Manager')
export class EmployeesController {
  constructor(
    private readonly employeesService: EmployeesService,
  ) {}



 

@Post(':id/credentials')
@ApiOperation({ summary: 'Set an employee’s login credentials' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiBody({
  type: SetEmployeeCredentialsDto,
})
@ApiResponse({ status: 201, description: 'Employee credentials set successfully' })
@ApiResponse({ status: 400, description: 'Invalid email or password' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Employee not found' }) 

setCredentials(
  @Param('id', ParseIntPipe) id: number,
  @Body() body: SetEmployeeCredentialsDto,
) {
  return this.employeesService.setCredentials(
    id,
    body.email,
    body.password,
  );
}

@Get()
@ApiOperation({ summary: 'Get all employees' })
@ApiResponse({ status: 200, description: 'List of employees retrieved successfully' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
findAll() {
    return this.employeesService.findAll();
  }
  
  @Get('deleted')
@ApiOperation({ summary: 'Get all deleted employees' })
@ApiResponse({
  status: 200,
  description: 'Deleted employees retrieved successfully',
})
findDeleted() {
  return this.employeesService.findDeleted();
}


@Get(':id')
@ApiOperation({ summary: 'Get an employee by ID' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiResponse({ status: 200, description: 'Employee retrieved successfully' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Employee not found' })
findOne(@Param('id', ParseIntPipe) id: number) {    return this.employeesService.findOne(id);
  }
  @Get(':id/history')
@ApiOperation({
  summary: 'Get an employee promotion and Mentor history (Manager only)',
})
@ApiParam({
  name: 'id',
  type: Number,
  example: 1,
  description: 'Employee ID',
})
@ApiResponse({
  status: 200,
  description: 'Employee history retrieved successfully',
})
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Employee not found' })
findHistory(
  @Param('id', ParseIntPipe) id: number,
) {
  return this.employeesService.findHistory(id);
}

@Patch(':id')
@ApiOperation({ summary: 'Update an employee' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiBody({ type: UpdateEmployeeDto })
@ApiResponse({ status: 200, description: 'Employee updated successfully' })
@ApiResponse({ status: 400, description: 'Invalid employee information' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Employee not found' })
update(
  @Param('id', ParseIntPipe) id: number,
  @Body() body: UpdateEmployeeDto,
  @Req() request: { user: { id: number } },
) {
  return this.employeesService.update(
    id,
    body.name,
    request.user.id,
  );
}
@Patch(':id/promote')
@ApiOperation({
  summary: 'Promote an employee to a new professional level (Manager only)',
})
@ApiParam({
  name: 'id',
  type: Number,
  example: 1,
  description: 'Employee ID',
})
@ApiBody({
  type: PromoteEmployeeDto,
})
@ApiResponse({ status: 200, description: 'Employee promoted successfully' })
@ApiResponse({ status: 400, description: 'Invalid professional level' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Employee not found' })
promote(
  @Param('id', ParseIntPipe) id: number,
  @Body() body: PromoteEmployeeDto,
  @Req() request: { user: { id: number } },
) {
  return this.employeesService.promote(
    id,
    body.professionalLevel,
    request.user.id,
    body.reason,
  );
}

 @Patch(':id/mentor')
@ApiOperation({
  summary: 'Assign or remove Mentor responsibility (Manager only)',
})
@ApiParam({
  name: 'id',
  type: Number,
  example: 1,
  description: 'Employee ID',
})
@ApiBody({
  type: AssignMentorDto,
})
@ApiResponse({
  status: 200,
  description: 'Mentor responsibility updated successfully',
})
@ApiResponse({ status: 400, description: 'Invalid Mentor assignment' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Employee not found' })
assignMentor(
  @Param('id', ParseIntPipe) id: number,
  @Body() body: AssignMentorDto,
  @Req() request: { user: { id: number } },
) {
  return this.employeesService.assignMentor(
    id,
    body.isMentor,
    request.user.id,
    body.reason,
  );
}

  @Delete(':id')
@ApiOperation({ summary: 'Delete an employee' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiResponse({ status: 200, description: 'Employee deleted successfully' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
@ApiResponse({ status: 404, description: 'Employee not found' })
remove(@Param('id', ParseIntPipe) id: number) {
  
    return this.employeesService.remove(id);
  }
  @Patch(':id/restore')
@ApiOperation({ summary: 'Restore a soft-deleted employee' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiResponse({
  status: 200,
  description: 'Employee restored successfully',
})
@ApiResponse({
  status: 404,
  description: 'Deleted employee not found',
})
restore(
  @Param('id', ParseIntPipe) id: number,
) {
  return this.employeesService.restore(id);
}
   
}
