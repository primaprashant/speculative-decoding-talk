# Part 5: The code (17:00–21:00)

Goal: the whole idea fits on a few slides of real code, then runs live. The code follows the same order as the pictures: guess, check, keep, rewind.

`[REWRITE]` This part moved from 12:30–17:00 to 17:00–21:00 and needs 30 seconds cut. Slide numbers are updated. Times, the checkpoint and the `verify` reading are still from the old order.

Code comes from [speculative.py](speculative.py). Keep slide code in sync with that file.

## 29. The whole thing is 64 lines of code (12:30–13:00)

- **On screen:** all of `speculative.py`, zoomed out, with each section named in the margin:
  - `to_probs`, `finish`, `sample`: helpers
  - `LM`: a model with a memory you can rewind
  - `generate`: the plain loop from slide 8
  - `verify`: keep or reject
  - `speculative_generate`: guess, check, keep, rewind
  - Below: "120 lines, 64 of them code. Two libraries: `mlx` and `mlx-lm`."
- **Visual:** `[VISUAL: code-overview]` The whole file at small size. Each section is brought forward in turn by fading the rest.
- **Point:** about half the file is comments and docstrings. Two functions do the real work.

## 30. A model with a memory you can rewind (13:00–13:50)

- **Purpose:** introduce the KV cache, because the loop needs `rewind`.
- **Code:** highlight in order: `self.cache`, then `tokens[self.seen():]`, then `rewind`.

```python
class LM:
    """A language model plus its KV cache (its memory of tokens already read)."""

    def __init__(self, model, temperature: float):
        self.model = model
        self.temperature = temperature
        self.cache = make_prompt_cache(model)

    def seen(self) -> int:
        """How many tokens are in the cache."""
        return self.cache[0].offset

    def probs(self, tokens: list[int]) -> mx.array:
        """Read the tokens not seen yet; return one next-token distribution per token read."""
        logits = self.model(mx.array(tokens[self.seen() :])[None], cache=self.cache)[0]
        return to_probs(logits, self.temperature)

    def rewind(self, n: int) -> None:
        """Forget everything after the first n tokens (used to drop rejected guesses)."""
        if self.seen() > n:
            trim_prompt_cache(self.cache, self.seen() - n)
```

- **Visual:** `[VISUAL: kv-cache-tape]` A row of tokens with a "read up to here" marker. `probs` reads only the tokens right of the marker. `rewind` moves the marker back, and the tokens after it fade out.
- **Point:** `rewind` is the one thing speculative decoding needs that plain decoding doesn't. When guesses are thrown away, both models must forget them.

## 31. In greedy mode, the top token gets probability 1 (13:50–14:05)

- **Purpose:** a quick slide, about 15 seconds, so no line of the file is hidden. Highlight the `# one-hot` line.

```python
def to_probs(logits: mx.array, temperature: float) -> mx.array:
    """Turn logits into next-token probabilities. Temperature 0 means greedy."""
    if temperature == 0:
        best = mx.argmax(logits, axis=-1, keepdims=True)
        return (mx.arange(logits.shape[-1]) == best).astype(mx.float32)  # one-hot
    return mx.softmax(logits.astype(mx.float32) / temperature, axis=-1)


def sample(probs: mx.array) -> int:
    """Draw one token id from a probability distribution."""
    return mx.random.categorical(mx.log(probs)).item()
```


## 32. The loop: guess, check, keep, rewind (14:05–15:05)

- **Code:** the body of `speculative_generate`. The signature is shortened to two lines here. Use the file's version if it fits.

```python
def speculative_generate(target_model, draft_model, prompt, max_tokens, k=4,
                         temperature=0.0, eos=None):
    target, draft = LM(target_model, temperature), LM(draft_model, temperature)
    tokens, accepted = list(prompt), []
    while len(tokens) - len(prompt) < max_tokens and eos not in tokens[len(prompt):]:
        # 1. Draft: the small model guesses k tokens, one at a time.
        guesses, q = [], []
        for _ in range(k):
            q.append(draft.probs(tokens + guesses)[-1])
            guesses.append(sample(q[-1]))

        # 2. Check: the big model scores every guess in ONE forward pass.
        p = target.probs(tokens + guesses)[-(k + 1):]

        # 3. Keep the guesses it agrees with, plus one token of its own.
        new_tokens = verify(guesses, mx.stack(q), p)
        tokens += new_tokens
        accepted.append(len(new_tokens) - 1)

        # 4. Both models forget the rejected guesses.
        target.rewind(len(tokens) - 1)
        draft.rewind(len(tokens) - 1)
    return finish(tokens[len(prompt):], max_tokens, eos), accepted
```

