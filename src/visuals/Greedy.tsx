import { ROUNDS_OF_100 } from '../data/cup-of';

// Slide 21: greedy check. Each model's odds for coffee, tea and milk, top token in bold.
// The small model's top token (milk) is not the big model's (coffee), so milk is rejected. Static.

const SCALE = 5; // px per percentage point
const HEIGHT = 60 * SCALE + 50;

function Chart({ name, model, fill }: { name: string; model: 'p' | 'q'; fill: string }) {
  const top = ROUNDS_OF_100.reduce((a, b) => (b[model] > a[model] ? b : a)).label;
  return (
    <div>
      <p className="mb-6 text-body">
        <span className="font-bold">{name}</span> <span className="text-ink-muted">{model}</span>
      </p>
      <div className="grid grid-cols-[repeat(3,200px)] text-small tabular-nums">
        {ROUNDS_OF_100.map((o) => (
          <div key={o.label} className="flex flex-col items-center justify-end border-b-2 border-rule-strong" style={{ height: HEIGHT }}>
            <span className="mb-1">{(o[model] / 100).toFixed(2)}</span>
            <div className={`w-[100px] ${fill}`} style={{ height: o[model] * SCALE }} />
          </div>
        ))}
        {ROUNDS_OF_100.map(({ label }) => (
          <p key={label} className={`mt-3 text-center text-body ${label === top ? 'font-bold' : 'text-ink-muted'}`}>
            {label}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function Greedy() {
  return (
    <div className="grid grid-cols-2 gap-x-20">
      <Chart name="small model" model="q" fill="bg-accent" />
      <Chart name="big model" model="p" fill="bg-ink" />
    </div>
  );
}
