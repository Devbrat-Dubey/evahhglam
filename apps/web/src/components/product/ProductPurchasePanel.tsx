'use client';

import { MAX_CART_ITEM_QUANTITY } from '@evahhglam/constants';
import type { PriceBreakdown as Breakdown, ProductSummary, ProductVariant, ProductWithDetails } from '@evahhglam/types';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { useCart } from '@/lib/cart-store';
import { cn, formatPrice } from '@/lib/format';

import { PriceBreakdown } from './PriceBreakdown';

interface Props {
  product: ProductWithDetails;
  /**
   * Pricing per variant id (plus 'default'), computed server-side so variant
   * switches are instant. Later this becomes GET /products/:id/price?variant=.
   */
  variantPricing: Record<string, Breakdown>;
}

export function ProductPurchasePanel({ product, variantPricing }: Props) {
  const cart = useCart();
  const defaultVariant = product.variants.find((v) => v.isDefault) ?? product.variants[0] ?? null;
  const [variant, setVariant] = useState<ProductVariant | null>(defaultVariant);
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<{ kind: 'idle' } | { kind: 'added' } | { kind: 'error'; message: string }>({ kind: 'idle' });

  const pricing = useMemo(
    () => variantPricing[variant?.id ?? 'default'] ?? variantPricing.default ?? product.pricing,
    [variantPricing, variant, product.pricing],
  );
  const outOfStock = variant ? variant.stockQuantity === 0 : false;
  const showVariants = product.variants.length > 1;
  const onSale = product.compareAtPrice !== null && product.compareAtPrice > pricing.price;

  const summary: ProductSummary = {
    id: product.id,
    sku: product.sku,
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription,
    categoryId: product.categoryId,
    metalType: product.metalType,
    purity: product.purity,
    pricingMode: product.pricingMode,
    compareAtPrice: product.compareAtPrice,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    ratingAverage: product.ratingAverage,
    ratingCount: product.ratingCount,
    price: pricing.price,
    currency: pricing.currency,
    primaryImage: product.images.find((im) => im.isPrimary) ?? product.images[0] ?? null,
    category: { id: product.category.id, name: product.category.name, slug: product.category.slug },
  };

  const onAdd = () => {
    const result = cart.add({ product: summary, variant, unitPrice: pricing.price, quantity });
    setStatus(result.ok ? { kind: 'added' } : { kind: 'error', message: result.error });
  };

  return (
    <div className="space-y-8">
      {/* Price */}
      <div>
        <p className="flex items-baseline gap-3">
          <span className="font-serif text-3xl text-ink">{formatPrice(pricing.price)}</span>
          {onSale && <span className="text-sm text-ink-100 line-through">{formatPrice(product.compareAtPrice!)}</span>}
        </p>
        <p className="mt-1 text-xs text-ink-100">Inclusive of all taxes · Free shipping over ₹5,000</p>
      </div>

      <PriceBreakdown pricing={pricing} />

      {/* Variants */}
      {showVariants && (
        <fieldset>
          <legend className="label">{variantLegend(product.variants)}</legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setVariant(v);
                  setStatus({ kind: 'idle' });
                }}
                disabled={v.stockQuantity === 0}
                aria-pressed={variant?.id === v.id}
                className={cn(
                  'min-w-12 border px-3.5 py-2 text-sm transition-colors',
                  variant?.id === v.id
                    ? 'border-ink bg-ink text-ivory'
                    : 'border-ink/25 text-ink-300 hover:border-ink',
                  v.stockQuantity === 0 && 'cursor-not-allowed opacity-40 line-through',
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
          {variant && variant.stockQuantity > 0 && variant.stockQuantity <= 3 && (
            <p className="mt-2 text-xs text-gold-600">Only {variant.stockQuantity} left</p>
          )}
        </fieldset>
      )}

      {/* Quantity + CTA */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex h-12 w-fit items-center border border-ink/25">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-full px-4 text-ink-300 hover:text-ink">
            −
          </button>
          <span className="w-8 text-center text-sm tabular-nums">{quantity}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(MAX_CART_ITEM_QUANTITY, q + 1))} className="h-full px-4 text-ink-300 hover:text-ink">
            +
          </button>
        </div>
        <button type="button" onClick={onAdd} disabled={outOfStock} className="btn-primary h-12 flex-1 disabled:cursor-not-allowed disabled:opacity-40">
          {outOfStock ? 'Sold out' : 'Add to bag'}
        </button>
      </div>

      {status.kind === 'added' && (
        <p className="text-sm text-ink-300">
          Added to your bag.{' '}
          <Link href="/cart" className="underline underline-offset-4 hover:text-gold-600">
            View bag
          </Link>
        </p>
      )}
      {status.kind === 'error' && <p className="text-sm text-red-700">{status.message}</p>}

      {/* Assurance */}
      <ul className="space-y-2 border-t border-ink/10 pt-6 text-xs text-ink-200">
        <li>BIS hallmarked metal · certified stones</li>
        <li>Lifetime exchange at prevailing rate</li>
        <li>Insured delivery in 3–5 working days</li>
      </ul>
    </div>
  );
}

function variantLegend(variants: ProductVariant[]): string {
  const keys = new Set(variants.flatMap((v) => Object.keys(v.attributes)));
  if (keys.has('ringSize')) return 'Ring size';
  if (keys.has('chainLength')) return 'Length';
  if (keys.has('bangleSize')) return 'Bangle size';
  return 'Option';
}
