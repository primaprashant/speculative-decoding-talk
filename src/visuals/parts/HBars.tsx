import type { Odds } from '../../data/cup-of';

// Horizontal probability bars: token, bar, value. Ink for the big model's p, accent for the
// small model's q. `mark` bolds one token's label, e.g. the guess being checked.

interface Props {
  data: Odds;
  /** Bar length in px for probability 1. */
  width: number;
  /** Row height in px. */
  row?: number;
  digits?: number;
  color?: 'ink' | 'accent';
  mark?: string;
  className?: string;
}

export default function HBars({ data, width, row = 42, digits = 2, color = 'ink', mark, className = 'text-small' }: Props) {
  return (
    <div className={`grid grid-cols-[auto_auto_1fr] items-center gap-x-3 tabular-nums ${className}`} style={{ lineHeight: `${row}px` }}>
      {data.map(({ label, value }) => (
        <div key={label} className="contents">
          <span className={`text-right ${label === mark ? 'font-bold' : ''}`}>{label}</span>
          <div className={color === 'ink' ? 'bg-ink' : 'bg-accent'} style={{ width: Math.max(2, value * width), height: Math.round(row * 0.55) }} />
          <span>{value.toFixed(digits)}</span>
        </div>
      ))}
    </div>
  );
}
