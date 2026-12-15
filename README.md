# twin-conservatory-20261215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Kkajasd/twin-conservatory-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Kkajasd/twin-conservatory-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**The Twin Conservatory** — a spot-the-difference hunt across three hand-drawn
scenes: a glasshouse at golden hour (10 differences), a lantern-lit night
market (11) and a harbour at dusk (12). Two near-identical pictures sit side
by side; click either one where the twins differ and a numbered marker rings
the find on both panels while the counter ticks down how many remain.
Streak bonuses, a pulsing hint ring, mistake penalties, par times, star
ratings and synthesized WebAudio chimes — all in plain static files with no
network requests and no libraries.

Play with mouse or keyboard: arrow keys steer a reticle (with a ghost ring
mirrored on the twin picture), Enter marks, Tab switches panel, H asks for a
hint, P pauses, M mutes, R restarts, 1–3 jump between unlocked scenes.

## Run it

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080 in desktop Chrome
```

Hand-in (copies `game/` and `screenshots/` to the output dir and writes the
dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
