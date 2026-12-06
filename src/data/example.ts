// The running example from docs/talk/example.md (illustrative, not measured).

export const ROUNDS = [
  {
    context: ['Every', ' morning', ' I', ' brew', ' a'],
    guesses: [' cup', ' of', ' coffee', ' in'],
    picks: [' cup', ' of', ' coffee', ' with', null], // null: not needed this round
  },
  {
    context: ['Every', ' morning', ' I', ' brew', ' a', ' cup', ' of', ' coffee', ' with'],
    guesses: [' a', ' V60', ' and', ' a'],
    picks: [' a', ' V60', ' and', ' a', ' paper'],
  },
];

export const NEXT_AFTER = 'Every morning I brew a cup of coffee with a';

// Next-token odds after NEXT_AFTER: p is the big model (coffee nerd), q the small one (generalist).
export const ODDS = [
  { label: 'V60', p: 0.5, q: 0.3 },
  { label: 'Chemex', p: 0.25, q: 0.2 },
  { label: 'AeroPress', p: 0.15, q: 0.1 },
  { label: 'machine', p: 0.1, q: 0.4 },
];
