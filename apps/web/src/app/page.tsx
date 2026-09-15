import Image from 'next/image';
import Link from 'next/link';

import { ProductGrid } from '@/components/product/ProductGrid';
import { getCategories, getProducts } from '@/lib/api';

export default async function HomePage() {
  const [categories, featured, newArrivals] = await Promise.all([
    getCategories(),
    getProducts({ featured: true, sort: 'popular' }),
    getProducts({ sort: 'newest' }),
  ]);

  // Lead with a gold or diamond piece; fashion items can be popular but shouldn't headline.
  const hero = featured.find((p) => p.metalType === 'GOLD' || p.metalType === 'DIAMOND') ?? featured[0];

  return (
    <main>
      {/* ---- Hero ------------------------------------------------------- */}
      <section className="container-content grid items-center gap-10 py-14 md:grid-cols-2 md:py-24">
        <div className="animate-fade-up">
          <p className="eyebrow">Autumn 2026</p>
          <h1 className="mt-4 text-5xl leading-[1.05] md:text-7xl">
            Worn every day.
            <br />
            <em className="font-normal text-gold-600">Kept forever.</em>
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-200">
            Hallmarked gold, certified diamonds and sterling silver — priced transparently on the day&apos;s
            metal rate, with nothing hidden in the making.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/shop/all" className="btn-primary">
              Shop the collection
            </Link>
            <Link href="/shop/gold" className="btn-outline">
              Today&apos;s gold rate
            </Link>
          </div>
        </div>

        {hero?.primaryImage && (
          <Link href={`/product/${hero.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-ivory-200">
            <Image
              src={hero.primaryImage.url}
              alt={hero.primaryImage.altText ?? hero.name}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-1000 ease-silk group-hover:scale-105"
            />
            <span className="absolute bottom-5 left-5 bg-ivory/95 px-4 py-2.5 text-[11px] uppercase tracking-luxe text-ink">
              {hero.name}
            </span>
          </Link>
        )}
      </section>

      {/* ---- Categories --------------------------------------------------- */}
      <section className="container-content py-16">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="eyebrow">Collections</p>
            <h2 className="mt-2 text-4xl">By metal</h2>
          </div>
          <Link href="/shop/all" className="btn-ghost hidden sm:inline-flex">
            View all
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {categories.map((c) => (
            <Link key={c.id} href={`/shop/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-ivory-200">
              {c.imageUrl && (
                <Image
                  src={c.imageUrl}
                  alt={c.name}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-1000 ease-silk group-hover:scale-105"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent p-6 pt-20 text-ivory">
                <h3 className="font-serif text-3xl text-ivory">{c.name}</h3>
                <p className="mt-1 text-[11px] uppercase tracking-luxe text-ivory/80">
                  {c.productCount} pieces · {c.children.map((ch) => ch.name).join(' · ')}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---- Featured ---------------------------------------------------- */}
      <section className="container-content py-16">
        <div className="mb-10">
          <p className="eyebrow">Curated</p>
          <h2 className="mt-2 text-4xl">Featured pieces</h2>
        </div>
        <ProductGrid products={featured.slice(0, 8)} />
      </section>

      {/* ---- Rate promise ------------------------------------------------- */}
      <section className="bg-ink text-ivory">
        <div className="container-content grid gap-10 py-20 md:grid-cols-3">
          {[
            ['Honest pricing', 'Every gold and silver piece shows its weight, the day’s rate and the making charge — nothing rolled in.'],
            ['Locked at checkout', 'Rates move daily. The price you see when you order is the price you pay, always.'],
            ['Hallmarked & certified', 'BIS hallmarking on every gold piece. IGI certificates with every diamond.'],
          ].map(([title, body]) => (
            <div key={title}>
              <h3 className="font-serif text-2xl text-ivory">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/70">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---- New arrivals ------------------------------------------------ */}
      <section className="container-content py-16">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="eyebrow">Just in</p>
            <h2 className="mt-2 text-4xl">New arrivals</h2>
          </div>
          <Link href="/shop/all?sort=newest" className="btn-ghost hidden sm:inline-flex">
            See everything new
          </Link>
        </div>
        <ProductGrid products={newArrivals.filter((p) => p.isNew).slice(0, 4)} />
      </section>
    </main>
  );
}
