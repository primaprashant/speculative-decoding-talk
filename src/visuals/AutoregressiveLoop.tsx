import { useEffect, useRef, useState } from 'react';
import { PREDICTIONS, SENTENCE } from '../data/next-token';
import { useStep } from './useStep';
import { tokenClass } from './parts/tokens';
import Bars from './parts/Bars';
import ModelBox from './parts/ModelBox';

// Slide 8: one full pass of the big model per token, slow and repetitive on purpose.
// Each pass: the model reads the text, bars show the next-token odds, the top token joins the text.

const PROMPT = 3; // "Every morning I"
const PHASE_MS = [600, 700, 500]; // read, show odds, append
const START = { length: PROMPT, phase: 0 };

export default function AutoregressiveLoop() {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useStep(ref);
  const [state, setState] = useState(START);

  useEffect(() => {
    if (!active) {
      setState(START);
      return;
    }
    const { length, phase } = state;
    const done = phase === 2 && length + 1 === SENTENCE.length;
    const timer = setTimeout(
      () => setState(done ? START : phase < 2 ? { length, phase: phase + 1 } : { length: length + 1, phase: 0 }),
      done ? 2500 : PHASE_MS[phase],
    );
    return () => clearTimeout(timer);
  }, [active, state]);

  const { length, phase } = state;
  const shown = phase === 2 ? length + 1 : length;
  const odds = PREDICTIONS[length - 1];

  return (
    <div ref={ref} className="flex flex-col gap-12">
      <p className="text-body whitespace-pre">
        {SENTENCE.slice(0, shown).map((token, i) => (
          <span key={i} className={tokenClass[i < PROMPT ? 'prompt' : 'big']}>
            {token}
          </span>
        ))}
      </p>
      <div className="flex items-start gap-20">
        <ModelBox kind="big" busy={phase === 0}>
          <span className="text-small tabular-nums text-ink-muted">pass {length - PROMPT + 1}</span>
        </ModelBox>
        <div className="flex h-[244px] items-end">
          <Bars data={odds} height={240} barWidth={64} show={phase >= 1} />
        </div>
      </div>
    </div>
  );
}
