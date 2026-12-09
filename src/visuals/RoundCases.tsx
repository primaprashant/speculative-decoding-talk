import type { ReactNode } from 'react';
import { BEST, WORST } from '../data/example';
import { tokenClass } from './parts/tokens';
import HBars from './parts/HBars';

// Slide 18: the worst and best round, tokens and results only. The best case keeps the
// extra column's p bars, since that's where its fifth token comes from. Static.

export default function RoundCases() {
  return (
    <div className="grid grid-cols-[260px_1fr] items-end gap-x-10 gap-y-16">
      <Label name="Worst case" note="first guess rejected" />
      <div>
        <Tokens>
          <span className={tokenClass.prompt}>{WORST.context}</span>
          <span className={tokenClass.rejected}>{WORST.guesses[0]}</span>
          <span className={tokenClass.big}>{WORST.fix}</span>
          {WORST.guesses.slice(1).map((guess, i) => (
            <span key={i} className={tokenClass.rejected}>
              {guess}
            </span>
          ))}
        </Tokens>
        <p className="text-small">1 token, from the check</p>
      </div>

      <Label name="Best case" note="all 4 accepted" />
      <div>
        <Tokens>
          <span className={tokenClass.prompt}>{BEST.context}</span>
          {BEST.guesses.map((guess, i) => (
            <span key={i} className={tokenClass.guess}>
              {guess}
            </span>
          ))}
          <div className="flex flex-col">
            <HBars data={BEST.extra} width={70} row={30} mark={BEST.extra[0].label} className="mb-4 text-small" />
            <span className={tokenClass.big}>{BEST.extra[0].label}</span>
          </div>
        </Tokens>
        <p className="text-small">5 tokens from 1 big pass</p>
      </div>
    </div>
  );
}

function Label({ name, note }: { name: string; note: string }) {
  return (
    <div className="pb-[42px]">
      <p className="text-body font-bold">{name}</p>
      <p className="text-small text-ink-muted">{note}</p>
    </div>
  );
}

function Tokens({ children }: { children: ReactNode }) {
  return <div className="flex items-end gap-x-4 text-body whitespace-nowrap">{children}</div>;
}
