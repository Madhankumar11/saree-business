'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Icon, { Logo } from './Icon';
import { useStore } from './Store';

const NAV = [['/', 'Home'], ['/shop', 'Shop Sarees'], ['/categories', 'Categories'], ['/new-arrivals', 'New Arrivals'], ['/best-sellers', 'Best Sellers'], ['/about', 'About Us'], ['/contact', 'Contact Us']];

export default function Header() {
  const { settings, cart, wishlist } = useStore();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const path = usePathname();
  const router = useRouter();
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);

  const submit = (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q').trim();
    setSearch(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };
  const badge = (n) => n > 0 && <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-gold-soft px-1 text-[10px] leading-4 text-plum-deep">{n}</span>;
  const links = (cls) => NAV.map(([href, label]) => (
    <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} className={`${cls} ${path === href ? 'text-gold-soft' : 'hover:text-gold-soft'}`}>{label}</Link>
  ));

  return (
    <header className="sticky top-0 z-40 bg-plum-deep/95 text-ivory backdrop-blur">
      <div className="wrap flex h-18 items-center justify-between gap-2">
        <button className="-ml-2 p-2 xl:hidden" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}><Icon name={menu ? 'close' : 'menu'} /></button>
        <Link href="/" className="flex min-w-0"><Logo name={settings.brandName} className="min-w-0 max-sm:text-base" /></Link>
        <nav className="hidden gap-6 whitespace-nowrap text-sm xl:flex">{links('py-2 transition')}</nav>
        <div className="flex shrink-0 items-center">
          <button className="p-2" onClick={() => setSearch(!search)} aria-label="Search" aria-expanded={search}><Icon name="search" /></button>
          <Link href="/wishlist" className="relative p-2" aria-label="Wishlist"><Icon name="heart" />{badge(wishlist?.products.length)}</Link>
          <Link href="/cart" className="relative p-2" aria-label="Shopping cart"><Icon name="bag" />{badge(cart?.count)}</Link>
        </div>
      </div>
      {search && (
        <form onSubmit={submit} className="rise wrap flex gap-2 pb-4" role="search">
          <input name="q" autoFocus className="input" placeholder="Search by name, code, colour or design…" aria-label="Search sarees" />
          <button className="btn btn-gold">Search</button>
        </form>
      )}
      {menu && <nav className="rise wrap flex max-h-[75vh] flex-col overflow-y-auto border-t border-white/10 pb-4 xl:hidden">{links('border-b border-white/5 py-3')}</nav>}
    </header>
  );
}
