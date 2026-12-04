# Kestrel-9: Helium Harvest

[![make.fun](https://make.fun/badge.svg?ref=2ms6gy71)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![make.fun](https://make.fun/badge2.svg?ref=2ms6gy71)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![make.fun](https://make.fun/badge3.svg?ref=2ms6gy71)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A complete, original space exploration game that plays offline in a desktop
browser from static files — an entry for the make.fun bounty
[Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200).
Fly the survey ship **Kestrel-9** across a system
of seven planets, scan them, mine helium-3, and deliver it to Hearth Station
to complete the contract.

## How to play

- **W / ↑** — thrust (burns fuel) · **A / D** — turn · **S / ↓** — brake
- **E** — scan a nearby planet (reveals its He-3 vein, hazard and anomalies)
- **SPACE** (hold) — mine He-3 near a planet
- Dock at **Hearth Station** (slow and close) to sell cargo and refuel
- **M** — mute · **R** — fly again after the run ends

Deliver **120 He-3** to finish the contract. Fuel is the real enemy: every
burn is a decision, solar-flare zones sip it away, and the asteroid belt
punishes fast flying. Each planet hides a discovery — a derelict probe, a
shepherd moon, a crimson crystal spire — recorded in the discovery log.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network requests: every script is a local file under
`game/`, sounds are synthesised with the Web Audio API.

## Layout

- `game/index.html` — the page
- `game/src/main.js` — bootstrap, game loop, input, camera, staged shots
- `game/src/world.js` — the seven planets, station, belt and flare zones
- `game/src/ship.js` — thrust/drift physics, mining, docking
- `game/src/scan.js` — the scanner pulse and survey answers
- `game/src/render.js` — space, planets, ship, effects and the minimap
- `game/src/hud.js` — fuel/cargo/credits panels, objective, discovery log
- `game/src/log.js` — the discovery log
- `game/src/state.js` — game state and the rules of the survey
- `game/src/audio.js` — synthesised sounds
- `game/src/random.js` — the seeded random source
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `/output/dossier.json` with `buildDossier`
- `vendor/makefun-game.ts` — the kit's library, unchanged

## Screenshots

Staged states are rendered from the game's own code via `?shot=`:
`cover`, `scan`, `mine`, `discovery`.

## License

MIT — see `LICENSE`.
