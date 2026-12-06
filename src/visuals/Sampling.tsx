import { useRef } from 'react';
import { NEXT_AFTER, ODDS } from '../data/example';
import { useStep } from './useStep';
import { tokenClass } from './parts/tokens';
import OddsBars from './parts/OddsBars';

// Slide 29: the big model's odds for the next token, and three sampled runs (steps 1-3)
// that land on different bars.

const DRAWS = ['V60', 'Chemex', 'AeroPress']; // illustrative draws

export default function Sampling() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);
  const columns = ODDS.map(({ label, p }) => ({
    label,
    segments: [{ id: 'p', from: 0, size: p, fill: 'ink' as const, label: p.toFixed(2) }],
  }));

  return (
    <div ref={ref} className="grid grid-cols-[960px_1fr] gap-x-20">
      <OddsBars columns={columns} />
      <ol className="flex flex-col gap-8 self-end pb-20 text-body">
        {DRAWS.map((draw, i) => (
          <li key={draw} className={`transition-opacity duration-200 ${step > i ? 'opacity-100' : 'opacity-0'}`}>
            <span className="text-small text-ink-muted">run {i + 1}</span>
            <br />
            <span className={tokenClass.prompt}>…with a </span>
            <span className={tokenClass.big}>{draw}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
