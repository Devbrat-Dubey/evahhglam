import { env } from '../config/env';

export type DataSource = 'prisma' | 'memory';

/**
 * Which repository implementation each module should use.
 *
 *   DATA_SOURCE=memory   → in-memory fixtures (no database needed)
 *   DATA_SOURCE=prisma   → PostgreSQL via Prisma
 *   unset                → prisma if DATABASE_URL is set, else memory
 */
export function resolveDataSource(): DataSource {
  if (env.DATA_SOURCE) return env.DATA_SOURCE;
  return env.DATABASE_URL ? 'prisma' : 'memory';
}

export const dataSource: DataSource = resolveDataSource();
