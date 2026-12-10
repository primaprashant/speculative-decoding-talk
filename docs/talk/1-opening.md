# Part 1: Opening (0:00–2:30)

Goal: state a hard speed limit, then break it. Within 90 seconds the audience wants to know how.

Assume the audience knows LLM decoding is limited by memory bandwidth, and that speculative decoding uses a small model to guess. Don't teach either here. The hook is the part they likely can't explain: how a small model helps when the big model still has to read all of its weights.

## 1. Title

- **On screen:** Speculative Decoding in 100 Lines of Python. Prashant Anand. PyCon Mini Tokyo 2026. anandprashant.com/talks.
- **Note:** up while people settle. The clock starts on slide 2.

## 2. This laptop can't run this model faster than 19 tokens/s (0:00–0:40)

- **Purpose:** set a limit the audience accepts, so breaking it on the next slide means something.
- **On screen:** one line per step:
  - Qwen3-4B in bf16: 8 GB of weights
  - Every token reads all 8 GB
  - M5 memory bandwidth: 153 GB/s (Apple newsroom, Oct 2025; weights are 8.04 GB on disk, so 153 ÷ 8.04 = 19.0)
  - 153 ÷ 8 ≈ 19 tokens/s, at most
- **Visual:** `[VISUAL: speed-limit]` A horizontal tokens-per-second scale from 0 to 50. A vertical rule at 19, labelled "limit". The last step adds a mark at 15.0, labelled "measured".
- **Note:** say it as a known fact, not a lesson. "You all know decoding is memory-bound. Here's what that means on this laptop." The limit is for plain decoding at batch size 1, which is how most people run local models. Part 2 comes back to why every token reads every weight.

## 3. Same model, 45 tokens/s (0:40–1:20)

- **Purpose:** break the limit with a real run.
- **On screen:** two columns of monospace output side by side.
  - Labels: "Qwen3-4B" on the left, "Qwen3-4B with a small helper model" on the right.
  - The same prompt above both: "Write a Python function `is_palindrome(s)` with a docstring and three doctests."
  - Tokens per second and elapsed time above each column.
- **Visual:** `[VISUAL: opening-race]`
  - Replays a real recorded run with real per-token timestamps.
  - Left: tokens appear one at a time at a steady pace.
  - Right: tokens arrive in bursts of 1–6 (k = 5 guesses plus one token from the check), in the token colors. Sometimes a rejected guess shows struck through, then gets replaced. The colors are explained in part 3.
  - The right column finishes first, at 2.4 s, and shows its final time. The left keeps going for about 5 more seconds, until 7.2 s.
  - Then the left finishes. Final numbers: 15.0 vs 44.8 tokens per second, 3.0× faster.
  - Last step: the speed scale from slide 2 returns under both columns. Plain sits under the limit, speculative well past it.
  - Recorded on the M5 with a one-off script, greedy, k=5. 3 runs of 200 tokens: 2.90×, 2.82×, 2.81×, identical output every time; the slide uses the middle one, cut to the first 108 tokens (up to `return s == s[::-1]`, no doctest lines) so it fits. Greedy runs are deterministic, so this is the same as a 108-token run. The prose after the code is harder to guess, which is why the full 200-token run is slower (2.8×). k=5 is the only fast k whose output matches plain decoding on this prompt (k=4 splits at token 98 on a bf16 near-tie). Data in `src/data/race-trace.json`.
- **Note:** say it's recorded on this laptop, and that part 5 shows the code behind it. The point to land: the helper model doesn't make the 8 GB read any faster, yet the big model is now running at more than twice its limit. The code prompt is on purpose. Counting would show over 5×, which looks like cheating, and this audience writes Python.

## 4. The two outputs are identical (1:20–1:45)

- **Purpose:** rule out the easy explanation that the small model is just writing the answer.
- **Note:** say this run is greedy. That leaves room for Q2 on the next slide: is it always identical? Part 5 answers it.
- **On screen:** both outputs, compared line by line. Result: 0 differences, then `left == right` → `True`.
- **Visual:** `[VISUAL: diff-identical]` A comparison moves down both outputs line by line and ends on "Identical, token for token."
- Confirmed: this prompt at k=5 gives identical output in every run so far (4 of 4 at 200 tokens). Other k values can split on a bf16 near-tie (backup B9). Before the talk, `make demo` in `code/` should still print `same? True`.

## 5. Three questions (1:45–2:10)

- **Purpose:** set up the three questions the talk answers, and the promise.
- **On screen:** no heading. Three large lines, one per step:
  1. Where does the speed come from?
  2. Is the output identical?
  3. Why is some text faster?

- **Note:** this is where the name "speculative decoding" is said out loud, with a mention that llama.cpp, LM Studio and MLX already ship it. Most of the room has heard of it. The talk is about why it works.

## 6. About me (2:10–2:30)

- **Purpose:** 20 seconds of background, then move on.
- **On screen:** photo (`public/images/prashant.jpg`), then one line each:
  - Prashant Anand
  - Founder, Orthonormal Labs
  - Author, Agentic Coding Weekly
  - Previously ML Engineer at Mercari for 6 years
  - Specialty coffee nerd
- **Note:** the coffee line sets up the favorite coffee shop (37) and the coffee, tea and milk odds (21–27), so those examples feel personal.
