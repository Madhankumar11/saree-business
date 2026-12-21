'use client';
import { useRouter } from 'next/navigation';
import useSave from './useSave';
import { api } from '../api-client';

export default function EnquiryToggle({ id, handled }) {
  const save = useSave();
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={handled} disabled={save.busy}
        onChange={async () => { if (await save.run(() => api(`/api/admin/enquiries/${id}`, { method: 'PATCH', data: { handled: !handled } }))) router.refresh(); }} />
      Handled
      {save.error && <span className="text-red-700">{save.error}</span>}
    </label>
  );
}
