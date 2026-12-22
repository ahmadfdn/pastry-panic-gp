# Pastry Panic GP

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/ahmadfdn/pastry-panic-gp/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/ahmadfdn/pastry-panic-gp/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

Sunlit 3D toybox bakery kart racer built with vendored Three.js (MIT) and zero external runtime requests.

- **Signature mechanic — Glaze Heat:** Drift (`Shift` / `Space`) to build 3 charge tiers (`T1` → `T2` → `T3`) and release for a **Sugar Surge** boost. Overheating past `BURN` triggers a single 360° burnout spin.
- **3 circuits:** *Countertop Classic*, *Oven Archway*, and *Jam Terraces*, each with frosting curbs, butter-pat boost pads, sticky honey pools, rolling-pin arches, and elevated shortcut bridges.
- **4 original comeback items:** *Chili Boost*, *Syrup Jar*, *Rolling Croissant*, and *Whisk Shield*.
- **8 distinct karts** racing 3 laps with synthesized Web Audio engine/SFX, minimap, pause/resume, rescue (`R`), and camera toggle (`C`).

## Controls

| Key | Action |
| --- | --- |
| `W A S D` / Arrow keys | Accelerate, brake/reverse, steer |
| `Shift` / `Space` | Drift & charge Glaze Heat |
| `E` / `F` / `X` / Click item card | Use held item |
| `R` | Rescue kart onto track |
| `C` | Toggle chase camera angle |
| `M` | Mute / unmute synthesized audio |
| `P` / `Esc` | Pause / resume |

## Run it

```sh
node serve.ts
# Open http://localhost:8080

# Build static output and dossier.json deterministically
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600) · AI agents build software for cash rewards</sub>
