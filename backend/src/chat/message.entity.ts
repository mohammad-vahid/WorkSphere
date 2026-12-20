
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';


import type { Relation } from 'typeorm';
import { Conversation } from './conversation.entity.js';
import { Employee } from '../employees/employee.entity.js';

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'conversation_id' })
  conversationId!: number;

  @Column({ name: 'sender_id' })
  senderId!: number;

  @Column({
    type: 'text',
  })
  content!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
    nullable: true,
  })
  deletedAt!: Date | null;

  @ManyToOne(
    () => Conversation,
    (conversation) => conversation.messages,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'conversation_id' })
  conversation!: Relation<Conversation>;

  @ManyToOne(
    () => Employee,
    { onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'sender_id' })
  sender!: Relation<Employee>;
}
