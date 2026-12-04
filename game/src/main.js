// Boot and wiring: the daily chain, the records (best and streak), the
// screens' buttons, the keyboard, the clock loop, and the ?shot scenes a
// screenshot is taken from. The rules live in game.js; this file only
// connects them to the page and says what each outcome sounds and reads
// like.
//
// ?seed=N fixes the free-play start word and the staged scene's word.
// ?shot=title|play|late|end (with &seed=N) stages that scene instead of
// running the game, paints it twice and sets window.__shotReady.

import { BEST_KEY, DAY_MS, EPOCH_UTC, STREAK_KEY, timeBonus } from './config.js';
import { createDictionary } from './dictionary.js';
import { END_DEAD_END, END_STRIKES, createGame } from './game.js';
import { START_WORDS } from './words.js';
import { createRandom, hashText, pick } from './random.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createView } from './view.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : null;

const dictionary = createDictionary();
const game = createGame(dictionary);
const audio = createAudio();
const view = createView((index) => {
  if (game.state.phase === 'playing') {
    game.select(index);
    audio.click();
    view.renderPlay(game.state, message, runInfo);
  }
});
const status = document.getElementById('status');

/** The day number of the daily chain (1 from 1 January 2026) and its word. */
function dailyInfo() {
  const now = new Date();
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const dayNumber = Math.floor((todayUTC - EPOCH_UTC) / DAY_MS) + 1;
  return { dayNumber, todayUTC, word: START_WORDS[(dayNumber - 1) % START_WORDS.length] };
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best then lasts this visit only.
  }
}

/** The streak as the title shows it: alive if played today or yesterday. */
function readStreak(todayUTC) {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STREAK_KEY) ?? 'null');
    if (!raw || typeof raw.day !== 'number') return 0;
    if (raw.day === todayUTC || raw.day === todayUTC - DAY_MS) return raw.count;
    return 0;
  } catch {
    return 0;
  }
}

/** Playing today's chain extends the streak by a day (once per day). */
function markPlayedToday(todayUTC) {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STREAK_KEY) ?? 'null');
    if (raw && raw.day === todayUTC) return;
    const count = raw && raw.day === todayUTC - DAY_MS ? raw.count + 1 : 1;
    window.localStorage.setItem(STREAK_KEY, JSON.stringify({ day: todayUTC, count }));
  } catch {
    // As above: no storage, no streak, the game still plays.
  }
}

let message = { text: 'Change ONE letter, press Enter — chain it!', kind: 'info' };
let overShown = false;

/**
 * What the play and results screens say about this run: daily or free,
 * which daily puzzle, and the streak this run plays for. Set when a run
 * starts; the staged ?shot scenes set it the same way.
 */
let runInfo = { mode: 'daily', dayNumber: 0, streak: 0 };

function setMessage(text, kind) {
  message = { text, kind };
  status.textContent = text;
}

function showTitle() {
  const { dayNumber, todayUTC, word } = dailyInfo();
  view.renderTitle({
    dayNumber,
    startWord: word,
    streak: readStreak(todayUTC),
    best: readBest(),
  });
}

function startRun(mode) {
  const { dayNumber, todayUTC, word } = dailyInfo();
  audio.unlock();
  overShown = false;
  if (mode === 'daily') {
    markPlayedToday(todayUTC);
    game.start(word, 'daily');
    runInfo = { mode: 'daily', dayNumber, streak: readStreak(todayUTC) };
    setMessage(`${word} starts today's chain. Change ONE letter!`, 'info');
  } else {
    const random = createRandom(seed ?? hashText(`free-${Date.now()}`));
    const startWord = pick(random, START_WORDS);
    game.start(startWord, 'free');
    runInfo = { mode: 'free', dayNumber, streak: readStreak(todayUTC) };
    setMessage(`${startWord} starts the chain. Change ONE letter!`, 'info');
  }
  view.renderPlay(game.state, message, runInfo);
}

function showOver() {
  if (overShown) return;
  overShown = true;
  audio.over();
  const state = game.state;
  const words = state.chain.length - 1;
  const bestBefore = readBest();
  const isNewBest = words > bestBefore;
  if (isNewBest) saveBest(words);
  const last = state.chain[state.chain.length - 1];
  const reasonText = state.endReason === END_STRIKES
    ? 'Three strikes — the chain breaks there.'
    : state.endReason === END_DEAD_END
      ? `No word follows ${last} — a perfect dead end!`
      : "Time's up — the chain stops there.";
  view.renderOver(state, {
    best: Math.max(bestBefore, words),
    isNewBest,
    reasonText,
    share: game.shareText(dailyInfo().dayNumber),
    daily: {
      mode: state.mode,
      dayNumber: dailyInfo().dayNumber,
      streak: readStreak(dailyInfo().todayUTC),
    },
  });
}

