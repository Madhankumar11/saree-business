'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from './Icon';
import Img from './Img';

export default function Hero({ images }) {
  const [i, setI] = useState(0);
  const n = images.length;
  const go = (d) => setI((v) => (v + d + n) % n);
  useEffect(() => {
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [i, n]);
  const pad = (v) => String(v).padStart(2, '0');

  return (
    <section className="overflow-hidden bg-[radial-gradient(ellipse_at_70%_30%,#6d4f2e_0%,#3a2318_45%,#1f1210_100%)] text-ivory">
      <div className="wrap grid items-center gap-10 py-10 lg:min-h-[640px] lg:grid-cols-[5fr_6fr] lg:py-14">
        <div className="rise order-2 lg:order-1">
          <p className="eyebrow !text-gold-soft">The saree edit</p>
          <h1 className="mt-4 text-5xl sm:text-6xl xl:text-7xl">Elegance Woven in Every Thread</h1>
          <p className="mt-5 max-w-md text-lg font-light text-ivory/80">Discover timeless saree collections crafted for every occasion.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/categories" className="btn btn-gold">Explore Collections <Icon name="arrow" className="size-4" /></Link>
            <Link href="/shop" className="btn border border-ivory/40 hover:bg-ivory hover:text-plum">Shop Now</Link>
          </div>
          {n > 1 && (
            <div className="mt-10 flex items-center gap-3 text-sm">
              <span>{pad(i + 1)}</span><span className="h-px w-12 bg-ivory/50" /><span>{pad(n)}</span>
              <button onClick={() => go(-1)} aria-label="Previous slide" className="ml-4 p-2"><Icon name="left" className="size-4" /></button>
              <button onClick={() => go(1)} aria-label="Next slide" className="p-2"><Icon name="right" className="size-4" /></button>
            </div>
          )}
        </div>
        <div className="relative order-1 mx-auto aspect-[3/4] w-[78%] max-w-[440px] lg:order-2 lg:w-full">
          <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-full border border-gold-soft/40" />
          {images.map((image, k) => (
            <div key={image.key} className={`absolute inset-0 overflow-hidden rounded-t-full shadow-2xl transition-opacity duration-1000 ${k === i ? 'opacity-100' : 'opacity-0'}`}>
              <Img image={image} alt={`Featured saree ${k + 1}`} priority={k === 0} sizes="(max-width: 1024px) 78vw, 440px" className="size-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
