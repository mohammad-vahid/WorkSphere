
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';

import { Employee } from './employee.entity.js';

@Entity('employee_history')
export class EmployeeHistory {
  @PrimaryGeneratedColumn()
  id: number;

  // Employee whose record changed
  @ManyToOne(() => Employee, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'employeeId' })
  employee: Employee;

  @Column({ type: 'varchar', length: 30 })
  action: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  previousValue: string | null;

  @Column({ type: 'varchar', length: 30 })
  newValue: string;

  // Manager who performed the action
  @ManyToOne(() => Employee, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'performedById' })
  performedBy: Employee | null;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
