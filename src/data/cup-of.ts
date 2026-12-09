// Part 2's running sentence and Qwen3-4B bf16 numbers for it. Sources in docs/talk/numbers.md.

export type Odds = { label: string; value: number }[];

// "I can't start my day without a cup of" as Qwen3 tokens, measured with mlx_lm.
export const TOKENS = [
  { text: 'I', id: 40 },
  { text: ' can', id: 646 },
  { text: "'t", id: 944 },
  { text: ' start', id: 1191 },
  { text: ' my', id: 847 },
  { text: ' day', id: 1899 },
  { text: ' without', id: 2041 },
  { text: ' a', id: 264 },
  { text: ' cup', id: 10525 },
  { text: ' of', id: 315 },
];

export const VOCAB_SIZE = 151936;

// Slide 7: the last row with a toy vocabulary of three tokens (illustrative).
export const TOY: Odds = [
  { label: 'coffee', value: 0.6 },
  { label: 'tea', value: 0.3 },
  { label: 'milk', value: 0.1 },
];

// Slide 8: three greedy passes, the top 3 of the last row each time (measured).
export const PASSES: { added: string; top: Odds }[] = [
  { added: ' coffee', top: [{ label: 'coffee', value: 0.858 }, { label: 'tea', value: 0.09 }, { label: 'black', value: 0.011 }] },
  { added: '.', top: [{ label: '.', value: 0.809 }, { label: ',', value: 0.159 }, { label: 'and', value: 0.009 }] },
  { added: ' I', top: [{ label: 'I', value: 0.256 }, { label: 'It', value: 0.199 }, { label: 'What', value: 0.094 }] },
];

// Part 4: the same next token, as rounds out of 100. p is the big model's count, q the small model's (illustrative).
export const ROUNDS_OF_100 = [
  { label: 'coffee', p: 60, q: 35 },
  { label: 'tea', p: 30, q: 15 },
  { label: 'milk', p: 10, q: 50 },
];
