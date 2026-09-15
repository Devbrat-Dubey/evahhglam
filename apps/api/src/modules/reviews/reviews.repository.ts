import type { Review, ReviewWithAuthor } from '@evahhglam/types';

import { dataSource } from '../../lib/datasource';
import { getPrisma } from '../../lib/prisma';

export interface ReviewsRepository {
  findApprovedByProduct(productId: string): Promise<ReviewWithAuthor[]>;
  create(input: { productId: string; userId: string; rating: number; title?: string | null; body: string }): Promise<Review>;
}

// ---- Prisma ------------------------------------------------------------------
// TODO: implement against getPrisma(). Kept as a typed shell so the module
// boundary is in place before the feature is built.
const prismaRepo: ReviewsRepository = new Proxy({} as ReviewsRepository, {
  get: (_t, prop) => () => {
    void getPrisma;
    throw new Error(`reviewsRepository.${String(prop)} (prisma) not implemented`);
  },
});

// ---- Memory ------------------------------------------------------------------
const memoryRepo: ReviewsRepository = new Proxy({} as ReviewsRepository, {
  get: (_t, prop) => () => {
    throw new Error(`reviewsRepository.${String(prop)} (memory) not implemented`);
  },
});

export const reviewsRepository: ReviewsRepository = dataSource === 'prisma' ? prismaRepo : memoryRepo;
