'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import { useStore } from './Store';
import { api } from './api-client';
import { formatPrice, finalPrice } from '@/lib/constants';

export default function ProductActions({ product }) {
  const { settings, updateCart, toggleWishlist, wished, notify } = useStore();
  const [qty, setQty] = useState(1);
  const router = useRouter();
  const soldOut = product.availability === 'out_of_stock';
  const liked = wished(product._id);

  const enquire = () => {
    if (!settings.whatsapp) return notify('WhatsApp is not set up yet. Please use the Contact Us page.');
    const price = finalPrice(product);
    const lines = [`Hello ${settings.brandName}, I am interested in this saree:`, product.name, `Product code: ${product.code}`,
      price != null && `Price: ${formatPrice(price)}`, `${window.location.origin}/product/${product.slug}`].filter(Boolean);
    window.open(`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    api('/api/enquiries', { method: 'POST', data: { type: 'whatsapp', productId: product._id } }).catch(() => {});
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-sm">
        <span className="text-muted">Quantity</span>
        <div className="flex items-center rounded-sm border border-line bg-white">
          <button className="px-3 py-2" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
          <span className="w-8 text-center">{qty}</span>
          <button className="px-3 py-2" onClick={() => setQty(Math.min(20, qty + 1))} aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button className="btn btn-primary" disabled={soldOut} onClick={() => updateCart(product._id, { add: qty }, 'Added to your cart')}><Icon name="bag" className="size-4" /> Add to Cart</button>
        <button className="btn btn-gold border border-gold/40" disabled={soldOut} onClick={() => router.push(`/checkout?buy=${product.slug}&qty=${qty}`)}>Buy Now</button>
        <button className="btn btn-outline" aria-pressed={liked} onClick={() => toggleWishlist(product._id)}><Icon name="heart" filled={liked} className="size-4" /> {liked ? 'In Wishlist' : 'Add to Wishlist'}</button>
        <button className="btn bg-[#1f7a4d] text-white hover:bg-[#17603c]" onClick={enquire}><Icon name="chat" className="size-4" /> Enquire on WhatsApp</button>
      </div>
    </div>
  );
}
