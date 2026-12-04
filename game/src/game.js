// The chain game itself, with no DOM in it: the state of one run and the
// rules that move it. The player edits the current word's tiles; only one
// letter may be pending a change at a time (typing on another tile puts
// the first one back), and submitting a word that is one letter away, in
// the dictionary and not already used grows the chain, buys time back and
// scores. Anything else costs a strike. Three strikes, an empty clock or
// a word with nowhere left to go ends the run.

import {
  HINTS, MAX_SECONDS, MILESTONE_BONUS, MILESTONE_EVERY, SCORE_PER_WORD,
  START_SECONDS, STRIKES, timeBonus,
} from './config.js';

export const END_TIME = 'time';
export const END_STRIKES = 'strikes';
export const END_DEAD_END = 'dead-end';

export function createGame(dictionary) {
  const state = {
    phase: 'idle',
    mode: 'daily',
    chain: [],
    used: new Set(),
    draft: '',
    changedIndex: -1,
    selected: 0,
    seconds: START_SECONDS,
    score: 0,
    strikes: 0,
    hintsLeft: HINTS,
    possible: 0,
    hintWord: null,
    endReason: null,
    lastBonus: 0,
  };

  const current = () => state.chain[state.chain.length - 1];

  function refreshPossible() {
    state.possible = dictionary.freshNeighbours(current(), state.used).length;
  }

  function finish(reason) {
    state.phase = 'over';
    state.endReason = reason;
    state.seconds = Math.max(0, state.seconds);
  }

  return {
    state,

    /** Begin a run from `startWord`; mode is 'daily' or 'free'. */
    start(startWord, mode) {
      state.phase = 'playing';
      state.mode = mode;
      state.chain = [startWord];
      state.used = new Set([startWord]);
      state.draft = startWord;
      state.changedIndex = -1;
      state.selected = 0;
      state.seconds = START_SECONDS;
      state.score = 0;
      state.strikes = 0;
      state.hintsLeft = HINTS;
      state.hintWord = null;
      state.endReason = null;
      state.lastBonus = 0;
      refreshPossible();
    },

    /** Point at the tile the next typed letter will land on. */
    select(index) {
      if (state.phase === 'playing') state.selected = index;
    },

    /**
     * Put `letter` on the selected tile. Only one letter may differ from
     * the current word, so a letter typed on a different tile first puts
     * the earlier change back.
     */
    typeLetter(letter) {
      if (state.phase !== 'playing') return;
      const word = current();
      const tiles = state.draft.split('');
      if (state.changedIndex !== -1 && state.changedIndex !== state.selected) {
        tiles[state.changedIndex] = word[state.changedIndex];
      }
      tiles[state.selected] = letter;
      state.draft = tiles.join('');
      state.changedIndex = state.draft[state.selected] === word[state.selected] ? -1 : state.selected;
      if (state.changedIndex === -1) {
        // The tile was typed back to its own letter: nothing is changed.
        state.draft = word;
      }
      state.selected = (state.selected + 1) % word.length;
    },

    /** Abandon the pending change; the draft is the current word again. */
    resetDraft() {
      if (state.phase !== 'playing') return;
      state.draft = current();
      state.changedIndex = -1;
    },

    /**
     * Judge the draft. Returns what happened: 'accepted', 'same' (no letter
     * changed), 'not-a-word', 'already-used', or 'over' when the run ended.
     */
    submit() {
      if (state.phase !== 'playing') return 'over';
      const word = current();
      if (state.changedIndex === -1 || state.draft === word) return 'same';
      if (!dictionary.isWord(state.draft)) return this.strike('not-a-word');
      if (state.used.has(state.draft)) return this.strike('already-used');
      const bonus = timeBonus(state.chain.length);
      state.chain.push(state.draft);
      state.used.add(state.draft);
      state.score += SCORE_PER_WORD;
      if (state.chain.length % MILESTONE_EVERY === 0) state.score += MILESTONE_BONUS;
      state.seconds = Math.min(MAX_SECONDS, state.seconds + bonus);
      state.lastBonus = bonus;
      state.changedIndex = -1;
      state.selected = 0;
      state.hintWord = null;
      refreshPossible();
      if (state.possible === 0) {
        finish(END_DEAD_END);
        return 'over';
      }
      return 'accepted';
    },

    /** Record a wrong submission; the third strike ends the run. */
    strike(kind) {
      state.strikes += 1;
      if (state.strikes >= STRIKES) {
        finish(END_STRIKES);
        return 'over';
      }
      return kind;
    },

    /**
     * Spend a hint: name the unused neighbour with the most ways onward,
     * so the suggested word rarely strands the chain. Returns it, or null.
     */
    useHint() {
      if (state.phase !== 'playing' || state.hintsLeft <= 0) return null;
      const options = dictionary.freshNeighbours(current(), state.used);
      if (options.length === 0) return null;
      let best = options[0];
      let bestWays = -1;
      for (const option of options) {
        const ways = dictionary.freshNeighbours(option, state.used).length;
        if (ways > bestWays) {
          bestWays = ways;
          best = option;
        }
      }
      state.hintsLeft -= 1;
      state.hintWord = best;
      return best;
    },

    /** Run the clock down; an empty clock ends the run. */
    tick(dt) {
      if (state.phase !== 'playing') return;
      state.seconds -= dt;
      if (state.seconds <= 0) finish(END_TIME);
    },

    /** The one-line result a player pastes to a friend. */
    shareText(dayNumber) {
      const words = state.chain.length - 1;
      const head = state.mode === 'daily' && dayNumber
        ? `SHIFT #${dayNumber}`
        : 'SHIFT (free play)';
      return `${head} — ${words} words chained, ${state.score} pts\n${state.chain.join(' → ')}`;
    },
  };
}
