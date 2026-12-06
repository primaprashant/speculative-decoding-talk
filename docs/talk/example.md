# Running example

Used on slides 15–18 and 29–33. The numbers are illustrative, not measured.

## Greedy rounds (k = 4)

| Round | Context | Small model guesses | Big model picks | Result |
| --- | --- | --- | --- | --- |
| 1 | Every morning I brew a | cup of coffee in | cup of coffee with | Keep 3, replace "in" with "with". 4 tokens from 1 pass. |
| 2 | Every morning I brew a cup of coffee with | a V60 and a | a V60 and a, then "paper" | Keep all 4, plus the extra token "paper". 5 tokens from 1 pass. |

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
