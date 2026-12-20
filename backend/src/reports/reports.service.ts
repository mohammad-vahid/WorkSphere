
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
import { TaskActivity } from '../tasks/task-activity.entity.js';

@Injectable()
export class ReportsService {
constructor(
  @InjectRepository(Task)
  private readonly taskRepository: Repository<Task>,

  @InjectRepository(Project)
  private readonly projectRepository: Repository<Project>,

  @InjectRepository(TaskActivity)
  private readonly taskActivityRepository: Repository<TaskActivity>,
) {}

  async getOverdueTasks() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tasks = await this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.project', 'project')
      .leftJoinAndSelect('task.assignedTo', 'employee')
      .where('task.dueDate < :today', { today })
      .andWhere('task.status != :status', {
        status: 'Completed',
      })
      .orderBy('task.dueDate', 'ASC')
      .getMany();

    return tasks.map((task) => {
      const dueDate = new Date(task.dueDate!);

      const daysOverdue = Math.floor(
        (today.getTime() - dueDate.getTime()) /
        (1000 * 60 * 60 * 24),
      );

      return {
        taskId: task.id,
        taskTitle: task.title,
        projectName: task.project?.name ?? null,
        employeeName: task.assignedTo?.name ?? null,
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate,
        daysOverdue,
      };
    });
  }

async getTaskStatusReport() {
  const result = await this.taskRepository
    .createQueryBuilder('task')
    .select('COUNT(task.id)', 'totalTasks')
    .addSelect(
      `SUM(CASE WHEN task.status = 'To Do' THEN 1 ELSE 0 END)`,
      'pendingTasks',
    )
    .addSelect(
      `SUM(CASE WHEN task.status = 'In Progress' THEN 1 ELSE 0 END)`,
      'inProgressTasks',
    )
    .addSelect(
      `SUM(CASE WHEN task.status = 'Completed' THEN 1 ELSE 0 END)`,
      'completedTasks',
    )
    .getRawOne();

  const totalTasks = Number(result.totalTasks);
  const pendingTasks = Number(result.pendingTasks);
  const inProgressTasks = Number(result.inProgressTasks);
  const completedTasks = Number(result.completedTasks);

  const completionPercentage =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  return {
    totalTasks,
    pendingTasks,
    inProgressTasks,
    completedTasks,
    completionPercentage,
  };
}

async getProjectPerformanceReport() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const results = await this.projectRepository
    .createQueryBuilder('project')
    .leftJoin(
      Task,
      'task',
      'task.project_id = project.id AND task.deleted_at IS NULL',
    )
    .select('project.id', 'projectId')
    .addSelect('project.name', 'projectName')
    .addSelect('COUNT(task.id)', 'totalTasks')
    .addSelect(
      `SUM(CASE WHEN task.status = 'Completed' THEN 1 ELSE 0 END)`,
      'completedTasks',
    )
    .addSelect(
      `SUM(CASE WHEN task.id IS NOT NULL AND task.status != 'Completed' AND task.due_date < :today THEN 1 ELSE 0 END)`,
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
      remainingTasks: totalTasks - completedTasks,
      overdueTasks: Number(project.overdueTasks),
      progress:
        totalTasks === 0
          ? 0
          : Math.round((completedTasks / totalTasks) * 100),
    };
  });
}


async getTaskActivityReport() {
  const activities = await this.taskActivityRepository
    .createQueryBuilder('activity')
    .leftJoinAndSelect('activity.task', 'task')
    .leftJoinAndSelect('activity.employee', 'employee')
    .orderBy('activity.createdAt', 'DESC')
    .getMany();

  return activities.map((activity) => ({
    activityId: activity.id,
    taskId: activity.taskId,
    taskTitle: activity.task?.title ?? null,
    employeeId: activity.employeeId,
    employeeName: activity.employee?.name ?? null,
    action: activity.action,
    details: activity.details,
    createdAt: activity.createdAt,
  }));
}



}
