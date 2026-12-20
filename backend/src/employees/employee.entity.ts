
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 150, unique: true, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', nullable: true, select: false })
  password: string | null;

  // System role: controls access to WorkSphere
  @Column({
    type: 'varchar',
    length: 20,
    default: 'Employee',
  })
  role: string;

  // Professional level: tracks employee development
  @Column({
    type: 'varchar',
    length: 30,
    default: 'Intern',
  })
  professionalLevel: string;

  // Mentoring responsibility
  @Column({
    type: 'boolean',
    default: false,
  })
  isMentor: boolean;

  // Automatically records employee creation time
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  // Automatically updates when the employee record changes
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  // Records when the employee is soft-deleted
  // NULL means the employee is active
  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  // ID of the employee who last edited this record
  @Column({ type: 'integer', nullable: true })
  updatedById: number | null;
}
