import { PricingMode } from '@evahhglam/constants';
import type { PriceBreakdown as Breakdown } from '@evahhglam/types';

import { formatGrams, formatPriceExact } from '@/lib/format';

/**
 * Transparent pricing for weight-based pieces. Fixed-price items render nothing —
 * the price alone is the story.
 */
export function PriceBreakdown({ pricing }: { pricing: Breakdown }) {
  if (pricing.pricingMode !== PricingMode.WEIGHT_BASED || !pricing.ratePerGram) return null;

  const rows: Array<[string, string]> = [
    [`Metal · ${formatGrams(pricing.weightGrams ?? 0)} × ${formatPriceExact(pricing.ratePerGram)}/g`, formatPriceExact(pricing.metalValue ?? 0)],
    [`Making charges · ${pricing.makingChargePercent ?? 0}%`, formatPriceExact(pricing.makingCharge ?? 0)],
  ];
  if (pricing.stoneCharge) rows.push(['Stones', formatPriceExact(pricing.stoneCharge)]);

  return (
    <details className="group border-y border-ink/10 py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] uppercase tracking-luxe text-ink-200">
        <span>How this price is calculated</span>
        <span className="transition-transform group-open:rotate-45">+</span>
      </summary>
      <dl className="mt-4 space-y-2 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 text-ink-300">
            <dt>{k}</dt>
            <dd className="tabular-nums">{v}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-ink/10 pt-2 font-medium text-ink">
          <dt>Price today</dt>
          <dd className="tabular-nums">{formatPriceExact(pricing.price)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-ink-100">
        Gold and silver are priced on the day&apos;s rate. The price you pay is fixed the moment you place your order.
      </p>
    </details>
  );
}
