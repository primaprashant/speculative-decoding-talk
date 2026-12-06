// PLACEHOLDER next-token probabilities, not measured. Listed in docs/talk/numbers.md.
// Replace with Qwen3-4B's real top choices for this sentence.

export const SENTENCE = ['Every', ' morning', ' I', ' brew', ' a', ' cup', ' of', ' coffee', ' with', ' a', ' V', '60'];

// PLACEHOLDER token ids: null until measured with the Qwen3 tokenizer.
export const TOKEN_IDS: (number | null)[] = SENTENCE.map(() => null);

// Top-3 next-token choices after each prefix of SENTENCE (index i = after token i).
// Slide 11 uses the brief's top choices: brew -> a, a -> cup, of -> coffee.
export const PREDICTIONS: { label: string; value: number }[][] = [
  [{ label: ' morning', value: 0.32 }, { label: ' day', value: 0.24 }, { label: ' time', value: 0.12 }],
  [{ label: ' I', value: 0.45 }, { label: ',', value: 0.3 }, { label: ' we', value: 0.08 }],
  [{ label: ' brew', value: 0.31 }, { label: ' wake', value: 0.22 }, { label: ' make', value: 0.14 }],
  [{ label: ' a', value: 0.52 }, { label: ' my', value: 0.3 }, { label: ' coffee', value: 0.1 }],
  [{ label: ' cup', value: 0.61 }, { label: ' pot', value: 0.2 }, { label: ' fresh', value: 0.07 }],
  [{ label: ' of', value: 0.93 }, { label: ',', value: 0.02 }, { label: ' and', value: 0.01 }],
  [{ label: ' coffee', value: 0.74 }, { label: ' tea', value: 0.18 }, { label: ' hot', value: 0.03 }],
  [{ label: ' with', value: 0.35 }, { label: ' and', value: 0.25 }, { label: '.', value: 0.2 }],
  [{ label: ' a', value: 0.4 }, { label: ' my', value: 0.3 }, { label: ' milk', value: 0.1 }],
  [{ label: ' V', value: 0.3 }, { label: ' French', value: 0.25 }, { label: ' Chem', value: 0.15 }],
  [{ label: '60', value: 0.97 }, { label: '6', value: 0.01 }, { label: '-', value: 0.01 }],
];
