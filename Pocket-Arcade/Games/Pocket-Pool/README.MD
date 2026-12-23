# Pocket Pool

Break. Aim. Sink.

A retro, offline 8-ball billiards game for Scriptable on iOS, with touch aiming, pass-and-play multiplayer, CPU opponents and a cosmetic pro shop.

## Play modes

- **Quick Play:** play against Easy, Normal, Hard or Expert CPU. Hard and Expert evaluate direct and bank shots; difficulty adjusts aim and power error.
- **Two Player:** share the device. The game displays a handoff screen when the turn changes.
- **Arcade Ladder:** defeat four CPU opponents in increasing difficulty to unlock each rung.
- **Trick Shots:** three handcrafted practice layouts with shot limits.
- **Practice:** clear the rack freely.

## Controls

Tap or drag the table to aim the cue, adjust the SHOT POWER slider, and tap SHOOT. The small arrows make fine aiming adjustments. The aiming guide shows the first predicted contact. Following a foul, tap or drag the cue ball to a legal position, then press PLACE. Rotate to landscape for a larger table.

## House rules

This is an arcade adaptation of 8-ball, not a tournament rules simulator.

- A legal break pockets an object ball or sends four distinct object balls to a rail. An eight on the break is spotted.
- The table remains open after the break until a legal non-break shot pockets a solid or stripe.
- Hit your group's ball first; after contact, an object ball must be pocketed or a ball must touch a cushion. Pocket your own group to retain the turn.
- Fouls, including scratches, give the opponent ball in hand anywhere on the legal table.
- Clear all seven balls of your group before legally pocketing the eight on a separate shot. An early or fouled eight loses.
- No called pockets. Practice and trick shots use simplified rules.

## Pro Shop

Earn non-monetary credits from completed matches and challenges. Unlock five cues, five tables and five ball sets. All equipment is cosmetic; no paid purchases or physics advantages.

The game includes synthesized cue, ball, cushion and pocket sounds, career records, mid-match checkpoints and Home Screen companion widgets. Audio can be toggled.

## Installation

1. Open [pocketPool.js](pocketPool.js) and copy the entire raw JavaScript into a new Scriptable script.
2. Name it **Pocket Pool**, then run it. No separate assets or Internet connection are required.
3. Update the [Pocket Arcade launcher](../../pocketArcade.js) for automatic cartridge recognition, or press SELECT in an older launcher and register the exact script name.
4. A Home Screen widget can be configured to run Pocket Pool when tapped.

## V1.2 startup compatibility fix

Loads the self-contained game as a temporary local HTML file (with an in-memory fallback), embeds the validated checkpoint before launch, and uses short save polls only after presentation. The opening layout avoids full-viewport flex sizing. The first poll logs WebView readiness and dimensions in the Scriptable console. Existing saves are compatible and are not reset. If a black screen persists, check the Scriptable log for the line beginning Pocket Pool V1.2 WebView.

## Development

The dependency-free Node.js build creates the self-contained Scriptable cartridge:

```sh
node build.cjs
node tests/pool.cjs
node tests/ui.cjs
node tests/startup.cjs
```

The editable game engine, HTML interface and native Scriptable bridge are in src/. The tests cover 8-ball rules, physical shot resolution, CPU planning, shop persistence, idempotent rewards and UI logic. Physical iPhone testing is still pending.

Part of the [Pocket Arcade collection](../../README.md).
