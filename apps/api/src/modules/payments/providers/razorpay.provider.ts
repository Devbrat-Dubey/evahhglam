import { PaymentProvider as PaymentProviderName } from '@evahhglam/constants';
import type { PaymentIntentResult } from '@evahhglam/types';

import { NotImplementedError } from '../../../common/errors';
import { env } from '../../../config/env';
import type { ConfirmParams, ConfirmResult, CreateIntentParams, PaymentProvider, WebhookEvent } from './payment-provider.interface';

/**
 * Razorpay adapter — STUB.
 *
 * Wiring plan (when keys are available):
 *   import Razorpay from 'razorpay';
 *   const rzp = new Razorpay({ key_id: env.RAZORPAY_KEY_ID!, key_secret: env.RAZORPAY_KEY_SECRET! });
 *   createIntent → rzp.orders.create({ amount: toMinorUnits(amount), currency, receipt: orderNumber, notes })
 *                  → { intentId: order.id, clientSecret: order.id, publicKey: env.RAZORPAY_KEY_ID }
 *   confirm      → HMAC-SHA256(`${order_id}|${payment_id}`, key_secret) === signature
 *   verifyWebhook→ HMAC-SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET) === headers['x-razorpay-signature']
 */
export class RazorpayPaymentProvider implements PaymentProvider {
  readonly name = PaymentProviderName.RAZORPAY;

  constructor() {
    if (!env.RAZORPAY_KEY_SECRET || env.RAZORPAY_KEY_SECRET.includes('placeholder')) {
      console.warn('[payments] Razorpay selected but RAZORPAY_KEY_SECRET is a placeholder — calls will 501');
    }
  }

  async createIntent(_params: CreateIntentParams): Promise<PaymentIntentResult> {
    throw new NotImplementedError('Razorpay createIntent');
  }

  async confirm(_params: ConfirmParams): Promise<ConfirmResult> {
    throw new NotImplementedError('Razorpay confirm');
  }

  async verifyWebhook(): Promise<WebhookEvent> {
    throw new NotImplementedError('Razorpay webhook verification');
  }
}
