// Code shown in part 5, cut straight from docs/talk/speculative.py so the slides stay in sync.
import source from '../../docs/talk/speculative.py?raw';

const all = source.split('\n');

/**
 * Lines `from` to `to` of speculative.py (1-based, inclusive), blank lines dropped, common indent
 * removed. `bare` also drops comments and one-line docstrings, for code shown large.
 */
function lines(from: number, to: number, bare = false): string {
  const picked = all
    .slice(from - 1, to)
    .map((line) => (bare ? line.replace(/\s+# .*$/, '') : line))
    .filter((line) => line.trim() && !(bare && /^\s*(#|""".*"""$)/.test(line)));
  const indent = Math.min(...picked.map((line) => line.match(/^ */)![0].length));
  return picked.map((line) => line.slice(indent)).join('\n');
}

export const LOOP = lines(102, 119); // slide 29
export const DRAFT = lines(104, 107); // slide 30
export const CHECK = lines(110, 110); // slide 31
export const PROBS = lines(45, 48, true);
export const VERIFY = lines(73, 84, true); // slide 32
export const REWIND_CALLS = lines(118, 119); // slide 33
export const REWIND = lines(50, 53, true);
export const APPEND = lines(62, 62); // slide 35
export const KEEP = lines(113, 114);
