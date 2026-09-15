import { DEFAULT_CURRENCY } from '@evahhglam/constants';
import type {
  MetalRateSnapshot,
  Paginated,
  PriceBreakdown,
  ProductSummary,
  ProductVariant,
  ProductWithDetails,
} from '@evahhglam/types';
import type { ProductListQuery } from '@evahhglam/validation';

import { NotFoundError } from '../../common/errors';
import { buildPageMeta } from '../../common/pagination';
import { computePrice } from '../../common/pricing';
import { categoriesService } from '../categories/categories.service';
import { metalRatesService, rateKey } from '../metalRates/metalRates.service';
import { productsRepository, type ProductRecord, type ProductsRepository } from './products.repository';

export class ProductsService {
  constructor(private readonly repo: ProductsRepository = productsRepository) {}

  /**
   * Listing with filters.
   *
   * Category / metal / search are pushed to the data source. Price filtering
   * and price sorting happen here because WEIGHT_BASED prices are derived from
   * today's metal rate and cannot be expressed as a column predicate.
   * (Planned: a denormalised `currentPrice` refreshed by the rate job.)
   */
  async list(query: ProductListQuery): Promise<Paginated<ProductSummary>> {
    const categoryIds = query.category
      ? await categoriesService.resolveCategoryIds(query.category)
      : undefined;

    const [records, rates] = await Promise.all([
      this.repo.findMany({
        categoryIds,
        metalTypes: query.metal,
        search: query.search,
        featured: query.featured,
      }),
      metalRatesService.getLatestMap(),
    ]);

    let summaries = records.map((r) => this.toSummary(r, rates));

    if (query.minPrice !== undefined) summaries = summaries.filter((s) => s.price >= query.minPrice!);
    if (query.maxPrice !== undefined) summaries = summaries.filter((s) => s.price <= query.maxPrice!);

    summaries.sort(sorters[query.sort]);

    const total = summaries.length;
    const start = (query.page - 1) * query.limit;
    const data = summaries.slice(start, start + query.limit);

    return { data, meta: buildPageMeta(query.page, query.limit, total) };
  }

  async getByIdOrSlug(idOrSlug: string): Promise<ProductWithDetails> {
    const record = await this.repo.findByIdOrSlug(idOrSlug);
    if (!record || !record.isActive) throw new NotFoundError('Product', idOrSlug);

    const rate = await metalRatesService.getLatest(record.metalType, record.purity);
    const defaultVariant = pickDefaultVariant(record.variants);
    const pricing = safePrice(record, defaultVariant, rate);

    return { ...record, pricing };
  }

  /**
   * Price a specific product+variant right now, returning the breakdown and
   * the rate snapshot used. Cart and order services depend on this.
   */
  async priceItem(
    productId: string,
    variantId: string | null,
  ): Promise<{ record: ProductRecord; variant: ProductVariant | null; pricing: PriceBreakdown; rate: MetalRateSnapshot | null }> {
    const record = await this.repo.findByIdOrSlug(productId);
    if (!record || !record.isActive) throw new NotFoundError('Product', productId);

    let variant: ProductVariant | null = null;
    if (variantId) {
      variant = record.variants.find((v) => v.id === variantId) ?? null;
      if (!variant) throw new NotFoundError('Product variant', variantId);
    } else {
      variant = pickDefaultVariant(record.variants);
    }

    const rate = await metalRatesService.getLatest(record.metalType, record.purity);
    const pricing = computePrice(record, variant, rate, DEFAULT_CURRENCY);
    return { record, variant, pricing, rate };
  }

  toSummary(r: ProductRecord, rates: Map<string, MetalRateSnapshot>): ProductSummary {
    const rate = rates.get(rateKey(r.metalType, r.purity)) ?? null;
    const pricing = safePrice(r, pickDefaultVariant(r.variants), rate);
    return {
      id: r.id,
      sku: r.sku,
      name: r.name,
      slug: r.slug,
      shortDescription: r.shortDescription,
      categoryId: r.categoryId,
      metalType: r.metalType,
      purity: r.purity,
      pricingMode: r.pricingMode,
      compareAtPrice: r.compareAtPrice,
      isFeatured: r.isFeatured,
      isNew: r.isNew,
      ratingAverage: r.ratingAverage,
      ratingCount: r.ratingCount,
      price: pricing.price,
      currency: pricing.currency,
      primaryImage: r.images.find((im) => im.isPrimary) ?? r.images[0] ?? null,
      category: { id: r.category.id, name: r.category.name, slug: r.category.slug },
    };
  }
}

const pickDefaultVariant = (variants: ProductVariant[]): ProductVariant | null =>
  variants.find((v) => v.isDefault) ?? variants[0] ?? null;

/**
 * Listings should never 500 because one weight-based product lacks a rate;
 * surface price 0 and let the UI show "price on request".
 */
function safePrice(
  r: ProductRecord,
  variant: ProductVariant | null,
  rate: MetalRateSnapshot | null,
): PriceBreakdown {
  try {
    return computePrice(r, variant, rate, DEFAULT_CURRENCY);
  } catch {
    return { pricingMode: r.pricingMode, price: 0, currency: DEFAULT_CURRENCY };
  }
}

const sorters: Record<ProductListQuery['sort'], (a: ProductSummary, b: ProductSummary) => number> = {
  newest: (a, b) => Number(b.isNew) - Number(a.isNew) || a.name.localeCompare(b.name),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  popular: (a, b) => b.ratingCount - a.ratingCount || b.ratingAverage - a.ratingAverage,
};

export const productsService = new ProductsService();
