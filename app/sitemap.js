import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models';
import { getCategories } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100';
  await connectDB();
  const [products, categories] = await Promise.all([Product.find().select('slug updatedAt').lean(), getCategories()]);
  return [
    ...['', '/shop', '/categories', '/new-arrivals', '/about', '/contact'].map((p) => ({ url: base + p })),
    ...categories.map((c) => ({ url: `${base}/category/${c.slug}` })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
