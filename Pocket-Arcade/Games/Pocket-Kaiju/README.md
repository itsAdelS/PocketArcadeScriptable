# Pocket Kaiju 1.1.0 — device test
Original isometric destruction/growth arcade. Start tiny, crush smaller city targets automatically on approach, absorb energy to gain tiers and unlock bigger buildings. Smash in an area or fire a directional beam. Destroy enough targets to summon the district guardian. Defeat six guardians; choose mutations between districts. Procedural fictional cities and hovering fictional guardian enemies. Original geometric pixel-style art, no external downloads or music.

## Controls
Touch joystick with independent pointer IDs, Smash and Beam; release/cancel/lost-capture cleanup and pause on blur. Directional beam follows movement. Keyboard arrows/WASD, Space and X. Standard Gamepad API mapping (left stick, D-pad, A smash, X/right shoulder beam, Start pause; menu D-pad and A). iOS controller support depends on the WebView exposing the Gamepad API and requires physical testing.

## Verification on device
- Launch directly and twice from Pocket Arcade. Check safe-area layout and the pause screen.
- Move diagonally, hold two controls at once, lift/cancel the movement finger and ensure movement stops. Check your MCON controller.
- Crush small objects, grow, unlock bigger objects, use Smash and Beam and verify a guardian spawns.
- Defeat guardians, select a mutation, advance through all six districts. Check sprite changes.
- Close with Done after allowing 2 seconds for the checkpoint, relaunch, and continue. Check high score and game-over screen.
- Play offline, landscape and small screens. Verify other games retain saves.

V1.0.1 fixes the immediate-action guardian transition and adds original embedded offline sound effects: stomp, building crumble, beam, and victory roar. Sound can be toggled, and the iOS audio context activates after a touch. Existing soundless 1.0 saves remain compatible. Native dual checkpoints `pocket-kaiju-v1-0.json` and `pocket-kaiju-v1-1.json` save every 1.2 seconds. Stable V2 launcher unchanged; use dedicated test catalog.

Build `node build.cjs`; engine regression tests `node test.cjs`; direct guardian transition regression tests `node transition-test.cjs`.

V1.1.0 doubles the campaign to six districts with Industrial Basin, Frostline Outpost and Reactor Sprawl. Each has distinct buildings, colors, and guardian behavior. Choose balanced Mirefang, heavy Ironback or swift Voltwing for new runs. Existing active runs retain their stats and continue through the expanded campaign as Mirefang; previously completed runs remain complete. Five mutation choices per campaign, same save paths and sound effects.
