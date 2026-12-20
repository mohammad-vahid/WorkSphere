
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';

import { ProjectMember } from './project-member.entity.js';
import { Employee } from '../employees/employee.entity.js';

import { Project } from './project.entity.js';

@Injectable()
export class ProjectsService {
 constructor(
  @InjectRepository(Project)
  private readonly projectRepository: Repository<Project>,

  @InjectRepository(ProjectMember)
  private readonly projectMemberRepository: Repository<ProjectMember>,

  @InjectRepository(Employee)
  private readonly employeeRepository: Repository<Employee>,
) {}

  async create(name: string): Promise<Project> {
    const trimmedName = name.trim();

    const existing = await this.projectRepository.findOne({
      where: { name: trimmedName },
    });

    if (existing) {
      throw new ConflictException('A project with this name already exists');
    }

    const project = this.projectRepository.create({
      name: trimmedName,
    });

    return this.projectRepository.save(project);
  }

  async findAll(): Promise<Project[]> {
    return this.projectRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    return project;
  }

async update(
  id: number,
  name: string,
  managerId: number,
): Promise<Project> {
  const project = await this.findOne(id);
  const trimmedName = name.trim();

  const duplicate = await this.projectRepository.findOne({
    where: { name: trimmedName },
  });

  if (duplicate && duplicate.id !== id) {
    throw new ConflictException('A project with this name already exists');
  }

  project.name = trimmedName;
  project.updatedById = managerId;

  return this.projectRepository.save(project);
}
 
async remove(id: number): Promise<{ message: string }> {
  const project = await this.findOne(id);

  await this.projectRepository.softDelete(project.id);

  return { message: 'Project deleted successfully' };
}

async restore(id: number): Promise<{ message: string }> {
  const project = await this.projectRepository.findOne({
    where: { id },
    withDeleted: true,
  });

  if (!project) {
    throw new NotFoundException(`Project with ID ${id} not found`);
  }

  if (!project.deletedAt) {
    throw new ConflictException('This project is already active');
  }

  await this.projectRepository.restore(id);

  return { message: 'Project restored successfully' };
}
async addMember(
  projectId: number,
  employeeId: number,
): Promise<ProjectMember> {
  // 1. Check that the project exists
  await this.findOne(projectId);

  // 2. Check that the employee exists
  const employee = await this.employeeRepository.findOne({
    where: { id: employeeId },
  });

  if (!employee) {
    throw new NotFoundException(
      `Employee with ID ${employeeId} not found`,
    );
  }

  // 3. Check for an existing active membership
  const existingMembership = await this.projectMemberRepository.findOne({
    where: {
      projectId,
      employeeId,
    },
  });

  if (existingMembership) {
    throw new ConflictException(
      'This employee is already a member of this project',
    );
  }

  // 4. Create the membership
  const membership = this.projectMemberRepository.create({
    projectId,
    employeeId,
  });

  // 5. Save it to PostgreSQL
  return this.projectMemberRepository.save(membership);
}


async getProjectMembers(projectId: number): Promise<ProjectMember[]> {
  // Check that the project exists and is active
  await this.findOne(projectId);

  // Return memberships only when their employees are active
  return this.projectMemberRepository
    .createQueryBuilder('membership')
    .innerJoinAndSelect(
      'membership.employee',
      'employee',
      'employee.deletedAt IS NULL',
    )
    .where('membership.projectId = :projectId', { projectId })
    .andWhere('membership.deletedAt IS NULL')
    .orderBy('membership.id', 'ASC')
    .getMany();
}


async removeMember(
  projectId: number,
  employeeId: number,
): Promise<{ message: string }> {
  // 1. Find the active membership
  const membership = await this.projectMemberRepository.findOne({
    where: {
      projectId,
      employeeId,
    },
  });

  // 2. Check whether the membership exists
  if (!membership) {
    throw new NotFoundException(
      'This employee is not an active member of this project',
    );
  }

  // 3. Soft-delete the membership
  await this.projectMemberRepository.softDelete(membership.id);

  return {
    message: 'Project member removed successfully',
  };
}
async restoreMember(
  projectId: number,
  employeeId: number,
): Promise<{ message: string }> {
  // 1. Find the membership, including soft-deleted records
  const membership = await this.projectMemberRepository.findOne({
    where: {
      projectId,
      employeeId,
    },
    withDeleted: true,
  });

  // 2. Check whether the membership exists
  if (!membership) {
    throw new NotFoundException(
      'Membership record not found',
    );
  }

  // 3. Check whether it is already active
  if (!membership.deletedAt) {
    throw new ConflictException(
      'This employee is already an active member',
    );
  }

  // 4. Restore the membership
  await this.projectMemberRepository.restore(membership.id);

  return {
    message: 'Project member restored successfully',
  };
}


}
