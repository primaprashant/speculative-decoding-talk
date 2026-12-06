import { motion } from 'motion/react';

// Vertical probability bars. The big model's p is ink, the small model's q is accent.

export type Bar = { label: string; value: number };

const fill = { ink: 'bg-ink', accent: 'bg-accent', muted: 'bg-rule-strong' };

interface Props {
  data: Bar[];
  color?: keyof typeof fill;
  /** Pixel height of a bar with value `max`. */
  height?: number;
  max?: number;
  /** Value at the bottom of the bars; above 0 only with a labelled axis. */
  min?: number;
  barWidth?: number;
  /** Which bars get a token label underneath. */
  labels?: 'all' | 'top' | 'none';
  values?: boolean;
  show?: boolean;
  gap?: number;
}

export default function Bars({ data, color = 'ink', height = 160, max = 1, min = 0, barWidth = 56, labels = 'all', values = false, show = true, gap = 24 }: Props) {
  const top = Math.max(...data.map((bar) => bar.value));
  return (
    <div className="flex flex-col items-start">
      <div className="flex items-end" style={{ gap }}>
        {data.map((bar) => (
          <div key={bar.label} className="flex flex-col items-center" style={{ minWidth: barWidth }}>
            {values && <span className="text-small tabular-nums">{bar.value <= 1 ? bar.value.toFixed(2) : Number.isInteger(bar.value) ? bar.value.toFixed(1) : bar.value}</span>}
            <motion.div
              className={fill[color]}
              style={{ width: barWidth }}
              initial={false}
              animate={{ height: show ? ((bar.value - min) / (max - min)) * height : 0 }}
              transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
            />
          </div>
        ))}
      </div>
      <div className="h-[2px] self-stretch bg-rule-strong" />
      {labels !== 'none' && (
        <div className="flex" style={{ gap }}>
          {data.map((bar) => (
            <span key={bar.label} className="mt-2 flex justify-center text-small whitespace-nowrap" style={{ width: barWidth }}>
              {labels === 'all' || bar.value === top ? bar.label.trim() : ' '}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
