import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
  Check,
} from 'typeorm';

import { Employee } from '../employees/employee.entity.js';
import { Task } from '../tasks/task.entity.js';
import { Project } from '../projects/project.entity.js';

@Entity('bookmarks')
@Unique('UQ_bookmark_employee_task', ['employeeId', 'taskId'])
@Unique('UQ_bookmark_employee_project', ['employeeId', 'projectId'])
@Check(
  'CHK_bookmark_one_target',
  '(task_id IS NOT NULL AND project_id IS NULL) OR (task_id IS NULL AND project_id IS NOT NULL)',
)
export class Bookmark {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'employee_id', type: 'integer' })
  employeeId: number;

  @ManyToOne(() => Employee, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ name: 'task_id', type: 'integer', nullable: true })
  taskId: number | null;

  @ManyToOne(() => Task, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'task_id' })
  task: Task | null;

  @Column({ name: 'project_id', type: 'integer', nullable: true })
  projectId: number | null;

  @ManyToOne(() => Project, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project: Project | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}