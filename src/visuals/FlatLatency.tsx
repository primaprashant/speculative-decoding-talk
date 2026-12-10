// Slide 10: time per forward pass barely changes with the number of tokens fed in,
// against the cost if each token needed its own pass. Static.

// Measured December 2026, median of 30 passes. Sources in docs/talk/numbers.md.
const measured: [number, number][] = [
  [1, 68.0],
  [2, 67.2],
  [4, 67.4],
  [8, 69.3],
  [16, 84.5],
];
const labelled = [1, 8, 16];
const ONE = measured[0][1]; // one token, one pass
const AT_8 = measured[3][1];
const reference: [number, number][] = [
  [1, ONE],
  [16, ONE * 16],
];
const xTicks = [1, 2, 4, 8, 16];
const yTicks = [0, 250, 500, 750, 1000];

// Plot area in SVG px (rendered 1:1). `bottom` is y = 0; the x axis sits AXIS_GAP below it
// so the value labels fit under the measured line.
const W = 1600;
const H = 672;
const plot = { left: 110, right: 1550, top: 14, bottom: 555 };
const AXIS_GAP = 20;
const axisY = plot.bottom + AXIS_GAP;
const X_MAX = 16;
const Y_MAX = 1150;

const px = (x: number) => plot.left + (x / X_MAX) * (plot.right - plot.left);
const py = (y: number) => plot.bottom - (y / Y_MAX) * (plot.bottom - plot.top);
const path = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${px(x)},${py(y)}`).join(' ');

const muted = 'var(--color-ink-muted)';

export default function FlatLatency() {
  return (
    <div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="text-small">
        <text x={plot.left + 20} y={plot.top + 22} fill={muted}>
          ms per pass
        </text>
        {yTicks.map((y) => (
          <text key={y} x={plot.left - 20} y={py(y) + 10} textAnchor="end" fill={muted} className="tabular-nums">
            {y}
          </text>
        ))}
        {xTicks.map((x) => (
          <text key={x} x={px(x)} y={axisY + 42} textAnchor="middle" fill={muted} className="tabular-nums">
            {x}
          </text>
        ))}
        <text x={plot.right} y={axisY + 86} textAnchor="end" fill={muted}>
          tokens in one pass
        </text>
        <text x={0} y={axisY + 86} fill={muted}>
          Qwen3-4B bf16 on an Apple M5, 300-token context.
        </text>
        <path d={`M${plot.left},${plot.top} V${axisY} H${plot.right}`} fill="none" stroke="var(--color-rule-strong)" strokeWidth={2} />

        <g>
          <path d={path(reference)} fill="none" stroke="var(--color-rule-strong)" strokeWidth={3} strokeDasharray="12 10" />
          <text x={px(10.5)} y={py(560)} fill={muted}>
            if each token cost a full pass
          </text>
          {/* At 8 tokens: one pass vs eight separate passes. */}
          <line x1={px(8)} x2={px(8)} y1={py(AT_8) - 14} y2={py(ONE * 8) + 14} stroke="var(--color-ink)" strokeWidth={2} />
          <circle cx={px(8)} cy={py(ONE * 8)} r={6} fill="var(--color-rule-strong)" />
          <text x={px(8) - 20} y={py(ONE * 8) + 10} textAnchor="end" fill={muted} className="tabular-nums">
            {Math.round(ONE * 8)}
          </text>
        </g>

        <path d={path(measured)} fill="none" stroke="var(--color-ink)" strokeWidth={3} />
        {measured.map(([x, y]) => (
          <g key={x}>
            <circle cx={px(x)} cy={py(y)} r={6} fill="var(--color-ink)" />
            {labelled.includes(x) && (
              <text x={px(x)} y={py(y) + 36} textAnchor="middle" fill="var(--color-ink)" className="tabular-nums">
                {y.toFixed(1)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
