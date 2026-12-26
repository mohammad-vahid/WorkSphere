
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { EmployeesModule } from './employees/employees.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ProjectsModule } from './projects/projects.module.js';
import { TasksModule } from './tasks/tasks.module.js';
import { SubmissionsModule } from './submissions/submissions.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { InvitationsModule } from './invitations/invitations.module.js';
import { ChatModule } from './chat/chat.module.js';
import { NotesModule } from './notes/notes.module.js';
import { BookmarksModule } from './bookmarks/bookmarks.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const options = {
          type: 'postgres' as const,
          host: configService.get<string>('DB_HOST'),
          port: Number(configService.get<string>('DB_PORT')),
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_DATABASE'),
          autoLoadEntities: true,
          synchronize: false,
        };

        console.log('WORKSPHERE DATABASE CONFIG:', {
          host: options.host,
          port: options.port,
          username: options.username,
          database: options.database,
          synchronize: options.synchronize,
        });

        return options;
      },
    }),

    EmployeesModule,
    AuthModule,
    ProjectsModule,
    TasksModule,
    SubmissionsModule,
    ReviewsModule,
    DashboardModule,
    NotificationsModule,
    ReportsModule,
    InvitationsModule,
    ChatModule,
    NotesModule,
    BookmarksModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
