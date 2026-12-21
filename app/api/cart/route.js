import { route, body, objectId, visitorId, ApiError } from '@/lib/api';
import { Cart, Product } from '@/lib/models';
import { cartView, clampQty } from '@/lib/shop';

export const GET = route(async () => cartView(await visitorId()));

// { productId, quantity } sets the quantity; { productId, add } increments it. 0 removes.
export const PUT = route(async (request) => {
  const data = await body(request);
  const productId = objectId(data.productId);
  const visitor = await visitorId();
  const cart = (await Cart.findOne({ visitorId: visitor })) || new Cart({ visitorId: visitor, items: [] });
  const current = cart.items.find((i) => String(i.product) === productId);
  const quantity = clampQty(data.add ? (current?.quantity || 0) + Number(data.add) : data.quantity);
  if (quantity > 0) {
    const product = await Product.findById(productId).select('availability').lean();
    if (!product) throw new ApiError('Product not found.', 404);
    if (product.availability === 'out_of_stock') throw new ApiError('Sorry, this saree is sold out.', 409);
  }
  if (!quantity) cart.items = cart.items.filter((i) => String(i.product) !== productId);
  else if (current) current.quantity = quantity;
  else cart.items.push({ product: productId, quantity });
  await cart.save();
  return cartView(visitor);
});
