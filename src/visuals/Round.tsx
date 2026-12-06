import { useEffect, useRef, useState } from 'react';
import { ROUNDS } from '../data/example';
import { useStep } from './useStep';
import { tokenClass, type TokenKind } from './parts/tokens';

// One round of speculative decoding (slides 16-18), on the running example.
// check: step 1 runs the big model once and shows its pick above every guess.
// judge: step 1 judges the guesses left to right, then fills in the big model's token.

const JUDGE_MS = 600;
const PAD = 32;

interface Props {
  round: 0 | 1;
  mode: 'check' | 'judge';
}

export default function Round({ round, mode }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { active, step } = useStep(ref);
  const { context, guesses, picks } = ROUNDS[round];
  const k = guesses.length;
  const firstMiss = guesses.findIndex((guess, i) => guess !== picks[i]);
  const kept = firstMiss < 0 ? k : firstMiss;

  // Judging clock: 0..k judges guesses one by one, then one more tick fills the big model's token.
  const [judged, setJudged] = useState(0);
  const running = mode === 'judge' && active && step >= 1;
  useEffect(() => {
    setJudged(0);
    if (!running) return;
    const last = kept + 2;
    const timer = setInterval(() => setJudged((n) => Math.min(n + 1, last)), JUDGE_MS);
    return () => clearInterval(timer);
  }, [running, kept]);

  const showPicks = mode === 'judge' || step >= 1;
  const filled = judged > kept + 1 || (judged > kept && firstMiss < 0);
  const done = mode === 'check' ? step >= 1 : filled;

  // Columns: the context, the k guesses, and one slot after the last guess.
  const slots = [...guesses, null];
  const guessKind = (i: number): TokenKind | null => {
    if (i === k) return filled && firstMiss < 0 ? 'big' : null;
    if (i < kept || judged <= i) return 'guess';
    if (i === firstMiss) return filled ? 'big' : 'rejected';
    return null; // after a miss: thrown away
  };
  const guessText = (i: number) => (guessKind(i) === 'big' ? picks[i] : slots[i]);
  const pickShown = (i: number) => showPicks && (mode === 'check' || picks[i] !== null) && !(judged > i && i < kept) && !(guessKind(i) === 'big');

  const columns = context.length + slots.length;
  return (
    <div ref={ref} className="flex flex-col">
      <div className="grid items-center justify-start text-body" style={{ gridTemplateColumns: `${PAD}px repeat(${columns}, auto) ${PAD}px`, columnGap: 14 }}>
        {/* Row 1: the big model's picks, above the guesses. */}
        {slots.map((_, i) => (
          <span
            key={`pick-${i}`}
            className={`h-[62px] whitespace-pre transition-opacity duration-200 ${pickShown(i) ? 'opacity-100' : 'opacity-0'} ${picks[i] ? '' : 'text-ink-muted'}`}
            style={{ gridRow: 1, gridColumn: context.length + i + 2 }}
          >
            {picks[i]?.trim() ?? '…'}
          </span>
        ))}
        {/* Row 2: the big model, reading context and guesses together. */}
        <div
          className={`h-[120px] border-2 transition-colors duration-200 ${mode === 'check' && step >= 1 ? 'border-ink' : 'border-rule-strong'}`}
          style={{ gridRow: 2, gridColumn: '1 / -1' }}
        />
        {context.map((token, i) => (
          <span key={`ctx-${i}`} className={tokenClass.prompt} style={{ gridRow: 2, gridColumn: i + 2 }}>
            {token.trim()}
          </span>
        ))}
        {slots.map((_, i) => {
          const kind = guessKind(i);
          return (
            <span
              key={`guess-${i}-${kind}`}
              className={`transition-opacity duration-200 ${kind ? tokenClass[kind] : 'opacity-0'}`}
              style={{ gridRow: 2, gridColumn: context.length + i + 2 }}
            >
              {guessText(i)?.trim() ?? ' '}
            </span>
          );
        })}
        <span className="mt-2 text-small text-ink-muted" style={{ gridRow: 3, gridColumn: '1 / -1' }}>
          big model
        </span>
      </div>
      <p className={`mt-10 text-body font-bold transition-opacity duration-200 ${done ? 'opacity-100' : 'opacity-0'}`}>
        {mode === 'check' ? '1 big pass, a prediction for every guess' : `1 big pass → ${kept + 1} tokens`}
      </p>
    </div>
  );
}