- **Visual:** `[VISUAL: loop-code-sync]` One step per comment. As each step's lines come into focus, a small version of the matching diagram plays beside the code: the small model looping (15), one big pass (16), keep or reject (17), the cache rewinding (30).
- **Point:** step 1 keeps the small model's probabilities `q` for later. In step 2, `[-(k + 1):]` is the k + 1 predictions from slide 16. Next to the plain loop from slide 8 it has the same shape: a `while` loop that appends tokens, several at a time.

## 33. Same loop, more tokens per pass (15:05–15:20, optional)

- **On screen:** the plain `generate` loop and the `speculative_generate` loop side by side, small. Labels: "one pass, one token" and "one pass, up to k + 1 tokens".
- **Note:** cut if time is short.

## 34. verify keeps or rejects each guess (15:20–16:00)

```python
def verify(guesses: list[int], q: mx.array, p: mx.array) -> list[int]:
    kept = []
    for i, guess in enumerate(guesses):
        # Accept with probability min(1, p/q)
        if mx.random.uniform().item() < (p[i, guess] / q[i, guess]).item():
            kept.append(guess)
        else:
            # Rejected: resample from the probability mass the draft under-predicted.
            residual = mx.maximum(p[i] - q[i], 0)
            return kept + [sample(residual / residual.sum())]
    return kept + [sample(p[-1])]  # All guesses accepted: a bonus token for free.
```

- **Purpose:** `[REWRITE]` written for the old order, when sampling came after the code. Part 4 now explains this rule first.
- **Visual:** `[VISUAL: verify-greedy-reading]` One-hot bar charts for `p` and `q` beside the code.
  - `p[guess] / q[guess]` is either 1/1 = 1 (same top token, always accept) or 0/1 = 0 (different, always reject).
  - On a mismatch, `max(p − q, 0)` leaves exactly the big model's top token: the fix from slide 17.
  - If everything matched, sampling from the last prediction gives the extra token from slide 18.
- **Note:** this looks more complicated than "does it match?". Part 5 explains why.

## 35. Running it on this laptop (16:00–16:40)

- **Purpose:** proof, live, in a terminal.
- **On screen:** switch to the terminal with a large font (20 pt or more). The command is already typed:

```bash
uv run bench.py --target mlx-community/Qwen3-4B-bf16 --draft mlx-community/Qwen3-0.6B-4bit --k 4
```

  Expected output (README results, greedy, k=4):

```text
prompt      k tokens base tok/s spec tok/s speedup accepted tok/round same?
counting    4    ...       14.3       ...     ...x      ...       ...  True
code        4    ...       14.2       36.0   2.53x      53%      3.12  True
explain     4    ...       14.8       29.8   2.02x      43%      2.74  True
story       4    ...       14.5       ...     ...x      ...       ...  True
```

- `[MEASURE]` Fill in the real k=4 rows. The README reports the best k per prompt (counting is best at k=6: 4.18×), while `--k 4` prints only k=4 rows.
- **Demo plan:**
  - Run it once before the talk to warm up. The models are cached, so no network is needed.
  - Keep a recording of the same run one keypress away in case the live run stalls.
  - `[MEASURE]` The full four-prompt bench runs plain and speculative 200 tokens each. If it takes more than about 40 seconds, run one prompt only, with a `--prompts code` flag or a `demo.py`.
  - Better, if there's time to build it: a `demo.py` that streams the speculative output in the token colors, then prints `same? True` and the speed-up. The live run then looks like the opening race, in a real terminal.
- **Watch for:** the `same?` column. A `False` is the floating-point issue in backup B9. `[MEASURE]` Beforehand, check which prompts reliably print `True` at 200 tokens.

## 36. Checkpoint 4 (16:40–17:00)

- **Questions:**
  - Q1: Each pass reads the whole model, so checking k guesses costs about one pass.
  - Q2, partly: In greedy mode, a guess is kept only if it's the big model's top token. Seen live: same text.
  - Q3: open.
- **So far** (new items last):
  - LLMs write one token per pass, and each pass reads the whole model from memory.
  - Feeding in 8 tokens costs about the same as 1, and gives a prediction at every position.
  - The small model guesses k tokens. The big model checks them all in one pass.
  - Keep guesses up to the first rejection, plus one token from the check: 1 to k + 1 tokens per pass.
  - It fits in about 64 lines of Python: `LM` with rewind, the four-step loop, and `verify`.
  - Live: same text, about 2.5× faster.
- **Transition:** everything so far was greedy, always picking the top token. Chat models don't work that way.
