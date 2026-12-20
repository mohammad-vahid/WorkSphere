
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Review } from './review.entity.js';
import { Submission } from '../submissions/submission.entity.js';
import { Employee } from '../employees/employee.entity.js';

import { ReviewsService } from './reviews.service.js';
import { ReviewsController } from './reviews.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Review,
      Submission,
      Employee,
    ]),
  ],
  providers: [ReviewsService],
  controllers: [ReviewsController],
  exports: [ReviewsService],
})
export class ReviewsModule {}

