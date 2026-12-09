# Talk brief

**Speculative Decoding in 100 Lines of Python.** PyCon Mini Tokyo 2026, 30-minute slot: 25 minutes of talk, 5 minutes of Q&A.

This folder says what goes on each slide, in what order, and why. Build slides from it. [docs/design.md](../design.md) overrides anything here about how things look.

Speaker notes are drafts in `drafts/speaker-notes.md`, which is not committed.

Markers used in these files:

- `[MEASURE]`: measure or re-check on the demo laptop before the talk.
- `[VERIFY]`: re-check against the primary source.
- `[VISUAL: name]`: a diagram or animation to build.

## Files

| File | Slides |
| --- | --- |
| [1-opening.md](1-opening.md) | 1–6: title, the speed limit, the race, three questions, about me |
| [2-why-we-need-it.md](2-why-we-need-it.md) | 7–12: why we need speculative decoding |
| [3-the-loop.md](3-the-loop.md) | 14–20: the loop: guess, check, keep, rewind |
| [4-the-code.md](4-the-code.md) | 21–28: the code and the live run |
| [5-sampling.md](5-sampling.md) | 29–36: why it stays exact with sampling |
| [6-easy-text.md](6-easy-text.md) | 37–40: which text is easy to guess |
| [7-close.md](7-close.md) | 41–42: real tools, final slide |
| [backup.md](backup.md) | B1–B8, for Q&A |
| [numbers.md](numbers.md) | Measured numbers, sources, data still to collect |
| [example.md](example.md) | The running example used in parts 3 and 5 |
| [speculative.py](speculative.py) | The full code shown in the talk |

Planned order: part 3 is the loop, part 4 is sampling and why it's exact (now in `5-sampling.md`), part 5 is the code (now in `4-the-code.md`). Part 3 already refers to them by the new numbers. The files and slide numbers move when those parts are rewritten.

## The idea

Guess with a small model. Check with the big one. The output follows the big model's odds exactly.

The talk opens with a hard limit: this model can't run faster than 19 tokens/s on this laptop, because every token reads all 8 GB of weights. Then a race: the same model writes the same Python function at 36 tokens/s, with identical output in greedy mode. That raises three questions, and the rest of the talk answers them.

| | Question | Answered in |
| --- | --- | --- |
| Q1 | Where does the speed come from? | Parts 2 and 3 |
| Q2 | Is the output identical? | Part 3 (greedy), part 4 (live), part 5 (sampling) |
| Q3 | Why is some text faster? | Part 6 |

At the end the race replays, and every part of it can now be explained.

## Demo setup

- Big model: `mlx-community/Qwen3-4B-bf16`, about 8 GB.
- Small model: `mlx-community/Qwen3-0.6B-4bit`, about 0.4 GB.
- Laptop: Apple M5, 32 GB. Both models are in the Hugging Face cache, so the demo needs no network. All speed numbers were measured on this setup.
- Code: [speculative.py](speculative.py), from `~/tries/2026-10-27-pycon-speculative-decoding-talk/`. 120 lines, 95 non-blank, 64 lines of code. Uses `mlx` and `mlx-lm`.

## Audience

- Python developers in Tokyo. Most have used ChatGPT or a local model. Few know how transformers work inside. Many are non-native English speakers.
- Short, plain English on slides. One idea per slide. A picture beats a phrase, and a phrase beats a sentence.
- Someone who misses a spoken sentence should still get the point from the slide.
- Use the same word for the same thing every time (see the glossary).
- Show code in chunks of 15 lines or fewer, with the important lines highlighted.
- One formula in the main talk: `min(1, p/q)`.

## Glossary

| On slides | Meaning | Also called |
| --- | --- | --- |
| big model | The model whose output we want (Qwen3-4B) | target model |
| small model | The fast guesser (Qwen3-0.6B) | draft model |
| token | A word or piece of a word | |
| guess | A token the small model proposes | |
| pass | One run of a model over its input | forward pass |
| k | Number of guesses per round | |
| token from the check | The new token after a rejection, or the extra token when every guess is accepted. Never call it the big model's own pick. | |
| check | The big model scoring all guesses in one pass | verify |
| accepted, rejected | A guess kept or thrown away | |
| p, q | The big model's and the small model's probability for a token (part 5 only) | |

