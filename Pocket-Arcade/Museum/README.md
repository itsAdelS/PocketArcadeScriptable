# Pocket Museum

A walkable pixel-art museum celebrating progress across the nine original Pocket Arcade cartridges. Visit exhibits with a customizable visitor and inspect the records, collectibles and achievements from your own local saves.

## Installation

1. Install [pocketMuseum.js](pocketMuseum.js) into Scriptable as **Pocket Museum**.
2. Update the [Pocket Arcade launcher](../pocketArcade.js) to recognize the museum automatically, or press SELECT in the existing launcher and register the installed script manually.
3. Install the updated [Rift Hopper](../Games/Rift-Hopper/riftHopper.js) and run it at least once to mirror its best score. If its former WebView local storage is still available, the score is imported; otherwise future best scores will appear.
4. Run Pocket Museum. It reads existing local game saves automatically. Tap Refresh Saves after another game has made progress.

## Explore

Hold the directional buttons to walk around the gallery. Approach an exhibit and press Inspect, tap an exhibit directly, or use the Gallery Directory. Select Visitor to customize your name, outfit, skin and hair, then save your visitor.

| Exhibit | Displays |
|---|---|
| Rift Hopper | Mirrored career best |
| Pocket Depths | Active hero, retained fallen heroes, deepest recorded floor |
| Star Drift | Best wave, score and enemy count |
| Pocket Angler | Discovered fish, best catch weights and legendary fish |
| Pocket Pursuit | Owned vehicles, score and survival time |
| Pocket Grimoire | Owned familiars, levels, wins and gauntlet record |
| Pocket Beat | Per-track difficulty records, ranks and combo |
| Pocket Pinball | Table records, scores, combos and unlock count |
| Pocket Abyss | Journal discoveries, first-seen depth and dive records |

Missing or unreadable saves are marked as such, not replaced with invented records. The museum reads the latest valid of each game's two local save copies. It does not edit any game save. Its own visitor profile is stored separately. Rift Hopper's dedicated export is written by Rift Hopper only; it preserves the higher of the available existing and exported score. Other games do not need updating for this feature. The museum supports small, medium and large Home Screen widgets.

No network, account, or external assets required. Widget taps open Scriptable; the gallery itself is played inside Scriptable.
