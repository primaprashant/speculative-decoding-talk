import { ROUNDS_OF_100 } from '../../data/cup-of';

// Thumbnail of the slide 27 chart for checkpoints: kept guesses (accent) plus the leftover (big)
// fill the big model's odds (big outline) exactly. Static.

const SCALE = 3; // px per round

export default function MiniOdds() {
  return (
    <div className="grid grid-cols-[repeat(3,120px)] text-small">
      {ROUNDS_OF_100.map(({ label, p, q }) => (
        <div key={label} className="flex h-[190px] items-end justify-center border-b-2 border-rule-strong">
          <div className="flex w-[56px] flex-col-reverse border-2 border-big" style={{ height: p * SCALE }}>
            <div className="bg-accent" style={{ height: `${(Math.min(p, q) / p) * 100}%` }} />
            <div className="grow bg-big" />
          </div>
        </div>
      ))}
      {ROUNDS_OF_100.map(({ label }) => (
        <p key={label} className="mt-2 text-center text-ink-muted">
          {label}
        </p>
      ))}
    </div>
  );
}
