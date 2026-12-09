# Backup slides (Q&A only, after slide 42)

Figures named here live in `~/tries/2026-10-27-pycon-speculative-decoding-talk/`.

| # | Heading | Content |
| --- | --- | --- |
| B1 | How many tokens per pass? | Expected tokens per big pass = `(1 − α^(k+1)) / (1 − α)`, where α is the acceptance rate. The ceiling is `1 / (1 − α)`. Checked on real models with sampling (gpt2 → gpt2-large): measured 2.90, formula 2.83. Chart: `figures/03_expected_tokens_vs_gamma.png`. |
| B2 | When is it worth it? | Speed-up = tokens per pass ÷ (k·c + 1), where c is the small model's cost per pass relative to the big model's. Some k helps if and only if α > c. For our pair, c ≈ 4.7 / 69 ≈ 0.07. Heat map: `figures/03_speedup_vs_gamma_c.png`. |
| B3 | Why it's exact, in two lines of algebra | `P(output = x) = min(p(x), q(x)) + (1 − α)·r(x) = p(x)`, where r is the normalized leftover and α = Σ min(p, q). Leviathan et al., appendix A.1. Figure: `figures/01_accept_reject_geometry.png`. |
| B4 | The wrong versions | Total variation distance from `p`: resample from `p` on rejection, 0.124. Accept with probability `p(x)`, 0.378. Always accept, 0.25 (the same as sampling the small model). Figure: `figures/01_exactness_montecarlo.png`. |
| B5 | The cheap check depends on hardware | Time per pass from 1 to 16 tokens: Qwen3-0.6B bf16 13.0 → 16.4 ms, Qwen3-4B bf16 69.3 → 83.7 ms, Qwen3-0.6B 4-bit 4.7 → 12.0 ms, Qwen3-8B 4-bit 37.7 → 120.4 ms. 4-bit kernels on MLX don't stay flat, so use a bf16 big model or a small k. |
| B6 | Does it help in production, at large batch sizes? | At batch size 1, compute is idle, so it's a big win. At large batch sizes compute is already busy and the gain shrinks. vLLM has reported slowdowns under high load. It trades extra compute for lower latency and doesn't save compute. |
| B7 | Other ways to guess | Without a separate small model: Medusa heads, EAGLE 1–3, MTP heads (Gemma 4 draft models, DeepSeek), n-gram or prompt lookup (good for code edits, since it copies from the prompt). Tree-based checking: SpecInfer. One line each. |
| B8 | What `rewind` hides | Rolling back the KV cache after a rejection. Sliding-window caches can't always be trimmed. Sanity check: with the big model as its own small model, acceptance should be exactly 1.0, which catches off-by-one bugs. |
| B9 | Is greedy output always identical? | Exact in math, nearly exact in floating point. A real near-tie: `' allows'` at 19.125 vs `' index'` at 19.0, one bf16 rounding step apart. Checking 5 tokens at once uses different GPU kernels than 1, so rounding can differ and a near-tie can flip. The result is still a valid output of the big model. Plain decoding has the same issue. Source: talk repo `README.md`, "Two findings worth a slide each", #1. |
| B10 | Run it yourself | `uv run bench.py --target mlx-community/Qwen3-4B-bf16 --draft mlx-community/Qwen3-0.6B-4bit --k 4` in the talk repo. Greedy, k=4, 200 tokens on the M5: code 14.2 → 36.0 tok/s (2.53×), explanation 14.8 → 29.8 tok/s (2.02×), `same? True`. `[MEASURE]` the counting and story rows at k=4. Not run live in the talk. |
