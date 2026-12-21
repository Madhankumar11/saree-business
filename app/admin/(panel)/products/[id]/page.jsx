import { notFound } from 'next/navigation';
import mongoose from 'mongoose';
import ProductForm from '@/components/admin/ProductForm';
import { requireAdminPage } from '@/lib/auth';
import { Product } from '@/lib/models';
import { getCategories, plain } from '@/lib/data';

export default async function Page({ params }) {
  await requireAdminPage();
  const { id } = await params;
  const categories = await getCategories({ includeEmpty: true });
  const product = mongoose.isValidObjectId(id) && plain(await Product.findById(id).lean());
  if (!product) notFound();
  return <div className="space-y-4"><h1 className="text-4xl text-plum">Edit saree</h1><ProductForm key={product._id} product={product} categories={categories} /></div>;
}
