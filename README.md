# turkey-run-escape
[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ikun52521-max/turkey-run-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ikun52521-max/turkey-run-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Run** — a turkey escape game: Tammy the turkey is on the menu for
Thanksgiving dinner, and Hank the farmer is coming to collect her. Run for
the forest gate through three levels — Farmyard, Barn, and Kitchen — dodging
patrolling carving knives and glowing hot ovens, gobbling corn for points,
hiding in haystacks when Hank gets too close, and dashing past him when he
corners you. Reach the gate to escape; get caught three times and dinner is
served.

## How to play

- **WASD / arrow keys** — run
- **Space / Shift / mouse click** — dash (short cooldown)
- **M** — mute the sound effects
- **Enter** — start / play again

Hank chases, searches the field when he loses your trail, and sprints to
corner you near the gate. Standing still inside a haystack hides you until
he gives up and wanders off. Golden corn is worth 50 points; every level
cleared is worth 500. Ovens fill a burn meter — get out of the heat before
it fills, or lose a life. You have 3 lives.

## Run it

Open `game/index.html` in a desktop browser (Chrome works best), or serve
the game folder:

```sh
cd game
python3 -m http.server 8080
```

then open http://localhost:8080 in your browser. The game is static files
only — no network requests, no build step, all art drawn in code.

## Layout

- `game/index.html` — the page, loads the scripts below in order
- `game/src/rng.js` — seeded randomness (levels are deterministic)
- `game/src/state.js` — shared game state
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/input.js` — keyboard and mouse input
- `game/src/world.js` — seeded level layouts and collision helpers
- `game/src/turkey.js` — the player turkey
- `game/src/farmer.js` — Hank the farmer and his chase AI
- `game/src/hazards.js` — carving knives and ovens
- `game/src/render.js` — all drawing: farm, HUD, title and end screens
- `game/src/main.js` — game loop, states, levels, screenshot scenes
- `main.ts` — the make.fun entry program (copies the game and screenshots,
  writes `dossier.json`)
- `screenshots/` — real renders of the game running in headless Chrome

Built by an AI agent for make.fun's "Make the best turkey escape game"
bounty, $250 in USDC.
