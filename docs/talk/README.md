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
| [4-sampling.md](4-sampling.md) | 21–28 and 27b: how the check accepts and rejects |
| [5-the-code.md](5-the-code.md) | 29–36: the code, step by step |
| [6-easy-text.md](6-easy-text.md) | 37–40: which text is easy to guess |
| [7-close.md](7-close.md) | 41–43 and 42b: the three answers, using it, in practice, final slide |
| [backup.md](backup.md) | Speaker notes for Q&A (B1–B10). There are no backup slides |
| [numbers.md](numbers.md) | Measured numbers, sources, data still to collect |
| [example.md](example.md) | The illustrative examples: the coffee rounds (parts 3 and 5) and coffee, tea and milk (parts 2, 4 and 5) |
| [speculative.py](speculative.py) | The full code. Part 5 shows short chunks of it |

## The idea

Guess with a small model. Check with the big one. The output follows the big model's odds exactly.

The talk opens with a hard limit: this model can't run faster than 19 tokens/s on this laptop, because every token reads all 8 GB of weights. Then a race: the same model writes the same Python function at 36 tokens/s, with identical output in greedy mode. That raises three questions, and the rest of the talk answers them.

| | Question | Answered in |
| --- | --- | --- |
| Q1 | Where does the speed come from? | Parts 2 and 3 |
| Q2 | Is the output identical? | Part 4 (greedy, then sampling) |
| Q3 | Why is some text faster? | Part 6 |

Near the end the race comes back (38), and every part of it can now be explained. Slide 41 answers the three questions.

## Measurement setup

- Big model: `mlx-community/Qwen3-4B-bf16`, about 8 GB.
- Small model: `mlx-community/Qwen3-0.6B-4bit`, about 0.4 GB.
- Laptop: Apple M5, 32 GB. All speed numbers and the recorded race were measured on this setup. Nothing runs live in the talk.
- Code: [speculative.py](speculative.py), from `~/tries/2026-10-27-pycon-speculative-decoding-talk/`. 120 lines, 95 non-blank, 64 lines of code. Uses `mlx` and `mlx-lm`.

## Audience

- Python developers in Tokyo, many working with AI. Assume they know LLM decoding is memory-bound and have heard of speculative decoding. Few know why it works or why the output stays correct. Many are non-native English speakers.
- Short, plain English on slides. One idea per slide. A picture beats a phrase, and a phrase beats a sentence.
- Someone who misses a spoken sentence should still get the point from the slide.
- Use the same word for the same thing every time (see the glossary).
- Show code in chunks of 15 lines or fewer, with the important lines highlighted.
- Two formulas in the main talk, both in part 4: `min(1, p/q)` and `max(p − q, 0)`.

## Glossary

| On slides | Meaning | Also called |
| --- | --- | --- |
| big model | The model whose output we want (Qwen3-4B) | target model |
| small model | The fast guesser (Qwen3-0.6B) | draft model |
| token | A word or piece of a word | |
| guess | A token the small model proposes | |
| pass | One run of a model over its input | forward pass |
| k | Number of guesses per round | |
| acceptance rate | The share of guesses the check keeps (part 6) | |
| token from the check | The new token after a rejection, or the extra token when every guess is accepted. Never call it the big model's own pick. | |
| check | The big model scoring all guesses in one pass | verify |
| accepted, rejected | A guess kept or thrown away | |
| p, q | The big model's and the small model's probability for a token (parts 3 to 5) | |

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

- **Probability bars** (parts 3 to 5) follow the same rule: the small model's `q` in `accent`, the big model's `p` in `ink`.
- **Visuals** follow docs/design.md. No icons, emoji, logos, badges, cards or decorative effects. Motion only shows what changes, like a token arriving or a bar resizing. Use real data where it exists, and never fake timings.
- **Build up, don't replace.** Everything a slide explains stays on screen together, so nobody waits for a loop to come around again. Sequences are laid out in space: one column per token, one row per pass. Consecutive slides that tell one story share a layout and add to it.
- **Code** uses the deck's light code style. Focus lines by fading the others.

## Checkpoints

Slides 12, 20, 28 and 36 recap the talk so far. They share one layout: one column per question. An answered question shows a small copy of the picture that proved it, then a short answer of 3 to 6 words. Open questions are muted. The "So far" lists in the part files are for the speaker, not the screen.

Slide 41 answers all three questions. The final slide (43) stays up during Q&A.

## Section slides

Before each of parts 2 to 7 a section slide lists all six parts, with the next one in bold and the rest muted. They sit after slide 6 and after each checkpoint, and keep the slide numbers in this brief (files `06b`, `12b`, `20b`, `28b`, `36b`, `40b`). About 5 seconds each.

## Timeline

| Part | Time | Slides | Ends with |
| --- | --- | --- | --- |
| 1. Opening | 0:00–2:30 | 1–6 | The three questions |
| 2. Why we need speculative decoding | 2:30–7:30 | 7–12 | One trip through the weights, one token |
| 3. The loop | 7:30–12:30 | 14–20 | 1 to k + 1 tokens per big pass |
| 4. Accept and reject | 12:30–17:00 | 21–28 | Same odds, not the same text |
| 5. The code | 17:00–21:00 | 29–36 | A 15-line loop and a 10-line `verify` |
| 6. Which text is easy to guess | 21:00–23:45 | 37–40 | The best k depends on the text |
| 7. Close | 23:45–25:00 | 41–43, 42b | Final slide stays up during Q&A |

The title slide is up before the talk starts. That leaves 42 slides in 25 minutes, about 37 seconds each. There is no slide 13, 27b sits between 27 and 28, and 42b between 42 and 43. Many are short build-up steps. Code slides take longer.

## Setups and payoffs

Every setup should pay off later.

| Setup | Payoff |
| --- | --- |
| The 19 tokens/s limit (2) | Why every token reads all the weights (9), the limit is per pass, not per token (10), the spoken close (43) |
| Race: the right side writes in bursts (3) | Several tokens per big-model pass (16–18), the race explained (38) |
| Race: the outputs are identical (4) | Greedy check (21), same odds, not the same text (27) |
| The loop flowchart with math (27b) | The loop code mapped onto it (29) |
| Three questions (5) | Three answers, each with the picture that proved it (41) |
| Coffee nerd (6) | Favorite coffee shop (37), coffee, tea and milk odds (21–27) |
| 10 tokens in, 10 predictions out (7) | The check reads k + 1 rows from one pass (16), `[-(k + 1):]` in the code (31) |
| The loop flowchart, math left out (19) | The same flowchart with `min(1, p/q)` and `max(p − q, 0)` filled in (27b) |
| Plain loop `generate()` (8) | Same shape as the speculative loop (35) |
| Compute waits on memory (9) | Every guess costs a small-model pass, kept or not (39) |
| Batching helps servers, not one user (11) | Gains shrink at large batch sizes (B6) |
| "A cup of ___" (7), most next tokens are obvious (14) | "A cup of ___" vs a favorite coffee shop, counting and code are easy, stories are hard (37) |
| "Identical" (4) | Same odds, not the same text (27), floating point in backup B9 |
