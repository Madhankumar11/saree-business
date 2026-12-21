import { route, body, objectId, visitorId, ApiError } from '@/lib/api';
import { Wishlist, Product } from '@/lib/models';
import { wishlistView } from '@/lib/shop';

export const GET = route(async () => wishlistView(await visitorId()));

export const POST = route(async (request) => {
  const productId = objectId((await body(request)).productId);
  if (!(await Product.exists({ _id: productId }))) throw new ApiError('Product not found.', 404);
  const visitor = await visitorId();
  const has = await Wishlist.exists({ visitorId: visitor, products: productId });
  await Wishlist.updateOne({ visitorId: visitor }, has ? { $pull: { products: productId } } : { $addToSet: { products: productId } }, { upsert: true });
  return wishlistView(visitor);
});
