import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { categoriesController } from './categories.controller';

export const categoriesRouter = Router();

categoriesRouter.get('/', asyncHandler(categoriesController.list));
categoriesRouter.get('/:slug', asyncHandler(categoriesController.getBySlug));
