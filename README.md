# LUDO WARS

Classic Ludo for 2 or 4 players. HTML5 + CSS + JavaScript, installable PWA, Hindi + English, sharp square UI, offline after first load.

## Features
- 2-player and 4-player games, vs Computer or Pass & Play on one phone
- Dice animation, token movement, capture, safe cells (start cells and star cells), exact roll to finish, extra turn on 6 / capture / reaching home, three 6s lose the turn
- Win and lose screens, sound effects (generated in the browser) with mute
- Progress saved in localStorage: current game (Continue button), settings, played/won/lost
- Works offline after the first visit (service worker) and can be installed to the home screen

## Files
index.html, style.css, script.js, manifest.json, service-worker.js, assets/ (icons)

## Run locally
Service workers need http(s). In this folder run `python3 -m http.server 8000` and open http://localhost:8000. Opening index.html directly also plays the game, but offline install will not work.

## Host on GitHub Pages
1. Create a repository and upload ALL files and the `assets` folder to the repository root (keep `index.html` at the top level).
2. Settings > Pages > Source: Deploy from a branch > main > / (root) > Save.
3. Open https://YOUR-USERNAME.github.io/REPO-NAME/ on your phone.
4. Chrome menu (three dots) > Install app / Add to Home screen.
All paths are relative, so it works in a repository subfolder.

## Updating after changes
Edit `CACHE` in service-worker.js (for example ludo-wars-v2) so players receive the new files.

## Rules summary
Roll a 6 to leave the yard. Move clockwise, land on an opponent on a non-safe cell to send it home. Each token needs an exact roll to reach the centre. First player to bring all four tokens home wins.


## Human-warrior prototype update
- White-background game screen with blue accents.
- One color-coded chibi-style human character design per player, reused for that player's four Ludo pieces.
- Separate dice control for each active player; only the player whose turn it is can roll.
- Capture reaction overlay and playful synthesized impact/comic sound effect.
- The current character art is a lightweight canvas-drawn prototype. Final detailed character artwork and richer frame-by-frame knockout animation are still to be added.
