// The view: every screen and readout, drawn as DOM over the static skeleton
// in index.html. It owns no rules — main.js hands it the game state and it
// paints tiles, the clock bar, the chain trail and the panels, adding the
// flip on an accepted word and the shake on a strike.

const SCREENS = ['title', 'play', 'over'];

export function createView(onTileClick) {
  const byId = (id) => document.getElementById(id);
  const els = {
    screens: {
      title: byId('screen-title'),
      play: byId('screen-play'),
      over: byId('screen-over'),
    },
    dailyLabel: byId('daily-label'),
    dailyWord: byId('daily-word'),
    streakLabel: byId('streak-label'),
    bestLabel: byId('best-label'),
    timeFill: byId('timebar-fill'),
    timeText: byId('time-text'),
    scoreText: byId('score-text'),
    chainText: byId('chain-text'),
    dailyLabelPlay: byId('daily-label-play'),
    dailyText: byId('daily-text'),
    streakStat: byId('streak-stat'),
    streakText: byId('streak-text'),
    overDaily: byId('over-daily'),
    strikes: byId('strikes'),
    possibleText: byId('possible-text'),
    tiles: byId('tiles'),
    message: byId('message'),
    bonusPop: byId('bonus-pop'),
    trail: byId('trail'),
    speedBanner: byId('speed-banner'),
    overTitle: byId('over-title'),
    overReason: byId('over-reason'),
    overStats: byId('over-stats'),
    overChain: byId('over-chain'),
    overBest: byId('over-best'),
    shareText: byId('share-text'),
  };

  let renderedWord = null;

  function showScreen(name) {
    for (const key of SCREENS) {
      els.screens[key].classList.toggle('active', key === name);
    }
  }

  /** A row of static letter tiles (title preview, results recap). */
  function tileRow(word, small) {
    const row = document.createElement('div');
    row.className = small ? 'tiles small' : 'tiles';
    for (const letter of word) {
      const tile = document.createElement('div');
      tile.className = 'tile static';
      tile.textContent = letter;
      row.appendChild(tile);
    }
    return row;
  }

  function renderTitle({ dayNumber, startWord, streak, best }) {
    els.dailyLabel.textContent = `DAILY CHAIN #${dayNumber} · TODAY'S STARTING WORD`;
    els.dailyWord.replaceChildren(tileRow(startWord, false));
    els.streakLabel.textContent = streak > 1 ? `🔥 ${streak}-day streak — play today to keep it alive` : '🔥 Start a streak today';
    els.streakLabel.classList.toggle('hot', streak > 1);
    els.bestLabel.textContent = best > 0 ? `Best chain: ${best} words` : 'No chain yet — set one today';
    showScreen('title');
  }

  /** Rebuild the playable tiles when the word under them changes. */
  function renderTiles(state) {
    if (renderedWord !== state.draft) {
      renderedWord = state.draft;
      els.tiles.replaceChildren();
      [...state.draft].forEach((letter, index) => {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'tile';
        tile.textContent = letter;
        tile.addEventListener('click', () => onTileClick(index));
        els.tiles.appendChild(tile);
      });
    }
    [...els.tiles.children].forEach((tile, index) => {
      tile.textContent = state.draft[index];
      tile.classList.toggle('selected', index === state.selected);
      tile.classList.toggle('changed', index === state.changedIndex);
    });
  }

  function renderTrail(chain) {
    els.trail.replaceChildren();
    chain.forEach((word, index) => {
      if (index > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'trail-arrow';
        arrow.textContent = '→';
        els.trail.appendChild(arrow);
      }
      const chip = document.createElement('span');
      chip.className = index === chain.length - 1 ? 'chip current' : 'chip';
      chip.textContent = word;
      els.trail.appendChild(chip);
    });
    els.trail.scrollLeft = els.trail.scrollWidth;
  }

  function renderPlay(state, message, run) {
    showScreen('play');
    renderTiles(state);
    renderTrail(state.chain);
    const pct = Math.max(0, Math.min(100, (state.seconds / 75) * 100));
    els.timeFill.style.width = `${pct}%`;
    els.timeFill.classList.toggle('low', state.seconds <= 10);
    els.timeText.textContent = `${Math.ceil(state.seconds)}s`;
    els.timeText.classList.toggle('low', state.seconds <= 10);
    els.scoreText.textContent = String(state.score);
    els.chainText.textContent = String(state.chain.length - 1);
    // The daily identity, on screen while playing: which daily puzzle this
    // is, and the streak this run is playing for.
    if (run && run.mode === 'daily') {
      els.dailyLabelPlay.textContent = 'DAILY';
      els.dailyText.textContent = `#${run.dayNumber}`;
      els.streakStat.style.display = '';
      els.streakText.textContent = `🔥 ${run.streak}`;
    } else {
      els.dailyLabelPlay.textContent = 'MODE';
      els.dailyText.textContent = 'FREE';
      els.streakStat.style.display = 'none';
    }
    els.strikes.replaceChildren();
    for (let index = 0; index < 3; index += 1) {
      const heart = document.createElement('span');
      heart.textContent = '♥';
      heart.className = index < state.strikes ? 'heart lost' : 'heart';
      els.strikes.appendChild(heart);
    }
    const word = state.chain[state.chain.length - 1];
    els.possibleText.textContent = `${state.possible} word${state.possible === 1 ? '' : 's'} can follow ${word}`;
    if (message) {
      els.message.textContent = message.text;
      els.message.className = `message ${message.kind}`;
    }
  }

  /** Flip the tiles for an accepted word and float the time it bought. */
  function celebrate(bonus) {
    [...els.tiles.children].forEach((tile, index) => {
      tile.classList.remove('flip');
      void tile.offsetWidth;
      tile.style.animationDelay = `${index * 70}ms`;
      tile.classList.add('flip');
    });
    els.bonusPop.textContent = `+${bonus}s`;
    els.bonusPop.classList.remove('pop');
    void els.bonusPop.offsetWidth;
    els.bonusPop.classList.add('pop');
  }

  /** Shake the tiles for a rejected word. */
  function shake() {
    els.tiles.classList.remove('shake');
    void els.tiles.offsetWidth;
    els.tiles.classList.add('shake');
  }

  function flashSpeedUp() {
    els.speedBanner.classList.remove('show');
    void els.speedBanner.offsetWidth;
    els.speedBanner.classList.add('show');
  }

  function renderOver(state, { best, isNewBest, reasonText, share, daily }) {
    const words = state.chain.length - 1;
    els.overTitle.textContent = words >= 15 ? 'What a chain!' : words >= 8 ? 'Strong chain!' : 'Chain over';
    els.overReason.textContent = reasonText;
    els.overStats.textContent = `${words} words · ${state.score} points`;
    // The daily result: which puzzle this was, and what it did to the
    // streak — the line a player pastes to a friend.
    if (daily && daily.mode === 'daily') {
      els.overDaily.textContent = `DAILY #${daily.dayNumber} · 🔥 streak now ${daily.streak} day${daily.streak === 1 ? '' : 's'} — same puzzle tomorrow, keep it alive`;
    } else {
      els.overDaily.textContent = 'Free play — only the daily chain grows your streak.';
    }
    els.overChain.replaceChildren();
    state.chain.forEach((word, index) => {
      if (index > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'trail-arrow';
        arrow.textContent = '→';
        els.overChain.appendChild(arrow);
      }
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = word;
      els.overChain.appendChild(chip);
    });
    els.overBest.textContent = isNewBest
      ? `🏆 New best chain — ${best} words!`
      : `Best chain: ${best} words`;
    els.shareText.value = share;
    showScreen('over');
  }

  return { els, showScreen, renderTitle, renderPlay, renderOver, celebrate, shake, flashSpeedUp };
}
