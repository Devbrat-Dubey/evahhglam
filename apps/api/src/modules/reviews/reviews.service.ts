import type { Review, ReviewWithAuthor } from '@evahhglam/types';
import type { ReviewInput } from '@evahhglam/validation';

import { NotImplementedError } from '../../common/errors';
import { reviewsRepository, type ReviewsRepository } from './reviews.repository';

/** Product reviews. Mounted at /products/:id/reviews (mergeParams). */
export class ReviewsService {
  constructor(private readonly repo: ReviewsRepository = reviewsRepository) {}

  async listForProduct(_productId: string): Promise<ReviewWithAuthor[]> {
    // Returning [] rather than 501 so product pages render cleanly before this lands.
    return [];
  }

  async create(_productId: string, _userId: string, _input: ReviewInput): Promise<Review> {
    // TODO: create, then recompute Product.ratingAverage / ratingCount
    throw new NotImplementedError('reviews.create');
  }
}

export const reviewsService = new ReviewsService();
