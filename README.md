# shift-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/guoy600011/word-game-v2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/guoy600011/word-game-v2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

SHIFT! — the one-letter chain game. Change ONE letter of a word to make a new word, and keep the chain alive against the clock: COLD → CORD → CARD → CARE → … Every word buys time back, but the longer the chain runs, the less time each word buys, and three strikes — a word that isn't a word, or one already in the chain — end the run. The twist is the combination: one chain, one clock, one puzzle a day — everyone plays the same starting word — and a streak on the line. The play screen shows the daily number and the streak this run is playing for; the results screen shows the daily result and what it did to the streak, ready to paste to a friend. Free play starts from a random word whenever you like. Three hints per run, an on-screen keyboard next to your own, tiles that flip when a word lands, and a vocabulary of everyday words only, so a dead end is never the dictionary's fault.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 — click a tile (or use ←/→), type a letter, press Enter to chain it. ⌫ undoes the pending change. Mute lives on the 🔊 button.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=t0stft27&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
