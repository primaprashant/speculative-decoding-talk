import { useEffect, useRef, useState, type ReactNode } from 'react';
import trace from '../data/race-trace.json';
import { useStep } from './useStep';
import { tokenClass, type TokenKind } from './parts/tokens';
import SpeedScale from './parts/SpeedScale';

// The race (slides 3 and 38): replays a recorded run with its real timestamps.
// Step 1 starts the replay. Step 2 adds the speed scale from slide 2 under each column.
// With `explain`, it adds a legend and pass counters instead.

type Token = { t: number; text: string; kind: TokenKind };

const plain: Token[] = trace.plain.map((tok) => ({ ...tok, kind: 'big' }));
const speculative: Token[] = trace.speculative.map((tok) => ({
  ...tok,
  kind: tok.origin === 'accepted' ? 'guess' : (tok.origin as TokenKind),
}));

export const labels = ['Qwen3-4B', 'Qwen3-4B with a small helper model'];

const REJECTED_HOLD = 0.5; // seconds a rejected guess stays visible, struck through

const kept = (tokens: Token[]) => tokens.filter((tok) => tok.kind !== 'rejected');
const endTime = (tokens: Token[]) => tokens[tokens.length - 1].t;
const passes = (tokens: Token[]) => new Set(tokens.map((tok) => tok.t)).size;
const rate = (tokens: Token[]) => kept(tokens).length / endTime(tokens);
const speedup = rate(speculative) / rate(plain);

export default function Race({ speed = 1, explain = false }: { speed?: number; explain?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { active, step } = useStep(ref);
  const running = active && step >= 1;
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setElapsed(0);
    if (!running) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = ((now - start) / 1000) * speed;
      setElapsed(t);
      if (t < endTime(plain)) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [running, speed]);

  const done = elapsed >= endTime(plain);

  return (
    <div ref={ref} className="relative flex flex-1 flex-col gap-12">
      {!explain && <p className="text-small text-ink-muted">{trace.prompt}</p>}
      {explain && (
        <div className="flex gap-12 text-body">
          <span className={tokenClass.guess}>accepted guess</span>
          <span className={tokenClass.rejected}>rejected guess</span>
          <span className={tokenClass.big}>big model’s own token</span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-x-20">
        <Column label={labels[0]} note={explain ? '1 token per pass' : undefined} tokens={plain} elapsed={elapsed} speed={speed} explain={explain} />
        <Column label={labels[1]} tokens={speculative} elapsed={elapsed} speed={speed} explain={explain}>
          <span className={`font-bold transition-opacity duration-200 ${done ? 'opacity-100' : 'opacity-0'}`}>{speedup.toFixed(1)}× faster</span>
        </Column>
      </div>
      {!explain && (
        <div className={`mt-auto grid grid-cols-2 gap-x-20 transition-opacity duration-200 ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
          <SpeedScale value={rate(plain)} width={760} />
          <SpeedScale value={rate(speculative)} width={760} />
        </div>
      )}
    </div>
  );
}

interface ColumnProps {
  label: string;
  note?: string;
  tokens: Token[];
  elapsed: number;
  speed: number;
  explain: boolean;
  /** Shown at the end of the speed line. */
  children?: ReactNode;
}

function Column({ label, note, tokens, elapsed, speed, explain, children }: ColumnProps) {
  const end = endTime(tokens);
  const clock = Math.min(elapsed, end);
  const shown = tokens.filter((tok) => tok.t <= clock && (tok.kind !== 'rejected' || elapsed < tok.t + REJECTED_HOLD * speed));
  const count = kept(shown).length;
  const rounds = passes(shown);

  return (
    <div className="flex flex-col">
      <p className="text-small font-bold">{label}</p>
      <div className="flex items-baseline gap-12 text-small tabular-nums">
        <span>{clock > 0 ? (count / clock).toFixed(1) : '0.0'} tokens/s</span>
        <span>{clock.toFixed(1)} s</span>
        {children}
      </div>
      {explain && (
        <div className="flex items-baseline gap-12 text-small tabular-nums">
          <span>{rounds} big passes</span>
          <span>{note ?? (rounds > 0 ? `${(count / rounds).toFixed(1)} tokens per pass` : '')}</span>
        </div>
      )}
      <pre className="mt-6 font-mono text-code-small whitespace-pre-wrap">
        {shown.map((tok, i) => (
          <span key={i} className={tokenClass[tok.kind]}>
            {tok.text}
          </span>
        ))}
      </pre>
    </div>
  );
}

// A still of the race's right column: its first `lines` lines, rejected guesses struck through.
export function RaceStill({ lines = 3 }: { lines?: number }) {
  const shown: Token[] = [];
  let breaks = 0;
  for (const tok of speculative) {
    if (tok.kind !== 'rejected') breaks += tok.text.split('\n').length - 1;
    if (breaks >= lines) break;
    shown.push(tok);
  }
  return (
    <pre className="font-mono text-code whitespace-pre-wrap">
      {shown.map((tok, i) => (
        <span key={i} className={tokenClass[tok.kind]}>
          {tok.text}
        </span>
      ))}
    </pre>
  );
}
