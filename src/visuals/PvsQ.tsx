import { useRef } from 'react';
import { ODDS } from '../data/example';
import { useStep } from './useStep';
import OddsBars from './parts/OddsBars';
import OddsLegend, { P, Q } from './parts/OddsLegend';

// Slide 30: the big model's p, then the small model's q beside it on the same axis (step 1).

export default function PvsQ() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);
  const columns = ODDS.map(({ label, p, q }) => ({
    label,
    segments: [
      { id: 'p', slot: 0 as const, from: 0, size: p, fill: 'ink' as const, label: p.toFixed(2) },
      { id: 'q', slot: 1 as const, from: 0, size: step >= 1 ? q : 0, fill: 'accent' as const, label: step >= 1 ? q.toFixed(2) : undefined },
    ],
  }));

  return (
    <div ref={ref} className="flex items-end gap-20">
      <OddsBars columns={columns} slots={2} />
      <div className="mb-24">
        <OddsLegend entries={[P, { ...Q, show: step >= 1 }]} />
      </div>
    </div>
  );
}
