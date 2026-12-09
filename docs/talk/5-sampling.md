# Part 5: Sampling, and why it's still exact (17:00–21:00)

Goal: the deepest idea of the talk, kept visual. With sampling, "does the guess match?" stops making sense. The fix is one formula, `min(1, p/q)`, plus "sample from the leftover". Then the bars add up to exactly `p`.

All numbers come from the sampling example in [example.md](example.md). In bar charts, the small model's `q` is `accent` and the big model's `p` is `ink`.

## 29. Chat models sample from probabilities (17:00–17:40)

- **On screen:** the same prompt run three times at temperature 0.7, giving three different continuations.
- **Visual:** `[VISUAL: sampling]` Probability bars for the next token after "Every morning I brew a cup of coffee with a": V60 0.50, Chemex 0.25, AeroPress 0.15, machine 0.10. Three draws land on different bars.
- **Point:** there's no single right token to match anymore. The goal becomes the same odds as the big model, not the same text.

## 30. The two models disagree about the odds (17:40–18:20)

- **On screen:** two bar charts over the same four tokens.

  | Token | Big model `p` | Small model `q` |
  | --- | --- | --- |
  | V60 | 0.50 | 0.30 |
  | Chemex | 0.25 | 0.20 |
  | AeroPress | 0.15 | 0.10 |
  | machine | 0.10 | 0.40 |

- **Visual:** `[VISUAL: p-vs-q-bars]` `p` and `q` side by side, then overlaid on one axis. The small model is far too keen on "machine" (0.40 vs 0.10) and not keen enough on "V60".
- **Note:** coffee callback. The big model is the coffee nerd, the small model the generalist.

## 31. Accept a guess with probability min(1, p/q) (18:20–19:10)

- **On screen:** the formula, large: accept a guess with probability `min(1, p / q)`. Two cases below it:
  - Guess "V60": p/q = 0.50/0.30, more than 1. Always accept. The big model likes it even more.
  - Guess "machine": p/q = 0.10/0.40 = 0.25. Accept 1 time in 4. The small model over-proposed it, so it gets cut down to the big model's level.
- **Visual:** `[VISUAL: accept-probability]` For "machine", the `q` bar (0.40) shrinks to the height of `p` (0.10), and the cut part turns `rule-strong`. For "V60", `q` already fits under `p`, so nothing is cut.
- **Code:** the `if` line from slide 26, small, beside the formula.
- **Note:** the only formula in the main talk.

## 32. On rejection, sample from the leftover (19:10–19:40)

- **On screen:** "Rejected? Sample from `max(p − q, 0)`: where the big model wanted more than the small model gave."
  - Leftover: V60 0.20, Chemex 0.05, AeroPress 0.05, machine 0. Total 0.30.
  - Rescaled to add up to 1: 0.67, 0.17, 0.17, 0.
- **Visual:** `[VISUAL: leftover-bars]` Where a `p` bar sticks out above its `q` bar, that part is picked out. "machine" has none. The pieces move out and rescale into a new small bar chart.
- **Code:** the `residual = mx.maximum(p[i] - q[i], 0)` line.

## 33. Kept plus leftover equals the big model's odds (19:40–20:20)

- **Purpose:** the main result of part 5. Never cut this slide.
- **On screen:** for each token, a stacked bar of kept guesses `min(p, q)` plus leftover, next to the outline of `p`. They're the same height every time.

  | Token | Kept `min(p, q)` | Leftover (0.30 × share) | Total | `p` |
  | --- | --- | --- | --- | --- |
  | V60 | 0.30 | 0.30 × 0.67 = 0.20 | 0.50 | 0.50 |
  | Chemex | 0.20 | 0.30 × 0.17 = 0.05 | 0.25 | 0.25 |
  | AeroPress | 0.10 | 0.30 × 0.17 = 0.05 | 0.15 | 0.15 |
  | machine | 0.10 | 0 | 0.10 | 0.10 |

- **Visual:** `[VISUAL: bars-add-up]`
  - The kept pieces (`accent`) go in first. They add up to 0.70, how often a guess is accepted.
  - The leftover pieces (`ink`) stack on top. They add up to 0.30, how often it's rejected.
  - Each stack lands exactly on the `p` outline.
  - Optional second step: a histogram of 1,000,000 speculative samples over `p`, matching. Beside it, the wrong version (on rejection, sample from `p` again) visibly drifts, because it double-counts the overlap. Measured total variation distance: 0.0011 for the correct rule (noise level), 0.124 for the wrong one. Source: `code/01_exactness_single_step.py` in the talk repo.
- **Point:** this isn't an approximation. Any small model gives exactly the big model's odds. A bad guesser only costs speed. With sampling the tokens still differ from run to run, as they do without the small model. What matches is the distribution they come from.

## 34. verify already does all of this (20:20–20:40)

- **On screen:** the `verify` code from slide 26 again, with notes beside it: `min(1, p/q)` next to the `if`, "leftover" next to `residual`, "extra token" next to the last line.
- **Visual:** `[VISUAL: verify-second-reading]` The one-hot bars from slide 26 turn into the real `p` and `q` bars from slide 30.
- **Point:** greedy was the special case where every bar is 0 or 1. One function covers both.

## 35. Exact in math, nearly exact in floating point (20:40–21:00)

- **Purpose:** say what's true on real hardware before someone asks in Q&A.
- **On screen:**
  - A real example: the top two tokens nearly tied, `' allows'` at 19.125 vs `' index'` at 19.0, one bf16 rounding step apart.
  - Scoring 5 tokens at once uses different GPU kernels than scoring 1, so rounding differs and a near-tie can flip.
  - The result is still a valid output of the big model, just not always the identical sequence.
- **Visual:** `[VISUAL: near-tie]` Two nearly equal bars. A small rounding change flips which is taller.
- **Note:** plain decoding has the same issue. Source: talk repo `README.md`, "Two findings worth a slide each", #1.

## 36. Checkpoint 4 (21:00, about 15 seconds, can merge into 35)

- **Questions:**
  - Q1: Each pass reads the whole model, so checking k guesses costs about one pass.
  - Q2: Not with sampling. The tokens change from run to run, but each one comes from exactly the big model's odds: accept with `min(1, p/q)`, fill rejections from the leftover.
  - Q3: open.
- **So far** (new items last):
  - LLMs write one token per pass, and each pass reads the whole model from memory.
  - Feeding in 8 tokens costs about the same as 1, and gives a prediction at every position.
  - The small model guesses k tokens. The big model checks them in one pass. Keep the matching ones, plus one token from the big model.
  - The big model decides every token. The small model only decides the speed.
  - It fits in about 64 lines of Python: `LM` with rewind, the four-step loop, and `verify`.
  - Live: same text, about 2.5× faster.
  - With sampling, accept with `min(1, p/q)`. On rejection, sample from `max(p − q, 0)`.
  - Kept plus leftover equals the big model's odds, for any small model.
