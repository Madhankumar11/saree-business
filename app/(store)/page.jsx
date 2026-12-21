import Link from 'next/link';
import Hero from '@/components/Hero';
import Section from '@/components/Section';
import ProductGrid from '@/components/ProductGrid';
import Newsletter from '@/components/Newsletter';
import Img from '@/components/Img';
import Icon from '@/components/Icon';
import { getSettings, getCategories, listBy } from '@/lib/data';

export default async function Home() {
  const [settings, categories, newest, best, trending, featured] = await Promise.all([
    getSettings(), getCategories(), listBy({ isNewArrival: true }), listBy({ isBestSeller: true }), listBy({ isTrending: true }), listBy({ isFeatured: true }),
  ]);
  const bySize = [...categories].sort((a, b) => b.count - a.count);
  const premium = bySize.slice(0, 3);
  const special = bySize.slice(3, 5);
  const grid = (products) => <ProductGrid products={products} categories={categories} />;
  const spotlight = featured[0];

  return (
    <>
      <Hero images={settings.heroImages.length ? settings.heroImages : featured.slice(0, 3).map((p) => p.images[0])} />

      {categories.length > 0 && (
        <Section title="Shop by Category" href="/categories" linkLabel="All categories" className="bg-cream">
          <div className="flex snap-x gap-5 overflow-x-auto pb-3 sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-6">
            {bySize.slice(0, 12).map((c) => (
              <Link key={c._id} href={`/category/${c.slug}`} className="group w-28 shrink-0 snap-start text-center sm:w-auto">
                <Img image={c.cover} alt={c.name} sizes="140px" className="mx-auto aspect-square w-full max-w-32 rounded-full object-cover object-[35%_70%] ring-1 ring-gold/30 transition duration-500 group-hover:scale-105 group-hover:ring-2" />
                <p className="mt-3 text-sm font-medium">{c.name}</p>
                <p className="text-xs text-muted">{c.count} {c.count === 1 ? 'design' : 'designs'}</p>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {newest.length > 0 && <Section eyebrow="Just in" title="New Arrivals" href="/new-arrivals">{grid(newest)}</Section>}
      {best.length > 0 && <Section eyebrow="Most loved" title="Best-Selling Sarees" href="/best-sellers" className="bg-cream">{grid(best)}</Section>}

      {premium.length > 0 && (
        <Section eyebrow="Curated" title="Premium Collections" dark>
          <div className="grid gap-5 md:grid-cols-3">
            {premium.map((c) => (
              <Link key={c._id} href={`/category/${c.slug}`} className="reveal group relative overflow-hidden rounded-md">
                <Img image={c.cover} alt={c.name} sizes="(max-width: 768px) 100vw, 33vw" className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-6 pt-20 text-ivory">
                  <h3 className="text-3xl">{c.name}</h3>
                  <p className="mt-1 flex items-center gap-2 text-sm text-gold-soft">Explore {c.count} designs <Icon name="arrow" className="size-4" /></p>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {trending.length > 0 && <Section eyebrow="In the spotlight" title="Trending Designs" href="/shop">{grid(trending)}</Section>}

      {spotlight && (
        <section className="bg-sand">
          <div className="grid items-center md:grid-cols-2">
            <Img image={spotlight.images[0]} alt={spotlight.name} sizes="(max-width: 768px) 100vw, 50vw" className="h-[420px] w-full object-cover object-[center_65%] md:h-[560px]" />
            <div className="reveal px-6 py-12 sm:px-16">
              <p className="eyebrow">Our story</p>
              <h2 className="mt-3 text-5xl text-plum">More Than<br />Just a Saree</h2>
              <p className="mt-4 max-w-md text-muted">Every drape here is shown in photographs of the actual sarees. Ask us anything about the weave, the fabric or the price before you buy.</p>
              <Link href="/about" className="btn btn-primary mt-7">Know More <Icon name="arrow" className="size-4" /></Link>
            </div>
          </div>
        </section>
      )}

      {featured.length > 0 && <Section eyebrow="Handpicked" title="Featured Sarees" href="/shop" className="bg-cream">{grid(featured)}</Section>}

      {special.length > 0 && (
        <Section eyebrow="Many colours, one weave" title="Special Collections">
          <div className="grid gap-5 md:grid-cols-2">
            {special.map((c) => (
              <Link key={c._id} href={`/category/${c.slug}`} className="reveal group grid grid-cols-2 items-center overflow-hidden rounded-md bg-blush">
                <Img image={c.cover} alt={c.name} sizes="(max-width: 768px) 50vw, 25vw" className="aspect-[3/4] size-full object-cover" />
                <div className="p-5 sm:p-8">
                  <h3 className="text-2xl text-plum sm:text-4xl">{c.name}</h3>
                  <p className="mt-2 text-sm text-muted">{c.description}</p>
                  <p className="mt-4 text-sm text-maroon underline underline-offset-4">View {c.count} colourways</p>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Section eyebrow="In their words" title="Customer Testimonials" className="bg-cream">
        {settings.testimonials.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-3">
            {settings.testimonials.map((t) => (
              <figure key={t.name + t.text} className="card text-center">
                <blockquote className="font-serif text-xl italic">“{t.text}”</blockquote>
                <figcaption className="mt-4 text-sm text-gold">— {t.name}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="text-center">
            <p className="text-muted">Bought a saree from us? We would love to hear how you wore it.</p>
            <Link href="/contact" className="btn btn-outline mt-5">Share your experience</Link>
          </div>
        )}
      </Section>

      {settings.galleryImages.length > 0 && (
        <Section eyebrow="Gallery" title="From Our Collection">
          <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
            {settings.galleryImages.map((image, i) => (
              <Link key={image.key} href={settings.instagram || '/shop'} {...(settings.instagram && { target: '_blank', rel: 'noopener noreferrer' })} className="overflow-hidden rounded-sm" aria-label={`Gallery photo ${i + 1}`}>
                <Img image={image} alt={`Saree gallery photo ${i + 1}`} sizes="(max-width: 768px) 33vw, 16vw" className="aspect-square w-full object-cover transition duration-500 hover:scale-110" />
              </Link>
            ))}
          </div>
          {settings.instagram && <p className="mt-6 text-center"><a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="text-sm text-maroon underline">Follow us on Instagram</a></p>}
        </Section>
      )}

      <div className="border-y border-line bg-ivory">
        <div className="wrap grid grid-cols-2 gap-6 py-10 text-center lg:grid-cols-4">
          {[['weave', 'Actual Photographs', 'See the saree itself'], ['chat', 'WhatsApp Enquiry', 'Ask before you buy'], ['shield', 'Confirmed Totals', 'Agreed before you pay'], ['gift', 'Wide Choice', 'Many colours and borders']].map(([icon, title, sub]) => (
            <div key={title}><Icon name={icon} className="mx-auto size-7 text-gold" /><p className="mt-2 text-sm font-medium">{title}</p><p className="text-xs text-muted">{sub}</p></div>
          ))}
        </div>
      </div>
      <Newsletter />
    </>
  );
}
