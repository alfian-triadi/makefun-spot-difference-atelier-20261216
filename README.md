# makefun-spot-difference-atelier-20261216

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/alfian-triadi/makefun-spot-difference-atelier-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/alfian-triadi/makefun-spot-difference-atelier-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Twin Pictures is a spot-the-difference game with three hand-drawn SVG scenes — a clockmaker's atelier, a lantern night market and a glass greenhouse — each hiding ten differences between two side-by-side pictures, with a countdown, combo scoring, hints and full keyboard play.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in a desktop browser
```

The game is plain static files under `game/` with no build step and no network requests: `game/index.html` plus ES modules in `game/src/` (`scenes.js` draws both pictures from one scene function, `main.js` runs the hunt, `audio.js` synthesizes the chimes) and `game/css/style.css`.

## How to play

- Click either picture where the two differ; a gold ring marks the find on both panels and the counter of remaining differences drops.
- Wrong clicks cost 5 seconds. Fast consecutive finds build a combo multiplier up to ×5.
- `H` spends a hint (−150 points) that shimmers over one hiding place; you get three per scene.
- Arrow keys move a lens over the focused picture and `Enter` marks the spot; `P` pauses, `R` restarts, `1`–`3` switch scenes.
- Finish a scene for a time bonus and a star rating; best scores and completed scenes are remembered locally.

`main.ts` at the repository root is the make.fun hand-in program: it copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored library in `vendor/makefun-game.ts`. Run it locally with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` (Node 22.18+).

---

<sub>Entered on [make.fun](https://make.fun/?ref=cx95kx62&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
