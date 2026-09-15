import type { ProductSummary } from '@evahhglam/types';

import { ProductCard } from './ProductCard';

export function ProductGrid({ products, columns = 4 }: { products: ProductSummary[]; columns?: 3 | 4 }) {
  if (products.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="font-serif text-2xl">Nothing here yet.</p>
        <p className="mt-2 text-sm text-ink-200">Try widening the filters.</p>
      </div>
    );
  }

  return (
    <div
      className={
        columns === 3
          ? 'grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-3'
          : 'grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4'
      }
    >
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
