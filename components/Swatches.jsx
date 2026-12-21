import { COLORS } from '@/lib/constants';

export default function Swatches({ colors = [] }) {
  return (
    <span className="flex gap-1.5">
      {colors.map((c) => <span key={c} title={c} role="img" aria-label={c} className="size-3.5 rounded-full ring-1 ring-black/15" style={{ background: COLORS[c] }} />)}
    </span>
  );
}
