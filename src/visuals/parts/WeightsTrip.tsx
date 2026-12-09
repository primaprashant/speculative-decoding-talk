// One trip of the weights: memory, a narrow link, the compute cores, and the tokens that
// trip produces. Static. Used on slides 9 and 11.

interface Props {
  memory: BoxProps;
  compute: BoxProps;
  link: { width: number; above?: string; below?: string };
  /** Tokens out of this trip, one per line, with an optional muted label each. */
  outputs: { label?: string; token: string }[];
  /** Output tokens at caption size instead of body size. */
  small?: boolean;
}

export default function WeightsTrip({ memory, compute, link, outputs, small = false }: Props) {
  return (
    <div className="flex items-center text-small">
      <Box {...memory} />
      <div className="relative flex flex-col items-center" style={{ width: link.width }}>
        <span className="absolute bottom-full mb-2 whitespace-nowrap">{link.above}</span>
        <div className="h-[2px] w-full bg-rule-strong" />
        <div className="mt-[10px] h-[2px] w-full bg-rule-strong" />
        <span className="absolute top-full mt-2 whitespace-nowrap text-ink-muted">{link.below}</span>
      </div>
      <Box {...compute} />
      <div className="ml-10 grid grid-cols-[auto_auto] items-baseline gap-x-6">
        {outputs.map(({ label, token }, i) => (
          <div key={i} className="contents">
            <span className="whitespace-nowrap text-ink-muted">{label}</span>
            <span className={small ? undefined : 'text-body'}>{token}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface BoxProps {
  width: number;
  height: number;
  label: string;
  /** Muted line under the label. */
  note?: string;
  /** Label size. */
  large?: boolean;
}

function Box({ width, height, label, note, large }: BoxProps) {
  return (
    <div className="flex shrink-0 flex-col items-center justify-center border-2 border-rule-strong text-center" style={{ width, height }}>
      <span className={large ? 'text-body' : undefined}>{label}</span>
      {note && <span className="text-ink-muted">{note}</span>}
    </div>
  );
}
