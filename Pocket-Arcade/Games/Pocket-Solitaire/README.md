# Pocket Solitaire 1.1.0 — Clockwork Solitaire
A self-contained, offline Scriptable cartridge. Klondike draw one/three and Spider one/two/four suits, and Clockwork Solitaire; tap or drag, hints, 25-step undo, deterministic daily deals, per-mode resumes, win records, and win-unlocked cosmetics. No external runtime or assets. Card effects/audio are not included in this build.

## 1.1.0 Clockwork Solitaire
Thirteen piles of four cards each. Tap the centre pile to reveal a card, tap its matching hour to place it face up, then tap that pile to draw the next card. Ace is 1, jack is 11, queen is 12, and kings go in the centre. The fourth king ends the deal: victory requires all 52 cards placed. Wrong piles cannot be used. The mode supports daily deals, hints, undo during play, and resume including a card in hand. Completed deals end permanently. All previous games, cosmetics, and records remain compatible.

## 1.0.1 layout fix
All game controls are in a bottom dock. The board and modal panels reserve the iOS safe area plus native Scriptable chrome, including a fallback when safe-area values are zero. The board scrolls in smaller/landscape views. No engine, save schema, or save path changes.

## Test on iPhone
- Import `pocketSolitaire.js` as a standalone script, or add the test catalog URL via V2 Cartridge Store → Sources. Refresh, install, and approve on first run. The stable launcher is unchanged.
- Open each of the six modes, deal from stock, undo, move a card by tap/select and by dragging, and check hints.
- Klondike: alternate colors, kings only in empty columns, ascending suit foundations; recycle stock in order.
- Spider: descending rank placement, same-suit movable sequences, no stock deal on an empty column, completed runs removed.
- Choose a different mode and return: original deal remains. Close with Done, allowing at least one second for the last save, then relaunch. Check records, daily deal and themes.
- Test two consecutive arcade launches. Try offline mode and direct launch. Main and the official store stay unchanged until device validation.

Native local checkpoint filenames: `pocket-solitaire-v1-0.json` and `pocket-solitaire-v1-1.json`. Both invalid saves are preserved and reported, not reset. New games replace the current mode only. A last action immediately before exit may not reach the 400 ms poll; verify save continuity on device.

Build: `node build.cjs`. Engine tests: `node test.cjs`. Mock WebView Clockwork regression: `node clock-ui-test.cjs` after building. Browser smoke test (if Playwright and Chromium installed): `node ui-test.cjs`.
