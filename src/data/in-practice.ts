// Slide 42b: one long sentence, round by round (illustrative, see docs/talk/example.md).
// Rounds 1 and 2 are the running example. k = 4 guesses per round; `kept` guesses are accepted,
// the rest are thrown away; `check` is the token from the check (the new token after a rejection,
// or the extra token when all 4 are kept).

export const K = 4;

export const PROMPT = 'Every morning I brew a';

export const ROUNDS: { guesses: string[]; kept: number; check: string }[] = [
  { guesses: ['cup', 'of', 'coffee', 'in'], kept: 3, check: 'with' },
  { guesses: ['a', 'V60', 'and', 'a'], kept: 4, check: 'paper' },
  { guesses: ['filter', '.', 'I', 'use'], kept: 1, check: ',' },
  { guesses: ['and', 'I', 'drink', 'it'], kept: 0, check: 'then' },
  { guesses: ['I', 'sit', 'by', 'the'], kept: 4, check: 'window' },
  { guesses: ['and', 'drink', 'it', 'slowly'], kept: 4, check: '.' },
];
