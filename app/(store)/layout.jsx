import StoreProvider from '@/components/Store';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSettings, getCategories } from '@/lib/data';

export default async function StoreLayout({ children }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const { brandName, whatsapp } = settings;
  return (
    <StoreProvider settings={{ brandName, whatsapp }}>
      <Header />
      <main className="min-h-[60vh]">{children}</main>
      <Footer settings={settings} categories={categories} />
    </StoreProvider>
  );
}
