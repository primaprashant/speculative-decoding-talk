// Slide 39: a guess only counts if every guess before it was kept. Each box is one guess the small
// model paid for; the accent fill is the chance it's kept (illustrative per-guess chances, see
// docs/talk/numbers.md). Static.

const K = 6;
const HEIGHT = 150;
const ROWS = [
  { name: 'Easy text', detail: 'each guess right 9 times in 10', chance: 0.9 },
  { name: 'Hard text', detail: 'each guess right half the time', chance: 0.5 },
];

export default function GuessChain() {
  return (
    <div className="grid grid-cols-[560px_repeat(6,100px)] items-end gap-x-8 tabular-nums">
      {ROWS.map(({ name, detail, chance }, r) => {
        const kept = Array.from({ length: K }, (_, i) => chance ** (i + 1));
        const perPass = 1 + kept.reduce((a, b) => a + b, 0);
        return (
          <div key={name} className="contents">
            <div className={`self-center ${r > 0 ? 'mt-16' : ''}`}>
              <p className="text-body font-bold">{name}</p>
              <p className="text-small text-ink-muted">{detail}</p>
              <p className="mt-3 text-body whitespace-nowrap">{perPass.toFixed(1)} tokens per big pass</p>
            </div>
            {kept.map((value, i) => (
              <div key={i} className={`flex flex-col items-center ${r > 0 ? 'mt-16' : ''}`}>
                <span className="mb-2 text-small">{value.toFixed(2)}</span>
                <div className="relative w-full border-2 border-rule-strong" style={{ height: HEIGHT }}>
                  <div className="absolute inset-x-0 bottom-0 bg-accent" style={{ height: value * (HEIGHT - 4) }} />
                </div>
                <span className="mt-2 text-small text-ink-muted">guess {i + 1}</span>
              </div>
            ))}
            {r === ROWS.length - 1 && (
              <>
                <span />
                <span />
                <span />
                <span />
                <div className="col-span-3 mt-3">
                  <div className="h-4 border-2 border-t-0 border-ink-muted" />
                  <p className="mt-1 text-center text-small text-ink-muted">paid for, almost never used</p>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
