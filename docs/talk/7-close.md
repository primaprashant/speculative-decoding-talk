# Part 7: Close (23:45–25:00)

Goal: the moment people who drifted off come back. Give them three things they can repeat to a colleague, one thing they can do tomorrow, and one line to remember. Every slide calls back to something they've already seen, so nothing new has to be learned in the last minute.

## 41. Three questions, three answers (23:45–24:15)

- **Purpose:** close the loop opened on slide 5. Each answer comes with a small copy of the picture that proved it.
- **On screen:** three rows. Question on the left, one-line answer in the middle, a thumbnail of its key visual on the right.

  | Question | Answer | Thumbnail |
  | --- | --- | --- |
  | Where does the speed come from? | A trip through the weights costs about the same for 1 token or 8, so each trip checks several guesses. | The flat latency chart (10) |
  | Is the output identical? | Not token for token. Every token comes from exactly the big model's odds. Greedy text is identical. | The bars that add up to `p` (27) |
  | Why is some text faster? | Predictable text has a higher acceptance rate: more guesses kept per pass. | The guess chain (39) |

- **Visual:** `[VISUAL: three-answers]` The three slide 5 questions, in the same place they were on slide 5. Answers and thumbnails appear one row per click, and stay.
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
  | llama.cpp | `-md small.gguf`, k with `--spec-draft-n-max` `[VERIFY]` |
  | MLX-LM | `--draft-model …`, k with `--num-draft-tokens` |
  | LM Studio | "Speculative Decoding" in the model settings |
  | vLLM | `--speculative-config …` |

- **Visual:** the three blocks as columns, no boxes. The tool lines in `text-code-small`, muted.
- **Point:** each block maps to a part of the talk: worth it when compute is idle (part 2), set up so the small model guesses like the big one (parts 3 and 4), tune k by the acceptance rate (part 6).

## 43. Guess with a small model. Check with the big one. (24:45–25:00, up during Q&A)

- **Purpose:** the line to remember, and where to go next. It stays up for all of Q&A, so it carries no detail that needs explaining.
- **On screen:**
  - Large, as the heading: "Guess with a small model. Check with the big one."
  - Under it: "Same odds. Fewer trips through memory."
  - QR code to the slides and code `[placeholder: URL]`, large enough to scan from the back of the room, with anandprashant.com/talks under it.
  - Prashant Anand, Orthonormal Labs, Agentic Coding Weekly, on separate lines, with the LinkedIn handle `[placeholder]`.
- **Spoken close, about 10 seconds:** "At the start I said this laptop can't run this model faster than 19 tokens a second. That's still true for one token at a time. Speculative decoding stops going one token at a time. Thank you."
