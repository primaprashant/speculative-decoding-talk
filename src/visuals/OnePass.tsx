import { TOKENS, TOY, VOCAB_SIZE } from '../data/cup-of';
import type { ReactNode } from 'react';
import HBars from './parts/HBars';

// Slide 7: 10 tokens go into the big model together; a row of scores comes out above
// each token. The last row opens into toy-vocabulary bars. Static.

const STRIP = { width: 24, height: 220 };

export default function OnePass() {
  return (
    <div className="grid grid-cols-[auto_1fr] items-end gap-x-20">
      <div className="flex flex-col">
        <Caption shape="(1, 10, 151936)" text={`out: 10 rows, ${VOCAB_SIZE.toLocaleString('en')} scores each`} className="mb-6" />
        <Columns>
          {TOKENS.map((_, i) => (
            <div key={i} className={i === TOKENS.length - 1 ? 'bg-ink' : 'bg-rule-strong'} style={STRIP} />
          ))}
        </Columns>
      </div>
      <div className="relative flex flex-col gap-4 self-center">
        <div className="absolute top-1/2 right-full mr-6 h-[2px] w-[110px] bg-ink" />
        <p className="text-small text-ink-muted">last row, toy vocabulary</p>
        <HBars data={TOY} width={360} row={56} digits={1} className="text-body" />
      </div>
      <div className="mt-6 flex h-[96px] items-center justify-center border-2 border-ink text-small text-ink-muted">big model</div>
      <span />
      <Columns className="mt-6">
        {TOKENS.map(({ text, id }) => (
          <div key={id} className="flex flex-col items-center">
            <span className="text-body whitespace-pre">{text.trim()}</span>
            <span className="font-mono text-small text-ink-muted">{id}</span>
          </div>
        ))}
      </Columns>
      <span />
      <Caption shape="(1, 10)" text="in: 1 sentence, 10 tokens" className="mt-4" />
    </div>
  );
}

function Caption({ shape, text, className }: { shape: string; text: string; className: string }) {
  return (
    <p className={`flex items-baseline gap-6 text-small ${className}`}>
      <span className="font-mono">{shape}</span>
      <span className="text-ink-muted">{text}</span>
    </p>
  );
}

// One column per token so strips sit right above their token.
const WIDTHS = [80, 112, 80, 136, 96, 112, 176, 80, 136, 96];

function Columns({ children, className = '' }: { children: ReactNode[]; className?: string }) {
  return (
    <div className={`flex items-end ${className}`}>
      {children.map((child, i) => (
        <div key={i} className="flex justify-center" style={{ width: WIDTHS[i] }}>
          {child}
        </div>
      ))}
    </div>
  );
}
