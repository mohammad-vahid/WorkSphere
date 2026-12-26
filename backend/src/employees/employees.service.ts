
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Not, IsNull } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { Employee } from './employee.entity.js';
import { EmployeeHistory } from './employee-history.entity.js';

@Injectable()
export class EmployeesService {
 constructor(
  @InjectRepository(Employee)
  private readonly employeeRepository: Repository<Employee>,

  @InjectRepository(EmployeeHistory)
  private readonly employeeHistoryRepository: Repository<EmployeeHistory>,

  private readonly dataSource: DataSource,
) {}

async create(
  name: string,
  professionalLevel: string = 'Intern',
): Promise<Employee> {
  const trimmedName = name.trim();

  const existingEmployee = await this.employeeRepository.findOne({
    where: { name: trimmedName },
  });

  if (existingEmployee) {
    throw new ConflictException(
      'An employee with this name already exists',
    );
  }

  const allowedLevels = [
    'Intern',
    'Junior',
    'Intermediate',
    'Senior',
    'Expert',
  ];

  if (!allowedLevels.includes(professionalLevel)) {
    throw new ConflictException('Invalid professional level');
  }

  const employee = this.employeeRepository.create({
    name: trimmedName,
    professionalLevel,
    isMentor: false,
  });

  return this.employeeRepository.save(employee);
}


async findByEmail(email: string): Promise<Employee | null> {
  return this.employeeRepository
    .createQueryBuilder('employee')
    .addSelect('employee.password')
    .where('LOWER(employee.email) = LOWER(:email)', { email })
    .getOne();
}

async setCredentials(
  id: number,
  email: string,
  password: string,
) {
  const employee = await this.findOne(id);

  const normalizedEmail = email.trim().toLowerCase();

  const existingEmployee = await this.findByEmail(normalizedEmail);

  if (existingEmployee && existingEmployee.id !== id) {
    throw new ConflictException('This email is already registered');
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  employee.email = normalizedEmail;
  employee.password = hashedPassword;

  const savedEmployee = await this.employeeRepository.save(employee);

  return {
    id: savedEmployee.id,
    name: savedEmployee.name,
    email: savedEmployee.email,
    role: savedEmployee.role,
  };
}


  async findAll(): Promise<Employee[]> {
    return this.employeeRepository.find({
      order: { id: 'ASC' },
    });
  }
  async findDeleted(): Promise<Employee[]> {
  return this.employeeRepository.find({
    withDeleted: true,
    where: {
      deletedAt: Not(IsNull()),
    },
    order: {
      id: 'ASC',
    },
  });
}

async createManager(
  name: string,
  email: string,
  password: string,
) {
  const employees = await this.findAll();

  if (employees.some((employee) => employee.role === 'Manager')) {
    throw new ConflictException('A Manager account already exists');
  }

  const existingEmployee = await this.findByEmail(email);

  if (existingEmployee) {
    throw new ConflictException('This email is already registered');
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const manager = this.employeeRepository.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: hashedPassword,
    role: 'Manager',
  });

  const savedManager = await this.employeeRepository.save(manager);

  return {
    id: savedManager.id,
    name: savedManager.name,
    email: savedManager.email,
    role: savedManager.role,
  };
}


  async findOne(id: number): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    return employee;
  }

 async update(
  id: number,
  name: string,
  managerId: number,
): Promise<Employee> {
  const employee = await this.findOne(id);
  const trimmedName = name.trim();

  const duplicate = await this.employeeRepository.findOne({
    where: { name: trimmedName },
  });

  if (duplicate && duplicate.id !== id) {
    throw new ConflictException(
      'An employee with this name already exists',
    );
  }

  employee.name = trimmedName;
  employee.updatedById = managerId;

  return this.employeeRepository.save(employee);
}


