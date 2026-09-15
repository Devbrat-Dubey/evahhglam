import type { ProductSummary } from '@evahhglam/types';
import Image from 'next/image';
import Link from 'next/link';

import { formatPrice, metalLabel } from '@/lib/format';

export function ProductCard({ product, priority = false }: { product: ProductSummary; priority?: boolean }) {
  const onSale = product.compareAtPrice !== null && product.compareAtPrice > product.price;

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[9/11] overflow-hidden bg-ivory-200">
        {product.primaryImage ? (
          <Image
            src={product.primaryImage.url}
            alt={product.primaryImage.altText ?? product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-700 ease-silk group-hover:scale-[1.04]"
          />
        ) : null}

        {(product.isNew || onSale) && (
          <span className="absolute left-3 top-3 bg-ivory/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-luxe text-ink">
            {onSale ? 'Offer' : 'New'}
          </span>
        )}
      </div>

      <div className="mt-4 space-y-1">
        <p className="text-[10px] uppercase tracking-luxe text-ink-100">
          {metalLabel(product.metalType, product.purity)}
        </p>
        <h3 className="font-serif text-[19px] leading-snug text-ink transition-colors group-hover:text-gold-600">
          {product.name}
        </h3>
        <p className="flex items-baseline gap-2 text-sm text-ink-300">
          <span>{formatPrice(product.price)}</span>
          {onSale && <span className="text-ink-100 line-through">{formatPrice(product.compareAtPrice!)}</span>}
        </p>
      </div>
    </Link>
  );
}
