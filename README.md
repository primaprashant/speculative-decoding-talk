# Speculative Decoding in 100 Lines of Python

Slides and code for my talk at PyCon Mini Tokyo 2026.

A small model guesses the next few tokens and a big model checks all of them in one pass. You get the same output as the big model with fewer passes of it. [code/](code/README.md) has the whole algorithm in 81 lines of Python on MLX, an annotated copy, tests, and the benchmarks behind the numbers in the talk. It needs an Apple Silicon Mac and [uv](https://docs.astral.sh/uv/).

Run the code:

```sh
cd code
make install
make test
make demo   # downloads about 8.5 GB of models the first time
```

Run the slides:

```sh
npm install
npm run dev   # http://localhost:4321
```
