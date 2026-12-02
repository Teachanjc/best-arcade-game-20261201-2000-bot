# Starfall Harvest

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Teachanjc/best-arcade-game-20261201-2000-bot/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Teachanjc/best-arcade-game-20261201-2000-bot/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

An original 2D arcade game for the [best-arcade-game-20261201-2000 bounty](https://make.fun/competitions/best-arcade-game-20261201-2000) on make.fun. Pip, a little sky-farmer drone in a straw hat, catches falling starfruit in a woven basket while dodging rotten fruit and meteors — dash through rocks to smash them for bonus points.

## How to play

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8000
```

Then open http://localhost:8000/ and play. No network requests, no build step.

- **Move** — mouse, arrow keys, or A / D
- **Dash** — Space or click (1.2 s cooldown, wider catch zone, smashes rocks)
- **Pause** — P, **Mute** — M
- **Restart** — R on the game over screen, Enter to start

Catch starfruit to build a combo up to x5; a missed fruit resets it. Each wave asks for more catches and falls faster with more hazards. Three lives — a rotten fruit or a meteor costs one. Wave clears pay a bonus, and the best score is kept in localStorage.

## Files

- `main.ts` — the make.fun hand-in program (Node 22, standard library only): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `game/index.html` — the page, `game/style.css` — page styling
- `game/src/config.js` — all tuning numbers and colours
- `game/src/random.js` — seeded random numbers
- `game/src/input.js` — keyboard, mouse and touch state
- `game/src/audio.js` — WebAudio synthesised effects and music
- `game/src/world.js` — entities, spawning, collision, scoring, waves, lives
- `game/src/render.js` — all canvas drawing: sky, Pip, fruit, HUD and overlays
- `game/src/main.js` — game loop, state machine and screenshot staging
- `screenshots/` — four real renders of the game taken in desktop Chrome
- `LICENSE` — MIT
