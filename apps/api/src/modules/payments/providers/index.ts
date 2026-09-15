import { PaymentProvider as PaymentProviderName } from '@evahhglam/constants';

import { env } from '../../../config/env';
import { MockPaymentProvider } from './mock.provider';
import type { PaymentProvider } from './payment-provider.interface';
import { RazorpayPaymentProvider } from './razorpay.provider';
import { StripePaymentProvider } from './stripe.provider';

const registry = new Map<PaymentProviderName, PaymentProvider>();

/** Lazily instantiate so unused providers never warn or allocate. */
export function getPaymentProvider(name?: PaymentProviderName): PaymentProvider {
  const resolved = name ?? defaultProviderName();
  let provider = registry.get(resolved);
  if (!provider) {
    provider =
      resolved === PaymentProviderName.STRIPE
        ? new StripePaymentProvider()
        : resolved === PaymentProviderName.RAZORPAY
          ? new RazorpayPaymentProvider()
          : new MockPaymentProvider();
    registry.set(resolved, provider);
  }
  return provider;
}

export function defaultProviderName(): PaymentProviderName {
  switch (env.PAYMENT_PROVIDER) {
    case 'stripe':
      return PaymentProviderName.STRIPE;
    case 'razorpay':
      return PaymentProviderName.RAZORPAY;
    default:
      return PaymentProviderName.MOCK;
  }
}

export type { PaymentProvider } from './payment-provider.interface';
