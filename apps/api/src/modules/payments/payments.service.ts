import { OrderStatus, PaymentStatus, type PaymentProvider as PaymentProviderName } from '@evahhglam/constants';
import type { PaymentIntentResult } from '@evahhglam/types';

import { BadRequestError } from '../../common/errors';
import { ordersService } from '../orders/orders.service';
import { paymentsRepository, type PaymentsRepository } from './payments.repository';
import { getPaymentProvider } from './providers';

export class PaymentsService {
  constructor(private readonly repo: PaymentsRepository = paymentsRepository) {}

  /**
   * Create a provider-side intent for an order. The amount always comes from
   * the stored order total — never from the client.
   */
  async createIntent(orderId: string, providerName?: PaymentProviderName): Promise<PaymentIntentResult> {
    const order = await ordersService.getById(orderId);

    if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.PAYMENT_FAILED) {
      throw new BadRequestError(`Order ${order.orderNumber} is ${order.status.toLowerCase()} and cannot be paid`);
    }
    if (order.paymentStatus === PaymentStatus.CAPTURED) {
      throw new BadRequestError(`Order ${order.orderNumber} is already paid`);
    }

    const provider = getPaymentProvider(providerName ?? order.paymentProvider ?? undefined);

    const intent = await provider.createIntent({
      orderId: order.id,
      orderNumber: order.orderNumber,
      amount: order.total,
      currency: order.currency,
      customerEmail: order.email,
      customerPhone: order.phone,
      metadata: { orderNumber: order.orderNumber },
    });

    await this.repo.attachIntent(order.id, provider.name, intent.intentId, PaymentStatus.PENDING);

    return intent;
  }
}

export const paymentsService = new PaymentsService();
