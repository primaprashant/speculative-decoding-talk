# Part 7: Close (23:45–25:00)

Goal: the moment people who drifted off come back. Give them three things they can repeat to a colleague, one thing they can do tomorrow, and one line to remember. Every slide calls back to something they've already seen, so nothing new has to be learned in the last minute.

## 41. Three questions, three answers (23:45–24:15)

- **Purpose:** close the loop opened on slide 5. Each answer comes with a small copy of the picture that proved it.
- **On screen:** the checkpoint layout, with all three answered: one column per question, its thumbnail, and a short bold answer ("One pass checks several guesses", "Same odds, not the same text", "Predictable text keeps more guesses"). Say the longer answers below.

  | Question | Answer | Thumbnail |
  | --- | --- | --- |
  | Where does the speed come from? | A trip through the weights costs about the same for 1 token or 8, so each trip checks several guesses. | The flat latency chart (10) |
  | Is the output identical? | Not token for token. Every token comes from exactly the big model's odds. Greedy text is identical. | The bars that add up to `p` (27) |
  | Why is some text faster? | Predictable text has a higher acceptance rate: more guesses kept per pass. | The guess chain (39) |

- **Visual:** `[VISUAL: three-answers]` The questions show at once. Answers and thumbnails appear one column per click, and stay.
- **Note:** say each answer in one breath. The thumbnails do the remembering.

## 42. Using it tomorrow (24:15–24:45)

- **Purpose:** turn the talk into a decision people can make on Monday. Replaces the old tool table and the history lines.
- **On screen:** three short blocks, left to right.
  - **Worth it when:** you serve one user at a time, on a laptop or a small server. The text is predictable: code, edits, structured output, transcript clean-up.
  - **Not worth it when:** you already run big batches, or the text is open-ended. Compute is busy or guesses get thrown away.
  - **How to set it up:** a small model from the same family, same tokenizer, about 5 to 10 times smaller. Start at k = 3 or 4. Check the acceptance rate, then adjust k.
- Under the blocks, small, one line per tool:

  | Tool | Turn it on |
  | --- | --- |
  | llama.cpp | `llama-server -m big -md small --spec-type draft-simple --spec-draft-n-max 4` |
  | MLX-LM | `mlx_lm.generate --model big --draft-model small --num-draft-tokens 4` |
  | vLLM | `--speculative-config '{"model": "small", "num_speculative_tokens": 4}'` |
  | LM Studio | Speculative Decoding, then Draft Model, in the chat sidebar |

  Checked against each tool's code or docs in December 2026: llama.cpp `common/arg.cpp` and `docs/speculative.md`, mlx-lm `generate.py`, vLLM draft-model docs, LM Studio speculative decoding docs.

- **Visual:** the three blocks as columns, no boxes. The tool lines in mono, muted, at the bottom. Heading: "Use it for one user and predictable text".
- **Point:** each block maps to a part of the talk: worth it when compute is idle (part 2), set up so the small model guesses like the big one (parts 3 and 4), tune k by the acceptance rate (part 6).

## 42b. In practice

- **Purpose:** the whole loop on one long sentence, so everyone sees what generation looks like before the final slide. Nothing new to learn: every part is something they've seen.
- **On screen:** heading "Guess 4, keep some, add 1, repeat". One row per big pass: the 4 guesses (kept in accent, the rest struck out), the token from the check, and the tokens it gave (+1 to +5). On the right, running totals: tokens per big pass (3.7, instead of 1), big passes, tokens, guesses, kept, thrown away, acceptance rate (67%). Below, the text so far in token colors.
- **Visual:** `[VISUAL: in-practice]` The slide opens on the empty table: column labels, the totals' names and the prompt, so people can find their way around while you explain it. Each click plays one round (about 2 s): guesses, check, token from the check. 6 rounds cover every case: some kept, all kept plus the extra token, none kept. Rounds are illustrative, in `src/data/in-practice.ts`; rounds 1 and 2 are the running example.
- **Point:** every pass gives 1 to k + 1 tokens; together they make a sentence several times faster.

## 43. Three things to remember (24:45–25:00, up during Q&A)

- **Purpose:** what to remember about speculative decoding long after the talk, and where to go next. It stays up for all of Q&A, so it carries no detail that needs explaining.
- **On screen:**
  - Heading: "Three things to remember".
  - Three numbered points, a bold line and a plain line each:
    1. One token at a time, the chip mostly waits on memory. So checking several guesses costs about the same as one.
    2. The small model guesses. The big model decides. So the text still follows the big model's odds, just faster.
    3. Predictable text gets the biggest speed-up. Check the acceptance rate on your own text, then tune k.
  - A QR code to LinkedIn (`public/images/qr-linkedin.png`) on the right.
  - Along the bottom: Prashant Anand with Orthonormal Labs and Agentic Coding Weekly, and "Slides and code: anandprashant.com/talks".
- **Spoken close, about 10 seconds:** "At the start I said this laptop can't run this model faster than 19 tokens a second. That's still true for one token at a time. Speculative decoding stops going one token at a time. Thank you."
