
import {
  Controller,
  Get,
  Post,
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

import { InvitationsService } from './invitations.service.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@ApiTags('Invitations')
@ApiBearerAuth()
@Controller('api/invitations')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Manager')
export class InvitationsController {
  constructor(
    private readonly invitationsService: InvitationsService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create an employee invitation (Manager only)',
  })
  @ApiBody({
    type: CreateInvitationDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Invitation created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid email address',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Manager access required',
  })
  @ApiResponse({
    status: 409,
    description: 'Employee or active invitation already exists',
  })
  createInvitation(
    @Body() body: CreateInvitationDto,
    @Req() request: { user: { id: number } },
  ) {
    return this.invitationsService.createInvitation(
      body.email,
      request.user.id,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Get all employee invitations (Manager only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Invitations retrieved successfully',
  })
  findAll() {
    return this.invitationsService.findAll();
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Revoke an employee invitation (Manager only)',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Invitation revoked successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invitation cannot be revoked',
  })
  @ApiResponse({
    status: 404,
    description: 'Invitation not found',
  })
  revokeInvitation(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.invitationsService.revokeInvitation(id);
  }
}
