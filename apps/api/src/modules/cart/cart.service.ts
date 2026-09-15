import {
  DEFAULT_CURRENCY,
  FREE_SHIPPING_THRESHOLD,
  MAX_CART_ITEM_QUANTITY,
  STANDARD_SHIPPING_FEE,
} from '@evahhglam/constants';
import type { CartItemWithProduct, CartSummary, CartWithItems } from '@evahhglam/types';
import type { AddToCartInput } from '@evahhglam/validation';

import { BadRequestError, NotFoundError } from '../../common/errors';
import { roundMoney } from '../../common/pricing';
import { metalRatesService } from '../metalRates/metalRates.service';
import { productsService } from '../products/products.service';
import { cartRepository, type CartRepository, type CartWithRawItems } from './cart.repository';

export class CartService {
  constructor(private readonly repo: CartRepository = cartRepository) {}

  /** Returns the cart for the given id, or a fresh one if missing/unknown. */
  async getOrCreate(cartId?: string | null): Promise<CartWithItems> {
    const raw = (cartId && (await this.repo.findById(cartId))) || (await this.repo.create());
    return this.hydrate(raw);
  }

  async addItem(cartId: string | null | undefined, input: AddToCartInput): Promise<CartWithItems> {
    const raw = (cartId && (await this.repo.findById(cartId))) || (await this.repo.create());

    // Validates product + variant exist and are active; throws NotFound otherwise.
    const { variant } = await productsService.priceItem(input.productId, input.variantId ?? null);
    const variantId = variant?.id ?? null;

    const existing = raw.items.find((i) => i.productId === input.productId && i.variantId === variantId);
    const nextQty = (existing?.quantity ?? 0) + input.quantity;
    if (nextQty > MAX_CART_ITEM_QUANTITY) {
      throw new BadRequestError(`You can add at most ${MAX_CART_ITEM_QUANTITY} of an item`);
    }
    if (variant && nextQty > variant.stockQuantity) {
      throw new BadRequestError(`Only ${variant.stockQuantity} left in stock`, {
        available: variant.stockQuantity,
      });
    }

    await this.repo.upsertItem(raw.id, input.productId, variantId, input.quantity);
    return this.getOrCreate(raw.id);
  }

  async updateItem(cartId: string, itemId: string, quantity: number): Promise<CartWithItems> {
    const raw = await this.requireCart(cartId);
    const item = raw.items.find((i) => i.id === itemId);
    if (!item) throw new NotFoundError('Cart item', itemId);

    if (quantity === 0) {
      await this.repo.removeItem(itemId);
    } else {
      await this.repo.updateItemQuantity(itemId, quantity);
    }
    return this.getOrCreate(cartId);
  }

  async removeItem(cartId: string, itemId: string): Promise<CartWithItems> {
    const raw = await this.requireCart(cartId);
    if (!raw.items.some((i) => i.id === itemId)) throw new NotFoundError('Cart item', itemId);
    await this.repo.removeItem(itemId);
    return this.getOrCreate(cartId);
  }

  async clear(cartId: string): Promise<void> {
    await this.repo.clear(cartId);
  }

  async requireCart(cartId: string): Promise<CartWithRawItems> {
    const raw = await this.repo.findById(cartId);
    if (!raw) throw new NotFoundError('Cart', cartId);
    return raw;
  }

  /** Attach live product data + current prices to each line and total it up. */
  private async hydrate(raw: CartWithRawItems): Promise<CartWithItems> {
    const rates = await metalRatesService.getLatestMap();
    const items: CartItemWithProduct[] = [];

    for (const line of raw.items) {
      const { record, variant, pricing } = await productsService.priceItem(line.productId, line.variantId);
      const unitPrice = pricing.price;
      items.push({
        ...line,
        product: productsService.toSummary(record, rates),
        variant,
        unitPrice,
        lineTotal: roundMoney(unitPrice * line.quantity),
      });
    }

    return { ...raw, items, summary: summarise(items) };
  }
}

export function summarise(items: Array<{ quantity: number; lineTotal: number }>): CartSummary {
  const subtotal = roundMoney(items.reduce((s, i) => s + i.lineTotal, 0));
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  // GST on jewellery is 3% in India; applied on the goods value.
  const taxAmount = roundMoney(subtotal * 0.03);
  const discountAmount = 0;
  return {
    itemCount,
    subtotal,
    shippingFee,
    taxAmount,
    discountAmount,
    total: roundMoney(subtotal + shippingFee + taxAmount - discountAmount),
    currency: DEFAULT_CURRENCY,
  };
}

export const cartService = new CartService();
