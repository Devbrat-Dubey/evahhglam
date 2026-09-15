import type { WishlistWithItems } from '@evahhglam/types';

import { NotImplementedError } from '../../common/errors';
import { wishlistRepository, type WishlistRepository } from './wishlist.repository';

/** Per-user wishlist; requires auth. */
export class WishlistService {
  constructor(private readonly repo: WishlistRepository = wishlistRepository) {}

  async get(_userId: string): Promise<WishlistWithItems> {
    throw new NotImplementedError('wishlist.get');
  }

  async toggle(_userId: string, _productId: string): Promise<WishlistWithItems> {
    throw new NotImplementedError('wishlist.toggle');
  }
}

export const wishlistService = new WishlistService();
