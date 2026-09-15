import { METAL_TYPE_LABELS, type MetalType } from '@evahhglam/constants';

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrExact = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** ₹1,86,894 — whole rupees for display. */
export const formatPrice = (n: number): string => (n > 0 ? inr.format(n) : 'Price on request');

/** ₹1,86,894.40 — for totals and breakdowns. */
export const formatPriceExact = (n: number): string => inrExact.format(n);

export const formatGrams = (g: number): string => `${g.toFixed(g % 1 === 0 ? 0 : 2)} g`;

export const metalLabel = (metal: MetalType, purity: string | null): string =>
  purity ? `${purity} ${METAL_TYPE_LABELS[metal]}` : METAL_TYPE_LABELS[metal];

export const cn = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(' ');
