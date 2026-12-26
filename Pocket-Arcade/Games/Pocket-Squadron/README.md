# Pocket Squadron — Operation Breakwater
Development cartridge v0.1.1. Original offline vertical scrolling shooter for Pocket Arcade.

## Test sortie
Select Falcon, Wraith or Titan, then Cadet, Ace or Veteran difficulty. Drag to move; guns fire automatically. The special button recharges over time. Collect P (weapon level), E (special energy), S (shield), and + (repair). Destroy all six Leviathan components to expose the reactor. Each destroyed component disables its attack. Clear the reactor to finish the sortie.

Arrow keys or WASD move; Space triggers special; Escape pauses. Bluetooth gamepad: left stick moves, A activates special, Start pauses (WebView Gamepad API availability varies on iOS).

## Progression
Local best score by aircraft, flight count, clears, fastest clear, and best rank are stored in the official V2.2 two-slot save format. Saves checkpoint every 3 seconds and on pause/results. This development build records progress, not resumable mid-flight state. All three test aircraft are available immediately. No network required after installation. Sound effects are original synthesized effects, toggleable in the header; no soundtrack yet.

## v0.1.1
Reserves room for Scriptable’s native Share/Done toolbar above the game and adapts the playfield to available safe-area height. Gameplay and saves are unchanged.

## Testing
Install from the feature branch test catalog in the V2.2 Store. Do not merge or publish to the official catalog before iPhone testing. The final 12-aircraft, 15-mission campaign, unlocks, survival and boss rush are not included in this first test. Test standalone and host launches, two consecutive launches, cancellation, pause, save continuity, controller input, frame rate, difficulty and the boss components on device.
