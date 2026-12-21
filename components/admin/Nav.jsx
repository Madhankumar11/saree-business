'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from '../api-client';

const LINKS = [['/admin', 'Dashboard'], ['/admin/products', 'Products'], ['/admin/categories', 'Categories'], ['/admin/orders', 'Orders'], ['/admin/enquiries', 'Enquiries'], ['/admin/settings', 'Settings']];

export default function Nav() {
  const path = usePathname();
  const signOut = async () => {
    await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
    window.location.assign('/admin/login');
  };
  return (
    <nav className="flex gap-1 overflow-x-auto bg-plum-deep p-2 text-sm text-ivory lg:min-h-dvh lg:w-52 lg:flex-col lg:p-4">
      {LINKS.map(([href, label]) => {
        const on = href === '/admin' ? path === href : path.startsWith(href);
        return <Link key={href} href={href} className={`whitespace-nowrap rounded-sm px-3 py-2 ${on ? 'bg-white/15 text-gold-soft' : 'hover:bg-white/10'}`}>{label}</Link>;
      })}
      <a href="/" target="_blank" rel="noopener" className="whitespace-nowrap px-3 py-2 text-ivory/60 lg:mt-6">View store</a>
      <button onClick={signOut} className="whitespace-nowrap px-3 py-2 text-left text-ivory/60">Sign out</button>
    </nav>
  );
}
