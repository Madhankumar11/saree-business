const P = {
  search: 'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm10 2-4.35-4.35',
  heart: 'M12 20.5s-8.5-5-8.5-11.2A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.5 2.9c0 6.2-8.5 11.2-8.5 11.2Z',
  bag: 'M5 8h14l-1 13H6L5 8Zm4 2V6a3 3 0 0 1 6 0v4',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5 5 19',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  left: 'm15 5-7 7 7 7',
  right: 'm9 5 7 7-7 7',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  shield: 'M12 3 4 6v6c0 5 3.5 7.8 8 9 4.5-1.2 8-4 8-9V6l-8-3Zm-3.5 9 2.5 2.5 4.5-5',
  weave: 'M4 8h16M4 16h16M8 4v16M16 4v16',
  chat: 'M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z',
  gift: 'M4 11h16v10H4V11Zm-1-4h18v4H3V7Zm9 0v14m0-14S10 3 8 4s0 3 4 3Zm0 0s2-4 4-3 0 3-4 3Z',
};
export default function Icon({ name, className = 'size-5', filled = false }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}
export function Logo({ name, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 font-serif text-xl uppercase tracking-[0.12em] ${className}`}>
      <svg viewBox="0 0 24 24" className="size-6 shrink-0 text-gold-soft" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <path d="M12 2c3 3 3 6 0 9-3-3-3-6 0-9Zm0 9v11M12 14c-2-3-5-3.5-8-2 2 3 5 3.5 8 2Zm0 0c2-3 5-3.5 8-2-2 3-5 3.5-8 2Z" />
      </svg>
      <span className="truncate">{name}</span>
    </span>
  );
}
