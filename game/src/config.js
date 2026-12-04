// SHIFT's numbers: how long a run lasts, what a word earns, and where the
// player's records live. Everything tunable sits here so the rest of the
// game never hard-codes a rule.

/** Seconds on the clock when a run starts. */
export const START_SECONDS = 75;

/** The clock can never hold more than this, however fast you chain. */
export const MAX_SECONDS = 75;

/**
 * Seconds a chained word adds back, by how long the chain already is:
 * generous early, tight late, so a long run gets tense instead of endless.
 */
export function timeBonus(chainLength) {
  if (chainLength < 10) return 3;
  if (chainLength < 20) return 2;
  return 1;
}

/** Points each chained word earns. */
export const SCORE_PER_WORD = 10;

/** Extra points every fifth word in the chain earns. */
export const MILESTONE_EVERY = 5;
export const MILESTONE_BONUS = 25;

/** Wrong submissions allowed before the run ends. */
export const STRIKES = 3;

/** Hints a player may spend in one run. */
export const HINTS = 3;

/** localStorage keys for the records the title screen shows. */
export const BEST_KEY = 'shift.best.v1';
export const STREAK_KEY = 'shift.streak.v1';

/** The daily chain is numbered from this day: 1 January 2026 is chain #1. */
export const EPOCH_UTC = Date.UTC(2026, 0, 1);
export const DAY_MS = 86400000;
