
import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { EmployeesService } from '../employees/employees.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly employeesService: EmployeesService,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const employee = await this.employeesService.findByEmail(email);

    if (!employee || !employee.password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordIsValid = await bcrypt.compare(
      password,
      employee.password,
    );

    if (!passwordIsValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = {
      sub: employee.id,
      email: employee.email,
      role: employee.role,
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
      employee: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
      },
    };
  }

  async changePassword(
    employeeId: number,
    currentPassword: string,
    newPassword: string,
  ) {
    const employee =
      await this.employeesService.findByIdWithPassword(employeeId);

    if (!employee || !employee.password) {
      throw new UnauthorizedException('Invalid account');
    }

    const passwordIsValid = await bcrypt.compare(
      currentPassword,
      employee.password,
    );

    if (!passwordIsValid) {
      throw new UnauthorizedException(
        'Current password is incorrect',
      );
    }

    if (currentPassword === newPassword) {
      throw new BadRequestException(
        'New password must be different from the current password',
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await this.employeesService.updatePasswordHash(
      employeeId,
      hashedPassword,
    );

    return {
      message: 'Password changed successfully',
    };
  }
}
