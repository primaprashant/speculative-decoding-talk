# Speculative decoding in 100 lines of Python

Code for the PyCon Mini Tokyo 2026 talk "Speculative Decoding in 100 Lines of Python". Runs on Apple Silicon with [MLX](https://github.com/ml-explore/mlx).

A small model guesses the next few tokens. A big model checks all the guesses in one pass. The output follows the big model's odds exactly.

## Files

| File | What it is |
| --- | --- |
| [speculative.py](speculative.py) | The whole algorithm, 81 lines, no comments |
| [speculative_annotated.py](speculative_annotated.py) | The same code with comments that explain it. Start here |
| [test_speculative.py](test_speculative.py) | Correctness tests on tiny random models |
| [demo.py](demo.py) | The race from the talk: plain vs speculative on one prompt |
| [bench.py](bench.py) | Plain vs speculative on four kinds of text |

## Run it

Needs a Mac with Apple Silicon and [uv](https://docs.astral.sh/uv/). uv installs Python and the dependencies.

```sh
make install   # uv sync
make test      # ~30 s, no download
make demo      # downloads the two models (~8.5 GB) the first time
make bench
```

The models are `mlx-community/Qwen3-4B-bf16` (big) and `mlx-community/Qwen3-0.6B-4bit` (small). Pick others with `uv run demo.py --target ... --draft ...`. Both must use the same tokenizer.

## How the code maps to the talk

In `speculative_generate`, each round has four steps:

1. **Guess:** the small model guesses `k` tokens, one at a time.
2. **Check:** the big model scores all `k` guesses in one pass.
3. **Keep:** `verify` keeps each guess with probability `min(1, p/q)`. At the first rejection it samples a new token from `max(p - q, 0)`. If every guess is kept, it adds one extra token.
4. **Rewind:** both models forget the rejected guesses (`LM.rewind`).

Greedy decoding (temperature 0) is the same code with one-hot probabilities.

## How we know it's correct

- `test_greedy_matches_target_exactly`: greedy speculative output equals plain greedy output, token for token.
- `test_sampling_matches_target_distribution`: works out the exact probability of every 3-token output of a tiny big model, then checks 3,000 speculative samples against it.
- `test_annotated_file_has_the_same_code`: the annotated file is the same code as `speculative.py`, comments and docstrings aside.

With the real bf16 models, greedy output can differ after a few dozen tokens. Checking 5 tokens at once uses different GPU kernels than reading 1, so rounding differs and near-ties between the top two tokens can flip.
