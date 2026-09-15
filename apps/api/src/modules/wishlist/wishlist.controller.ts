import type { Request, Response } from 'express';

import { wishlistService } from './wishlist.service';

export const wishlistController = {
  async get(_req: Request, res: Response) {
    const data = await wishlistService.get('me');
    res.json({ data });
  },

  async toggle(req: Request<{ productId: string }>, res: Response) {
    const data = await wishlistService.toggle('me', req.params.productId);
    res.json({ data });
  },
};
