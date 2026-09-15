import { OrderStatus, PaymentStatus, PricingMode } from '@evahhglam/constants';
import type { OrderWithItems } from '@evahhglam/types';
import type { CheckoutInput } from '@evahhglam/validation';

import { BadRequestError, NotFoundError } from '../../common/errors';
import { newOrderNumber } from '../../common/ids';
import { roundMoney } from '../../common/pricing';
import { cartService, summarise } from '../cart/cart.service';
import { productsService } from '../products/products.service';
import { ordersRepository, type NewOrder, type OrdersRepository } from './orders.repository';

export class OrdersService {
  constructor(private readonly repo: OrdersRepository = ordersRepository) {}

  /**
   * Turn a cart into an order.
   *
   * This is where prices get FROZEN. Each line is priced from the live product
   * + today's metal-rate snapshot exactly once, and the result is written to
   * OrderItem.priceAtPurchase along with the inputs that produced it. Nothing
   * downstream (order history, invoices, refunds) ever re-prices a line.
   */
  async createFromCart(cartId: string, input: CheckoutInput, userId: string | null = null): Promise<OrderWithItems> {
    const cart = await cartService.requireCart(cartId);
    if (cart.items.length === 0) throw new BadRequestError('Your cart is empty');

    const items: NewOrder['items'] = [];
    for (const line of cart.items) {
      const { record, variant, pricing } = await productsService.priceItem(line.productId, line.variantId);

      if (variant && line.quantity > variant.stockQuantity) {
        throw new BadRequestError(`${record.name} (${variant.label}) has only ${variant.stockQuantity} left`, {
          productId: record.id,
          variantId: variant.id,
          available: variant.stockQuantity,
        });
      }

      items.push({
        productId: record.id,
        variantId: variant?.id ?? null,
        productName: record.name,
        variantLabel: variant?.label ?? null,
        sku: variant?.sku ?? record.sku,
        imageUrl: (record.images.find((im) => im.isPrimary) ?? record.images[0])?.url ?? null,
        quantity: line.quantity,

        // ---- frozen ----
        priceAtPurchase: pricing.price,
        lineTotal: roundMoney(pricing.price * line.quantity),
        pricingMode: pricing.pricingMode,
        weightGramsAtPurchase: pricing.pricingMode === PricingMode.WEIGHT_BASED ? (pricing.weightGrams ?? null) : null,
        metalRateAtPurchase: pricing.ratePerGram ?? null,
        makingChargePercentAtPurchase: pricing.makingChargePercent ?? null,
        metalRateSnapshotId: pricing.metalRateSnapshotId ?? null,
      });
    }

    const summary = summarise(items);
    const ship = input.shippingAddress;

    const order = await this.repo.create({
      orderNumber: newOrderNumber(),
      userId,
      status: OrderStatus.PENDING,
      email: input.email,
      phone: input.phone,
      shippingName: ship.fullName,
      shippingLine1: ship.line1,
      shippingLine2: ship.line2 || null,
      shippingCity: ship.city,
      shippingState: ship.state,
      shippingPostalCode: ship.postalCode,
      shippingCountry: ship.country,
      currency: summary.currency,
      subtotal: summary.subtotal,
      shippingFee: summary.shippingFee,
      taxAmount: summary.taxAmount,
      discountAmount: summary.discountAmount,
      total: summary.total,
      paymentProvider: input.paymentProvider,
      paymentStatus: PaymentStatus.PENDING,
      paymentIntentId: null,
      notes: input.notes || null,
      items,
    });

    // The cart has done its job.
    await cartService.clear(cartId);

    return order;
  }

  async getById(id: string): Promise<OrderWithItems> {
    const order = (await this.repo.findById(id)) ?? (await this.repo.findByOrderNumber(id));
    if (!order) throw new NotFoundError('Order', id);
    return order;
  }
}

export const ordersService = new OrdersService();
