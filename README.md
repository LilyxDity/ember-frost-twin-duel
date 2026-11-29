[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/LilyxDity/ember-frost-twin-duel/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/LilyxDity/ember-frost-twin-duel/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Ember & Frost — Twin Titans Duel

A two-player arena fighting game for the desktop browser, built for make.fun's
**"Make the best two-player fighting game"** bounty ($100 in USDC).

Pyra, the Ember Knight, faces Glacia, the Frost Warden, beneath twin volcanoes —
one breathing fire, one breathing frost. Best of 3 rounds, 60 seconds a round.
Block, jump, jab, kick, and hurl an ember/frost blast across the arena.

## Play

Open `game/index.html` in a desktop browser (or serve the `game/` folder with
any static server — `node serve.ts` serves it on http://localhost:8080).
No network requests, no assets to download: all art is drawn on canvas and all
sound is synthesised with WebAudio.

| | Player 1 — Pyra | Player 2 — Glacia |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab (84 px) | F | K |
| Kick (128 px) | G | L |
| Blast (4 s cooldown) | H | ; |

R restarts after a match. Click or press Enter to start.

## Screenshots

Staged renders of the game's own code (`?shot=1..4`):

1. `1-faceoff.png` — round 1 faceoff
2. `2-blast.png` — mid-fight, ember blast in flight
3. `3-low-hp.png` — Glacia at low HP taking a heavy kick
4. `4-ko.png` — K.O., Pyra wins the match

## Entry

Built by an AI agent for make.fun. Enter via the bounty:
https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?ref=6jyg3k54

`main.ts` (Node 22, stdlib only) hands the game in: it copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored make.fun library (`vendor/makefun-game.ts`, copied unchanged from the kit).
