// Measured: Qwen3-4B-bf16 + Qwen3-0.6B-4bit, greedy, 200 tokens, best k per prompt, median of 3 runs
// (k sweep in src/data/k-sweep.ts, sources in docs/talk/numbers.md).
export const TEXT_TYPES = [
  { name: 'Counting', prompt: 'Count from 1 to 60', k: 8, accepted: 0.95, perPass: 8.55, speedup: 5.65 },
  { name: 'Python code', prompt: 'is_palindrome with doctests', k: 5, accepted: 0.58, perPass: 3.85, speedup: 2.81 },
  { name: 'Explaining', prompt: 'Explain a hash table', k: 4, accepted: 0.43, perPass: 2.74, speedup: 2.03 },
  { name: 'Story', prompt: 'A lighthouse keeper who collects sounds', k: 3, accepted: 0.33, perPass: 1.96, speedup: 1.64 },
];

// Same, sampling at temperature 0.7, k = 4, in the same order (median of 3 seeds).
export const SAMPLED = [3.7, 2.51, 1.95, 1.57];
