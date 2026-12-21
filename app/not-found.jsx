import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center p-8 text-center">
      <div><h1 className="text-5xl text-plum">Page not found</h1><p className="mt-3 text-muted">This page or saree is no longer available.</p><Link href="/shop" className="btn btn-primary mt-6">Shop Sarees</Link></div>
    </div>
  );
}
