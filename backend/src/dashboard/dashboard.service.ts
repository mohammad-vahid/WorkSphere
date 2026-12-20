
import {
  Injectable,
} from '@nestjs/common';

import {
  InjectRepository,
} from '@nestjs/typeorm';

import {
  Repository,
} from 'typeorm';

import { Task } from '../tasks/task.entity.js';
import { Project } from '../projects/project.entity.js';
import { Employee } from '../employees/employee.entity.js';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,

    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,

    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
  ) {}


async getOverview() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalProjects,
    totalTasks,
    completedTasks,
    inProgressTasks,
    pendingTasks,
    overdueTasks,
    totalEmployees,
  ] = await Promise.all([
    this.projectRepository.count(),

    this.taskRepository.count(),

    this.taskRepository.count({
      where: { status: 'Completed' },
    }),

    this.taskRepository.count({
      where: { status: 'In Progress' },
    }),

    this.taskRepository.count({
      where: { status: 'To Do' },
    }),

    this.taskRepository
      .createQueryBuilder('task')
      .where('task.due_date < :today', { today })
      .andWhere('task.status != :status', {
        status: 'Completed',
      })
      .getCount(),

    this.employeeRepository.count({
      where: { role: 'Employee' },
    }),
  ]);

  return {
    totalProjects,
    totalTasks,
    completedTasks,
    inProgressTasks,
    pendingTasks,
    overdueTasks,
    totalEmployees,
  };
}





async getProjectStatistics() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const results = await this.projectRepository
    .createQueryBuilder('project')
    .leftJoin(
      Task,
      'task',
      `task.project_id = project.id
       AND task.deleted_at IS NULL`,
    )
    .select('project.id', 'projectId')
    .addSelect('project.name', 'projectName')
    .addSelect('COUNT(task.id)', 'totalTasks')
    .addSelect(
      `SUM(CASE WHEN task.status = 'Completed' THEN 1 ELSE 0 END)`,
      'completedTasks',
    )
    .addSelect(
      `SUM(CASE WHEN task.status = 'In Progress' THEN 1 ELSE 0 END)`,
      'inProgressTasks',
    )
    .addSelect(
      `SUM(CASE WHEN task.status = 'To Do' THEN 1 ELSE 0 END)`,
      'pendingTasks',
    )
    .addSelect(
      `SUM(
        CASE
          WHEN task.due_date < :today
          AND task.status != 'Completed'
          THEN 1 ELSE 0
        END
      )`,
      'overdueTasks',
    )
    .setParameter('today', today)
    .groupBy('project.id')
    .addGroupBy('project.name')
    .getRawMany();

  return results.map((project) => {
    const totalTasks = Number(project.totalTasks);
    const completedTasks = Number(project.completedTasks);

    return {
      projectId: Number(project.projectId),
      projectName: project.projectName,
      totalTasks,
      completedTasks,
      inProgressTasks: Number(project.inProgressTasks),
      pendingTasks: Number(project.pendingTasks),
      remainingTasks: totalTasks - completedTasks,
      overdueTasks: Number(project.overdueTasks),
      progress:
        totalTasks === 0
          ? 0
          : Math.round((completedTasks / totalTasks) * 100),
    };
  });
}







async getEmployeeStatistics() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const results = await this.employeeRepository
    .createQueryBuilder('employee')
    .leftJoin(
      Task,
      'task',
      `task.assigned_to_employee_id = employee.id
       AND task.deleted_at IS NULL`,
    )
    .select('employee.id', 'employeeId')
    .addSelect('employee.name', 'employeeName')
    .addSelect('COUNT(task.id)', 'totalTasks')
    .addSelect(
      `SUM(CASE WHEN task.status = 'Completed' THEN 1 ELSE 0 END)`,
      'completedTasks',
    )
    .addSelect(
      `SUM(CASE WHEN task.status = 'In Progress' THEN 1 ELSE 0 END)`,
      'inProgressTasks',
    )
    .addSelect(
      `SUM(CASE WHEN task.status = 'To Do' THEN 1 ELSE 0 END)`,
      'pendingTasks',
    )
    .addSelect(
      `SUM(
        CASE
          WHEN task.due_date < :today
          AND task.status != 'Completed'
          THEN 1 ELSE 0
        END
      )`,
      'overdueTasks',
    )
    .where('employee.role = :role', { role: 'Employee' })
    
    .setParameter('today', today)
    .groupBy('employee.id')
    .addGroupBy('employee.name')
    .getRawMany();

  return results.map((employee) => {
    const totalTasks = Number(employee.totalTasks);
    const completedTasks = Number(employee.completedTasks);

    return {
      employeeId: Number(employee.employeeId),
      employeeName: employee.employeeName,
      totalTasks,
      completedTasks,
      inProgressTasks: Number(employee.inProgressTasks),
      pendingTasks: Number(employee.pendingTasks),
      overdueTasks: Number(employee.overdueTasks),
      completionPercentage:
        totalTasks === 0
          ? 0
          : Math.round((completedTasks / totalTasks) * 100),
    };
  });
}




}
