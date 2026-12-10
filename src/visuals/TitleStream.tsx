import { useEffect, useRef, useState } from 'react';
import { useStep } from './useStep';

// Slide 1: sentences typed by speculative decoding, on a loop while the slide shows.
// The small model's guesses appear faint in vermilion, one pass checks them all at once:
// kept guesses turn solid, the first wrong one and those after it are struck out, and the
// token from the check follows in indigo. Every round has k = 4 guesses and ends with one
// token from the check, as in the code. Sentence 2 uses the running example's rounds
// (slides 15–18, 35) with a shorter prompt, so it fits on one line.

type Round = { guesses: string[]; kept: number; fix: string };
type Kind = 'prompt' | 'draft' | 'kept' | 'rejected' | 'big';
type Token = { text: string; kind: Kind };

// Each sentence fits on one line at text-title.
const SENTENCES: { prompt: string; rounds: Round[] }[] = [
  {
    prompt: 'Welcome to PyCon',
    rounds: [
      { guesses: [' Mini', ' Tokyo', ' 2025', '!'], kept: 2, fix: ' 2026' },
    ],
  },
  {
    prompt: 'I brew a',
    rounds: [
      { guesses: [' cup', ' of', ' coffee', ' in'], kept: 3, fix: ' with' },
      { guesses: [' a', ' V60', ' and', ' a'], kept: 4, fix: ' paper' },
    ],
  },
  {
    prompt: 'Count:',
    rounds: [
      { guesses: [' 1,', ' 2,', ' 3,', ' 4,'], kept: 4, fix: ' 5,' },
      { guesses: [' 6,', ' 7,', ' 8,', ' 9,'], kept: 4, fix: ' 10' },
    ],
  },
];

// Pace in ms, slow enough to follow from the back of the room.
const PACE = { start: 600, guess: 200, beforeCheck: 600, showReject: 900, showKeep: 350, afterRound: 500, hold: 1000, fade: 300 };

const CLASS: Record<Kind, string> = {
  prompt: 'text-ink-muted',
  draft: 'text-accent opacity-40',
  kept: 'text-accent',
  rejected: 'text-rejected line-through decoration-4',
  big: 'text-big',
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function TitleStream() {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useStep(ref);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [visible, setVisible] = useState(true);
  const [passes, setPasses] = useState(0);

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    const wait = async (ms: number) => {
      await sleep(ms);
      if (stopped) throw new Error('stopped');
    };

    async function play() {
      for (let s = 0; ; s = (s + 1) % SENTENCES.length) {
        const { prompt, rounds } = SENTENCES[s];
        let done: Token[] = [{ text: prompt, kind: 'prompt' }];
        setTokens(done);
        setPasses(0);
        setVisible(true);
        await wait(PACE.start);
        for (const [r, { guesses, kept, fix }] of rounds.entries()) {
          for (let i = 1; i <= guesses.length; i++) {
            setTokens([...done, ...guesses.slice(0, i).map((text) => ({ text, kind: 'draft' as const }))]);
            await wait(PACE.guess);
          }
          await wait(PACE.beforeCheck);
          const checked = guesses.map((text, i): Token => ({ text, kind: i < kept ? 'kept' : 'rejected' }));
          setTokens([...done, ...checked]);
          setPasses(r + 1);
          await wait(kept < guesses.length ? PACE.showReject : PACE.showKeep);
          done = [...done, ...checked.slice(0, kept), { text: fix, kind: 'big' }];
          setTokens(done);
          await wait(PACE.afterRound);
        }
        await wait(PACE.hold);
        setVisible(false);
        await wait(PACE.fade);
      }
    }

    play().catch(() => {});
    return () => {
      stopped = true;
    };
  }, [active]);

  const generated = tokens.filter((tok) => tok.kind === 'kept' || tok.kind === 'big').length;

  return (
    <div ref={ref}>
      <div className="mb-8 flex gap-16 text-small">
        <p className="text-accent">small model guesses</p>
        <p className="text-big">big model checks</p>
        <p className={`ml-auto text-ink-muted tabular-nums transition-opacity duration-500 ${visible && passes ? 'opacity-100' : 'opacity-0'}`}>
          {generated} tokens in {passes} big-model {passes === 1 ? 'pass' : 'passes'}
        </p>
      </div>
      <p className={`text-title whitespace-nowrap transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}>
        {tokens.map((tok, i) => (
          <span key={i} className={`whitespace-pre transition-opacity duration-200 ${CLASS[tok.kind]}`}>
            {tok.text}
          </span>
        ))}
      </p>
    </div>
  );
}
