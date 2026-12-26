import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';
import { Employee } from '../employees/employee.entity.js';
import { Submission } from '../submissions/submission.entity.js';
import { Project } from '../projects/project.entity.js';
import { TaskChecklist } from './task-checklist.entity.js';

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @ManyToOne(() => Project, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'project_id' })
  project: Project;

  @ManyToOne(() => Employee, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'assigned_to_employee_id' })
  assignedTo: Employee;

  @Column({ type: 'varchar', length: 20, default: 'Medium' })
  priority: string;

  @Column({ type: 'varchar', length: 20, default: 'To Do' })
  status: string;

  @Column({
    name: 'due_date',
    type: 'timestamp',
    nullable: true,
  })
  dueDate: Date | null;

  @OneToMany(() => Submission, (submission) => submission.task)
  submissions: Relation<Submission[]>;
  @OneToMany(() => TaskChecklist, (checklist) => checklist.task)
  checklists: Relation<TaskChecklist[]>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column({ type: 'integer', nullable: true })
  updatedById: number | null;
}
