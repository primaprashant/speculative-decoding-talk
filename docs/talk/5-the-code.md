# Part 5: The code (17:00–21:00)

Goal: the flowchart from slide 27b as Python. The loop first, then one slide per step, each beside the picture it implements. Nothing new to learn here. The audience should recognize every line.

Code comes from [speculative.py](speculative.py). Keep slide code in sync with that file. Each slide shows one short chunk, never the whole file. Line numbers below refer to that file.

The cache gets one sentence wherever it shows up: the models remember tokens they've already read, so each pass only feeds in new ones. No more than that.

## 29. The loop is four steps (17:00–17:30)

- **Purpose:** the whole algorithm in about 15 lines, mapped onto the flowchart the audience already knows.
- **On screen:** left, the loop from `speculative_generate`, lines 102–119 with blank lines removed. Right, the slide 27b flowchart, small.

```python
while len(tokens) - len(prompt) < max_tokens and eos not in tokens[len(prompt) :]:
    # 1. Draft: the small model guesses k tokens, one at a time.
    guesses, q = [], []
    for _ in range(k):
        q.append(draft.probs(tokens + guesses)[-1])
        guesses.append(sample(q[-1]))
    # 2. Check: the big model scores every guess in ONE forward pass.
    p = target.probs(tokens + guesses)[-(k + 1) :]
    # 3. Keep guesses up to the first rejection, plus one token from the check.
    new_tokens = verify(guesses, mx.stack(q), p)
    tokens += new_tokens
    accepted.append(len(new_tokens) - 1)
    # 4. Both models forget the rejected guesses.
    target.rewind(len(tokens) - 1)
    draft.rewind(len(tokens) - 1)
```

- **Visual:** `[VISUAL: code-to-flowchart]` Four clicks, one per numbered comment. Each click brings that step's lines into focus and draws a thin rule from the comment to its box in the flowchart. The rules stay, so after four clicks every box is connected to its code.
- **Point:** the next four slides take one step each.

## 30. Step 1: the small model guesses (17:30–18:00)

- **On screen:** lines 104–107, large.

```python
guesses, q = [], []
for _ in range(k):
    q.append(draft.probs(tokens + guesses)[-1])
    guesses.append(sample(q[-1]))
```

- **Visual:** `[VISUAL: draft-code]` Beside the code, row 1 and row 2 of the slide 15 grid: the `q` bars above each guess. Labels connect the code to the picture: `q` points at the bars, `guesses` at the tokens.
- **Point:** `[-1]` is the last row, the same move as plain decoding on slide 8. `sample` draws one token from the odds. We keep every `q` because `verify` needs them.

## 31. Step 2: the big model checks in one pass (18:00–18:35)

- **On screen:** line 110, large, and `LM.probs` (lines 45–48) small underneath.

```python
p = target.probs(tokens + guesses)[-(k + 1) :]
```

```python
def probs(self, tokens: list[int]) -> mx.array:
    """Read the tokens not seen yet; return one next-token distribution per token read."""
    logits = self.model(mx.array(tokens[self.seen() :])[None], cache=self.cache)[0]
    return to_probs(logits, self.temperature)
```

- **Visual:** `[VISUAL: check-code]` Beside the code, the slide 16 shape: "a" plus the 4 guesses in, `(1, 5)`, and 5 rows of `p` out. A bracket over the 5 rows is labelled `[-(k + 1):]`.
- **Point:** with k = 4, `[-(k + 1):]` is the 5 rows from slide 16: one per guess, plus one for the extra token. In `probs`, `tokens[self.seen():]` is the cache: only tokens the model hasn't read yet go in.

## 32. Step 3: verify is part 4 in ten lines (18:35–19:30)

- **On screen:** the body of `verify`, lines 73–84.

```python
kept = []
for i, guess in enumerate(guesses):
    # Accept with probability min(1, p/q): always if the target likes the
    # guess at least as much as the draft did, otherwise only sometimes.
    if mx.random.uniform().item() < (p[i, guess] / q[i, guess]).item():
        kept.append(guess)
    else:
        # Rejected: resample from the probability mass the draft
        # under-predicted. This is what makes the output distribution exact.
        residual = mx.maximum(p[i] - q[i], 0)
        return kept + [sample(residual / residual.sum())]
return kept + [sample(p[-1])]  # All guesses accepted: a bonus token for free.
```

- **Visual:** `[VISUAL: verify-code]` Three clicks. Each focuses a few lines and puts the matching part 4 numbers beside them, small. Each set of numbers stays when the next appears:
  1. The `if` line: milk, `p / q` = 0.10 / 0.50 = 0.2. Accept 1 time in 5 (slide 24).
  2. The two `residual` lines: `max(p − q, 0)` = 0.25, 0.15, 0, rescaled to 0.625, 0.375, 0 (slide 26).
  3. The last line: every guess accepted, so sample the extra token from the last row of `p` (slide 18).
- **Point:** `return` inside the loop is "stop at the first rejection". The guesses after it are never looked at.

## 33. Step 4: both models forget the rejected guesses (19:30–19:55)

- **On screen:** lines 118–119 and `LM.rewind` (lines 50–53).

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

## 34. Greedy is the same code (19:55–20:20)

- **Purpose:** close the loop with slide 21. No separate greedy version is needed.
- **On screen:** `to_probs`, lines 14–19, with the `# one-hot` line in focus.

```python
def to_probs(logits: mx.array, temperature: float) -> mx.array:
    """Turn logits into next-token probabilities. Temperature 0 means greedy."""
    if temperature == 0:
        best = mx.argmax(logits, axis=-1, keepdims=True)
        return (mx.arange(logits.shape[-1]) == best).astype(mx.float32)  # one-hot
    return mx.softmax(logits.astype(mx.float32) / temperature, axis=-1)
```

- **Visual:** `[VISUAL: one-hot-verify]` The slide 21 example as one-hot bars: `q` is 1 on milk, `p` is 1 on coffee. Under them, `verify` worked through: `p / q` for milk = 0 / 1 = 0, so it's always rejected. `max(p − q, 0)` is 1 on coffee, so the new token is always coffee.
- **Point:** with temperature 0, every bar is 0 or 1. Then `min(1, p/q)` is either 1 (same top token) or 0 (different), and the leftover is the big model's top token. That's exactly the greedy rule from slide 21, from the same ten lines.

## 35. Plain decoding and speculative decoding, side by side (20:20–20:40)

- **On screen:** two columns, small.
  - Left, `generate` from slide 8, lines 60–63. Label: "one pass, one token".
  - Right, the loop from slide 29. Label: "one big pass, 1 to k + 1 tokens".
  - Below: "The whole file: 120 lines, 64 of them code. Two libraries: `mlx` and `mlx-lm`. Link at the end."
- **Point:** same shape, a `while` loop that appends tokens. The only difference is how many tokens each pass of the big model adds.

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
  - In code: a 15-line loop and a 10-line `verify`. Greedy is the same code with one-hot odds.
- **Transition:** "So why was the race 2.5× faster on code, and not 4×, or 1.5×?"
