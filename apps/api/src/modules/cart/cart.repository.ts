import type { Cart, CartItem } from '@evahhglam/types';

import { newId } from '../../common/ids';
import { iso, iso0 } from '../../common/serialize';
import { dataSource } from '../../lib/datasource';
import * as mem from '../../lib/memory-store';
import { getPrisma } from '../../lib/prisma';

export interface CartWithRawItems extends Cart {
  items: CartItem[];
}

export interface CartRepository {
  findById(cartId: string): Promise<CartWithRawItems | null>;
  create(userId?: string | null): Promise<CartWithRawItems>;
  /** Adds quantity to an existing line or creates it. Returns the line. */
  upsertItem(cartId: string, productId: string, variantId: string | null, quantity: number): Promise<CartItem>;
  updateItemQuantity(itemId: string, quantity: number): Promise<CartItem | null>;
  removeItem(itemId: string): Promise<void>;
  clear(cartId: string): Promise<void>;
}

// ---- Prisma ------------------------------------------------------------------

type CartRow = NonNullable<Awaited<ReturnType<typeof prismaFind>>>;
type ItemRow = CartRow['items'][number];

function prismaFind(id: string) {
  return getPrisma().cart.findUnique({
    where: { id },
    include: { items: { orderBy: { createdAt: 'asc' } } },
  });
}

const itemToDomain = (i: ItemRow): CartItem => ({
  id: i.id,
  cartId: i.cartId,
  productId: i.productId,
  variantId: i.variantId,
  quantity: i.quantity,
  createdAt: iso0(i.createdAt),
  updatedAt: iso0(i.updatedAt),
});

const toDomain = (c: CartRow): CartWithRawItems => ({
  id: c.id,
  userId: c.userId,
  expiresAt: iso(c.expiresAt),
  createdAt: iso0(c.createdAt),
  updatedAt: iso0(c.updatedAt),
  items: c.items.map(itemToDomain),
});

const prismaRepo: CartRepository = {
  async findById(cartId) {
    const row = await prismaFind(cartId);
    return row ? toDomain(row) : null;
  },
  async create(userId = null) {
    const row = await getPrisma().cart.create({
      data: { userId },
      include: { items: true },
    });
    return toDomain(row);
  },
  async upsertItem(cartId, productId, variantId, quantity) {
    const prisma = getPrisma();
    const existing = await prisma.cartItem.findFirst({ where: { cartId, productId, variantId } });
    const row = existing
      ? await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + quantity },
        })
      : await prisma.cartItem.create({ data: { cartId, productId, variantId, quantity } });
    return itemToDomain(row);
  },
  async updateItemQuantity(itemId, quantity) {
    const row = await getPrisma().cartItem.update({ where: { id: itemId }, data: { quantity } });
    return itemToDomain(row);
  },
  async removeItem(itemId) {
    await getPrisma().cartItem.delete({ where: { id: itemId } }).catch(() => undefined);
  },
  async clear(cartId) {
    await getPrisma().cartItem.deleteMany({ where: { cartId } });
  },
};

// ---- Memory ------------------------------------------------------------------

const itemsOf = (cartId: string): CartItem[] =>
  [...mem.cartItems.values()]
    .filter((i) => i.cartId === cartId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

const memoryRepo: CartRepository = {
  async findById(cartId) {
    const cart = mem.carts.get(cartId);
    return cart ? { ...cart, items: itemsOf(cartId) } : null;
  },
  async create(userId = null) {
    const now = new Date().toISOString();
    const cart: Cart = { id: newId('cart_'), userId, expiresAt: null, createdAt: now, updatedAt: now };
    mem.carts.set(cart.id, cart);
    return { ...cart, items: [] };
  },
  async upsertItem(cartId, productId, variantId, quantity) {
    const now = new Date().toISOString();
    const existing = itemsOf(cartId).find((i) => i.productId === productId && i.variantId === variantId);
    if (existing) {
      const updated = { ...existing, quantity: existing.quantity + quantity, updatedAt: now };
      mem.cartItems.set(updated.id, updated);
      return updated;
    }
    const item: CartItem = { id: newId('ci_'), cartId, productId, variantId, quantity, createdAt: now, updatedAt: now };
    mem.cartItems.set(item.id, item);
    return item;
  },
  async updateItemQuantity(itemId, quantity) {
    const existing = mem.cartItems.get(itemId);
    if (!existing) return null;
    const updated = { ...existing, quantity, updatedAt: new Date().toISOString() };
    mem.cartItems.set(itemId, updated);
    return updated;
  },
  async removeItem(itemId) {
    mem.cartItems.delete(itemId);
  },
  async clear(cartId) {
    for (const i of itemsOf(cartId)) mem.cartItems.delete(i.id);
  },
};

export const cartRepository: CartRepository = dataSource === 'prisma' ? prismaRepo : memoryRepo;
