'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Uploader from './Uploader';
import useSave from './useSave';
import { api } from '../api-client';
import { AVAILABILITY, COLORS } from '@/lib/constants';

export default function ProductForm({ product, categories }) {
  const router = useRouter();
  const save = useSave();
  const [f, setF] = useState(() => ({
    name: '', code: '', price: '', discountPrice: '', description: '', fabric: '', colorName: '', length: '', blouse: '', work: '', design: '',
    availability: 'enquire', isNewArrival: true, isBestSeller: false, isFeatured: false, isTrending: false, colors: [], categories: [], images: [],
    ...Object.fromEntries(Object.entries(product || {}).filter(([, v]) => v != null)),
    occasions: (product?.occasions || []).join(', '),
  }));
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const toggle = (k, v) => set(k, f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v]);
  const input = (k, label, props = {}) => (
    <div><label className="label" htmlFor={k}>{label}</label><input id={k} className="input" value={f[k]} onChange={(e) => set(k, e.target.value)} {...props} /></div>
  );
  const area = (k, label) => (
    <div><label className="label" htmlFor={k}>{label}</label><textarea id={k} rows="3" className="input" value={f[k]} onChange={(e) => set(k, e.target.value)} /></div>
  );
  const check = (checked, onChange, label) => <label key={label} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checked} onChange={onChange} />{label}</label>;

  const submit = async (e) => {
    e.preventDefault();
    let id = product?._id;
    const ok = await save.run(async () => {
      const result = await api(id ? `/api/admin/products/${id}` : '/api/admin/products', { method: id ? 'PUT' : 'POST', data: { ...f, price: f.price, discountPrice: f.discountPrice } });
      id ||= result.id;
    });
    if (ok && !product) router.push(`/admin/products/${id}`);
    else if (ok) router.refresh();
  };
  const remove = async () => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    if (await save.run(() => api(`/api/admin/products/${product._id}`, { method: 'DELETE' }), 'Deleted.')) router.push('/admin/products');
  };

  return (
    <form onSubmit={submit} className="max-w-4xl space-y-5">
      <div className="card grid gap-4 sm:grid-cols-2">
        {input('name', 'Product name', { required: true })}
        {input('code', 'Product code', { required: true })}
        {input('price', 'Price (₹) — blank shows “Price on request”', { type: 'number', min: 0, step: '0.01' })}
        {input('discountPrice', 'Discount price (₹)', { type: 'number', min: 0, step: '0.01' })}
        <div>
          <label className="label" htmlFor="availability">Availability</label>
          <select id="availability" className="input" value={f.availability} onChange={(e) => set('availability', e.target.value)}>
            {Object.entries(AVAILABILITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        {input('fabric', 'Fabric')}
        {input('colorName', 'Colour name')}
        {input('design', 'Design type')}
        {input('length', 'Saree length', { placeholder: 'e.g. 5.5 m' })}
        {input('occasions', 'Occasions (comma separated)', { placeholder: 'Wedding, Festive' })}
      </div>
      <div className="card space-y-4">
        {area('description', 'Description')}
        {area('blouse', 'Blouse details')}
        {area('work', 'Work / design details')}
      </div>
      <div className="card space-y-4">
        <fieldset><legend className="label">Colour families (used by the filter)</legend><div className="flex flex-wrap gap-4">{Object.keys(COLORS).map((c) => check(f.colors.includes(c), () => toggle('colors', c), c))}</div></fieldset>
        <fieldset><legend className="label">Categories</legend><div className="grid grid-cols-2 gap-2 md:grid-cols-3">{categories.map((c) => <label key={c._id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.categories.includes(c._id)} onChange={() => toggle('categories', c._id)} />{c.name}</label>)}</div></fieldset>
        <fieldset><legend className="label">Labels and homepage placement</legend><div className="flex flex-wrap gap-4">
          {[['isNewArrival', 'New Arrival'], ['isBestSeller', 'Best Seller'], ['isFeatured', 'Featured'], ['isTrending', 'Trending']].map(([k, l]) => check(f[k], () => set(k, !f[k]), l))}
        </div></fieldset>
      </div>
      <div className="card"><Uploader images={f.images} onChange={(v) => set('images', v)} label="Product photos" /></div>
      {save.message}
      <div className="flex flex-wrap gap-3">
        <button className="btn btn-primary" disabled={save.busy}>{save.busy ? 'Saving…' : 'Save product'}</button>
        {product && <a href={`/product/${product.slug}`} target="_blank" rel="noopener" className="btn btn-outline">View in store</a>}
        {product && <button type="button" onClick={remove} disabled={save.busy} className="btn ml-auto text-red-700">Delete product</button>}
      </div>
    </form>
  );
}
