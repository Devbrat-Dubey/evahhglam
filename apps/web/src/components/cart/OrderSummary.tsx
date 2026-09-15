import { FREE_SHIPPING_THRESHOLD } from '@evahhglam/constants';
import type { CartSummary } from '@evahhglam/types';
import type { ReactNode } from 'react';

import { formatPrice, formatPriceExact } from '@/lib/format';

export function OrderSummary({ summary, children }: { summary: CartSummary; children?: ReactNode }) {
  const toFree = FREE_SHIPPING_THRESHOLD - summary.subtotal;

  return (
    <aside className="bg-ivory-200 p-6 md:p-8">
      <h2 className="font-serif text-2xl">Summary</h2>
      <dl className="mt-6 space-y-3 text-sm">
        <Row label={`Subtotal · ${summary.itemCount} ${summary.itemCount === 1 ? 'item' : 'items'}`} value={formatPriceExact(summary.subtotal)} />
        <Row label="Shipping" value={summary.shippingFee === 0 ? 'Complimentary' : formatPriceExact(summary.shippingFee)} />
        <Row label="GST · 3%" value={formatPriceExact(summary.taxAmount)} />
        {summary.discountAmount > 0 && <Row label="Discount" value={`− ${formatPriceExact(summary.discountAmount)}`} />}
        <div className="flex justify-between border-t border-ink/10 pt-4 text-base font-medium text-ink">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPriceExact(summary.total)}</dd>
        </div>
      </dl>
      {toFree > 0 && summary.subtotal > 0 && (
        <p className="mt-4 text-xs text-ink-200">
          Add {formatPrice(toFree)} more for complimentary shipping.
        </p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </aside>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-ink-300">
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
