import { useRef } from 'react';
import { useStep } from './useStep';
import Bars from './parts/Bars';

// Slide 26: verify read for greedy decoding. With one-hot p and q, p/q is 1 or 0,
// and the leftover max(p - q, 0) is exactly the big model's pick.

type Case = { title: string; tokens: string[]; q?: number[]; p?: number[]; leftover?: number[]; note: string };

const CASES: Case[] = [
  { title: 'Guess matches', tokens: ['cup'], q: [1], p: [1], note: 'p/q = 1/1: always keep' },
  { title: 'Guess differs', tokens: ['in', 'with'], q: [1, 0], p: [0, 1], note: 'p/q = 0/1: always reject' },
  { title: 'Rejected', tokens: ['in', 'with'], leftover: [0, 1], note: 'only the pick is left' },
  { title: 'All kept', tokens: ['paper'], p: [1], note: 'p[-1]: the extra token' },
];

const bars = (tokens: string[], values: number[]) => tokens.map((label, i) => ({ label, value: values[i] }));

export default function VerifyGreedy() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);

  return (
    <div ref={ref} className="grid grid-cols-4 gap-x-12">
      {CASES.map((c, i) => (
        <div key={c.title} className={`flex flex-col transition-opacity duration-200 ${step >= i + 1 ? 'opacity-100' : 'opacity-0'}`}>
          <p className="text-small font-bold">{c.title}</p>
          <div className="mt-6 flex items-end gap-10">
            {c.q && <Chart name="q" color="accent" data={bars(c.tokens, c.q)} />}
            {c.p && <Chart name="p" color="ink" data={bars(c.tokens, c.p)} />}
            {c.leftover && <Chart name="max(p − q, 0)" color="ink" data={bars(c.tokens, c.leftover)} />}
          </div>
          <p className="mt-4 text-small">{c.note}</p>
        </div>
      ))}
    </div>
  );
}

function Chart({ name, color, data }: { name: string; color: 'ink' | 'accent'; data: { label: string; value: number }[] }) {
  return (
    <div className="flex flex-col items-start">
      <Bars data={data} color={color} height={72} barWidth={40} gap={16} />
      <span className="text-small text-ink-muted">{name}</span>
    </div>
  );
}
