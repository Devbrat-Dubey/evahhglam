import type { PaymentProvider, PaymentStatus } from '@evahhglam/constants';
import type { OrderWithItems } from '@evahhglam/types';

import { ordersRepository } from '../orders/orders.repository';

/**
 * Payments don't own a table yet — provider references live on Order.
 * This thin repository exists so the service never reaches into another
 * module's data layer directly; when a Payment/Transaction table is added
 * (refunds, retries, partial captures) it lands here without touching services.
 */
export interface PaymentsRepository {
  attachIntent(orderId: string, provider: PaymentProvider, intentId: string, status: PaymentStatus): Promise<OrderWithItems | null>;
}

export const paymentsRepository: PaymentsRepository = {
  attachIntent: (orderId, provider, intentId, status) =>
    ordersRepository.attachPaymentIntent(orderId, provider, intentId, status),
};
