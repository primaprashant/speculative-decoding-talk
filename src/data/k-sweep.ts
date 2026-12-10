// Slide 40: speed-up against k. Qwen3-4B-bf16 + Qwen3-0.6B-4bit, greedy, 200 tokens, the four
// bench.py prompts, median of 3 runs on the M5, December 2026 (docs/talk/numbers.md).
export const KS = [1, 2, 3, 4, 5, 6, 8];
export const SWEEP = [
  { name: 'Counting', speedup: [1.83, 2.62, 3.37, 3.94, 4.47, 4.94, 5.65] },
  { name: 'Python code', speedup: [1.67, 2.18, 2.32, 2.41, 2.81, 2.33, 2.21] },
  { name: 'Explaining', speedup: [1.55, 1.78, 1.85, 2.03, 1.86, 1.68, 1.76] },
  { name: 'Story', speedup: [1.42, 1.6, 1.64, 1.57, 1.51, 1.4, 1.16] },
];
