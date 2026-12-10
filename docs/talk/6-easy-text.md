# Part 6: Which text is easy to guess (21:00–23:45)

Goal: answer Q3. The speed-up depends on one number, the acceptance rate: the share of guesses the check keeps. That depends on how predictable the text is, not on the models. It also decides how many guesses per round are worth making.

The story of the part, one slide each:

1. Same models, different text, very different speed-ups (37).
2. The number behind it is the acceptance rate, seen in the race (38).
3. A guess only counts if every guess before it was kept, so on hard text later guesses rarely count (39).
4. So the best k depends on the text. Measure your own acceptance rate (40).

Break-even math stays in backup (B1, B2).

## 37. Predictable text goes faster (21:00–21:45)

- **On screen,** in three steps:
  1. "I can't start my day without a cup of ___", from slide 7. Everyone knows it.
  2. "My favorite specialty coffee shop in Tokyo is ___". Silence, then the real name, Glitch Coffee, Jimbocho, with a photo (`public/images/glitch-coffee.jpg`).
  3. Measured speed-ups by text type. Qwen3-4B bf16 big model, Qwen3-0.6B 4-bit small model, greedy, 200 tokens, best k for each, median of 3 runs. Python code is the race prompt, so it matches the full 200-token race (2.8× at k = 5).

  | Text | Speed-up | Best k | Guesses kept |
  | --- | --- | --- | --- |
  | Counting from 1 to 60 | 5.65× | 8 | 95% |
  | Python code | 2.81× | 5 | 58% |
  | Explaining a hash table | 2.03× | 4 | 43% |
  | A surreal story | 1.64× | 3 | 33% |

- **Visual:** `[VISUAL: text-type-bars]` The two blanks top left, the shop photo filling the right column, and four horizontal bars under the blanks, sorted easy to hard. Length is the speed-up, with the share of guesses kept as a label. All four bars appear together. Click 1 fills the first blank and shows the second, click 2 names the shop, click 3 shows the bars.
- **Point:** same models, same laptop. Only the text changed. Counting and code are like the first blank: a small model guesses them. The story is like the second: nobody can.
- **Note:** with sampling at temperature 0.7 and k = 4 the order holds: 3.70×, 2.51×, 1.95×, 1.57×. Say it if someone asks about chat settings.

## 38. Most of the code came from the small model (21:45–22:25)

- **Purpose:** pay off the opening, and name the number behind it. Never cut this slide.
- **On screen:** the speculative output from the race on slide 3, from the code block on (the intro sentence is left out so it fits), large, in the token colors. Rejected guesses are left out of the text. Every big pass is a run of accepted guesses (`accent`) ending in one token from the check (`ink`), so the colors show the passes. Beside it:
  - 26 big passes, instead of 108
  - 4.2 tokens per pass, instead of 1
  - 63% of guesses kept: the acceptance rate (k = 5)
  - Key: accepted guesses + 1 token from the check = one big pass
- **Visual:** `[VISUAL: race-explained]` Static. The accent runs cover the boilerplate: the signature, docstring quotes, `Args:`, `return`. Tokens from the check sit at the decisions, like variable names and test strings.
- **Point:** the acceptance rate is the share of guesses the check keeps. It's the number to watch. llama.cpp and vLLM report it: llama-server logs `draft acceptance`, vLLM logs `Avg Draft acceptance rate` and exposes accepted and draft token counts. All three questions in one picture: the speed comes from the runs, the text is identical because this run is greedy, and code is fast because most of it is easy to guess.

## 39. On hard text, later guesses rarely count (22:25–23:05)

- **Purpose:** why low acceptance makes long guesses a waste.
- **On screen:** two rows of 6 bars, one bar per guess position: the chance that guess is kept.
  - Easy text, each guess right 9 times in 10: 0.90, 0.81, 0.73, 0.66, 0.59, 0.53. About 5.2 tokens per big pass.
  - Hard text, each guess right half the time: 0.50, 0.25, 0.13, 0.06, 0.03, 0.02. About 2.0 tokens per big pass.
  - Line at the bottom: "Every guess costs a small-model pass, whether it's kept or not."
- **Visual:** `[VISUAL: guess-chain]` Both rows at once, the same scale. On the hard row, guesses 4 to 6 are nearly empty bars, labelled "paid for, almost never used".
- **Point:** the first rejection ends the round, so guess 4 only counts if guesses 1 to 3 were all kept. On easy text, guessing far ahead pays. On hard text, the later guesses almost never count, but each still costs a small-model pass and a slightly bigger check.
- **Note:** the per-guess chances are illustrative, chosen to match the measured range. Tokens per pass is 1 plus the sum of the bars. The formula is in backup B1.

## 40. The best k depends on the text (23:05–23:45)

- **Purpose:** the practical takeaway.
- **On screen:** measured speed-up against k, one line per text type, with each line's best k labelled. Then the takeaway:
  - Predictable text, like code edits, transcript clean-up or structured output: guess further ahead, k around 4 to 8.
  - Open-ended text, like stories or brainstorming: guess less, k around 2 to 3.
  - Tools default to about 3 (llama.cpp, MLX-LM and LM Studio use 3; vLLM makes you set it). Check the acceptance rate on your own text, then adjust.
- **Visual:** `[VISUAL: speedup-vs-k]` Speed-up against k for all four text types, all lines at once. Counting keeps rising up to k = 8. Code and explaining peak at k = 5 and 4. The story peaks at k = 3, then falls, but stays above 1.0× with this setup. A 1.0× line labelled "slower below this line".
  - Measured on the M5, k = 1 to 6 and 8, median of 3 runs (`src/data/k-sweep.ts`). The code line is bumpy: at k = 4, 6 and 8 the output splits from plain decoding at a bf16 near-tie (token 98), so those runs write slightly different text.
- **Note:** with the Qwen3-8B 4-bit big model, the story at k = 6 runs at 0.59×, slower than not using it, with only 15% of guesses kept. That setup's check pass isn't flat (backup B5), so say "with this setup" and don't generalize.
