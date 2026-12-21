'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Uploader from './Uploader';
import useSave from './useSave';
import { api } from '../api-client';

function CategoryForm({ category, onDone }) {
  const [f, setF] = useState({ name: category?.name || '', description: category?.description || '', order: category?.order || 0, banner: category?.banner?.key ? [category.banner] : [] });
  const save = useSave();
  const router = useRouter();
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const url = category ? `/api/admin/categories/${category._id}` : '/api/admin/categories';

  const submit = async (e) => {
    e.preventDefault();
    const ok = await save.run(() => api(url, { method: category ? 'PUT' : 'POST', data: { ...f, banner: f.banner[0] } }));
    if (ok) {
      if (!category) setF({ name: '', description: '', order: 0, banner: [] });
      router.refresh();
      onDone?.();
    }
  };
  const remove = async () => {
    if (!window.confirm(`Delete category "${category.name}"? Its sarees are kept.`)) return;
    if (await save.run(() => api(url, { method: 'DELETE' }))) router.refresh();
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <input className="input" placeholder="Category name" aria-label="Category name" required value={f.name} onChange={(e) => set('name', e.target.value)} />
      <textarea className="input" rows="2" placeholder="Description" aria-label="Description" value={f.description} onChange={(e) => set('description', e.target.value)} />
      <div><label className="label">Display order</label><input className="input !w-24" type="number" value={f.order} onChange={(e) => set('order', e.target.value)} aria-label="Display order" /></div>
      <Uploader images={f.banner} onChange={(v) => set('banner', v)} multiple={false} label="Banner image" />
      <div className="flex gap-2">
        <button className="btn btn-primary !py-2" disabled={save.busy}>{category ? 'Save' : 'Add category'}</button>
        {category && <button type="button" className="btn text-red-700 !py-2" onClick={remove} disabled={save.busy}>Delete</button>}
      </div>
      {save.message}
    </form>
  );
}

export default function Categories({ categories }) {
  const [editing, setEditing] = useState(null);
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <ul className="space-y-2">
        {categories.map((c) => (
          <li key={c._id} className="card !p-3">
            <div className="flex items-center justify-between gap-3">
              <div><p className="font-medium">{c.name}</p><p className="text-xs text-muted">{c.count} products{c.count === 0 && ' · hidden from store'}</p></div>
              <button className="text-sm underline" onClick={() => setEditing(editing === c._id ? null : c._id)}>{editing === c._id ? 'Close' : 'Edit'}</button>
            </div>
            {editing === c._id && <div className="mt-3 border-t border-line pt-3"><CategoryForm category={c} onDone={() => setEditing(null)} /></div>}
          </li>
        ))}
      </ul>
      <div className="card order-first h-fit xl:order-last"><h2 className="mb-3 text-2xl">New category</h2><CategoryForm /></div>
    </div>
  );
}
