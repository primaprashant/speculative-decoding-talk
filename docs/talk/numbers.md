# Numbers and sources

"Talk repo" means `~/tries/2026-10-27-pycon-speculative-decoding-talk/`. All speeds were measured on an Apple M5 with 32 GB.

| Claim | Value | Source |
| --- | --- | --- |
| Speed-up by text type (Qwen3-4B-bf16 + Qwen3-0.6B-4bit, greedy, best k) | 4.18×, 2.53×, 2.02×, 1.57× | Talk repo `README.md` |
| Same, sampling at T=0.7, k=4 | 3.12×, 1.97×, 1.66×, 1.29× | Same |
| Plain decoding speed, Qwen3-4B bf16 | 14.2–14.8 tok/s | Same |
| Time per pass by tokens fed in, Qwen3-4B bf16 | 69.3, 68.5, 68.3, 70.3, 83.7 ms for 1, 2, 4, 8, 16 | Same |
| Story at k=6 with the Qwen3-8B-4bit big model | 0.53× | Same |
| bf16 near-tie example | `' allows'` 19.125 vs `' index'` 19.0 | Same, finding #1 |
| This implementation vs `mlx_lm`'s built-in speculative decoding | Within about 10% | Same |
| Lines in `speculative.py` | 120 total, 95 non-blank, 64 code | Counted |
| Tokens in "I can't start my day without a cup of" (Qwen3) | 10, ids 40 646 944 1191 847 1899 2041 264 10525 315 | Measured with `mlx_lm` |
| Qwen3 vocabulary size | 151,936 | Model config, measured logits shape `(1, 10, 151936)` |
| Next token after that sentence, Qwen3-4B bf16 | coffee 0.858, tea 0.090, milk 0.0001 | Measured with `mlx_lm` |
| Next greedy tokens after that sentence, Qwen3-4B bf16 (slide 8), top 3 each | coffee 0.858, tea 0.090, black 0.011. "." 0.809, "," 0.159, and 0.009. " I" 0.256, It 0.199, What 0.094 | Measured with `mlx_lm`, float32 softmax, raw text |
| Part 4 example, 1,000,000 simulated rounds (p = 0.6, 0.3, 0.1; q = 0.35, 0.15, 0.5) | Correct rule 0.599, 0.301, 0.100 (distance 0.0008). Resample from p: 0.589, 0.271, 0.140 (distance 0.040) | numpy simulation, seed 0 |
| M5 memory bandwidth | 153 GB/s | Apple newsroom, M5 announcement (Oct 2025) |
| M5 GPU peak bf16 FLOP/s (slide 9, the math sliver) | No official figure. Estimates: about 15 TFLOPS fp16 matrix with neural accelerators, 3.8–5 TFLOPS fp32. 8 GFLOP per token is 0.5–2 ms. Slide 9 draws 1.5 ms and says "about 1 ms" | Apple says only "over 4x M4 peak GPU compute". Estimates from tzakharko.github.io/apple-neural-accelerators-benchmark and cpu-monkey.com |
| Acceptance rate, measured | Guesses kept = (tokens per pass − 1) / k. Code at k = 4: (3.12 − 1) / 4 = 53% | Derived from the talk repo `README.md` table |
| Guess chain on slide 39 | 0.9 per guess: 5.2 tokens per pass at k = 6. 0.5 per guess: 2.0 | Computed, illustrative per-guess chances |
| Original papers | Leviathan, Kalman, Matias, arXiv 2211.17192 (Nov 2022, ICML 2023 oral). Chen et al., arXiv 2302.01318 (Feb 2023, DeepMind). | arXiv |
| Tool flags (slide 42) | llama.cpp `-md`, `--spec-draft-n-max`. MLX-LM `--draft-model`, `--num-draft-tokens`. vLLM `--speculative-config` with `model` and `num_speculative_tokens`. LM Studio: Speculative Decoding, Draft Model | Checked December 2026: llama.cpp `tools/server/README.md`, mlx-lm `generate.py`, vLLM draft-model docs, LM Studio docs |
| MLX-LM flags | `--draft-model`, `--num-draft-tokens` | `[VERIFY]` `mlx_lm/generate.py` |
| LM Studio setting name | "Speculative Decoding" in the model settings | `[VERIFY]` LM Studio docs |
| vLLM flag | `--speculative-config` | `[VERIFY]` vLLM docs |
| Tools that report the acceptance rate (slide 38) | llama.cpp logs `draft acceptance rate`. vLLM exposes `spec_decode` metrics (names in flux in V1) | llama.cpp `docs/speculative.md`, vLLM metrics design doc |

## Data still to collect

Build these in the talk repo. Don't change `speculative.py` without updating `docs/talk/speculative.py` and the slide code to match.

1. **Trace logger** (`trace.py`, not shown in the talk). Runs plain and speculative generation on one prompt and writes JSON with each token's timestamp, text and origin: accepted guess, rejected guess (with the rejected text) or token from the check (new token after a rejection, or extra token). Feeds slides 3, 4 and 38, including the acceptance rate and tokens per pass on 38. The simplest approach wraps `verify` and timestamps each round. Tokens in a round share one timestamp, which gives the bursts.
2. **k sweep** for slide 40: `bench.py --target mlx-community/Qwen3-4B-bf16 --k 1 2 3 4 6 8`, all four prompts, greedy.
3. **Checks before the talk** `[MEASURE]`:
   - The opening prompt prints `same? True`.
   - The k=4 rows for backup B10.

## Slides waiting on data

Placeholder data is marked `PLACEHOLDER` in its file. Slides that show it say so on screen in muted brackets where noted.

| Slide | Needs | File |
| --- | --- | --- |
| 3, 4, 17, 38 | Race trace from the trace logger (plain and speculative tokens with timestamps and origin). The race columns fit about 18 lines of output, so record a run of about 140 tokens or check the fit. The placeholder shows no label, so replace it before the talk. | `src/data/race-trace.json` |
| 15–18, 21–27, 32, 34 | The illustrative bars and rounds in [example.md](example.md), including the extra columns for rounds 1 and 2. `src/data/example.ts` still has the old coffee-gear sampling numbers (V60, Chemex, machine) and no per-column bars for round 1. | `src/data/example.ts` |
| 40 | k sweep on the bf16 big model for all four prompts. Shows "[placeholder data]". | `src/data/k-sweep.ts` |

Content still to fill in: the photo (6), the coffee shop name and photo (37), the QR code URL and LinkedIn handle (43).
