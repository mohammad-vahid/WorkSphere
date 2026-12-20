import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  WsException,
} from '@nestjs/websockets';

import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';

import { ChatService } from './chat.service.js';

@WebSocketGateway({
  namespace: '/chat',
  cors: {
    origin: 'http://localhost:5173',
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly chatService: ChatService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token;

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync(token);

      if (!payload.sub) {
        client.disconnect();
        return;
      }

      client.data.userId = Number(payload.sub);

      console.log(`Authenticated chat client: ${client.data.userId}`);
    } catch {
      console.log('Chat connection rejected: invalid token');
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Chat client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinConversation')
  async handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: number },
  ) {
    const conversationId = Number(data?.conversationId);

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      throw new WsException('Invalid conversation ID.');
    }

    const employeeId = client.data.userId;

    const isMember = await this.chatService.isConversationMember(
      conversationId,
      employeeId,
    );

    if (!isMember) {
      throw new WsException('You are not a member of this conversation.');
    }

    await client.join(`conversation_${conversationId}`);

    return {
      message: 'Joined conversation successfully.',
      conversationId,
    };
  }
  @SubscribeMessage('leaveConversation')
  async handleLeaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: number },
  ) {
    const conversationId = Number(data?.conversationId);

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      throw new WsException('Invalid conversation ID.');
    }

    await client.leave(`conversation_${conversationId}`);

    return {
      message: 'Left conversation successfully.',
      conversationId,
    };
  }
  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { conversationId: number; content: string },
  ) {
    const conversationId = Number(data?.conversationId);
    const content = data?.content?.trim();

    if (
      !Number.isInteger(conversationId) ||
      conversationId <= 0 ||
      !content ||
      content.length > 10000
    ) {
      throw new WsException('Invalid message data.');
    }

    const employeeId = client.data.userId;

    const isMember = await this.chatService.isConversationMember(
      conversationId,
      employeeId,
    );

    if (!isMember) {
      throw new WsException('You are not a member of this conversation.');
    }

    const message = await this.chatService.sendMessage(
      { conversationId, content },
      employeeId,
    );

    this.server
      .to(`conversation_${conversationId}`)
      .emit('newMessage', message);

    return message;
  }
}
