# Pocket Chess

**Think. Move. Conquer.**

An offline, original 3D tabletop chess club for Scriptable, using procedural pieces, a bundled Three.js renderer and a complete standard chess move library.

## Play

- Classic: play White, Black, or a random side against four CPU levels.
- Local: pass and play; optional automatic board rotation.
- Speed: Bullet, Blitz, Rapid and custom clocks, against CPU or a second player. Clock increments are applied after moves; clocks pause outside the active game.
- Grandmaster Ladder: win against successive CPU opponents.
- Practice: play both sides and undo moves.
- Daily Challenge: one date-selected mate-in-one puzzle from a small four-position starter library.

Tap a piece and a highlighted square to move. Promotions allow queen, rook, bishop or knight. View switches between angled and overhead cameras. FLIP changes the viewing side. Captures and moves are displayed alongside the board. Standard castling, en passant, check, mate, stalemate and common draw conditions are supported. For this arcade version, threefold repetition and the fifty-move rule resolve automatically. Timeout draws use an approximate mating-material check.

## Opponents

Beginner, Intermediate, Advanced and Grandmaster are increasingly demanding search profiles with decreasing random errors. The displayed target rating bands are aspirations, not benchmarked or certified Elo. The custom alpha-beta engine searches iteratively with a time budget; it is not equivalent to a rated grandmaster or Stockfish. On devices without a usable worker the search is time-capped on the main thread. Club rating is a local progress metric, not an official rating.

## Collection

Earn credits through completed matches and daily challenges. Unlock wood, frosted glass, porcelain, retro plastic, ebony/ivory colors and metal piece sets, plus eight board finishes. The glass style is translucent material shading rather than optical refraction. Synthesized movement and capture cues vary by material. All unlockables are cosmetic and there are no purchases.

Three.js is bundled; if WebGL is unavailable an interactive 2D board is used. Small, medium and large Home Screen widgets show rating, career record and/or the saved board. All records are local and the script uses alternating checkpoint files.

## Install

1. Open [pocketChess.js](pocketChess.js) and copy/import the entire raw file into Scriptable.
2. Name the script **Pocket Chess** and run. No downloads are required during gameplay.
3. Update [Pocket Arcade](../../pocketArcade.js) to recognize Pocket Chess automatically, or add the script manually using SELECT.
4. Add any Scriptable Home Screen widget and select Pocket Chess to launch the game.

## V1.1 visibility update

The angled camera is steeper (about 64° down toward the board) for better near-row visibility. Legal-move dots are larger and use contrasting espresso or warm gold based on the square color; capture targets use outlined rings. The overhead view and existing saves are unchanged.

## Development

```sh
node build.cjs
node tests/rules.cjs
node tests/ui.cjs
node tests/renderer.cjs
node tests/startup.cjs
```

The build embeds the pinned third-party libraries and license notices. The vendored chess.js source is unmodified; the build strips module export keywords and exposes internal make/undo functions for the CPU search. Third-party code: [chess.js v0.13.4](https://github.com/jhlywa/chess.js/tree/v0.13.4) (notice in source), [Three.js r160](https://github.com/mrdoob/three.js/tree/r160) ([MIT notice](vendor/THREE-LICENSE.txt)). The tests exercise move generation, special moves, clock and persistence logic, legal CPU moves, fallback UI, and 3D geometry using a mock renderer. Physical iPhone rendering and audio are pending playtest.

Part of the [Pocket Arcade collection](../../README.md).
