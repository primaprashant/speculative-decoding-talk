"""Benchmark speculative decoding against plain decoding on a few kinds of text.

uv run bench.py --target mlx-community/Qwen3-4B-bf16 --draft mlx-community/Qwen3-0.6B-4bit
"""

import argparse
import time

import mlx.core as mx
from mlx_lm import load

from speculative import generate, speculative_generate

PROMPTS = {
    "counting": "Count from 1 to 60, separated by commas. Output only the numbers.",
    "code": "Write a Python function `is_palindrome(s)` with a docstring and three doctests.",
    "explain": "Explain how a hash table works to a new programmer, in two paragraphs.",
    "story": "Write a short, surreal story about a lighthouse keeper who collects sounds.",
}


def timed(fn, *args, **kwargs):
    start = time.perf_counter()
    result = fn(*args, **kwargs)
    return result, time.perf_counter() - start


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--target", default="mlx-community/Qwen3-4B-bf16")
    parser.add_argument("--draft", default="mlx-community/Qwen3-0.6B-4bit")
    parser.add_argument("--k", type=int, nargs="+", default=[4], help="guesses per round")
    parser.add_argument("--max-tokens", type=int, default=200)
    parser.add_argument("--temperature", type=float, default=0.0)
    parser.add_argument("--show", action="store_true", help="print the generated text")
    args = parser.parse_args()

    target, tokenizer = load(args.target)
    draft, _ = load(args.draft)
    eos = tokenizer.eos_token_id
    run = {"max_tokens": args.max_tokens, "temperature": args.temperature, "eos": eos}

    # Warm up the GPU kernels so the first measurement isn't penalised.
    speculative_generate(target, draft, [eos], max_tokens=8, k=max(args.k), temperature=0.0)

    print(f"target={args.target}  draft={args.draft}  temperature={args.temperature}\n")
    print(
        f"{'prompt':<10} {'k':>2} {'tokens':>6} {'base tok/s':>10} {'spec tok/s':>10} "
        f"{'speedup':>7} {'accepted':>8} {'tok/round':>9} {'same?':>5}"
    )
    for name, text in PROMPTS.items():
        messages = [{"role": "user", "content": text}]
        prompt = tokenizer.apply_chat_template(
            messages, add_generation_prompt=True, enable_thinking=False
        )
        mx.random.seed(0)
        base, base_time = timed(generate, target, prompt, **run)
        for k in args.k:
            mx.random.seed(0)
            (spec, accepted), spec_time = timed(
                speculative_generate, target, draft, prompt, k=k, **run
            )
            acceptance = sum(accepted) / (k * len(accepted))
            # Only greedy decoding is deterministic enough to compare outputs.
            same = str(spec == base) if args.temperature == 0 else "-"
            print(
                f"{name:<10} {k:>2} {len(spec):>6} {len(base) / base_time:>10.1f} "
                f"{len(spec) / spec_time:>10.1f} {base_time / spec_time * len(spec) / len(base):>6.2f}x "
                f"{acceptance:>8.0%} {len(spec) / len(accepted):>9.2f} {same:>5}"
            )
        if args.show:
            print(f"\n{tokenizer.decode(spec)}\n")


if __name__ == "__main__":
    main()
