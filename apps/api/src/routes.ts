import type { Express } from 'express';

import { authRouter } from './modules/auth/auth.routes';
import { cartRouter } from './modules/cart/cart.routes';
import { categoriesRouter } from './modules/categories/categories.routes';
import { metalRatesRouter } from './modules/metalRates/metalRates.routes';
import { ordersRouter } from './modules/orders/orders.routes';
import { paymentsRouter } from './modules/payments/payments.routes';
import { productsRouter } from './modules/products/products.routes';
import { usersRouter } from './modules/users/users.routes';
import { wishlistRouter } from './modules/wishlist/wishlist.routes';

const API_PREFIX = '/api';

/** One place to see every mounted module. Reviews are nested under products. */
export function registerRoutes(app: Express): void {
  app.use(`${API_PREFIX}/auth`, authRouter);
  app.use(`${API_PREFIX}/users`, usersRouter);
  app.use(`${API_PREFIX}/categories`, categoriesRouter);
  app.use(`${API_PREFIX}/products`, productsRouter);
  app.use(`${API_PREFIX}/cart`, cartRouter);
  app.use(`${API_PREFIX}/orders`, ordersRouter);
  app.use(`${API_PREFIX}/payments`, paymentsRouter);
  app.use(`${API_PREFIX}/wishlist`, wishlistRouter);
  app.use(`${API_PREFIX}/metal-rates`, metalRatesRouter);
}
