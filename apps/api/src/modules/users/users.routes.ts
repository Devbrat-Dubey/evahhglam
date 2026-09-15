import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { usersController } from './users.controller';

export const usersRouter = Router();

usersRouter.get('/me', asyncHandler(usersController.me));
