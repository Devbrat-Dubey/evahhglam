import { PaymentProvider as PaymentProviderName } from '@evahhglam/constants';
import type { PaymentIntentResult } from '@evahhglam/types';

import { NotImplementedError } from '../../../common/errors';
import { env } from '../../../config/env';
import type { ConfirmParams, ConfirmResult, CreateIntentParams, PaymentProvider, WebhookEvent } from './payment-provider.interface';

/**
 * Stripe adapter — STUB.
 *
 * Wiring plan (when keys are available):
 *   import Stripe from 'stripe';
 *   const stripe = new Stripe(env.STRIPE_SECRET_KEY!, { apiVersion: '2024-09-30.acacia' });
 *   createIntent → stripe.paymentIntents.create({ amount: toMinorUnits(amount), currency, metadata })
 *   confirm      → stripe.paymentIntents.retrieve(intentId) and map .status
 *   verifyWebhook→ stripe.webhooks.constructEvent(rawBody, headers['stripe-signature'], env.STRIPE_WEBHOOK_SECRET)
 */
export class StripePaymentProvider implements PaymentProvider {
  readonly name = PaymentProviderName.STRIPE;

  constructor() {
    if (!env.STRIPE_SECRET_KEY || env.STRIPE_SECRET_KEY.includes('placeholder')) {
      console.warn('[payments] Stripe selected but STRIPE_SECRET_KEY is a placeholder — calls will 501');
    }
  }

  async createIntent(_params: CreateIntentParams): Promise<PaymentIntentResult> {
    throw new NotImplementedError('Stripe createIntent');
  }

  async confirm(_params: ConfirmParams): Promise<ConfirmResult> {
    throw new NotImplementedError('Stripe confirm');
  }

  async verifyWebhook(): Promise<WebhookEvent> {
    throw new NotImplementedError('Stripe webhook verification');
  }
}
