import Categories from '@/components/admin/Categories';
import { requireAdminPage } from '@/lib/auth';
import { getCategories } from '@/lib/data';

export default async function Page() {
  await requireAdminPage();
  return <div className="space-y-4"><h1 className="text-4xl text-plum">Categories</h1><Categories categories={await getCategories({ includeEmpty: true })} /></div>;
}
