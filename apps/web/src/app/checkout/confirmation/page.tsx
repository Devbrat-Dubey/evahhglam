import Link from 'next/link';

export const metadata = { title: 'Order placed' };

export default function ConfirmationPage() {
  return (
    <main className="container-content py-24 text-center">
      <p className="eyebrow">Thank you</p>
      <h1 className="mt-3 text-5xl md:text-6xl">Your order is in.</h1>
      <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-ink-200">
        This is a stubbed confirmation — once payments are wired, you&apos;ll see your order number,
        a receipt, and delivery tracking here.
      </p>
      <Link href="/shop/all" className="btn-outline mt-10">
        Continue browsing
      </Link>
    </main>
  );
}