Introduce "target" and "draft" once, on slide 14, for people who want to look up the papers.

## Slide rules for this talk

- **Headings** are short statements of the slide's point, such as "Checking 8 tokens costs about the same as 1". Checkpoints, the title and the race are the exceptions.
- **Token colors** are the same everywhere, including the race. The exact colors are in docs/design.md.

  | Token | Shown as |
  | --- | --- |
  | Prompt | `ink-muted` |
  | Small model's guess (unchecked or accepted) | `accent` |
  | Rejected guess | `rule-strong`, struck through, then removed |
  | Token from the check (the new token after a rejection, or the extra token) | `ink` |

- **Probability bars** (part 5) follow the same rule: the small model's `q` in `accent`, the big model's `p` in `ink`.
- **Visuals** follow docs/design.md. No icons, emoji, logos, badges, cards or decorative effects. Motion only shows what changes, like a token arriving or a bar resizing. Use real data where it exists, and never fake timings.
- **Build up, don't replace.** Everything a slide explains stays on screen together, so nobody waits for a loop to come around again. Sequences are laid out in space: one column per token, one row per pass. Consecutive slides that tell one story share a layout and add to it.
- **Code** uses the deck's light code style. Focus lines by fading the others.

## Checkpoints

Slides 12, 20, 28 and 36 recap the talk so far. They share one layout:

- Left: the three questions. Each shows its answer so far underneath. Open questions are muted.
- Right: "So far", a list that grows by one or two items per checkpoint. Earlier items are muted.

The final slide (42) answers all three questions.

## Section slides

Before each of parts 2 to 7 a section slide lists all six parts, with the next one in bold and the rest muted. They sit after slide 6 and after each checkpoint, and keep the slide numbers in this brief (files `06b`, `12b`, `20b`, `28b`, `36b`, `40b`). About 5 seconds each.

## Timeline

| Part | Time | Slides | Ends with |
| --- | --- | --- | --- |
| 1. Opening | 0:00–2:30 | 1–6 | The promise: about 100 lines, run live |
| 2. Why we need speculative decoding | 2:30–7:30 | 7–12 | One trip through the weights, one token |
| 3. The loop | 7:30–12:30 | 14–20 | 1 to k + 1 tokens per big pass |
| 4. The code | 12:30–17:00 | 21–28 | Live run: same text, about 2.5× faster |
| 5. Sampling | 17:00–21:00 | 29–36 | Kept plus leftover equals the big model's odds |
| 6. Which text is easy to guess | 21:00–23:45 | 37–40 | The race replay |
| 7. Close | 23:45–25:00 | 41–42 | Final slide stays up during Q&A |

The title slide is up before the talk starts. That leaves 40 slides in 25 minutes, about 37 seconds each. There is no slide 13. Many are short animation steps. Code and demo slides take longer.

## Setups and payoffs

Every setup should pay off later.

| Setup | Payoff |
| --- | --- |
| The 19 tokens/s limit (2) | Why every token reads all the weights (9), the limit is per pass, not per token (10) |
| Race: the right side writes in bursts (3) | Several tokens per big-model pass (16–18), race replay (39) |
| Race: the outputs are identical (4) | Greedy argument (19), live `same? True` (27), stacked bars (33) |
| "About 100 lines, run live" (5) | Live run (27) |
| Coffee nerd (6) | Favorite coffee shop (37), big vs small model odds (30) |
| 10 tokens in, 10 predictions out (7) | The check reads k + 1 rows from one pass (16), `[-(k + 1):]` in the code (24) |
| Plain loop `generate()` (8) | Same shape in `speculative_generate()` (24) |
| Compute waits on memory (9) | Guessing isn't free either (40) |
| Batching helps servers, not one user (11) | Gains shrink at large batch sizes (B6) |
| "A cup of ___" (7), most next tokens are obvious (14) | "A cup of ___" vs a favorite coffee shop, counting and code are easy, stories are hard (37) |
| The one-hot line (23) and `verify()` read as greedy (26) | The same lines read with probabilities (34) |
| "Identical" (4) | Exact in math, nearly exact in floating point (35) |
