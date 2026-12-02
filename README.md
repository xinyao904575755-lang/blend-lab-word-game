# Blend Lab

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xinyao904575755-lang/blend-lab-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xinyao904575755-lang/blend-lab-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original portmanteau word game for the make.fun **Build a Word Game People
Want to Play** bounty. Two words go into the flask, one blended word comes
out: read the definition clue, look at the two source words, and type the
blend — breakfast + lunch is brunch, smoke + fog is smog. Twelve rounds a
game from a shuffled deck of sixteen blends, twenty seconds a round, two
tries per blend. A correct guess reveals the fusion (`sm + og = smog`); a
wrong first guess earns a hint (first letter + length); a second wrong guess
or a timeout reveals the answer. Score rewards speed and streaks. No network
requests: it plays offline from static files in a desktop browser.

## Play

Serve `game/` with any static server (or `node serve.ts`, then open
http://localhost:8080) and play:

- Type the blended word and press **Enter** (or click **Fuse**)
- **N** next round after a reveal, **R** restart from the results screen
- Mouse: click **Start Brewing** and **Fuse** on screen

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `game/index.html` — the page (no external loads)
- `game/src/blends.js` — the deck: sixteen verified blends with fusion splits
- `game/src/scoring.js` — points, time bonus, streak bonus, accuracy, verdict
- `game/src/state.js` — the game state machine (rounds, tries, timer, streak)
- `game/src/render.js` — all three screens: start, play, results
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — the staged screenshot scenes (`?shot=start|play|end`)
- `game/src/main.js` — boot and timer loop
- `game/src/random.js` — seeded RNG for the shuffled deck
- `screenshots/` — three real renders of the game's own code:
  `1-start.png` (how to play), `2-play.png` (a blend answered correctly),
  `3-end.png` (results with score and best blends)

## Check it

```sh
node serve.ts --port 8080   # then open http://localhost:8080
```

`?shot=start|play|end` stages the three screenshot scenes deterministically
through the real state machine.

## License

MIT — see `LICENSE`.
