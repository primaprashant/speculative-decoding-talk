// Token colors, the same on every slide. See docs/design.md.
export type TokenKind = 'prompt' | 'guess' | 'rejected' | 'big';

export const tokenClass: Record<TokenKind, string> = {
  prompt: 'text-ink-muted',
  guess: 'text-accent',
  rejected: 'text-rejected line-through decoration-2',
  big: 'text-big',
};
