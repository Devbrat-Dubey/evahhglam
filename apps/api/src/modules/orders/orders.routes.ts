import { checkoutSchema } from '@evahhglam/validation';
import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { validate } from '../../middleware/validate';
import { ordersController } from './orders.controller';

export const ordersRouter = Router();

ordersRouter.post('/', validate({ body: checkoutSchema }), asyncHandler(ordersController.create));
ordersRouter.get('/:id', asyncHandler(ordersController.getOne));
