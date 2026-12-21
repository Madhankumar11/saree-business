import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

export const mediaDir = () => path.resolve(/* turbopackIgnore: true */ process.env.MEDIA_DIR || 'storage/media');

// Content-addressed: the same photo uploaded twice is stored once.
export async function saveImage(buffer) {
  const key = crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 20);
  const meta = await sharp(buffer).metadata();
  if (!['jpeg', 'png', 'webp'].includes(meta.format)) throw new Error('Only JPEG, PNG or WebP images are allowed.');
  await fs.mkdir(mediaDir(), { recursive: true });
  let width, height;
  for (const size of [400, 800, 1200]) {
    const info = await sharp(buffer).rotate().resize({ width: size, withoutEnlargement: true })
      .webp({ quality: size === 400 ? 76 : 82 }).toFile(path.join(/* turbopackIgnore: true */ mediaDir(), `${key}-${size}.webp`));
    width = info.width;
    height = info.height;
  }
  return { key, width, height };
}
