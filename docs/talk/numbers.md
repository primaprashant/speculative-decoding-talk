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
| Wrong-rule distances from `p` | 0.124, 0.378, 0.25, vs 0.0011 for the correct rule | Talk repo `code/README.md`, section 01 |
| Tokens in "I can't start my day without a cup of" (Qwen3) | 10, ids 40 646 944 1191 847 1899 2041 264 10525 315 | Measured with `mlx_lm` |
| Qwen3 vocabulary size | 151,936 | Model config, measured logits shape `(1, 10, 151936)` |
| Next token after that sentence, Qwen3-4B bf16 | coffee 0.858, tea 0.090, milk 0.0001 | Measured with `mlx_lm` |
| Next greedy tokens after that sentence, Qwen3-4B bf16 (slide 8) | coffee 0.858, "." 0.809, " I" 0.256 | Measured with `mlx_lm` |
| Part 4 example, 1,000,000 simulated rounds (p = 0.6, 0.3, 0.1; q = 0.35, 0.15, 0.5) | Correct rule 0.599, 0.301, 0.100 (distance 0.0008). Resample from p: 0.589, 0.271, 0.140 (distance 0.040) | numpy simulation, seed 0 |
| M5 memory bandwidth | About 153 GB/s | `[VERIFY]` Apple spec |
| Original papers | Leviathan, Kalman, Matias, arXiv 2211.17192 (Nov 2022, ICML 2023 oral). Chen et al., arXiv 2302.01318 (Feb 2023, DeepMind). | arXiv |
| Used in Google's AI Overviews | Google Research blog, Dec 2024, "Looking back at speculative decoding" | `[VERIFY]` wording |
| Gemma 4 official draft models, "up to 3×" | Google blog, May 2026 | `[VERIFY]` |
| llama.cpp flags | `-md` / `--spec-draft-model`, `--spec-draft-n-max` | `[VERIFY]` llama.cpp `docs/speculative.md` |
| MLX-LM flags | `--draft-model`, `--num-draft-tokens` | `[VERIFY]` `mlx_lm/generate.py` |

## Data still to collect

Build these in the talk repo. Leave `speculative.py` unchanged so the slides stay true.

1. **Trace logger** (`trace.py`, not shown in the talk). Runs plain and speculative generation on one prompt and writes JSON with each token's timestamp, text and origin: accepted, rejected (with the rejected text) or big model (fix or extra token). Feeds slides 3, 4, 38 and 39. The simplest approach wraps `verify` and timestamps each round. Tokens in a round share one timestamp, which gives the bursts.
2. **`demo.py` for the live run** (optional). Streams the speculative output in the terminal with colors matching the token colors, then prints the speed-up and `same? True`. One prompt, about 20 seconds.
3. **k sweep** for slide 40: `bench.py --target mlx-community/Qwen3-4B-bf16 --k 1 2 3 4 6 8`, all four prompts, greedy.
4. **Checks before the talk** `[MEASURE]`:
   - The opening prompt prints `same? True`.
   - Wall time of the live bench.
   - The k=4 rows for slide 35.

## Slides waiting on data

Placeholder data is marked `PLACEHOLDER` in its file. Slides that show it say so on screen in muted brackets where noted.

| Slide | Needs | File |
| --- | --- | --- |
| 3, 4, 17, 39 | Race trace from the trace logger (plain and speculative tokens with timestamps and origin). The race columns fit about 20 lines of output, so record a run of about 150 tokens or check the fit. Shows "[placeholder trace]". | `src/data/race-trace.json` |
| 7, 8 | Measured, see the table above. `src/data/next-token.ts` still holds the old sentence and needs the new one, its ids and the toy coffee, tea, milk bars. | `src/data/next-token.ts` |
| 16 | The big model's prediction after the last guess ("in") in round 1. Shows "…". | `src/data/example.ts` |
| 35 | The real k=4 rows of the live bench ("..." cells). | `src/data/bench.ts` |
| 38 | Token origins for the code and story outputs. Shows "[placeholder data]". | `src/data/token-origin.ts` |
| 40 | k sweep on the bf16 big model for all four prompts. Shows "[placeholder data]". | `src/data/k-sweep.ts` |

Content still to fill in: the photo (6), the coffee shop name and photo (37), the LinkedIn QR code (42).
