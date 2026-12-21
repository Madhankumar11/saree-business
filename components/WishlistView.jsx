'use client';
import Link from 'next/link';
import ProductGrid from './ProductGrid';
import { Loading } from './CartView';
import { useStore } from './Store';

export default function WishlistView({ categories }) {
  const { wishlist, error, refresh } = useStore();
  if (!wishlist) return <Loading error={error} retry={refresh} />;
  if (!wishlist.products.length) {
    return <div className="card py-16 text-center"><p className="text-muted">Tap the heart on any saree to save it here.</p><Link href="/shop" className="btn btn-primary mt-5">Shop Sarees</Link></div>;
  }
  return <ProductGrid products={wishlist.products} categories={categories} />;
}
