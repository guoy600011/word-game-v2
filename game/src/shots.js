// The screenshot scenes behind ?shot=title|play|late|end (with &seed=N).
// Each one plays the real game forward: a solver chains words by always
// taking the unused neighbour with the most ways onward, so the frame is a
// chain a good player could really have, and the same seed always stages
// the same scene.

import { START_WORDS } from './words.js';

/** Chain `moves` words from the start word, greedily, and return the game. */
function playMoves(game, dictionary, moves) {
  for (let step = 0; step < moves; step += 1) {
    const state = game.state;
    const word = state.chain[state.chain.length - 1];
    const options = dictionary.freshNeighbours(word, state.used);
    if (options.length === 0) break;
    let best = options[0];
    let bestWays = -1;
    for (const option of options) {
      const ways = dictionary.freshNeighbours(option, state.used).length;
      if (ways > bestWays) {
        bestWays = ways;
        best = option;
      }
    }
    // Drive the real input path: change the one differing tile, then submit.
    for (let index = 0; index < word.length; index += 1) {
      if (best[index] !== word[index]) {
        game.select(index);
        game.typeLetter(best[index]);
      }
    }
    if (game.submit() === 'over') break;
  }
  return game;
}

/**
 * Stage the named scene on a fresh game started from the seed's word.
 * Returns a short note of what the scene shows, for the screenshot log.
 */
export function stageShot(name, game, dictionary, seed) {
  const startWord = START_WORDS[seed % START_WORDS.length];
  if (name === 'title') return `title over the daily word ${startWord}`;
  game.start(startWord, 'daily');
  if (name === 'play') {
    playMoves(game, dictionary, 5);
    game.state.seconds = 41.3;
    // Leave a letter mid-change, the way a player deciding looks. Prefer a
    // neighbour that differs in its last letters, so the draft still reads
    // as the current word with one tile about to flip.
    const word = game.state.chain[game.state.chain.length - 1];
    const options = dictionary.freshNeighbours(word, game.state.used);
    let next = null;
    let lastDiff = -1;
    for (const option of options) {
      for (let index = 0; index < word.length; index += 1) {
        if (option[index] !== word[index] && index > lastDiff) {
          lastDiff = index;
          next = option;
        }
      }
    }
    if (next) {
      for (let index = 0; index < word.length; index += 1) {
        if (next[index] !== word[index]) {
          game.select(index);
          game.typeLetter(next[index]);
        }
      }
    }
    return `mid-chain at ${game.state.chain.length - 1} words`;
  }
  if (name === 'late') {
    playMoves(game, dictionary, 11);
    game.state.seconds = 8.6;
    game.state.strikes = 1;
    return `late chain at ${game.state.chain.length - 1} words, clock low`;
  }
  // 'end': a long chain, then the clock runs out.
  playMoves(game, dictionary, 14);
  game.tick(999);
  return `results after ${game.state.chain.length - 1} words`;
}
