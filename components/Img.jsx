import { mediaUrl, srcSet } from '@/lib/constants';

// Responsive, lazy by default. `priority` is for above-the-fold images.
export default function Img({ image, alt, sizes = '(max-width: 640px) 50vw, 25vw', className = '', priority = false }) {
  if (!image?.key) return <div className={`bg-sand ${className}`} role="img" aria-label={alt} />;
  return (
    <img src={mediaUrl(image)} srcSet={srcSet(image)} sizes={sizes} alt={alt} width={image.width} height={image.height}
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" className={className} />
  );
}
