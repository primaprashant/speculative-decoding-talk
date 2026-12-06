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
  barWidth?: number;
  /** Which bars get a token label underneath. */
  labels?: 'all' | 'top' | 'none';
  values?: boolean;
  show?: boolean;
  gap?: number;
}

export default function Bars({ data, color = 'ink', height = 160, max = 1, barWidth = 56, labels = 'all', values = false, show = true, gap = 24 }: Props) {
  const top = Math.max(...data.map((bar) => bar.value));
  return (
    <div className="flex items-end" style={{ gap }}>
      {data.map((bar) => (
        <div key={bar.label} className="flex flex-col items-center" style={{ minWidth: barWidth }}>
          {values && <span className="text-small tabular-nums text-ink-muted">{bar.value.toFixed(2)}</span>}
          <motion.div
            className={fill[color]}
            style={{ width: barWidth }}
            initial={false}
            animate={{ height: show ? (bar.value / max) * height : 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
          />
          <span className="mt-2 text-small whitespace-nowrap">
            {labels === 'all' || (labels === 'top' && bar.value === top) ? bar.label : ' '}
          </span>
        </div>
      ))}
    </div>
  );
}
