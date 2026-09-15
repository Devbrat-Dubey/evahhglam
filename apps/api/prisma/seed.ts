/**
 * Seeds the local database with the placeholder catalogue.
 *   pnpm db:seed   (or: pnpm --filter @evahhglam/api prisma:seed)
 *
 * Idempotent: categories/products upsert on id, metal rates append a fresh
 * snapshot each run (that's the intended semantics — rates are a log).
 */
import { PrismaClient } from '@prisma/client';

import { CATEGORIES, METAL_RATES, PRODUCTS } from '../src/data/placeholder-catalog';

const prisma = new PrismaClient();

async function seedCategories() {
  // Parents first so the self-relation resolves.
  const ordered = [...CATEGORIES].sort((a, b) => Number(!!a.parentId) - Number(!!b.parentId));
  for (const c of ordered) {
    await prisma.category.upsert({
      where: { id: c.id },
      create: {
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        imageUrl: c.imageUrl,
        sortOrder: c.sortOrder,
        parentId: c.parentId,
      },
      update: {
        name: c.name,
        slug: c.slug,
        description: c.description,
        imageUrl: c.imageUrl,
        sortOrder: c.sortOrder,
        parentId: c.parentId,
      },
    });
  }
  console.log(`  ✓ ${ordered.length} categories`);
}

async function seedProducts() {
  for (const p of PRODUCTS) {
    const base = {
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
      isFeatured: p.isFeatured,
      isNew: p.isNew,
      tags: p.tags,
      ratingAverage: p.ratingAverage,
      ratingCount: p.ratingCount,
    };

    await prisma.product.upsert({
      where: { id: p.id },
      create: { id: p.id, ...base },
      update: base,
    });

    // Replace child rows wholesale — simplest way to keep the seed idempotent.
    await prisma.productImage.deleteMany({ where: { productId: p.id } });
    await prisma.productImage.createMany({
      data: p.images.map((im, i) => ({
        productId: p.id,
        url: im.url,
        altText: im.altText,
        sortOrder: i,
        isPrimary: im.isPrimary ?? i === 0,
        width: 900,
        height: 1100,
      })),
    });

    for (const v of p.variants) {
      await prisma.productVariant.upsert({
        where: { sku: v.sku },
        create: {
          productId: p.id,
          sku: v.sku,
          label: v.label,
          attributes: v.attributes,
          stockQuantity: v.stockQuantity,
          isDefault: v.isDefault ?? false,
          priceOverride: v.priceOverride,
          weightGramsOverride: v.weightGramsOverride,
        },
        update: {
          label: v.label,
          attributes: v.attributes,
          stockQuantity: v.stockQuantity,
          isDefault: v.isDefault ?? false,
          priceOverride: v.priceOverride,
          weightGramsOverride: v.weightGramsOverride,
        },
      });
    }
  }
  console.log(`  ✓ ${PRODUCTS.length} products (with images + variants)`);
}

async function seedMetalRates() {
  await prisma.metalRateSnapshot.createMany({
    data: METAL_RATES.map((r) => ({
      metalType: r.metalType,
      purity: r.purity,
      ratePerGram: r.ratePerGram,
      currency: 'INR',
      source: 'seed',
    })),
  });
  console.log(`  ✓ ${METAL_RATES.length} metal rate snapshots`);
}

async function main() {
  console.log('Seeding Evahhglam…');
  await seedCategories();
  await seedProducts();
  await seedMetalRates();
  console.log('Done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
