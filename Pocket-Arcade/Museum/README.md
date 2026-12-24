# Pocket Museum 2.1 — Arcade Collection

Four themed wings, sixteen read-only game adapters and eighteen trophy conditions. The Arcade Annex adds Solitaire (wins, daily deals), Casino (virtual rounds and mode records), Kaiju (campaign and latest species), and Forge (reputation, quality, and retained creations). The Original Twelve award remains independent of the four new titles. Existing visitor profile and save paths are unchanged.

A walkable pixel-art gallery with a central entrance atrium, four themed wings and a Hall of Records. Inspect your personal records, collectibles, trophies and adventures, or use the directory to jump directly to an exhibit.

## Visit the museum

1. Replace the entire [pocketMuseum.js](pocketMuseum.js) script in Scriptable, keeping the script name **Pocket Museum**. The existing visitor profile remains compatible.
2. Open the museum independently or through Pocket Arcade. The current launcher already recognizes it; if needed, register it using SELECT.
3. Move using the directional buttons (or keyboard arrows/WASD), approach an exhibit and press Inspect, or tap a case or doorway directly. The wing tabs and directory offer quick navigation.
4. Run any missing game to create its local checkpoint. Use Refresh Saves after making progress in a cartridge. For Rift Hopper, use the [updated script](../Games/Rift-Hopper/riftHopper.js) to mirror its best score.

## The galleries

| Wing | Cartridge | Displays |
|---|---|---|
| Action Arcade | Rift Hopper | Mirrored best score |
| Action Arcade | Star Drift | Best score, wave, enemies defeated |
| Action Arcade | Pocket Pursuit | Owned vehicles, score, survival time |
| Action Arcade | Dead Signal | Reached sectors, best score, fastest completed campaign, latest run records |
| Adventure & Discovery | Pocket Depths | Active hero, retained fallen heroes, deepest recorded floor |
| Adventure & Discovery | Pocket Angler | Discovered fish, best weights and legendary fish |
| Adventure & Discovery | Pocket Grimoire | Owned familiars, levels, wins and gauntlet record |
| Adventure & Discovery | Pocket Abyss | Journal discoveries, first-seen depth and dive records |
| Clubhouse | Pocket Beat | Per-track difficulty records, ranks and combo |
| Clubhouse | Pocket Pinball | Table records, scores, combos and unlock count |
| Clubhouse | Pocket Pool | CPU record, potting statistics, ladder and trick records; owned/equipped cues, tables and ball sets |
| Clubhouse | Pocket Chess | Local club rating, CPU record, ladder, daily clears; owned/equipped piece materials and board finishes |
| Arcade Annex | Pocket Solitaire | Wins by mode, best times, daily clears |
| Arcade Annex | Pocket Casino | Virtual balance and win/round records |
| Arcade Annex | Pocket Kaiju | Best score, destruction, campaign clears, last recorded species |
| Arcade Annex | Pocket Forge | Crafted gear, reputation, quality and collection |

## Hall of Records

Eighteen museum milestones are calculated from the connected game saves: connecting the collection and completing the wings, collecting all fish/vehicles/familiars, discovering the full abyss journal, completing the Dead Signal campaign, and clearing the Pool and Chess ladders. A connected cartridge means a valid save is available; it does not mean the game is completed. Exhibits include starter cosmetics when present in the save. Trophies are a live view, not a separate permanent achievement history; a game save reset may remove its displays or milestone status.

## Widgets

Small widgets show connection, exhibit and trophy totals. Medium widgets add the visitor and wing completion. Large widgets show the four wings with four cartridge-status indicators apiece. Tap any widget to enter the museum in Scriptable.

## Privacy and persistence

No account, network or external assets required. The museum reads the newest valid of each game's two local save copies; missing or unreadable copies are shown explicitly. The only persistent writes are to the museum's own pre-existing alternating visitor profile files. A temporary HTML document is created to present the WebView and removed on close. The museum does not modify game saves, currency, statistics, unlocks or active matches. Rift Hopper's separate score export is written by Rift Hopper itself.

## Development

```sh
node build.cjs
node tests/core.cjs
node tests/ui.cjs
node tests/startup.cjs
node tests/widget.cjs
```

Source files are in src/. Automated tests cover sixteen read-only adapters, old profile compatibility, corrupt-copy recovery, trophy conditions, collision reachability in each room, navigation, input cancellation, startup and save acknowledgement, and widget layouts. Physical iPhone layout and render verification remains pending.
