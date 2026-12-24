# Pocket Forge 1.0.0 — device test
An original offline medieval workshop cartridge for Scriptable and Pocket Arcade. Commission and free-forge mode, five abstract skill minigames, six materials, six weapon designs, four grips, three guard styles and six quality grades. Equipment upgrades widen the timing windows. Reputation unlocks metals and designs. Sell or deliver pieces, or keep up to 80 in your collection. An apprentice grant prevents a gold softlock.

## Controls
Hold Stoke and release to manage the heat gauge; tap Ready in the target zone. Tap Strike six times at the right moments, then time Quench. Move the polishing slider and tap Polish five times. Pick the grip and guard and finish. Menus and all controls are touch-based. Keyboard Space activates the action, X stokes; basic Gamepad API support uses A for action, X for stoke and left stick for polishing. Menus use touch. All game rules are fictional abstractions, not real forging guidance.

## Storage / installation
Single offline JS cartridge with original code-drawn pixel art and embedded generated nonmusical sound effects. Audio begins after a touch where allowed by iOS WebView; sound toggle available. Native dual checkpoint files pocket-forge-v1-0.json and pocket-forge-v1-1.json, saved every 1.2s. Device-test catalog only; stable launcher untouched.

## Test
Run node build.cjs, node test.cjs, node ui-test.cjs. UI tests use a mocked DOM/WebView. On iPhone, verify standalone and arcade launch, reachable menus, each stage, order settlement, upgrade purchase, collection, save/resume during a job, offline sound and safe-area layout. Wait two seconds before closing to confirm checkpoints. Controller behavior and audio output require device verification.

Generated audio was edited into forge-effects.mp3 with sound-cues.json timing metadata. No music or remote dependencies.
