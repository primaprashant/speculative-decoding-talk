import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useStep } from './useStep';
import { tokenClass } from './parts/tokens';

// The KV cache as a tape with a "read up to here" marker (slide 22b).
// Step 1: guesses appear, probs reads them, the marker moves forward.
// Step 2: rewind strikes "in", moves the marker back, then "in" fades out.

const CONTEXT = ['Every', 'morning', 'I', 'brew', 'a'];
const GUESSES = ['cup', 'of', 'coffee', 'in'];
const TOKENS = [...CONTEXT, ...GUESSES];
const GAP = 24;
const PHASE_MS = 700;

const CAPTIONS = [
  '',
  'probs reads only the tokens after the marker',
  'rewind moves the marker back, and the tokens after it are forgotten',
];

export default function CacheTape() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, step } = useStep(ref);

  // Each step plays in phases, PHASE_MS apart.
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    setPhase(0);
    if (!active) return;
    const timers = [1, 2].map((n) => setTimeout(() => setPhase(n), n * PHASE_MS));
    return () => timers.forEach(clearTimeout);
  }, [active, step]);

  const last = TOKENS.length - 1;
  const rewound = step >= 2 && phase >= 1;
  // Index of the token the marker sits after.
  const marker = step === 0 || (step === 1 && phase === 0) ? CONTEXT.length - 1 : rewound ? last - 1 : last;

  const tokenClassFor = (i: number) => {
    if (i < CONTEXT.length) return tokenClass.prompt;
    if (step < 1) return `${tokenClass.guess} opacity-0`;
    if (i === last && step >= 2) return `${tokenClass.rejected} ${phase >= 2 ? 'opacity-0' : ''}`;
    return tokenClass.guess;
  };

  return (
    <div ref={ref} className="mt-16 flex flex-col">
      <div className="flex text-body" style={{ columnGap: GAP }}>
        {TOKENS.map((token, i) => (
          <span key={i} className={`relative transition-opacity duration-200 ${tokenClassFor(i)}`}>
            {token}
            {marker === i && (
              <motion.div
                layoutId="cache-marker"
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="absolute -top-4 w-[2px] bg-ink"
                style={{ left: `calc(100% + ${GAP / 2 - 1}px)`, height: 'calc(100% + 32px)' }}
              >
                <span className="absolute top-full left-1/2 mt-3 -translate-x-1/2 text-small font-normal whitespace-nowrap text-ink-muted no-underline">
                  read up to here
                </span>
              </motion.div>
            )}
          </span>
        ))}
      </div>
      <p className={`mt-24 text-body transition-opacity duration-200 ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>
        {CAPTIONS[step] || ' '}
      </p>
    </div>
  );
}
