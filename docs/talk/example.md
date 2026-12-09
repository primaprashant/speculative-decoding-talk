# Running example

The numbers are illustrative, not measured. Two examples:

- The rounds below ("Every morning I brew a cup of coffee"): slides 15–18, 30, 31 and 33. Slide 42b continues them into a 6-round sentence (`src/data/in-practice.ts`).
- The coffee, tea and milk example at the end: slides 7, 21–27, 32 and 34. Slides 14 and 37 use its sentence too: "I can't start my day without a cup of", with a toy vocabulary of coffee, tea and milk.

## Rounds (k = 4)

| Round | Context | Small model guesses | Check result | Result |
| --- | --- | --- | --- | --- |
| 1 | Every morning I brew a | cup of coffee in | Accept cup, of, coffee. Reject in. New token from the check: with | 4 tokens from 1 pass. |
| 2 | Every morning I brew a cup of coffee with | a V60 and a | Accept all 4. Extra token from the last row: paper | 5 tokens from 1 pass. |

### Round 1 bars (slides 15 to 17)

Top 3 tokens for each column. The guessed token comes first. The extra column has no guess.

| Column | Small model `q` | Big model `p` | Result |
| --- | --- | --- | --- |
| cup | cup 0.70, pot 0.20, fresh 0.10 | cup 0.75, pot 0.15, fresh 0.10 | accepted |
| of | of 0.90, for 0.05, and 0.05 | of 0.95, for 0.03, and 0.02 | accepted |
| coffee | coffee 0.80, tea 0.15, latte 0.05 | coffee 0.85, tea 0.10, latte 0.05 | accepted |
| in | in 0.50, with 0.30, and 0.20 | with 0.60, and 0.30, in 0.10 | rejected, then "with" |
| extra | none | the 0.40, a 0.30, my 0.30 | not used |

### Worst case (slide 18)

Context "Every morning I brew a". The small model guesses "pot of hot tea". "pot" is rejected, the check gives "cup", and the other 3 guesses are dropped. 1 token from 1 pass.

### Round 2 extra column (slide 18)

After "Every morning I brew a cup of coffee with a V60 and a", all 4 guesses are accepted, so the extra column is used. Big model `p`: paper 0.55, filter 0.25, scale 0.20. The extra token is "paper".

### Check against part 4

The round 1 numbers also work with the part 4 rule: "in" is accepted with chance 0.10 / 0.50 = 0.2, and the leftover `max(p − q, 0)` is with 0.30, and 0.10, so the new token is "with" 3 times in 4.

## Sampling (slides 21 to 27)

The next token after "I can't start my day without a cup of", with a toy vocabulary. The big model's `p` matches slide 7. The small model is too keen on milk.

| Token | `p` (big) | `q` (small) | Accept chance `min(1, p/q)` | Kept `min(p, q)` | Missing `max(p − q, 0)` | Leftover share | Kept + leftover |
| --- | --- | --- | --- | --- | --- | --- | --- |
| coffee | 0.60 | 0.35 | 1 | 0.35 | 0.25 | 0.625 | 0.35 + 0.25 = 0.60 |
| tea | 0.30 | 0.15 | 1 | 0.15 | 0.15 | 0.375 | 0.15 + 0.15 = 0.30 |
| milk | 0.10 | 0.50 | 0.2 | 0.10 | 0 | 0 | 0.10 + 0 = 0.10 |
| Total | 1.00 | 1.00 | | 0.60 accepted | 0.40 rejected | 1.00 | 1.00 |

Greedy (slide 21): the small model's top token is milk, the big model's is coffee, so milk is rejected and coffee is the new token.

Wrong refill (slide 25), resampling from `p` after a rejection: 0.35 + 0.40 × 0.60 = 0.59 coffee, 0.15 + 0.40 × 0.30 = 0.27 tea, 0.10 + 0.40 × 0.10 = 0.14 milk.

Simulated with 1,000,000 rounds: correct rule 0.599, 0.301, 0.100 (total variation distance 0.0008, noise). Wrong refill 0.589, 0.271, 0.140 (distance 0.040).
