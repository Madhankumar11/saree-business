import Listing from '@/components/Listing';
export const metadata = { title: 'New Arrivals' };
export default async function Page({ searchParams }) {
  return <Listing title="New Arrivals" basePath="/new-arrivals" searchParams={await searchParams} fixed={{ tag: 'new' }} />;
}
