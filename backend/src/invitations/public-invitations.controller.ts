
import {
  Controller,
  Post,
  Body,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';

import { InvitationsService } from './invitations.service.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto.js';

@ApiTags('Public Invitations')
@Controller('api/invitations')
export class PublicInvitationsController {
  constructor(
    private readonly invitationsService: InvitationsService,
  ) {}

  @Post('accept')
  @ApiOperation({
    summary: 'Accept an invitation and register an employee',
  })
  @ApiBody({
    type: AcceptInvitationDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Invitation accepted and employee registered',
  })
  async acceptInvitation(
    @Body() body: AcceptInvitationDto,
  ) {
    return this.invitationsService.acceptInvitation(
      body.token,
      body.name,
      body.password,
    );
  }
}
