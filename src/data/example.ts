// The running example from docs/talk/example.md (illustrative, not measured).

// Slides 15 to 17: round 1, one column per guess plus the extra column. q is the small
// model's top 3, p the big model's top 3 at the same position (docs/talk/example.md).
type Odds = { label: string; value: number }[];
const odds = (pairs: [string, number][]): Odds => pairs.map(([label, value]) => ({ label, value }));

export const ROUND_CONTEXT = 'Every morning I brew a';

export const ROUND_COLUMNS: { guess: string | null; q: Odds | null; p: Odds; result: 'accepted' | 'rejected' | 'unused'; fix?: string }[] = [
  { guess: 'cup', q: odds([['cup', 0.7], ['pot', 0.2], ['fresh', 0.1]]), p: odds([['cup', 0.75], ['pot', 0.15], ['fresh', 0.1]]), result: 'accepted' },
  { guess: 'of', q: odds([['of', 0.9], ['for', 0.05], ['and', 0.05]]), p: odds([['of', 0.95], ['for', 0.03], ['and', 0.02]]), result: 'accepted' },
  { guess: 'coffee', q: odds([['coffee', 0.8], ['tea', 0.15], ['latte', 0.05]]), p: odds([['coffee', 0.85], ['tea', 0.1], ['latte', 0.05]]), result: 'accepted' },
  { guess: 'in', q: odds([['in', 0.5], ['with', 0.3], ['and', 0.2]]), p: odds([['with', 0.6], ['and', 0.3], ['in', 0.1]]), result: 'rejected', fix: 'with' },
  { guess: null, q: null, p: odds([['the', 0.4], ['a', 0.3], ['my', 0.3]]), result: 'unused' },
];

// Slide 18: the worst and best case of a round, k = 4.
export const WORST = { context: 'Every morning I brew a', guesses: ['pot', 'of', 'hot', 'tea'], fix: 'cup' };
export const BEST = {
  context: 'Every morning I brew a cup of coffee with',
  guesses: ['a', 'V60', 'and', 'a'],
  extra: odds([['paper', 0.55], ['filter', 0.25], ['scale', 0.2]]),
};
