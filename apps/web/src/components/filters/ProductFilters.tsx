'use client';

import { METAL_TYPE_LABELS, MetalType } from '@evahhglam/constants';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';

import { cn } from '@/lib/format';

const METALS: MetalType[] = [
  MetalType.GOLD,
  MetalType.DIAMOND,
  MetalType.GEMSTONE,
  MetalType.SILVER,
  MetalType.PLATINUM,
  MetalType.FASHION,
];

const PRICE_BANDS: Array<{ label: string; min?: number; max?: number }> = [
  { label: 'Under ₹5,000', max: 5000 },
  { label: '₹5,000 – ₹25,000', min: 5000, max: 25000 },
  { label: '₹25,000 – ₹1,00,000', min: 25000, max: 100000 },
  { label: 'Over ₹1,00,000', min: 100000 },
];

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most loved' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
];

/**
 * URL-driven filters: state lives in the query string so listings are
 * shareable and the server component re-renders with the new params.
 */
export function ProductFilters({ resultCount }: { resultCount: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const selectedMetals = params.getAll('metal') as MetalType[];
  const minPrice = params.get('minPrice');
  const maxPrice = params.get('maxPrice');
  const sort = params.get('sort') ?? 'newest';

  const push = useCallback(
    (next: URLSearchParams) => {
      startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
    },
    [pathname, router],
  );

  const toggleMetal = (metal: MetalType) => {
    const next = new URLSearchParams(params.toString());
    const current = next.getAll('metal');
    next.delete('metal');
    const updated = current.includes(metal) ? current.filter((m) => m !== metal) : [...current, metal];
    updated.forEach((m) => next.append('metal', m));
    push(next);
  };

  const setBand = (band: (typeof PRICE_BANDS)[number] | null) => {
    const next = new URLSearchParams(params.toString());
    next.delete('minPrice');
    next.delete('maxPrice');
    if (band?.min !== undefined) next.set('minPrice', String(band.min));
    if (band?.max !== undefined) next.set('maxPrice', String(band.max));
    push(next);
  };

  const setSort = (value: string) => {
    const next = new URLSearchParams(params.toString());
    next.set('sort', value);
    push(next);
  };

  const clear = () => push(new URLSearchParams());

  const activeBand = PRICE_BANDS.find(
    (b) => String(b.min ?? '') === (minPrice ?? '') && String(b.max ?? '') === (maxPrice ?? ''),
  );
  const hasFilters = selectedMetals.length > 0 || !!activeBand;

  return (
    <div className={cn('transition-opacity', pending && 'opacity-60')}>
      {/* Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-ink/10 py-4">
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => setOpen((o) => !o)} className="text-[11px] uppercase tracking-luxe text-ink hover:text-gold-600 lg:hidden">
            {open ? 'Hide filters' : 'Filters'}
          </button>
          <span className="text-[11px] uppercase tracking-luxe text-ink-100">
            {resultCount} {resultCount === 1 ? 'piece' : 'pieces'}
          </span>
          {hasFilters && (
            <button type="button" onClick={clear} className="text-[11px] uppercase tracking-luxe text-gold-600 underline-offset-4 hover:underline">
              Clear
            </button>
          )}
        </div>

        <label className="flex items-center gap-3 text-[11px] uppercase tracking-luxe text-ink-100">
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="border-0 border-b border-ink/25 bg-transparent py-1 text-[12px] normal-case tracking-normal text-ink focus:border-gold-600 focus:outline-none focus:ring-0">
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Panels */}
      <div className={cn('grid gap-8 py-6 lg:grid', open ? 'grid' : 'hidden')}>
        <fieldset>
          <legend className="label">Metal</legend>
          <div className="flex flex-wrap gap-2">
            {METALS.map((m) => {
              const active = selectedMetals.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMetal(m)}
                  aria-pressed={active}
                  className={cn(
                    'border px-3.5 py-1.5 text-[12px] transition-colors',
                    active ? 'border-ink bg-ink text-ivory' : 'border-ink/25 text-ink-300 hover:border-ink',
                  )}
                >
                  {METAL_TYPE_LABELS[m]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Price</legend>
          <div className="flex flex-wrap gap-2">
            {PRICE_BANDS.map((b) => {
              const active = activeBand === b;
              return (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => setBand(active ? null : b)}
                  aria-pressed={active}
                  className={cn(
                    'border px-3.5 py-1.5 text-[12px] transition-colors',
                    active ? 'border-ink bg-ink text-ivory' : 'border-ink/25 text-ink-300 hover:border-ink',
                  )}
                >
                  {b.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
