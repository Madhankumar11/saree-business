import Link from 'next/link';
import Filters from './Filters';
import ProductGrid from './ProductGrid';
import { queryProducts, getFacets, getCategories } from '@/lib/data';

// `fixed` filters come from the route (category page, new arrivals, best sellers).
export default async function Listing({ title, intro, basePath, searchParams, fixed = {} }) {
  const params = Object.fromEntries(Object.entries(searchParams).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const [result, facets, categories] = await Promise.all([queryProducts({ ...params, ...fixed }), getFacets(), getCategories()]);
  const pageHref = (page) => `${basePath}?${new URLSearchParams({ ...params, page })}`;
  const nearby = [...new Set([1, result.page - 1, result.page, result.page + 1, result.pages])].filter((p) => p >= 1 && p <= result.pages);

  return (
    <>
      <div className="bg-cream py-10 text-center">
        <div className="wrap">
          <h1 className="rise text-5xl text-plum">{title}</h1>
          {intro && <p className="mx-auto mt-3 max-w-xl text-sm text-muted">{intro}</p>}
        </div>
      </div>
      <Filters params={params} facets={facets} categories={categories} total={result.total} lockCategory={Boolean(fixed.category)}>
        {result.items.length ? (
          <ProductGrid products={result.items} categories={categories} cols="xl:grid-cols-4" priorityCount={4} />
        ) : (
          <div className="card py-16 text-center">
            <h2 className="text-3xl text-plum">Nothing here yet</h2>
            <p className="mt-2 text-sm text-muted">{fixed.tag === 'best' ? 'Best sellers will appear here once they are marked.' : 'No sarees match these filters.'}</p>
            <Link href="/shop" className="btn btn-primary mt-5">See all sarees</Link>
          </div>
        )}
        {result.pages > 1 && (
          <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm">
            {result.page > 1 && <Link className="btn btn-outline !px-4 !py-2" href={pageHref(result.page - 1)}>Previous</Link>}
            {nearby.map((p, i) => (
              <span key={p} className="flex items-center gap-2">
                {i > 0 && p - nearby[i - 1] > 1 && <span>…</span>}
                <Link href={pageHref(p)} aria-current={p === result.page ? 'page' : undefined} className={`grid size-9 place-items-center rounded-sm ${p === result.page ? 'bg-plum text-ivory' : 'border border-line'}`}>{p}</Link>
              </span>
            ))}
            {result.page < result.pages && <Link className="btn btn-outline !px-4 !py-2" href={pageHref(result.page + 1)}>Next</Link>}
          </nav>
        )}
      </Filters>
    </>
  );
}
