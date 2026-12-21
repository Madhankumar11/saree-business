import { route, body, text, ApiError } from '@/lib/api';
import { Setting } from '@/lib/models';
import { images } from '@/lib/admin-input';

export const PUT = route(async (request) => {
  const d = await body(request);
  const set = {};
  for (const [k, max] of [['brandName', 60], ['tagline', 120], ['phone', 30], ['email', 120], ['address', 300], ['about', 3000], ['instagram', 200], ['facebook', 200]]) set[k] = text(d[k], max);
  if (!set.brandName) throw new ApiError('Brand name is required.');
  for (const k of ['instagram', 'facebook']) if (set[k] && !set[k].startsWith('https://')) throw new ApiError(`The ${k} link must start with https://`);
  set.whatsapp = text(d.whatsapp, 20).replace(/\D/g, '');
  if (set.whatsapp && (set.whatsapp.length < 11 || set.whatsapp.length > 15)) throw new ApiError('WhatsApp number must include the country code, e.g. 919876543210.');
  set.heroImages = images(d.heroImages).slice(0, 5);
  set.galleryImages = images(d.galleryImages).slice(0, 12);
  set.testimonials = (d.testimonials || []).map((t) => ({ name: text(t.name, 60), text: text(t.text, 500) })).filter((t) => t.name && t.text).slice(0, 9);
  await Setting.updateOne({ key: 'store' }, set, { upsert: true });
}, { admin: true });
