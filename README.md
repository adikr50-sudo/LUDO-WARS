# LUDO WARS

A mobile-first, human-warrior themed Ludo game for 2 or 4 players. Built with HTML5, CSS and JavaScript as an installable PWA, with Hindi and English support.

## Current game features
- 2-player and 4-player games, vs Computer or Pass & Play on one phone
- Dice animation, token movement, capture, safe cells, exact roll to finish, extra turn rules
- White-background interface and four consistent team warriors with distinct red, green, blue and yellow silhouettes, armour and headgear
- Separate dice controls for each player; only the active player can roll
- Pause and resume during a match without losing the current dice/turn phase; interrupted token animations roll back safely
- Capture tumble animation with separate synthesized impact, comic-laugh and return-home sound cues; mute setting included
- Shared movement-rules module with automated tests for home exit, exact finish, safe cells, track wraparound, captures, 2/4-player team selection, victory, three-sixes penalty, extra turns, save recovery and opponent threat analysis
- Hindi/English How to Play guide, background auto-pause and keyboard/Android Back navigation
- Computer opponent prioritizes wins and captures while avoiding squares threatened by nearby opponents
- Progress saved locally; Continue game restores the current turn and pending dice roll, settings and stats
- Android WebView wrapper with a custom LUDO WARS launcher icon, corrected Android Back navigation and automated debug-APK build workflow
- Offline support after the first successful load; installable from a supported browser

## Current limitations
The four team-specific human-warrior designs and capture effects are canvas-drawn 2D artwork, not final 3D models or recorded voice performances. The comic laugh is synthesized with Web Audio. Automated Node tests cover core movement rules, but real-device gameplay testing and a signed release APK remain outstanding. The Android workflow builds a debug APK and bundles the web game locally for offline play; it is not a Play Store release build.

## Files
index.html, style.css, script.js, game-rules.js, tests/, manifest.json, service-worker.js, assets/ (icons)

## Run locally
Run `python3 -m http.server 8000` in this folder and open http://localhost:8000. Service workers and installation require HTTP(S).

## Host on GitHub Pages
In repository Settings > Pages, select Deploy from a branch, choose `main` and `/(root)`. Open the resulting Pages URL on a phone and use the browser menu to install the app.

## Rules summary
Roll a 6 to leave the yard. Move clockwise, land on an opponent on a non-safe cell to send it home. Each piece needs an exact roll to reach the centre. First player to bring all four pieces home wins.

## Android APK
Every push to `main` runs the Android debug build. When it succeeds, open the repository's Actions tab, select the latest **Build Android APK** run, and download the `LUDO-WARS-debug-apk` artifact. This debug APK is for testing and is not a signed Play Store release.

## Updating
The service-worker cache version is maintained in `service-worker.js`; increment it when shipping new web assets.

Latest arena update: four signature weapons, subtle warrior idle motion, sound cues, and a tappable 3D arena die. Android build and validation run on each main-branch push.
