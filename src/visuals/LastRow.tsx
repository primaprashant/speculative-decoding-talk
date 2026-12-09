import { PASSES, TOKENS } from '../data/cup-of';
import { tokenClass } from './parts/tokens';
import HBars from './parts/HBars';

// Slide 8: three greedy passes, one row each. Each pass reads the text so far, gives one row
// per token, keeps only the last row and adds its top token. Static.

const PROMPT = TOKENS.map((t) => t.text);
const ROW = 34;

export default function LastRow() {
  return (
    <div className="grid grid-cols-[auto_auto_auto_auto_1fr] items-center gap-x-16 gap-y-6 text-small">
      {['', 'text so far', 'rows out', 'last row', 'adds'].map((head) => (
        <p key={head} className="text-ink-muted">
          {head}
        </p>
      ))}
      {PASSES.map(({ added, top }, pass) => {
        const before = PASSES.slice(0, pass).map((p) => p.added);
        const rows = PROMPT.length + pass;
        return (
          <div key={pass} className="contents">
            <p className="text-ink-muted tabular-nums">pass {pass + 1}</p>
            <p className="whitespace-pre">
              <span className={tokenClass.prompt}>{PROMPT.join('')}</span>
              <span className={tokenClass.big}>{before.join('')}</span>
            </p>
            <div className="flex items-end gap-[4px]">
              {Array.from({ length: rows }, (_, i) => (
                <div key={i} className={`h-[80px] w-[6px] ${i === rows - 1 ? 'bg-ink' : 'bg-rule-strong'}`} />
              ))}
            </div>
            <HBars data={top} width={180} row={ROW} digits={3} />
            <p className="font-mono text-body whitespace-pre">'{added}'</p>
          </div>
        );
      })}
    </div>
  );
}
