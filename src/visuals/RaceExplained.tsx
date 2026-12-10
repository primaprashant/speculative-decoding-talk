import trace from '../data/race-trace.json';
import { tokenClass } from './parts/tokens';

// Slide 38: the race from slide 3, explained. The speculative output in large type: every big pass
// is a run of accepted guesses (accent) ending in one token from the check (big). Rejected guesses
// are left out of the text and only counted. Beside it, the numbers that explain the speed. Static.

const K = 5; // guesses per round in the recorded run

const tokens = trace.speculative.filter((tok) => tok.origin !== 'rejected');
const passes = new Set(trace.speculative.map((tok) => tok.t)).size;
// The text starts at the code block, so it fits; the stats still count the whole run.
const shown = tokens.slice(tokens.findIndex((tok) => tok.text.includes('```')));
const perPass = tokens.length / passes;
const keptShare = (perPass - 1) / K;

const stats = [
  { value: `${passes} big passes`, note: `instead of ${trace.plain.length}` },
  { value: `${perPass.toFixed(1)} tokens per pass`, note: 'instead of 1' },
  { value: `${Math.round(keptShare * 100)}% of guesses kept`, note: 'the acceptance rate' },
];

export default function RaceExplained() {
  return (
    <div className="grid grid-cols-[1fr_440px] gap-x-20">
      <pre className="font-mono text-code whitespace-pre-wrap">
        {shown.map((tok, i) => (
          <span key={i} className={tok.origin === 'accepted' ? tokenClass.guess : tokenClass.big}>
            {i === shown.length - 1 ? tok.text.trimEnd() : tok.text}
          </span>
        ))}
      </pre>
      <div className="flex flex-col gap-10">
        {stats.map(({ value, note }) => (
          <div key={value}>
            <p className="text-body font-bold tabular-nums">{value}</p>
            <p className="text-small text-ink-muted tabular-nums">{note}</p>
          </div>
        ))}
        <div className="mt-auto flex flex-col gap-2 text-small">
          <p className={tokenClass.guess}>accepted guesses</p>
          <p className={tokenClass.big}>+ 1 token from the check</p>
          <p className="text-ink-muted">= one big pass</p>
        </div>
      </div>
    </div>
  );
}
