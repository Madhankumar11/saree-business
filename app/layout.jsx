import { Cormorant_Garamond, Jost } from 'next/font/google';
import './globals.css';
import { getSettings } from '@/lib/data';

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-cormorant', display: 'swap' });
const sans = Jost({ subsets: ['latin'], variable: '--font-jost', display: 'swap' });

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const { brandName } = await getSettings();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100'),
    title: { default: `${brandName} — Elegance Woven in Every Thread`, template: `%s · ${brandName}` },
    description: 'Discover timeless saree collections crafted for every occasion.',
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
