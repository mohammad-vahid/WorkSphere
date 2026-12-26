
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';
import { Employee } from '../employees/employee.entity.js';

@Entity('notification_preferences')
export class NotificationPreferences {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'employee_id', type: 'integer', unique: true })
  employeeId: number;

  @Column({ name: 'task_assignments', default: true })
  taskAssignments: boolean;

  @Column({ name: 'task_updates', default: true })
  taskUpdates: boolean;

  @Column({ name: 'project_updates', default: true })
  projectUpdates: boolean;

  @Column({ name: 'comments_and_messages', default: true })
  commentsAndMessages: boolean;

  @OneToOne(() => Employee, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'employee_id' })
  employee: Relation<Employee>;
}
