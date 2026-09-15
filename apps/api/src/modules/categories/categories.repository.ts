import type { Category } from '@evahhglam/types';

import { iso0 } from '../../common/serialize';
import { dataSource } from '../../lib/datasource';
import * as mem from '../../lib/memory-store';
import { getPrisma } from '../../lib/prisma';

export interface CategoriesRepository {
  findAllActive(): Promise<Category[]>;
  findBySlug(slug: string): Promise<Category | null>;
  findById(id: string): Promise<Category | null>;
  /** Number of active products per category id. */
  countProductsByCategory(): Promise<Map<string, number>>;
}

// ---- Prisma ------------------------------------------------------------------

type Row = Awaited<ReturnType<ReturnType<typeof getPrisma>['category']['findFirstOrThrow']>>;

const toDomain = (c: Row): Category => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  description: c.description,
  imageUrl: c.imageUrl,
  sortOrder: c.sortOrder,
  isActive: c.isActive,
  parentId: c.parentId,
  createdAt: iso0(c.createdAt),
  updatedAt: iso0(c.updatedAt),
});

const prismaRepo: CategoriesRepository = {
  async findAllActive() {
    const rows = await getPrisma().category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return rows.map(toDomain);
  },
  async findBySlug(slug) {
    const row = await getPrisma().category.findUnique({ where: { slug } });
    return row ? toDomain(row) : null;
  },
  async findById(id) {
    const row = await getPrisma().category.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  },
  async countProductsByCategory() {
    const groups = await getPrisma().product.groupBy({
      by: ['categoryId'],
      where: { isActive: true },
      _count: { _all: true },
    });
    return new Map(groups.map((g) => [g.categoryId, g._count._all]));
  },
};

// ---- Memory ------------------------------------------------------------------

const memoryRepo: CategoriesRepository = {
  async findAllActive() {
    return [...mem.categories]
      .filter((c) => c.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  },
  async findBySlug(slug) {
    return mem.categories.find((c) => c.slug === slug) ?? null;
  },
  async findById(id) {
    return mem.categories.find((c) => c.id === id) ?? null;
  },
  async countProductsByCategory() {
    const counts = new Map<string, number>();
    for (const p of mem.products) {
      if (!p.isActive) continue;
      counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    }
    return counts;
  },
};

export const categoriesRepository: CategoriesRepository =
  dataSource === 'prisma' ? prismaRepo : memoryRepo;