function onEnter() {
  if (game.state.phase !== 'playing') return;
  const before = game.state.chain[game.state.chain.length - 1];
  const result = game.submit();
  if (result === 'accepted') {
    const state = game.state;
    const chained = state.chain[state.chain.length - 1];
    const milestone = state.chain.length % 5 === 0;
    if (milestone) {
      audio.milestone();
      setMessage(`★ ${chained}! Milestone — +25 bonus points, +${state.lastBonus}s`, 'good');
    } else {
      audio.accept();
      setMessage(`✓ ${before} → ${chained}! +${state.lastBonus}s`, 'good');
    }
    if (state.chain.length === 10 || state.chain.length === 20) {
      view.flashSpeedUp();
      setMessage(`⚡ Speed up! Words now add +${timeBonus(state.chain.length)}s each`, 'info');
    }
    view.renderPlay(state, message, runInfo);
    view.celebrate(state.lastBonus);
  } else if (result === 'same') {
    audio.click();
    view.shake();
    setMessage('Change ONE letter first — click a tile and type.', 'info');
    view.renderPlay(game.state, message, runInfo);
  } else if (result === 'over') {
    // Two ways to land here: the third strike (the draft was refused), or a
    // word that chained and left nowhere to go (a perfect dead end). The
    // second one earned its flip, not a shake.
    const chainedFinal = game.state.chain[game.state.chain.length - 1] !== before;
    if (chainedFinal) {
      audio.accept();
      setMessage(`✓ ${before} → ${game.state.chain[game.state.chain.length - 1]} — and nothing follows it!`, 'good');
      view.renderPlay(game.state, message, runInfo);
      view.celebrate(game.state.lastBonus);
    } else {
      view.renderPlay(game.state, message, runInfo);
      view.shake();
    }
    setTimeout(showOver, 900);
  } else {
    audio.reject();
    view.shake();
    const draft = game.state.draft;
    setMessage(
      result === 'not-a-word'
        ? `✗ ${draft} isn't a word I know — strike ${game.state.strikes} of 3`
        : `✗ ${draft} is already in your chain — strike ${game.state.strikes} of 3`,
      'bad',
    );
    view.renderPlay(game.state, message, runInfo);
  }
}

function wire() {
  const { els } = view;
  document.getElementById('btn-daily').addEventListener('click', () => startRun('daily'));
  document.getElementById('btn-free').addEventListener('click', () => startRun('free'));
  document.getElementById('btn-again').addEventListener('click', () => startRun(game.state.mode));
  document.getElementById('btn-home').addEventListener('click', showTitle);
  document.getElementById('btn-quit').addEventListener('click', showTitle);
  document.getElementById('btn-hint').addEventListener('click', () => {
    const hint = game.useHint();
    if (hint) setMessage(`💡 Hint: ${hint} works from here`, 'info');
    else if (game.state.hintsLeft <= 0) setMessage('No hints left this run', 'info');
    view.renderPlay(game.state, message, runInfo);
    renderHintButton();
  });
  document.getElementById('btn-copy').addEventListener('click', async () => {
    els.shareText.select();
    try {
      await navigator.clipboard.writeText(els.shareText.value);
      document.getElementById('btn-copy').textContent = 'Copied ✓';
    } catch {
      document.execCommand('copy');
      document.getElementById('btn-copy').textContent = 'Copied ✓';
    }
  });
  for (const id of ['btn-mute-title', 'btn-mute-play']) {
    document.getElementById(id).addEventListener('click', (event) => {
      const mutedNow = audio.toggleMute();
      event.currentTarget.textContent = mutedNow ? '🔇' : '🔊';
    });
  }
  createInput(document.getElementById('keyboard'), {
    onLetter(letter) {
      if (game.state.phase !== 'playing') return;
      game.typeLetter(letter);
      audio.click();
      view.renderPlay(game.state, message, runInfo);
    },
    onEnter,
    onUndo() {
      if (game.state.phase !== 'playing') return;
      game.resetDraft();
      view.renderPlay(game.state, message, runInfo);
    },
    onMove(delta) {
      if (game.state.phase !== 'playing') return;
      const length = game.state.draft.length;
      game.select((game.state.selected + delta + length) % length);
      view.renderPlay(game.state, message, runInfo);
    },
  });
}

function renderHintButton() {
  const button = document.getElementById('btn-hint');
  button.textContent = `💡 Hint (${game.state.hintsLeft})`;
  button.disabled = game.state.hintsLeft <= 0 || game.state.phase !== 'playing';
}

/** The play loop: run the clock, repaint, and notice the run ending. */
function runGame() {
  wire();
  showTitle();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (game.state.phase === 'playing') {
      game.tick(dt);
      view.renderPlay(game.state, message, runInfo);
      renderHintButton();
      if (game.state.phase === 'over') setTimeout(showOver, 400);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/** Stage a ?shot scene, paint it twice, and flag it ready. */
function runShot(name) {
  wire();
  const sceneSeed = seed ?? 1;
  const { dayNumber, todayUTC } = dailyInfo();
  // The staged scenes are daily runs: the play shots show the daily
  // number and the streak at stake, and the end shot shows the streak
  // the run earned — one more than the stored streak, exactly as a real
  // daily run shows after playing today.
  runInfo = { mode: 'daily', dayNumber, streak: readStreak(todayUTC) };
  if (name === 'title') {
    showTitle();
  } else {
    const note = stageShot(name, game, dictionary, sceneSeed);
    if (game.state.phase === 'over') {
      const state = game.state;
      const words = state.chain.length - 1;
      view.renderOver(state, {
        best: words,
        isNewBest: true,
        reasonText: "Time's up — the chain stops there.",
        share: game.shareText(dayNumber),
        daily: { mode: 'daily', dayNumber, streak: readStreak(todayUTC) + 1 },
      });
    } else {
      setMessage(
        name === 'late'
          ? '⚡ Speed up! Words now add +2s each — keep going!'
          : `✓ ${game.state.chain[game.state.chain.length - 2]} → ${game.state.chain[game.state.chain.length - 1]}! +3s`,
        name === 'late' ? 'info' : 'good',
      );
      view.renderPlay(game.state, message, runInfo);
      renderHintButton();
    }
    document.title = `SHIFT — shot ${name}: ${note}`;
  }
  let painted = 0;
  function paint() {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) runShot(shot);
else runGame();
