import { TEXT_TYPES } from '../data/text-types';

// Slide 37: speed-up by text type, easy to hard. Bar length is the speed-up; 1.0× is marked.

const SCALE = 160; // px per 1x

export default function TextTypes() {
  return (
    <div className="relative mt-10 grid grid-cols-[500px_1fr] gap-y-6">
      {TEXT_TYPES.map((t) => (
        <div key={t.name} className="contents">
          <div>
            <p className="text-body">{t.name}</p>
            <p className="text-small text-ink-muted">{t.prompt}</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="h-14 bg-ink" style={{ width: t.speedup * SCALE }} />
            <div>
              <p className="text-body font-bold tabular-nums">{t.speedup.toFixed(2)}×</p>
              <p className="text-small tabular-nums whitespace-nowrap text-ink-muted">
                {Math.round(t.accepted * 100)}% accepted, {t.perPass.toFixed(2)} per pass
              </p>
            </div>
          </div>
        </div>
      ))}
      <div className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-paper" style={{ left: 500 + SCALE - 1 }} />
      <p className="absolute -top-12 text-small text-ink-muted" style={{ left: 500 + SCALE - 14 }}>
        1×
      </p>
    </div>
  );
}
