import { MetalType } from '@evahhglam/constants';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { ProductFilters } from '@/components/filters/ProductFilters';
import { ProductGrid } from '@/components/product/ProductGrid';
import { getCategoryBySlug, getParentCategory, getProducts, type ListFilters } from '@/lib/api';

interface Props {
  params: { category: string };
  searchParams: Record<string, string | string[] | undefined>;
}

const ALL = 'all';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (params.category === ALL) return { title: 'All Jewelry' };
  const category = await getCategoryBySlug(params.category);
  return { title: category?.name ?? 'Shop', description: category?.description ?? undefined };
}

function parseFilters(sp: Props['searchParams']): Omit<ListFilters, 'category'> {
  const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
  const num = (v: string | string[] | undefined) => {
    const n = Number(Array.isArray(v) ? v[0] : v);
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  };
  const metals = list(sp.metal).filter((m): m is MetalType => Object.values(MetalType).includes(m as MetalType));
  const sort = (Array.isArray(sp.sort) ? sp.sort[0] : sp.sort) as ListFilters['sort'];
  return {
    metal: metals.length ? metals : undefined,
    minPrice: num(sp.minPrice),
    maxPrice: num(sp.maxPrice),
    sort: sort && ['newest', 'price_asc', 'price_desc', 'popular'].includes(sort) ? sort : 'newest',
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const isAll = params.category === ALL;
  const category = isAll ? null : await getCategoryBySlug(params.category);
  if (!isAll && !category) notFound();

  const products = await getProducts({
    ...parseFilters(searchParams),
    category: isAll ? undefined : params.category,
  });

  const parent = category ? await getParentCategory(category) : null;

  return (
    <main className="container-content py-10 md:py-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-luxe text-ink-100">
        <Link href="/" className="hover:text-gold-600">
          Home
        </Link>
        <span className="mx-2">/</span>
        {parent && (
          <>
            <Link href={`/shop/${parent.slug}`} className="hover:text-gold-600">
              {parent.name}
            </Link>
            <span className="mx-2">/</span>
          </>
        )}
        <span className="text-ink">{isAll ? 'All Jewelry' : category!.name}</span>
      </nav>

      {/* Heading */}
      <header className="mt-6 max-w-2xl">
        <h1 className="text-5xl md:text-6xl">{isAll ? 'All Jewelry' : category!.name}</h1>
        {category?.description && <p className="mt-4 text-[15px] leading-relaxed text-ink-200">{category.description}</p>}
      </header>

      {/* Sub-categories */}
      {category && category.children.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-2">
          {category.children.map((c) => (
            <li key={c.id}>
              <Link href={`/shop/${c.slug}`} className="inline-block border border-ink/20 px-4 py-2 text-[12px] uppercase tracking-luxe text-ink-300 transition-colors hover:border-gold-600 hover:text-gold-600">
                {c.name} <span className="text-ink-100">· {c.productCount}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10">
        <Suspense fallback={<div className="h-14 border-y border-ink/10" />}>
          <ProductFilters resultCount={products.length} />
        </Suspense>
      </div>

      <div className="mt-10">
        <ProductGrid products={products} />
      </div>
    </main>
  );
}
