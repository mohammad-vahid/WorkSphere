
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationsService } from '../notifications/notifications.service.js';
import { Task } from './task.entity.js';
import { TaskComment } from './task-comment.entity.js';
import { TaskActivity } from './task-activity.entity.js';
import { Employee } from '../employees/employee.entity.js';
import { Project } from '../projects/project.entity.js';
import { TaskChecklist } from './task-checklist.entity.js';
import { UpdateTaskChecklistDto } from './dto/update-task-checklist.dto.js';
const priorities = ['Low', 'Medium', 'High'];
const statuses = ['To Do', 'In Progress', 'Completed'];

interface CreateTaskData {
  title: string;
  projectId: number;
  employeeId: number;
  priority?: string;
  status?: string;
  dueDate?: string | null;
}


interface UpdateTaskData {
  title?: string;
  projectId?: number;
  employeeId?: number;
  priority?: string;
  status?: string;
  dueDate?: string | null;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,

    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,

    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,

    @InjectRepository(TaskComment)
private readonly taskCommentRepository: Repository<TaskComment>,


@InjectRepository(TaskActivity)
private readonly taskActivityRepository: Repository<TaskActivity>,
private readonly notificationsService: NotificationsService,

@InjectRepository(TaskChecklist)
private readonly taskChecklistRepository: Repository<TaskChecklist>,
  ) {}


async getComments(
  taskId: number,
  employeeId: number,
  role: string,
): Promise<TaskComment[]> {
  // 1. Find the active task.
  const task = await this.findOne(taskId);

  // 2. Employees can only view comments on their assigned tasks.
  if (
    role === 'Employee' &&
    task.assignedTo.id !== employeeId
  ) {
    throw new NotFoundException('Task not found');
  }

  // 3. Retrieve comments.
  return this.taskCommentRepository.find({
    where: {
      task: { id: task.id },
    },
    relations: {
      employee: true,
    },
    order: {
      createdAt: 'ASC',
    },
  });
}
async updateComment(
  commentId: number,
  employeeId: number,
  content: string,
): Promise<TaskComment> {
  // 1. Find the active comment.
  const comment = await this.taskCommentRepository.findOne({
    where: { id: commentId },
    relations: {
      task: true,
      employee: true,
    },
  });

  if (!comment) {
    throw new NotFoundException('Comment not found');
  }

  // 2. Check comment ownership.
  if (comment.employeeId !== employeeId) {
    throw new NotFoundException('Comment not found');
  }

  // 3. Validate the new content.
  const cleanContent = content.trim();

  if (!cleanContent) {
    throw new BadRequestException('Comment cannot be empty');
  }

  // 4. Update and save the comment.
  comment.content = cleanContent;

  const updatedComment = await this.taskCommentRepository.save(comment);

  // 5. Record the activity.
  const activity = this.taskActivityRepository.create({
    task: comment.task,
    employee: comment.employee,
    action: 'COMMENT_UPDATED',
    details: `Comment updated (ID: ${comment.id})`,
  });

  await this.taskActivityRepository.save(activity);

  return updatedComment;
}

  async create(
  data: CreateTaskData,
  managerId: number,
): Promise<Task> {
  const title = data.title.trim();

  if (!title) {
    throw new BadRequestException('Task title is required');
  }

  const employee = await this.employeeRepository.findOne({
    where: { id: data.employeeId },
  });

  if (!employee) {
    throw new NotFoundException('Employee not found');
  }

  const project = await this.projectRepository.findOne({
    where: { id: data.projectId },
  });

  if (!project) {
    throw new NotFoundException('Project not found');
  }

  const priority = data.priority ?? 'Medium';
  const status = data.status ?? 'To Do';

  if (!priorities.includes(priority)) {
    throw new BadRequestException('Invalid task priority');
  }

  if (!statuses.includes(status)) {
    throw new BadRequestException('Invalid task status');
  }

  const task = this.taskRepository.create({
    title,
    assignedTo: employee,
    project,
    priority,
    status,
    dueDate: data.dueDate ? new Date(data.dueDate) : null,
  });

  const savedTask = await this.taskRepository.save(task);

const manager = await this.employeeRepository.findOne({
  where: { id: managerId },
});

if (!manager) {
  throw new NotFoundException('Manager not found');
}

const activity = this.taskActivityRepository.create({
  task: savedTask,
  employee: manager,
  action: 'TASK_CREATED',
  details: `Task "${savedTask.title}" was created`,
});

await this.taskActivityRepository.save(activity);

// Notify the employee assigned to this task.
await this.notificationsService.create(
  savedTask.assignedTo.id,
  'New task assigned',
  `You have been assigned the task "${savedTask.title}".`,
  'TASK_ASSIGNED',
);

return savedTask;
}

