# LUDO WARS

A mobile-first, human-warrior themed Ludo game for 2 or 4 players. Built with HTML5, CSS and JavaScript as an installable PWA, with Hindi and English support.

## Current prototype features
- 2-player and 4-player games, vs Computer or Pass & Play on one phone
- Dice animation, token movement, capture, safe cells, exact roll to finish, extra turn rules
- White-background interface and four consistent team warriors with distinct red, green, blue and yellow silhouettes, armour and headgear
- Separate dice controls for each player; only the active player can roll
- Pause and resume during a match without losing the current dice/turn phase; interrupted token animations roll back safely
- Capture tumble animation with separate synthesized impact, comic-laugh and return-home sound cues; mute setting included
- Shared movement-rules module with automated tests for home exit, exact finish, safe cells, track wraparound and captures
- Progress saved locally; Continue game, settings and stats
- Offline support after the first successful load; installable from a supported browser

## Important status
The four team-specific human-warrior designs and capture effects are still canvas-drawn prototypes, not final illustrated character assets or recorded voice performances. The comic laugh is synthesized with Web Audio, not a recorded human laugh. Core movement rules now have automated Node tests; full browser/device playtesting is still pending. This repository is a web/PWA build; a signed Android APK has not yet been produced or verified.

## Files
index.html, style.css, script.js, game-rules.js, tests/, manifest.json, service-worker.js, assets/ (icons)

## Run locally
Run `python3 -m http.server 8000` in this folder and open http://localhost:8000. Service workers and installation require HTTP(S).

## Host on GitHub Pages
In repository Settings > Pages, select Deploy from a branch, choose `main` and `/(root)`. Open the resulting Pages URL on a phone and use the browser menu to install the app.

## Rules summary
Roll a 6 to leave the yard. Move clockwise, land on an opponent on a non-safe cell to send it home. Each piece needs an exact roll to reach the centre. First player to bring all four pieces home wins.

## Updating
The service-worker cache version is maintained in `service-worker.js`; increment it when shipping new assets.