import { createPaymentIntentSchema } from '@evahhglam/validation';
import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { validate } from '../../middleware/validate';
import { paymentsController } from './payments.controller';

export const paymentsRouter = Router();

paymentsRouter.post(
  '/create-intent',
  validate({ body: createPaymentIntentSchema }),
  asyncHandler(paymentsController.createIntent),
);

// Webhooks land here later: POST /payments/webhook/:provider (raw body, signature-verified)
