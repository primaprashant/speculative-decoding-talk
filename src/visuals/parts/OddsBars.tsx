import { motion } from 'motion/react';

// Probability bars for part 5, one column per token. Each column holds segments that Motion
// moves and resizes between steps: p is ink, q is accent, cut-away parts rule-strong.

export type Segment = {
  id: string;
  /** Which of the two slots in the column: 0 left, 1 right. */
  slot?: 0 | 1;
  /** Probability where the segment starts and how tall it is. */
  from: number;
  size: number;
  fill: 'ink' | 'accent' | 'rule-strong' | 'outline';
  /** Value written above the segment, in its color. */
  label?: string;
};

export type Column = { label: string; segments: Segment[]; note?: string };

const TEXT = { ink: 'text-ink', accent: 'text-accent', 'rule-strong': 'text-ink-muted', outline: 'text-ink' };

const FILL = {
  ink: 'bg-ink',
  accent: 'bg-accent',
  'rule-strong': 'bg-rule-strong',
  outline: 'border-2 border-ink',
};

interface Props {
  columns: Column[];
  /** Pixels per 1.0 of probability. */
  scale?: number;
  /** Probability at the top of the chart. */
  max?: number;
  bar?: number;
  /** One slot per column, or two side by side. */
  slots?: 1 | 2;
  columnWidth?: number;
}

export default function OddsBars({ columns, scale = 420, max = 0.7, bar = 64, slots = 1, columnWidth = 240 }: Props) {
  const height = max * scale;
  return (
    <div className="flex">
      {columns.map((column) => (
        <div key={column.label} className="flex flex-col items-center pt-12" style={{ width: columnWidth }}>
          <div className="relative" style={{ width: bar * slots + (slots - 1) * 8, height }}>
            {column.segments.map((seg) => (
              <motion.div
                key={seg.id}
                className={`absolute ${FILL[seg.fill]}`}
                initial={false}
                animate={{ bottom: seg.from * scale, height: seg.size * scale, left: (seg.slot ?? 0) * (bar + 8) }}
                transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
                style={{ width: bar }}
              >
                {seg.label && (
                  <span className={`absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-small tabular-nums whitespace-nowrap ${TEXT[seg.fill]}`}>
                    {seg.label}
                  </span>
                )}
              </motion.div>
            ))}
          </div>
          <div className="h-[2px] w-full bg-rule-strong" />
          <span className="mt-2 text-small">{column.label}</span>
          {column.note !== undefined && <span className="text-small tabular-nums text-ink-muted">{column.note || ' '}</span>}
        </div>
      ))}
    </div>
  );
}
