import { CART_ID_HEADER } from '@evahhglam/constants';
import type { AddToCartInput, UpdateCartItemInput } from '@evahhglam/validation';
import type { Request, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';

import { cartService } from './cart.service';

/**
 * Anonymous carts are addressed by the `x-cart-id` header. Every response
 * echoes the id back so the client can persist it (localStorage / SecureStore).
 * Once auth lands, an authenticated user's cart takes precedence over the header.
 */
const readCartId = (req: Request): string | undefined => {
  const raw = req.header(CART_ID_HEADER);
  return raw && raw.trim() ? raw.trim() : undefined;
};

const send = (res: Response, cart: { id: string }, status = 200) => {
  res.setHeader(CART_ID_HEADER, cart.id);
  res.status(status).json({ data: cart });
};

export const cartController = {
  async get(req: Request, res: Response) {
    const cart = await cartService.getOrCreate(readCartId(req));
    send(res, cart);
  },

  async addItem(req: Request<ParamsDictionary, unknown, AddToCartInput>, res: Response) {
    const cart = await cartService.addItem(readCartId(req), req.body);
    send(res, cart, 201);
  },

  async updateItem(req: Request<{ itemId: string }, unknown, UpdateCartItemInput>, res: Response) {
    const cartId = readCartId(req);
    if (!cartId) return res.status(400).json({ error: { code: 'CART_ID_REQUIRED', message: `${CART_ID_HEADER} header is required` } });
    const cart = await cartService.updateItem(cartId, req.params.itemId, req.body.quantity);
    return send(res, cart);
  },

  async removeItem(req: Request<{ itemId: string }>, res: Response) {
    const cartId = readCartId(req);
    if (!cartId) return res.status(400).json({ error: { code: 'CART_ID_REQUIRED', message: `${CART_ID_HEADER} header is required` } });
    const cart = await cartService.removeItem(cartId, req.params.itemId);
    return send(res, cart);
  },
};
