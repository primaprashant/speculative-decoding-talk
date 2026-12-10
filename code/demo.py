"""The race from the talk: one prompt, plain vs speculative decoding, greedy.

uv run demo.py --k 5 --max-tokens 200
"""

import argparse
import time

from mlx_lm import load

from speculative import generate, speculative_generate

PROMPT = "Write a Python function `is_palindrome(s)` with a docstring and three doctests."


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--target", default="mlx-community/Qwen3-4B-bf16")
    parser.add_argument("--draft", default="mlx-community/Qwen3-0.6B-4bit")
    parser.add_argument("--k", type=int, default=5, help="guesses per round")
    parser.add_argument("--max-tokens", type=int, default=200)
    parser.add_argument("--prompt", default=PROMPT)
    args = parser.parse_args()

    target, tokenizer = load(args.target)
    draft, _ = load(args.draft)
    eos = tokenizer.eos_token_id
    prompt = tokenizer.apply_chat_template(
        [{"role": "user", "content": args.prompt}],
        add_generation_prompt=True,
        enable_thinking=False,
    )
    # Warm up the GPU kernels so the first measurement isn't penalised.
    speculative_generate(target, draft, prompt, max_tokens=8, k=args.k)

    start = time.perf_counter()
    plain = generate(target, prompt, args.max_tokens, eos=eos)
    plain_time = time.perf_counter() - start

    start = time.perf_counter()
    spec, accepted = speculative_generate(target, draft, prompt, args.max_tokens, k=args.k, eos=eos)
    spec_time = time.perf_counter() - start

    print(tokenizer.decode(spec), "\n")
    print(f"plain        {len(plain) / plain_time:6.1f} tok/s")
    print(f"speculative  {len(spec) / spec_time:6.1f} tok/s")
    print(f"speed-up     {plain_time / len(plain) / (spec_time / len(spec)):6.2f}x")
    print(f"accepted     {sum(accepted) / (args.k * len(accepted)):6.0%} of guesses")
    print(f"tokens/pass  {len(spec) / len(accepted):6.2f}")
    print(f"same?        {spec == plain}")


if __name__ == "__main__":
    main()
