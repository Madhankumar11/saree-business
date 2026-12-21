import Link from 'next/link';
import Img from '@/components/Img';
import Section from '@/components/Section';
import { getCategories } from '@/lib/data';

export const metadata = { title: 'Categories' };

export default async function Categories() {
  const categories = await getCategories();
  return (
    <Section eyebrow="Browse" title="Saree Categories" href="/shop" linkLabel="Shop all sarees">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => (
          <Link key={c._id} href={`/category/${c.slug}`} className="group overflow-hidden rounded-md bg-white ring-1 ring-line">
            <div className="overflow-hidden"><Img image={c.cover} alt={c.name} className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105" /></div>
            <div className="p-4 text-center">
              <h3 className="text-2xl text-plum">{c.name}</h3>
              <p className="text-xs text-muted">{c.count} {c.count === 1 ? 'saree' : 'sarees'}</p>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}
