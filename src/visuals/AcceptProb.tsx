import { useRef } from 'react';
import { ODDS } from '../data/example';
import { useStep } from './useStep';
import OddsBars from './parts/OddsBars';

// Slide 31: accept a guess with probability min(1, p/q). Step 1 cuts q down to p:
// nothing for V60, most of "machine" (the cut part turns rule-strong).

const CASES = [
  { label: 'V60', text: ['p/q = 0.50 / 0.30, more than 1.', 'Always accept.'] },
  { label: 'machine', text: ['p/q = 0.10 / 0.40 = 0.25.', 'Accept 1 time in 4.'] },
];

export default function AcceptProb() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);

  return (
    <div ref={ref} className="grid grid-cols-2 gap-x-20">
      {CASES.map(({ label, text }) => {
        const { p, q } = ODDS.find((o) => o.label === label)!;
        const kept = Math.min(p, q);
        const cut = step >= 1;
        const segments = [
          { id: 'p', slot: 0 as const, from: 0, size: p, fill: 'ink' as const, label: p.toFixed(2) },
          { id: 'q', slot: 1 as const, from: 0, size: cut ? kept : q, fill: 'accent' as const, label: q > p && !cut ? q.toFixed(2) : q <= p ? q.toFixed(2) : undefined },
          { id: 'cut', slot: 1 as const, from: kept, size: q - kept, fill: (cut ? 'rule-strong' : 'accent') as 'rule-strong' | 'accent', label: cut && q > p ? `${q.toFixed(2)}, cut to ${p.toFixed(2)}` : undefined },
        ];
        return (
          <div key={label} className="flex flex-col items-start">
            <OddsBars columns={[{ label, segments }]} slots={2} bar={80} max={0.5} columnWidth={240} />
            <p className="mt-6 text-body">
              {text[0]}
              <br />
              {text[1]}
            </p>
          </div>
        );
      })}
    </div>
  );
}
