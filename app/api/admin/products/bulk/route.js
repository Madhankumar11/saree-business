import { route, body, objectId, ApiError } from '@/lib/api';
import { Product } from '@/lib/models';
import { productInput } from '@/lib/admin-input';

// Apply the same change (price, fabric, flags, ...) to many products at once.
export const POST = route(async (request) => {
  const { ids, changes = {}, addCategory } = await body(request);
  if (!Array.isArray(ids) || !ids.length || ids.length > 500) throw new ApiError('Select between 1 and 500 products.');
  const allowed = ['price', 'discountPrice', 'fabric', 'length', 'blouse', 'occasions', 'availability', 'isNewArrival', 'isBestSeller', 'isFeatured', 'isTrending'];
  const data = productInput(Object.fromEntries(Object.entries(changes).filter(([k]) => allowed.includes(k))));
  const category = addCategory ? objectId(addCategory) : null;
  if (!category && !Object.keys(data).length) throw new ApiError('Nothing to change.');
  const products = await Product.find({ _id: { $in: ids.map(objectId) } });
  for (const p of products) {
    p.set(data);
    if (category && !p.categories.some((c) => String(c) === category)) p.categories.push(category);
    await p.validate(); // validate all before saving any
  }
  await Promise.all(products.map((p) => p.save()));
  return { updated: products.length };
}, { admin: true });
