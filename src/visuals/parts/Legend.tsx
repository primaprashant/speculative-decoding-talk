import { tokenClass, type TokenKind } from './tokens';

// What the token colors mean (slides 17 and 39). Each label is written in its own color.
const LABELS: Record<TokenKind, string> = {
  prompt: 'prompt',
  guess: 'small model’s guess, kept',
  rejected: 'rejected guess',
  big: 'big model’s own token',
};

export default function Legend({ kinds = ['guess', 'rejected', 'big'] }: { kinds?: TokenKind[] }) {
  return (
    <ul className="flex flex-col gap-2 text-small">
      {kinds.map((kind) => (
        <li key={kind} className={tokenClass[kind]}>
          {LABELS[kind]}
        </li>
      ))}
    </ul>
  );
}
