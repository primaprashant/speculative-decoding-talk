import { useEffect, useRef, useState } from 'react';
import { K, PROMPT, ROUNDS } from '../data/in-practice';
import { useStep } from './useStep';
import { tokenClass } from './parts/tokens';

// Slide 42b: one long sentence written by speculative decoding, one row per big pass. Step 0 shows
// the empty table so people can find their way around. Each click plays one round: 4 faint
// guesses, the check (kept guesses turn solid, the rest are struck out), then the token from the
// check. Totals on the right and the sentence below grow with it, and everything stays.

// Phases within a round: 1 to K show guesses, CHECKED marks them, DONE adds the token from the check.
const CHECKED = K + 1;
const DONE = K + 2;
const PACE = { guess: 250, beforeCheck: 500, beforeToken: 600 };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A space before every token except punctuation.
const spaced = (text: string) => (/^[.,]$/.test(text) ? text : ` ${text}`);

export default function InPractice() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, step } = useStep(ref);
  // Rounds before `round` are done; `phase` is how far `round` has played.
  const [at, setAt] = useState({ round: 0, phase: 0 });
  const lastStep = useRef(0);

  useEffect(() => {
    const previous = lastStep.current;
    lastStep.current = step;
    // Going back, jumping, or arriving: show the finished rounds without playing.
    if (!active || step !== previous + 1) return setAt({ round: step, phase: 0 });

    const round = step - 1;
    let stopped = false;
    const wait = async (ms: number) => {
      await sleep(ms);
      if (stopped) throw new Error('stopped');
    };
    async function play() {
      for (let phase = 1; phase <= K; phase++) {
        setAt({ round, phase });
        await wait(PACE.guess);
      }
      await wait(PACE.beforeCheck);
      setAt({ round, phase: CHECKED });
      await wait(PACE.beforeToken);
      setAt({ round: round + 1, phase: 0 });
    }
    play().catch(() => {});
    return () => {
      stopped = true;
    };
  }, [active, step]);

  const phaseOf = (i: number) => (i < at.round ? DONE : i === at.round ? at.phase : 0);
  const done = ROUNDS.filter((_, i) => phaseOf(i) === DONE);
  const passes = done.length;
  const kept = done.reduce((sum, r) => sum + r.kept, 0);
  const tokens = kept + passes;
  const guesses = passes * K;
  const shown = passes ? '' : 'invisible';

  return (
    <div ref={ref} className="flex grow flex-col gap-12">
      <div className="grid grid-cols-[1fr_360px] gap-x-16">
        <div
          className="grid items-baseline gap-x-5 text-body whitespace-nowrap"
          style={{ gridTemplateColumns: '56px repeat(4, 180px) 200px 80px', gridAutoRows: 62 }}
        >
          <p className="text-small text-ink-muted">pass</p>
          <p className="col-span-4 text-small text-accent">4 guesses from the small model</p>
          <p className="text-small text-big">from the check</p>
          <p className="text-right text-small text-ink-muted">tokens</p>
          {ROUNDS.map((round, i) => {
            const phase = phaseOf(i);
            return (
              <div key={i} className={`contents ${phase ? '' : 'invisible'}`}>
                <p className="text-small text-ink-muted tabular-nums">{i + 1}</p>
                {round.guesses.map((guess, g) => (
                  <p
                    key={g}
                    className={phase < CHECKED ? `text-accent opacity-40 ${phase > g ? '' : 'invisible'}` : g < round.kept ? tokenClass.guess : tokenClass.rejected}
                  >
                    {guess}
                  </p>
                ))}
                <p className={`${tokenClass.big} ${phase === DONE ? '' : 'invisible'}`}>{round.check}</p>
                <p className={`text-right tabular-nums ${phase === DONE ? '' : 'invisible'}`}>+{round.kept + 1}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-8">
          <div>
            <p className="text-title font-bold tabular-nums">
              <span className={`highlight ${shown}`}>{passes ? (tokens / passes).toFixed(1) : '0.0'}</span>
            </p>
            <p className="text-small">tokens per big pass</p>
            <p className="text-small text-ink-muted">instead of 1</p>
          </div>
          <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-small tabular-nums">
            <dt className="text-ink-muted">big passes</dt>
            <dd className={`text-right ${shown}`}>{passes}</dd>
            <dt className="text-ink-muted">tokens</dt>
            <dd className={`text-right ${shown}`}>{tokens}</dd>
            <dt className="text-ink-muted">guesses</dt>
            <dd className={`text-right ${shown}`}>{guesses}</dd>
            <dt className="text-accent">kept</dt>
            <dd className={`text-right ${shown}`}>{kept}</dd>
            <dt className="text-rejected">thrown away</dt>
            <dd className={`text-right ${shown}`}>{guesses - kept}</dd>
            <dt className="mt-4 font-bold">acceptance rate</dt>
            <dd className={`mt-4 text-right font-bold ${shown}`}>{guesses ? Math.round((kept / guesses) * 100) : 0}%</dd>
          </dl>
        </div>
      </div>

      <div className="mt-auto grid grid-cols-[56px_1fr] items-baseline gap-x-5">
        <p className="text-small text-ink-muted">text</p>
        <p className="text-body">
          <span className={tokenClass.prompt}>{PROMPT}</span>
          {done.map((round, i) => (
            <span key={i}>
              <span className={tokenClass.guess}>{round.guesses.slice(0, round.kept).map(spaced).join('')}</span>
              <span className={tokenClass.big}>{spaced(round.check)}</span>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
