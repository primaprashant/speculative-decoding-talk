// Thumbnail of the slide 10 chart for checkpoints: measured time per pass stays flat from
// 1 to 8 tokens, while one pass per token would rise to 8x. Static.

const W = 440;
const H = 220;
const pad = { left: 4, right: 110, top: 16, bottom: 44 };
const MAX = 69.3 * 8;

const x = (n: number) => pad.left + ((n - 1) / 7) * (W - pad.left - pad.right);
const y = (ms: number) => H - pad.bottom - (ms / MAX) * (H - pad.top - pad.bottom);
const muted = 'var(--color-ink-muted)';

export default function MiniFlat() {
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="overflow-visible text-small">
      <path d={`M${x(1)},${H - pad.bottom + 8} H${x(8)}`} stroke="var(--color-rule-strong)" strokeWidth={2} />
      <text x={x(1)} y={H - 4} fill={muted}>
        1
      </text>
      <text x={x(8)} y={H - 4} textAnchor="middle" fill={muted}>
        8 tokens
      </text>
      <path d={`M${x(1)},${y(69.3)} L${x(8)},${y(MAX)}`} stroke="var(--color-rule-strong)" strokeWidth={3} strokeDasharray="12 10" fill="none" />
      <path d={`M${x(1)},${y(69.3)} L${x(8)},${y(70.3)}`} stroke="var(--color-ink)" strokeWidth={4} fill="none" />
      <text x={x(8) + 16} y={y(MAX) + 10} fill={muted} className="tabular-nums">
        554 ms
      </text>
      <text x={x(8) + 16} y={y(70.3) + 10} fill="var(--color-ink)" className="tabular-nums">
        70 ms
      </text>
    </svg>
  );
}
