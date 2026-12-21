import ProductForm from '@/components/admin/ProductForm';
import { requireAdminPage } from '@/lib/auth';
import { getCategories } from '@/lib/data';

export default async function Page() {
  await requireAdminPage();
  return <div className="space-y-4"><h1 className="text-4xl text-plum">Add saree</h1><ProductForm categories={await getCategories({ includeEmpty: true })} /></div>;
}
