
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

 @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
  createdAt: Date;

@UpdateDateColumn({ name: 'updatedAt', type: 'timestamp' }) 
 updatedAt: Date;

 @DeleteDateColumn({ name: 'deletedAt', type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'updatedById', type: 'integer', nullable: true })
  updatedById: number | null;
}
