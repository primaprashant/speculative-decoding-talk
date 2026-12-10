// Code shown on the slides, cut straight from code/speculative.py so the slides stay in sync.
import source from '../../code/speculative.py?raw';

const all = source.split('\n');

/**
 * `count` lines of speculative.py, starting at the first line that contains `first`.
 * Blank lines dropped, common indent removed. Fails the build if `first` isn't found.
 */
function lines(first: string, count = 1): string {
  const start = all.findIndex((line) => line.includes(first));
  if (start < 0) throw new Error(`Not in code/speculative.py: ${first}`);
  const picked = all.slice(start, start + count).filter((line) => line.trim());
  const indent = Math.min(...picked.map((line) => line.match(/^ */)![0].length));
  return picked.map((line) => line.slice(indent)).join('\n');
}

export const GENERATE = lines('def generate(', 7); // slide 8
export const LOOP = lines('eos not in tokens', 11); // slide 29
export const DRAFT = lines('guesses, q = [], []', 4); // slide 30
export const CHECK = lines('p = target.probs('); // slide 31
export const PROBS = lines('def probs(', 3);
export const VERIFY = lines('kept = []', 8); // slide 32
export const REWIND_CALLS = lines('target.rewind(', 2); // slide 33
export const REWIND = lines('def rewind(', 3);
export const APPEND = lines('tokens.append('); // slide 35
export const KEEP = lines('new_tokens = verify(', 2);
