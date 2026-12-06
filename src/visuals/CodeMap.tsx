import { useRef } from 'react';
import { useStep } from './useStep';

// Editor-style minimap of speculative.py (slide 21). Each line is a bar at its indentation,
// as long as the line. Steps 1-5 bring one section forward at a time.

const PITCH = 5.5;
const BAR = 3;
const CHAR = 5;
const LABEL_H = 84; // two lines of text-small
const LABEL_GAP = 16;

// First and last line (1-based) of each section.
const SECTIONS = [
  { name: 'to_probs, finish, sample', text: 'helpers', from: 14, to: 31 },
  { name: 'LM', text: 'a model with a memory you can rewind', from: 33, to: 54 },
  { name: 'generate', text: 'the plain loop from slide 8', from: 56, to: 64 },
  { name: 'verify', text: 'keep or reject', from: 66, to: 85 },
  { name: 'speculative_generate', text: 'guess, check, keep, rewind', from: 87, to: 120 },
];

interface Line {
  indent: number;
  length: number;
  comment: boolean;
}

function parse(source: string): Line[] {
  let inDoc = false;
  return source.replace(/\n$/, '').split('\n').map((text) => {
    const trimmed = text.trim();
    const quotes = trimmed.split('"""').length - 1;
    const comment = inDoc || quotes > 0 || trimmed.startsWith('#');
    if (quotes % 2) inDoc = !inDoc;
    return { indent: text.length - text.trimStart().length, length: trimmed.length, comment };
  });
}

// Top of each label: level with its section's first line, pushed down if it would overlap the one above.
function labelTops() {
  let next = 0;
  return SECTIONS.map(({ from }) => {
    const top = Math.max((from - 1) * PITCH, next);
    next = top + LABEL_H + LABEL_GAP;
    return top;
  });
}

export default function CodeMap({ source }: { source: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);
  const lines = parse(source);
  const height = lines.length * PITCH;
  const width = Math.max(...lines.map((l) => l.indent + l.length)) * CHAR;
  const focus = step - 1; // index of the section in focus, -1 for none
  const sectionOf = (n: number) => SECTIONS.findIndex((s) => n >= s.from && n <= s.to);
  const tops = labelTops();

  const barClass = (line: Line, n: number) => {
    const inFocus = focus >= 0 && sectionOf(n) === focus;
    if (line.comment) return inFocus ? 'fill-rule-strong' : 'fill-rule';
    return inFocus ? 'fill-ink' : 'fill-rule-strong';
  };

  return (
    <div ref={ref} className="flex gap-20">
      <svg width={width} height={height} className="shrink-0">
        {lines.map((line, i) =>
          line.length ? (
            <rect
              key={i}
              x={line.indent * CHAR}
              y={i * PITCH}
              width={line.length * CHAR}
              height={BAR}
              className={`transition-colors duration-200 ${barClass(line, i + 1)}`}
            />
          ) : null,
        )}
      </svg>
      <div className="relative grow" style={{ height }}>
        {SECTIONS.map((section, i) => (
          <div
            key={section.name}
            className={`absolute left-0 -mt-2 text-small transition-colors duration-200 ${focus < 0 || focus === i ? 'text-ink' : 'text-ink-muted'}`}
            style={{ top: tops[i] }}
          >
            <div className="font-mono">{section.name}</div>
            <div>{section.text}</div>
          </div>
        ))}
        <p className="absolute bottom-0 left-0 -mb-2 text-small">120 lines, 64 of them code. Two libraries: mlx and mlx-lm.</p>
      </div>
    </div>
  );
}
