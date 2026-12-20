import {
  Body,
  Controller,
  Post,
  Get,
  Req,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { SendMessageDto } from './dto/send-message.dto.js';
import { Param, ParseIntPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

import { AddMembersDto } from './dto/add-members.dto.js';

interface AuthenticatedRequest {
  user: {
    id: number;
  };
}
@ApiBearerAuth()
@Controller('api/chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('conversations')
  createConversation(
    @Body() dto: CreateConversationDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.chatService.createConversation(dto, request.user.id);
  }

  @Get('conversations')
  getMyConversations(@Req() request: AuthenticatedRequest) {
    return this.chatService.getMyConversations(request.user.id);
  }

  @Post('messages')
  sendMessage(
    @Body() dto: SendMessageDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.chatService.sendMessage(dto, request.user.id);
  }

  @Get('conversations/:id/messages')
  getMessages(
    @Param('id', ParseIntPipe) conversationId: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.chatService.getMessages(conversationId, request.user.id);
  }

  @Get('unread-count')
  getUnreadCount(@Req() request: AuthenticatedRequest) {
    return this.chatService.getUnreadCount(request.user.id);
  }
  @Patch('conversations/:id/read')
  markConversationAsRead(
    @Param('id', ParseIntPipe) conversationId: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.chatService.markConversationAsRead(
      conversationId,
      request.user.id,
    );
  }

  @Post('conversations/:id/members')
  addGroupMembers(
    @Param('id', ParseIntPipe) conversationId: number,
    @Body() dto: AddMembersDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.chatService.addGroupMembers(
      conversationId,
      dto.employeeIds,
      request.user.id,
    );
  }
  @Delete('conversations/:id/members/:employeeId')
  removeGroupMember(
    @Param('id', ParseIntPipe) conversationId: number,
    @Param('employeeId', ParseIntPipe) employeeId: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.chatService.removeGroupMember(
      conversationId,
      employeeId,
      request.user.id,
    );
  }
}
