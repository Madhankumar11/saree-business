import { route, body, text, objectId, rateLimit, ApiError } from '@/lib/api';
import { Enquiry } from '@/lib/models';

export const POST = route(async (request) => {
  rateLimit(request, 'enquiry', 30);
  const d = await body(request);
  const type = ['whatsapp', 'contact', 'newsletter'].includes(d.type) ? d.type : 'contact';
  const doc = { type, name: text(d.name, 80), phone: text(d.phone, 20), email: text(d.email, 120).toLowerCase(), message: text(d.message, 1500) };
  if (doc.email && !/^\S+@\S+\.\S+$/.test(doc.email)) throw new ApiError('Please enter a valid email address.');
  if (type === 'newsletter') {
    if (!doc.email) throw new ApiError('Please enter your email address.');
    await Enquiry.updateOne({ type, email: doc.email }, { $setOnInsert: doc }, { upsert: true });
    return { ok: true };
  }
  if (type === 'contact' && (!doc.name || !doc.message || !(doc.phone || doc.email))) throw new ApiError('Please add your name, a message and a phone or email.');
  if (type === 'whatsapp') doc.product = objectId(d.productId);
  await Enquiry.create(doc);
  return { ok: true };
});
