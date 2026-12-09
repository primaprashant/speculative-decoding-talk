# Part 2: Why we need speculative decoding (2:30–7:30)

Goal: answer half of Q1. Show how plain decoding works and where its time goes. Every token moves all the weights from memory to compute and gets one token back. End on the question part 3 answers: can one trip through the weights give one user several tokens?

Running sentence: "I can't start my day without a cup of". Qwen3 splits it into 10 tokens. For the next token, pretend the vocabulary is just coffee, tea and milk.

## 7. One pass gives a prediction for every token (2:30–3:30)

- **Purpose:** the input and output shapes of one pass. The audience should remember them, because part 3 checks guesses with exactly this.
- **On screen:**
  - The sentence split into its 10 tokens, with ids underneath in small muted mono.
  - In: `(1, 10)`, a batch of 1 sentence with 10 tokens.
  - Out: `(1, 10, 151936)`, one row of scores per token, one score for every token in the vocabulary.

```python
logits = model(mx.array(tokens)[None])   # in: (1, 10)   out: (1, 10, 151936)
```

- **Visual:** `[VISUAL: shape-in-out]` The 10 tokens go into a model box together. Out comes a row above each token, drawn as a long thin strip (the whole vocabulary). Row i is the model's prediction for the token after token i. The last row opens into three bars, labelled "toy vocabulary": coffee 0.6, tea 0.3, milk 0.1. Everything appears at once.
- **Note:** say "Remember this shape: 10 tokens in, 10 predictions out." The rows for earlier tokens predict words we already have, so plain decoding ignores them. They come back in part 3. The toy vocabulary keeps the bars readable. The real Qwen3-4B says coffee 0.86, tea 0.09, milk 0.0001.

## 8. Decoding keeps only the last row (3:30–4:20)

- **Purpose:** plain decoding as Python the audience can read.
- **On screen:** the animation on the left, the plain loop from `speculative.py` on the right. Highlight `[-1]` and `tokens.append(...)`.

```python
def generate(model, prompt, max_tokens, temperature=0.0, eos=None):
    """Plain autoregressive decoding: one full forward pass of the model per token."""
    lm, tokens = LM(model, temperature), list(prompt)
    while len(tokens) - len(prompt) < max_tokens and tokens[-1] != eos:
        tokens.append(sample(lm.probs(tokens)[-1]))
    return finish(tokens[len(prompt):], max_tokens, eos)
```

- **Visual:** `[VISUAL: autoregressive-loop]` Three passes stacked top to bottom, one row each, all staying on screen. Each row shows the text so far, the model box, the last row's bars, and the token it adds. The text grows by one token per row: pass 1 adds "coffee", pass 2 adds ".", pass 3 adds "I" (Qwen3-4B's greedy picks, measured). One row per click. Beside the rows: "200 tokens = 200 passes".
- **Point:** one pass, one new token. 200 tokens means 200 passes through the whole model. Token 50 needs token 49, so the passes can't run side by side.
- **Note:** taking the top choice is greedy decoding. Say out loud that sampling instead picks coffee 60% of the time, tea 30% and milk 10%. Also say that real code caches its work for earlier tokens, so each pass only feeds in the new one. That saves math, but every pass still reads all the weights. Don't go further into the cache.

## 9. Every token moves all 8 GB of weights to compute (4:20–5:10)

- **Purpose:** show why the slide 2 limit exists.
- **On screen:**
  - Each weight does 1 multiply and 1 add per token, then it's done.
  - 8 GB moved for about 8 billion operations.
  - The speed scale from slide 2 in a corner, as a reminder: limit 19, measured 14.2.
- **Visual:** `[VISUAL: memory-to-chip]` A static diagram, all on screen at once. A large block labelled "VRAM: 8 GB of weights", with "unified memory on a Mac" underneath in small muted text. A small block labelled "Compute cores". A narrow link between them, labelled "8 GB per token at 153 GB/s". Below, one bar for the time of one token: a long part "moving weights" and a thin sliver "math". `[VERIFY]` the M5 GPU's peak bf16 FLOP/s to draw the sliver to scale. Otherwise label the bar "not to scale".
- **Point:** the math is easy. Moving the weights is the work, and all that moving gives back one token.

## 10. Checking 8 tokens costs about the same as 1 (5:10–6:00)

- **Purpose:** the fact the whole trick stands on.
- **On screen:** time for one pass of Qwen3-4B (bf16) by number of tokens fed in at once, measured on the M5 with a 300-token context.

  | Tokens in one pass | 1 | 2 | 4 | 8 | 16 |
  | --- | --- | --- | --- | --- | --- |
  | Time (ms) | 69.3 | 68.5 | 68.3 | 70.3 | 83.7 |

- **Visual:** `[VISUAL: flat-latency-chart]`
  - The measured line stays almost flat up to 8 tokens, then rises a little at 16.
  - A dashed reference line, "if each token cost a full pass" (69 ms × n), rises steeply.
  - Optional second step: the slide 9 diagram again, with 8 tokens going through on one trip of the weights.
- **Point:** the weights are read once either way, so the extra tokens are nearly free. With slide 7, that's 8 tokens in and 8 predictions out for the price of one. But when writing, we only ever have one new token to feed in.
- **Note:** 4-bit models don't stay flat on MLX (Qwen3-8B-4bit: 37.7 → 98.4 ms from 1 to 8 tokens). That's why the demo uses a bf16 big model. Details in backup B5.

## 11. Batching helps servers, not one user (6:00–7:00)

- **Purpose:** answer "why not just batch?" before someone asks, and end on the question part 3 answers.
- **On screen:**
  - A server: many users, one token each, one trip through the weights.
  - One user on a laptop: one token per trip.
  - Last line, larger: "What if one trip through the weights gave one user several tokens?"
- **Visual:** `[VISUAL: batch-vs-one]` The slide 9 diagram twice. Top: one trip of the weights serves a stack of tokens from different users. Bottom: one trip serves a single token.
- **Point:** batching fills the idle compute from slide 10 with other users' tokens. That's why servers batch. One user can't, because their next token needs the one before it. Batching also uses up the free room: at large batch sizes compute gets busy, and the extra tokens stop being free. That's why speculative decoding helps most at small batch sizes (backup B6).
- **Note:** don't mention the small model yet. Part 3 opens with it.

## 12. Checkpoint 1 (7:00–7:30)

- **Questions:**
  - Q1, partly: Each pass reads the whole model, so checking 8 tokens costs about the same as writing 1.
  - Q2 and Q3: open.
- **So far:**
  - LLMs write one token per pass, and each pass reads the whole model from memory.
  - Feeding in 8 tokens costs about the same as 1, and gives a prediction at every position.
