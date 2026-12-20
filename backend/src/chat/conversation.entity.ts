

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';



import { ManyToOne, JoinColumn } from 'typeorm';
import { Employee } from '../employees/employee.entity.js';
import type { Relation } from 'typeorm';


import { ConversationMember } from './conversation-member.entity.js';
import { Message } from './message.entity.js';

export enum ConversationType {
  DIRECT = 'Direct',
  GROUP = 'Group',
}

@Entity('conversations')
export class Conversation {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({
    type: 'enum',
    enum: ConversationType,
  })
  type!: ConversationType;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  name!: string | null;

  @Column({ name: 'created_by_id' })
  createdById!: number;
  @ManyToOne(
  () => Employee,
  { onDelete: 'RESTRICT' },
)
@JoinColumn({ name: 'created_by_id' })
createdBy!: Relation<Employee>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
  @OneToMany(
    () => ConversationMember,
    (member) => member.conversation,
  )
  members!: Relation<ConversationMember[]>;

  @OneToMany(
    () => Message,
    (message) => message.conversation,
  )
  messages!: Relation<Message[]>;


}
