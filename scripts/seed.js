// Idempotent: adds missing categories/products only, so admin edits are never overwritten.
import fs from 'node:fs/promises';
import mongoose from 'mongoose';
import { connectDB } from '../lib/db.js';
import { Category, Product, Setting, User } from '../lib/models.js';
import { saveImage } from '../lib/images.js';
import { hashPassword } from '../lib/password.js';
import { slugify } from '../lib/constants.js';

await connectDB();
const catalog = JSON.parse(await fs.readFile('data/catalog.json', 'utf8'));
const cache = new Map();
const image = (file) => {
  if (!cache.has(file)) cache.set(file, fs.readFile(file).then(saveImage));
  return cache.get(file);
};

const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
if (!email || password.length < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env.local.');
if (!(await User.exists({ email }))) await User.create({ email, passwordHash: hashPassword(password) });

// Extra, initially empty categories ready for the shop owner to assign.
const extra = ['Silk Sarees', 'Soft Silk Sarees', 'Kanchipuram Silk Sarees', 'Banarasi Sarees', 'Cotton Sarees', 'Organza Sarees',
  'Georgette Sarees', 'Chiffon Sarees', 'Linen Sarees', 'Designer Sarees', 'Wedding Sarees', 'Party Wear Sarees',
  'Traditional Sarees', 'Embroidery Sarees', 'Printed Sarees'];
const ids = {};
const wanted = [...catalog.categories, ...extra.map((name) => ({ name, slug: slugify(name), description: '' }))];
for (const [order, c] of wanted.entries()) {
  const doc = await Category.findOneAndUpdate({ slug: c.slug }, { $setOnInsert: { ...c, order } }, { upsert: true, returnDocument: 'after' });
  ids[c.slug] = doc._id;
}

// Homepage placements are an initial merchandising pick: first colour of each design line.
const seen = {};
let added = 0;
const base = Date.now() - catalog.products.length * 60000;
for (const [i, p] of catalog.products.entries()) {
  const nth = (seen[p.category] = (seen[p.category] || 0) + 1);
  if (await Product.exists({ code: p.code })) continue;
  const images = [];
  for (const file of [...p.images, ...p.sharedImages]) images.push(await image(file));
  await Product.create({
    name: p.name, code: p.code, slug: slugify(`${p.name}-${p.code}`),
    categories: [ids[p.category]], design: p.design, work: p.work,
    colorName: p.colorName, colors: p.colors,
    description: `${p.colorName} saree from our ${p.design} line. ${p.work} Message us to know more about this saree.`,
    images, isNewArrival: nth <= 2, isFeatured: nth === 1, isTrending: nth === 2,
    createdAt: new Date(base + i * 60000),
  });
  added++;
  if (added % 20 === 0) console.log(`  ${added} products…`);
}

if (!(await Setting.exists({ key: 'store' }))) {
  const pick = async (code) => (await Product.findOne({ code }).lean())?.images[0];
  const many = async (codes) => (await Promise.all(codes.map(pick))).filter(Boolean);
  const firsts = Object.values(Object.fromEntries(catalog.products.map((p) => [p.category, p.code])));
  const heroFor = (slug, n = 0) => catalog.products.filter((p) => p.category === slug)[n].code;
  await Setting.create({
    key: 'store',
    heroImages: await many([heroFor('floral-jaal'), heroFor('parrot-border', 2), heroFor('floral-jaal', 5)]),
    galleryImages: await many(firsts.slice(0, 12)),
  });
}
console.log(`Seed complete: ${added} products added, ${await Product.countDocuments()} total.`);
await mongoose.disconnect();
