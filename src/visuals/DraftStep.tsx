import { useEffect, useRef, useState } from 'react';
import { ROUNDS } from '../data/example';
import { useStep } from './useStep';
import { tokenClass } from './parts/tokens';
import ModelBox from './parts/ModelBox';

// Slide 15: the small model loops k times, quickly, adding one guess per pass (step 1).

const PASS_MS = 250;

export default function DraftStep() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, step } = useStep(ref);
  const { context, guesses } = ROUNDS[0];
  const k = guesses.length;
  const [count, setCount] = useState(0);
  const running = active && step >= 1;

  useEffect(() => {
    setCount(0);
    if (!running) return;
    const timer = setInterval(() => setCount((n) => Math.min(n + 1, k)), PASS_MS);
    return () => clearInterval(timer);
  }, [running, k]);

  return (
    <div ref={ref} className="flex flex-col gap-14">
      <p className="text-body whitespace-pre">
        {context.map((token, i) => (
          <span key={i} className={tokenClass.prompt}>
            {token}
          </span>
        ))}
        {guesses.slice(0, count).map((token, i) => (
          <span key={i} className={tokenClass.guess}>
            {token}
          </span>
        ))}
      </p>
      <div className="flex items-center gap-8">
        <ModelBox kind="small" busy={running && count < k} />
        <p className="text-body tabular-nums">
          {count === k ? `${k} small passes ≈ ${k} × 5 ms` : `${count} small ${count === 1 ? 'pass' : 'passes'}`}
        </p>
      </div>
    </div>
  );
}
