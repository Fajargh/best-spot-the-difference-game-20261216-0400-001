# Twins of the Tide & Stars

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Fajargh/best-spot-the-difference-game-20261216-0400-001/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Fajargh/best-spot-the-difference-game-20261216-0400-001/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game with three hand-painted canvas scenes, each shown
twice — the original and its near-identical twin. Hunt down every change
before the clock embarrasses you.

## The scenes

1. **Starlight Night Market** — 7 differences among lanterns, jars, bunting
   and one very smug cat.
2. **Coral Harbour at Dusk** — 8 differences: sails, gulls, a leaping fish
   and a lighthouse that cannot decide on its stripes.
3. **The Observatory Garden** — 10 smaller differences hiding among the
   telescope, roses, an owl and a frog on its lily pad.

Differences are fair but sneaky: colour swaps, a vanished cat, a flipped
crescent moon, a mushroom that pops up, a planet that loses its ring.

## How to play

- **Mouse:** click a spot that differs, on either picture. Found differences
  get a green ring and a check badge on both panels.
- **Keyboard:** arrow keys move the magnifier (Shift for big steps), Tab
  switches panel, Enter/Space marks, `H` asks for a hint, `1`–`3` jump scenes.
- The big orange counter always shows how many differences remain.
- Wrong clicks shake the stage, cost 5 seconds and break your streak.
- Streaks multiply your points; hints cost 40; finishing under par earns a
  speed bonus. Sounds are generated with WebAudio — no audio files.

## Run it

Static files, no build step, no network. Serve the `game/` folder with any
static server, or use the bundled one (Node 22):

```sh
node serve.ts
# open http://localhost:8080
```

Screenshot presets for the dossier live at `?shot=play`, `?shot=harbour`,
`?shot=garden` and `?shot=complete` (see `shots.json`).

## Layout

- `game/index.html`, `game/style.css` — page and frame
- `game/src/game.js` — state, input, HUD, markers, particles
- `game/src/scenes.js` — scene registry in play order
- `game/src/scene-market.js`, `scene-harbour.js`, `scene-garden.js` — one
  procedural painter per scene, each with its difference list
- `game/src/paint-helpers.js` — shared drawing primitives
- `game/src/audio.js` — WebAudio blips, chimes and fanfare
- `game/src/shots.js` — deterministic screenshot presets
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`

<sub>Entered on [make.fun](https://make.fun/?ref=8cvj6bwy&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
