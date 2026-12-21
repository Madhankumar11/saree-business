import Listing from '@/components/Listing';
export const metadata = { title: 'Best Sellers' };
export default async function Page({ searchParams }) {
  return <Listing title="Best Sellers" basePath="/best-sellers" searchParams={await searchParams} fixed={{ tag: 'best' }} />;
}
