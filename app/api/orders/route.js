import crypto from 'node:crypto';
import { route, body, text, objectId, visitorId, rateLimit, ApiError } from '@/lib/api';
import { Cart, Order, OrderItem, Product } from '@/lib/models';
import { totals, clampQty } from '@/lib/shop';
import { finalPrice } from '@/lib/constants';

export const POST = route(async (request) => {
  rateLimit(request, 'order', 15);
  const data = await body(request);
  const c = data.customer || {};
  const a = data.address || {};
  const customer = { name: text(c.name, 80), phone: text(c.phone, 20).replace(/[\s-]/g, ''), email: text(c.email, 120) };
  const address = { line1: text(a.line1), line2: text(a.line2), city: text(a.city, 80), state: text(a.state, 80), pincode: text(a.pincode, 10) };
  if (customer.name.length < 2) throw new ApiError('Please enter your name.');
  if (!/^\+?\d{10,15}$/.test(customer.phone)) throw new ApiError('Please enter a valid contact number.');
  if (customer.email && !/^\S+@\S+\.\S+$/.test(customer.email)) throw new ApiError('Please enter a valid email address.');
  if (!address.line1 || !address.city || !address.state) throw new ApiError('Please complete the delivery address.');
  if (!/^\d{6}$/.test(address.pincode)) throw new ApiError('Please enter a 6-digit PIN code.');

  const visitor = await visitorId();
  // Prices always come from the database, never from the browser.
  const requested = data.buyNow
    ? [{ product: objectId(data.buyNow.productId), quantity: clampQty(data.buyNow.quantity) || 1 }]
    : (await Cart.findOne({ visitorId: visitor }).lean())?.items || [];
  const products = await Product.find({ _id: { $in: requested.map((i) => i.product) } }).lean();
  const items = requested
    .map((i) => ({ product: products.find((p) => String(p._id) === String(i.product)), quantity: i.quantity }))
    .filter((i) => i.product);
  if (!items.length) throw new ApiError('Your cart is empty.');
  const soldOut = items.find((i) => i.product.availability === 'out_of_stock');
  if (soldOut) throw new ApiError(`${soldOut.product.name} is sold out. Please remove it to continue.`, 409);

  const { total, hasUnpriced } = totals(items);
  const order = await Order.create({
    orderNo: `ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    visitorId: visitor, customer, address, notes: text(data.notes, 500), total, hasUnpriced,
  });
  await OrderItem.insertMany(items.map(({ product: p, quantity }) => ({
    order: order._id, product: p._id, name: p.name, code: p.code, image: p.images[0], price: finalPrice(p), quantity,
  })));
  if (!data.buyNow) await Cart.updateOne({ visitorId: visitor }, { items: [] });
  return { orderNo: order.orderNo };
});
