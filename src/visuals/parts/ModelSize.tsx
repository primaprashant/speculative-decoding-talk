// A model's size in memory as squares of 100 MB: 80 for the big model (8 GB), 4 for the
// small one (0.4 GB). Big in the big color, small in accent, like their p and q bars. Static.

const SIZE = { big: 80, small: 4 };
const COLUMNS = 10;

interface Props {
  kind: 'big' | 'small';
  /** Square side in px. */
  cell?: number;
}

export default function ModelSize({ kind, cell = 22 }: Props) {
  const gap = Math.round(cell / 4);
  return (
    <div
      className="grid w-max content-end"
      style={{ gridTemplateColumns: `repeat(${Math.min(SIZE[kind], COLUMNS)}, ${cell}px)`, gap }}
      aria-label={`${kind} model, ${SIZE[kind] * 100} MB`}
    >
      {Array.from({ length: SIZE[kind] }, (_, i) => (
        <div key={i} className={kind === 'big' ? 'bg-big' : 'bg-accent'} style={{ height: cell }} />
      ))}
    </div>
  );
}
