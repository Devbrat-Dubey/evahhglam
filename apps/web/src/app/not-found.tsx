import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="container-content py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-5xl">We couldn&apos;t find that.</h1>
      <Link href="/" className="btn-outline mt-10">
        Back home
      </Link>
    </main>
  );
}
