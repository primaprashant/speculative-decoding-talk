import { useRef } from 'react';
import { useStep } from './useStep';
import { tokenClass } from './parts/tokens';

// Slide 13: the audience guesses the blank. Step 1 fills the first, step 2 shows the second
// sentence, step 3 fills it (the presenter waits a beat before pressing).

function Blank({ answer, filled }: { answer: string; filled: boolean }) {
  return <span className={`whitespace-nowrap ${filled ? tokenClass.big : "text-ink-muted"}`}>{filled ? answer : '______'}</span>;
}

export default function GuessGame() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);

  return (
    <div ref={ref} className="flex flex-col gap-20 text-body">
      <p>
        <span className={tokenClass.prompt}>I can’t start my day without a cup of </span>
        <Blank answer="coffee" filled={step >= 1} />
      </p>
      <div className={`flex flex-col gap-8 transition-opacity duration-200 ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
        <p>
          <span className={tokenClass.prompt}>My favorite specialty coffee shop in Tokyo is </span>
          <Blank answer="[shop name]" filled={step >= 3} />
        </p>
        <p className={`text-small text-ink-muted transition-opacity duration-200 ${step >= 3 ? 'opacity-100' : 'opacity-0'}`}>[photo of the shop]</p>
      </div>
    </div>
  );
}
