import { connectDB } from './db.js';
import { Product, Category, Setting } from './models.js';

// Plain JSON so documents can cross into client components.
export const plain = (v) => JSON.parse(JSON.stringify(v));
export const CARD_FIELDS = 'name slug code price discountPrice colors colorName categories images isNewArrival isBestSeller availability';
export const PAGE_SIZE = 24;

export async function getSettings() {
  await connectDB();
  return plain((await Setting.findOne({ key: 'store' }).lean()) || new Setting().toObject());
}

// Only categories that currently hold products, with a cover image for each.
export async function getCategories({ includeEmpty = false } = {}) {
  await connectDB();
  const [cats, stats] = await Promise.all([
    Category.find().sort({ order: 1, name: 1 }).lean(),
    Product.aggregate([
      { $unwind: '$categories' },
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$categories', count: { $sum: 1 }, cover: { $first: { $arrayElemAt: ['$images', 0] } } } },
    ]),
  ]);
  const byId = new Map(stats.map((s) => [String(s._id), s]));
  return plain(cats
    .map((c) => ({ ...c, count: byId.get(String(c._id))?.count || 0, cover: c.banner?.key ? c.banner : byId.get(String(c._id))?.cover }))
    .filter((c) => includeEmpty || c.count > 0));
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const one = (v) => (Array.isArray(v) ? v[0] : v) || '';

export async function queryProducts(params = {}, { limit = PAGE_SIZE } = {}) {
  await connectDB();
  const filter = {};
  const q = one(params.q).trim().slice(0, 80);
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = ['name', 'code', 'colorName', 'colors', 'design', 'fabric'].map((f) => ({ [f]: rx }));
  }
  if (one(params.category)) {
    const cat = await Category.findOne({ slug: one(params.category) }).select('_id').lean();
    filter.categories = cat?._id || null;
  }
  for (const [param, field] of [['color', 'colors'], ['fabric', 'fabric'], ['occasion', 'occasions'], ['design', 'design'], ['availability', 'availability']]) {
    if (one(params[param])) filter[field] = one(params[param]);
  }
  const min = Number(one(params.min)) || 0;
  const max = Number(one(params.max)) || 0;
  if (min || max) filter.sortPrice = { $ne: null, ...(min && { $gte: min }), ...(max && { $lte: max }) };
  if (one(params.tag) === 'new') filter.isNewArrival = true;
  if (one(params.tag) === 'best') filter.isBestSeller = true;

  const sort = one(params.sort);
  const page = Math.max(1, Math.floor(Number(one(params.page))) || 1);
  const order = {
    price_asc: { unpriced: 1, sortPrice: 1, _id: 1 },
    price_desc: { sortPrice: -1, _id: 1 },
    best: { isBestSeller: -1, createdAt: -1, _id: 1 },
  }[sort] || { createdAt: -1, _id: 1 };
  const project = Object.fromEntries(CARD_FIELDS.split(' ').map((f) => [f, 1]));
  const [items, total] = await Promise.all([
    Product.aggregate([
      { $match: Product.find(filter).cast() },
      { $addFields: { unpriced: { $cond: [{ $eq: [{ $ifNull: ['$sortPrice', null] }, null] }, 1, 0] } } },
      { $sort: order },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: project },
    ]),
    Product.countDocuments(filter),
  ]);
  return { items: plain(items), total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getFacets() {
  await connectDB();
  const [colors, fabrics, occasions, designs, availability] = await Promise.all(
    ['colors', 'fabric', 'occasions', 'design', 'availability'].map((f) => Product.distinct(f)),
  );
  const clean = (a) => a.filter(Boolean).sort();
  return { colors: clean(colors), fabrics: clean(fabrics), occasions: clean(occasions), designs: clean(designs), availability: clean(availability) };
}

export async function listBy(filter, limit = 8) {
  await connectDB();
  return plain(await Product.find(filter).sort({ createdAt: -1, _id: 1 }).limit(limit).select(CARD_FIELDS).lean());
}
