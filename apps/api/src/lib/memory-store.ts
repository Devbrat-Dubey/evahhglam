/**
 * In-memory backing store for DATA_SOURCE=memory.
 *
 * Catalogue data is hydrated once from the placeholder fixture into the same
 * domain shapes the Prisma repositories return, so services are unaware of
 * which source is active. Mutable collections (carts, orders) live in Maps.
 */

import type {
  Cart,
  CartItem,
  Category,
  MetalRateSnapshot,
  Order,
  OrderItem,
  Product,
  ProductImage,
  ProductVariant,
} from '@evahhglam/types';

import { newId } from '../common/ids';
import { CATEGORIES, METAL_RATES, PRODUCTS } from '../data/placeholder-catalog';

const now = new Date().toISOString();

// ---- Catalogue (read-mostly) -------------------------------------------------

export const categories: Category[] = CATEGORIES.map((c) => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  description: c.description,
  imageUrl: c.imageUrl,
  sortOrder: c.sortOrder,
  isActive: true,
  parentId: c.parentId,
  createdAt: now,
  updatedAt: now,
}));

export const products: Product[] = PRODUCTS.map((p) => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  slug: p.slug,
  description: p.description,
  shortDescription: p.shortDescription,
  categoryId: p.categoryId,
  metalType: p.metalType,
  purity: p.purity,
  pricingMode: p.pricingMode,
  basePrice: p.basePrice,
  weightGrams: p.weightGrams,
  makingChargePercent: p.makingChargePercent,
  stoneCharge: p.stoneCharge,
  compareAtPrice: p.compareAtPrice,
  isActive: true,
  isFeatured: p.isFeatured,
  isNew: p.isNew,
  tags: p.tags,
  ratingAverage: p.ratingAverage,
  ratingCount: p.ratingCount,
  createdAt: now,
  updatedAt: now,
}));

export const productImages: ProductImage[] = PRODUCTS.flatMap((p) =>
  p.images.map((im, i) => ({
    id: newId('img_'),
    productId: p.id,
    url: im.url,
    publicId: null,
    altText: im.altText,
    sortOrder: i,
    isPrimary: im.isPrimary ?? i === 0,
    width: 900,
    height: 1100,
    createdAt: now,
  })),
);

export const productVariants: ProductVariant[] = PRODUCTS.flatMap((p) =>
  p.variants.map((v) => ({
    id: newId('var_'),
    productId: p.id,
    sku: v.sku,
    label: v.label,
    attributes: v.attributes,
    priceOverride: v.priceOverride ?? null,
    weightGramsOverride: v.weightGramsOverride ?? null,
    stockQuantity: v.stockQuantity,
    isDefault: v.isDefault ?? false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  })),
);

export const metalRates: MetalRateSnapshot[] = METAL_RATES.map((r) => ({
  id: newId('rate_'),
  metalType: r.metalType,
  purity: r.purity,
  ratePerGram: r.ratePerGram,
  currency: 'INR',
  source: 'mock',
  effectiveAt: now,
  createdAt: now,
}));

// ---- Mutable collections -----------------------------------------------------

export const carts = new Map<string, Cart>();
export const cartItems = new Map<string, CartItem>();
export const orders = new Map<string, Order>();
export const orderItems = new Map<string, OrderItem>();
