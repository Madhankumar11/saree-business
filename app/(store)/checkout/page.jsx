import Checkout from '@/components/Checkout';
import PageTitle from '@/components/PageTitle';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models';
import { plain, CARD_FIELDS } from '@/lib/data';

export const metadata = { title: 'Checkout', robots: { index: false } };

export default async function Page({ searchParams }) {
  const { buy, qty } = await searchParams;
  let buyNow = null;
  if (typeof buy === 'string') {
    await connectDB();
    const product = plain(await Product.findOne({ slug: buy, availability: { $ne: 'out_of_stock' } }).select(CARD_FIELDS).lean());
    if (product) buyNow = { product, quantity: Math.min(20, Math.max(1, Math.floor(Number(qty)) || 1)) };
  }
  return <PageTitle title="Checkout"><Checkout buyNow={buyNow} /></PageTitle>;
}
