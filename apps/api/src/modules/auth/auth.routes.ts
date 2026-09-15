import { loginSchema, registerSchema } from '@evahhglam/validation';
import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { validate } from '../../middleware/validate';
import { authController } from './auth.controller';

export const authRouter = Router();

authRouter.post('/register', validate({ body: registerSchema }), asyncHandler(authController.register));
authRouter.post('/login', validate({ body: loginSchema }), asyncHandler(authController.login));
