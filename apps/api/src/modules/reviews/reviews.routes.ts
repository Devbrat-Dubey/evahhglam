import { reviewSchema } from '@evahhglam/validation';
import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { validate } from '../../middleware/validate';
import { reviewsController } from './reviews.controller';

export const reviewsRouter = Router({ mergeParams: true });

reviewsRouter.get('/', asyncHandler(reviewsController.list));
reviewsRouter.post('/', validate({ body: reviewSchema }), asyncHandler(reviewsController.create));
