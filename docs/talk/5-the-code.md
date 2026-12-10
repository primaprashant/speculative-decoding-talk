# Part 5: The code (17:00–21:00)

Goal: the flowchart from slide 27b as Python. The loop first, then one slide per step, each beside the picture it implements. Nothing new to learn here. The audience should recognize every line.

Code comes from [code/speculative.py](../../code/speculative.py), the plain file with no comments. `src/data/code.ts` cuts each chunk out of it, so the slides can't drift from the code. Each slide shows one short chunk, never the whole file. On the step slides (30 to 33) the code is shown large: the pictures and the speaker explain it.

There is no slide 34: greedy is covered by slide 21, and the rest of the talk is about sampling.

The cache gets one sentence wherever it shows up: the models remember tokens they've already read, so each pass only feeds in new ones. No more than that.

## 29. The loop is four steps (17:00–17:30)

- **Purpose:** the whole algorithm in 11 lines, mapped onto the flowchart the audience already knows.
- **On screen:** the `while` loop from `speculative_generate`. Above it, a strip of the flowchart's four steps: Guess, Check, Keep or replace, Rewind.

```python
while len(tokens) - len(prompt) < max_tokens and eos not in tokens[len(prompt) :]:
    guesses, q = [], []
    for _ in range(k):
        q.append(draft.probs(tokens + guesses)[-1])
        guesses.append(sample(q[-1]))
    p = target.probs(tokens + guesses)[-(k + 1) :]
    new_tokens = verify(guesses, mx.stack(q), p)
    tokens += new_tokens
    accepted.append(len(new_tokens) - 1)
    target.rewind(len(tokens) - 1)
    draft.rewind(len(tokens) - 1)
```

- **Visual:** `[VISUAL: code-to-flowchart]` It opens with the whole loop. Four clicks, one per step: each brings that step's lines and its box in the strip into focus. (The full flowchart doesn't fit beside readable code.)
- **Point:** the next four slides take one step each.

## 30. Step 1: the small model guesses (17:30–18:00)

- **On screen:** the four guess lines from the loop, large.

```python
guesses, q = [], []
for _ in range(k):
    q.append(draft.probs(tokens + guesses)[-1])
    guesses.append(sample(q[-1]))
```

- **Visual:** `[VISUAL: draft-code]` Beside the code, row 1 and row 2 of the slide 15 grid: the `q` bars above each guess. Labels connect the code to the picture: `q` points at the bars, `guesses` at the tokens.
- **Point:** `[-1]` is the last row, the same move as plain decoding on slide 8. `sample` draws one token from the odds. We keep every `q` because `verify` needs them.

## 31. Step 2: the big model checks in one pass (18:00–18:35)

- **On screen:** the check line from the loop, large, and `LM.probs` small underneath.

```python
p = target.probs(tokens + guesses)[-(k + 1) :]
```

```python
def probs(self, tokens: list[int]) -> mx.array:
    logits = self.model(mx.array(tokens[self.seen() :])[None], cache=self.cache)[0]
    return to_probs(logits, self.temperature)
```

- **Visual:** `[VISUAL: check-code]` Beside the code, the slide 16 shape: "a" plus the 4 guesses in, `(1, 5)`, and 5 rows of `p` out. A bracket over the 5 rows is labelled `[-(k + 1):]`.
- **Point:** with k = 4, `[-(k + 1):]` is the 5 rows from slide 16: one per guess, plus one for the extra token. In `probs`, `tokens[self.seen():]` is the cache: only tokens the model hasn't read yet go in.

## 32. Step 3: keep guesses until one is rejected (18:35–19:30)

- **On screen:** the body of `verify`.

```python
kept = []
for i, guess in enumerate(guesses):
    if mx.random.uniform().item() < (p[i, guess] / q[i, guess]).item():
        kept.append(guess)
    else:
        residual = mx.maximum(p[i] - q[i], 0)
        return kept + [sample(residual / residual.sum())]
return kept + [sample(p[-1])]
```

- **Visual:** `[VISUAL: verify-code]` Three clicks. Each focuses a few lines and puts the matching part 4 numbers beside them, small. Each set of numbers stays when the next appears:
  1. The `if` line: milk, `p / q` = 0.10 / 0.50 = 0.2. Accept 1 time in 5 (slide 24).
  2. The two `residual` lines: `max(p − q, 0)` = 0.25, 0.15, 0, rescaled to 0.625, 0.375, 0 (slide 26).
  3. The last line: every guess accepted, so sample the extra token from the last row of `p` (slide 18).
- **Point:** `return` inside the loop is "stop at the first rejection". The guesses after it are never looked at.

## 33. Step 4: both models forget the rejected guesses (19:30–19:55)

- **On screen:** the two rewind lines from the loop and `LM.rewind`.

```python
target.rewind(len(tokens) - 1)
draft.rewind(len(tokens) - 1)
```

```python
def rewind(self, n: int) -> None:
    """Forget everything after the first n tokens (used to drop rejected guesses)."""
    if self.seen() > n:
        trim_prompt_cache(self.cache, self.seen() - n)
```

- **Visual:** `[VISUAL: rewind-tape]` The round 1 tokens in a row: "Every morning I brew a cup of coffee", then a vertical rule labelled "read up to here", then "with" after it. The rejected "in" sits further right, struck through and faded, with "forgotten" under it. Static.
- **Point:** the big model read "in" during the check, so it must forget it. In general both models can hold guesses that got dropped, so both rewind to the last token we kept. "with" is new and neither model has read it yet. `- 1` leaves it out, so it's read at the start of the next round.

## 35. The same text in 2 big passes instead of 9 (20:20–20:40)

- **On screen:** the same text, "cup of coffee with a V60 and a paper", written twice in large type.
  - Plain: `tokens.append(...)` from `generate`. A bracket under every token: 9 big passes.
  - Speculative: `new_tokens = verify(...)` and `tokens += new_tokens` from the loop. Brackets under rounds 1 and 2: 2 big passes. Token colors as everywhere: guesses `accent`, tokens from the check `ink`.
- **Point:** same shape, a `while` loop that adds tokens. The only difference is how many tokens each pass of the big model adds.

## 36. Checkpoint 4 (20:40–21:00)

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
  - In code: an 11-line loop and an 8-line `verify` body.
- **Transition:** "So why was the race 3× faster on code, and not 4×, or 1.5×?"
