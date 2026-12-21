'use client';
import { useState } from 'react';
import { api } from '../api-client';
import { mediaUrl } from '@/lib/constants';

// Manages an ordered list of images. The first one is the cover.
export default function Uploader({ images, onChange, multiple = true, label = 'Images' }) {
  const [state, setState] = useState({ busy: false, error: '' });
  const upload = async (e) => {
    const input = e.currentTarget;
    const form = new FormData();
    [...input.files].forEach((f) => form.append('files', f));
    setState({ busy: true, error: '' });
    try {
      const { images: added } = await api('/api/admin/upload', { method: 'POST', form });
      const all = multiple ? [...images, ...added] : added.slice(0, 1);
      onChange([...new Map(all.map((i) => [i.key, i])).values()]);
      setState({ busy: false, error: '' });
    } catch (err) { setState({ busy: false, error: err.message }); }
    input.value = '';
  };
  const makeFirst = (key) => onChange([...images].sort((a, b) => (b.key === key) - (a.key === key)));
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-3">
        {images.map((m, i) => (
          <figure key={m.key} className="w-24 text-xs">
            <img src={mediaUrl(m, 400)} alt={`Image ${i + 1}`} className="aspect-[3/4] w-full rounded-sm object-cover" />
            <figcaption className="mt-1 flex justify-between">
              {i === 0 ? <span className="text-gold">Cover</span> : <button type="button" onClick={() => makeFirst(m.key)} className="underline">Cover</button>}
              <button type="button" onClick={() => onChange(images.filter((x) => x.key !== m.key))} className="text-red-700 underline">Remove</button>
            </figcaption>
          </figure>
        ))}
      </div>
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} onChange={upload} disabled={state.busy} className="mt-2 block max-w-full text-sm" aria-label={`Upload ${label}`} />
      {state.busy && <p className="text-sm text-muted">Uploading…</p>}
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
    </div>
  );
}
