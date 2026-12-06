import { useRef } from 'react';
import { CODE, PLACEHOLDER, STORY } from '../data/token-origin';
import { useStep } from './useStep';
import { tokenClass } from './parts/tokens';

// Slide 38: generated text colored by origin: accepted guess (accent) or the big model's own token (ink).
// Step 1 zooms in on one line of each.

type Tok = (typeof CODE)[number];

const share = (toks: Tok[]) => Math.round((100 * toks.filter(([, o]) => o === 'guess').length) / toks.length);
const render = (toks: Tok[]) => toks.map(([text, origin], i) => <span key={i} className={tokenClass[origin]}>{text}</span>);

// The zoomed lines: the last line of the code, the first clause of the story.
const codeLine = CODE.slice(CODE.map(([t]) => t).lastIndexOf('\n') + 1);
const storyLine = STORY.slice(0, STORY.findIndex(([t]) => t === ':') + 1);

export default function TokenOrigin() {
  const ref = useRef<HTMLDivElement>(null);
  const { step } = useStep(ref);
  const zoom = step >= 1;

  return (
    <div ref={ref} className="flex flex-col">
      <div className="grid h-[500px] grid-cols-[1060px_1fr] gap-x-20">
        <div>
          <p className="text-body font-bold">Code: {share(CODE)}% guessed</p>
          {zoom ? (
            <pre className="mt-8 font-mono text-code">{render(codeLine)}</pre>
          ) : (
            <pre className="mt-8 font-mono text-code">{render(CODE)}</pre>
          )}
        </div>
        <div>
          <p className="text-body font-bold">Story: {share(STORY)}% guessed</p>
          <p className={`mt-6 ${zoom ? 'text-body' : 'text-small'}`}>{render(zoom ? storyLine : STORY)}</p>
        </div>
      </div>
      <div className="mt-14 flex gap-16 text-small">
        <span className={tokenClass.guess}>accepted guess</span>
        <span className={tokenClass.big}>big model’s own token</span>
        <span className="text-ink-muted">“guessed”: share of tokens that were accepted guesses</span>
        {PLACEHOLDER && <span className="text-ink-muted">[placeholder data]</span>}
      </div>
    </div>
  );
}
