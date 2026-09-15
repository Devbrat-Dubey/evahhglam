import type { MetalType } from '@evahhglam/constants';
import type { MetalRateSnapshot } from '@evahhglam/types';

import { iso0, num0 } from '../../common/serialize';
import { dataSource } from '../../lib/datasource';
import * as mem from '../../lib/memory-store';
import { getPrisma } from '../../lib/prisma';

export interface MetalRatesRepository {
  /** Latest snapshot for every (metalType, purity) pair. */
  findLatestAll(): Promise<MetalRateSnapshot[]>;
  findLatest(metalType: MetalType, purity: string): Promise<MetalRateSnapshot | null>;
  findById(id: string): Promise<MetalRateSnapshot | null>;
}

// ---- Prisma ------------------------------------------------------------------

const prismaRepo: MetalRatesRepository = {
  async findLatestAll() {
    const rows = await getPrisma().metalRateSnapshot.findMany({
      orderBy: [{ metalType: 'asc' }, { purity: 'asc' }, { effectiveAt: 'desc' }],
      distinct: ['metalType', 'purity'],
    });
    return rows.map(toDomain);
  },
  async findLatest(metalType, purity) {
    const row = await getPrisma().metalRateSnapshot.findFirst({
      where: { metalType, purity },
      orderBy: { effectiveAt: 'desc' },
    });
    return row ? toDomain(row) : null;
  },
  async findById(id) {
    const row = await getPrisma().metalRateSnapshot.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  },
};

type Row = Awaited<ReturnType<ReturnType<typeof getPrisma>['metalRateSnapshot']['findFirstOrThrow']>>;

function toDomain(r: Row): MetalRateSnapshot {
  return {
    id: r.id,
    metalType: r.metalType,
    purity: r.purity,
    ratePerGram: num0(r.ratePerGram),
    currency: r.currency,
    source: r.source,
    effectiveAt: iso0(r.effectiveAt),
    createdAt: iso0(r.createdAt),
  };
}

// ---- Memory ------------------------------------------------------------------

const memoryRepo: MetalRatesRepository = {
  async findLatestAll() {
    const latest = new Map<string, MetalRateSnapshot>();
    for (const r of mem.metalRates) {
      const key = `${r.metalType}:${r.purity}`;
      const cur = latest.get(key);
      if (!cur || r.effectiveAt > cur.effectiveAt) latest.set(key, r);
    }
    return [...latest.values()];
  },
  async findLatest(metalType, purity) {
    return (
      mem.metalRates
        .filter((r) => r.metalType === metalType && r.purity === purity)
        .sort((a, b) => (a.effectiveAt < b.effectiveAt ? 1 : -1))[0] ?? null
    );
  },
  async findById(id) {
    return mem.metalRates.find((r) => r.id === id) ?? null;
  },
};

export const metalRatesRepository: MetalRatesRepository =
  dataSource === 'prisma' ? prismaRepo : memoryRepo;
