# Part 3: The trick (7:30–12:30)

Goal: the algorithm in its greedy form, in pictures only. By the end, people can explain it to a colleague and see why greedy output is identical.

Uses the running example in [example.md](example.md).

## 13. Some text is easy to guess (7:30–8:15)

- **Purpose:** the audience plays the small model themselves. This also sets up part 6.
- **On screen,** in two steps:
  1. "I can't start my day without a cup of ___". The audience answers, then "coffee" fills the blank.
  2. "My favorite specialty coffee shop in Tokyo is ___". Silence, then the real name with a photo `[placeholder: Prashant's favorite shop]`.
- **Visual:** `[VISUAL: guess-game]` The first blank fills in right away. The second stays empty for a beat, then fills in.
- **Point:** most of what an LLM writes is like the first one: obvious next words, boilerplate, closing brackets.

## 14. A big model and a small one (8:15–8:45)

- **On screen:** two columns.
  - Big model: Qwen3-4B. 8 GB (bf16). About 69 ms per pass. "The one whose answer we want."
  - Small model: Qwen3-0.6B. 0.4 GB (4-bit). About 5 ms per pass `[VERIFY]` against the 4.7 ms in backup B5. "A fast guesser."
  - Below both: "Same family, same tokenizer. That's the one hard requirement."
- **Visual:** `[VISUAL: two-models]` Two rectangles, sized to scale by model size. Reuse these two shapes in later diagrams.
- **Note:** the small model is about 14× faster per pass (69 / 4.7). Introduce "target" and "draft" here, once.

## 15. Step 1: the small model guesses k tokens (8:45–9:30)

- **On screen:** the context "Every morning I brew a" and the small model's 4 guesses, "cup of coffee in", in the guess color.
- **Visual:** `[VISUAL: draft-step]` The small model loops 4 times, quickly (the opposite of slide 8's slow loop). Each loop adds one guess. Counter: "4 small passes ≈ 4 × 5 ms".
- **Line on slide:** "Like autocomplete in your editor: nothing is committed yet."

## 16. Step 2: the big model checks every guess in one pass (9:30–10:15)

- **On screen:** the context and all 4 guesses go into the big model together. Five predictions come out: one for each guess position, plus one for the position after the last guess.
- **Visual:** `[VISUAL: verify-one-pass]` One pass of the big model. Above each guess, the big model's own choice:
  - after "a" → "cup" (matches)
  - after "cup" → "of" (matches)
  - after "of" → "coffee" (matches)
  - after "coffee" → "with" (differs from "in")
  - and a prediction for the position after the last guess
- **Point:** one pass costs about one token (slide 10), and gives the big model's choice at every spot (slide 11).

## 17. Step 3: keep guesses up to the first mismatch (10:15–11:00)

- **On screen:** the guesses, judged left to right.
  - "cup", "of", "coffee" are kept.
  - "in" is rejected and replaced by "with", the big model's own choice.
  - Result: 4 new tokens from 1 big pass.
- **Visual:** `[VISUAL: accept-reject-greedy]` Guesses are checked one at a time, left to right. At the first mismatch the guess is struck through and removed, the big model's token takes its place, and anything to its right fades out. Counter: "1 big pass → 4 tokens".
- **Callback:** a small still of the race's right column next to it. Same colors. This is where the colors get explained.
- **Point:** every round gives at least one token. Worst case is normal speed, minus the cost of guessing.

## 18. If every guess is kept, we get one more token (11:00–11:25)

- **On screen:** a second round. Context "Every morning I brew a cup of coffee with". The small model guesses "a V60 and a", and all 4 are kept. The big model's extra prediction, "paper", is added. "5 tokens from 1 big pass."
- **Point:** k guesses give up to k + 1 tokens per pass.

## 19. The big model decides every token (11:25–12:00)

- **Purpose:** first answer to Q2, the greedy version.
- **On screen:**
  - Every kept token is exactly what the big model would have picked.
  - Every replaced token is the big model's own pick.
  - So the output is the big model's output. The small model decides how fast, never what.

## 20. Checkpoint 2 (12:00–12:30)

- **Questions:**
  - Q1: Each pass reads the whole model, so checking k guesses costs about one pass.
  - Q2, partly: With greedy decoding, yes. The big model decides every token.
  - Q3: open.
- **So far** (new items last):
  - LLMs write one token per pass, and each pass reads the whole model from memory.
  - Feeding in 8 tokens costs about the same as 1, and gives a prediction at every position.
  - The small model guesses k tokens. The big model checks them in one pass. Keep the matching ones, plus one token from the big model.
  - The big model decides every token. The small model only decides the speed.
