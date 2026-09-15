import type { LoginInput, RegisterInput } from '@evahhglam/validation';
import type { Request, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';

import { authService } from './auth.service';

export const authController = {
  async register(req: Request<ParamsDictionary, unknown, RegisterInput>, res: Response) {
    const data = await authService.register(req.body);
    res.status(201).json({ data });
  },

  async login(req: Request<ParamsDictionary, unknown, LoginInput>, res: Response) {
    const data = await authService.login(req.body);
    res.json({ data });
  },
};
