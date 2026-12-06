// verify as shown on slides 26 and 34.
export const VERIFY = `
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
`;
