import { formatPrice } from '@/lib/constants';

export default function Price({ product, className = '' }) {
  const { price, discountPrice } = product;
  if (discountPrice != null) {
    return (
      <p className={className}>
        <span className="font-medium text-maroon">{formatPrice(discountPrice)}</span>{' '}
        <s className="text-muted">{formatPrice(price)}</s>{' '}
        <span className="text-xs text-gold">{Math.round((1 - discountPrice / price) * 100)}% off</span>
      </p>
    );
  }
  return <p className={`${className} ${price == null ? 'text-muted' : 'font-medium text-maroon'}`}>{formatPrice(price)}</p>;
}
