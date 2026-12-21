'use client';
import { useState } from 'react';
import { api } from '../api-client';
import { mediaUrl } from '@/lib/constants';

// Hosts such as Vercel reject request bodies over 4.5 MB, so large photos are scaled down first.
async function shrink(file) {
  if (file.size <= 4 * 1024 * 1024) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
  return new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' });
}

// Manages an ordered list of images. The first one is the cover.
export default function Uploader({ images, onChange, multiple = true, label = 'Images' }) {
  const [state, setState] = useState({ busy: false, error: '' });
  const upload = async (e) => {
    const input = e.currentTarget;
    const files = [...input.files];
    const added = [];
    setState({ busy: true, error: '' });
    try {
      // One photo per request keeps each upload under the host's size limit.
      for (const file of files) {
        const form = new FormData();
        form.append('files', await shrink(file));
        added.push(...(await api('/api/admin/upload', { method: 'POST', form })).images);
      }
      const all = multiple ? [...images, ...added] : added.slice(0, 1);
      onChange([...new Map(all.map((i) => [i.key, i])).values()]);
      setState({ busy: false, error: '' });
    } catch (err) {
      if (added.length) onChange([...new Map([...images, ...added].map((i) => [i.key, i])).values()]);
      setState({ busy: false, error: err.message }); }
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
