'use client';
import Link from 'next/link';
import Img from './Img';
import Price from './Price';
import { useStore } from './Store';
import { formatPrice, finalPrice } from '@/lib/constants';

export function Loading({ error, retry }) {
  return error
    ? <div className="card text-center"><p className="text-maroon">{error}</p><button className="btn btn-outline mt-4" onClick={retry}>Try again</button></div>
    : <p className="animate-pulse py-16 text-center text-muted">Loading…</p>;
}

export function Totals({ cart }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(cart.total)}</dd></div>
      <div className="flex justify-between text-muted"><dt>Delivery</dt><dd>Confirmed with you</dd></div>
      <div className="flex justify-between border-t border-line pt-3 text-lg font-medium"><dt>Total</dt><dd>{formatPrice(cart.total)}</dd></div>
      {cart.hasUnpriced && <p className="rounded-sm bg-blush p-3 text-xs">Some sarees are “price on request” and are not included in this total. We will confirm their price before you pay.</p>}
    </dl>
  );
}

export default function CartView() {
  const { cart, error, refresh, updateCart } = useStore();
  if (!cart) return <Loading error={error} retry={refresh} />;
  if (!cart.items.length) {
    return <div className="card py-16 text-center"><p className="text-muted">Your cart is empty.</p><Link href="/shop" className="btn btn-primary mt-5">Shop Sarees</Link></div>;
  }
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <ul className="space-y-3">
        {cart.items.map(({ product: p, quantity }) => (
          <li key={p._id} className="card flex gap-4 !p-3">
            <Link href={`/product/${p.slug}`} className="w-24 shrink-0"><Img image={p.images[0]} alt={p.name} sizes="96px" className="aspect-[3/4] w-full rounded-sm object-cover" /></Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h2 className="text-xl"><Link href={`/product/${p.slug}`}>{p.name}</Link></h2>
              <p className="text-xs text-muted">{p.code}</p>
              <Price product={p} className="text-sm" />
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center rounded-sm border border-line">
                  <button className="px-3 py-1" onClick={() => updateCart(p._id, { quantity: quantity - 1 })} disabled={quantity <= 1} aria-label="Decrease quantity">−</button>
                  <span className="w-8 text-center text-sm">{quantity}</span>
                  <button className="px-3 py-1" onClick={() => updateCart(p._id, { quantity: quantity + 1 })} disabled={quantity >= 20} aria-label="Increase quantity">+</button>
                </div>
                {finalPrice(p) != null && <span className="text-sm font-medium">{formatPrice(finalPrice(p) * quantity)}</span>}
                <button className="text-xs text-maroon underline" onClick={() => updateCart(p._id, { quantity: 0 }, 'Removed from your cart')}>Remove</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="card h-fit space-y-4 lg:sticky lg:top-24">
        <h2 className="text-2xl text-plum">Order Summary</h2>
        <Totals cart={cart} />
        <Link href="/checkout" className="btn btn-primary w-full">Proceed to Checkout</Link>
        <Link href="/shop" className="block text-center text-sm text-muted underline">Continue shopping</Link>
      </aside>
    </div>
  );
}
