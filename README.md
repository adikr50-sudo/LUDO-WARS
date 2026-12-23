# LUDO LEGENDS

A mobile-first, human-warrior themed Ludo game for 2 or 4 players. Built with HTML5, CSS and JavaScript as an installable PWA, with Hindi and English support.

## Current prototype features
- 2-player and 4-player games, vs Computer or Pass & Play on one phone
- Dice animation, token movement, capture, safe cells, exact roll to finish, extra turn rules
- White-background interface and four color-coded warrior character designs
- Separate dice controls for each player; only the active player can roll
- Capture reaction overlay and generated comic sound effects with mute setting
- Progress saved locally; Continue game, settings and stats
- Offline support after the first successful load; installable from a supported browser

## Important status
The human-warrior artwork and capture effects are currently canvas-drawn prototype implementations, not final illustrated character assets or a polished frame-by-frame animation. This repository is a web/PWA build; a signed Android APK has not yet been produced or verified.

## Files
index.html, style.css, script.js, manifest.json, service-worker.js, assets/ (icons)

## Run locally
Run `python3 -m http.server 8000` in this folder and open http://localhost:8000. Service workers and installation require HTTP(S).

## Host on GitHub Pages
In repository Settings > Pages, select Deploy from a branch, choose `main` and `/(root)`. Open the resulting Pages URL on a phone and use the browser menu to install the app.

## Rules summary
Roll a 6 to leave the yard. Move clockwise, land on an opponent on a non-safe cell to send it home. Each piece needs an exact roll to reach the centre. First player to bring all four pieces home wins.

## Updating
The service-worker cache version is maintained in `service-worker.js`; increment it when shipping new assets.