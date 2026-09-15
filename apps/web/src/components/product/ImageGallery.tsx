'use client';

import type { ProductImage } from '@evahhglam/types';
import Image from 'next/image';
import { type KeyboardEvent, type PointerEvent, useCallback, useRef, useState } from 'react';

import { cn } from '@/lib/format';

/**
 * Product image gallery.
 *
 * - Thumbnail rail + large stage, keyboard navigable.
 * - Zoom-ready: the stage tracks pointer position and exposes it as CSS
 *   `transform-origin`, so enabling zoom is a matter of toggling `zoomed`.
 *   The image is rendered at 2× the stage size when zoomed so it stays sharp.
 *   Swap the placeholder for Cloudinary and pass a `w_2000` URL as `zoomSrc`.
 */
export function ImageGallery({ images, productName }: { images: ProductImage[]; productName: string }) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const stageRef = useRef<HTMLDivElement>(null);

  const current = images[active] ?? images[0];

  const onMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }, []);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') setActive((i) => (i + 1) % images.length);
    if (e.key === 'ArrowLeft') setActive((i) => (i - 1 + images.length) % images.length);
    if (e.key === 'Escape') setZoomed(false);
  };

  if (!current) return <div className="aspect-[9/11] bg-ivory-200" />;

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row" onKeyDown={onKey}>
      {/* Thumbnail rail */}
      {images.length > 1 && (
        <ul className="flex gap-3 overflow-x-auto lg:w-20 lg:flex-col lg:overflow-visible" aria-label="Product images">
          {images.map((im, i) => (
            <li key={im.id} className="flex-none">
              <button
                type="button"
                onClick={() => {
                  setActive(i);
                  setZoomed(false);
                }}
                aria-label={`View image ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  'relative block aspect-[9/11] w-16 overflow-hidden bg-ivory-200 transition-opacity lg:w-20',
                  i === active ? 'opacity-100 ring-1 ring-gold-600' : 'opacity-60 hover:opacity-100',
                )}
              >
                <Image src={im.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Stage */}
      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
        onClick={() => setZoomed((z) => !z)}
        onPointerMove={zoomed ? onMove : undefined}
        onPointerLeave={() => setZoomed(false)}
        className={cn(
          'relative aspect-[9/11] flex-1 overflow-hidden bg-ivory-200',
          zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in',
        )}
      >
        <Image
          key={current.id}
          src={current.url}
          alt={current.altText ?? productName}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          style={{ transformOrigin: origin }}
          className={cn(
            'object-cover transition-transform duration-300 ease-silk',
            zoomed ? 'scale-[2]' : 'scale-100',
          )}
        />
        <span className="pointer-events-none absolute bottom-3 right-3 bg-ivory/90 px-2 py-1 text-[10px] uppercase tracking-luxe text-ink-200">
          {active + 1} / {images.length}
        </span>
      </div>
    </div>
  );
}
