import fs from 'node:fs/promises';
import path from 'node:path';
import { mediaDir } from '@/lib/images';

export async function GET(_request, { params }) {
  const { file } = await params;
  if (!/^[a-f0-9]{20}-(400|800|1200)\.webp$/.test(file)) return new Response('Not found', { status: 404 });
  try {
    const data = await fs.readFile(path.join(/* turbopackIgnore: true */ mediaDir(), file));
    return new Response(data, { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
