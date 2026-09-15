'use client';

import { MAX_CART_ITEM_QUANTITY } from '@evahhglam/constants';
import Image from 'next/image';
import Link from 'next/link';

import { OrderSummary } from '@/components/cart/OrderSummary';
import { useCart } from '@/lib/cart-store';
import { formatPrice, formatPriceExact, metalLabel } from '@/lib/format';

export default function CartPage() {
  const { items, summary, hydrated, setQuantity, remove } = useCart();

  if (!hydrated) {
    return (
      <main className="container-content py-14">
        <h1 className="text-5xl">Your bag</h1>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="container-content py-24 text-center">
        <p className="eyebrow">Your bag</p>
        <h1 className="mt-3 text-5xl">Nothing here yet.</h1>
        <p className="mt-4 text-ink-200">Pieces you add will wait for you here.</p>
        <Link href="/shop/all" className="btn-primary mt-10">
          Start browsing
        </Link>
      </main>
    );
  }

  return (
    <main className="container-content py-10 md:py-14">
      <p className="eyebrow">Your bag</p>
      <h1 className="mt-2 text-5xl">
        {summary.itemCount} {summary.itemCount === 1 ? 'piece' : 'pieces'}
      </h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
        <ul className="divide-y divide-ink/10">
          {items.map((item) => (
            <li key={item.id} className="flex gap-5 py-6 sm:gap-8">
              <Link href={`/product/${item.product.slug}`} className="relative aspect-[9/11] w-24 flex-none overflow-hidden bg-ivory-200 sm:w-32">
                {item.product.primaryImage && (
                  <Image src={item.product.primaryImage.url} alt={item.product.name} fill sizes="128px" className="object-cover" />
                )}
              </Link>

              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-luxe text-ink-100">
                      {metalLabel(item.product.metalType, item.product.purity)}
                    </p>
                    <Link href={`/product/${item.product.slug}`} className="font-serif text-xl leading-snug hover:text-gold-600">
                      {item.product.name}
                    </Link>
                    {item.variant && item.variant.label !== 'Standard' && (
                      <p className="mt-0.5 text-sm text-ink-200">{item.variant.label}</p>
                    )}
                  </div>
                  <p className="text-right text-sm tabular-nums text-ink">
                    {formatPriceExact(item.unitPrice * item.quantity)}
                    {item.quantity > 1 && <span className="block text-xs text-ink-100">{formatPrice(item.unitPrice)} each</span>}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between">
                  <div className="flex h-9 items-center border border-ink/25">
                    <button type="button" aria-label="Decrease" onClick={() => setQuantity(item.id, item.quantity - 1)} className="h-full px-3 text-ink-300 hover:text-ink">
                      −
                    </button>
                    <span className="w-7 text-center text-sm tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase"
                      onClick={() => setQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= MAX_CART_ITEM_QUANTITY || (item.variant !== null && item.quantity >= item.variant.stockQuantity)}
                      className="h-full px-3 text-ink-300 hover:text-ink disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                  <button type="button" onClick={() => remove(item.id)} className="text-[11px] uppercase tracking-luxe text-ink-100 underline-offset-4 hover:text-ink hover:underline">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <OrderSummary summary={summary}>
            <Link href="/checkout" className="btn-primary w-full">
              Checkout
            </Link>
            <p className="mt-3 text-center text-xs text-ink-100">Prices are locked when you place the order.</p>
          </OrderSummary>
        </div>
      </div>
    </main>
  );
}
