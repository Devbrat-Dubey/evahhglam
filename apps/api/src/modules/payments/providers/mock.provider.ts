import { PaymentProvider as PaymentProviderName } from '@evahhglam/constants';

import { newId } from '../../../common/ids';
import type { ConfirmParams, ConfirmResult, CreateIntentParams, PaymentProvider, WebhookEvent } from './payment-provider.interface';

/**
 * Development provider. Every intent succeeds; `confirm` captures immediately.
 * Selected by PAYMENT_PROVIDER=mock (the default).
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = PaymentProviderName.MOCK;

  async createIntent(params: CreateIntentParams) {
    const intentId = newId('mock_pi_');
    return {
      provider: this.name,
      intentId,
      clientSecret: `${intentId}_secret`,
      amount: params.amount,
      currency: params.currency,
      publicKey: 'pk_mock',
    };
  }

  async confirm(params: ConfirmParams): Promise<ConfirmResult> {
    return { intentId: params.intentId, status: 'captured', paymentId: newId('mock_pay_') };
  }

  async verifyWebhook(rawBody: string | Buffer): Promise<WebhookEvent> {
    const body = JSON.parse(rawBody.toString()) as { type?: string; intentId?: string; status?: ConfirmResult['status'] };
    return { type: body.type ?? 'mock.event', intentId: body.intentId ?? null, status: body.status ?? null, raw: body };
  }
}
