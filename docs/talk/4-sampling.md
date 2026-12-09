# Part 4: How the check accepts and rejects (12:30–17:00)

Goal: answer Q2. Explain exactly when a guess is accepted, and where the new token comes from after a rejection. Start with greedy to orient, then sampling. Intuition first, with counts out of 100. Math second.

One example all the way through: the next token after "I can't start my day without a cup of", with a toy vocabulary of coffee, tea and milk. The big model's odds `p` are the ones from slide 7. The numbers are in [example.md](example.md).

| Token | Big model `p` | Small model `q` |
| --- | --- | --- |
| coffee | 0.60 | 0.35 |
| tea | 0.30 | 0.15 |
| milk | 0.10 | 0.50 |

The small model is too keen on milk. In bars, `q` is `accent` and `p` is `ink`. All bar charts use the same three columns in the same order, so the eye can carry them from slide to slide.

## 21. Greedy: accept if the top tokens match (12:30–13:00)

- **Purpose:** the easy case first, so everyone is oriented.
- **On screen:** `q` and `p` side by side for coffee, tea and milk.
  - The small model's top token: milk. It guesses milk.
  - The big model's top token: coffee.
  - They differ, so milk is rejected and the new token is coffee.
  - Line at the bottom: "Greedy: same top token, accept. Different, reject and use the big model's top token."
- **Visual:** `[VISUAL: greedy-check]` Both charts at once, with each model's top bar marked. Milk struck through, coffee written beside it in `ink`.
- **Point:** this is the race from slide 3. Greedy is why its text was identical. But chat models don't take the top token every time. They sample.

## 22. With sampling, the goal is the same odds (13:00–13:30)

- **On screen:** the big model's `p` bars.
  - "Ask the big model this 100 times: about 60 coffee, 30 tea, 10 milk."
  - "Speculative decoding has to give the same 60, 30 and 10."
- **Visual:** `[VISUAL: target-odds]` The `p` bars, labelled with counts out of 100 instead of probabilities. These bars become the outline the next slides fill in.
- **Point:** there's no single right token to match anymore. Two runs of the big model alone already give different text. The goal is the same odds, not the same text.

## Slides 23 and 24 share one layout

`[VISUAL: keep-share]` Three columns: coffee, tea, milk. In each, the `p` bar as an outline ("the big model wants") and the `q` bar filled in `accent` ("the small model proposes"), both as counts out of 100. Slide 24 adds a row of numbers under each column. Nothing moves or disappears.

## 23. Keep a guess as often as the big model wants it (13:30–14:10)

- **Purpose:** the accept rule as intuition, with no math yet.
- **On screen:** out of 100 rounds:
  - Coffee: the small model proposes it 35 times, the big model wants 60. Keep all 35.
  - Tea: proposes 15, wants 30. Keep all 15.
  - Milk: proposes 50, wants 10. Keep only 10 of the 50.
- **Visual:** where the `q` bar is under the outline (coffee, tea), it's kept whole. Where it sticks out above the outline (milk), the part above turns `rule-strong` and is labelled "rejected: 40".
- **Point:** if the small model proposes a token less often than the big model wants it, keep every one. If it proposes it more often, keep only the share the big model wants: 10 out of 50, so 1 in 5.

## 24. Accept with probability min(1, p/q) (14:10–14:45)

- **Purpose:** the same rule as math. The first of the two formulas in the talk. The second is on slide 26.
- **On screen:** the formula, large: accept a guess with probability `min(1, p / q)`. Under each column of the slide 23 chart:

  | Token | `p` | `q` | `p / q` | Accept chance |
  | --- | --- | --- | --- | --- |
  | coffee | 0.60 | 0.35 | 1.71 | 1 |
  | tea | 0.30 | 0.15 | 2.00 | 1 |
  | milk | 0.10 | 0.50 | 0.20 | 0.2 |

  - In practice: draw a random number between 0 and 1, and accept if it's below `p / q`.
- **Point:** `p / q` is how many the big model wants for each one the small model proposes. Milk: 10 wanted per 50 proposed, so 0.2. It's capped at 1 because we can't keep more than all of them. In total we keep 35 + 15 + 10 = 60 rounds out of 100, and reject 40.

## 25. On rejection, why not just ask the big model? (14:45–15:20)

- **Purpose:** the idea everyone has first, shown to be wrong.
- **On screen:** "40 rounds were rejected. What if we sample their new token from the big model's odds?"

  | Token | Kept | Plus 40 × `p` | Total | Big model wants |
  | --- | --- | --- | --- | --- |
  | coffee | 35 | + 24 | 59 | 60 |
  | tea | 15 | + 12 | 27 | 30 |
  | milk | 10 | + 4 | 14 | 10 |

