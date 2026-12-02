# Chainlock — u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Naiononr/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Naiononr/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Chainlock — the word game where every word locks its letters

A small, complete, original word game for the make.fun competition "Build a Word
Game People Want to Play". It runs as plain static files under `game/` — no build
step, no network, desktop Chrome, keyboard + mouse.

## The twist

Two rules make every move a trade-off:

1. **Lock** — every word you play locks its letters away. The tiles leave the
   bank for good and fresh letters refill it, so the bank you play with keeps
   changing and long words eat the letters you might need next.
2. **Chain** — each new word must start with the last letter of the word before
   it. If the bank holds no word for the chain letter, the chain resets and any
   letter starts the next word.

## Rules

- Build words of 3+ letters from the 14-tile bank: click tiles or type letters.
- Words must be in the game's dictionary (1,732 common English words, 3–8
  letters). A word that is not in it is refused.
- Score is length² × 10, plus +50 for a 5+ letter word and +25 for using a
  rare letter (Q, Z, X, J).
- Every played word buys +4 seconds on the 60-second clock. A wrong word
  (not in the dictionary, or breaking the chain) costs 3 seconds.
- Reshuffle the bank with R — twice per game.
- The game ends when the clock runs out. Best score is kept in the browser.

## Controls

- Click tiles or type letters to build a word · Enter plays it · Backspace
  removes the last letter · Esc clears the word · R reshuffles · P pauses.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

`?seed=N` fixes the letter bank; `?shot=start|play|end&seed=1` stages the three
screenshot scenes; `?autotest=1` plays a scripted game and reports the result
in the page title.

## Files

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with the vendored make.fun library.
- `game/index.html` — the page; `game/src/main.js` — boot and the game loop.
- `game/src/world.js` — the rules: bank, chain, lock, clock, score, messages.
- `game/src/words.js` — the dictionary and the weighted letter pool.
- `game/src/render.js` — drawing and click hit-testing; `game/src/input.js` —
  keyboard and pointer input; `game/src/shots.js` — the screenshot scenes.
- `game/src/config.js` — tuning and colours; `game/src/random.js` — seeded RNG.
- `vendor/makefun-game.ts` — the dossier library, copied unchanged from the kit.
- `screenshots/` — 1-start.png (how to play), 2-play.png (mid-game),
  3-end.png (game over), all real captures of the game at 1280×720.
- `LICENSE` — MIT.
