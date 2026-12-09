# Part 3: The loop (7:30–12:30)

Goal: the whole speculative decoding loop in pictures: guess, check, keep, rewind. How the check decides to accept or reject a guess is left for part 4. By the end, people can explain the loop to a colleague.

Both models sample their tokens. Don't say the big model picks or decides each token. After a rejection, the new token comes from the check, and part 4 explains how.

Uses the rounds in [example.md](example.md). Probability bars on these slides are illustrative and show only the top few tokens. In bars, the small model's `q` is `accent` and the big model's `p` is `ink`.

## 14. A small model can guess most of the next tokens (7:30–8:10)

- **On screen:** two columns.
  - Big model: Qwen3-4B. 8 GB (bf16). About 69 ms per pass. "The one whose output we want."
  - Small model: Qwen3-0.6B. 0.4 GB (4-bit). About 5 ms per pass `[VERIFY]` against the 4.7 ms in backup B5. "A fast guesser."
  - Below both: "Same family, same tokenizer. That's the one hard requirement."
  - Last line, larger: "Most next tokens are obvious, like 'a cup of ___'. A small model gets many of them right."
- **Visual:** `[VISUAL: two-models]` Two rectangles, sized to scale by model size. Reuse these two shapes in later diagrams.
- **Point:** this answers part 2's question. The extra tokens for one trip through the weights come from a cheap guesser, and most text is easy enough to guess.
- **Note:** the small model is about 14× faster per pass (69 / 4.7). Introduce "target" and "draft" here, once. Part 6 shows which text is easy and which isn't.

## Slides 15 to 17 share one layout

`[VISUAL: round-grid]` One column per position, left to right: the context "Every morning I brew a" in muted text, then one column per guess, then one extra column for the position after the last guess. Each slide adds a row. Nothing from the slide before moves or disappears, so on slide 17 the whole round is on screen at once.

| Row | Added on | Shows |
| --- | --- | --- |
| 1 | 15 | The small model's bars `q` above each guess |
| 2 | 15 | The tokens: context, then the guesses |
| 3 | 16 | The big model's bars `p` under each guess, and under the extra column |
| 4 | 17 | The result under each column |

Each bar chart shows the top 3 tokens with the guessed token's bar marked. The numbers are in [example.md](example.md).

## 15. Step 1: the small model guesses k tokens (8:10–9:00)

- **On screen:** rows 1 and 2. The context, the 4 guesses "cup of coffee in" in the guess color, and the small model's bars `q` above each guess.
- **Visual:** the four columns appear left to right, about 250 ms apart, and stay. Each column's bars and its sampled token appear together. Beside the small model box: "4 small passes ≈ 4 × 5 ms".
- **Point:** the small model samples its guesses the same way the big model would sample, with the same temperature, so its guesses look like the big model's. We keep its bars. The check needs them.
- **Line on slide:** "Like autocomplete in your editor: nothing is committed yet."

## 16. Step 2: the big model checks every guess in one pass (9:00–10:00)

- **Purpose:** connect the check to the shape from slide 7.
- **On screen:** rows 1 and 2 stay. Added:
  - The big model box across the columns, with "In: `(1, 5)`", the last kept token "a" plus the 4 guesses, and "Out: `(1, 5, 151936)`".
  - Row 3: five bar charts `p`, all at once. Each sits under the guess it checks. The fifth sits under the extra column, labelled "one token further".
  - Caption: "The prediction after 'a' sits under 'cup', the guess it checks."
- **Visual:** all five `p` charts appear together, because they come from one pass. Now each guess has its `q` above and its `p` below, so the eye compares them straight down a column.
- **Point:** 4 guesses in, 5 predictions out, for the price of one pass (slide 10). This is the shape from slide 7, used for checking.
- **Note:** the earlier tokens are cached, so only "a" and the guesses go in. One sentence, no more.

## 17. Step 3: keep guesses up to the first rejection (10:00–11:00)

- **On screen:** rows 1 to 3 stay. Added, row 4, all at once:
  - Under "cup", "of", "coffee": accepted.
  - Under "in": rejected. "in" is struck through, and "with", a new token from the check, appears under it in `ink`.
  - Under the extra column: "not used this round", muted.
  - To the right: "1 big pass → 4 tokens".
  - Small line at the bottom: "How the check accepts or rejects: part 4."
- **Visual:** nothing new moves. The audience can read the reason straight down each column: for "cup", "of" and "coffee", `q` and `p` look alike. For "in", the small model gave it 0.50 and the big model 0.10.
- **Callback:** a small still of the race's right column next to it. Same colors. This is where the colors get explained.
- **Note:** wave at the rule, don't explain it: "Roughly, a guess survives if the big model likes it about as much as the small model did. Exactly how, and where 'with' comes from, is part 4."

## 18. Every round gives 1 to k + 1 tokens (11:00–11:40)

- **On screen:** two rounds stacked, as compact versions of the grid: tokens and results only, no bars, except the extra column in the best case.
  - Worst case: the first guess is rejected. 1 token from the check. Same as plain decoding, plus the small model's time.
  - Best case: context "Every morning I brew a cup of coffee with". The small model guesses "a V60 and a", and all 4 are accepted. The extra column keeps its `p` bars and gives one more token: "paper". 5 tokens from 1 big pass.
  - Below both, large: "k guesses → 1 to k + 1 tokens per big pass".
- **Visual:** both rounds on screen at once. No animation.
- **Point:** a round never gives zero tokens. Good guesses give up to k + 1.

## 19. The loop (11:40–12:10)

- **Purpose:** the whole algorithm on one slide, without math.
- **On screen:** a flowchart.
  1. The small model guesses k tokens.
  2. The big model checks all of them in one pass.
  3. Take the next guess. Accepted? If yes, keep it, and if guesses remain, go to the next one.
  4. If every guess is accepted, add one extra token from the last prediction.
  5. If a guess is rejected, replace it with a token from the check and drop the guesses after it.
  6. Both models forget the dropped guesses (rewind). Go back to 1.
- **Visual:** `[VISUAL: loop-flowchart]` The whole flowchart appears at once, in the deck style. Plain words only: no `r`, `p/q` or `norm`. The "accepted?" box is drawn muted with "part 4" beside it. Slide 27b fills it in. Rewind shows as the arrow back to the start. Optional second step: round 1's path (three accepts, one reject) traced in `accent`, and it stays.
- **Note:** rewind gets one sentence here: both models have read the dropped guesses, so they must forget them before the next round. Part 5 shows it in code.

## 20. Checkpoint 2 (12:10–12:30)

- **Questions:**
  - Q1: Each pass reads the whole model, so checking k guesses costs about one pass.
  - Q2, partly: In greedy mode, like the race, a guess is kept only if it's the big model's top token, so the text is identical. With sampling: part 4.
  - Q3: open.
- **So far** (new items last):
  - LLMs write one token per pass, and each pass reads the whole model from memory.
  - Feeding in 8 tokens costs about the same as 1, and gives a prediction at every position.
  - The small model guesses k tokens. The big model checks them all in one pass.
  - Keep guesses up to the first rejection, plus one token from the check: 1 to k + 1 tokens per pass.
- **Transition:** "When exactly do we accept a guess? And when we reject one, where does the new token come from?"
