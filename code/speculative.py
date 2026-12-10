import mlx.core as mx
from mlx_lm.models.cache import make_prompt_cache, trim_prompt_cache


def to_probs(logits: mx.array, temperature: float) -> mx.array:
    if temperature == 0:
        best = mx.argmax(logits, axis=-1, keepdims=True)
        return (mx.arange(logits.shape[-1]) == best).astype(mx.float32)
    return mx.softmax(logits.astype(mx.float32) / temperature, axis=-1)


def finish(tokens: list[int], max_tokens: int, eos: int | None) -> list[int]:
    tokens = tokens[:max_tokens]
    return tokens[: tokens.index(eos) + 1] if eos in tokens else tokens


def sample(probs: mx.array) -> int:
    return mx.random.categorical(mx.log(probs)).item()


class LM:
    def __init__(self, model, temperature: float):
        self.model = model
        self.temperature = temperature
        self.cache = make_prompt_cache(model)

    def seen(self) -> int:
        return self.cache[0].offset

    def probs(self, tokens: list[int]) -> mx.array:
        logits = self.model(mx.array(tokens[self.seen() :])[None], cache=self.cache)[0]
        return to_probs(logits, self.temperature)

    def rewind(self, n: int) -> None:
        if self.seen() > n:
            trim_prompt_cache(self.cache, self.seen() - n)


def generate(
    model, prompt: list[int], max_tokens: int, temperature: float = 0.0, eos: int | None = None
) -> list[int]:
    lm, tokens = LM(model, temperature), list(prompt)
    while len(tokens) - len(prompt) < max_tokens and tokens[-1] != eos:
        tokens.append(sample(lm.probs(tokens)[-1]))
    return finish(tokens[len(prompt) :], max_tokens, eos)


def verify(guesses: list[int], q: mx.array, p: mx.array) -> list[int]:
    kept = []
    for i, guess in enumerate(guesses):
        if mx.random.uniform().item() < (p[i, guess] / q[i, guess]).item():
            kept.append(guess)
        else:
            residual = mx.maximum(p[i] - q[i], 0)
            return kept + [sample(residual / residual.sum())]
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
    target, draft = LM(target_model, temperature), LM(draft_model, temperature)
    tokens, accepted = list(prompt), []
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
    return finish(tokens[len(prompt) :], max_tokens, eos), accepted