- **Visual:** `[VISUAL: wrong-refill]` The slide 23 columns again, as stacked bars: kept in `accent`, the refill in `ink`, against the `p` outline. Milk pokes out above its outline. Tea falls short.
- **Point:** milk already got all 10 of its rounds from the kept guesses. Refilling from `p` gives it 4 more. The rejected rounds should only go to tokens that are still short.
- **Note:** a million simulated rounds agree: 0.59, 0.27, 0.14 instead of 0.60, 0.30, 0.10.

## 26. Fill rejections with what's still missing (15:20–15:55)

- **Purpose:** the leftover rule, built from the gaps on the chart.
- **On screen:**

  | Token | Wants | Kept | Missing |
  | --- | --- | --- | --- |
  | coffee | 60 | 35 | 25 |
  | tea | 30 | 15 | 15 |
  | milk | 10 | 10 | 0 |
  | Total | | 60 | 40 |

  - "40 rejected rounds, 40 missing. Fill them in proportion: coffee 25 of 40, tea 15 of 40, milk never."
  - As math: the new token comes from `max(p − q, 0)`, rescaled to add up to 1: coffee 0.625, tea 0.375, milk 0.
- **Visual:** `[VISUAL: leftover-bars]` The kept bars sit inside the `p` outlines. The empty gap above each kept bar is drawn in `ink` and labelled "missing". The gaps then copy out into a small chart on the right, the leftover, rescaled. The original chart stays.
- **Point:** missing always adds up to exactly the number rejected. Both are what the small model got wrong, counted from the two sides. So the leftover fills every gap and nothing more.

## 27. Kept plus leftover equals the big model's odds (15:55–16:20)

- **Purpose:** the result of the part. Never cut this slide.
- **On screen:** for each token, a stacked bar of kept (`accent`) plus filled from the leftover (`ink`), inside the `p` outline. They fit exactly.

  | Token | Kept | Filled from leftover | Total | Big model wants |
  | --- | --- | --- | --- | --- |
  | coffee | 35 | 25 | 60 | 60 |
  | tea | 15 | 15 | 30 | 30 |
  | milk | 10 | 0 | 10 | 10 |

  - Last step, large: "Not the same text every run. Exactly the same odds."
- **Visual:** `[VISUAL: bars-add-up]` The slide 25 chart again, now fitting every outline. Optional: a million simulated rounds beside it: 0.599, 0.301, 0.100, against 0.589, 0.271, 0.140 for the wrong refill.
- **Point:** this holds for any small model. A bad small model only gets fewer guesses accepted, which costs speed, never quality.

## 27b. The loop, with the math (16:20–16:45)

- **Purpose:** pay off slide 19. The same flowchart, now with the two rules filled in.
- **On screen:** the slide 19 flowchart, same layout and wording, with math added only where part 4 explained it:
  1. The small model guesses k tokens and keeps its odds `q`.
  2. The big model checks all of them in one pass, giving its odds `p` at every position.
  3. Take the next guess `x`. Accept with probability `min(1, p(x) / q(x))`. If accepted and guesses remain, go to the next one.
  4. If every guess is accepted, sample one extra token from the last `p`.
  5. If a guess is rejected, sample the new token from `max(p − q, 0)`, rescaled. Drop the guesses after it.
  6. Both models forget the dropped guesses (rewind). Go back to 1.
- **Visual:** `[VISUAL: loop-flowchart-math]` The `[VISUAL: loop-flowchart]` component from slide 19, all at once. The "accepted?" box that was muted with "part 4" beside it is now filled in with `min(1, p/q)`, and the rejection box gets `max(p − q, 0)`. Nothing else changes, so the audience sees exactly what part 4 added.
- **Keep out:** the random draw `r`, position indices like `pᵢ`, and `γ`. Say "draw a random number" out loud if needed.
- **Point:** that's the whole algorithm. Part 5 is this flowchart as Python.

## 28. Checkpoint 3 (16:45–17:00)

- **Questions:**
  - Q1: Each pass reads the whole model, so checking k guesses costs about one pass.
  - Q2: Not token for token. Two runs differ even without speculative decoding. But every token comes from exactly the big model's odds. In greedy mode, the text is identical.
  - Q3: open.
- **So far** (new items last):
  - LLMs write one token per pass, and each pass reads the whole model from memory.
  - Feeding in 8 tokens costs about the same as 1, and gives a prediction at every position.
  - The small model guesses k tokens. The big model checks them all in one pass.
  - Keep guesses up to the first rejection, plus one token from the check: 1 to k + 1 tokens per pass.
  - Accept a guess with probability `min(1, p/q)`. On rejection, sample from what's missing, `max(p − q, 0)`.
  - Kept plus missing equals the big model's odds, for any small model.
- **Transition:** "That's the whole algorithm. Now let's write it, in about 100 lines of Python."
