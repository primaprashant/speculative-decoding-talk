# Numbers and sources

"Talk repo" means `~/tries/2026-10-27-pycon-speculative-decoding-talk/`. All speeds were measured on an Apple M5 with 32 GB.

| Claim | Value | Source |
| --- | --- | --- |
| Speed-up by text type (Qwen3-4B-bf16 + Qwen3-0.6B-4bit, greedy, best k) | 5.65× (k 8), 2.81× (k 5), 2.03× (k 4), 1.64× (k 3). Kept 95%, 58%, 43%, 33% | k sweep on the M5, December 2026, median of 3 runs |
| k sweep (slide 40), k = 1, 2, 3, 4, 5, 6, 8 | Counting 1.83, 2.62, 3.37, 3.94, 4.47, 4.94, 5.65. Code 1.67, 2.18, 2.32, 2.41, 2.81, 2.33, 2.21. Explaining 1.55, 1.78, 1.85, 2.03, 1.86, 1.68, 1.76. Story 1.42, 1.60, 1.64, 1.57, 1.51, 1.40, 1.16 | Same |
| Same, sampling at T=0.7, k=4 | 3.70×, 2.51×, 1.95×, 1.57× | Same, seeds 0 to 2 |
| Model sizes on disk (slide 14) | Qwen3-4B bf16: 8.04 GB. Qwen3-0.6B 4-bit: 0.34 GB. Same `tokenizer.json`, vocabulary 151,936 | Hugging Face cache, December 2026 |
| Plain decoding speed, Qwen3-4B bf16 | 14.2–14.8 tok/s (15.0 in the race) | Same |
| The race (slides 3, 4, 38): `is_palindrome` prompt, greedy, k=5, first 108 tokens | 15.0 vs 44.8 tok/s, 3.0×. 26 big passes, 4.2 tokens per pass, 63% of guesses kept, identical output. From 3 runs of 200 tokens: 2.90×, 2.82×, 2.81× (middle one shown, cut to fit) | `src/data/race-trace.json`, recorded December 2026 with `code/` |
| Time per pass by tokens fed in, Qwen3-4B bf16 (slide 10) | 68.0, 67.2, 67.4, 69.3, 84.5 ms for 1, 2, 4, 8, 16 | Re-measured December 2026: 300-token context, median of 30 passes |
| Same, other models (backup B5) | Qwen3-0.6B bf16: 12.9, 13.0, 12.4, 12.4, 14.6. Qwen3-0.6B 4-bit: 4.4, 4.7, 7.3, 8.8, 11.9. Qwen3-8B 4-bit: 38.2, 38.4, 43.3, 81.0, 104.7 | Same |
| Story at k=6 with the Qwen3-8B-4bit big model | 0.59× (15% kept). At k=2: 1.37× | Re-measured December 2026, median of 3 runs |
| bf16 near-tie example | `' allows'` 19.125 vs `' index'` 19.0 | Same, finding #1 |
| This implementation vs `mlx_lm`'s built-in speculative decoding | Within about 10% | Same |
| Lines in `code/speculative.py` | 81 total, 64 non-blank, no comments or docstrings | `wc -l`, December 2026 |
| Tokens in "I can't start my day without a cup of" (Qwen3) | 10, ids 40 646 944 1191 847 1899 2041 264 10525 315 | Measured with `mlx_lm` |
| Qwen3 vocabulary size | 151,936 | Model config, measured logits shape `(1, 10, 151936)` |
| Next token after that sentence, Qwen3-4B bf16 | coffee 0.858, tea 0.090, milk 0.0001 | Measured with `mlx_lm` |
| Next greedy tokens after that sentence, Qwen3-4B bf16 (slide 8), top 3 each | coffee 0.858, tea 0.090, black 0.011. "." 0.809, "," 0.159, and 0.009. " I" 0.256, It 0.199, What 0.094 | Measured with `mlx_lm`, float32 softmax, raw text |
| Part 4 example, 1,000,000 simulated rounds (p = 0.6, 0.3, 0.1; q = 0.35, 0.15, 0.5) | Correct rule 0.599, 0.301, 0.100 (distance 0.0008). Resample from p: 0.589, 0.271, 0.140 (distance 0.040) | numpy simulation, seed 0. Re-run December 2026, same result. `verify()` from `code/speculative.py`, 100,000 rounds: 0.599, 0.301, 0.100 |
| M5 memory bandwidth | 153 GB/s | Apple newsroom, M5 announcement (Oct 2025) |
| M5 GPU bf16 math speed (slide 9, the math sliver) | Measured bf16 matmul: 13.2 TFLOP/s at 4096², 8.9 at 8192². 8 GFLOP per token is 0.6–0.9 ms; slide 9 draws 0.9 ms and says "about 1 ms". Apple publishes no figure | `mx.matmul` timing on the M5, December 2026 |
| Acceptance rate, measured | Guesses kept = (tokens per pass − 1) / k. Code at k = 5: (3.85 − 1) / 5 = 57% | k sweep |
| Guess chain on slide 39 | 0.9 per guess: 5.2 tokens per pass at k = 6. 0.5 per guess: 2.0 | Computed, illustrative per-guess chances |
| Original papers | Leviathan, Kalman, Matias, arXiv 2211.17192 (Nov 2022, ICML 2023 oral). Chen et al., arXiv 2302.01318 (Feb 2023, DeepMind). | arXiv |
| Tool flags (slide 42) | llama.cpp `-md`, `--spec-draft-n-max`. MLX-LM `--draft-model`, `--num-draft-tokens`. vLLM `--speculative-config` with `model` and `num_speculative_tokens`. LM Studio: Speculative Decoding, Draft Model | Checked December 2026: llama.cpp `tools/server/README.md`, mlx-lm `generate.py`, vLLM draft-model docs, LM Studio docs |
| MLX-LM flags | `--draft-model`, `--num-draft-tokens` | `[VERIFY]` `mlx_lm/generate.py` |
| LM Studio setting name | "Speculative Decoding" in the model settings | `[VERIFY]` LM Studio docs |
| vLLM flag | `--speculative-config` | `[VERIFY]` vLLM docs |
| Default k in tools (slide 40) | llama.cpp `--spec-draft-n-max` 3, MLX-LM `--num-draft-tokens` 3, LM Studio 3 (blog posts, not official docs), vLLM no default | llama.cpp `common/common.h`, `mlx_lm/generate.py`, vLLM `config/speculative.py`, December 2026 |
| Tools that report the acceptance rate (slide 38) | llama.cpp logs `draft acceptance rate`. vLLM exposes `spec_decode` metrics (names in flux in V1) | llama.cpp `docs/speculative.md`, vLLM metrics design doc |

## Data still to collect

Run these with `code/` (see its README).

1. **Checks before the talk** `[MEASURE]`:
   - The opening prompt prints `same? True` at k=5 (`make demo` in `code/`).

## Slides waiting on data

None. All slide data is measured or marked illustrative.

Content still to fill in: the photo (6), the coffee shop name and photo (37), the QR code URL and LinkedIn handle (43).
