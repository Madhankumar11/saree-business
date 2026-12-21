'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Uploader from './Uploader';
import useSave from './useSave';
import { api } from '../api-client';

const FIELDS = [['brandName', 'Brand name'], ['tagline', 'Tagline'], ['whatsapp', 'WhatsApp business number (with country code, e.g. 919876543210)'],
  ['phone', 'Phone'], ['email', 'Public email'], ['address', 'Address'], ['instagram', 'Instagram link (https://…)'], ['facebook', 'Facebook link (https://…)']];

export default function SettingsForm({ settings }) {
  const [f, setF] = useState(settings);
  const save = useSave();
  const router = useRouter();
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const editTestimonial = (i, k, v) => set('testimonials', f.testimonials.map((t, n) => (n === i ? { ...t, [k]: v } : t)));
  const submit = async (e) => {
    e.preventDefault();
    if (await save.run(() => api('/api/admin/settings', { method: 'PUT', data: f }))) router.refresh();
  };
  return (
    <form onSubmit={submit} className="max-w-4xl space-y-5">
      <div className="card grid gap-4 sm:grid-cols-2">
        {FIELDS.map(([k, label]) => <div key={k}><label className="label" htmlFor={k}>{label}</label><input id={k} className="input" value={f[k] || ''} onChange={(e) => set(k, e.target.value)} /></div>)}
        <div className="sm:col-span-2"><label className="label" htmlFor="about">About us text</label><textarea id="about" rows="5" className="input" value={f.about || ''} onChange={(e) => set('about', e.target.value)} /></div>
      </div>
      <div className="card space-y-5">
        <Uploader images={f.heroImages} onChange={(v) => set('heroImages', v)} label="Homepage banner photos (up to 5, portrait)" />
        <Uploader images={f.galleryImages} onChange={(v) => set('galleryImages', v)} label="Homepage gallery photos (up to 12)" />
      </div>
      <div className="card space-y-3">
        <h2 className="text-2xl">Customer testimonials</h2>
        <p className="text-sm text-muted">Add only real feedback from your customers.</p>
        {f.testimonials.map((t, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[180px_1fr_auto]">
            <input className="input" placeholder="Customer name" aria-label="Customer name" value={t.name} onChange={(e) => editTestimonial(i, 'name', e.target.value)} />
            <input className="input" placeholder="What they said" aria-label="Testimonial" value={t.text} onChange={(e) => editTestimonial(i, 'text', e.target.value)} />
            <button type="button" className="text-sm text-red-700" onClick={() => set('testimonials', f.testimonials.filter((_, n) => n !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className="btn btn-outline !py-2" onClick={() => set('testimonials', [...f.testimonials, { name: '', text: '' }])}>Add testimonial</button>
      </div>
      {save.message}
      <button className="btn btn-primary" disabled={save.busy}>Save settings</button>
    </form>
  );
}
