import { useRef } from 'react';
import { ODDS } from '../data/example';
import { useStep } from './useStep';
import OddsBars from './parts/OddsBars';
import OddsLegend from './parts/OddsLegend';

// Slide 33: kept guesses min(p, q) (accent, step 1) plus the leftover (ink, step 2)
// stack up to exactly the outline of p, for every token.

const ACCEPT = ODDS.reduce((sum, { p, q }) => sum + Math.min(p, q), 0); // 0.70
const REJECT = 1 - ACCEPT; // 0.30

export default function AddUp() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);

  const columns = ODDS.map(({ label, p, q }) => {
    const kept = Math.min(p, q);
    return {
      label,
      note: step >= 2 ? `${kept.toFixed(2)} + ${(p - kept).toFixed(2)}` : '',
      segments: [
        { id: 'kept', from: 0, size: step >= 1 ? kept : 0, fill: 'accent' as const },
        { id: 'left', from: step >= 2 ? kept : p + 0.15, size: step >= 2 ? p - kept : 0, fill: 'ink' as const },
        { id: 'p', from: 0, size: p, fill: 'outline' as const, label: `p = ${p.toFixed(2)}` },
      ],
    };
  });

  return (
    <div ref={ref} className="flex items-end gap-20">
      <OddsBars columns={columns} />
      <div className="mb-24">
        <OddsLegend
          entries={[
            { swatch: 'outline', text: 'p, big model' },
            { swatch: 'q', text: `kept guesses, ${ACCEPT.toFixed(2)} in total: how often a guess is accepted`, show: step >= 1 },
            { swatch: 'leftover', text: `leftover, ${REJECT.toFixed(2)} in total: how often it’s rejected`, show: step >= 2 },
          ]}
        />
      </div>
    </div>
  );
}
