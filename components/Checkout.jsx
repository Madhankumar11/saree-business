'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Img from './Img';
import { useStore } from './Store';
import { Loading, Totals } from './CartView';
import { api } from './api-client';
import { formatPrice, finalPrice } from '@/lib/constants';

const field = (name, label, props = {}) => (
  <div className={props.wide ? 'sm:col-span-2' : ''}>
    <label className="label" htmlFor={name}>{label}</label>
    <input id={name} name={name} className="input" required={!props.optional} type={props.type || 'text'} autoComplete={props.auto} inputMode={props.mode} pattern={props.pattern} title={props.title} maxLength={props.max || 120} />
  </div>
);

export default function Checkout({ buyNow }) {
  const { cart, error, refresh } = useStore();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const router = useRouter();

  const price = buyNow && finalPrice(buyNow.product);
  const summary = buyNow
    ? { items: [buyNow], total: (price || 0) * buyNow.quantity, hasUnpriced: price == null }
    : cart;
  if (!summary) return <Loading error={error} retry={refresh} />;
  if (!summary.items.length) {
    return <div className="card py-16 text-center"><p className="text-muted">Your cart is empty.</p><Link href="/shop" className="btn btn-primary mt-5">Shop Sarees</Link></div>;
  }

  const submit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setProblem('');
    try {
      const { orderNo } = await api('/api/orders', {
        method: 'POST',
        data: {
          customer: { name: f.name, phone: f.phone, email: f.email },
          address: { line1: f.line1, line2: f.line2, city: f.city, state: f.state, pincode: f.pincode },
          notes: f.notes,
          buyNow: buyNow && { productId: buyNow.product._id, quantity: buyNow.quantity },
        },
      });
      if (!buyNow) await refresh();
      router.push(`/order/${orderNo}`);
    } catch (err) {
      setProblem(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <fieldset className="card grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Customer details</legend>
          <h2 className="text-2xl text-plum sm:col-span-2">Customer Details</h2>
          {field('name', 'Full name', { auto: 'name' })}
          {field('phone', 'Contact number', { type: 'tel', auto: 'tel', pattern: '\\+?[0-9\\s\\-]{10,18}', title: '10 to 15 digit phone number', max: 20 })}
          {field('email', 'Email (optional)', { type: 'email', auto: 'email', optional: true, wide: true })}
        </fieldset>
        <fieldset className="card grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Delivery address</legend>
          <h2 className="text-2xl text-plum sm:col-span-2">Delivery Address</h2>
          {field('line1', 'House / street', { auto: 'address-line1', wide: true })}
          {field('line2', 'Area / landmark (optional)', { auto: 'address-line2', wide: true, optional: true })}
          {field('city', 'City', { auto: 'address-level2' })}
          {field('state', 'State', { auto: 'address-level1' })}
          {field('pincode', 'PIN code', { auto: 'postal-code', mode: 'numeric', pattern: '[0-9]{6}', title: '6 digit PIN code', max: 6 })}
          <div className="sm:col-span-2"><label className="label" htmlFor="notes">Order notes (optional)</label><textarea id="notes" name="notes" className="input" rows="3" maxLength="500" /></div>
        </fieldset>
        <div className="rounded-md border-2 border-dashed border-gold/60 bg-cream p-5">
          <p className="eyebrow">Payment integration placeholder</p>
          <p className="mt-2 text-sm">Online payment is not enabled. No money is taken now. Your order is recorded as unpaid, and we will contact you to confirm it and arrange payment.</p>
        </div>
      </div>
      <aside className="card h-fit space-y-4 lg:sticky lg:top-24">
        <h2 className="text-2xl text-plum">Order Summary</h2>
        <ul className="space-y-3">
          {summary.items.map(({ product: p, quantity }) => (
            <li key={p._id} className="flex gap-3 text-sm">
              <Img image={p.images[0]} alt={p.name} sizes="56px" className="aspect-[3/4] w-14 rounded-sm object-cover" />
              <div className="flex-1"><p>{p.name}</p><p className="text-xs text-muted">{p.code} · Qty {quantity}</p></div>
              <p>{finalPrice(p) == null ? 'On request' : formatPrice(finalPrice(p) * quantity)}</p>
            </li>
          ))}
        </ul>
        <Totals cart={summary} />
        {problem && <p role="alert" className="text-sm text-red-700">{problem}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Placing order…' : 'Place Order (pay later)'}</button>
      </aside>
    </form>
  );
}
