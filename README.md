# ember-deck

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Hardybooom/ember-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Hardybooom/ember-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Ember Deck — Ashes of Cindervault is a roguelike deckbuilder about Pyra, last ember acolyte of the Ashen Order, climbing a living volcano with a deck of fire-jutsu cards. Every run is a fresh branching map of nine floors — battles, elites, rest sites, shops and treasure rooms — ending at the summit against Cindervault, the Sleeping Caldera. Combat is turn-based: 3 energy a turn, a five-card hand, Block that absorbs the blow you can see coming, and enemies that telegraph their intent (attack, multi-hit, defend, buff, weaken, burn) before they act, so every turn is a small plan. Win a fight and draft one of three new cards; rest to heal or upgrade a card; spend gold at the Ash Peddler; collect relics that bend the rules. Twenty-one original cards (attacks, skills and powers built around Burn, Weak, Vulnerable and Strength), nine enemy kinds, seven relics, and a boss with 150 HP. All art is procedural SVG drawn in code and every sound is synthesised with WebAudio — a handful of static files, no network requests, playable with keyboard (1–9, E) and mouse.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

To hand the entry in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json` with the vendored make.fun library. The game needs no build step: any static file server pointed at `game/` works. Add `?seed=N` to replay a fixed run, or `?shot=combat|map|reward|boss&seed=7` to stage the screenshot scenes.

## How it plays

- **Map:** nine floors of branching rooms; pick a glowing reachable room each step. Battles pay gold, elites drop relics, rest sites heal 30% or upgrade a card, the shop sells cards, a relic and card removal, and every path ends at the boss.
- **Combat:** draw 5, spend 3 energy, then end your turn and watch the intents you read play out. Burn ticks at turn start, Weak cuts damage by a quarter, Vulnerable raises it by half, Strength adds per hit — Twin Flames and Ember Flurry love Strength, Wildfire loves a crowded field.
- **Deckbuilding:** after each victory choose 1 of 3 cards (or skip to stay lean). Powers like Living Flame and Pyre Heart reshape a run; exhaust cards like Phoenix Rising save you exactly once.
- **Run structure:** 72 HP, death ends the run, and the mountain reshapes: map, encounters, rewards and shop stock are all seeded, so `?seed=N` replays a climb exactly.

---
<sub>Entered on [make.fun](https://make.fun/?ref=5kwz4r49&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
