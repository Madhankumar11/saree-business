'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from './Icon';
import Img from './Img';
import Price from './Price';
import Swatches from './Swatches';
import { useStore } from './Store';
import { AVAILABILITY } from '@/lib/constants';

export default function ProductCard({ product, category, priority }) {
  const { toggleWishlist, wished, updateCart } = useStore();
  const [quick, setQuick] = useState(false);
  const dialog = useRef(null);
  useEffect(() => { if (quick) dialog.current?.showModal(); }, [quick]);
  const href = `/product/${product.slug}`;
  const liked = wished(product._id);
  const soldOut = product.availability === 'out_of_stock';

  return (
    <article className="group flex flex-col rounded-md bg-white p-1.5 shadow-sm ring-1 ring-line/60 transition duration-500 hover:-translate-y-1 hover:shadow-xl sm:p-2">
      <div className="relative overflow-hidden rounded-sm bg-sand">
        <Link href={href} aria-label={product.name}>
          <Img image={product.images[0]} alt={product.name} priority={priority} className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" />
        </Link>
        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1 text-[10px] uppercase tracking-wider">
          {product.isNewArrival && <span className="bg-ivory px-2 py-1 text-plum">New Arrival</span>}
          {product.isBestSeller && <span className="bg-gold-soft px-2 py-1 text-plum-deep">Best Seller</span>}
          {soldOut && <span className="bg-ink px-2 py-1 text-ivory">Sold out</span>}
        </div>
        <button onClick={() => toggleWishlist(product._id)} aria-pressed={liked} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-white/90 text-maroon transition hover:scale-110">
          <Icon name="heart" filled={liked} className="size-4" />
        </button>
        <button onClick={() => setQuick(true)} className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-2 rounded-sm bg-plum/90 py-2 text-xs text-ivory transition lg:opacity-0 lg:focus-visible:opacity-100 lg:group-hover:opacity-100">
          <Icon name="eye" className="size-4" /> Quick View
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-1 pb-1 pt-3">
        <p className="text-[11px] uppercase tracking-wider text-muted">{[category, product.code].filter(Boolean).join(' · ')}</p>
        <h3 className="text-lg leading-snug sm:text-xl"><Link href={href} className="hover:text-maroon">{product.name}</Link></h3>
        <Price product={product} className="text-sm" />
        <div className="flex items-center gap-2 text-xs text-muted"><Swatches colors={product.colors} />{product.colorName}</div>
        <Link href={href} className="btn btn-outline mt-auto !py-2 text-xs">View Details</Link>
      </div>

      {quick && (
        <dialog ref={dialog} onClose={() => setQuick(false)} onClick={(e) => e.target === dialog.current && dialog.current.close()}
          aria-label={product.name} className="m-auto max-h-[90vh] w-[min(760px,94vw)] rounded-md bg-ivory p-0 text-ink backdrop:bg-black/60">
          <div className="rise grid sm:grid-cols-2">
            <Img image={product.images[0]} alt={product.name} sizes="(max-width: 640px) 94vw, 380px" className="max-h-[45vh] w-full bg-sand object-contain sm:max-h-[80vh]" />
            <div className="relative flex flex-col gap-3 p-6">
              <button onClick={() => dialog.current.close()} className="absolute right-3 top-3 p-1" aria-label="Close"><Icon name="close" /></button>
              <p className="eyebrow">{category}</p>
              <h3 className="pr-6 text-3xl text-plum">{product.name}</h3>
              <p className="text-xs text-muted">Code {product.code}</p>
              <Price product={product} />
              <p className="flex items-center gap-2 text-sm"><Swatches colors={product.colors} />{product.colorName}</p>
              <p className="text-sm text-muted">{AVAILABILITY[product.availability]}</p>
              <button className="btn btn-primary mt-auto" disabled={soldOut} onClick={() => { updateCart(product._id, { add: 1 }, 'Added to your cart'); dialog.current.close(); }}>{soldOut ? 'Sold out' : 'Add to Cart'}</button>
              <Link href={href} className="btn btn-outline">View Details</Link>
            </div>
          </div>
        </dialog>
      )}
    </article>
  );
}
