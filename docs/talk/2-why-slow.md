# Part 2: Why LLMs are slow (2:30–7:30)

Goal: answer half of Q1. Two facts: LLMs write one token at a time, and each step is limited by reading memory, not by math. So checking several tokens at once is almost free.

## 7. Models read and write tokens (2:30–2:50)

- **On screen:** "Every morning I brew a cup of coffee with a V60", split into tokens.
- **Visual:** `[VISUAL: tokenize-sentence]` The sentence splits at token boundaries, and each token gets its id underneath in small muted mono. Show boundaries with spacing or thin rules, not boxes.
  - `[MEASURE]` Use the real Qwen3 tokenization. "V60" probably splits into pieces like `" V"` and `"60"`. Show that.

## 8. LLMs write one token per pass (2:50–3:50)

- **Purpose:** the core reason for slowness, as Python the audience can read.
- **On screen:** the animation on the left, the plain loop from `speculative.py` on the right. Highlight the `while` and `tokens.append(...)` lines.

```python
def generate(model, prompt, max_tokens, temperature=0.0, eos=None):
    """Plain autoregressive decoding: one full forward pass of the model per token."""
    lm, tokens = LM(model, temperature), list(prompt)
    while len(tokens) - len(prompt) < max_tokens and tokens[-1] != eos:
        tokens.append(sample(lm.probs(tokens)[-1]))
    return finish(tokens[len(prompt):], max_tokens, eos)
```

- **Visual:** `[VISUAL: autoregressive-loop]` A box for the model. The text so far goes in, a small bar chart of next-token probabilities comes out, the top token joins the text, and it repeats. A pass counter counts up. Slow and repetitive on purpose.
- **Point:** token 50 depends on token 49, so 200 tokens means 200 full passes.

## 9. Every token reads all 8 GB of weights (3:50–4:50)

- **Purpose:** the memory bandwidth intuition, with simple arithmetic.
- **On screen:**
  - Qwen3-4B in bf16: about 8 GB of weights
  - Each token reads all 8 GB from memory
  - M5 memory bandwidth: about 153 GB/s `[VERIFY]`
  - 153 ÷ 8 ≈ 19 tokens/s at most
  - Measured: 14 tokens/s
- **Visual:** `[VISUAL: memory-to-chip]` A large block labelled "Memory: 8 GB of weights", a small block labelled "Compute", and a narrow connection between them. For each token the weights stream through. Compute finishes quickly, then waits (muted) for the next stream. The connection is the bottleneck.

## 10. Checking 8 tokens costs about the same as 1 (4:50–6:00)

- **Purpose:** the fact the whole trick stands on.
- **On screen:** time for one pass of Qwen3-4B (bf16) by number of tokens fed in at once, measured on the M5 with a 300-token context.

  | Tokens in one pass | 1 | 2 | 4 | 8 | 16 |
  | --- | --- | --- | --- | --- | --- |
  | Time (ms) | 69.3 | 68.5 | 68.3 | 70.3 | 83.7 |

- **Visual:** `[VISUAL: flat-latency-chart]`
  - The measured line stays almost flat up to 8 tokens, then rises a little at 16.
  - A dashed reference line, "if each token cost a full pass" (69 ms × n), rises steeply.
  - Optional second step: the slide 9 diagram again, with 8 tokens going through on one trip of the weights.
- **Point:** the weights are read once either way, so the extra tokens are nearly free. But we can't write 8 tokens at once, because each depends on the one before. Unless something else writes them first.
- **Note:** 4-bit models don't stay flat on MLX (Qwen3-8B-4bit: 37.7 → 98.4 ms from 1 to 8 tokens). That's why the demo uses a bf16 big model. Details in backup B5.

## 11. One pass predicts the next token at every position (6:00–7:00)

- **Purpose:** the second enabler. Feed in N tokens and you get N predictions back, not one.
- **On screen:** "Every morning I brew a cup of" fed in at once, with the model's prediction for the next token shown above each token.
- **Visual:** `[VISUAL: predictions-at-every-position]` The tokens go into the model together, in one pass. A small bar chart appears above each token, with its top choice labelled: above "brew" → "a", above "a" → "cup", above "of" → "coffee". Caption: "One pass gives a prediction at every position."
- **Code:** one line from `LM.probs`:

```python
logits = self.model(mx.array(tokens[self.seen():])[None], cache=self.cache)[0]
# shape: (tokens fed in, vocabulary size), one next-token prediction per position
```

- **Point:** together with slide 10, checking a whole sentence costs one pass.

## 12. Checkpoint 1 (7:00–7:30)

- **Questions:**
  - Q1, partly: Each pass reads the whole model, so checking 8 tokens costs about the same as writing 1.
  - Q2 and Q3: open.
- **So far:**
  - LLMs write one token per pass, and each pass reads the whole model from memory.
  - Feeding in 8 tokens costs about the same as 1, and gives a prediction at every position.
