import { route, body } from '@/lib/api';
import { Product } from '@/lib/models';
import { productInput } from '@/lib/admin-input';
import { slugify } from '@/lib/constants';

export const POST = route(async (request) => {
  const data = productInput(await body(request));
  const product = await Product.create({ ...data, slug: slugify(`${data.name}-${data.code}`) });
  return { id: String(product._id) };
}, { admin: true });
