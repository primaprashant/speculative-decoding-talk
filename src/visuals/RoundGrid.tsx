import { useEffect, useRef, useState } from 'react';
import { ROUND_COLUMNS, ROUND_CONTEXT } from '../data/example';
import { useStep } from './useStep';
import { tokenClass } from './parts/tokens';
import HBars from './parts/HBars';
import ModelSize from './parts/ModelSize';

// Slides 15 to 17: one round laid out in columns, one per guess plus the extra column.
// Each slide shows more rows; hidden rows keep their space so nothing moves between slides.
//   rows 1: the small model's q bars and its guesses (slide 15)
//   rows 2: + the big model's one pass and its p bars (slide 16)
//   rows 3: + the result under each column (slide 17)
// `stagger` reveals the guesses left to right when the slide opens (needs client:load).
// `code` (part 5) drops unused rows and names the parts after the code's variables:
//   'draft': q bars and guesses (slide 30); 'check': guesses, one pass and p bars (slide 31).

const STAGGER_MS = 250;
const BAR_ROW = 30;
const COLUMNS = '360px repeat(5, 248px)';

interface Props {
  rows?: 1 | 2 | 3;
  stagger?: boolean;
  code?: 'draft' | 'check';
}

// A bracket under several columns with a code name under it.
function Bracket({ span, label }: { span: number; label: string }) {
  return (
    <div className="mt-2" style={{ gridColumn: `span ${span}` }}>
      <div className="h-4 border-2 border-t-0 border-ink-muted" />
      <p className="mt-2 text-center font-mono">{label}</p>
    </div>
  );
}

export default function RoundGrid({ rows = 3, stagger = false, code }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useStep(ref);
  const [count, setCount] = useState(stagger ? 0 : 4);

  useEffect(() => {
    if (!stagger) return;
    setCount(0);
    if (!active) return;
    const timer = setInterval(() => setCount((n) => Math.min(n + 1, 4)), STAGGER_MS);
    return () => clearInterval(timer);
  }, [active, stagger]);

  const shown = (i: number) => `transition-opacity duration-200 ${i < count ? 'opacity-100' : 'opacity-0'}`;
  const row = (n: number) => (code ? (n === 2 && code === 'check' ? '' : 'hidden') : rows >= n ? '' : 'invisible');
  const draftRow = code === 'check' ? 'hidden' : '';

  return (
    <div ref={ref} className="grid items-center gap-y-4 text-small" style={{ gridTemplateColumns: COLUMNS }}>
      {/* The small model: its q bars, then its guesses. */}
      <div className={`flex flex-col items-end gap-2 pr-10 text-right text-ink-muted ${draftRow}`}>
        <ModelSize kind="small" cell={14} />
        <p className="whitespace-nowrap tabular-nums">{code ? <span className="font-mono text-ink">q</span> : 'small model, 4 × 5 ms'}</p>
      </div>
      {ROUND_COLUMNS.map(({ guess, q }, i) => (
        <div key={i} className={`${draftRow} ${guess ? shown(i) : ''}`}>
          {q && <HBars data={q} width={70} row={BAR_ROW} color="accent" mark={guess ?? undefined} />}
        </div>
      ))}

      <p className="self-end pr-10 text-right text-body text-balance text-ink-muted">{ROUND_CONTEXT}</p>
      {ROUND_COLUMNS.map(({ guess, result }, i) => (
        <p key={i} className={`self-end text-body ${guess ? shown(i) : ''} ${!code && rows >= 3 && result === 'rejected' ? tokenClass.rejected : tokenClass.guess}`}>
          {guess ?? ''}
        </p>
      ))}

      {code === 'draft' && (
        <>
          <span />
          <Bracket span={4} label="guesses" />
        </>
      )}

      {/* The big model: one pass over "a" and the 4 guesses, a prediction at each position. */}
      <div className={`col-span-5 mt-4 flex h-[56px] items-center justify-between border-2 border-ink px-6 ${row(2)}`}>
        <span className="text-ink-muted">big model, one pass</span>
        <span className="font-mono">
          in (1, 5)<span className="ml-10">out (1, 5, 151936)</span>
        </span>
      </div>
      <p className={`mt-4 pl-6 leading-tight text-ink-muted ${row(2)}`}>one token further</p>

      <p className={`pr-10 text-right font-mono ${row(2)}`}>{code ? 'p' : ''}</p>
      {ROUND_COLUMNS.map(({ guess, p }, i) => (
        <div key={i} className={row(2)}>
          <HBars data={p} width={70} row={BAR_ROW} mark={guess ?? undefined} />
        </div>
      ))}

      {code === 'check' && (
        <>
          <span />
          <Bracket span={5} label="[-(k + 1):]" />
        </>
      )}

      {/* The result under each column. */}
      <span className={row(3)} />
      {ROUND_COLUMNS.map(({ result, fix }, i) => (
        <p key={i} className={`mt-4 ${row(3)}`}>
          {result === 'accepted' && <span className={tokenClass.guess}>accepted</span>}
          {result === 'rejected' && <span className={`text-body ${tokenClass.big}`}>{fix}</span>}
          {result === 'unused' && <span className="leading-tight text-ink-muted">not used this round</span>}
        </p>
      ))}
    </div>
  );
}
