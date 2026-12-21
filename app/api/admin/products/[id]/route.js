import { route, body, objectId, ApiError } from '@/lib/api';
import { Product, Cart, Wishlist } from '@/lib/models';
import { productInput } from '@/lib/admin-input';

// Slug stays fixed on edit so shared links keep working.
export const PUT = route(async (request, { id }) => {
  const product = await Product.findById(objectId(id));
  if (!product) throw new ApiError('Product not found.', 404);
  product.set(productInput(await body(request)));
  await product.save();
}, { admin: true });

export const DELETE = route(async (_request, { id }) => {
  const _id = objectId(id);
  await Promise.all([
    Product.deleteOne({ _id }),
    Cart.updateMany({}, { $pull: { items: { product: _id } } }),
    Wishlist.updateMany({}, { $pull: { products: _id } }),
  ]);
}, { admin: true });
