'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useSave from './useSave';
import { api } from '../api-client';
import { AVAILABILITY, formatPrice, mediaUrl } from '@/lib/constants';

const ACTIONS = [
  ['price', 'Set price (₹)', 'number'], ['discountPrice', 'Set discount price (₹)', 'number'], ['fabric', 'Set fabric', 'text'], ['length', 'Set saree length', 'text'],
  ['blouse', 'Set blouse details', 'text'], ['occasions', 'Set occasions', 'text'], ['availability', 'Set availability', 'availability'], ['category', 'Add to category', 'category'],
  ['isBestSeller', 'Best Seller', 'flag'], ['isNewArrival', 'New Arrival', 'flag'], ['isFeatured', 'Featured', 'flag'], ['isTrending', 'Trending', 'flag'],
];

export default function ProductTable({ products, categories }) {
  const [selected, setSelected] = useState([]);
  const [action, setAction] = useState('price');
  const [value, setValue] = useState('');
  const save = useSave();
  const router = useRouter();
  const type = ACTIONS.find((a) => a[0] === action)[2];
  const all = products.length > 0 && selected.length === products.length;

  const apply = async () => {
    const v = type === 'flag' ? value !== 'no' : type === 'availability' ? value || 'in_stock' : value;
    const data = action === 'category' ? { ids: selected, addCategory: value || categories[0]?._id } : { ids: selected, changes: { [action]: v } };
    if (await save.run(() => api('/api/admin/products/bulk', { method: 'POST', data }), `Updated ${selected.length} products.`)) {
      setSelected([]);
      router.refresh();
    }
  };
  const select = (options) => <select className="input !w-auto" value={value} onChange={(e) => setValue(e.target.value)} aria-label="Value">{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;

  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-2 !p-3">
        <span className="text-sm">{selected.length} selected</span>
        <select className="input !w-auto" value={action} onChange={(e) => { setAction(e.target.value); setValue(''); }} aria-label="Bulk action">
          {ACTIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        {type === 'flag' && select([['yes', 'Mark'], ['no', 'Unmark']])}
        {type === 'availability' && select([['in_stock', AVAILABILITY.in_stock], ...Object.entries(AVAILABILITY).filter(([k]) => k !== 'in_stock')])}
        {type === 'category' && select(categories.map((c) => [c._id, c.name]))}
        {(type === 'text' || type === 'number') && <input className="input !w-48" type={type} min="0" value={value} onChange={(e) => setValue(e.target.value)} aria-label="Value" />}
        <button className="btn btn-primary !py-2" onClick={apply} disabled={!selected.length || save.busy}>Apply</button>
        {save.message}
      </div>
      <div className="card overflow-x-auto !p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase text-muted">
            <tr><th className="p-3"><input type="checkbox" checked={all} onChange={() => setSelected(all ? [] : products.map((p) => p._id))} aria-label="Select all on this page" /></th><th>Photo</th><th>Product</th><th>Price</th><th>Availability</th><th>Labels</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p._id}>
                <td className="p-3"><input type="checkbox" checked={selected.includes(p._id)} onChange={() => setSelected((s) => (s.includes(p._id) ? s.filter((x) => x !== p._id) : [...s, p._id]))} aria-label={`Select ${p.name}`} /></td>
                <td>{p.images[0] && <img src={mediaUrl(p.images[0], 400)} alt="" loading="lazy" className="my-1 aspect-[3/4] w-12 rounded-sm object-cover" />}</td>
                <td><Link href={`/admin/products/${p._id}`} className="hover:underline">{p.name}</Link><p className="text-xs text-muted">{p.code}</p></td>
                <td>{formatPrice(p.discountPrice ?? p.price)}</td>
                <td>{AVAILABILITY[p.availability]}</td>
                <td className="text-xs text-gold">{[p.isNewArrival && 'New', p.isBestSeller && 'Best'].filter(Boolean).join(', ')}</td>
                <td className="pr-3 text-right"><Link href={`/admin/products/${p._id}`} className="underline">Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!products.length && <p className="p-6 text-center text-muted">No products found.</p>}
      </div>
    </div>
  );
}
