# Part 6: Which text is easy to guess (21:00–23:45)

Goal: answer Q3. How many guesses get accepted depends on how predictable the text is. That explains the race, and shows that more guesses isn't always better.

## 37. Predictable text gets more guesses accepted (21:00–21:50)

- **On screen:** measured results. Qwen3-4B-bf16 big model, Qwen3-0.6B-4bit small model, greedy, 200 tokens, best k per prompt.

  | Text | Prompt | Guesses accepted | Tokens per big pass | Speed-up |
  | --- | --- | --- | --- | --- |
  | Counting | "Count from 1 to 60" | 97% | 6.84 | 4.18× |
  | Python code | `is_palindrome` with doctests | 53% | 3.12 | 2.53× |
  | Explanation | "Explain a hash table" | 43% | 2.74 | 2.02× |
  | Surreal story | "A lighthouse keeper who collects sounds" | 41% | 1.80 | 1.57× |

  With sampling at temperature 0.7 and k=4: 3.12×, 1.97×, 1.66× and 1.29×, in the same order.
- **Visual:** `[VISUAL: text-type-bars]` Four horizontal bars, sorted easy to hard. Length is the speed-up, with the acceptance rate as a label.
- **Also on screen,** beside the bars, in two steps:
  1. "I can't start my day without a cup of ___", from slide 7. Everyone knows it.
  2. "My favorite specialty coffee shop in Tokyo is ___". Silence, then the real name with a photo `[placeholder: Prashant's favorite shop]`.
- **Point:** the first blank is like counting and code: anyone can guess it, including a small model. The second is like the story: nobody can, so the guesses keep getting rejected.

## 38. Code is mostly guessed, stories mostly aren't (21:50–22:30)

- **On screen:** two generated outputs, each token in the token colors: `accent` for an accepted guess, `ink` for a token from the check.
  - Left, the code output: mostly `accent`. The signature, docstring quotes, `return` and `>>>` were all guessed. Tokens from the check sit at the decisions, like variable names and test strings.
  - Right, the story output: mostly `ink`. Guesses land only on small words like "the", "of", "and" and commas.
- **Visual:** `[VISUAL: token-origin-text]` Real generated text with token boundaries visible but quiet. Optional second step: zoom in on one line of each.
  - `[MEASURE]` Log each token's origin from a real run (see [numbers.md](numbers.md)).

## 39. The opening race, explained (22:30–23:05)

- **Purpose:** the race from slide 3 again, and now every part of it can be read. Never cut this slide.
- **On screen:** the race replays at 2× speed with a legend, each label written in its own color: "accepted guess", "rejected guess", "token from the check". Counters: big model passes, 64 vs 200, and tokens per pass, 3.1 `[MEASURE]`.
- **Visual:** `[VISUAL: opening-race]` The same component as slide 3, with labels on: each burst on the right is marked "1 pass", and the left column is marked "1 token per pass".
- **Point:** the three answers in one picture. Speed comes from bursts. The output is identical because the big model approves every token. Code is fast because most of it is easy to guess.

## 40. More guesses can make it slower (23:05–23:45)

- **Purpose:** guessing isn't free, so k needs tuning.
- **On screen:** measured with Qwen3-8B-4bit as the big model (greedy, from the README):
  - Story, k = 2: 1.34× faster
  - Story, k = 6: 0.53×, slower than not using it at all
  - "On hard text most long guesses get thrown away, and you still pay for the small model and the bigger check."
  - Takeaway: small k (2–4) for hard text, larger k (4–8) for predictable text. Tools default to around 3–4.
- **Visual:** `[VISUAL: speedup-vs-k]` Speed-up against k, one line per text type. Easy text rises and levels off. Hard text peaks early, then drops below 1.0×. Mark the 1.0× line and label the area below it "slower". Label each line's best k.
  - `[MEASURE]` Run `bench.py --k 1 2 3 4 6 8` on the bf16 big model for all four prompts to get one consistent set of lines. The README only has best k for bf16 and a partial table for 8B-4bit.
- **Optional line:** each extra guess only pays off if every guess before it was accepted.
- **Note:** the 0.53× comes from the 4-bit big model, where the check pass isn't flat (backup B5). Say "with this setup", and don't generalize.