async findAll(): Promise<Task[]> {
  return this.taskRepository.find({
    relations: {
      project: true,
      assignedTo: true,
      submissions: {
        employee: true,
      },
    },
    order: { id: 'ASC' },
  });
}

async removeComment(
  commentId: number,
  employeeId: number,
  role: string,
): Promise<{ message: string }> {
  // 1. Find the active comment.
  const comment = await this.taskCommentRepository.findOne({
    where: { id: commentId },
    relations: {
      task: true,
      employee: true,
    },
  });

  if (!comment) {
    throw new NotFoundException('Comment not found');
  }

  // 2. Employees can delete only their own comments.
  // Managers can delete any comment.
  if (
    role !== 'Manager' &&
    comment.employeeId !== employeeId
  ) {
    throw new NotFoundException('Comment not found');
  }

  // 3. Soft-delete the comment.
  await this.taskCommentRepository.softDelete(commentId);

  // 4. Record the activity.
  const activity = this.taskActivityRepository.create({
    task: comment.task,
    employee: await this.employeeRepository.findOne({
      where: { id: employeeId },
    }),
    action: 'COMMENT_DELETED',
    details: `Comment deleted (ID: ${commentId})`,
  });

  await this.taskActivityRepository.save(activity);

  return { message: 'Comment deleted successfully' };
}

async getActivities(
  taskId: number,
  employeeId: number,
  role: string,
): Promise<TaskActivity[]> {
  // 1. Find the active task.
  const task = await this.findOne(taskId);

  // 2. Employees can only view history of their assigned tasks.
  if (
    role === 'Employee' &&
    task.assignedTo.id !== employeeId
  ) {
    throw new NotFoundException('Task not found');
  }

  // 3. Retrieve activity history.
  return this.taskActivityRepository.find({
    where: {
      task: { id: task.id },
    },
    relations: {
      employee: true,
    },
    order: {
      createdAt: 'DESC',
    },
  });
}
async findMyTasks(employeeId: number): Promise<Task[]> {
  return this.taskRepository.find({
    where: {
      assignedTo: { id: employeeId },
    },
    relations: {
      project: true,
      assignedTo: true,
    },
    order: { id: 'ASC' },
  });
}

async updateMyTaskStatus(
  id: number,
  employeeId: number,
  status: string,
): Promise<Task> {
  const task = await this.findOne(id);

  if (task.assignedTo.id !== employeeId) {
    throw new NotFoundException('Task not found');
  }

  if (!statuses.includes(status)) {
    throw new BadRequestException('Invalid task status');
  }

  const previousStatus = task.status;

  if (previousStatus === status) {
    return task;
  }

  task.status = status;
  task.updatedById = employeeId;

  const updatedTask = await this.taskRepository.save(task);

  const activity = this.taskActivityRepository.create({
    task: updatedTask,
    employee: task.assignedTo,
    action: 'TASK_STATUS_CHANGED',
    details: `Status changed from "${previousStatus}" to "${status}"`,
  });

 await this.taskActivityRepository.save(activity);

// Find all active Managers.
const managers = await this.employeeRepository.find({
  where: { role: 'Manager' },
});

// Notify Managers about the status change.
for (const manager of managers) {
  await this.notificationsService.create(
    manager.id,
    'Task status updated',
    `${task.assignedTo.name} changed the status of task "${task.title}" from "${previousStatus}" to "${status}".`,
    'TASK_STATUS_CHANGED',
  );
}

return updatedTask;
}


 async findOne(id: number): Promise<Task> {
  const task = await this.taskRepository.findOne({
    where: { id },
    relations: {
      project: true,
      assignedTo: true,
      submissions: {
        employee: true,
      },
    },
  });

  if (!task) {
    throw new NotFoundException(`Task with ID ${id} not found`);
  }

  return task;
}

