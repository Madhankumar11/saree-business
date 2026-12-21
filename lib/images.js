import crypto from 'node:crypto';
import sharp from 'sharp';
import { connectDB } from './db.js';
import { Media } from './models.js';

// Content-addressed: the same photo uploaded twice is stored once.
export async function saveImage(buffer) {
  const key = crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 20);
  const meta = await sharp(buffer).metadata();
  if (!['jpeg', 'png', 'webp'].includes(meta.format)) throw new Error('Only JPEG, PNG or WebP images are allowed.');
  await connectDB();
  let width, height;
  for (const size of [400, 800, 1200]) {
    const { data, info } = await sharp(buffer).rotate().resize({ width: size, withoutEnlargement: true })
      .webp({ quality: size === 400 ? 76 : 82 }).toBuffer({ resolveWithObject: true });
    await Media.updateOne({ name: `${key}-${size}.webp` }, { data }, { upsert: true });
    width = info.width;
    height = info.height;
  }
  return { key, width, height };
}
