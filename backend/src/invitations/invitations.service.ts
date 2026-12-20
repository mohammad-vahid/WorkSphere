

import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull , DataSource} from 'typeorm';
import { randomBytes, createHash } from 'crypto';
import * as bcrypt from 'bcrypt';
import { Invitation } from './invitation.entity.js';
import { Employee } from '../employees/employee.entity.js';

@Injectable()
export class InvitationsService {
constructor(
  @InjectRepository(Invitation)
  private readonly invitationRepository: Repository<Invitation>,

  @InjectRepository(Employee)
  private readonly employeeRepository: Repository<Employee>,

  private readonly dataSource: DataSource,
) {}

  async createInvitation(email: string, managerId: number) {
    // 1. Normalize the email.
    const normalizedEmail = email.trim().toLowerCase();

    // 2. Check whether an employee already has this email.
    const existingEmployee = await this.employeeRepository
      .createQueryBuilder('employee')
      .withDeleted()
      .where('LOWER(employee.email) = LOWER(:email)', {
        email: normalizedEmail,
      })
      .getOne();

    if (existingEmployee) {
      throw new ConflictException(
        'An employee with this email already exists',
      );
    }

    // 3. Check for an existing pending invitation.
   let invitation = await this.invitationRepository.findOne({
  where: {
    email: normalizedEmail,
    acceptedAt: IsNull(),
    revokedAt: IsNull(),
  },
});

    if (invitation && invitation.expiresAt > new Date()) {
      throw new ConflictException(
        'An active invitation already exists for this email',
      );
    }

    // 4. Generate a secure random token.
    const token = randomBytes(32).toString('hex');

    // 5. Hash the token before storing it.
    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    // 6. Set expiration to 48 hours from now.
    const expiresAt = new Date(
      Date.now() + 48 * 60 * 60 * 1000,
    );

    // 7. Create or reuse the invitation record.
    if (!invitation) {
      invitation = this.invitationRepository.create({
        email: normalizedEmail,
        tokenHash,
        expiresAt,
        createdBy: { id: managerId } as Employee,
      });
    } else {
      invitation.tokenHash = tokenHash;
      invitation.expiresAt = expiresAt;
      invitation.createdBy = { id: managerId } as Employee;
    }

    const savedInvitation =
      await this.invitationRepository.save(invitation);

    // 8. Return the raw token only once.
    return {
      id: savedInvitation.id,
      email: savedInvitation.email,
      token,
      expiresAt: savedInvitation.expiresAt,
    };
  }

async findAll() {
  const invitations = await this.invitationRepository.find({
   relations: {
  createdBy: true,
},
  });

  // Never expose token hashes through the API.
  return invitations.map((invitation) => ({
    id: invitation.id,
    email: invitation.email,
    expiresAt: invitation.expiresAt,
    acceptedAt: invitation.acceptedAt,
    revokedAt: invitation.revokedAt,
    createdAt: invitation.createdAt,
    createdBy: invitation.createdBy
      ? {
          id: invitation.createdBy.id,
          name: invitation.createdBy.name,
        }
      : null,
    status: invitation.acceptedAt
      ? 'Accepted'
      : invitation.revokedAt
        ? 'Revoked'
        : invitation.expiresAt <= new Date()
          ? 'Expired'
          : 'Pending',
  }));
}

async revokeInvitation(id: number) {
  const invitation = await this.invitationRepository.findOne({
    where: { id },
  });

  if (!invitation) {
    throw new NotFoundException('Invitation not found');
  }

  if (invitation.acceptedAt) {
    throw new BadRequestException(
      'An accepted invitation cannot be revoked',
    );
  }

  if (invitation.revokedAt) {
    throw new BadRequestException(
      'This invitation has already been revoked',
    );
  }

  invitation.revokedAt = new Date();

  await this.invitationRepository.save(invitation);

  return {
    message: 'Invitation revoked successfully',
    id: invitation.id,
  };
}
async acceptInvitation(
  token: string,
  name: string,
  password: string,
) {
  const normalizedName = name.trim();

  if (!token || !normalizedName || !password) {
    throw new BadRequestException(
      'Token, name, and password are required',
    );
  }

  if (normalizedName.length > 100) {
    throw new BadRequestException(
      'Name cannot exceed 100 characters',
    );
  }

  if (password.length < 8) {
    throw new BadRequestException(
      'Password must be at least 8 characters long',
    );
  }

  const tokenHash = createHash('sha256')
    .update(token)
    .digest('hex');

  return this.dataSource.transaction(async (manager) => {
    const invitation = await manager
      .getRepository(Invitation)
      .createQueryBuilder('invitation')
      .setLock('pessimistic_write')
      .where('invitation.tokenHash = :tokenHash', {
        tokenHash,
      })
      .getOne();

    if (!invitation) {
      throw new BadRequestException(
        'Invalid invitation token',
      );
    }

    if (invitation.revokedAt) {
      throw new BadRequestException(
        'This invitation has been revoked',
      );
    }

    if (invitation.acceptedAt) {
      throw new BadRequestException(
        'This invitation has already been accepted',
      );
    }

    if (invitation.expiresAt <= new Date()) {
      throw new BadRequestException(
        'This invitation has expired',
      );
    }

    const employeeRepository = manager.getRepository(Employee);

    const existingEmployee = await employeeRepository
      .createQueryBuilder('employee')
      .withDeleted()
      .where('LOWER(employee.email) = LOWER(:email)', {
        email: invitation.email,
      })
      .getOne();

    if (existingEmployee) {
      throw new ConflictException(
        'An employee with this email already exists',
      );
    }

    const existingName = await employeeRepository.findOne({
      where: { name: normalizedName },
      withDeleted: true,
    });

    if (existingName) {
      throw new ConflictException(
        'An employee with this name already exists',
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const employee = employeeRepository.create({
      name: normalizedName,
      email: invitation.email,
      password: hashedPassword,
      role: 'Employee',
      professionalLevel: 'Intern',
      isMentor: false,
    });

    const savedEmployee = await employeeRepository.save(employee);

    invitation.acceptedAt = new Date();

    await manager.getRepository(Invitation).save(invitation);

    return {
      message: 'Invitation accepted successfully',
      employee: {
        id: savedEmployee.id,
        name: savedEmployee.name,
        email: savedEmployee.email,
        role: savedEmployee.role,
        professionalLevel: savedEmployee.professionalLevel,
      },
    };
  });
}

}
