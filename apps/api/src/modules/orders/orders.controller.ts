import { CART_ID_HEADER } from '@evahhglam/constants';
import type { CheckoutInput } from '@evahhglam/validation';
import type { Request, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';

import { BadRequestError } from '../../common/errors';
import { ordersService } from './orders.service';

export const ordersController = {
  async create(req: Request<ParamsDictionary, unknown, CheckoutInput>, res: Response) {
    // Cart id may come in the body (mobile) or the header (web); body wins.
    const cartId = req.body.cartId ?? req.header(CART_ID_HEADER)?.trim();
    if (!cartId) throw new BadRequestError(`Provide cartId in the body or the ${CART_ID_HEADER} header`);

    const order = await ordersService.createFromCart(cartId, req.body);
    res.status(201).json({ data: order });
  },

  async getOne(req: Request<{ id: string }>, res: Response) {
    const data = await ordersService.getById(req.params.id);
    res.json({ data });
  },
};
