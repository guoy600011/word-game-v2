// A tiny seeded random source (mulberry32) plus a string hash, so a ?seed=N
// run, a free-play start word and every screenshot scene come out the same
// on every machine, while an unseeded run still feels fresh.

/** Hash a string to a 32-bit integer (FNV-1a); used to seed from a date. */
export function hashText(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** A generator of floats in [0, 1) that repeats exactly for a given seed. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from a list with the given random source. */
export function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}
