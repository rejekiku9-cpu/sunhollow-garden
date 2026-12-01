# Sunhollow Garden

A complete, original gardening game for the desktop browser: till, plant, water and harvest
eight made-up crops across four seasons, sell at the market stall, and keep the beds the hero.

Built for the [make.fun bounty best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200).

![Competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/rejekiku9-cpu/sunhollow-garden/rank.svg)
![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/rejekiku9-cpu/sunhollow-garden/reward.svg)

## Play

Serve `game/` with any static HTTP server (`node serve.ts` works) and open `index.html` —
no build step, no network request, everything is a file under `game/`.

## How it plays

- **7×4 beds**, each with its own soil moisture; a dry bed stunts growth and can wither a crop.
- **8 original crops** on different schedules: Dewgrain pays in a day, Goldroot takes five and
  pays best; each prefers one season, planting in season grows at full speed and sells ×1.5.
- **Watering can** (4 charges, refill at the well), rain waters for free, a heat wave dries beds
  faster, snow slows winter crops.
- **Season calendar** with a 4-day forecast on screen, 16 days per season.
- Sleep with **T** to end the day; weeds creep in; sell the basket with **S** or buy seeds at the
  market stall.

## Controls

Mouse clicks act, keys pick tools: `1` hoe, `2` seeds, `3` watering can, `4` hand,
`Q`/`E` cycle the selected seed, `T` sleep, `S` sell.

## Structure

Every file has one job: `world.js` (garden rules), `crops.js` (catalogue), `calendar.js`
(seasons and weather), `render.js` (the beds and sky), `hud.js` (panels), `input.js`
(mouse and keyboard), `audio.js` (WebAudio synth, no samples), `particles.js`, `save.js`,
`main.js` (boot and loop), `shots.js` (the staged screenshot scenes).

`main.ts` hands the game in: it copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the kit's `buildDossier`.

## License

MIT — see [LICENSE](LICENSE).
