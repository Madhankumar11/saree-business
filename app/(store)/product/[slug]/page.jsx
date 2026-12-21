import Link from 'next/link';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import Gallery from '@/components/Gallery';
import Price from '@/components/Price';
import Swatches from '@/components/Swatches';
import ProductActions from '@/components/ProductActions';
import ProductGrid from '@/components/ProductGrid';
import Section from '@/components/Section';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models';
import { plain, listBy, getCategories, getSettings } from '@/lib/data';
import { AVAILABILITY, finalPrice, mediaUrl } from '@/lib/constants';

const getProduct = cache(async (slug) => {
  await connectDB();
  return plain(await Product.findOne({ slug }).lean());
});

export async function generateMetadata({ params }) {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const description = p.description.slice(0, 160);
  return {
    title: `${p.name} (${p.code})`, description, alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description, images: p.images[0] ? [mediaUrl(p.images[0], 1200)] : [] },
  };
}

export default async function ProductPage({ params }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [categories, settings, related] = await Promise.all([
    getCategories(), getSettings(), listBy({ categories: { $in: p.categories }, _id: { $ne: p._id } }, 4),
  ]);
  const category = categories.find((c) => c._id === p.categories[0]);
  const details = [['Product code', p.code], ['Fabric', p.fabric], ['Colour', p.colorName || p.colors.join(', ')], ['Saree length', p.length],
    ['Blouse details', p.blouse], ['Work / Design', p.work], ['Occasion', p.occasions.join(', ')], ['Availability', AVAILABILITY[p.availability]]];
  const price = finalPrice(p);
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.code, description: p.description, color: p.colorName,
    brand: { '@type': 'Brand', name: settings.brandName },
    image: p.images.map((i) => new URL(mediaUrl(i, 1200), process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100').href),
    ...(price != null && { offers: { '@type': 'Offer', price, priceCurrency: 'INR' } }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="wrap py-6">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-muted">
          <Link href="/">Home</Link> / <Link href="/shop">Shop</Link>
          {category && <> / <Link href={`/category/${category.slug}`}>{category.name}</Link></>} / <span>{p.code}</span>
        </nav>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          <Gallery key={p._id} images={p.images} name={p.name} />
          <div className="rise space-y-6">
            <div>
              {category && <p className="eyebrow">{category.name}</p>}
              <h1 className="mt-2 text-4xl text-plum sm:text-5xl">{p.name}</h1>
              <p className="mt-1 text-sm text-muted">Product code: {p.code}</p>
              <Price product={p} className="mt-4 text-2xl" />
              <p className="mt-3 flex items-center gap-2 text-sm"><Swatches colors={p.colors} /> {p.colorName}</p>
            </div>
            <p className="whitespace-pre-line leading-relaxed text-muted">{p.description}</p>
            <ProductActions product={p} />
            <dl className="divide-y divide-line border-y border-line text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[130px_1fr] gap-3 py-3">
                  <dt className="text-muted">{label}</dt>
                  <dd>{value || <span className="text-muted">Ask us</span>}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-muted">Colours may look slightly different on your screen. Props shown in photographs are not included.</p>
          </div>
        </div>
      </div>
      {related.length > 0 && <Section title="You May Also Like" className="mt-6 bg-cream"><ProductGrid products={related} categories={categories} /></Section>}
    </>
  );
}
