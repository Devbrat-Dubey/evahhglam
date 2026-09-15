import Link from 'next/link';

const COLUMNS = [
  {
    heading: 'Shop',
    links: [
      { href: '/shop/gold', label: 'Gold' },
      { href: '/shop/diamond', label: 'Diamond & Gemstone' },
      { href: '/shop/silver', label: 'Silver & Fashion' },
      { href: '/shop/all', label: 'All Jewelry' },
    ],
  },
  {
    heading: 'Care',
    links: [
      { href: '#', label: 'Shipping & Returns' },
      { href: '#', label: 'Hallmarking & Certificates' },
      { href: '#', label: 'Ring Size Guide' },
      { href: '#', label: 'Jewelry Care' },
    ],
  },
  {
    heading: 'Evahhglam',
    links: [
      { href: '#', label: 'Our Story' },
      { href: '#', label: 'Contact' },
      { href: '#', label: 'Privacy' },
      { href: '#', label: 'Terms' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-ivory-200">
      <div className="container-content grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="font-serif text-2xl tracking-wordmark">EVAHHGLAM</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-200">
            Gold, diamond and silver jewelry — hallmarked, certified, and priced honestly on the day&apos;s rate.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.heading}>
            <p className="eyebrow">{col.heading}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-ink-300 transition-colors hover:text-gold-600">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="hairline">
        <div className="container-content flex flex-col gap-2 py-6 text-[11px] uppercase tracking-luxe text-ink-100 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Evahhglam</span>
          <span>BIS Hallmarked · IGI Certified · Prices in INR</span>
        </div>
      </div>
    </footer>
  );
}
