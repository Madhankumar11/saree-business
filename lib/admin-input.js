import { text, objectId, ApiError } from './api.js';
import { AVAILABILITY, COLORS } from './constants.js';

const num = (v) => {
  if (v === '' || v == null) return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new ApiError('Prices must be positive numbers.');
  return n;
};
const list = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => text(s, 60)).filter(Boolean);
export const images = (v) => (Array.isArray(v) ? v : [])
  .filter((i) => /^[a-f0-9]{20}$/.test(i?.key))
  .map((i) => ({ key: i.key, width: Number(i.width) || 1200, height: Number(i.height) || 1600 }));

// Whitelists the editable fields; only keys present in the input are returned.
export function productInput(d) {
  const out = {};
  const has = (k) => d[k] !== undefined;
  for (const [k, max] of [['name', 140], ['code', 30], ['description', 4000], ['fabric', 80], ['colorName', 80], ['length', 80], ['blouse', 300], ['work', 600], ['design', 80]]) {
    if (has(k)) out[k] = text(d[k], max);
  }
  if (has('price')) out.price = num(d.price);
  if (has('discountPrice')) out.discountPrice = num(d.discountPrice);
  if (has('colors')) out.colors = list(d.colors).filter((c) => c in COLORS);
  if (has('occasions')) out.occasions = list(d.occasions);
  if (has('categories')) out.categories = list(d.categories).map(objectId);
  if (has('availability')) {
    if (!(d.availability in AVAILABILITY)) throw new ApiError('Unknown availability.');
    out.availability = d.availability;
  }
  for (const k of ['isNewArrival', 'isBestSeller', 'isFeatured', 'isTrending']) if (has(k)) out[k] = Boolean(d[k]);
  if (has('images')) out.images = images(d.images);
  return out;
}
