# Running example

Used on slides 15–18 and 29–33. The numbers are illustrative, not measured.

Slides 7, 14 and 37 use a separate sentence: "I can't start my day without a cup of", with a toy vocabulary of coffee, tea and milk.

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

These numbers also work with the part 4 rule: "in" is accepted with chance 0.10 / 0.50 = 0.2, and the leftover `max(p − q, 0)` is with 0.30, and 0.10, so the new token is "with" 3 times in 4.

## Sampling

The next token after "Every morning I brew a cup of coffee with a". The big model is a coffee nerd, the small model a generalist. Real tokenizers may split "V60" or "AeroPress" into several tokens.

| Token | `p` (big) | `q` (small) | `min(p, q)` | `max(p − q, 0)` | Leftover share | Kept + leftover |
| --- | --- | --- | --- | --- | --- | --- |
| V60 | 0.50 | 0.30 | 0.30 | 0.20 | 0.667 | 0.30 + 0.30 × 0.667 = 0.50 |
| Chemex | 0.25 | 0.20 | 0.20 | 0.05 | 0.167 | 0.20 + 0.30 × 0.167 = 0.25 |
| AeroPress | 0.15 | 0.10 | 0.10 | 0.05 | 0.167 | 0.10 + 0.30 × 0.167 = 0.15 |
| machine | 0.10 | 0.40 | 0.10 | 0 | 0 | 0.10 + 0 = 0.10 |
| Total | 1.00 | 1.00 | 0.70 (acceptance) | 0.30 (rejection) | 1.00 | 1.00 |

Acceptance probability for a "machine" guess: min(1, 0.10 / 0.40) = 0.25. For "V60": min(1, 0.50 / 0.30) = 1.
