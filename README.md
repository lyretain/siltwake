# Siltwake

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/lyretain/siltwake/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/lyretain/siltwake/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open-world survey of the inland silt sea. Trim the reed-sail, glide from the dunes, dredge sunken wrecks, race wind-ring trials, rest at campfires, pulse the echo sonar, carry harbor contracts, wake the wind-chimes, and chart every biome on foot or aboard the skiff *Kestrel*.

The game is static files under `game/`. It plays offline in desktop Chrome with keyboard and mouse, and makes no network request.

## Play

```
node serve.ts
```

Open http://localhost:8080

| Input | Action |
| --- | --- |
| WASD / arrows | Move or steer |
| Mouse | Look / orbit camera |
| Q / R | Trim the reed-sail |
| Shift / Space | Sprint or jump on foot; hold Space mid-air to glide; Silt-Boost aboard *Kestrel* |
| G | Deploy the reed-wing glider from a dune or thermal |
| X | Drop a dredge line and haul sunken relics |
| C | Echo sonar pulse |
| B | Rest at a campfire and turn the sky |
| E | Talk, align a pylon, gather, wake a lantern, rest, sample, fit an upgrade |
| F | Mount or dismount the skiff |
| M / Tab | Survey chart |
| L | Surveyor logbook, Field Codex and Kestrel fittings |
| Esc | Pause and settings |
| U | Mute or unmute the soundscape |
| Click | Confirm menus, set a map waypoint |

## Hand-in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` and writes `dossier.json`.
