import trace from '../data/race-trace.json';
import { labels } from './Race';

// Slide 4: the two race outputs side by side, every line marked equal. Static, no steps.

const left = trace.plain.map((tok) => tok.text).join('');
const right = trace.speculative
  .filter((tok) => tok.origin !== 'rejected')
  .map((tok) => tok.text)
  .join('');
const leftLines = left.trimEnd().split('\n');
const rightLines = right.trimEnd().split('\n');
const rows = Math.max(leftLines.length, rightLines.length);
const same = left === right;
const differences = Array.from({ length: rows }, (_, i) => i).filter((i) => leftLines[i] !== rightLines[i]).length;

export default function Identical() {
  return (
    <div className="flex flex-col gap-12">
      <div className="grid grid-cols-[minmax(0,1fr)_80px_minmax(0,1fr)] font-mono text-code-small">
        <p className="mb-6 font-text text-small font-bold">{labels[0]}</p>
        <span />
        <p className="mb-6 font-text text-small font-bold">{labels[1]}</p>
        {Array.from({ length: rows }, (_, i) => (
          <Row key={i} left={leftLines[i] ?? ''} right={rightLines[i] ?? ''} />
        ))}
      </div>
      <div className="grid grid-cols-2 items-baseline gap-x-20">
        <p className="font-mono text-code">
          <span className="text-ink-muted">{'>>> '}</span>left == right
        </p>
        <span />
        <p className="font-mono text-code">{same ? 'True' : 'False'}</p>
        <p className="text-body leading-none font-bold">{same ? 'Identical, token for token.' : `${differences} lines differ.`}</p>
      </div>
    </div>
  );
}

function Row({ left, right }: { left: string; right: string }) {
  return (
    <>
      <span className="whitespace-pre-wrap">{left || ' '}</span>
      <span className="text-center">{left === right ? '=' : '≠'}</span>
      <span className="whitespace-pre-wrap">{right || ' '}</span>
    </>
  );
}
