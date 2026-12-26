
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Notification } from './notification.entity.js';
import { Employee } from '../employees/employee.entity.js';
import { NotificationPreferences } from './notification-preferences.entity.js';
import { NotificationsService } from './notifications.service.js';
import { NotificationsController } from './notifications.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Notification,
      Employee,
      NotificationPreferences,
    ]),
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
