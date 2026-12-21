import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import PageTitle from '@/components/PageTitle';
import { connectDB } from '@/lib/db';
import { Order, OrderItem } from '@/lib/models';
import { formatPrice } from '@/lib/constants';

export const metadata = { title: 'Order received', robots: { index: false } };

export default async function Page({ params }) {
  const { orderNo } = await params;
  await connectDB();
  // Only the browser that placed the order may see it.
  const visitorId = (await cookies()).get('vid')?.value;
  const order = visitorId && (await Order.findOne({ orderNo, visitorId }).lean());
  if (!order) notFound();
  const items = await OrderItem.find({ order: order._id }).lean();
  return (
    <PageTitle title="Order Received">
      <div className="card mx-auto max-w-xl space-y-4 text-center">
        <p>Thank you, {order.customer.name}. Your order <strong>{order.orderNo}</strong> is recorded.</p>
        <p className="rounded-sm bg-blush p-3 text-sm">Payment has <strong>not</strong> been taken. We will contact you on {order.customer.phone} to confirm the order and arrange payment.</p>
        <ul className="divide-y divide-line text-left text-sm">
          {items.map((i) => <li key={String(i._id)} className="flex justify-between gap-3 py-2"><span>{i.name} × {i.quantity}</span><span>{i.price == null ? 'On request' : formatPrice(i.price * i.quantity)}</span></li>)}
        </ul>
        <p className="font-medium">Total{order.hasUnpriced ? ' (priced items only)' : ''}: {formatPrice(order.total)}</p>
        <Link href="/shop" className="btn btn-primary">Continue Shopping</Link>
      </div>
    </PageTitle>
  );
}
