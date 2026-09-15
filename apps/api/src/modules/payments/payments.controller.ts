import type { CreatePaymentIntentInput } from '@evahhglam/validation';
import type { Request, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';

import { paymentsService } from './payments.service';

export const paymentsController = {
  async createIntent(req: Request<ParamsDictionary, unknown, CreatePaymentIntentInput>, res: Response) {
    const data = await paymentsService.createIntent(req.body.orderId, req.body.provider);
    res.status(201).json({ data });
  },
};
