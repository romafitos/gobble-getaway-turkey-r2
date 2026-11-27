# Gobble Getaway

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/romafitos/gobble-getaway-turkey-r2/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/romafitos/gobble-getaway-turkey-r2/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A lit, low-poly 3D escape: one turkey, one farmer with a carving knife, and
three stages between the farmyard and freedom.

Thanksgiving dinner is tonight and the farmer has picked his bird. Run the
1,050 m route through the **Farmyard**, the **Barn** and the **Kitchen** —
over fences, hay and mud, past swinging rakes, barrels and a roaring oven —
and get out the back door before he closes the gap.

## Play

| Action | Keys |
| --- | --- |
| Jump | Space / W / Up |
| Duck | S / Down |
| Ease off / push on | A, D / Left, Right |
| Dash | Shift |
| Hide behind cover | E |
| Pause | P / Esc |
| Mute / restart | M / R |

Mouse works too: click **RUN FOR IT** to start. Three feathers is all the
grace you get; every stage makes the farmer a little faster.

## Run it

```sh
node serve.ts --port 8080   # then open http://localhost:8080
```

The game is plain HTML + ES modules with three.js vendored in `game/vendor/`,
so it runs fully offline from its own files.

## How it's built

- `game/src/play/` — the run: turkey motion, farmer chase, hazards, scoring
- `game/src/render/` — three.js stage: ACES tone mapping, soft shadows,
  key/rim/hemisphere light, a PMREM studio environment for the PBR materials
- `game/src/models/` — the turkey, the farmer and props, built from primitives
- `game/src/ui/` — HUD and title / pause / escape screens
- `main.ts` — the dossier and screenshots for make.fun's judge

MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?ref=qeky27wz&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
