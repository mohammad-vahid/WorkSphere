
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { Employee } from '../employees/employee.entity.js';

@Entity('invitations')
@Index(
  'IDX_invitations_pending_email',
  ['email'],
  {
    unique: true,
    where: '"accepted_at" IS NULL AND "revoked_at" IS NULL',
  },
)
export class Invitation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    length: 150,
  })
  email: string;

  @Column({
    name: 'token_hash',
    type: 'varchar',
    length: 64,
  })
  tokenHash: string;

  @Column({
    name: 'expires_at',
    type: 'timestamp',
  })
  expiresAt: Date;

  @Column({
    name: 'accepted_at',
    type: 'timestamp',
    nullable: true,
  })
  acceptedAt: Date | null;

  @Column({
    name: 'revoked_at',
    type: 'timestamp',
    nullable: true,
  })
  revokedAt: Date | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
  })
  createdAt: Date;

  @ManyToOne(() => Employee, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'created_by_id',
  })
  createdBy: Employee;
}
