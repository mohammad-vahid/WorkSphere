
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseIntPipe,
  BadRequestException,
  UseGuards,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { ReviewsService } from './reviews.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    email: string;
    role: string;
  };
}

@ApiTags('Reviews')
@ApiBearerAuth()
@Controller('api/reviews')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Manager')
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
  ) {}

  // Create a review
  @Post()
  @ApiOperation({ summary: 'Create a review (Manager only)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        submissionId: { type: 'integer', example: 1 },
        feedback: {
          type: 'string',
          example: 'Good implementation. The function works correctly.',
        },
      },
      required: ['submissionId', 'feedback'],
    },
  })
  @ApiResponse({ status: 201, description: 'Review created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid submission ID or feedback' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
  create(
    @Body()
    body: {
      submissionId?: number;
      feedback?: string;
    },
    @Req() request: AuthenticatedRequest,
  ) {
    if (!Number.isInteger(body?.submissionId)) {
      throw new BadRequestException('Valid submissionId is required');
    }

    if (typeof body.feedback !== 'string' || !body.feedback.trim()) {
      throw new BadRequestException('Review feedback is required');
    }

    return this.reviewsService.create({
      submissionId: body.submissionId!,
      reviewerId: request.user.id,
      feedback: body.feedback.trim(),
    });
  }

  // Get all reviews
  @Get()
  @ApiOperation({ summary: 'Get all reviews (Manager only)' })
  @ApiResponse({ status: 200, description: 'Reviews retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
  findAll() {
    return this.reviewsService.findAll();
  }

  // Get one review
  @Get(':id')
  @ApiOperation({ summary: 'Get a review by ID (Manager only)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Review retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reviewsService.findOne(id);
  }

  // Update review status or feedback
  @Patch(':id')
  @ApiOperation({ summary: 'Update review feedback or status (Manager only)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        feedback: {
          type: 'string',
          example: 'Please improve the error handling.',
        },
        reviewStatus: {
          type: 'string',
          enum: ['Pending', 'Approved', 'Needs Changes'],
          example: 'Approved',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Review updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid review information' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden: Manager access required' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      feedback?: string;
      reviewStatus?: string;
    },
    @Req() request: AuthenticatedRequest,
  ) {
    return this.reviewsService.update(
      id,
      body,
      request.user.id,
    );
  }

}
