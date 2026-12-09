import { ROUNDS_OF_100 } from '../data/cup-of';

// Slides 22 to 27: coffee, tea and milk as rounds out of 100. The big model's count p is an ink
// outline; the slides fill it in with kept guesses (accent), rejected guesses (rule-strong) and
// tokens from the check (ink). Every slide uses the same columns, so nothing moves. Static.

export type Stage = 'want' | 'keep' | 'ratio' | 'wrong' | 'missing' | 'fixed';

const SCALE = 6; // px per round
const HEIGHT = 60 * SCALE + 20;
const BAR = 120;
const REJECTED = 40; // rounds where the small model's guess is rejected

type Fill = 'accent' | 'rejected' | 'ink';
type Segment = { from: number; size: number; fill: Fill; label: string };

const FILL: Record<Fill, string> = { accent: 'bg-accent text-paper', rejected: 'bg-rule-strong text-ink', ink: 'bg-ink text-paper' };

function column({ p, q }: { p: number; q: number }, stage: Stage): { segments: Segment[]; caption: string } {
  const kept = Math.min(p, q);
  const keptSeg: Segment = { from: 0, size: kept, fill: 'accent', label: `${kept}` };
  switch (stage) {
    case 'want':
      return { segments: [], caption: '' };
    case 'keep':
    case 'ratio':
      return {
        segments: [keptSeg, ...(q > p ? [{ from: p, size: q - p, fill: 'rejected' as const, label: `${q - p}` }] : [])],
        caption: q > p ? `keep ${kept} of ${q}` : `keep all ${q}`,
      };
    case 'wrong': {
      const refill = (REJECTED * p) / 100;
      return { segments: [keptSeg, { from: kept, size: refill, fill: 'ink', label: `+${refill}` }], caption: `${kept + refill}, wants ${p}` };
    }
    case 'missing':
      return { segments: [keptSeg, { from: kept, size: p - kept, fill: 'ink', label: `${p - kept}` }], caption: `missing ${p - kept}` };
    case 'fixed':
      return { segments: [keptSeg, { from: kept, size: p - kept, fill: 'ink', label: `${p - kept}` }], caption: `${kept} + ${p - kept} = ${p}` };
  }
}

// Slides 24 to 26: the numbers under each column, with a total column on the right.
type Row = { label: string; value: (o: { p: number; q: number }) => string | number; total?: string; bold?: boolean };
const kept = ({ p, q }: { p: number; q: number }) => Math.min(p, q);

const TABLES: Partial<Record<Stage, Row[]>> = {
  ratio: [
    { label: 'p', value: ({ p }) => (p / 100).toFixed(2) },
    { label: 'q', value: ({ q }) => (q / 100).toFixed(2) },
    { label: 'p / q', value: ({ p, q }) => (p / q).toFixed(2) },
    { label: 'accept', value: ({ p, q }) => Math.min(1, Number((p / q).toFixed(2))), bold: true },
  ],
  wrong: [
    { label: 'kept', value: kept, total: '60' },
    { label: `${REJECTED} × p`, value: ({ p }) => (REJECTED * p) / 100, total: `${REJECTED}` },
    { label: 'gets', value: (o) => kept(o) + (REJECTED * o.p) / 100, total: '100', bold: true },
    { label: 'wants', value: ({ p }) => p, total: '100' },
  ],
  missing: [
    { label: 'wants', value: ({ p }) => p, total: '100' },
    { label: 'kept', value: kept, total: '60' },
    { label: 'missing', value: (o) => o.p - kept(o), total: `${REJECTED}`, bold: true },
    { label: `÷ ${REJECTED}`, value: (o) => (o.p - kept(o)) / REJECTED, total: '1' },
  ],
};

const COLUMNS = '140px repeat(3, 240px) 140px';

