# Pocket Rumble

An original retro robot arena fighter for Pocket Arcade and Scriptable. Face five mechanical challengers, read their attack signals, time dodges or guards, and counter while their armor is open. Build charge for a powerful Burst, unlock the circuit, and beat your personal times.

- Left/right dodge, guard, left/right punch and Burst
- Five challengers with distinct silhouettes, attack patterns and timings
- Offline, self-contained canvas art; V1 has no audio
- Career records saved locally in the V2.2 checkpoint format
- Install through Pocket Arcade V2.2 Store, or run the entry in Scriptable directly

Timing: defend near the end of the orange tell meter. Guard handles the arc pulse; dodge the crusher. Strikes against closed armor are blocked. A loss does not erase career records. In-progress bouts are not persisted. Allow a moment for checkpoint polling before closing after a result.

## Development

The committed JS is the self-contained release. Source HTML and engine are in development/ along with the Scriptable wrapper and build/test scripts. Run `node development/build.cjs` and `node development/test.cjs` from the game directory. Device verification is required for the Scriptable WebView safe area, touch controls, save persistence and install/adoption.
