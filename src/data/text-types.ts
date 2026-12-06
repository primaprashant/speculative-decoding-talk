// Measured: Qwen3-4B-bf16 + Qwen3-0.6B-4bit, greedy, 200 tokens, best k per prompt (talk repo README).
export const TEXT_TYPES = [
  { name: 'Counting', prompt: 'Count from 1 to 60', accepted: 0.97, perPass: 6.84, speedup: 4.18 },
  { name: 'Python code', prompt: 'is_palindrome with doctests', accepted: 0.53, perPass: 3.12, speedup: 2.53 },
  { name: 'Explanation', prompt: 'Explain a hash table', accepted: 0.43, perPass: 2.74, speedup: 2.02 },
  { name: 'Surreal story', prompt: 'A lighthouse keeper who collects sounds', accepted: 0.41, perPass: 1.8, speedup: 1.57 },
];

// Same, sampling at temperature 0.7, k = 4, in the same order.
export const SAMPLED = [3.12, 1.97, 1.66, 1.29];
