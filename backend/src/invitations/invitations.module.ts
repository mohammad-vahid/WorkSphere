
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Invitation } from './invitation.entity.js';
import { Employee } from '../employees/employee.entity.js';

import { InvitationsService } from './invitations.service.js';
import { InvitationsController } from './invitations.controller.js';

import { AuthModule } from '../auth/auth.module.js';
import { PublicInvitationsController } from './public-invitations.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Invitation, Employee]),
    AuthModule,
  ],
  controllers:
  [InvitationsController ,
    PublicInvitationsController,
  ],
  providers: [InvitationsService],
  exports: [InvitationsService],
})
export class InvitationsModule {}
