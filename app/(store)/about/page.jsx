import Link from 'next/link';
import PageTitle from '@/components/PageTitle';
import Img from '@/components/Img';
import { getSettings } from '@/lib/data';

export const metadata = { title: 'About Us' };

export default async function About() {
  const s = await getSettings();
  const about = s.about || `${s.brandName} is a celebration of the saree: rich zari borders, deep colours and weaves chosen for every occasion.\n\nWe show each saree in photographs of the actual piece. If you want to know about the fabric, length, blouse piece or price, send us a message and we will answer.`;
  return (
    <PageTitle title="About Us">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <Img image={s.galleryImages[1] || s.heroImages[0]} alt="A saree from our collection" sizes="(max-width: 768px) 100vw, 50vw" className="aspect-[4/5] w-full rounded-md object-cover" />
        <div>
          <p className="eyebrow">Our story</p>
          <h2 className="mt-2 text-4xl text-plum">More Than Just a Saree</h2>
          <p className="mt-5 whitespace-pre-line leading-relaxed text-muted">{about}</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link href="/shop" className="btn btn-primary">Explore the sarees</Link><Link href="/contact" className="btn btn-outline">Talk to us</Link></div>
        </div>
      </div>
    </PageTitle>
  );
}
