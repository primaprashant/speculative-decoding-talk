// Expected output of the live bench (slide 27), from the talk repo README, greedy, k=4.
// PLACEHOLDER rows: "..." values still need the real k=4 run (docs/talk/numbers.md).
export const COMMAND = `uv run bench.py --target mlx-community/Qwen3-4B-bf16 \\
    --draft mlx-community/Qwen3-0.6B-4bit --k 4`;

export const OUTPUT = `prompt      k tokens base tok/s spec tok/s speedup accepted tok/round same?
counting    4    ...       14.3       ...     ...x      ...       ...  True
code        4    ...       14.2       36.0   2.53x      53%      3.12  True
explain     4    ...       14.8       29.8   2.02x      43%      2.74  True
story       4    ...       14.5       ...     ...x      ...       ...  True`;
