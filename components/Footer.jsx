import Link from 'next/link';
import { Logo } from './Icon';

export default function Footer({ settings, categories }) {
  const col = (title, links) => (
    <div>
      <h3 className="mb-3 text-lg text-gold-soft">{title}</h3>
      <ul className="space-y-2 text-sm text-ivory/70">{links.map(([href, label]) => <li key={href}><Link href={href} className="hover:text-ivory">{label}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="bg-plum-deep text-ivory">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo name={settings.brandName} />
          <p className="mt-3 text-sm text-ivory/70">{settings.tagline}</p>
          <div className="mt-4 space-y-1 text-sm text-ivory/70">
            {settings.phone && <p><a href={`tel:${settings.phone}`}>{settings.phone}</a></p>}
            {settings.email && <p><a href={`mailto:${settings.email}`}>{settings.email}</a></p>}
            {settings.address && <p>{settings.address}</p>}
          </div>
          <div className="mt-4 flex gap-4 text-sm">
            {settings.instagram && <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="text-gold-soft">Instagram</a>}
            {settings.facebook && <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className="text-gold-soft">Facebook</a>}
          </div>
        </div>
        {col('Explore', [['/shop', 'Shop Sarees'], ['/new-arrivals', 'New Arrivals'], ['/best-sellers', 'Best Sellers'], ['/categories', 'All Categories']])}
        {col('Collections', categories.slice(0, 6).map((c) => [`/category/${c.slug}`, c.name]))}
        {col('Help', [['/about', 'About Us'], ['/contact', 'Contact Us'], ['/wishlist', 'Wishlist'], ['/cart', 'Shopping Cart']])}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-ivory/50">© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</div>
    </footer>
  );
}