export default function OutOf100({ stage }: { stage: Stage }) {
  const cols = ROUNDS_OF_100.map((o) => ({ ...o, ...column(o, stage) }));
  const table = TABLES[stage];
  return (
    <div className="grid items-baseline text-small tabular-nums" style={{ gridTemplateColumns: COLUMNS }}>
      <div />
      {cols.map(({ label, p, segments }) => (
        <div key={label} className="relative border-b-2 border-rule-strong" style={{ height: HEIGHT }}>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2" style={{ width: BAR, height: HEIGHT }}>
            {segments.filter((seg) => seg.size > 0).map((seg) => {
              const inside = seg.size * SCALE >= 40;
              return (
                <div key={seg.fill} className={`absolute inset-x-0 ${FILL[seg.fill]}`} style={{ bottom: seg.from * SCALE, height: seg.size * SCALE }}>
                  <span className={`absolute font-bold ${inside ? 'inset-0 flex items-center justify-center' : 'top-1/2 left-full ml-3 -translate-y-1/2 text-ink'}`}>{seg.label}</span>
                </div>
              );
            })}
            <div className="absolute inset-x-0 bottom-0 border-2 border-ink" style={{ height: p * SCALE }} />
            <span className="absolute right-full mr-3 translate-y-1/2" style={{ bottom: p * SCALE }}>
              {p}
            </span>
          </div>
        </div>
      ))}
      <div />
      <div />
      {cols.map(({ label }) => (
        <p key={label} className="mt-3 text-center text-body">
          {label}
        </p>
      ))}
      <p className="text-center text-body text-ink-muted">{table?.some((row) => row.total) ? 'total' : ''}</p>
      {!table && stage !== 'want' && (
        <>
          <div />
          {cols.map(({ label, caption }) => (
            <p key={label} className="text-center text-ink-muted">
              {caption}
            </p>
          ))}
          <div />
        </>
      )}
      {table?.map((row, i) => (
        <div key={row.label} className={`contents ${row.bold ? 'font-bold' : ''}`}>
          <p className={`text-ink-muted ${i === 0 ? 'mt-8' : ''}`}>{row.label}</p>
          {cols.map((o) => (
            <p key={o.label} className={`text-center ${i === 0 ? 'mt-8' : ''}`}>
              {row.value(o)}
            </p>
          ))}
          <p className={`text-center ${i === 0 ? 'mt-8' : ''}`}>{row.total ?? ''}</p>
        </div>
      ))}
    </div>
  );
}

const SWATCH = { outline: 'border-2 border-ink', accent: 'bg-accent', rejected: 'bg-rule-strong', ink: 'bg-ink' };

const LEGEND: Record<Stage, { swatch: keyof typeof SWATCH; text: string }[]> = {
  want: [{ swatch: 'outline', text: 'big model wants' }],
  keep: [
    { swatch: 'outline', text: 'big model wants' },
    { swatch: 'accent', text: 'guess kept' },
    { swatch: 'rejected', text: 'guess rejected' },
  ],
  ratio: [],
  wrong: [
    { swatch: 'outline', text: 'big model wants' },
    { swatch: 'accent', text: 'guess kept' },
    { swatch: 'ink', text: 'refill from the big model’s odds' },
  ],
  missing: [
    { swatch: 'outline', text: 'big model wants' },
    { swatch: 'accent', text: 'guess kept' },
    { swatch: 'ink', text: 'missing' },
  ],
  fixed: [
    { swatch: 'outline', text: 'big model wants' },
    { swatch: 'accent', text: 'guess kept' },
    { swatch: 'ink', text: 'filled from the leftover' },
  ],
};
LEGEND.ratio = LEGEND.keep;

export function OutOf100Legend({ stage }: { stage: Stage }) {
  return (
    <ul className="flex flex-col gap-4 text-small">
      {LEGEND[stage].map(({ swatch, text }) => (
        <li key={text} className="flex items-center gap-4">
          <span className={`h-7 w-7 shrink-0 ${SWATCH[swatch]}`} />
          {text}
        </li>
      ))}
    </ul>
  );
}
