// Tokens-per-second scale from 0 to 40 with the 19 tokens/s limit (slides 2 and 3).
// One bar for a measured speed.

export const LIMIT = 19;
const MAX = 40;

interface Props {
  value: number;
  /** Shown above the start of the bar. */
  label?: string;
  width: number;
}

const at = (v: number) => ({ left: `${(v / MAX) * 100}%` });

export default function SpeedScale({ value, label, width }: Props) {
  return (
    <div className="relative text-small tabular-nums" style={{ width }}>
      <div className="relative h-[42px]">
        {label && (
          <span className="absolute left-0">
            {label}
          </span>
        )}
        <span className="absolute -translate-x-1/2" style={at(LIMIT)}>
          limit
        </span>
      </div>
      <div className="flex h-[48px] items-center gap-4">
        <div className="h-[36px] bg-ink" style={{ width: `${(value / MAX) * 100}%` }} />
        <span className="font-bold">{value.toFixed(1)}</span>
      </div>
      <div className="h-[2px] bg-rule-strong" />
      <div className="relative h-[42px] text-ink-muted">
        <span className="absolute left-0">0</span>
        <span className="absolute -translate-x-1/2" style={at(LIMIT)}>
          {LIMIT}
        </span>
        <span className="absolute right-0">{MAX} tokens/s</span>
      </div>
      <div className="absolute top-[42px] h-[50px] w-[2px] -translate-x-1/2 bg-ink" style={at(LIMIT)} />
    </div>
  );
}
