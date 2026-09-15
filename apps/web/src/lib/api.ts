/**
 * Data access for the storefront.
 *
 * Today every function resolves from the placeholder catalogue. When the API is
 * wired up, each becomes a `fetch(`${process.env.NEXT_PUBLIC_API_URL}/…`)` with
 * the same return type — pages and components don't change.
 */

import type { MetalType } from '@evahhglam/constants';
import type { CategoryNode, ProductSummary, ProductWithDetails } from '@evahhglam/types';

import { PLACEHOLDER } from './placeholder-data';

export interface ListFilters {
  category?: string;
  metal?: MetalType[];
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
  featured?: boolean;
}

const sorters: Record<NonNullable<ListFilters['sort']>, (a: ProductSummary, b: ProductSummary) => number> = {
  newest: (a, b) => Number(b.isNew) - Number(a.isNew) || a.name.localeCompare(b.name),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  popular: (a, b) => b.ratingCount - a.ratingCount || b.ratingAverage - a.ratingAverage,
};

export async function getCategories(): Promise<CategoryNode[]> {
  return PLACEHOLDER.categories;
}

export async function getCategoryBySlug(slug: string): Promise<CategoryNode | null> {
  const flat = PLACEHOLDER.flatCategories.find((c) => c.slug === slug);
  if (!flat) return null;
  const fromTree = PLACEHOLDER.categories.find((c) => c.id === flat.id);
  if (fromTree) return fromTree;
  const parent = PLACEHOLDER.categories.find((c) => c.id === flat.parentId);
  return parent?.children.find((c) => c.id === flat.id) ?? { ...flat, children: [] };
}

export async function getParentCategory(category: CategoryNode): Promise<CategoryNode | null> {
  if (!category.parentId) return null;
  const parent = PLACEHOLDER.flatCategories.find((c) => c.id === category.parentId);
  return parent ? getCategoryBySlug(parent.slug) : null;
}

/** Category + all descendant ids, so "gold" includes "gold-rings" etc. */
function categoryIdsFor(slug: string): string[] | null {
  const root = PLACEHOLDER.flatCategories.find((c) => c.slug === slug);
  if (!root) return null;
  const ids = [root.id];
  for (const c of PLACEHOLDER.flatCategories) if (c.parentId === root.id) ids.push(c.id);
  return ids;
}

export async function getProducts(filters: ListFilters = {}): Promise<ProductSummary[]> {
  let list = PLACEHOLDER.products;

  if (filters.category) {
    const ids = categoryIdsFor(filters.category);
    if (!ids) return [];
    list = list.filter((p) => ids.includes(p.categoryId));
  }
  if (filters.metal?.length) list = list.filter((p) => filters.metal!.includes(p.metalType));
  if (filters.minPrice !== undefined) list = list.filter((p) => p.price >= filters.minPrice!);
  if (filters.maxPrice !== undefined) list = list.filter((p) => p.price <= filters.maxPrice!);
  if (filters.featured !== undefined) list = list.filter((p) => p.isFeatured === filters.featured);

  return [...list].sort(sorters[filters.sort ?? 'newest']);
}

export async function getProductBySlug(slug: string): Promise<ProductWithDetails | null> {
  return PLACEHOLDER.details.find((p) => p.slug === slug || p.id === slug) ?? null;
}

export async function getRelatedProducts(product: ProductWithDetails, limit = 4): Promise<ProductSummary[]> {
  return PLACEHOLDER.products
    .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.metalType === product.metalType))
    .slice(0, limit);
}
