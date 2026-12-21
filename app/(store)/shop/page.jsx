import Listing from '@/components/Listing';
export const metadata = { title: 'Shop Sarees', description: 'Browse every saree in our catalogue. Filter by colour, design, price and more.' };
export default async function Page({ searchParams }) {
  return <Listing title="Shop Sarees" basePath="/shop" searchParams={await searchParams} />;
}
