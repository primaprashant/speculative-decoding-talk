import { KS, PLACEHOLDER, SWEEP } from '../data/k-sweep';

// Slide 40: speed-up against k, one line per text type, each labelled at its end with its best k marked.
// The 1.0x line is dashed; below it is slower than plain decoding.

const W = 960;
const H = 560;
const PAD = { left: 70, right: 360, top: 20, bottom: 100 };
const MAX_K = 8;
const MAX_Y = 4.5;

const x = (k: number) => PAD.left + ((k - 1) / (MAX_K - 1)) * (W - PAD.left - PAD.right);
const y = (s: number) => PAD.top + (1 - s / MAX_Y) * (H - PAD.top - PAD.bottom);

export default function SpeedupVsK() {
  return (
    <div className="relative">
      <svg width={W} height={H} className="overflow-visible">
        <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--color-rule-strong)" strokeWidth={2} />
        <line x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom} stroke="var(--color-rule-strong)" strokeWidth={2} />
        <line x1={PAD.left} x2={W - PAD.right} y1={y(1)} y2={y(1)} stroke="var(--color-rule-strong)" strokeWidth={2} strokeDasharray="8 8" />
        <text x={PAD.left + 12} y={y(1) + 36} className="text-small" fill="var(--color-ink-muted)">
          slower
        </text>
        {[1, 2, 3, 4].map((s) => (
          <text key={s} x={PAD.left - 16} y={y(s) + 10} textAnchor="end" className="text-small" fill="var(--color-ink-muted)">
            {s}×
          </text>
        ))}
        {KS.map((k) => (
          <text key={k} x={x(k)} y={H - PAD.bottom + 40} textAnchor="middle" className="text-small" fill="var(--color-ink-muted)">
            {k}
          </text>
        ))}
        <text x={W - PAD.right} y={H - 2} textAnchor="end" className="text-small" fill="var(--color-ink-muted)">
          k, guesses per round
        </text>
        {SWEEP.map(({ name, speedup }) => {
          const best = speedup.indexOf(Math.max(...speedup));
          const end = speedup[speedup.length - 1];
          return (
            <g key={name}>
              <polyline points={speedup.map((s, i) => `${x(KS[i])},${y(s)}`).join(' ')} fill="none" stroke="var(--color-accent)" strokeWidth={3} />
              <circle cx={x(KS[best])} cy={y(speedup[best])} r={7} fill="var(--color-accent)" />
              <text x={W - PAD.right + 16} y={y(end) + 10} className="text-small" fill="var(--color-ink)">
                {name}, best k = {KS[best]}
              </text>
            </g>
          );
        })}
      </svg>
      {PLACEHOLDER && <p className="absolute top-0 right-0 text-small text-ink-muted">[placeholder data]</p>}
    </div>
  );
}
