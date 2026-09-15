import type { Request, Response } from 'express';

import { usersService } from './users.service';

export const usersController = {
  async me(_req: Request, res: Response) {
    // TODO: read req.user from the auth middleware once it exists
    const data = await usersService.getMe('me');
    res.json({ data });
  },
};
