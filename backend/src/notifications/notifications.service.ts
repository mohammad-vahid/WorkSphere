
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { NotificationPreferences } from './notification-preferences.entity.js';
import { Notification } from './notification.entity.js';
import { Employee } from '../employees/employee.entity.js';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,

    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,

    @InjectRepository(NotificationPreferences)
    private readonly preferencesRepository: Repository<NotificationPreferences>,
  ) {}

  async create(
    employeeId: number,
    title: string,
    message: string,
    type: string,
  ): Promise<Notification> {
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (!title.trim() || !message.trim() || !type.trim()) {
      throw new BadRequestException(
        'Title, message, and type cannot be empty',
      );
    }

    const notification = this.notificationRepository.create({
      employee,
      title: title.trim(),
      message: message.trim(),
      type: type.trim(),
    });

    return this.notificationRepository.save(notification);
  }

  async findAllForEmployee(
    employeeId: number,
  ): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { employeeId },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async getUnreadCount(employeeId: number): Promise<number> {
    return this.notificationRepository.count({
      where: {
        employeeId,
        isRead: false,
      },
    });
  }

  async markAsRead(
    notificationId: number,
    employeeId: number,
  ): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: {
        id: notificationId,
        employeeId,
      },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();

      return this.notificationRepository.save(notification);
    }

    return notification;
  }

  async markAllAsRead(
    employeeId: number,
  ): Promise<{ affected: number }> {
    const result = await this.notificationRepository.update(
      {
        employeeId,
        isRead: false,
      },
      {
        isRead: true,
        readAt: new Date(),
      },
    );

    return {
      affected: result.affected ?? 0,
    };
  }

  async getPreferences(
    employeeId: number,
  ): Promise<NotificationPreferences> {
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    let preferences = await this.preferencesRepository.findOne({
      where: { employeeId },
    });

    if (!preferences) {
      preferences = this.preferencesRepository.create({
        employeeId,
        employee,
        taskAssignments: true,
        taskUpdates: true,
        projectUpdates: true,
        commentsAndMessages: true,
      });

      preferences = await this.preferencesRepository.save(preferences);
    }

    return preferences;
  }

  async updatePreferences(
    employeeId: number,
    updates: Partial<
      Pick<
        NotificationPreferences,
        | 'taskAssignments'
        | 'taskUpdates'
        | 'projectUpdates'
        | 'commentsAndMessages'
      >
    >,
  ): Promise<NotificationPreferences> {
    const preferences = await this.getPreferences(employeeId);

    Object.assign(preferences, updates);

    return this.preferencesRepository.save(preferences);
  }
}
