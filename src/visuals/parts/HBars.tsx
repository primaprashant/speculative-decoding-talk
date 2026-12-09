import type { Odds } from '../../data/cup-of';

// Horizontal probability bars: token, bar, value. Ink, since these are the big model's p.

interface Props {
  data: Odds;
  /** Bar length in px for probability 1. */
  width: number;
  /** Row height in px. */
  row?: number;
  digits?: number;
  className?: string;
}

export default function HBars({ data, width, row = 42, digits = 2, className = 'text-small' }: Props) {
  return (
    <div className={`grid grid-cols-[auto_auto_1fr] items-center gap-x-4 tabular-nums ${className}`} style={{ lineHeight: `${row}px` }}>
      {data.map(({ label, value }) => (
        <div key={label} className="contents">
          <span className="text-right">
            {label}
          </span>
          <div className="bg-ink" style={{ width: Math.max(2, value * width), height: Math.round(row * 0.55) }} />
          <span>{value.toFixed(digits)}</span>
        </div>
      ))}
    </div>
  );
}
