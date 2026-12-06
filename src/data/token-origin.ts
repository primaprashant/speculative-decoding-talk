// PLACEHOLDER token origins for slide 38, not measured. Replace with the trace logger's output
// for the code and story prompts (docs/talk/numbers.md). origin: 'guess' = accepted guess, 'big' = big model's own.
export const PLACEHOLDER = true;

type Tok = [text: string, origin: 'guess' | 'big'];

const split = (text: string, bigWords: string[]): Tok[] =>
  (text.match(/\n|[ ]*[A-Za-z_]+|[ ]*\d+|[ ]*[^\sA-Za-z_\d]|[ ]+/g) ?? []).map((t) => [t, bigWords.includes(t.trim()) ? 'big' : 'guess']);

export const CODE: Tok[] = split(
  `def is_palindrome(s):
    """Return True if s reads the same forwards and backwards.

    >>> is_palindrome("racecar")
    True
    >>> is_palindrome("hello")
    False
    """
    cleaned = [c.lower() for c in s if c.isalnum()]
    return cleaned == cleaned[::-1]`,
  ['Return', 'reads', 'racecar', 'hello', 'cleaned', 'isalnum', 'lower', 'forwards'],
);

const SMALL = ['the', 'of', 'and', ',', '.', 'a', 'to', 'in', 'his'];
export const STORY: Tok[] = (
  `The lighthouse keeper kept every sound in glass jars: the hush of fog, a gull's complaint, the creak of the stairs at midnight. On stormy nights he opened one and let it fill the lamp room.`.match(
    /[ ]*[A-Za-z']+|[ ]*[^\sA-Za-z']/g,
  ) ?? []
).map((t): Tok => [t, SMALL.includes(t.trim()) ? 'guess' : 'big']);
