import type { Category, CategoryNode } from '@evahhglam/types';

import { NotFoundError } from '../../common/errors';
import { categoriesRepository, type CategoriesRepository } from './categories.repository';

export class CategoriesService {
  constructor(private readonly repo: CategoriesRepository = categoriesRepository) {}

  /** Root categories with nested children, each carrying a product count. */
  async getTree(): Promise<CategoryNode[]> {
    const [all, counts] = await Promise.all([
      this.repo.findAllActive(),
      this.repo.countProductsByCategory(),
    ]);
    return buildTree(all, counts);
  }

  async getBySlug(slug: string): Promise<CategoryNode> {
    const category = await this.repo.findBySlug(slug);
    if (!category || !category.isActive) throw new NotFoundError('Category', slug);

    const [all, counts] = await Promise.all([
      this.repo.findAllActive(),
      this.repo.countProductsByCategory(),
    ]);
    const node = buildTree(all, counts, category.id)[0];
    return node ?? { ...category, children: [], productCount: counts.get(category.id) ?? 0 };
  }

  /**
   * The category plus every descendant id — used by product filters so that
   * browsing "Gold" includes "Gold › Rings" etc.
   */
  async resolveCategoryIds(slug: string): Promise<string[]> {
    const all = await this.repo.findAllActive();
    const root = all.find((c) => c.slug === slug);
    if (!root) throw new NotFoundError('Category', slug);

    const ids = [root.id];
    const queue = [root.id];
    while (queue.length) {
      const parentId = queue.shift()!;
      for (const c of all) {
        if (c.parentId === parentId) {
          ids.push(c.id);
          queue.push(c.id);
        }
      }
    }
    return ids;
  }
}

function buildTree(all: Category[], counts: Map<string, number>, rootId?: string): CategoryNode[] {
  const byParent = new Map<string | null, Category[]>();
  for (const c of all) {
    const list = byParent.get(c.parentId) ?? [];
    list.push(c);
    byParent.set(c.parentId, list);
  }

  const toNode = (c: Category): CategoryNode => {
    const children = (byParent.get(c.id) ?? []).map(toNode);
    const own = counts.get(c.id) ?? 0;
    const productCount = own + children.reduce((s, ch) => s + (ch.productCount ?? 0), 0);
    return { ...c, children, productCount };
  };

  if (rootId) {
    const root = all.find((c) => c.id === rootId);
    return root ? [toNode(root)] : [];
  }
  return (byParent.get(null) ?? []).map(toNode);
}

export const categoriesService = new CategoriesService();
