import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Message } from './message.entity.js';
import { DataSource, In } from 'typeorm';

import { Employee } from '../employees/employee.entity.js';

import { SendMessageDto } from './dto/send-message.dto.js';

import { ForbiddenException } from '@nestjs/common';

import { Conversation, ConversationType } from './conversation.entity.js';
import {
  ConversationMember,
  ConversationMemberRole,
} from './conversation-member.entity.js';

import { CreateConversationDto } from './dto/create-conversation.dto.js';

@Injectable()
export class ChatService {
  constructor(private readonly dataSource: DataSource) {}

  async createConversation(dto: CreateConversationDto, creatorId: number) {
    // A direct conversation must have exactly one other participant.
    if (
      dto.type === ConversationType.DIRECT &&
      dto.participantIds.length !== 1
    ) {
      throw new BadRequestException(
        'A direct conversation must have exactly two participants.',
      );
    }

    // The creator must not be included in participantIds.
    if (dto.participantIds.includes(creatorId)) {
      throw new BadRequestException(
        'You cannot add yourself as another participant.',
      );
    }

    const allEmployeeIds = [creatorId, ...dto.participantIds];

    return this.dataSource.transaction(async (manager) => {
      const employeeRepository = manager.getRepository(Employee);
      const conversationRepository = manager.getRepository(Conversation);
      const memberRepository = manager.getRepository(ConversationMember);

      // Check that all employees exist and are not soft-deleted.
      const employees = await employeeRepository.find({
        where: {
          id: In(allEmployeeIds),
        },
      });

      if (employees.length !== allEmployeeIds.length) {
        throw new NotFoundException(
          'One or more employees were not found or are inactive.',
        );
      }

      // Create the conversation.
      const conversation = conversationRepository.create({
        type: dto.type,
        name:
          dto.type === ConversationType.GROUP ? dto.name?.trim() || null : null,
        createdById: creatorId,
      });

      const savedConversation = await conversationRepository.save(conversation);

      // Add the creator as Owner and everyone else as Member.
      const members = allEmployeeIds.map((employeeId) =>
        memberRepository.create({
          conversationId: savedConversation.id,
          employeeId,
          role:
            employeeId === creatorId
              ? ConversationMemberRole.OWNER
              : ConversationMemberRole.MEMBER,
        }),
      );

      await memberRepository.save(members);

      return {
        message: 'Conversation created successfully.',
        conversation: savedConversation,
        participants: members,
      };
    });
  }

  async getMyConversations(employeeId: number) {
    const memberRepository = this.dataSource.getRepository(ConversationMember);

    const memberships = await memberRepository.find({
      where: {
        employeeId,
      },
      relations: {
        conversation: {
          members: {
            employee: true,
          },
        },
      },
      order: {
        joinedAt: 'DESC',
      },
    });

    return memberships.map((membership) => ({
      ...membership.conversation,
      myRole: membership.role,
      joinedAt: membership.joinedAt,
      lastReadAt: membership.lastReadAt,
    }));
  }

  async sendMessage(dto: SendMessageDto, senderId: number) {
    const memberRepository = this.dataSource.getRepository(ConversationMember);

    const messageRepository = this.dataSource.getRepository(
      (await import('./message.entity.js')).Message,
    );

    // Check whether the sender belongs to this conversation.
    const membership = await memberRepository.findOne({
      where: {
        conversationId: dto.conversationId,
        employeeId: senderId,
      },
    });

    if (!membership) {
      throw new NotFoundException(
        'Conversation not found or you are not a participant.',
      );
    }

    // Create the message.
    const message = messageRepository.create({
      conversationId: dto.conversationId,
      senderId,
      content: dto.content.trim(),
    });

    return messageRepository.save(message);
  }

  async getMessages(conversationId: number, employeeId: number) {
    const memberRepository = this.dataSource.getRepository(ConversationMember);

    const messageRepository = this.dataSource.getRepository(Message);

    // Check that the employee belongs to this conversation.
    const membership = await memberRepository.findOne({
      where: {
        conversationId,
        employeeId,
      },
    });

    if (!membership) {
      throw new NotFoundException(
        'Conversation not found or you are not a participant.',
      );
    }

    // Retrieve messages, oldest first.
    return messageRepository.find({
      where: {
        conversationId,
      },
      order: {
        createdAt: 'ASC',
      },
    });
  }

