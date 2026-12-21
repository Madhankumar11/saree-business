import { route, body, text, ApiError } from '@/lib/api';
import { Category } from '@/lib/models';
import { images } from '@/lib/admin-input';
import { slugify } from '@/lib/constants';

export const POST = route(async (request) => {
  const d = await body(request);
  const name = text(d.name, 80);
  if (!slugify(name)) throw new ApiError('Enter a category name.');
  await Category.create({ name, slug: slugify(name), description: text(d.description, 600), banner: images([d.banner])[0], order: Number(d.order) || 0 });
}, { admin: true });
