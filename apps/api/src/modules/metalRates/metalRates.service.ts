import type { MetalType } from '@evahhglam/constants';
import type { MetalRateSnapshot } from '@evahhglam/types';

import { metalRatesRepository, type MetalRatesRepository } from './metalRates.repository';

export class MetalRatesService {
  constructor(private readonly repo: MetalRatesRepository = metalRatesRepository) {}

  getLatestAll(): Promise<MetalRateSnapshot[]> {
    return this.repo.findLatestAll();
  }

  /** Null when we have no rate — callers decide whether that's fatal. */
  getLatest(metalType: MetalType, purity: string | null): Promise<MetalRateSnapshot | null> {
    if (!purity) return Promise.resolve(null);
    return this.repo.findLatest(metalType, purity);
  }

  /**
   * Batch helper for listings: one fetch, then O(1) lookups by "METAL:purity".
   */
  async getLatestMap(): Promise<Map<string, MetalRateSnapshot>> {
    const all = await this.repo.findLatestAll();
    return new Map(all.map((r) => [rateKey(r.metalType, r.purity), r]));
  }
}

export const rateKey = (metalType: MetalType, purity: string | null): string =>
  `${metalType}:${purity ?? ''}`;

export const metalRatesService = new MetalRatesService();
