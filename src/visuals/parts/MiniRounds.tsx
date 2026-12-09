import { BEST, WORST } from '../../data/example';
import { tokenClass } from './tokens';

// Thumbnail of slide 18 for checkpoints: the worst round gives 1 token, the best k + 1. Static.

export default function MiniRounds() {
  return (
    <div className="grid grid-cols-[auto_auto] items-baseline gap-x-6 gap-y-2 whitespace-nowrap">
      <p className="text-body whitespace-nowrap">
        <span className={tokenClass.rejected}>{WORST.guesses[0]}</span> <span className={tokenClass.big}>{WORST.fix}</span>
      </p>
      <p className="text-small text-ink-muted">1 token</p>
      <p className="text-body whitespace-nowrap">
        <span className={tokenClass.guess}>{BEST.guesses.join(' ')}</span> <span className={tokenClass.big}>{BEST.extra[0].label}</span>
      </p>
      <p className="text-small text-ink-muted">5 tokens</p>
    </div>
  );
}
