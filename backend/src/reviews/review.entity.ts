
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  
  JoinColumn,
} from 'typeorm';

import { Submission } from '../submissions/submission.entity.js';
import { Employee } from '../employees/employee.entity.js';

@Entity('code_reviews')
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Submission, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'submission_id' })
  submission: Submission;

  @ManyToOne(() => Employee, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'reviewer_id' })
  reviewer: Employee;

  @Column({ type: 'text' })
  feedback: string;

  @Column({
    name: 'review_status',
    type: 'varchar',
    length: 30,
    default: 'Pending',
  })
  reviewStatus: string;

  @Column({
    name: 'reviewed_at',
    type: 'timestamp',
    nullable: true,
  })
  reviewedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
    @Column({ type: 'integer', nullable: true })
  updatedById: number | null;
  
}
