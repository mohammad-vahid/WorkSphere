
import {
  Controller,
  Get,
  Patch,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
  Body,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiBody,
} from '@nestjs/swagger';

import type { Request } from 'express';

import { NotificationsService } from './notifications.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UpdateNotificationPreferencesDto } from './dto/update-notification-preferences.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    email: string;
    role: string;
  };
}

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('api/notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get my notifications' })
  findAll(@Req() request: AuthenticatedRequest) {
    return this.notificationsService.findAllForEmployee(
      request.user.id,
    );
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count' })
  getUnreadCount(@Req() request: AuthenticatedRequest) {
    return this.notificationsService.getUnreadCount(
      request.user.id,
    );
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all my notifications as read' })
  markAllAsRead(@Req() request: AuthenticatedRequest) {
    return this.notificationsService.markAllAsRead(
      request.user.id,
    );
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark one notification as read' })
  markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.notificationsService.markAsRead(
      id,
      request.user.id,
    );
  }

  @Get('preferences')
  @ApiOperation({ summary: 'Get my notification preferences' })
  getPreferences(@Req() request: AuthenticatedRequest) {
    return this.notificationsService.getPreferences(
      request.user.id,
    );
  }

  @Patch('preferences')
  @ApiOperation({ summary: 'Update my notification preferences' })
  @ApiBody({ type: UpdateNotificationPreferencesDto })
  updatePreferences(
    @Body() body: UpdateNotificationPreferencesDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.notificationsService.updatePreferences(
      request.user.id,
      body,
    );
  }
}
