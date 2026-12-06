import { useRef } from 'react';
import { useStep } from './useStep';
import Bars from './parts/Bars';

// Slide 35: the top two logits, one bf16 rounding step apart (19.125 vs 19.0).
// Step 1 shows the same pair rounded the other way (illustrative), which flips the winner.

const REAL = [
  { label: 'allows', value: 19.125 },
  { label: 'index', value: 19.0 },
];
const FLIPPED = [
  { label: 'allows', value: 19.0 },
  { label: 'index', value: 19.125 },
];

export default function NearTie() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);
  const data = step >= 1 ? FLIPPED : REAL;

  return (
    <div ref={ref} className="flex flex-col items-start">
      <Bars data={data} min={18.5} max={19.25} height={380} barWidth={160} gap={64} values />
      <p className="mt-6 text-small text-ink-muted">{step >= 1 ? 'Rounded the other way (illustration)' : 'Logits for the next token'}. Axis starts at 18.5.</p>
    </div>
  );
}
