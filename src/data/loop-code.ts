// speculative_generate as shown on slides 24 and 25 (signature shortened to two lines).
export const LOOP = `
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

        # 3. Keep guesses up to the first rejection, plus one token from the check.
        new_tokens = verify(guesses, mx.stack(q), p)
        tokens += new_tokens
        accepted.append(len(new_tokens) - 1)

        # 4. Both models forget the rejected guesses.
        target.rewind(len(tokens) - 1)
        draft.rewind(len(tokens) - 1)
    return finish(tokens[len(prompt):], max_tokens, eos), accepted
`;

// Just the loop, for the side-by-side on slide 25.
export const LOOP_BODY = LOOP.trim()
  .split('\n')
  .slice(4, 22)
  .map((line) => line.slice(4))
  .join('\n');

export const PLAIN_LOOP = `
while len(tokens) - len(prompt) < max_tokens and tokens[-1] != eos:
    tokens.append(sample(lm.probs(tokens)[-1]))
`;
