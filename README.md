# Lanternfall — a roguelike deckbuilder

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/arvanstia/lanternfall/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/arvanstia/lanternfall/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

The tower went dark floor by floor. You carry the last lantern, a deck of
paper cards, and eight floors of things that want the light.

**Lanternfall** is an original roguelike deckbuilder that runs in desktop
Chrome from plain static files — no build step, no network, no libraries.

## How to play

- **Choose your road** on a branching map of eight floors: battles, elites,
  mysteries, rests and shops, all visible before you commit. The Last Keeper
  waits at the top.
- **Play cards with Energy** — draw 5, gain 3 Energy each turn. Click a card
  to play it on the targeted enemy, click an enemy to retarget, keys `1–9`
  play cards, `E` ends your turn, `Tab` cycles targets.
- **Read enemy intents** — the banner above each enemy shows exactly what it
  will do next, so every turn is a plan, not a guess.
- **Build a family**: 🔥 Ember stacks and detonates Burn, ◆ Glass draws and
  cycles cheap cards, ♣ Thorn turns Block into damage, ◎ Echo retains and
  plays cards twice. Rewards, shops, rests and relics grow the deck each run.
- Every run is seeded; defeat the Last Keeper to relight the tower.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server.

## Layout

- `game/index.html`, `game/style.css` — page and look
- `game/src/cards.js` — the card library and its four families
- `game/src/enemies.js` — foes and their readable intent cycles
- `game/src/map.js` — branching run-map generation
- `game/src/combat.js` — turn engine: energy, statuses, combos
- `game/src/render.js` — cards, enemies and intent banners as HTML
- `game/src/audio.js` — synthesized sound effects, no audio files
- `game/src/main.js` — run flow, screens, input, screenshot staging
- `main.ts` — entry hand-in: copies `game/` and `screenshots/` to the output
  and writes `dossier.json` with the kit's `vendor/makefun-game.ts`

MIT licensed. All names, art (emoji/CSS), sounds (synthesized) and mechanics
are original to this entry.
