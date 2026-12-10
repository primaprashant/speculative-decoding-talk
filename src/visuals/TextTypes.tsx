import { TEXT_TYPES } from '../data/text-types';

// Slide 37: speed-up by text type, easy to hard. Bar length is the speed-up, with the share of
// guesses kept beside it. Static.

const SCALE = 38; // px per 1x, so the longest bar (5.65x) fits beside its label

export default function TextTypes() {
  return (
    <div className="grid grid-cols-[260px_auto_1fr] items-center gap-x-6 gap-y-5 tabular-nums">
      {TEXT_TYPES.map((t) => (
        <div key={t.name} className="contents">
          <p className="text-body">{t.name}</p>
          <div className="h-12 bg-accent" style={{ width: t.speedup * SCALE }} />
          <p className="text-small whitespace-nowrap text-ink-muted">
            <span className="mr-4 text-body font-bold text-ink">{t.speedup.toFixed(2)}×</span>
            {Math.round(t.accepted * 100)}% kept
          </p>
        </div>
      ))}
    </div>
  );
}
