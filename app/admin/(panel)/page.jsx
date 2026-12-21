import Link from 'next/link';
import { requireAdminPage } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Product, Category, Order, OrderItem, Enquiry } from '@/lib/models';
import { formatPrice } from '@/lib/constants';

export default async function Dashboard() {
  await requireAdminPage();
  await connectDB();
  const [products, categories, orders, pending, completed, sales, recent, top, unpriced, enquiries] = await Promise.all([
    Product.countDocuments(), Category.countDocuments(), Order.countDocuments(),
    Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'shipped'] } }), Order.countDocuments({ status: 'completed' }),
    Order.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.find().sort({ createdAt: -1 }).limit(8).lean(),
    OrderItem.aggregate([
      { $lookup: { from: Order.collection.name, localField: 'order', foreignField: '_id', as: 'o' } },
      { $match: { 'o.status': { $ne: 'cancelled' } } },
      { $group: { _id: '$code', name: { $first: '$name' }, units: { $sum: '$quantity' } } },
      { $sort: { units: -1 } }, { $limit: 5 },
    ]),
    Product.countDocuments({ price: null }), Enquiry.countDocuments({ handled: false }),
  ]);
  const stats = [['Total products', products], ['Total categories', categories], ['Total orders', orders], ['Total sales (completed)', formatPrice(sales[0]?.total || 0)],
    ['Open orders', pending], ['Completed orders', completed], ['Open enquiries', enquiries], ['Products without price', unpriced]];

  return (
    <div className="space-y-6">
      <h1 className="text-4xl text-plum">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([label, value]) => <div key={label} className="card"><p className="text-xs text-muted">{label}</p><p className="mt-1 font-serif text-3xl text-plum">{value}</p></div>)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 text-2xl">Recent orders</h2>
          {recent.length === 0 && <p className="text-sm text-muted">No orders yet.</p>}
          <ul className="divide-y divide-line text-sm">
            {recent.map((o) => (
              <li key={String(o._id)}><Link href="/admin/orders" className="flex justify-between gap-2 py-2">
                <span>{o.orderNo} · {o.customer.name}</span><span className="text-muted">{o.status} · {formatPrice(o.total)}</span>
              </Link></li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2 className="mb-3 text-2xl">Best-selling products</h2>
          {top.length === 0 && <p className="text-sm text-muted">Appears once orders come in.</p>}
          <ul className="divide-y divide-line text-sm">{top.map((t) => <li key={t._id} className="flex justify-between py-2"><span>{t.name} ({t._id})</span><span>{t.units} sold</span></li>)}</ul>
        </section>
      </div>
    </div>
  );
}
