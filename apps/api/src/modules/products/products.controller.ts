import type { ProductListQuery } from '@evahhglam/validation';
import type { Request, Response } from 'express';

import { productsService } from './products.service';

export const productsController = {
  async list(req: Request, res: Response) {
    // req.query has already been parsed + coerced by validate()
    const result = await productsService.list(req.query as unknown as ProductListQuery);
    res.json(result);
  },

  async getOne(req: Request<{ id: string }>, res: Response) {
    const data = await productsService.getByIdOrSlug(req.params.id);
    res.json({ data });
  },
};
