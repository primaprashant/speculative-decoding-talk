// Thumbnail of the slide 39 guess chain for slide 41: the chance each of 6 guesses is kept, on easy
// text (0.9 per guess) and hard text (0.5 per guess). Static.

const ROWS = [
  { name: 'easy', chance: 0.9 },
  { name: 'hard', chance: 0.5 },
];
const BOX = 80;

export default function MiniChain() {
  return (
    <div className="grid grid-cols-[auto_repeat(6,44px)] items-end gap-x-2 gap-y-4 text-small text-ink-muted">
      {ROWS.map(({ name, chance }) => (
        <div key={name} className="contents">
          <p className="mr-3 self-center">{name}</p>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="relative border-2 border-rule-strong" style={{ height: BOX }}>
              <div className="absolute inset-x-0 bottom-0 bg-accent" style={{ height: chance ** (i + 1) * (BOX - 4) }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
