import { useRef } from 'react';
import { PREDICTIONS, SENTENCE } from '../data/next-token';
import { useStep } from './useStep';
import Bars from './parts/Bars';
import ModelBox from './parts/ModelBox';

// Slide 11: "Every morning I brew a cup of" goes into the big model in one pass (step 1),
// and a prediction comes out above every token.

const COUNT = 7;
const COLUMN = 200;

export default function Predictions() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);
  const passed = step >= 1;

  return (
    <div ref={ref} className="flex flex-col">
      <div className="flex">
        {PREDICTIONS.slice(0, COUNT).map((odds, i) => (
          <div key={i} className={`flex h-[200px] items-end justify-center transition-opacity duration-200 ${passed ? 'opacity-100' : 'opacity-0'}`} style={{ width: COLUMN }}>
            <Bars data={odds} height={150} barWidth={28} gap={4} labels="top" show={passed} />
          </div>
        ))}
      </div>
      <div className="mt-6">
        <ModelBox kind="big" busy={passed} width={COLUMN * COUNT} height={120}>
          <div className="flex">
            {SENTENCE.slice(0, COUNT).map((token, i) => (
              <span key={i} className="text-center text-body text-ink-muted" style={{ width: COLUMN }}>
                {token.trim()}
              </span>
            ))}
          </div>
        </ModelBox>
      </div>
    </div>
  );
}
