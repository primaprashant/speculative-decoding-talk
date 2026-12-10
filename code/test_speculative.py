"""Checks that speculative.py produces exactly the target model's output.

Uses tiny randomly initialised transformers, so no model download is needed.
"""

import ast
import itertools
import math
from collections import Counter
from pathlib import Path

import mlx.core as mx
import pytest
from mlx_lm.models import llama

from speculative import finish, generate, speculative_generate, to_probs, verify

VOCAB = 4
PROMPT = [0, 1, 2]


def tiny_model(seed: int, layers: int) -> llama.Model:
    mx.random.seed(seed)
    args = llama.ModelArgs(
        model_type="llama",
        hidden_size=32,
        num_hidden_layers=layers,
        intermediate_size=64,
        num_attention_heads=4,
        rms_norm_eps=1e-5,
        vocab_size=VOCAB,
        tie_word_embeddings=False,
    )
    model = llama.Model(args)
    # Random init gives near-uniform predictions; sharpen them so that the draft
    # and target disagree in interesting ways (~65% of guesses get accepted).
    model.lm_head.weight *= 3
    mx.eval(model.parameters())
    return model


@pytest.fixture(scope="module")
def target():
    return tiny_model(seed=1, layers=2)


@pytest.fixture(scope="module")
def draft():
    return tiny_model(seed=2, layers=1)


def sequence_probabilities(model, length: int) -> dict[tuple[int, ...], float]:
    """The exact probability of every possible continuation, computed without caching."""
    probs = {}
    for seq in itertools.product(range(VOCAB), repeat=length):
        logits = model(mx.array(PROMPT + list(seq))[None])[0, len(PROMPT) - 1 : -1]
        step = to_probs(logits, temperature=1.0)
        probs[seq] = math.prod(step[i, tok].item() for i, tok in enumerate(seq))
    return probs


def code_only(path: str) -> str:
    """The file's syntax tree with docstrings removed (comments never make it into the tree)."""
    tree = ast.parse((Path(__file__).parent / path).read_text())
    for node in ast.walk(tree):
        if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef)) and ast.get_docstring(
            node
        ):
            node.body = node.body[1:]
    return ast.dump(tree)


def test_annotated_file_has_the_same_code():
    assert code_only("speculative_annotated.py") == code_only("speculative.py")


def test_finish_cuts_at_max_tokens_and_eos():
    assert finish([5, 6, 7, 8], max_tokens=3, eos=None) == [5, 6, 7]
    assert finish([5, 9, 7, 8], max_tokens=3, eos=9) == [5, 9]


def test_verify_greedy_keeps_matching_prefix_then_corrects():
    one_hot = lambda ids: to_probs(mx.eye(VOCAB)[mx.array(ids)], temperature=0)
    q = one_hot([1, 2, 3])  # draft guessed 1, 2, 3
    assert verify([1, 2, 3], q, one_hot([1, 2, 0, 3])) == [1, 2, 0]  # target says 0, not 3
    assert verify([1, 2, 3], q, one_hot([1, 2, 3, 3])) == [1, 2, 3, 3]  # all + bonus token


def test_verify_first_token_follows_target_distribution():
    mx.random.seed(0)
    p = mx.array([[0.1, 0.2, 0.3, 0.4], [0.25, 0.25, 0.25, 0.25]])
    q = mx.array([[0.4, 0.3, 0.2, 0.1]])
    n = 20_000
    counts = Counter(
        verify([mx.random.categorical(mx.log(q[0])).item()], q, p)[0] for _ in range(n)
    )
    for token in range(VOCAB):
        expected = p[0, token].item()
        assert abs(counts[token] / n - expected) < 4 * math.sqrt(expected * (1 - expected) / n)


@pytest.mark.parametrize("k", [1, 2, 3])
def test_greedy_matches_target_exactly(target, draft, k):
    expected = generate(target, PROMPT, max_tokens=20)
    actual, accepted = speculative_generate(target, draft, PROMPT, max_tokens=20, k=k)
    assert actual == expected
    assert all(0 <= a <= k for a in accepted)


def test_sampling_matches_target_distribution(target, draft):
    length, n = 3, 3_000
    exact = sequence_probabilities(target, length)
    mx.random.seed(0)
    counts = Counter(
        tuple(speculative_generate(target, draft, PROMPT, length, k=2, temperature=1.0)[0])
        for _ in range(n)
    )
    assert len(counts) > VOCAB  # sanity check: the outputs are actually random
    for seq, expected in exact.items():
        sigma = math.sqrt(expected * (1 - expected) / n)
        assert abs(counts[seq] / n - expected) < 4 * sigma + 1e-3, seq
