import type { PriceBreakdown } from '@evahhglam/types';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ImageGallery } from '@/components/product/ImageGallery';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductPurchasePanel } from '@/components/product/ProductPurchasePanel';
import { getProductBySlug, getRelatedProducts } from '@/lib/api';
import { formatGrams, metalLabel } from '@/lib/format';
import { PLACEHOLDER } from '@/lib/placeholder-data';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: 'Not found' };
  return {
    title: product.name,
    description: product.shortDescription ?? product.description.slice(0, 160),
    openGraph: { images: product.images[0] ? [product.images[0].url] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product);

  // Price each variant once on the server; the client panel just looks them up.
  const variantPricing: Record<string, PriceBreakdown> = { default: product.pricing };
  for (const v of product.variants) variantPricing[v.id] = PLACEHOLDER.priceVariant(product.id, v.id);

  const specs: Array<[string, string]> = [
    ['Metal', metalLabel(product.metalType, product.purity)],
    ...(product.weightGrams ? [['Net weight', formatGrams(product.weightGrams)] as [string, string]] : []),
    ['SKU', product.sku],
    ['Category', product.category.name],
  ];

  return (
    <main className="container-content py-10 md:py-14">
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-luxe text-ink-100">
        <Link href="/" className="hover:text-gold-600">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/shop/${product.category.slug}`} className="hover:text-gold-600">
          {product.category.name}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
        <ImageGallery images={product.images} productName={product.name} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">{metalLabel(product.metalType, product.purity)}</p>
          <h1 className="mt-3 text-4xl leading-tight md:text-5xl">{product.name}</h1>
          {product.ratingCount > 0 && (
            <p className="mt-3 text-xs text-ink-200">
              <span className="text-gold-600">{'★'.repeat(Math.round(product.ratingAverage))}</span>
              <span className="text-ink-100">{'★'.repeat(5 - Math.round(product.ratingAverage))}</span>
              <span className="ml-2">
                {product.ratingAverage.toFixed(1)} · {product.ratingCount} reviews
              </span>
            </p>
          )}
          <p className="mt-6 text-[15px] leading-relaxed text-ink-300">{product.description}</p>

          <div className="mt-8">
            <ProductPurchasePanel product={product} variantPricing={variantPricing} />
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-ink/10 pt-6 text-sm">
            {specs.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[10px] uppercase tracking-luxe text-ink-100">{k}</dt>
                <dd className="mt-0.5 text-ink-300">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <p className="eyebrow">You may also like</p>
          <h2 className="mt-2 text-3xl">More like this</h2>
          <div className="mt-10">
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </main>
  );
}
