'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useCart } from '@/lib/cart-store';
import { cn } from '@/lib/format';

const NAV = [
  { href: '/shop/gold', label: 'Gold' },
  { href: '/shop/diamond', label: 'Diamond' },
  { href: '/shop/silver', label: 'Silver' },
  { href: '/shop/all', label: 'All Jewelry' },
];

export function Header() {
  const pathname = usePathname();
  const { summary, hydrated } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-ivory/90 backdrop-blur-md">
      <div className="container-content flex h-16 items-center justify-between gap-6 md:h-20">
        {/* Left nav (desktop) */}
        <nav className="hidden flex-1 items-center gap-8 md:flex" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'text-[12px] uppercase tracking-luxe transition-colors hover:text-gold-600',
                pathname.startsWith(item.href) ? 'text-gold-600' : 'text-ink-200',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Wordmark */}
        <Link href="/" className="flex-none font-serif text-2xl tracking-wordmark text-ink md:text-[26px]">
          EVAHHGLAM
        </Link>

        {/* Right actions */}
        <div className="flex flex-1 items-center justify-end gap-6">
          <Link
            href="/cart"
            className="group flex items-center gap-2 text-[12px] uppercase tracking-luxe text-ink-200 transition-colors hover:text-gold-600"
          >
            <span className="hidden sm:inline">Bag</span>
            <span className="relative flex h-8 w-8 items-center justify-center">
              <BagIcon />
              {hydrated && summary.itemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-600 px-1 text-[10px] font-medium text-ivory">
                  {summary.itemCount}
                </span>
              )}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="container-content flex gap-6 overflow-x-auto border-t border-ink/5 py-2.5 md:hidden" aria-label="Primary mobile">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'whitespace-nowrap text-[11px] uppercase tracking-luxe',
              pathname.startsWith(item.href) ? 'text-gold-600' : 'text-ink-200',
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

function BagIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
      <path d="M6 8h12l1 13H5L6 8Z" strokeLinejoin="round" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
    </svg>
  );
}
