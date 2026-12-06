// Token colors, the same on every slide. See docs/design.md.
export type TokenKind = 'prompt' | 'guess' | 'rejected' | 'big';

export const tokenClass: Record<TokenKind, string> = {
  prompt: 'text-ink-muted',
  guess: 'text-accent',
  rejected: 'text-rule-strong line-through decoration-2',
  big: 'text-ink',
};