async update(
  id: number,
  data: UpdateTaskData,
  managerId: number,
): Promise<Task> {
  const task = await this.findOne(id);

  // Remember who was assigned before this update.
  const previousEmployeeId = task.assignedTo.id;

  const changes: string[] = [];

  if (data.title !== undefined) {
    const title = data.title.trim();

    if (!title) {
      throw new BadRequestException('Task title cannot be empty');
    }

    if (task.title !== title) {
      changes.push(`Title changed from "${task.title}" to "${title}"`);
      task.title = title;
    }
  }

  if (data.dueDate !== undefined) {
    const newDueDate =
      data.dueDate === null ? null : new Date(data.dueDate);

    const oldDueDate = task.dueDate?.toISOString() ?? null;
    const updatedDueDate = newDueDate?.toISOString() ?? null;

    if (oldDueDate !== updatedDueDate) {
      changes.push('Task deadline changed');
      task.dueDate = newDueDate;
    }
  }

  if (data.employeeId !== undefined) {
    const employee = await this.employeeRepository.findOne({
      where: { id: data.employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (task.assignedTo.id !== employee.id) {
      changes.push(
        `Task reassigned from employee ${task.assignedTo.id} to ${employee.id}`,
      );
      task.assignedTo = employee;
    }
  }

  if (data.projectId !== undefined) {
    const project = await this.projectRepository.findOne({
      where: { id: data.projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (task.project.id !== project.id) {
      changes.push(
        `Project changed from ${task.project.id} to ${project.id}`,
      );
      task.project = project;
    }
  }

  if (data.priority !== undefined) {
    if (!priorities.includes(data.priority)) {
      throw new BadRequestException('Invalid task priority');
    }

    if (task.priority !== data.priority) {
      changes.push(
        `Priority changed from "${task.priority}" to "${data.priority}"`,
      );
      task.priority = data.priority;
    }
  }

  if (data.status !== undefined) {
    if (!statuses.includes(data.status)) {
      throw new BadRequestException('Invalid task status');
    }

    if (task.status !== data.status) {
      changes.push(
        `Status changed from "${task.status}" to "${data.status}"`,
      );
      task.status = data.status;
    }
  }

  if (changes.length === 0) {
    return task;
  }

  task.updatedById = managerId;

  const updatedTask = await this.taskRepository.save(task);

  const manager = await this.employeeRepository.findOne({
    where: { id: managerId },
  });

  if (!manager) {
    throw new NotFoundException('Manager not found');
  }

  const activity = this.taskActivityRepository.create({
    task: updatedTask,
    employee: manager,
    action: 'TASK_UPDATED',
    details: changes.join('; '),
  });

 await this.taskActivityRepository.save(activity);

// Notify the new employee if the task was reassigned.
if (
  updatedTask.assignedTo.id !== previousEmployeeId
) {
  await this.notificationsService.create(
    updatedTask.assignedTo.id,
    'New task assigned',
    `You have been assigned the task "${updatedTask.title}".`,
    'TASK_ASSIGNED',
  );
}

return updatedTask;
}
 
async remove(
  id: number,
  managerId: number,
): Promise<{ message: string }> {
  const task = await this.findOne(id);

  const manager = await this.employeeRepository.findOne({
    where: { id: managerId },
  });

  if (!manager) {
    throw new NotFoundException('Manager not found');
  }

  await this.taskRepository.softDelete(task.id);

  const activity = this.taskActivityRepository.create({
    task,
    employee: manager,
    action: 'TASK_DELETED',
    details: `Task "${task.title}" was deleted`,
  });

  await this.taskActivityRepository.save(activity);

  return { message: 'Task deleted successfully' };
}

  async restore(
  id: number,
  managerId: number,
): Promise<{ message: string }> {
  const task = await this.taskRepository.findOne({
    where: { id },
    withDeleted: true,
  });

  if (!task) {
    throw new NotFoundException(`Task with ID ${id} not found`);
  }

  if (!task.deletedAt) {
    throw new ConflictException('This task is already active');
  }

  const manager = await this.employeeRepository.findOne({
    where: { id: managerId },
  });

  if (!manager) {
    throw new NotFoundException('Manager not found');
  }

  await this.taskRepository.restore(id);

  const activity = this.taskActivityRepository.create({
    task,
    employee: manager,
    action: 'TASK_RESTORED',
    details: `Task "${task.title}" was restored`,
  });

  await this.taskActivityRepository.save(activity);

  return { message: 'Task restored successfully' };
}

  async addComment(
  taskId: number,
  employeeId: number,
  role: string,
  content: string,
): Promise<TaskComment> {
  // 1. Find the active task.
  const task = await this.findOne(taskId);

  // 2. Employees can comment only on their assigned tasks.
  if (
    role === 'Employee' &&
    task.assignedTo.id !== employeeId
  ) {
    throw new NotFoundException('Task not found');
  }

  // 3. Find the active employee.
  const employee = await this.employeeRepository.findOne({
    where: { id: employeeId },
  });

  if (!employee) {
    throw new NotFoundException('Employee not found');
  }

  // 4. Validate the comment.
  const cleanContent = content.trim();

  if (!cleanContent) {
    throw new BadRequestException('Comment cannot be empty');
  }

  // 5. Create and save the comment.
  const comment = this.taskCommentRepository.create({
    task,
    employee,
    content: cleanContent,
  });

  const savedComment = await this.taskCommentRepository.save(comment);

  // 6. Record the activity.
  const activity = this.taskActivityRepository.create({
    task,
    employee,
    action: 'COMMENT_ADDED',
    details: `Comment added (ID: ${savedComment.id})`,
  });

 await this.taskActivityRepository.save(activity);

// 7. Notify the assigned employee about the new comment.
// Do not notify the employee if they wrote the comment themselves.
if (task.assignedTo.id !== employeeId) {
  await this.notificationsService.create(
    task.assignedTo.id,
    'New comment on your task',
    `${employee.name} commented on the task "${task.title}".`,
    'TASK_COMMENT',
  );
}

return savedComment;
}
  async getChecklists(
    taskId: number,
    employeeId: number,
    role: string,
  ) {
    const task = await this.taskRepository.findOne({
      where: { id: taskId },
      relations: { assignedTo: true },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (role === 'Employee' && task.assignedTo.id !== employeeId) {
      throw new NotFoundException('Task not found');
    }

    return this.taskChecklistRepository.find({
      where: { taskId },
      order: { createdAt: 'ASC' },
    });
  }
    async addChecklist(
    taskId: number,
    employeeId: number,
    role: string,
    title: string,
  ) {
    const task = await this.taskRepository.findOne({
      where: { id: taskId },
      relations: { assignedTo: true },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (role === 'Employee' && task.assignedTo.id !== employeeId) {
      throw new NotFoundException('Task not found');
    }

    const cleanTitle = title.trim();

    if (!cleanTitle) {
      throw new BadRequestException('Checklist title cannot be empty');
    }

    const checklist = this.taskChecklistRepository.create({
      taskId: task.id,
      task,
      title: cleanTitle,
      isCompleted: false,
    });

    return this.taskChecklistRepository.save(checklist);
  }
    async updateChecklist(
    checklistId: number,
    employeeId: number,
    role: string,
    data: UpdateTaskChecklistDto,
  ) {
    const checklist = await this.taskChecklistRepository.findOne({
      where: { id: checklistId },
      relations: {
        task: {
          assignedTo: true,
        },
      },
    });

    if (!checklist) {
      throw new NotFoundException('Checklist item not found');
    }

    if (
      role === 'Employee' &&
      checklist.task.assignedTo.id !== employeeId
    ) {
      throw new NotFoundException('Checklist item not found');
    }

    if (data.title !== undefined) {
      const cleanTitle = data.title.trim();

      if (!cleanTitle) {
        throw new BadRequestException('Checklist title cannot be empty');
      }

      checklist.title = cleanTitle;
    }

    if (data.isCompleted !== undefined) {
      checklist.isCompleted = data.isCompleted;
    }

    return this.taskChecklistRepository.save(checklist);
  }
    async removeChecklist(
    checklistId: number,
    employeeId: number,
    role: string,
  ) {
    const checklist = await this.taskChecklistRepository.findOne({
      where: { id: checklistId },
      relations: {
        task: {
          assignedTo: true,
        },
      },
    });

    if (!checklist) {
      throw new NotFoundException('Checklist item not found');
    }

    if (
      role === 'Employee' &&
      checklist.task.assignedTo.id !== employeeId
    ) {
      throw new NotFoundException('Checklist item not found');
    }

    await this.taskChecklistRepository.remove(checklist);

    return {
      message: 'Checklist item deleted successfully',
    };
  }
}
