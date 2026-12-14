# Dawnlight Angler — One Lake, One Morning

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/lujianjun1978730/fishing-game-20261214/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/lujianjun1978730/fishing-game-20261214/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

An entry for the make.fun bounty [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200).

You have one morning on Dawnlight Lake, from first light at 06:00 to noon.
Aim from the dock, charge your cast, and choose your water: the shallows are
full of easy Reed Minnows and Sunperch, but the deep middle hides Pearl Koi,
Lantern Eels and the legendary Golden Dawnfish. When the bobber dips and the
**!** pops, hook fast — then reel with care, holding to gain line and easing
off before the tension snaps it, while the fish lunges against you. Every
catch is counted in the catch log with its weight and worth; at noon (or
whenever you press **E**) the dock fish shop buys the whole morning and
grades your day. Reach 400 coins for an A.

## How to play

- **Mouse** aims the rod; **hold Space or mouse** to charge the cast, release to throw.
- **Space / click** the instant the bite **!** appears to hook the fish.
- **Hold** to reel in, **release** to ease off — keep line tension in the green zone.
  Too much tension snaps the line; too little and the fish shakes the hook.
- **E** sells the day at the fish shop · **H** help · **M** mute · **R** new morning.
- Arrow keys / **A** / **D** nudge the aim for keyboard-only play.

Eight original species, each with its own colours, pattern, fight and price.
All art is drawn in code and all sound is synthesized with WebAudio — the
game is static files with no network requests and no external assets.

## Run it

```sh
node serve.ts          # serves game/ — open the printed address
```

Or serve `game/` with any static file server and open `game/index.html`.
Deterministic screenshot presets: `?shot=cover|start|play|catch|end&seed=N`.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library, copied unchanged from the kit.

## Layout

- `game/index.html`, `game/styles.css` — the page shell
- `game/src/world.js` — game state and rules (cast, bite, reel, log, shop)
- `game/src/render.js` — canvas art: dawn lake, dock, angler, fish, HUD, panels
- `game/src/species.js` — the eight fish of Dawnlight Lake
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/shots.js` — deterministic screenshot presets
- `game/src/random.js` — seeded RNG (`?seed=N` is the same lake every time)
- `screenshots/` — real renders of the game (cover first)
- `shots.json` — which preset each screenshot was taken from

MIT licensed; see `LICENSE`.
