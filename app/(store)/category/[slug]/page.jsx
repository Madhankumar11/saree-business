import { notFound } from 'next/navigation';
import Listing from '@/components/Listing';
import { getCategories } from '@/lib/data';

const find = async (slug) => (await getCategories({ includeEmpty: true })).find((c) => c.slug === slug);

export async function generateMetadata({ params }) {
  const category = await find((await params).slug);
  return category ? { title: category.name, description: category.description || `Shop ${category.name}.` } : {};
}
export default async function Page({ params, searchParams }) {
  const { slug } = await params;
  const category = await find(slug);
  if (!category) notFound();
  return <Listing title={category.name} intro={category.description} basePath={`/category/${slug}`} searchParams={await searchParams} fixed={{ category: slug }} />;
}
