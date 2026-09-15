import { PrismaClient } from '@prisma/client';

import { env } from '../config/env';

declare global {
  // eslint-disable-next-line no-var
  var __evahhglamPrisma: PrismaClient | undefined;
}

/**
 * Lazy singleton so `tsx watch` restarts don't leak connections, and so the
 * client is never constructed when running in memory mode.
 */
export function getPrisma(): PrismaClient {
  if (!globalThis.__evahhglamPrisma) {
    globalThis.__evahhglamPrisma = new PrismaClient({
      log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
  }
  return globalThis.__evahhglamPrisma;
}
