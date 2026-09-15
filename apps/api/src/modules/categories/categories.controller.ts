import type { Request, Response } from 'express';

import { categoriesService } from './categories.service';

export const categoriesController = {
  async list(_req: Request, res: Response) {
    const data = await categoriesService.getTree();
    res.json({ data });
  },

  async getBySlug(req: Request<{ slug: string }>, res: Response) {
    const data = await categoriesService.getBySlug(req.params.slug);
    res.json({ data });
  },
};
