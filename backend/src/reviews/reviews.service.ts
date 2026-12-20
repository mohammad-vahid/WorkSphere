
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Review } from './review.entity.js';
import { Submission } from '../submissions/submission.entity.js';
import { Employee } from '../employees/employee.entity.js';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,

    @InjectRepository(Submission)
    private submissionRepository: Repository<Submission>,

    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
  ) {}

  async create(data: {
    submissionId: number;
    reviewerId: number;
    feedback: string;
  }) {
    const { submissionId, reviewerId, feedback } = data;

    if (!feedback || !feedback.trim()) {
      throw new BadRequestException('Feedback is required.');
    }

    const submission = await this.submissionRepository.findOne({
      where: { id: submissionId },
      relations: {
        employee: true,
      },
    });

    if (!submission) {
      throw new NotFoundException('Submission not found.');
    }

    const reviewer = await this.employeeRepository.findOne({
      where: { id: reviewerId },
    });

    if (!reviewer) {
      throw new NotFoundException('Reviewer not found.');
    }

    if (submission.employee.id === reviewer.id) {
      throw new BadRequestException(
        'Employees cannot review their own submissions.',
      );
    }

    const existingReview = await this.reviewRepository.findOne({
      where: {
        submission: { id: submissionId },
      },
    });

    if (existingReview) {
      throw new ConflictException(
        'This submission already has a review.',
      );
    }

    const review = this.reviewRepository.create({
      submission,
      reviewer,
      feedback: feedback.trim(),
      reviewStatus: 'Pending',
      reviewedAt: null,
    });

    return this.reviewRepository.save(review);
  }

  async findAll() {
    return this.reviewRepository.find({
      relations: {
        submission: true,
        reviewer: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async findOne(id: number) {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: {
        submission: true,
        reviewer: true,
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found.');
    }

    return review;
  }

  
  async update(
    id: number,
    data: {
      feedback?: string;
      reviewStatus?: string;
    },
    managerId: number,
  ) {
    const review = await this.findOne(id);

    const allowedStatuses = [
      'Pending',
      'Approved',
      'Needs Changes',
    ];

    if (data.reviewStatus !== undefined) {
      if (!allowedStatuses.includes(data.reviewStatus)) {
        throw new BadRequestException(
          'Invalid review status.',
        );
      }

      review.reviewStatus = data.reviewStatus;
    }

    if (data.feedback !== undefined) {
      if (!data.feedback.trim()) {
        throw new BadRequestException(
          'Feedback cannot be empty.',
        );
      }

      review.feedback = data.feedback.trim();
    }

    review.reviewedAt =
      review.reviewStatus === 'Pending'
        ? null
        : new Date();

    review.updatedById = managerId;

    return this.reviewRepository.save(review);
  }

}
