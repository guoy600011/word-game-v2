// The dictionary: answers the three questions the game asks on every move —
// is this a word, what words sit one letter away from it, and how many of
// those are still unused. A pattern index (each word filed under its four
// one-letter-blanked shapes) makes the neighbour questions instant.

import { WORDS } from './words.js';

/** Build the lookup structures once, at boot. */
export function createDictionary() {
  const set = new Set(WORDS);
  const byPattern = new Map();
  for (const word of WORDS) {
    for (let index = 0; index < word.length; index += 1) {
      const pattern = `${word.slice(0, index)}.${word.slice(index + 1)}`;
      const bucket = byPattern.get(pattern);
      if (bucket) bucket.push(word);
      else byPattern.set(pattern, [word]);
    }
  }

  /** Every accepted word exactly one letter away from `word`. */
  function neighbours(word) {
    const found = new Set();
    for (let index = 0; index < word.length; index += 1) {
      const pattern = `${word.slice(0, index)}.${word.slice(index + 1)}`;
      for (const other of byPattern.get(pattern) ?? []) {
        if (other !== word) found.add(other);
      }
    }
    return [...found];
  }

  return {
    /** How many words the game knows. */
    size: set.size,
    /** Is this string an accepted word? */
    isWord(word) {
      return set.has(word);
    },
    neighbours,
    /** The neighbours of `word` that are not in the `used` set yet. */
    freshNeighbours(word, used) {
      return neighbours(word).filter((other) => !used.has(other));
    },
  };
}
