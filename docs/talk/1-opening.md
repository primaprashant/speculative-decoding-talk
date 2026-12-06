# Part 1: Opening (0:00–2:30)

Goal: within 90 seconds of the race starting, the audience wants to know how it works.

## 1. Title

- **On screen:** Speculative Decoding in 100 Lines of Python. Prashant Anand. PyCon Mini Tokyo 2026. anandprashant.com/talks.
- **Note:** up while people settle. The clock starts on slide 2.

## 2. Same model, same prompt (0:00–0:50)

- **Purpose:** show a concrete result before explaining anything.
- **On screen:** two columns of monospace output side by side.
  - Labels: "Qwen3-4B" on the left, "Qwen3-4B with a small helper model" on the right.
  - The same prompt above both: "Write a Python function `is_palindrome(s)` with a docstring and three doctests."
  - Tokens per second and elapsed time above each column.
- **Visual:** `[VISUAL: opening-race]`
  - Replays a real recorded run with real per-token timestamps.
  - Left: tokens appear one at a time at a steady pace.
  - Right: tokens arrive in bursts of 1–5, in the token colors. Sometimes a rejected guess shows struck through, then gets replaced. The colors are explained in part 3.
  - The right column finishes first and shows its final time. Hold for 2–3 seconds while the left keeps going.
  - Then the left finishes. Final numbers: 14.2 vs 36.0 tokens per second, 2.5× faster.
  - `[MEASURE]` Record with the trace logger (see [numbers.md](numbers.md)). README bench, greedy, k=4, 200 tokens: plain 14.2 tok/s, speculative 36.0 tok/s, 2.53×.
- **Note:** the code prompt is on purpose. Counting would show 4×, which looks like cheating, and this audience writes Python.

## 3. The two outputs are identical (0:50–1:20)

- **Purpose:** turn "faster" into "how is that possible?"
- **On screen:** both outputs, compared line by line. Result: 0 differences, then `left == right` → `True`.
- **Visual:** `[VISUAL: diff-identical]` A comparison moves down both outputs line by line and ends on "Identical, token for token."
- `[MEASURE]` Confirm this prompt, k and length print `same? True` in greedy mode on the demo laptop. bf16 near-ties can flip a token after a few dozen tokens (slide 35). If it diverges, shorten the output or pick a run that matches. Don't claim identical for a run that isn't.

## 4. Three questions (1:20–1:50)

- **Purpose:** set up the three questions the talk answers.
- **On screen:** no heading. Three large lines, one per step:
  1. Where does the speed come from?
  2. How is the output identical?
  3. Why is some text faster?
- **Note:** this is where the name "speculative decoding" is said out loud, with a mention that llama.cpp, LM Studio and MLX already ship it.

## 5. By the end of this talk (1:50–2:10)

- **Purpose:** tell people what they'll get.
- **On screen:**
  - You'll know why LLMs are slow, and why that leaves room for this trick.
  - You'll know why the output can't change.
  - We'll write it in about 100 lines of Python and run it live.

## 6. About me (2:10–2:30)

- **Purpose:** 20 seconds of background, then move on.
- **On screen:** photo `[placeholder]`, then one line each:
  - Prashant Anand
  - Founder, Orthonormal Labs
  - Author, Agentic Coding Weekly
  - Previously ML Engineer at Mercari for 6 years
  - Specialty coffee nerd
- **Note:** the coffee line sets up the guessing game (13) and the big vs small model odds (30), so those examples feel personal.
