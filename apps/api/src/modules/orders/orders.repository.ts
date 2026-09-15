import type { PaymentProvider, PaymentStatus } from '@evahhglam/constants';
import type { Order, OrderItem, OrderWithItems } from '@evahhglam/types';

import { newId } from '../../common/ids';
import { iso, iso0, num, num0 } from '../../common/serialize';
import { dataSource } from '../../lib/datasource';
import * as mem from '../../lib/memory-store';
import { getPrisma } from '../../lib/prisma';

/** Everything needed to persist an order in one shot. */
export type NewOrder = Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'placedAt' | 'paidAt'> & {
  items: Array<Omit<OrderItem, 'id' | 'orderId' | 'createdAt'>>;
};

export interface OrdersRepository {
  create(order: NewOrder): Promise<OrderWithItems>;
  findById(id: string): Promise<OrderWithItems | null>;
  findByOrderNumber(orderNumber: string): Promise<OrderWithItems | null>;
  attachPaymentIntent(
    orderId: string,
    provider: PaymentProvider,
    paymentIntentId: string,
    paymentStatus: PaymentStatus,
  ): Promise<OrderWithItems | null>;
}

// ---- Prisma ------------------------------------------------------------------

type Row = NonNullable<Awaited<ReturnType<typeof prismaFind>>>;
type ItemRow = Row['items'][number];

function prismaFind(where: { id: string } | { orderNumber: string }) {
  return getPrisma().order.findUnique({ where, include: { items: { orderBy: { createdAt: 'asc' } } } });
}

const itemToDomain = (i: ItemRow): OrderItem => ({
  id: i.id,
  orderId: i.orderId,
  productId: i.productId,
  variantId: i.variantId,
  productName: i.productName,
  variantLabel: i.variantLabel,
  sku: i.sku,
  imageUrl: i.imageUrl,
  quantity: i.quantity,
  priceAtPurchase: num0(i.priceAtPurchase),
  lineTotal: num0(i.lineTotal),
  pricingMode: i.pricingMode,
  weightGramsAtPurchase: num(i.weightGramsAtPurchase),
  metalRateAtPurchase: num(i.metalRateAtPurchase),
  makingChargePercentAtPurchase: num(i.makingChargePercentAtPurchase),
  metalRateSnapshotId: i.metalRateSnapshotId,
  createdAt: iso0(i.createdAt),
});

const toDomain = (o: Row): OrderWithItems => ({
  id: o.id,
  orderNumber: o.orderNumber,
  userId: o.userId,
  status: o.status,
  email: o.email,
  phone: o.phone,
  shippingName: o.shippingName,
  shippingLine1: o.shippingLine1,
  shippingLine2: o.shippingLine2,
  shippingCity: o.shippingCity,
  shippingState: o.shippingState,
  shippingPostalCode: o.shippingPostalCode,
  shippingCountry: o.shippingCountry,
  currency: o.currency,
  subtotal: num0(o.subtotal),
  shippingFee: num0(o.shippingFee),
  taxAmount: num0(o.taxAmount),
  discountAmount: num0(o.discountAmount),
  total: num0(o.total),
  paymentProvider: o.paymentProvider,
  paymentStatus: o.paymentStatus,
  paymentIntentId: o.paymentIntentId,
  paidAt: iso(o.paidAt),
  notes: o.notes,
  placedAt: iso0(o.placedAt),
  createdAt: iso0(o.createdAt),
  updatedAt: iso0(o.updatedAt),
  items: o.items.map(itemToDomain),
});

const prismaRepo: OrdersRepository = {
  async create(order) {
    const { items, ...head } = order;
    const row = await getPrisma().order.create({
      data: {
        ...head,
        items: { create: items },
      },
      include: { items: true },
    });
    return toDomain(row);
  },
  async findById(id) {
    const row = await prismaFind({ id });
    return row ? toDomain(row) : null;
  },
  async findByOrderNumber(orderNumber) {
    const row = await prismaFind({ orderNumber });
    return row ? toDomain(row) : null;
  },
  async attachPaymentIntent(orderId, paymentProvider, paymentIntentId, paymentStatus) {
    const row = await getPrisma().order.update({
      where: { id: orderId },
      data: { paymentProvider, paymentIntentId, paymentStatus },
      include: { items: true },
    });
    return toDomain(row);
  },
};

// ---- Memory ------------------------------------------------------------------

const itemsOf = (orderId: string): OrderItem[] =>
  [...mem.orderItems.values()].filter((i) => i.orderId === orderId);

const withItems = (o: Order): OrderWithItems => ({ ...o, items: itemsOf(o.id) });

const memoryRepo: OrdersRepository = {
  async create(order) {
    const now = new Date().toISOString();
    const { items, ...head } = order;
    const saved: Order = { ...head, id: newId('ord_'), paidAt: null, placedAt: now, createdAt: now, updatedAt: now };
    mem.orders.set(saved.id, saved);
    for (const it of items) {
      const line: OrderItem = { ...it, id: newId('oi_'), orderId: saved.id, createdAt: now };
      mem.orderItems.set(line.id, line);
    }
    return withItems(saved);
  },
  async findById(id) {
    const o = mem.orders.get(id);
    return o ? withItems(o) : null;
  },
  async findByOrderNumber(orderNumber) {
    const o = [...mem.orders.values()].find((x) => x.orderNumber === orderNumber);
    return o ? withItems(o) : null;
  },
  async attachPaymentIntent(orderId, paymentProvider, paymentIntentId, paymentStatus) {
    const o = mem.orders.get(orderId);
    if (!o) return null;
    const updated: Order = { ...o, paymentProvider, paymentIntentId, paymentStatus, updatedAt: new Date().toISOString() };
    mem.orders.set(orderId, updated);
    return withItems(updated);
  },
};

export const ordersRepository: OrdersRepository = dataSource === 'prisma' ? prismaRepo : memoryRepo;
