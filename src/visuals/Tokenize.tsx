import { useRef } from 'react';
import { SENTENCE, TOKEN_IDS } from '../data/next-token';
import { useStep } from './useStep';

// Slide 7: the sentence splits at token boundaries (step 1), each token with its id underneath.

// Two balanced rows: "Every morning I brew a cup" and "of coffee with a V60".
const ROWS = [
  [0, 6],
  [6, 12],
];

export default function Tokenize() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);
  const split = step >= 1;

  return (
    <div ref={ref} className="flex flex-col gap-10">
      {ROWS.map(([from, to]) => (
        <div key={from} className="flex transition-[column-gap] duration-200 ease-out" style={{ columnGap: split ? 40 : 0 }}>
          {SENTENCE.slice(from, to).map((token, j) => (
            <div key={j} className="flex flex-col">
              <span className="text-title whitespace-pre">{split || j === 0 ? token.trimStart() : token}</span>
              <span className={`font-mono text-small whitespace-nowrap text-ink-muted ${split ? '' : 'w-0 opacity-0'}`}>
                {TOKEN_IDS[from + j] ?? '[id]'}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
