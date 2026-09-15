'use client';

import { PaymentProvider } from '@evahhglam/constants';
import { checkoutSchema, type CheckoutInput } from '@evahhglam/validation';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, type InputHTMLAttributes, useState } from 'react';

import { OrderSummary } from '@/components/cart/OrderSummary';
import { useCart } from '@/lib/cart-store';
import { cn, formatPriceExact } from '@/lib/format';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

type FieldErrors = Partial<Record<string, string>>;

/**
 * Checkout — form only. Validation uses the same `checkoutSchema` the API
 * enforces, so a payload that passes here will pass there. Submission is
 * stubbed: the real flow is POST /api/orders → POST /api/payments/create-intent
 * → provider SDK → confirmation page.
 */
export default function CheckoutPage() {
  const router = useRouter();
  const { items, summary, hydrated, clear } = useCart();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [provider, setProvider] = useState<PaymentProvider>(PaymentProvider.RAZORPAY);

  if (hydrated && items.length === 0) {
    return (
      <main className="container-content py-24 text-center">
        <h1 className="text-5xl">Your bag is empty.</h1>
        <Link href="/shop/all" className="btn-primary mt-10">
          Start browsing
        </Link>
      </main>
    );
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const str = (k: string) => String(fd.get(k) ?? '');

    const payload: unknown = {
      email: str('email'),
      phone: str('phone'),
      shippingAddress: {
        fullName: str('fullName'),
        phone: str('phone'),
        line1: str('line1'),
        line2: str('line2'),
        city: str('city'),
        state: str('state'),
        postalCode: str('postalCode'),
        country: 'IN',
      },
      paymentProvider: provider,
      notes: str('notes'),
    };

    const parsed = checkoutSchema.safeParse(payload);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        // 'shippingAddress.city' → 'city'; top-level stays as-is
        const key = issue.path[issue.path.length - 1];
        if (typeof key === 'string' && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    setSubmitting(true);
    await placeOrderStub(parsed.data);
    clear();
    router.push('/checkout/confirmation');
  };

  return (
    <main className="container-content py-10 md:py-14">
      <p className="eyebrow">Checkout</p>
      <h1 className="mt-2 text-5xl">Where shall we send it?</h1>

      <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-12">
          {/* Contact */}
          <section>
            <h2 className="font-serif text-2xl">Contact</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
              <Field label="Mobile" name="phone" type="tel" autoComplete="tel" placeholder="10-digit number" error={errors.phone} />
            </div>
          </section>

          {/* Shipping */}
          <section>
            <h2 className="font-serif text-2xl">Shipping address</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <Field label="Full name" name="fullName" autoComplete="name" className="sm:col-span-2" error={errors.fullName} />
              <Field label="Address" name="line1" autoComplete="address-line1" className="sm:col-span-2" error={errors.line1} />
              <Field label="Apartment, landmark (optional)" name="line2" autoComplete="address-line2" className="sm:col-span-2" error={errors.line2} />
              <Field label="City" name="city" autoComplete="address-level2" error={errors.city} />
              <Field label="PIN code" name="postalCode" autoComplete="postal-code" inputMode="numeric" error={errors.postalCode} />
              <div className="sm:col-span-2">
                <label htmlFor="state" className="label">
                  State
                </label>
                <select id="state" name="state" defaultValue="" className={cn('input', errors.state && 'border-red-600')}>
                  <option value="" disabled>
                    Select a state
                  </option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                {errors.state && <p className="mt-1 text-xs text-red-700">{errors.state}</p>}
              </div>
            </div>
          </section>

          {/* Payment (stubbed) */}
          <section>
            <h2 className="font-serif text-2xl">Payment</h2>
            <p className="mt-2 text-sm text-ink-200">You&apos;ll complete payment securely with the provider after placing the order.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { value: PaymentProvider.RAZORPAY, label: 'Razorpay', hint: 'UPI · Cards · Netbanking · EMI' },
                { value: PaymentProvider.STRIPE, label: 'Stripe', hint: 'International cards' },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 border p-4 transition-colors',
                    provider === opt.value ? 'border-ink' : 'border-ink/20 hover:border-ink/50',
                  )}
                >
                  <input type="radio" name="paymentProvider" value={opt.value} checked={provider === opt.value} onChange={() => setProvider(opt.value)} className="mt-1 accent-ink" />
                  <span>
                    <span className="block text-sm font-medium text-ink">{opt.label}</span>
                    <span className="block text-xs text-ink-100">{opt.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section>
            <label htmlFor="notes" className="label">
              Order notes (optional)
            </label>
            <textarea id="notes" name="notes" rows={3} className="input resize-none" placeholder="Gift message, delivery instructions…" />
          </section>
        </div>

        {/* Sidebar */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <OrderSummary summary={summary}>
            <ul className="mb-6 max-h-64 space-y-3 overflow-y-auto border-t border-ink/10 pt-4">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 text-sm">
                  <span className="relative h-12 w-10 flex-none overflow-hidden bg-ivory-300">
                    {i.product.primaryImage && <Image src={i.product.primaryImage.url} alt="" fill sizes="40px" className="object-cover" />}
                  </span>
                  <span className="flex-1 leading-tight">
                    {i.product.name}
                    {i.variant && i.variant.label !== 'Standard' && <span className="text-ink-100"> · {i.variant.label}</span>}
                    <span className="block text-xs text-ink-100">× {i.quantity}</span>
                  </span>
                  <span className="tabular-nums">{formatPriceExact(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <button type="submit" disabled={submitting || !hydrated} className="btn-primary w-full disabled:opacity-50">
              {submitting ? 'Placing order…' : 'Place order'}
            </button>
            <p className="mt-3 text-center text-xs text-ink-100">Payment is stubbed in this build — no charge is made.</p>
          </OrderSummary>
        </div>
      </form>
    </main>
  );
}

/**
 * Stand-in for the real order flow. Replace with:
 *   const order = await api.post('/orders', { ...input, cartId });
 *   const intent = await api.post('/payments/create-intent', { orderId: order.id });
 *   await providerSdk.open(intent);
 */
async function placeOrderStub(input: CheckoutInput): Promise<void> {
  console.info('[checkout] would POST /api/orders with', input);
  await new Promise((r) => setTimeout(r, 600));
}

function Field({
  label,
  name,
  error,
  className,
  ...rest
}: { label: string; name: string; error?: string; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input id={name} name={name} aria-invalid={!!error} className={cn('input', error && 'border-red-600')} {...rest} />
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
