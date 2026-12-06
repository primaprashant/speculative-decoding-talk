import { useRef } from 'react';
import { ODDS } from '../data/example';
import { useStep } from './useStep';
import OddsBars from './parts/OddsBars';
import OddsLegend, { Q } from './parts/OddsLegend';

// Slide 32: where p (outline) sticks out above q (accent), that part is the leftover (step 1).
// Step 2: the leftover pieces drop to the axis and rescale to add up to 1.

const TOTAL = ODDS.reduce((sum, { p, q }) => sum + Math.max(p - q, 0), 0); // 0.30

export default function Leftover() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);

  const columns = ODDS.map(({ label, p, q }) => {
    const left = Math.max(p - q, 0);
    const scaled = left / TOTAL;
    return {
      label,
      note: step === 1 ? left.toFixed(2) : step >= 2 ? scaled.toFixed(2) : '',
      segments:
        step < 2
          ? [
              { id: 'q', from: 0, size: q, fill: 'accent' as const },
              { id: 'p', from: 0, size: p, fill: 'outline' as const },
              { id: 'left', from: Math.min(p, q), size: step >= 1 ? left : 0, fill: 'ink' as const },
            ]
          : [{ id: 'left', from: 0, size: scaled, fill: 'ink' as const }],
    };
  });

  return (
    <div ref={ref} className="flex items-end gap-20">
      <OddsBars columns={columns} />
      <div className="mb-24">
        <OddsLegend
          entries={[
            { swatch: 'outline', text: 'p, big model', show: step < 2 },
            { ...Q, show: step < 2 },
            { swatch: 'leftover', text: step >= 2 ? 'leftover, rescaled to add up to 1' : `leftover, ${TOTAL.toFixed(2)} in total`, show: step >= 1 },
          ]}
        />
      </div>
    </div>
  );
}
