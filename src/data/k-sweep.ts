// PLACEHOLDER k sweep for slide 40, not measured. Replace with
// `bench.py --target mlx-community/Qwen3-4B-bf16 --k 1 2 3 4 6 8` (docs/talk/numbers.md).
export const PLACEHOLDER = true;
export const KS = [1, 2, 3, 4, 6, 8];
export const SWEEP = [
  { name: 'Counting', speedup: [1.8, 2.6, 3.3, 3.8, 4.18, 4.1] },
  { name: 'Python code', speedup: [1.6, 2.1, 2.4, 2.53, 2.4, 2.2] },
  { name: 'Explanation', speedup: [1.5, 1.8, 1.95, 2.02, 1.9, 1.7] },
  { name: 'Surreal story', speedup: [1.4, 1.57, 1.5, 1.35, 1.1, 0.9] },
];