  async getUnreadCount(employeeId: number) {
    const memberRepository = this.dataSource.getRepository(ConversationMember);

    const memberships = await memberRepository.find({
      where: {
        employeeId,
      },
    });

    const results = await Promise.all(
      memberships.map(async (membership) => {
        const query = this.dataSource
          .getRepository(Message)
          .createQueryBuilder('message')
          .where('message.conversationId = :conversationId', {
            conversationId: membership.conversationId,
          })
          .andWhere('message.senderId != :employeeId', {
            employeeId,
          });

        if (membership.lastReadAt) {
          query.andWhere('message.createdAt > :lastReadAt', {
            lastReadAt: membership.lastReadAt,
          });
        }

        const count = await query.getCount();

        return {
          conversationId: membership.conversationId,
          unreadCount: count,
        };
      }),
    );

    return {
      totalUnread: results.reduce((total, item) => total + item.unreadCount, 0),
      conversations: results,
    };
  }

  async markConversationAsRead(conversationId: number, employeeId: number) {
    const memberRepository = this.dataSource.getRepository(ConversationMember);

    const membership = await memberRepository.findOne({
      where: {
        conversationId,
        employeeId,
      },
    });

    if (!membership) {
      throw new NotFoundException(
        'Conversation not found or you are not a participant.',
      );
    }

    membership.lastReadAt = new Date();

    await memberRepository.save(membership);

    return {
      message: 'Conversation marked as read.',
      conversationId,
      lastReadAt: membership.lastReadAt,
    };
  }
  async addGroupMembers(
    conversationId: number,
    employeeIds: number[],
    requesterId: number,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const conversationRepository = manager.getRepository(Conversation);

      const memberRepository = manager.getRepository(ConversationMember);

      const employeeRepository = manager.getRepository(Employee);

      const conversation = await conversationRepository.findOne({
        where: { id: conversationId },
      });

      if (!conversation) {
        throw new NotFoundException('Conversation not found.');
      }

      if (conversation.type !== ConversationType.GROUP) {
        throw new NotFoundException('This is not a group conversation.');
      }

      const owner = await memberRepository.findOne({
        where: {
          conversationId,
          employeeId: requesterId,
          role: ConversationMemberRole.OWNER,
        },
      });

      if (!owner) {
        throw new ForbiddenException('Only the group owner can add members.');
      }

      const employees = await employeeRepository.find({
        where: {
          id: In(employeeIds),
        },
      });

      if (employees.length !== employeeIds.length) {
        throw new NotFoundException(
          'One or more employees were not found or are inactive.',
        );
      }

      const existingMembers = await memberRepository.find({
        where: { conversationId },
      });

      const existingIds = existingMembers.map((member) => member.employeeId);

      const newEmployeeIds = employeeIds.filter(
        (id) => !existingIds.includes(id),
      );

      const newMembers = newEmployeeIds.map((employeeId) =>
        memberRepository.create({
          conversationId,
          employeeId,
          role: ConversationMemberRole.MEMBER,
        }),
      );

      if (newMembers.length > 0) {
        await memberRepository.save(newMembers);
      }

      return {
        message: 'Group members added successfully.',
        conversationId,
        addedEmployeeIds: newEmployeeIds,
      };
    });
  }
  async removeGroupMember(
    conversationId: number,
    employeeId: number,
    requesterId: number,
  ) {
    const memberRepository = this.dataSource.getRepository(ConversationMember);

    const conversationRepository = this.dataSource.getRepository(Conversation);

    const conversation = await conversationRepository.findOne({
      where: { id: conversationId },
    });

    if (!conversation || conversation.type !== ConversationType.GROUP) {
      throw new NotFoundException('Group conversation not found.');
    }

    const owner = await memberRepository.findOne({
      where: {
        conversationId,
        employeeId: requesterId,
        role: ConversationMemberRole.OWNER,
      },
    });

    if (!owner) {
      throw new ForbiddenException('Only the group owner can remove members.');
    }

    if (employeeId === requesterId) {
      throw new ForbiddenException('The group owner cannot remove themselves.');
    }

    const member = await memberRepository.findOne({
      where: {
        conversationId,
        employeeId,
        role: ConversationMemberRole.MEMBER,
      },
    });

    if (!member) {
      throw new NotFoundException('Group member not found.');
    }

    await memberRepository.remove(member);

    return {
      message: 'Group member removed successfully.',
      conversationId,
      removedEmployeeId: employeeId,
    };
  }
  async isConversationMember(
    conversationId: number,
    employeeId: number,
  ): Promise<boolean> {
    const membership = await this.dataSource
      .getRepository(ConversationMember)
      .findOne({
        where: {
          conversationId,
          employeeId,
        },
      });

    return !!membership;
  }
}
