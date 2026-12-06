// The "So far" list on the checkpoint slides (12, 20, 28, 36). Each checkpoint shows a prefix.
export const soFar = [
  'LLMs write one token per pass, and each pass reads the whole model from memory.',
  'Feeding in 8 tokens costs about the same as 1, and gives a prediction at every position.',
  'The small model guesses k tokens. The big model checks them in one pass. Keep the matching ones, plus one token from the big model.',
  'The big model decides every token. The small model only decides the speed.',
  'It fits in about 64 lines of Python: LM with rewind, the four-step loop, and verify.',
  'Live: same text, about 2.5× faster.',
  'With sampling, accept with min(1, p/q). On rejection, sample from max(p − q, 0).',
  'Kept plus leftover equals the big model’s odds, for any small model.',
];
