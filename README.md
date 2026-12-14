# Ember Lake Angler

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/2380802067-glitch/ember-lake-angler/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/2380802067-glitch/ember-lake-angler/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A cozy, complete fishing game in a single canvas: cast from a lantern-lit dock on a
mountain lake, watch fish shadows gather under your bobber, hook on the bite, and fight
the surge without snapping your line. Fourteen species — from Bluegill to the legendary
Golden Koi — bite differently at dawn, day, dusk and night, in calm, rain and wind.
Sell your catch, upgrade rod, line, lure and boat, fill the angler's journal and chase
a chain of quests. Plain ES modules, no libraries, no network, synthesized WebAudio sound.

## How to run

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. `node main.ts` hands the entry
in (copies `game/` + `screenshots/` to `/output`, or `$MAKEFUN_OUTPUT_DIR`, and writes
`dossier.json`). Add `?seed=N` for a deterministic lake, or
`?shot=title|bite|reel|catch` to stage a scene.

## Controls

| Input | Action |
| --- | --- |
| Hold **Space** / press & hold / touch & hold | Charge cast power (release to throw); hold to reel |
| **← →** or **A / D** | Aim the cast angle |
| **Space** / tap on the **!** | Hook the fish — react fast for a Perfect Hook combo |
| **B** | Tackle shop (keys **1–4** or tap a row to buy) |
| **J** | Angler's journal (species collection) |
| **H** | Help overlay |
| **P** | Pause |
| **M** | Mute / unmute |
| **Esc** | Close panel |

## Features

- **Cast & aim** — oscillating power meter, angle control, wind drift, bobber physics and splash.
- **Bite timing** — fish shadows swim at depth and gather under the bobber; nibbles fake you out,
  then a shrinking ring times your hook. Perfect hooks build a combo worth bonus coins.
- **Reel-in fight** — hold to reel against a tension meter; fish surge and run, stamina drains,
  and maxed tension snaps the line.
- **14 species** with rarity tiers (Common → Legendary), weight, value, depth and time-of-day
  preferences, each hand-drawn on canvas with its own colours and patterns.
- **Living lake** — parallax mountains with snowcaps, pine shore, animated water with sun glitter,
  clouds, birds, stars, a lantern dock, and a full dawn/day/dusk/night cycle.
- **Weather** — calm, rain (fish wake up) and wind (casts bend), changing through the day.
- **Progression** — coins, a 4-track upgrade shop (rod, line, lure, boat), quest chain,
  collection journal with best weights, score and combo tracking.
- **Sound** — fully synthesized WebAudio: cast whoosh, splashes, reel clicks, surge warnings,
  catch jingles that grow with rarity. No audio files.
- Keyboard, mouse and touch; responsive letterboxed canvas; screen-reader status announcements.

## Licence

MIT — see [LICENSE](LICENSE).
