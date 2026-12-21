'use client';
import { useState, useTransition } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AVAILABILITY } from '@/lib/constants';

const SORTS = [['', 'Newest arrivals'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low'], ['best', 'Best sellers']];

export default function Filters({ params, facets, categories, total, lockCategory, children }) {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  const apply = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) v ? next.set(k, v) : next.delete(k);
    next.delete('page');
    start(() => router.push(`${path}${next.size ? `?${next}` : ''}`, { scroll: false }));
  };
  const select = (name, label, options) => (
    <div>
      <label className="label" htmlFor={`f-${name}`}>{label}</label>
      <select id={`f-${name}`} className="input" value={params[name] || ''} onChange={(e) => apply({ [name]: e.target.value })} disabled={!options.length}>
        <option value="">{options.length ? 'All' : 'Not specified yet'}</option>
        {options.map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}
      </select>
    </div>
  );
  const same = (list) => list.map((v) => [v, v]);
  const active = Object.keys(params).filter((k) => !['sort', 'page'].includes(k));

  return (
    <div className="wrap grid gap-6 py-8 lg:grid-cols-[250px_1fr]">
      <aside>
        <button className="btn btn-outline w-full lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Hide filters' : `Filters${active.length ? ` (${active.length})` : ''}`}
        </button>
        <div className={`card mt-3 space-y-4 lg:sticky lg:top-24 lg:mt-0 lg:block ${open ? '' : 'hidden'}`}>
          <form key={params.q || ''} onSubmit={(e) => { e.preventDefault(); apply({ q: new FormData(e.currentTarget).get('q').trim() }); }}>
            <label className="label" htmlFor="f-q">Search</label>
            <div className="flex gap-1">
              <input id="f-q" name="q" defaultValue={params.q || ''} className="input" placeholder="Name, code, colour" />
              <button className="btn btn-primary !px-3">Go</button>
            </div>
          </form>
          {!lockCategory && select('category', 'Saree category', categories.map((c) => [c.slug, `${c.name} (${c.count})`]))}
          <form key={`${params.min}-${params.max}`} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); apply({ min: f.get('min'), max: f.get('max') }); }}>
            <span className="label">Price range (₹)</span>
            <div className="flex gap-1">
              <input name="min" type="number" min="0" defaultValue={params.min || ''} className="input" placeholder="Min" aria-label="Minimum price" />
              <input name="max" type="number" min="0" defaultValue={params.max || ''} className="input" placeholder="Max" aria-label="Maximum price" />
              <button className="btn btn-primary !px-3">Go</button>
            </div>
          </form>
          {select('color', 'Colour', same(facets.colors))}
          {select('fabric', 'Fabric', same(facets.fabrics))}
          {select('occasion', 'Occasion', same(facets.occasions))}
          {select('design', 'Design type', same(facets.designs))}
          {select('availability', 'Availability', facets.availability.map((a) => [a, AVAILABILITY[a]]))}
          {active.length > 0 && <button className="text-sm text-maroon underline" onClick={() => start(() => router.push(path))}>Clear all filters</button>}
        </div>
      </aside>
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">{pending ? 'Updating…' : `${total} ${total === 1 ? 'saree' : 'sarees'}`}</p>
          <select className="input !w-auto" value={params.sort || ''} onChange={(e) => apply({ sort: e.target.value })} aria-label="Sort by">
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className={pending ? 'opacity-50 transition' : 'transition'}>{children}</div>
      </div>
    </div>
  );
}
