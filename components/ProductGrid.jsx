import ProductCard from './ProductCard';

export default function ProductGrid({ products, categories, cols = 'lg:grid-cols-4', priorityCount = 0 }) {
  const names = new Map(categories.map((c) => [c._id, c.name]));
  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 ${cols}`}>
      {products.map((p, i) => <ProductCard key={p._id} product={p} category={names.get(p.categories[0])} priority={i < priorityCount} />)}
    </div>
  );
}
