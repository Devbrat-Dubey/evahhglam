import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { wishlistController } from './wishlist.controller';

export const wishlistRouter = Router();

wishlistRouter.get('/', asyncHandler(wishlistController.get));
wishlistRouter.post('/:productId', asyncHandler(wishlistController.toggle));
wishlistRouter.delete('/:productId', asyncHandler(wishlistController.toggle));
