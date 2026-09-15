import { productListQuerySchema } from '@evahhglam/validation';
import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { validate } from '../../middleware/validate';
import { reviewsRouter } from '../reviews/reviews.routes';
import { productsController } from './products.controller';

export const productsRouter = Router();

productsRouter.get('/', validate({ query: productListQuerySchema }), asyncHandler(productsController.list));
productsRouter.get('/:id', asyncHandler(productsController.getOne));

// Nested: /api/products/:id/reviews
productsRouter.use('/:id/reviews', reviewsRouter);
