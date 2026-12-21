import Link from 'next/link';
import ProductTable from '@/components/admin/ProductTable';
import { requireAdminPage } from '@/lib/auth';
import { queryProducts, getCategories } from '@/lib/data';

export default async function Page({ searchParams }) {
  await requireAdminPage();
  const params = await searchParams;
  const [result, categories] = await Promise.all([queryProducts(params, { limit: 60 }), getCategories({ includeEmpty: true })]);
  const href = (page) => `/admin/products?${new URLSearchParams({ ...params, page })}`;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl text-plum">Products ({result.total})</h1>
        <Link href="/admin/products/new" className="btn btn-primary">Add saree</Link>
      </div>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={params.q} className="input !w-56" placeholder="Search name or code" aria-label="Search" />
        <select name="category" defaultValue={params.category || ''} className="input !w-auto" aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c.slug}>{c.name} ({c.count})</option>)}
        </select>
        <button className="btn btn-outline !py-2">Filter</button>
      </form>
      <ProductTable key={JSON.stringify(params)} products={result.items} categories={categories} />
      {result.pages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
          {result.page > 1 && <Link href={href(result.page - 1)} className="underline">Previous</Link>}
          <span>Page {result.page} of {result.pages}</span>
          {result.page < result.pages && <Link href={href(result.page + 1)} className="underline">Next</Link>}
        </div>
      )}
    </div>
  );
}