async promote(
  id: number,
  professionalLevel: string,
  managerId: number,
  reason?: string,
): Promise<Employee> {
  return this.dataSource.transaction(async (manager) => {
    const employeeRepository = manager.getRepository(Employee);
    const historyRepository = manager.getRepository(EmployeeHistory);

    const employee = await employeeRepository.findOne({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    const allowedLevels = [
      'Intern',
      'Junior',
      'Intermediate',
      'Senior',
      'Expert',
    ];

    if (!allowedLevels.includes(professionalLevel)) {
      throw new ConflictException('Invalid professional level');
    }

    const previousLevel = employee.professionalLevel;
    const wasMentor = employee.isMentor;

    if (previousLevel === professionalLevel) {
      return employee;
    }

    employee.professionalLevel = professionalLevel;

    const losesMentorStatus =
      wasMentor &&
      !['Senior', 'Expert'].includes(professionalLevel);

    if (losesMentorStatus) {
      employee.isMentor = false;
    }

    const savedEmployee = await employeeRepository.save(employee);

    // Record the promotion or level change
    await historyRepository.save({
      employee: savedEmployee,
      action: 'PROMOTION',
      previousValue: previousLevel,
      newValue: professionalLevel,
      performedBy: { id: managerId },
      reason: reason?.trim() || null,
    });

    // Record automatic Mentor removal, if applicable
    if (losesMentorStatus) {
      await historyRepository.save({
        employee: savedEmployee,
        action: 'MENTOR_REMOVED',
        previousValue: 'true',
        newValue: 'false',
        performedBy: { id: managerId },
        reason:
          reason?.trim() ||
          'Automatically removed because the employee level is below Senior.',
      });
    }

    return savedEmployee;
  });
}





async assignMentor(
  id: number,
  isMentor: boolean,
  managerId: number,
  reason?: string,
): Promise<Employee> {
  return this.dataSource.transaction(async (manager) => {
    const employeeRepository = manager.getRepository(Employee);
    const historyRepository = manager.getRepository(EmployeeHistory);

    const employee = await employeeRepository.findOne({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    if (
      isMentor &&
      !['Senior', 'Expert'].includes(employee.professionalLevel)
    ) {
      throw new ConflictException(
        'Only Senior and Expert employees can become Mentors',
      );
    }

    const previousStatus = employee.isMentor;

    if (previousStatus === isMentor) {
      return employee;
    }

    employee.isMentor = isMentor;

    const savedEmployee = await employeeRepository.save(employee);

    await historyRepository.save({
      employee: savedEmployee,
      action: isMentor ? 'MENTOR_ASSIGNED' : 'MENTOR_REMOVED',
      previousValue: String(previousStatus),
      newValue: String(isMentor),
      performedBy: { id: managerId },
      reason: reason?.trim() || null,
    });

    return savedEmployee;
  });
}

async findHistory(id: number): Promise<EmployeeHistory[]> {
  // Confirm that the employee exists
  await this.findOne(id);

  return this.employeeHistoryRepository.find({
    where: {
      employee: { id },
    },
    relations: {
      performedBy: true,
    },
    order: {
      createdAt: 'DESC',
    },
  });
}


  async remove(id: number): Promise<{ message: string }> {
  const employee = await this.findOne(id);

  await this.employeeRepository.softDelete(employee.id);

  return { message: 'Employee deleted successfully' };
}
async restore(id: number): Promise<{ message: string }> {
  const employee = await this.employeeRepository.findOne({
    where: { id },
    withDeleted: true,
  });

  if (!employee) {
    throw new NotFoundException(
      `Employee with ID ${id} not found`,
    );
  }

  if (!employee.deletedAt) {
    throw new ConflictException(
      'This employee is already active',
    );
  }

  await this.employeeRepository.restore(id);

  return {
    message: 'Employee restored successfully',
  };
}
async updateOwnProfile(
  id: number,
  name: string,
  email: string,
) {
  const employee = await this.findOne(id);

  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const duplicateName = await this.employeeRepository.findOne({
    where: { name: trimmedName },
  });

  if (duplicateName && duplicateName.id !== id) {
    throw new ConflictException(
      'An employee with this name already exists',
    );
  }

  const duplicateEmail = await this.findByEmail(normalizedEmail);

  if (duplicateEmail && duplicateEmail.id !== id) {
    throw new ConflictException(
      'This email is already registered',
    );
  }

  employee.name = trimmedName;
  employee.email = normalizedEmail;

  const savedEmployee = await this.employeeRepository.save(employee);

  return {
    id: savedEmployee.id,
    name: savedEmployee.name,
    email: savedEmployee.email,
    role: savedEmployee.role,
    professionalLevel: savedEmployee.professionalLevel,
    isMentor: savedEmployee.isMentor,
  };
}async findByIdWithPassword(id: number): Promise<Employee | null> {
  return this.employeeRepository
    .createQueryBuilder('employee')
    .addSelect('employee.password')
    .where('employee.id = :id', { id })
    .getOne();
}

async updatePasswordHash(
  id: number,
  passwordHash: string,
): Promise<void> {
  const employee = await this.findOne(id);

  employee.password = passwordHash;

  await this.employeeRepository.save(employee);
}
}
