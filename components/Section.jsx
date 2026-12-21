import Link from 'next/link';
import Icon from './Icon';

export default function Section({ eyebrow, title, href, linkLabel = 'View all', className = '', dark = false, children }) {
  return (
    <section className={`py-14 sm:py-20 ${dark ? 'bg-plum text-ivory' : ''} ${className}`}>
      <div className="wrap">
        <div className="reveal mb-9 text-center">
          {eyebrow && <p className={`eyebrow ${dark ? '!text-gold-soft' : ''}`}>{eyebrow}</p>}
          <h2 className={`mt-2 text-4xl sm:text-5xl ${dark ? 'text-ivory' : 'text-plum'}`}>{title}</h2>
          <span className="mx-auto mt-4 block h-px w-12 bg-gold" />
        </div>
        {children}
        {href && <div className="mt-9 text-center"><Link href={href} className="btn btn-outline">{linkLabel} <Icon name="arrow" className="size-4" /></Link></div>}
      </div>
    </section>
  );
}
