import { useEffect, useRef, useState } from 'react';
import trace from '../data/race-trace.json';
import { useStep } from './useStep';
import { labels } from './Race';

// Slide 3: compares the two race outputs line by line. Step 1 starts the comparison.

const left = trace.plain.map((tok) => tok.text).join('');
const right = trace.speculative
  .filter((tok) => tok.origin !== 'rejected')
  .map((tok) => tok.text)
  .join('');
const leftLines = left.trimEnd().split('\n');
const rightLines = right.trimEnd().split('\n');
const rows = Math.max(leftLines.length, rightLines.length);
const same = left === right;
const differs = (i: number) => leftLines[i] !== rightLines[i];

const differencesUpTo = (n: number) => Array.from({ length: n }, (_, i) => i).filter(differs).length;

const LINE_MS = 180;

export default function Identical() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, step } = useStep(ref);
  const running = active && step >= 1;
  const [checked, setChecked] = useState(0);

  useEffect(() => {
    setChecked(0);
    if (!running) return;
    const timer = setInterval(() => setChecked((n) => Math.min(n + 1, rows)), LINE_MS);
    return () => clearInterval(timer);
  }, [running]);

  const finished = checked === rows;

  return (
    <div ref={ref} className="flex flex-col gap-10">
      <div className="grid grid-cols-[1fr_80px_1fr] font-mono text-code-small">
        <p className="mb-6 font-text text-small font-bold">{labels[0]}</p>
        <span />
        <p className="mb-6 font-text text-small font-bold">{labels[1]}</p>
        {Array.from({ length: rows }, (_, i) => (
          <Row key={i} left={leftLines[i] ?? ''} right={rightLines[i] ?? ''} checked={i < checked} />
        ))}
      </div>
      <p className="text-small text-ink-muted tabular-nums">
        {checked} of {rows} lines compared, {differencesUpTo(checked)} differences
      </p>
      <div className={`grid grid-cols-2 gap-x-20 transition-opacity duration-200 ${finished ? 'opacity-100' : 'opacity-0'}`}>
        <pre className="font-mono text-code">
          <span className="text-ink-muted">{'>>> '}</span>left == right{'\n'}
          {same ? 'True' : 'False'}
        </pre>
        <p className="text-title font-bold">{same ? 'Identical, token for token.' : `${differencesUpTo(rows)} lines differ.`}</p>
      </div>
    </div>
  );
}

function Row({ left, right, checked }: { left: string; right: string; checked: boolean }) {
  return (
    <>
      <span className={`whitespace-pre transition-opacity duration-200 ${checked ? 'opacity-100' : 'opacity-30'}`}>{left || ' '}</span>
      <span className={`text-center transition-opacity duration-200 ${checked ? 'opacity-100' : 'opacity-0'}`}>
        {left === right ? '=' : '≠'}
      </span>
      <span className={`whitespace-pre transition-opacity duration-200 ${checked ? 'opacity-100' : 'opacity-30'}`}>{right || ' '}</span>
    </>
  );
}
