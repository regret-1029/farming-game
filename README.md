# 🌻 Amberfield Farm

[![make.fun](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/c/best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/regret-1029/farming-game/rank.svg)](https://make.fun/c/best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/regret-1029/farming-game/reward.svg)](https://make.fun/c/best-farming-game-20261210-0800)

A tiny original farming game for the make.fun bounty
[best-farming-game-20261210-0800](https://make.fun/c/best-farming-game-20261210-0800).
Vanilla JavaScript, one canvas, no libraries, no network requests, no build step —
open `game/index.html` in a desktop browser and play.

## The game

You are **Mara**, a farmer on Amberfield Farm. Till the soil, plant seeds, water
them, harvest at maturity, and sell the harvest at the Market stall. Chickens
**Pip, Saffron and Mochi** wander the coop yard and lay an egg each per day.

- **4 crops** — Sunpetal Radish (2 days), Golden Wheat (3), Amber Pumpkin (4),
  Moonberry (5). A crop grows one stage per day **only if watered that day**.
- **Calendar** — Spring, Summer, Autumn, 10 days each, then the year wraps.
  The crop of the season sells for **+50%** (★ in the HUD).
- **Weather** — Sunny 70% / Rainy 30%. Rain waters every planted plot for free.
- **Animals** — 3 chickens, 1 egg each per day; click a chicken or the egg
  basket to collect. Eggs sell for 8 coins each.
- **Upgrades** — North Field (120 coins, 16 more plots), Copper Watering Can
  (90, waters a plot and its neighbours), Sturdy Boots (60, +35% walk speed).
- **Goal** — earn 500 coins before Autumn ends. A soft goal; the farm keeps
  going after it.
- **Day loop** — one day lasts 75 seconds, or press Enter / End Day. A summary
  shows what grew, what the chickens laid, and tomorrow's weather.
- **Sound** — everything is synthesised with WebAudio (plucks, splashes,
  chimes, coin clinks, a gentle pentatonic loop). M to mute.

## Controls

| Action | Input |
| --- | --- |
| Move | WASD / arrow keys, or click a spot to walk there |
| Tools | 1 Hoe · 2 Seeds · 3 Watering Can · 4 Basket (or click the toolbar) |
| Choose seed | Click a seed button, or Q to cycle |
| Act on a plot | Click it with the selected tool |
| Market stall | Click the stall, or B |
| End day | Enter, or the End Day button |
| Collect eggs | Click a chicken or the egg basket |
| Mute | M |
| Pause | P |

## Run it locally

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Or open `game/index.html` directly from disk. For the staged screenshot
scenes, open `game/index.html?shot=1` (cover), `?shot=2` (planting),
`?shot=3` (harvest) or `?shot=4` (autumn).

## Layout

- `game/index.html` — canvas + HUD DOM, loads the scripts as a classic chain
- `game/src/config.js` — crops, prices, upgrades, tuning constants
- `game/src/random.js` — mulberry32 seeded RNG (deterministic weather/chickens)
- `game/src/audio.js` — SoundBank: synthesised effects + melody loop + mute
- `game/src/world.js` — field grid, planting/watering/growth, weather, seasons
- `game/src/animals.js` — chickens, wandering, egg laying, egg collection
- `game/src/shop.js` — inventory, coins, shop catalogue, upgrades, selling
- `game/src/input.js` — keyboard + mouse, tool selection, plot picking
- `game/src/render.js` — all canvas drawing: field, crops, farmer, buildings
- `game/src/main.js` — game state, loop, day timer, wiring
- `game/src/shots.js` — screenshot scenes (`?shot=1..4` stages the farm)
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json`
- `serve.ts` — tiny static server for local play-testing
- `screenshots/` — 4 real renders of the game (1280×800)

## Screenshots

1. `1-cover.jpg` — busy mid-day farm, crops at all four stages, Mara mid-swing
2. `2-planting.jpg` — planting and watering a fresh row
3. `3-harvest.jpg` — mature pumpkins and moonberries, egg basket full
4. `4-autumn.jpg` — Autumn sunset, North Field unlocked, copper can in hand

## License

MIT — see `LICENSE`.
