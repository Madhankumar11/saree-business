// End-to-end checks against a running server. Creates temporary data and removes it afterwards.
// Usage: npm start (in another terminal), then npm run test:e2e
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { mediaDir } from '../lib/images.js';
import { connectDB } from '../lib/db.js';
import { Order, OrderItem, Cart, Wishlist, Enquiry, Product, Category, Setting } from '../lib/models.js';

const BASE = process.env.E2E_URL || 'http://localhost:3100';
const client = () => {
  const jar = {};
  return async (path, { method = 'GET', data, form, headers = {} } = {}) => {
    const res = await fetch(BASE + path, {
      method, redirect: 'manual', body: form || (data && JSON.stringify(data)),
      headers: { cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '), ...(data && { 'content-type': 'application/json' }), ...headers },
    });
    for (const c of res.headers.getSetCookie()) { const [kv] = c.split(';'); const i = kv.indexOf('='); jar[kv.slice(0, i)] = kv.slice(i + 1); }
    const type = res.headers.get('content-type') || '';
    return { status: res.status, type, body: type.includes('json') ? await res.json() : await res.text(), jar };
  };
};
let passed = 0, failed = 0, uploaded = [];
const test = async (name, fn) => {
  try { await fn(); passed++; console.log('  ok  ', name); } catch (e) { failed++; console.log('  FAIL', name, '\n       ', e.message); }
};

await connectDB();
const started = new Date();
const shopper = client(), stranger = client(), admin = client();
const settingsBefore = await Setting.findOne({ key: 'store' }).lean();
let product, orderNo, categoryId, tempId;
const initialCount = await Product.countDocuments();
const customer = { name: 'E2E Test', phone: '9000000000' };
const address = { line1: '1 Test Street', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001' };

await test('public pages render', async () => {
  for (const p of ['/', '/shop', '/categories', '/new-arrivals', '/best-sellers', '/about', '/contact', '/cart', '/checkout', '/wishlist', '/sitemap.xml', '/robots.txt', '/category/parrot-border', '/admin/login']) {
    assert.equal((await shopper(p)).status, 200, p);
  }
});
await test('unknown pages return 404', async () => {
  assert.equal((await shopper('/product/nope')).status, 404);
  assert.equal((await shopper('/category/nope')).status, 404);
});
await test('every product image is served', async () => {
  const all = await Product.find().lean();
  assert.ok(all.length > 0);
  const keys = new Set(all.flatMap((p) => p.images.map((i) => i.key)));
  for (const key of keys) {
    for (const size of [400, 800, 1200]) {
      const r = await fetch(`${BASE}/media/${key}-${size}.webp`);
      assert.equal(r.status, 200, `${key}-${size}`);
      await r.arrayBuffer();
    }
  }
});
await test('product page renders details', async () => {
  product = (await shopper('/api/products?q=NZ-001')).body.items[0];
  const r = await shopper(`/product/${product.slug}`);
  assert.equal(r.status, 200);
  for (const t of [product.name, 'Enquire on WhatsApp', 'Buy Now']) assert.ok(r.body.includes(t), t);
});
await test('search, filters and pagination', async () => {
  const page1 = (await shopper('/api/products')).body;
  const page2 = (await shopper('/api/products?page=2')).body;
  assert.equal(page1.total, initialCount);
  assert.equal(page1.items.length, 24);
  assert.ok(!page2.items.some((p) => page1.items.some((q) => q._id === p._id)));
  const green = (await shopper('/api/products?color=Green')).body;
  assert.ok(green.total > 0 && green.items.every((p) => p.colors.includes('Green')));
  assert.ok((await shopper('/api/products?category=peacock-pallu')).body.total > 0);
  assert.equal((await shopper('/api/products?q=(((')).body.total, 0);
  assert.equal((await shopper('/api/products?color[$ne]=x')).status, 200);
});
await test('wishlist toggles', async () => {
  assert.equal((await shopper('/api/wishlist', { method: 'POST', data: { productId: product._id } })).body.products.length, 1);
  assert.equal((await shopper('/api/wishlist', { method: 'POST', data: { productId: product._id } })).body.products.length, 0);
});
await test('cart add, update, remove', async () => {
  const put = (data) => shopper('/api/cart', { method: 'PUT', data: { productId: product._id, ...data } });
  assert.equal((await put({ add: 2 })).body.count, 2);
  assert.equal((await put({ quantity: 3 })).body.count, 3);
  assert.equal((await put({ quantity: 0 })).body.count, 0);
  assert.equal((await put({ add: 1 })).body.count, 1);
});
await test('cross-origin writes are blocked', async () => {
  const r = await shopper('/api/cart', { method: 'PUT', data: { productId: product._id, add: 1 }, headers: { origin: 'https://evil.example' } });
  assert.equal(r.status, 403);
});
await test('checkout validates input and creates an unpaid order', async () => {
  assert.equal((await shopper('/api/orders', { method: 'POST', data: { customer: { name: 'x' }, address } })).status, 400);
  const r = await shopper('/api/orders', { method: 'POST', data: { customer, address } });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  orderNo = r.body.orderNo;
  const o = await Order.findOne({ orderNo }).lean();
  assert.equal(o.paymentStatus, 'unpaid');
  assert.equal(o.hasUnpriced, true);
  assert.equal((await shopper('/api/cart')).body.count, 0);
});
await test('order page is private to the buyer', async () => {
  assert.equal((await shopper(`/order/${orderNo}`)).status, 200);
  assert.equal((await stranger(`/order/${orderNo}`)).status, 404);
});
await test('contact and newsletter', async () => {
  assert.equal((await shopper('/api/enquiries', { method: 'POST', data: { type: 'contact', name: 'E2E Test', phone: '9000000000', message: 'hi' } })).status, 200);
  assert.equal((await shopper('/api/enquiries', { method: 'POST', data: { type: 'newsletter', email: 'e2e@example.com' } })).status, 200);
  assert.equal((await shopper('/api/enquiries', { method: 'POST', data: { type: 'newsletter', email: 'bad' } })).status, 400);
});
await test('admin is protected', async () => {
  for (const p of ['/admin', '/admin/products', '/admin/orders', '/admin/settings', '/admin/enquiries']) {
    const r = await stranger(p);
    assert.ok([307, 303].includes(r.status) || !r.body.includes('Total products'), p);
    assert.ok(!r.body.includes('E2E Test'), `${p} leaks data`);
  }
  assert.equal((await stranger('/api/admin/products', { method: 'POST', data: {} })).status, 401);
  assert.equal((await stranger('/api/admin/login', { method: 'POST', data: { email: process.env.ADMIN_EMAIL, password: 'wrong' } })).status, 401);
});
await test('admin signs in and sees dashboard pages', async () => {
  assert.equal((await admin('/api/admin/login', { method: 'POST', data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })).status, 200);
  for (const p of ['/admin', '/admin/products', '/admin/products/new', `/admin/products/${product._id}`, '/admin/categories', '/admin/orders', '/admin/enquiries', '/admin/settings']) {
    assert.equal((await admin(p)).status, 200, p);
  }
});
await test('admin: category, upload, product create/edit/bulk/delete', async () => {
  assert.equal((await admin('/api/admin/categories', { method: 'POST', data: { name: 'E2E Category' } })).status, 200);
  categoryId = String((await Category.findOne({ slug: 'e2e-category' }))._id);
  assert.equal((await admin(`/api/admin/categories/${categoryId}`, { method: 'PUT', data: { name: 'E2E Renamed' } })).status, 200);

  const png = await sharp({ create: { width: 900, height: 1200, channels: 3, background: '#6e1f3c' } }).png().toBuffer();
  const form = new FormData();
  form.append('files', new Blob([png], { type: 'image/png' }), 'a.png');
  const up = await admin('/api/admin/upload', { method: 'POST', form });
  assert.equal(up.status, 200, JSON.stringify(up.body));
  uploaded = up.body.images;
  const bad = new FormData();
  bad.append('files', new Blob(['not an image']), 'a.png');
  assert.equal((await admin('/api/admin/upload', { method: 'POST', form: bad })).status, 400);

  const made = await admin('/api/admin/products', { method: 'POST', data: { name: 'E2E Saree', code: 'E2E-1', images: up.body.images, categories: [categoryId] } });
  assert.equal(made.status, 200, JSON.stringify(made.body));
  tempId = made.body.id;
  const edit = (data) => admin(`/api/admin/products/${tempId}`, { method: 'PUT', data });
  assert.equal((await edit({ price: 2000, discountPrice: 2500 })).status, 400);
  assert.equal((await edit({ price: 2000, discountPrice: 1500, isBestSeller: true })).status, 200);
  assert.equal((await shopper('/api/products?min=1400&max=1600')).body.items[0].code, 'E2E-1');
  assert.equal((await shopper('/api/products?sort=price_asc')).body.items[0].code, 'E2E-1');
  const bulk = await admin('/api/admin/products/bulk', { method: 'POST', data: { ids: [tempId], changes: { fabric: 'E2E Fabric', availability: 'out_of_stock' } } });
  assert.equal(bulk.body.updated, 1, JSON.stringify(bulk.body));
  assert.equal((await shopper('/api/products?fabric=E2E%20Fabric')).body.total, 1);
  assert.equal((await shopper('/api/cart', { method: 'PUT', data: { productId: tempId, add: 1 } })).status, 409);
  assert.equal((await admin(`/api/admin/categories/${categoryId}`, { method: 'DELETE' })).status, 200);
  assert.equal((await Product.findById(tempId).lean()).categories.length, 0);
  assert.equal((await admin(`/api/admin/products/${tempId}`, { method: 'DELETE' })).status, 200);
  assert.equal(await Product.countDocuments(), initialCount);
});
await test('admin: order status drives sales; settings save', async () => {
  const o = await Order.findOne({ orderNo });
  assert.equal((await admin(`/api/admin/orders/${o._id}`, { method: 'PATCH', data: { total: 1234, status: 'completed' } })).status, 200);
  assert.equal((await Order.findById(o._id)).total, 1234);
  const save = (extra) => admin('/api/admin/settings', { method: 'PUT', data: { ...settingsBefore, ...extra } });
  assert.equal((await save({ whatsapp: '123' })).status, 400);
  assert.equal((await save({ whatsapp: '919000000000' })).status, 200);
});

// Cleanup (the temporary upload is removed too)
const visitor = shopper && (await Order.findOne({ orderNo }).lean())?.visitorId;
const orders = await Order.find({ 'customer.name': 'E2E Test', createdAt: { $gte: started } }).select('_id');
await OrderItem.deleteMany({ order: { $in: orders } });
await Order.deleteMany({ _id: { $in: orders } });
if (visitor) await Promise.all([Cart.deleteMany({ visitorId: visitor }), Wishlist.deleteMany({ visitorId: visitor })]);
await Enquiry.deleteMany({ createdAt: { $gte: started }, $or: [{ name: 'E2E Test' }, { email: 'e2e@example.com' }] });
await Product.deleteMany({ code: 'E2E-1' });
await Category.deleteMany({ slug: 'e2e-category' });
if (settingsBefore) await Setting.replaceOne({ key: 'store' }, settingsBefore);
for (const { key } of uploaded) for (const s of [400, 800, 1200]) await fs.rm(path.join(mediaDir(), `${key}-${s}.webp`), { force: true });
await mongoose.disconnect();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
