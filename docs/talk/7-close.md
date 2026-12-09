# Part 7: Close (23:45–25:00)

## 41. It's built into tools you already use (23:45–24:20)

- **Purpose:** connect the 64 lines to real tools.
- **On screen:** a table of tools and how to turn it on.

  | Tool | How to turn it on |
  | --- | --- |
  | llama.cpp | `llama-server -m big.gguf -md small.gguf`, with `--spec-draft-n-max` for k `[VERIFY]` (flags were renamed in late 2026; the old `--draft-max` now errors) |
  | MLX-LM | `mlx_lm.generate --model … --draft-model … --num-draft-tokens 3` |
  | LM Studio | The "Speculative Decoding" setting, then pick a draft model |
  | vLLM, SGLang | `--speculative-config …` (draft model, n-gram, EAGLE, MTP) |
  | Gemma 4 | Google ships an official small draft model for every size, "up to 3× faster" `[VERIFY]` |

  Below the table: "Invented at Google (Leviathan, Kalman, Matias, 2022) and DeepMind (Chen et al., 2023). Google says it speeds up AI Overviews in Search `[VERIFY]`."

## 42. Guess with a small model. Check with the big one. (24:20–25:00, up during Q&A)

- **Purpose:** a recap someone can photograph, plus where to go next. It stays up for all of Q&A.
- **On screen:**
  - The three questions with their answers:
    1. Where does the speed come from? LLMs are limited by memory reads, so checking k guesses costs about one pass.
    2. Is the output identical? With greedy decoding, yes. With sampling, it comes from the identical distribution: accept with `min(1, p/q)` and fill rejections from the leftover.
    3. Why is some text faster? Predictable text, like code and lists, has a higher acceptance rate: more guesses kept per pass.
  - Try it: a small model from the same family, k around 3–4. Check the acceptance rate on your own text, then adjust k.
  - Slides and code: anandprashant.com/talks
  - QR code to LinkedIn `[placeholder: URL]`, large enough to scan from the back of the room.
  - Prashant Anand, Orthonormal Labs, Agentic Coding Weekly, on separate lines.
