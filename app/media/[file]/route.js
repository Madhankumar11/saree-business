import { connectDB } from '@/lib/db';
import { Media } from '@/lib/models';

export async function GET(_request, { params }) {
  const { file } = await params;
  if (!/^[a-f0-9]{20}-(400|800|1200)\.webp$/.test(file)) return new Response('Not found', { status: 404 });
  await connectDB();
  const media = await Media.findOne({ name: file });
  if (!media) return new Response('Not found', { status: 404 });
  // File names are content hashes, so browsers and the CDN can cache them forever.
  return new Response(new Uint8Array(media.data), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' },
  });
}
