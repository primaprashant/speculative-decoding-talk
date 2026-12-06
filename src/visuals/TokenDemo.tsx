import { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStep } from './useStep';

// Placeholder visual: context, then draft tokens, then verification.
// Step 0 shows the context, step 1 the drafts, step 2 the check.

type Kind = 'context' | 'draft' | 'accepted' | 'rejected' | 'corrected';
type Token = { id: string; text: string; kind: Kind };

const context: Token[] = ['The', 'quick', 'brown', 'fox'].map((text) => ({ id: text, text, kind: 'context' }));

const frames: Token[][] = [
  context,
  [
    ...context,
    { id: 'jumps', text: 'jumps', kind: 'draft' },
    { id: 'over', text: 'over', kind: 'draft' },
    { id: 'a', text: 'a', kind: 'draft' },
    { id: 'lazy', text: 'lazy', kind: 'draft' },
  ],
  [
    ...context,
    { id: 'jumps', text: 'jumps', kind: 'accepted' },
    { id: 'over', text: 'over', kind: 'accepted' },
    { id: 'a', text: 'a', kind: 'rejected' },
    { id: 'the', text: 'the', kind: 'corrected' },
  ],
];

const captions = [
  'The text so far.',
  'The small model drafts four tokens.',
  'The large model checks all four in one pass. Two are kept, the third is replaced.',
];

const styles: Record<Kind, string> = {
  context: 'text-ink',
  draft: 'text-accent',
  accepted: 'text-ink',
  rejected: 'text-rule-strong line-through decoration-2',
  corrected: 'text-ink',
};

export default function TokenDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, step } = useStep(ref);
  const frame = Math.min(active ? step : 0, frames.length - 1);

  return (
    <div ref={ref} className="flex flex-col gap-16">
      <p className="flex flex-wrap gap-x-[0.3em] text-title">
        <AnimatePresence mode="popLayout" initial={false}>
          {frames[frame].map((token) => (
            <motion.span
              key={token.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
              className={`transition-colors duration-300 ${styles[token.kind]}`}
            >
              {token.text}
            </motion.span>
          ))}
        </AnimatePresence>
      </p>
      <p className="max-w-measure text-small text-ink-muted">{captions[frame]}</p>
    </div>
  );
}
