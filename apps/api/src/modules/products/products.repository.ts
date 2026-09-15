import type { MetalType } from '@evahhglam/constants';
import type { Category, Product, ProductImage, ProductVariant } from '@evahhglam/types';

import { iso0, jsonRecord, num, num0 } from '../../common/serialize';
import { dataSource } from '../../lib/datasource';
import * as mem from '../../lib/memory-store';
import { getPrisma } from '../../lib/prisma';

/** A product with everything the service needs to price and present it. */
export interface ProductRecord extends Product {
  category: Pick<Category, 'id' | 'name' | 'slug' | 'parentId'>;
  images: ProductImage[];
  variants: ProductVariant[];
}

/** Filters that can be pushed down to the data source (price is applied later). */
export interface ProductQuery {
  categoryIds?: string[];
  metalTypes?: MetalType[];
  search?: string;
  featured?: boolean;
}

export interface ProductsRepository {
  findMany(query: ProductQuery): Promise<ProductRecord[]>;
  findByIdOrSlug(idOrSlug: string): Promise<ProductRecord | null>;
  findByIds(ids: string[]): Promise<ProductRecord[]>;
  findVariant(variantId: string): Promise<ProductVariant | null>;
}

// ---- Prisma ------------------------------------------------------------------

const include = {
  category: { select: { id: true, name: true, slug: true, parentId: true } },
  images: { orderBy: { sortOrder: 'asc' as const } },
  variants: { where: { isActive: true }, orderBy: { label: 'asc' as const } },
};

type Row = NonNullable<
  Awaited<ReturnType<typeof prismaFindOne>>
>;
function prismaFindOne(where: { id: string } | { slug: string }) {
  return getPrisma().product.findUnique({ where, include });
}

type VariantRow = Row['variants'][number];
type ImageRow = Row['images'][number];

const variantToDomain = (v: VariantRow): ProductVariant => ({
  id: v.id,
  productId: v.productId,
  sku: v.sku,
  label: v.label,
  attributes: jsonRecord(v.attributes),
  priceOverride: num(v.priceOverride),
  weightGramsOverride: num(v.weightGramsOverride),
  stockQuantity: v.stockQuantity,
  isDefault: v.isDefault,
  isActive: v.isActive,
  createdAt: iso0(v.createdAt),
  updatedAt: iso0(v.updatedAt),
});

const imageToDomain = (im: ImageRow): ProductImage => ({
  id: im.id,
  productId: im.productId,
  url: im.url,
  publicId: im.publicId,
  altText: im.altText,
  sortOrder: im.sortOrder,
  isPrimary: im.isPrimary,
  width: im.width,
  height: im.height,
  createdAt: iso0(im.createdAt),
});

const toDomain = (p: Row): ProductRecord => ({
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
  basePrice: num(p.basePrice),
  weightGrams: num(p.weightGrams),
  makingChargePercent: num(p.makingChargePercent),
  stoneCharge: num(p.stoneCharge),
  compareAtPrice: num(p.compareAtPrice),
  isActive: p.isActive,
  isFeatured: p.isFeatured,
  isNew: p.isNew,
  tags: p.tags,
  ratingAverage: num0(p.ratingAverage),
  ratingCount: p.ratingCount,
  createdAt: iso0(p.createdAt),
  updatedAt: iso0(p.updatedAt),
  category: p.category,
  images: p.images.map(imageToDomain),
  variants: p.variants.map(variantToDomain),
});

const prismaRepo: ProductsRepository = {
  async findMany(q) {
    const rows = await getPrisma().product.findMany({
      where: {
        isActive: true,
        ...(q.categoryIds?.length ? { categoryId: { in: q.categoryIds } } : {}),
        ...(q.metalTypes?.length ? { metalType: { in: q.metalTypes } } : {}),
        ...(q.featured !== undefined ? { isFeatured: q.featured } : {}),
        ...(q.search
          ? {
              OR: [
                { name: { contains: q.search, mode: 'insensitive' } },
                { description: { contains: q.search, mode: 'insensitive' } },
                { tags: { has: q.search.toLowerCase() } },
              ],
            }
          : {}),
      },
      include,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toDomain);
  },
  async findByIdOrSlug(idOrSlug) {
    const row = (await prismaFindOne({ id: idOrSlug })) ?? (await prismaFindOne({ slug: idOrSlug }));
    return row ? toDomain(row) : null;
  },
  async findByIds(ids) {
    const rows = await getPrisma().product.findMany({ where: { id: { in: ids } }, include });
    return rows.map(toDomain);
  },
  async findVariant(variantId) {
    const v = await getPrisma().productVariant.findUnique({ where: { id: variantId } });
    return v ? variantToDomain(v) : null;
  },
};

// ---- Memory ------------------------------------------------------------------

const assemble = (p: Product): ProductRecord => {
  const cat = mem.categories.find((c) => c.id === p.categoryId)!;
  return {
    ...p,
    category: { id: cat.id, name: cat.name, slug: cat.slug, parentId: cat.parentId },
    images: mem.productImages.filter((im) => im.productId === p.id),
    variants: mem.productVariants.filter((v) => v.productId === p.id && v.isActive),
  };
};

const memoryRepo: ProductsRepository = {
  async findMany(q) {
    const term = q.search?.toLowerCase();
    return mem.products
      .filter((p) => p.isActive)
      .filter((p) => !q.categoryIds?.length || q.categoryIds.includes(p.categoryId))
      .filter((p) => !q.metalTypes?.length || q.metalTypes.includes(p.metalType))
      .filter((p) => q.featured === undefined || p.isFeatured === q.featured)
      .filter(
        (p) =>
          !term ||
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          p.tags.some((t) => t.toLowerCase() === term),
      )
      .map(assemble);
  },
  async findByIdOrSlug(idOrSlug) {
    const p = mem.products.find((x) => x.id === idOrSlug || x.slug === idOrSlug);
    return p ? assemble(p) : null;
  },
  async findByIds(ids) {
    return mem.products.filter((p) => ids.includes(p.id)).map(assemble);
  },
  async findVariant(variantId) {
    return mem.productVariants.find((v) => v.id === variantId) ?? null;
  },
};

export const productsRepository: ProductsRepository =
  dataSource === 'prisma' ? prismaRepo : memoryRepo;
