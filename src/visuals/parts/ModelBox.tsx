import type { ReactNode } from 'react';

// The big and small model, drawn to scale by size in memory (8 GB vs 0.4 GB, 20x the area).
// Reused in every diagram that shows a model. `busy` darkens the outline while it runs.

export const MODEL_SIZE = {
  big: { width: 300, height: 200 },
  small: { width: 67, height: 45 },
};

const NAMES = { big: 'big model', small: 'small model' };

interface Props {
  kind: 'big' | 'small';
  busy?: boolean;
  /** Stretch the box, e.g. to span a row of tokens fed in together. */
  width?: number;
  height?: number;
  /** Draw larger, keeping the ratio (slide 14). */
  scale?: number;
  label?: boolean;
  children?: ReactNode;
}

export default function ModelBox({ kind, busy = false, width, height, scale = 1, label = true, children }: Props) {
  const size = MODEL_SIZE[kind];
  return (
    <div className="flex flex-col items-start gap-2">
      <div
        className={`flex items-center justify-center border-2 transition-colors duration-200 ${busy ? 'border-ink' : 'border-rule-strong'}`}
        style={{ width: width ?? size.width * scale, height: height ?? size.height * scale }}
      >
        {children}
      </div>
      {label && <span className="text-small text-ink-muted">{NAMES[kind]}</span>}
    </div>
  );
}
