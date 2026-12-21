export const AVAILABILITY = {
  enquire: 'Check availability',
  in_stock: 'In stock',
  made_to_order: 'Made to order',
  out_of_stock: 'Sold out',
};
export const ORDER_STATUS = ['pending', 'confirmed', 'shipped', 'completed', 'cancelled'];
export const COLORS = {
  Red: '#a8202b', Pink: '#d94f86', Orange: '#d96a2c', Yellow: '#c99a18', Gold: '#b8944f', Green: '#2f6b45',
  Blue: '#23528a', Purple: '#5f3180', Maroon: '#6b1c2e', Brown: '#7a4a2e', Beige: '#d8c6a5', Grey: '#8a8d92', Black: '#222222',
};
export const formatPrice = (n) => (n == null ? 'Price on request' : `₹${Number(n).toLocaleString('en-IN')}`);
export const finalPrice = (p) => p.discountPrice ?? p.price ?? null;
export const mediaUrl = (image, size = 800) => `/media/${image.key}-${size}.webp`;
export const srcSet = (image) => [400, 800, 1200].map((s) => `${mediaUrl(image, s)} ${Math.min(s, image.width)}w`).join(', ');
export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
