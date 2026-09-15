import { randomBytes } from 'node:crypto';

/** cuid-ish id for the in-memory store; Prisma generates real cuids. */
export const newId = (prefix = 'c'): string => `${prefix}${randomBytes(12).toString('hex')}`;

/** Human-friendly order number, e.g. EVG-2026-4F7A1C. */
export const newOrderNumber = (): string =>
  `EVG-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
