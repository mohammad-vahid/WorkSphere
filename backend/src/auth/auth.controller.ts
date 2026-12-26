import { Body, Controller, Post, Patch, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { JwtAuthGuard } from './jwt-auth.guard.js';
import { EmployeesService } from '../employees/employees.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { ChangePasswordDto } from './dto/change-password.dto.js';

import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';

@ApiTags('Auth')
@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly employeesService: EmployeesService,
  ) {}

  @Post('login')
  @ApiOperation({
    summary: 'Login with email and password',
  })
  @ApiBody({
    type: LoginDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful. Returns the authentication result.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid login information',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid email or password',
  })
  async login(@Body() body: LoginDto) {
    return this.authService.login(body.email, body.password);
  }
  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update the logged-in employee profile',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async updateProfile(
    @Body() body: UpdateProfileDto,
    @Req() request: { user: { id: number } },
  ) {
    return this.employeesService.updateOwnProfile(
      request.user.id,
      body.name,
      body.email,
    );
  }
  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change current user password' })
  async changePassword(
    @Req() request: { user: { id: number } },
    @Body() body: ChangePasswordDto,
  ) {
    return this.authService.changePassword(
      request.user.id,
      body.currentPassword,
      body.newPassword,
    );
  }
}
