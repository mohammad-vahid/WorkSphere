
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';


import type { Relation } from 'typeorm';
import { Employee } from '../employees/employee.entity.js';
import { Conversation } from './conversation.entity.js';

export enum ConversationMemberRole {
  OWNER = 'Owner',
  MEMBER = 'Member',
}

@Entity('conversation_members')
@Unique(['conversationId', 'employeeId'])
export class ConversationMember {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'conversation_id' })
  conversationId!: number;

  @Column({ name: 'employee_id' })
  employeeId!: number;

  @Column({
    type: 'enum',
    enum: ConversationMemberRole,
    default: ConversationMemberRole.MEMBER,
  })
  role!: ConversationMemberRole;

  @CreateDateColumn({ name: 'joined_at' })
  joinedAt!: Date;

  @Column({
    name: 'last_read_at',
    type: 'timestamp',
    nullable: true,
  })
  lastReadAt!: Date | null;

  @ManyToOne(
    () => Conversation,
    (conversation) => conversation.members,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'conversation_id' })
  conversation!: Relation<Conversation>;

  @ManyToOne(
    () => Employee,
    { onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'employee_id' })
  employee!: Relation<Employee>;
}
