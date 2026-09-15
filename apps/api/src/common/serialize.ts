import type { Prisma } from '@prisma/client';

type DecimalLike = Prisma.Decimal | number | string | null | undefined;

/** Prisma Decimal → number (or null). Everything crossing the wire is a number. */
export const num = (v: DecimalLike): number | null => {
  if (v === null || v === undefined) return null;
  return typeof v === 'number' ? v : Number(v.toString());
};

/** Same as `num` but for non-nullable columns. */
export const num0 = (v: DecimalLike): number => num(v) ?? 0;

export const iso = (d: Date | string | null | undefined): string | null =>
  d === null || d === undefined ? null : typeof d === 'string' ? d : d.toISOString();

export const iso0 = (d: Date | string): string => (typeof d === 'string' ? d : d.toISOString());

export const jsonRecord = (v: unknown): Record<string, string> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, string>) : {};
