[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/gunawanp-ux/arcade-game-20261202/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/gunawanp-ux/arcade-game-20261202/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# Emberfall — Lantern Keeper

An original arcade game for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

You are a lantern keeper on a cold night hill. Embers fall from the sky — catch
them in your lantern. Cinders fall too — one burst in your lantern costs a
lantern. Sunshards are rare and worth 50. Frost slows the sky for a few seconds.
Hearts relight a lost lantern. Every wave falls faster and thicker; chain
catches without a miss to raise your combo multiplier up to x5.

## How to play

- **Move:** ← → or A / D, or steer with the mouse
- **Start / restart:** Enter or click (R on the game-over screen)
- **Pause:** P or Esc — **Mute:** M
- **Goal:** catch embers, dodge cinders, survive as many waves as you can

The HUD shows your score at the top, your lanterns (lives) in the top-left
corner, and the wave number at the top-right. The game-over screen shows your
final score and your best score.

## Run it

No build step, no network — plain static files:

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/` — the game itself: `index.html` plus one clear job per file under `src/`
  (`config`, `random`, `audio`, `input`, `entities`, `world`, `render`, `shots`, `main`)
- `screenshots/` — real renders of the game's own code in a browser
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
