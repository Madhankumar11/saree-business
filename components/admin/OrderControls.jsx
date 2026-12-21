'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import useSave from './useSave';
import { api } from '../api-client';
import { ORDER_STATUS } from '@/lib/constants';

export default function OrderControls({ order }) {
  const save = useSave();
  const router = useRouter();
  const [total, setTotal] = useState(order.total);
  const patch = async (data) => {
    if (await save.run(() => api(`/api/admin/orders/${order._id}`, { method: 'PATCH', data }))) router.refresh();
  };
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="text-xs text-muted">Status
        <select className="input mt-1" value={order.status} disabled={save.busy} onChange={(e) => patch({ status: e.target.value })}>{ORDER_STATUS.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <label className="text-xs text-muted">Payment
        <select className="input mt-1" value={order.paymentStatus} disabled={save.busy} onChange={(e) => patch({ paymentStatus: e.target.value })}><option>unpaid</option><option>paid</option></select>
      </label>
      <label className="text-xs text-muted">Agreed total (₹)
        <input className="input mt-1 !w-32" type="number" min="0" value={total} onChange={(e) => setTotal(e.target.value)} />
      </label>
      <button className="btn btn-outline !py-2" disabled={save.busy} onClick={() => patch({ total })}>Save total</button>
      {save.message}
    </div>
  );
}
