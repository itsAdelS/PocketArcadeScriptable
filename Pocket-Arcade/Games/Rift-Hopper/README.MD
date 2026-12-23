# Rift Hopper

Run. Jump. Repeat.

Rift Hopper is a minimalist endless runner featuring an
adorable pixel-art robot navigating an unforgiving alien
landscape filled with signal pylons and lunar debris.

As your distance increases, so does your speed. Time your
jumps carefully and see how far you can travel before
crashing.

## Features

- Classic monochromatic handheld-inspired graphics
- Simple one-touch jumping controls
- Randomly generated obstacles
- Increasing speed and difficulty
- Personal high-score tracking
- Instant restarts
- Fully offline gameplay

## How to Play

Tap the screen to begin your run. Tap again to jump over
obstacles. Survive for as long as possible and try to beat
your personal best.

Keyboard controls are also supported:
Space, Up Arrow, or Enter.

## Script Name

Rift Hopper

Part of the Pocket Arcade collection.

## Museum integration

The updated script mirrors its personal best to a dedicated local museum record. Run Rift Hopper at least once, then refresh [Pocket Museum](../../Museum/README.md). The original WebView best is imported if available, and new best scores are exported automatically.

## V1.1 startup fix

The runner loads a local HTML document and displays its first frame before native score polling. It falls back to the HTML loader if file loading fails. The existing museum checkpoint is imported inline, higher scores are retained, and corrupt checkpoint files are not overwritten. A pre-museum score stored only in a different WebView storage origin may not be visible to the new loader.

Regression test: `node tests/startup.cjs` (Node mock of Scriptable and the canvas; physical iPhone testing is still required).
