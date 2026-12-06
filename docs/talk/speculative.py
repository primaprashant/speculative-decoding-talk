"""Speculative decoding in ~100 lines of Python, on Apple Silicon with MLX.

A small *draft* model guesses the next k tokens one at a time (cheap).
A large *target* model then scores all k guesses in a single forward pass
(about as expensive as producing one token), and we keep the longest run of
guesses it agrees with. The rejection-sampling rule in `verify` guarantees
that the output follows exactly the target model's distribution.
"""

import mlx.core as mx
from mlx_lm.models.cache import make_prompt_cache, trim_prompt_cache


def to_probs(logits: mx.array, temperature: float) -> mx.array:
    """Turn logits into next-token probabilities. Temperature 0 means greedy."""
    if temperature == 0:
        best = mx.argmax(logits, axis=-1, keepdims=True)
        return (mx.arange(logits.shape[-1]) == best).astype(mx.float32)  # one-hot
    return mx.softmax(logits.astype(mx.float32) / temperature, axis=-1)


def finish(tokens: list[int], max_tokens: int, eos: int | None) -> list[int]:
    """Cut the generated tokens at max_tokens, or just after the end-of-text token."""
    tokens = tokens[:max_tokens]
    return tokens[: tokens.index(eos) + 1] if eos in tokens else tokens


def sample(probs: mx.array) -> int:
    """Draw one token id from a probability distribution."""
    return mx.random.categorical(mx.log(probs)).item()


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


def generate(
    model, prompt: list[int], max_tokens: int, temperature: float = 0.0, eos: int | None = None
) -> list[int]:
    """Plain autoregressive decoding: one full forward pass of the model per token."""
    lm, tokens = LM(model, temperature), list(prompt)
    while len(tokens) - len(prompt) < max_tokens and tokens[-1] != eos:
        tokens.append(sample(lm.probs(tokens)[-1]))
    return finish(tokens[len(prompt) :], max_tokens, eos)


def verify(guesses: list[int], q: mx.array, p: mx.array) -> list[int]:
    """Decide which guesses to keep, and add one token chosen by the target model.

    q[i] is the draft's distribution that guess i was sampled from, and p[i] is
    the target's distribution at that same position (p has one extra row: the
    target's prediction for the token *after* the last guess).
    """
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


def speculative_generate(
    target_model,
    draft_model,
    prompt: list[int],
    max_tokens: int,
    k: int = 4,
    temperature: float = 0.0,
    eos: int | None = None,
) -> tuple[list[int], list[int]]:
    """Generate with the target model's quality using the draft model's guesses.

    Returns the generated tokens and, per round, how many guesses were accepted.
    """
    target, draft = LM(target_model, temperature), LM(draft_model, temperature)
    tokens, accepted = list(prompt), []
    while len(tokens) - len(prompt) < max_tokens and eos not in tokens[len(prompt) :]:
        # 1. Draft: the small model guesses k tokens, one at a time.
        guesses, q = [], []
        for _ in range(k):
            q.append(draft.probs(tokens + guesses)[-1])
            guesses.append(sample(q[-1]))

        # 2. Check: the big model scores every guess in ONE forward pass.
        p = target.probs(tokens + guesses)[-(k + 1) :]

        # 3. Keep the guesses it agrees with, plus one token of its own.
        new_tokens = verify(guesses, mx.stack(q), p)
        tokens += new_tokens
        accepted.append(len(new_tokens) - 1)

        # 4. Both models forget the rejected guesses.
        target.rewind(len(tokens) - 1)
        draft.rewind(len(tokens) - 1)
    return finish(tokens[len(prompt) :], max_tokens, eos), accepted
