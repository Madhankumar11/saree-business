import { route, body, text, objectId, ApiError } from '@/lib/api';
import { Category, Product } from '@/lib/models';
import { images } from '@/lib/admin-input';

export const PUT = route(async (request, { id }) => {
  const d = await body(request);
  const category = await Category.findById(objectId(id));
  if (!category) throw new ApiError('Category not found.', 404);
  if (!text(d.name)) throw new ApiError('Enter a category name.');
  category.set({ name: text(d.name, 80), description: text(d.description, 600), banner: images([d.banner])[0], order: Number(d.order) || 0 });
  await category.save();
}, { admin: true });

// Products are kept; they are only removed from the category.
export const DELETE = route(async (_request, { id }) => {
  const _id = objectId(id);
  await Product.updateMany({ categories: _id }, { $pull: { categories: _id } });
  await Category.deleteOne({ _id });
}, { admin: true });
