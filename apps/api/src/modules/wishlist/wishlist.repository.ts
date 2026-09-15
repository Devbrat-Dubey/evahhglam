import type { WishlistWithItems } from '@evahhglam/types';

import { dataSource } from '../../lib/datasource';
import { getPrisma } from '../../lib/prisma';

export interface WishlistRepository {
  findByUserId(userId: string): Promise<WishlistWithItems | null>;
  addItem(userId: string, productId: string): Promise<WishlistWithItems>;
  removeItem(userId: string, productId: string): Promise<WishlistWithItems>;
}

// ---- Prisma ------------------------------------------------------------------
// TODO: implement against getPrisma(). Kept as a typed shell so the module
// boundary is in place before the feature is built.
const prismaRepo: WishlistRepository = new Proxy({} as WishlistRepository, {
  get: (_t, prop) => () => {
    void getPrisma;
    throw new Error(`wishlistRepository.${String(prop)} (prisma) not implemented`);
  },
});

// ---- Memory ------------------------------------------------------------------
const memoryRepo: WishlistRepository = new Proxy({} as WishlistRepository, {
  get: (_t, prop) => () => {
    throw new Error(`wishlistRepository.${String(prop)} (memory) not implemented`);
  },
});

export const wishlistRepository: WishlistRepository = dataSource === 'prisma' ? prismaRepo : memoryRepo;
