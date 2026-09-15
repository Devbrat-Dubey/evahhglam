import type { PaymentProvider as PaymentProviderName } from '@evahhglam/constants';
import type { PaymentIntentResult } from '@evahhglam/types';

export interface CreateIntentParams {
  orderId: string;
  orderNumber: string;
  /** Amount in major units (e.g. 1234.50 INR). Providers convert to minor units. */
  amount: number;
  currency: string;
  customerEmail: string;
  customerPhone: string;
  /** Free-form metadata forwarded to the provider dashboard. */
  metadata?: Record<string, string>;
}

export interface ConfirmParams {
  intentId: string;
  /** Razorpay: payment id + signature. Stripe: nothing extra (webhook-driven). */
  providerPayload?: Record<string, string>;
}

export interface ConfirmResult {
  intentId: string;
  status: 'captured' | 'authorized' | 'failed' | 'pending';
  /** Provider-side charge / payment id. */
  paymentId?: string;
  raw?: unknown;
}

export interface WebhookEvent {
  type: string;
  intentId: string | null;
  status: ConfirmResult['status'] | null;
  raw: unknown;
}

/**
 * Every payment gateway is reduced to this. The payments service only ever
 * talks to this interface; swapping Stripe ↔ Razorpay is a config change.
 */
export interface PaymentProvider {
  readonly name: PaymentProviderName;
  createIntent(params: CreateIntentParams): Promise<PaymentIntentResult>;
  confirm(params: ConfirmParams): Promise<ConfirmResult>;
  /**
   * Verify the signature of an incoming webhook and normalise it.
   * Throws if the signature is invalid.
   */
  verifyWebhook(rawBody: string | Buffer, headers: Record<string, string | string[] | undefined>): Promise<WebhookEvent>;
}

/** Convert major → minor units (₹1,234.50 → 123450). */
export const toMinorUnits = (amount: number): number => Math.round(amount * 100);
