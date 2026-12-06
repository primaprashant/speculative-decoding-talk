import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ROUNDS } from '../data/example';
import { useStep } from './useStep';
import { tokenClass, type TokenKind } from './parts/tokens';

// Slide 24b: the four steps of the loop on one round of the running example.
// 1 draft, 2 check, 3 keep, 4 rewind. Each step plays its own short animation.

const STEPS = ['1. Draft', '2. Check', '3. Keep', '4. Rewind'];
const STATUS = [
  '',
  'small model: 4 quick passes, one guess each',
  'big model: 1 pass over every guess',
  'keep matching guesses, then the big model’s own token',
  'both models forget the rejected guess',
];
const TICK_MS = 450;
const GAP = 24;

export default function LoopDiagram() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, step } = useStep(ref);
  const { context, guesses, picks } = ROUNDS[0];
  const k = guesses.length;
  const miss = guesses.findIndex((guess, i) => guess !== picks[i]);

  // A clock per step: guesses appearing, guesses judged, marker moving back.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    setTick(0);
    if (!active) return;
    const timer = setInterval(() => setTick((n) => Math.min(n + 1, k + 2)), TICK_MS);
    return () => clearInterval(timer);
  }, [active, step, k]);

  const shownGuesses = step === 1 ? Math.min(tick, k) : step >= 2 ? k : 0;
  const judged = step === 3 ? tick : step > 3 ? k + 2 : 0;

  const kindAt = (i: number): TokenKind | null => {
    if (i >= shownGuesses) return null;
    if (judged <= i || i < miss) return 'guess';
    if (i === miss) return judged > miss + 2 ? 'big' : 'rejected';
    return null;
  };
  const textAt = (i: number) => (kindAt(i) === 'big' ? picks[i] : guesses[i]);

  // Rewind: the big model had read everything up to "in"; the marker moves back to the last kept token.
  // The big model has read the context; the check reads every guess; rewind moves back to the last kept token.
  const markerAfter = step < 2 ? context.length - 1 : step < 4 || tick === 0 ? context.length + k - 1 : context.length + miss - 1;

  return (
    <div ref={ref} className="flex flex-col">
      <ol className="grid grid-cols-4 text-body" style={{ width: 1200 }}>
        {STEPS.map((label, i) => (
          <li key={label} className={step === i + 1 ? 'font-bold' : 'text-ink-muted'}>
            {label}
          </li>
        ))}
      </ol>
      <div className="mt-16 grid justify-start text-body" style={{ gridTemplateColumns: `repeat(${context.length + k}, auto)`, columnGap: GAP }}>
        <span className="h-[62px] justify-self-end text-small text-ink-muted" style={{ gridRow: 1, gridColumn: `1 / ${context.length + 1}` }}>
          {step >= 2 && step <= 3 ? 'big model’s picks' : ''}
        </span>
        {guesses.map((_, i) => (
          <span
            key={`pick-${i}`}
            className={`h-[62px] transition-opacity duration-200 ${step === 2 || (step === 3 && judged <= i) ? 'opacity-100' : 'opacity-0'}`}
            style={{ gridRow: 1, gridColumn: context.length + i + 1 }}
          >
            {picks[i]?.trim()}
          </span>
        ))}
        {[...context.map((t) => ({ text: t, kind: 'prompt' as TokenKind })), ...guesses.map((_, i) => ({ text: textAt(i) ?? '', kind: kindAt(i) }))].map(
          (token, i) => (
            <span
              key={`tok-${i}-${token.kind}`}
              className={`relative transition-opacity duration-200 ${token.kind ? tokenClass[token.kind] : 'opacity-0'}`}
              style={{ gridRow: 2, gridColumn: i + 1 }}
            >
              {token.text.trim() || ' '}
              {markerAfter === i && (
                <motion.span
                  layoutId="loop-marker"
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="absolute -top-4 block w-[2px] bg-ink"
                  style={{ left: `calc(100% + ${GAP / 2 - 1}px)`, height: 'calc(100% + 32px)' }}
                >
                  <span className="absolute top-full left-1/2 mt-3 -translate-x-1/2 text-small whitespace-nowrap text-ink-muted">read up to here</span>
                </motion.span>
              )}
            </span>
          ),
        )}
      </div>
      <p className="mt-24 text-body">{STATUS[step] || ' '}</p>
    </div>
  );
}
