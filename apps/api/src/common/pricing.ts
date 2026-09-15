import { DEFAULT_CURRENCY, PricingMode } from '@evahhglam/constants';
import type { MetalRateSnapshot, PriceBreakdown, Product, ProductVariant } from '@evahhglam/types';

/** Round to 2dp, half-up, without floating-point surprises. */
export const roundMoney = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

export class MissingMetalRateError extends Error {
  constructor(
    public readonly metalType: string,
    public readonly purity: string | null,
  ) {
    super(`No metal rate available for ${metalType} ${purity ?? '(no purity)'}`);
  }
}

type PricableProduct = Pick<
  Product,
  | 'pricingMode'
  | 'basePrice'
  | 'weightGrams'
  | 'makingChargePercent'
  | 'stoneCharge'
  | 'metalType'
  | 'purity'
>;
type PricableVariant = Pick<ProductVariant, 'priceOverride' | 'weightGramsOverride'> | null;

/**
 * The one place sell prices are computed.
 *
 *   FIXED        → variant.priceOverride ?? product.basePrice
 *   WEIGHT_BASED → weight × ratePerGram, + making charge %, + stone charge
 *
 * The caller supplies the rate snapshot so this stays pure and testable, and so
 * the order service can persist exactly which snapshot produced the number.
 */
export function computePrice(
  product: PricableProduct,
  variant: PricableVariant,
  rate: MetalRateSnapshot | null,
  currency: string = DEFAULT_CURRENCY,
): PriceBreakdown {
  if (product.pricingMode === PricingMode.FIXED) {
    const price = variant?.priceOverride ?? product.basePrice ?? 0;
    return { pricingMode: PricingMode.FIXED, price: roundMoney(price), currency };
  }

  // WEIGHT_BASED
  if (!rate) throw new MissingMetalRateError(product.metalType, product.purity);

  const weightGrams = variant?.weightGramsOverride ?? product.weightGrams ?? 0;
  const makingChargePercent = product.makingChargePercent ?? 0;
  const stoneCharge = product.stoneCharge ?? 0;

  const metalValue = roundMoney(weightGrams * rate.ratePerGram);
  const makingCharge = roundMoney(metalValue * (makingChargePercent / 100));
  const price = roundMoney(metalValue + makingCharge + stoneCharge);

  return {
    pricingMode: PricingMode.WEIGHT_BASED,
    price,
    currency,
    weightGrams,
    ratePerGram: rate.ratePerGram,
    metalValue,
    makingChargePercent,
    makingCharge,
    stoneCharge,
    metalRateSnapshotId: rate.id,
  };
}
