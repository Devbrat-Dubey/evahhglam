import type { Request, Response } from 'express';

import { metalRatesService } from './metalRates.service';

export const metalRatesController = {
  async latest(_req: Request, res: Response) {
    const data = await metalRatesService.getLatestAll();
    res.json({ data });
  },
};
