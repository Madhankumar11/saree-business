import Link from 'next/link';
import OrderControls from '@/components/admin/OrderControls';
import { requireAdminPage } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Order, OrderItem } from '@/lib/models';
import { plain } from '@/lib/data';
import { formatPrice, ORDER_STATUS, mediaUrl } from '@/lib/constants';

export default async function Page({ searchParams }) {
  await requireAdminPage();
  const params = await searchParams;
  const status = ORDER_STATUS.includes(params.status) ? params.status : '';
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);
  const filter = status ? { status } : {};
  await connectDB();
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(),
    Order.countDocuments(filter),
  ]);
  const items = await OrderItem.find({ order: { $in: orders.map((o) => o._id) } }).lean();
  const href = (s, p = 1) => `/admin/orders?${new URLSearchParams({ ...(s && { status: s }), page: p })}`;

  return (
    <div className="space-y-4">
      <h1 className="text-4xl text-plum">Orders ({total})</h1>
      <div className="flex flex-wrap gap-2 text-sm">
        {['', ...ORDER_STATUS].map((s) => <Link key={s} href={href(s)} className={`rounded-full border px-3 py-1 capitalize ${s === status ? 'border-plum bg-plum text-ivory' : 'border-line'}`}>{s || 'all'}</Link>)}
      </div>
      {!orders.length && <p className="card text-muted">No orders here yet.</p>}
      {plain(orders).map((o) => (
        <article key={o._id} className="card space-y-3 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <h2 className="text-2xl">{o.orderNo}</h2>
            <p className="text-muted">{new Date(o.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <p className="font-medium">{o.customer.name}</p>
              <p><a href={`tel:${o.customer.phone}`} className="underline">{o.customer.phone}</a> {o.customer.email}</p>
              <p className="text-muted">{[o.address.line1, o.address.line2, o.address.city, o.address.state, o.address.pincode].filter(Boolean).join(', ')}</p>
              {o.notes && <p className="mt-1 italic">“{o.notes}”</p>}
            </div>
            <ul className="space-y-1">
              {items.filter((i) => String(i.order) === o._id).map((i) => (
                <li key={String(i._id)} className="flex items-center gap-2">
                  {i.image && <img src={mediaUrl(i.image, 400)} alt="" loading="lazy" className="aspect-[3/4] w-9 object-cover" />}
                  <span className="flex-1">{i.name} ({i.code}) × {i.quantity}</span>
                  <span>{i.price == null ? 'On request' : formatPrice(i.price * i.quantity)}</span>
                </li>
              ))}
              <li className="border-t border-line pt-1 text-right font-medium">Total {formatPrice(o.total)}{o.hasUnpriced && ' + unpriced items'}</li>
            </ul>
          </div>
          <OrderControls key={`${o._id}-${o.total}`} order={o} />
        </article>
      ))}
      <div className="flex justify-center gap-4 text-sm">
        {page > 1 && <Link href={href(status, page - 1)} className="underline">Newer</Link>}
        {page * 20 < total && <Link href={href(status, page + 1)} className="underline">Older</Link>}
      </div>
    </div>
  );
}
