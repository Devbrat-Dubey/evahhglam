import { addToCartSchema, updateCartItemSchema } from '@evahhglam/validation';
import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { validate } from '../../middleware/validate';
import { cartController } from './cart.controller';

export const cartRouter = Router();

cartRouter.get('/', asyncHandler(cartController.get));
cartRouter.post('/items', validate({ body: addToCartSchema }), asyncHandler(cartController.addItem));
cartRouter.patch('/items/:itemId', validate({ body: updateCartItemSchema }), asyncHandler(cartController.updateItem));
cartRouter.delete('/items/:itemId', asyncHandler(cartController.removeItem));
