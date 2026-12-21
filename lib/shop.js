import { Cart, Wishlist, Product } from './models.js';
import { CARD_FIELDS, plain } from './data.js';
import { finalPrice } from './constants.js';

export async function cartView(visitor) {
  const cart = await Cart.findOne({ visitorId: visitor }).populate('items.product', CARD_FIELDS).lean();
  const items = (cart?.items || []).filter((i) => i.product).map((i) => ({ product: i.product, quantity: i.quantity }));
  return plain({ items, ...totals(items) });
}

export function totals(items) {
  return {
    count: items.reduce((n, i) => n + i.quantity, 0),
    total: items.reduce((n, i) => n + (finalPrice(i.product) || 0) * i.quantity, 0),
    hasUnpriced: items.some((i) => finalPrice(i.product) == null),
  };
}

export async function wishlistView(visitor) {
  const list = await Wishlist.findOne({ visitorId: visitor }).populate('products', CARD_FIELDS).lean();
  return plain({ products: (list?.products || []).filter(Boolean) });
}

export const clampQty = (q) => Math.min(20, Math.max(0, Math.floor(Number(q)) || 0));
export { Product };
