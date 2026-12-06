import { useRef } from 'react';
import { ODDS } from '../data/example';
import { useStep } from './useStep';
import OddsBars from './parts/OddsBars';
import OddsLegend, { P, Q } from './parts/OddsLegend';

// Slide 34: greedy p and q are one-hot (0 or 1); step 1 turns them into the real odds from slide 30.

const top = (key: 'p' | 'q') => ODDS.reduce((a, b) => (b[key] > a[key] ? b : a)).label;

export default function OneHotToReal() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);
  const real = step >= 1;
  const value = (label: string, key: 'p' | 'q', v: number) => (real ? v : label === top(key) ? 1 : 0);

  const columns = ODDS.map(({ label, p, q }) => ({
    label,
    segments: [
      { id: 'p', slot: 0 as const, from: 0, size: value(label, 'p', p), fill: 'ink' as const },
      { id: 'q', slot: 1 as const, from: 0, size: value(label, 'q', q), fill: 'accent' as const },
    ],
  }));

  return (
    <div ref={ref} className="flex items-end gap-20">
      <OddsBars columns={columns} slots={2} scale={200} max={1} bar={40} columnWidth={200} />
      <div className="mb-14 text-body">
        <p>{real ? 'Sampling: the real p and q' : 'Greedy: every bar is 0 or 1'}</p>
        <div className="mt-4">
          <OddsLegend entries={[P, Q]} />
        </div>
      </div>
    </div>
  );
}
