"""Speculative decoding, annotated. Same code as speculative.py, plus explanations.

The idea: a small model guesses the next k tokens, one at a time (cheap). The big
model then checks all k guesses in ONE pass, which costs about the same as making
one token, because each pass is limited by reading the weights from memory, not by
the math. We keep the guesses up to the first one the check rejects, plus one token
from the check. Every round adds between 1 and k + 1 tokens for a single big pass.

The accept and reject rule in `verify` makes the output follow the big model's
odds exactly. In greedy mode (temperature 0) the text is the same as plain decoding.

Words used below:
- big model (target): the model whose output we want, e.g. Qwen3-4B.
- small model (draft): the fast guesser, e.g. Qwen3-0.6B.
- pass: one run of a model over its input.
- p, q: the big and the small model's probability for a token.

Papers: Leviathan et al. 2022 (arXiv 2211.17192), Chen et al. 2023 (arXiv 2302.01318).
"""

import mlx.core as mx
from mlx_lm.models.cache import make_prompt_cache, trim_prompt_cache


def to_probs(logits: mx.array, temperature: float) -> mx.array:
    """Turn logits into next-token probabilities, one row per position.

    Temperature 0 means greedy: all probability on the top token (a one-hot row).
    That lets greedy decoding reuse the sampling code unchanged: sampling from a
    one-hot row always picks the top token, and `verify` accepts a guess only if
    both models put all their probability on it.
    """
    if temperature == 0:
        best = mx.argmax(logits, axis=-1, keepdims=True)
        return (mx.arange(logits.shape[-1]) == best).astype(mx.float32)  # one-hot
    # float32 so the softmax of bf16 logits doesn't lose precision.
    return mx.softmax(logits.astype(mx.float32) / temperature, axis=-1)


def finish(tokens: list[int], max_tokens: int, eos: int | None) -> list[int]:
    """Cut the generated tokens at max_tokens, or just after the end-of-text token.

    Speculative rounds add several tokens at once, so they can overshoot both limits.
    """
    tokens = tokens[:max_tokens]
    return tokens[: tokens.index(eos) + 1] if eos in tokens else tokens


def sample(probs: mx.array) -> int:
    """Draw one token id from a probability distribution (categorical takes log-probs)."""
    return mx.random.categorical(mx.log(probs)).item()


class LM:
    """A language model plus its KV cache.

    The cache is the model's memory of tokens it has already read, so each pass
    only feeds in the new tokens instead of the whole text again.
    """

    def __init__(self, model, temperature: float):
        self.model = model
        self.temperature = temperature
        self.cache = make_prompt_cache(model)

    def seen(self) -> int:
        """How many tokens are in the cache (every layer holds the same number)."""
        return self.cache[0].offset

    def probs(self, tokens: list[int]) -> mx.array:
        """Read the tokens not seen yet. Return one next-token distribution per token read.

        Row i predicts the token after new token i. Plain decoding only needs the last
        row. The check reads k + 1 tokens and uses all their rows: one pass, k + 1
        predictions.
        """
        # [None] adds the batch dimension, [0] removes it: shape (new tokens, vocab).
        logits = self.model(mx.array(tokens[self.seen() :])[None], cache=self.cache)[0]
        return to_probs(logits, self.temperature)

    def rewind(self, n: int) -> None:
        """Forget everything after the first n tokens (used to drop rejected guesses)."""
        if self.seen() > n:
            trim_prompt_cache(self.cache, self.seen() - n)


def generate(
    model, prompt: list[int], max_tokens: int, temperature: float = 0.0, eos: int | None = None
) -> list[int]:
    """Plain decoding, for comparison: one full pass of the model per token."""
    lm, tokens = LM(model, temperature), list(prompt)
    while len(tokens) - len(prompt) < max_tokens and tokens[-1] != eos:
        # The last row is the prediction for the next token.
        tokens.append(sample(lm.probs(tokens)[-1]))
    return finish(tokens[len(prompt) :], max_tokens, eos)


def verify(guesses: list[int], q: mx.array, p: mx.array) -> list[int]:
    """Keep guesses up to the first rejection, then add one token from the check.

    q[i] is the small model's distribution that guess i was sampled from. p[i] is the
    big model's distribution at the same position. p has one extra row: the big
    model's prediction for the token after the last guess.

    Why the output follows p exactly: a guess x is drawn with probability q(x) and
    kept with probability min(1, p(x)/q(x)), so x is kept with probability
    min(q(x), p(x)). The missing part, max(p(x) - q(x), 0), is exactly what the
    rejection branch samples from. Kept plus missing adds up to p(x).
    """
    kept = []
    for i, guess in enumerate(guesses):
        # Accept with probability min(1, p/q): always if the big model likes the
        # guess at least as much as the small one did, otherwise only sometimes.
        # (A ratio above 1 always beats a uniform number in [0, 1).)
        if mx.random.uniform().item() < (p[i, guess] / q[i, guess]).item():
            kept.append(guess)
        else:
            # Rejected: sample from what the small model under-predicted,
            # max(p - q, 0), rescaled to sum to 1. Sampling from p here instead
            # would over-count tokens the small model already guesses often.
            residual = mx.maximum(p[i] - q[i], 0)
            # Returning here is "stop at the first rejection": the guesses after
            # this one were made from a token we just threw away.
            return kept + [sample(residual / residual.sum())]
    # Every guess accepted: the extra row of p gives one more token for free.
    return kept + [sample(p[-1])]


def speculative_generate(
    target_model,
    draft_model,
    prompt: list[int],
    max_tokens: int,
    k: int = 4,
    temperature: float = 0.0,
    eos: int | None = None,
) -> tuple[list[int], list[int]]:
    """Generate text that follows the big model's odds, using the small model's guesses.

    Returns the generated tokens and, for each round, how many guesses were accepted.
    """
    target, draft = LM(target_model, temperature), LM(draft_model, temperature)
    tokens, accepted = list(prompt), []
    while len(tokens) - len(prompt) < max_tokens and eos not in tokens[len(prompt) :]:
        # 1. Guess: the small model guesses k tokens, one at a time. We keep each
        #    guess's distribution q, because verify needs it.
        guesses, q = [], []
        for _ in range(k):
            q.append(draft.probs(tokens + guesses)[-1])
            guesses.append(sample(q[-1]))
        # 2. Check: the big model reads all k guesses in ONE pass. The last k + 1
        #    rows are its predictions at each guess, plus one after the last guess.
        p = target.probs(tokens + guesses)[-(k + 1) :]
        # 3. Keep guesses up to the first rejection, plus one token from the check.
        new_tokens = verify(guesses, mx.stack(q), p)
        tokens += new_tokens
        accepted.append(len(new_tokens) - 1)
        # 4. Rewind: both models may have read guesses that were rejected, so both
        #    forget everything after the last kept token. The token from the check
        #    (- 1) hasn't been read by either model yet; it goes in next round.
        target.rewind(len(tokens) - 1)
        draft.rewind(len(tokens) - 1)
    return finish(tokens[len(prompt) :], max_tokens, eos), accepted
