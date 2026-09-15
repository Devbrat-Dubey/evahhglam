import type { ReviewInput } from '@evahhglam/validation';
import type { Request, Response } from 'express';

import { reviewsService } from './reviews.service';

export const reviewsController = {
  async list(req: Request<{ id: string }>, res: Response) {
    const data = await reviewsService.listForProduct(req.params.id);
    res.json({ data });
  },

  async create(req: Request<{ id: string }, unknown, ReviewInput>, res: Response) {
    const data = await reviewsService.create(req.params.id, 'me', req.body);
    res.status(201).json({ data });
  },
};
