import { route, ApiError } from '@/lib/api';
import { saveImage } from '@/lib/images';

export const POST = route(async (request) => {
  const files = (await request.formData()).getAll('files').filter((f) => typeof f !== 'string');
  if (!files.length || files.length > 12) throw new ApiError('Choose 1 to 12 images.');
  const images = [];
  for (const file of files) {
    if (file.size > 10 * 1024 * 1024) throw new ApiError(`${file.name} is larger than 10 MB.`);
    try { images.push(await saveImage(Buffer.from(await file.arrayBuffer()))); } catch { throw new ApiError(`${file.name} is not a valid JPEG, PNG or WebP image.`); }
  }
  return { images };
}, { admin: true });
