// Legend for the part 5 charts: a swatch, then the meaning in ink. Entries keep their place
// when hidden, so the legend never jumps between steps.

const SWATCH = {
  p: 'bg-ink',
  q: 'bg-accent',
  outline: 'border-2 border-ink',
  leftover: 'bg-ink',
  cut: 'bg-rule-strong',
};

export type LegendEntry = { swatch: keyof typeof SWATCH; text: string; show?: boolean };

export const P = { swatch: 'p', text: 'p, big model' } as const;
export const Q = { swatch: 'q', text: 'q, small model' } as const;

export default function OddsLegend({ entries }: { entries: LegendEntry[] }) {
  return (
    <ul className="flex w-[480px] flex-col gap-4 text-small">
      {entries.map((entry) => (
        <li key={entry.text} className={`flex items-center gap-4 transition-opacity duration-200 ${entry.show === false ? 'opacity-0' : 'opacity-100'}`}>
          <span className={`h-7 w-7 shrink-0 ${SWATCH[entry.swatch]}`} />
          {entry.text}
        </li>
      ))}
    </ul>
  );
}
