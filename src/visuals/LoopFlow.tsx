// Slides 19 and 27b: the whole loop as a flowchart, all at once. On slide 19 the "Accepted?"
// step is muted and points to part 4; with `math` (27b) it and "Replace" get part 4's two rules. Static.

type Box = { x: number; y: number; w: number; h: number };

const W = 1600;
const H = 650;
const TOP = 50; // room for the "guesses left" arrow above the boxes

const box = {
  guess: { x: 0, y: TOP, w: 330, h: 170 },
  check: { x: 410, y: TOP, w: 330, h: 170 },
  accept: { x: 820, y: TOP, w: 280, h: 170 },
  keep: { x: 1260, y: TOP, w: 340, h: 170 },
  extra: { x: 1260, y: 320, w: 340, h: 180 },
  replace: { x: 820, y: 320, w: 380, h: 180 },
  rewind: { x: 820, y: 560, w: 780, h: 90 },
} satisfies Record<string, Box>;

const mid = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const right = (b: Box) => b.x + b.w;
const bottom = (b: Box) => b.y + b.h;

// Arrows as polylines, ending at the target's edge.
const arrows: { points: [number, number][]; label?: string; at?: [number, number] }[] = [
  { points: [[right(box.guess), mid(box.guess).y], [box.check.x, mid(box.check).y]] },
  { points: [[right(box.check), mid(box.check).y], [box.accept.x, mid(box.accept).y]] },
  { points: [[right(box.accept), mid(box.accept).y], [box.keep.x, mid(box.keep).y]], label: 'yes', at: [1160, TOP + 37] },
  { points: [[mid(box.keep).x, box.keep.y], [mid(box.keep).x, 16], [mid(box.accept).x, 16], [mid(box.accept).x, box.accept.y]], label: 'guesses left', at: [1110, -30] },
  { points: [[mid(box.keep).x, bottom(box.keep)], [mid(box.keep).x, box.extra.y]], label: 'all kept', at: [mid(box.keep).x + 16, 248] },
  { points: [[mid(box.accept).x, bottom(box.accept)], [mid(box.accept).x, box.replace.y]], label: 'no', at: [mid(box.accept).x + 16, 248] },
  { points: [[mid(box.replace).x, bottom(box.replace)], [mid(box.replace).x, box.rewind.y]] },
  { points: [[mid(box.extra).x, bottom(box.extra)], [mid(box.extra).x, box.rewind.y]] },
  { points: [[box.rewind.x, mid(box.rewind).y], [mid(box.guess).x, mid(box.rewind).y], [mid(box.guess).x, bottom(box.guess)]], label: 'next round', at: [mid(box.guess).x + 16, 552] },
];

// Each box: a one-word step in bold, then a short detail (beside it in short, wide boxes). "Keep" is in the accepted-guess color.
const steps = (math: boolean): { at: Box; n?: number; title: string; detail: string; muted?: boolean; accent?: boolean }[] => [
  { at: box.guess, n: 1, title: 'Guess', detail: 'small model, k tokens' },
  { at: box.check, n: 2, title: 'Check', detail: 'big model, one pass' },
  math
    ? { at: box.accept, n: 3, title: 'Accepted?', detail: 'min(1,\u00a0p/q)' }
    : { at: box.accept, n: 3, title: 'Accepted?', detail: 'next guess, see part 4', muted: true },
  { at: box.keep, title: 'Keep', detail: 'then the next guess', accent: true },
  { at: box.extra, n: 4, title: 'Extra token', detail: 'one more, from the last prediction' },
  { at: box.replace, n: 5, title: 'Replace', detail: math ? 'from max(p\u00a0−\u00a0q,\u00a00), drop the rest' : 'token from the check, drop the rest' },
  { at: box.rewind, n: 6, title: 'Rewind', detail: 'both models forget dropped guesses' },
];

const ARROW = 'var(--color-ink-muted)';

export default function LoopFlow({ math = false }: { math?: boolean }) {
  return (
    <div className="relative text-small" style={{ width: W, height: H }}>
      <svg width={W} height={H} className="absolute inset-0 overflow-visible">
        <defs>
          <marker id="loop-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={ARROW} />
          </marker>
        </defs>
        {arrows.map(({ points }, i) => (
          <polyline key={i} points={points.map((p) => p.join(',')).join(' ')} fill="none" stroke={ARROW} strokeWidth={2} markerEnd="url(#loop-arrow)" />
        ))}
      </svg>
      {arrows.map(({ label, at }, i) =>
        label && at ? (
          <span key={i} className="absolute text-ink-muted" style={{ left: at[0], top: at[1] }}>
            {label}
          </span>
        ) : null,
      )}
      {steps(math).map(({ at, n, title, detail, muted, accent }) => (
        <div
          key={title}
          className={`absolute flex border-2 bg-paper px-6 py-4 ${at.h < 120 ? 'items-baseline gap-6' : 'flex-col'} ${muted ? 'border-rule-strong text-ink-muted' : 'border-rule-strong'}`}
          style={{ left: at.x, top: at.y, width: at.w, height: at.h }}
        >
          <p className={`flex items-baseline gap-4 text-body font-bold ${accent ? 'text-accent' : ''}`}>
            {n && <span className="text-small font-normal text-ink-muted tabular-nums">{n}</span>}
            {title}
          </p>
          <p className={`text-pretty ${muted ? '' : 'text-ink-muted'}`}>{detail}</p>
        </div>
      ))}
    </div>
  );
}
