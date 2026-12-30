# Pocket Knight: The Hollow Crown — v0.21.1

An original, offline gothic action RPG / Metroidvania for Scriptable and Pocket Arcade. Explore the fallen kingdom of Veyr, uncover its secrets, and decide the fate of the cursed Crown.

## Install

- Install or update Pocket Arcade to firmware **2.4.0 or later**. Open the cartridge store, refresh, and install **Pocket Knight**.
- Already using the same-repository Pocket Knight test catalog? Refresh the official store and select the official entry's adoption/update action. Keep your existing save files; the cartridge ID, save paths and tested game binary are unchanged. A locally edited or manually installed copy may require manual migration instead.
- The cartridge is self-contained (9,459,387 UTF-8 bytes; approximately 9.02 MiB) and runs offline after installation. The release exceeds the 5 MiB limit of earlier Arcade firmware.
- Standalone Scriptable use is also supported via [pocketKnight.js](pocketKnight.js). No network services, accounts, purchases or advertising are required.
- Touch controls, landscape play and Bluetooth Gamepad API support; controller mapping can be calibrated in settings.

## Features

- 101 rooms across nine themed regions, interconnected passages, secret chambers and fast travel.
- 20 distinct bosses, including six secret royal guardians, with original pixel-art combat sprites and a bestiary.
- 77 gear items, including 36 individually rendered weapons and 27 visible armor sets; charms and legendary equipment.
- Four endings, Crowned New Game+, Secrets of Veyr, boss rematches, lore, and a regional atlas.
- Original regional and boss scores, cinematic storytelling, end credits, and a branded animated Pocket Arcade startup.

## Final release notes (v0.20.0–v0.21.1)

- Redesigned all 20 bosses, with 320 processed transparent sprite frames; the Nameless Reflection uses the copied weapon at runtime.
- Removed obstructive attack-name banners while retaining visual and audio telegraphs.
- Added an illustrated title screen and original Pocket Arcade sonic logo. Fixed first-paint and transition flashes; retimed the jingle and routed the existing Hollow Throne organ theme through the narrative screens.
- Retained combat mechanics, progression, save IDs and existing soundtrack elsewhere.
- Automated sprite, combat, audio, atlas, title startup, delayed artwork, save/NG+ and controller-input regression tests passed; the creator confirmed the final startup polish on-device. Physical controller and device-specific compatibility may vary.

## Development history

The historical notes below describe the project at the time of each update; old limitations do not necessarily apply to the final build.

## v0.11.2 — Crimson cape

- Match the cinematic knight with a crimson cape and scarf in gameplay, rolling and animated traversal, plus the equipment portrait. Armor colors, animation timing and gameplay/save logic unchanged.
- Rendered pose and portrait tests, full room render suite and UI regressions pass; confirm visual appearance on iPhone.

## v0.11.1 — Cinematic framing hotfix

- Show the entire 16:9 illustrated frame without camera zoom crop or stretching. Preserve aspect ratio with explicit contained canvas sizing even when paused or rotated.
- Two-column landscape cinematic layout separates the artwork from text and buttons; portrait remains stacked. Black letterboxing is used when necessary.
- Save format, music, story, and controls unchanged. UI regression and aspect-fit tests pass; on-device WebKit confirmation pending.

## v0.11.0 — The Cinematic Edition (development test)

- Twelve original illustrated scenes embedded as a compressed, offline image atlas. The 52-second prologue introduces Veyr, the coronation, the silence, and the returning knight. New slots auto-play the prologue; existing slots resume normally. Title menu offers replay.
- All four endings have individual illustrated epilogues; the true ending revisits four locations. Timed scene transitions, subtle camera motion, particles, fading, touch and controller playback controls. A advances, B skips, Start pauses/resumes. Touch Continue, Pause and Skip controls are available during scenes.
- Rolling credits follow the ending; they can also be viewed from the title screen. After credits, players retain the option to return to the Crown’s Rest and pursue another ending.
- Remove the extra backdrop bell in the Bell Tower. The Hollow Bell boss keeps one visible bell, returning to clean bronze after its defeat.
- Existing music remains as a temporary cinematic accompaniment; custom regional music, expanded sound effects and individual boss entrances are planned for later updates.
- Save schema is unchanged. Validated save migration, all four endings, scripted controller/menu tests, 71 room rendering, original atlas decode and source syntax. Real iOS Scriptable playtesting remains required.

## v0.10.0 — Chapter IX (development test)

- 71 rooms, 14 major encounters, 53 equipment items, 50 lore scrolls and 43 bestiary entries.
- The Hollow King opens the Crown’s Rest. Three crown decisions lead to four outcomes. Wear unlocks temporary crown power and a ward; shatter has a conventional defeat/retry flow; carrying the crown seals fast travel but preserves checkpoint healing and saving. Return to the original Great Bell for a four-phase final encounter.
- Ending progress is stored per slot. After an ending, return to the Crown’s Rest and try another path without replaying the campaign. Pause → Endings shows discovered outcomes.
- Legacy saves migrate without resetting progression; original touch and Bluetooth controller mappings remain.
- Verified JavaScript syntax, simulated boss combat (invulnerability used for repeatable phase coverage), both screen-size renders, controller/menu regression tests, save transitions and reverse room connections. iOS Scriptable playtesting is still required. No New Game Plus yet.

## Controls (physical Xbox-style layout)
- Left stick / D-pad left-right: movement.
- A (bottom): jump; hold for full height.
- X (left): sword slash, including airborne.
- B (right): dodge roll.
- Y (top): timed parry; at a shrine, heal and save instead.
- Menu/start: pause. View/select: map. Touch equivalents on screen.
- Keyboard: arrows or A/D movement, Space jump, Z slash, X roll, C parry; Esc pause, M map.

Controller discovery uses the browser Gamepad API. Default A/X/B/Y indices are 0/2/1/3 (standard physical position), and controller setup displays the reported button indices. If needed, open PAD → Calibrate, release all buttons, then press A, X, B, Y one at a time. Mapping is saved locally. Touch controls can be hidden manually while playing with a pad. iOS WebView support and the physical controller must still be tested on-device.

## Original v0.1.0 gameplay (historical)
Six connected rooms: Silent Gate, Broken Causeway, Bell Tower, Pilgrim’s Rest, Royal Approach and Gatewarden. Use jumps and platforms to cross gaps; slash enemies and barrels, watch enemy telegraphs, time parries and roll through danger. The Gatewarden alternates windups, lunges and shockwaves, with faster attacks below half health. Defeating it records completion; the right exit loops back to the start.

Three separate checkpoint slots. The initial checkpoint, resting with Y at a shrine, and boss completion autosave. Ordinary room traversal is not a checkpoint; on death or restart the last saved location is restored. No soundtrack in this build. Future regions, equipment, abilities and RPG progression are not yet included.

Saves use the existing Pocket Arcade reserved local filename namespace:
`pocket-arcade-game-pocket-knight-v1-0.json` and `pocket-arcade-game-pocket-knight-v1-1.json`.
They rotate validated revision records and retain the latest valid record if one is corrupt. No iCloud or network dependency.

## Original v0.1.0 build and tests
`node build.cjs` assembles the native wrapper, engine, art and interface in one script. `node test-engine.cjs`, `node test-native.cjs`, and `node test-ui-mock.cjs` passed. Canvas renderer checked across all six rooms. The real-browser test file requires a working Chromium installation; the current environment lacked the Chromium binary, so actual mobile viewport and Bluetooth compatibility remain unverified. `preview.html` is generated for local browser preview, using browser localStorage instead of the Scriptable native save bridge.

## Device checklist
1. Run in Scriptable, pick slot 1, verify touch controls are not behind native Share/Done buttons.
2. Pair controller in Settings; press a button to wake it. Open PAD, verify reported indices and calibrate only if required.
3. Try jump + movement, aerial attack, dodge and parry; check landscape and portrait.
4. Rest at a shrine; confirm saved, close and reopen, verify checkpoint and mapping.
5. Cross the causeway and Royal Approach pits, defeat the Gatewarden, restart and confirm completion.
6. Test via Pocket Arcade's trusted folder launch and Save & return after standalone tests.

## v0.1.1 — Movement and collision polish
Directional knight silhouette and articulated walk/jump poses, forward sword stance and refined slash arc. Variable jump gravity, smoother air steering, increased height, coyote time and jump buffer. Low obstacles now use explicit drawn masonry blocks; upper ledges retain open clearance. Camera and parallax layers use coherent integer offsets with fixed architectural identities. Roll and Gatewarden combat stats/timing remain unchanged.

## v0.2.0 — Ashen Village
Chapter II adds four connected rooms, Hollow villagers, ranged Lantern Keepers, and the Cinder Bailiff. Existing Gatewarden clears unlock the path directly; old checkpoints migrate in place. Defeat the Gatewarden and go right. Sword combos now chain on consecutive presses, with a heavier third hit, plus a separate aerial slash. Experience, levels, gear pickups, and six pieces of equipment persist at checkpoints. Equip using INV or Pause → Inventory; rest to heal and commit progress. Equipment changes are not an arbitrary-location autosave. The original instrumental loop and combat/footstep effects are embedded, playable offline; use Pause → Sound to toggle. Actual iOS audio activation and hardware controller support require device checks.

## v0.2.1 — Boss Encounter Overhaul
- Gatewarden: frontal shield, rear/aerial attacks or timed parry, sword sweeps and shield bashes; at half health, shield discarded for double strikes and charges.
- Cinder Bailiff: hammer, visibly marked floor eruptions, staggered inferno and ember volleys in phase two. Flames cannot be parried.
- Distinct boss pixel art, poses, attack cues, phase transitions, and defeat sequences.
- Pause → Boss rematches allows replaying previously defeated bosses with the current loadout. Trial changes, XP and rewards never transfer to the campaign; return to resume the original live campaign.
- Same ten rooms, save schema, controller controls, and embedded original soundtrack. No new areas or boss-specific music in this update.
- Fifteen automated engine/regression checks passed, plus mock UI rematch/save isolation. Real iOS/Scriptable and controller validation remain on-device tasks.

## v0.2.2 — Knight Animation Polish
- Dedicated relaxed idle stance with planted feet, lowered sword and subtle breathing.
- Layered teal cape ripples at rest, streams behind the knight at speed, follows through after stopping/reversing, and responds to jumping. Directional cloth motion is renderer-only.
- No changes to combat, physics, controller inputs, checkpoint schema, bosses, audio or map.
- Rendered sprite checks for idle, both walking directions, stops, reversal, ascent, descent, slash and roll passed; actual Scriptable device validation is pending.

## v0.3.0 — Gale Step and Hidden Wings
- Defeat the Cinder Bailiff to unlock Gale Step permanently; previously cleared saves already qualify. Jump with A, then press B in the air for one directional dash. Landing resets the charge. B on the ground is still the original roll. No new controller mapping or save schema.
- Two marked Y-interaction doors in the Bell Tower and Ashen Village lead to the Windvault and the Ashen Aqueduct. Both wings have a wide dash-only chasm, an enemy, and a unique equipment reward. Return through the entry door or left edge. The normal chapter route is unchanged.
- Gale-forged Longsword gives +2 damage; Windwalker Mantle gives +4 max HP, subject to the existing 12 HP cap. Hidden-wing relics autosave to the existing checkpoint without changing respawn location. The new map and inventory explain ability gates.
- Render-only dash streak, charge indicator and new wing artwork; prior idle/cape animation and audio retained.
- Tested legacy saves, boss unlock, two-way gap crossings, one dash per airtime, locked doors, branch return, relic autosave, rematch isolation, pre-unlock engine parity, mock UI, and real canvas drawing. Actual Scriptable/controller playtesting remains pending.

## v0.3.1 — Vitality and Armor
- Maximum natural HP is 20, reached at level 29 (6,600 accumulated XP); level cap is 30. Levels 1–10 retain their original 100 XP steps. After level 10 each next level costs 20 more XP than the preceding level, with no loss of accumulated XP.
- Equipment vitality first increases red HP up to 20, then overflows into gold armor up to 20 points. Gold absorbs damage before red HP, including falls; any excess damage carries into HP. The future maximum is 40 one-point hits; the best currently released armor grants +4 vitality.
- Armor swapping preserves red wounds and spent armor; restoring at a shrine replenishes both. Checkpoint loading restores both as before. The save schema is unchanged and old slots migrate automatically.
- HUD shows separate red and gold squares; inventory explains base HP, gear, armor and next-level XP. Existing damage bonuses cap at the old level-10 bonus until later chapter balancing. No changes to the bosses, map or Gale Step.
- Nine dedicated health regression tests, existing traversal tests, and UI health-grid tests passed. Real iOS playtesting remains pending.

## v0.3.2 — Widescreen and Directional Blades
- Landscape uses the full available WebView with an adaptive logical camera width, preserving the original 240px gameplay height and pixel proportions. Translucent cross pad and ABXY overlay controls sit at the bottom corners; health and navigation HUD sit near the top, away from the native chrome. Portrait keeps the separate controls.
- Bluetooth gamepad detection automatically hides touch controls. In portrait, the game rotates its own layout 90 degrees as a fallback; when iOS rotates physically, it uses the native landscape viewport instead. Scriptable WebView presents fullscreen but exposes no orientation lock API; this cannot rotate the native Share/Done chrome or override iOS rotation lock. Controller setup offers auto/show/hide touch controls and an optional portrait controller layout. Disconnect restores touch controls automatically in Auto mode. Gamepad detection may require pressing a button first.
- Hold up/down on the cross pad, D-pad, or left stick and press X to slash upward/downward, with unique arcs and hitboxes. Neutral X retains the previous combos. A remains jump; B roll/Gale Step; Y parry/rest/interact. Keyboard arrows/WASD aim/move, Space jump, Z slash, X roll/dash, C guard. Airborne down slash is a normal strike; a plunging thrust is reserved for a later unlock.
- Prior maps, saves, leveling, armor, bosses, soundtrack, and traversal are retained. Seven engine checks, mock UI with multi-pointer and standard Gamepad input, and 12-room wide canvas coverage passed. Chromium binary unavailable; actual iOS WebView layout and physical Bluetooth controller require device testing.

## v0.3.3 — Kingdom Atlas
- Replaces room cards with an original schematic map of the actual connected main route and two hidden branches. Portrait and wide layouts reflow on orientation changes. Solid corridors link discovered chambers; dashed corridors reveal only adjacent unexplored passages and hidden routes. Future rooms require layout coordinates as the kingdom expands.
- The map shows current location, actual checkpoint, rest shrines, uncollected and collected equipment, sealed/open/explored secret exits, and uncleared/cleared bosses. Item and exit status reflects the current slot inventory and ability unlocks. Unvisited rooms do not reveal names or loot.
- Tap a chamber or navigate with a controller D-pad/stick or keyboard directions to inspect it. Return, B, A, Select, or keyboard Escape closes the map; selecting a room never teleports or changes campaign progress.
- Seven atlas model tests, portrait and wide canvas rendering, and mock UI touch/rotated/controller interactions passed. No engine, art, audio or native save bridge changes. Actual iOS WebView layout remains device-testing work.


## v0.4.0 — The Sunken Crypts
- Chapter III continues right from the cleared Cinder Chapel into Descent of Bells, Drowned Galleries, Ossuary Archive and the Drowned Regent arena. New crypt artwork, two enemy types (drowned lancers and tidewisps), and periodic water surges.
- The Regent has an anchor sweep, traveling tidal waves, a second-phase targeted submerge/emerge attack, and bidirectional waves. Telegraphs and recovery windows differ from the previous bosses.
- Gravefall unlocks on victory: jump, hold down, press X (keyboard Z) to plunge and deal area damage. A visibly cracked floor in Pilgrim’s Rest leads to the Reliquary Below. Existing normal downward slashes remain until unlocked; grounded directional attacks are unchanged.
- Four equipment rewards: Tideforged Glaive (+3 damage), Cryptbound Mail (+5 vitality), Regent’s Carapace (+6 vitality), Gravebound Edge (+4 damage). The existing 20 HP / 20 armor system is unchanged.
- Expanded atlas (17 rooms, three branches), existing save slots and controller mappings preserved, Regent rematches unlocked on defeat. Original embedded soundtrack unchanged.
- Nine automated suites cover saves, routes, dash chasms, enemy attacks, Regent transitions/rewards, Gravefall, atlas and canvas rendering at two viewport widths. Scriptable device tests and final combat balance remain pending.

## v0.5.0 — The Forsaken Spire
- Continue east after defeating the Drowned Regent. Six main-route chambers: Spire Foundations, Counterweight Shaft, Hall of Pendulums, Astral Mechanism, Observatory, Iron Horologist. Two new upper secret wings (Crowned Belfry and Sealed Workshop) bring the kingdom to 25 rooms.
- Vertical camera, ascending platforms, moving lifts, pendulum hazards and falling gears. Three new enemy types: automaton, gearling and sentry. Original clockwork pixel-art scenery.
- Fourth boss, Iron Horologist: three phases, pendulum sweep, gear volleys, falling gears, leap attacks, moving lift in late phases and an exposed core. Victory unlocks Iron Climb and a repeatable boss rematch.
- Iron Climb: hold toward a vertical wall and press A to jump away. Reattaching replenishes Gale Step on a wall jump. Previously visited areas can have upper routes; the Silent Gate and Hall of Pendulums contain upper doors. The Sealed Workshop has destructible masonry using an upward slash.
- Four new equipment pieces: Clockwork Saber (+4 damage, quick), Spireforged Mail (+7 vitality), Crowned Bellblade (+5 damage), Springheart Talisman (accessory, parry window 0.34s instead of 0.24s). Select the equipped accessory again to remove it. Earlier saves migrate with no accessory equipped.
- Gold armor overlays the corresponding red health squares; each absorbed hit reveals the red square below. Health mechanics and 20 HP / 20 armor caps unchanged.
- Atlas expanded to 25 nodes and 24 corridors with selectable Focus / Overview views; earlier IDs retained. Existing local save slots, controller calibration, and original embedded music preserved.
- Ten automated regression suites, platform-to-platform route checks, real-input wall-climb gate checks, both canvas viewport sizes, and mock UI tests passed. Device testing and gameplay balance remain pending. Regional soundtrack, fast travel and bestiary are not included in this update.

## v0.5.1 — Astral Mechanism hotfix
- Fix delayed falling-gear telegraphs referring to an out-of-scope FLOOR constant. Render within the visible world using the engine's floor and viewport height; applies to Astral Mechanism hazards and Iron Horologist's falling-gear attack.
- Room banner and HUD room name now share a 2.2-second display lifetime including a 650ms fade; the name disappears completely during exploration and returns on the next room transition.
- No gameplay, checkpoint, inventory, controller or music changes.

## v0.5.3 — Landscape Equipment Polish
- Iron Horologist now lands on platforms and moves with the lift, using one-way platform collision for the boss only. He targets elevated players with leaps, pursues players below by stepping off ledges, and emits landing waves at the actual landing height. Earlier bosses and player physics are unchanged.
- New ability announcement panels with explicit controls, optional Try buttons, and safe marked practice areas at Cinder Chapel (dash), Drowned Regent (plunge seal), and Iron Horologist (wall climb). Practice geometry appears only after victory and not in rematches. Practice completion is recognized from actual action and position; returning cleared saves can use the practice areas too. Practice completion is session-only.
- Redesigned equipment menu with a pixel-art loadout portrait, distinct illustrations for all eight weapons, seven armors and the accessory, selectable gear slots, filtered item grid, inspection, stat comparison and explicit Equip/Unequip actions. The live portrait reflects equipped gear, while selecting an unequipped item previews it separately. Overworld sprites remain unchanged.
- All earlier save slots, equipment IDs, room IDs, original music, hardware mappings and health systems remain compatible. No new campaign rooms.
- Ten engine regression suites, real-input training challenges, boss platform landing/lift/descent checks, all gear art renders, and mock UI inspect/equip/unlock-flow tests passed. Physical Scriptable / controller and combat-feel validation remain pending.

## v0.5.3 — Landscape Equipment Polish
- Landscape equipment uses three functional columns: illustrated knight and equipped slots, item collection, and a dedicated item inspector.
- Compact skills strip and checkpoint footer; only the relevant panes scroll on short displays.
- D-pad/stick moves to the nearest button in the pressed screen direction, including virtual rotated landscape. A selects, B returns.
- Portrait inventory, campaign content, save schema, gear stats, and audio are unchanged.
- Native Scriptable/iOS visual and physical controller testing remains required.


## v0.6.0 — The Withered Conservatory (Chapter V)
- Six handcrafted chambers, bringing the kingdom to 31 rooms, including six hidden wings.
- Continue east from the defeated Iron Horologist. Iron Climb leads over the former training wall into the Withered Conservatory. New shrines persist progression.
- Hanging Orchard vertical traversal, Briar Labyrinth timed root spikes, Moonlit Glasshouse and the Briar Matron; the Matron has three phases, a guarded bloom, staggered root waves, aimed seed fans and a parryable vine lash. Strike during the open-heart recovery.
- Original Thornling and Briar Archer enemies; illustrated Dawnwing Edge, Thorn Sabre, Verdant Mail and Matron’s Bloom Armor.
- Bloom Rise: earned double jump (A, release, A again in the air); an elevated practice ledge appears after the boss. The old Broken Causeway has a new ability-sealed hidden wing.
- The atlas, skill tutorial, illustrated equipment screen and isolated boss rematches include the new content. Existing save slots, existing soundtrack, controller mappings and portrait/landscape layout retained.
- Tested simulated button sequences for real Iron Climb entry, orchard and refuge platforms, double jump practice, boss phases and loot, old save validation, all room renders, and controller menu navigation. Native iOS device playtest remains pending.


## v0.6.1 — Shrine Network
- All previously visited save shrines are fast-travel destinations automatically; no new activation steps or save migration.
- Stand on the floor beside any shrine, open the kingdom map, select a discovered shrine and choose Travel (A). The Shrines button (X) opens a quick destination list. B closes/returns. Arrival restores health/armor and saves at the destination.
- Travel is unavailable away from a shrine, during active boss encounters, rematches, or death/victory animation; unvisited and progression-locked shrines are omitted.
- The Horologist’s Iron Climb practice wall is suspended above a clear ground-level corridor. The upper ledge ends short of the right boundary; airborne contact with the east boundary no longer changes rooms. Walk through at floor level in either direction.
- Tested old saves, bidirectional cross-chapter travel, destination persistence, blocked travel, map/controller navigation, walking both ways beneath the practice wall and actual wall-climb/ledge traversal.
- Native iOS visual/controller testing remains pending.


## v0.7.0 — The Veiled Archive (Chapter VI)
- Nine new chambers (40 total), including the optional Nameless Reflection wing and a gated shortcut connecting the Veiled Archive and the Ossuary Archive. Eight hidden wings in total.
- The mandatory Pale Archivist has three phases with quill volleys, falling chains and ink sigils. The optional Reflection has two phases with knight-like attacks, rolling and parrying. Four new ordinary enemy types.
- Veil Step unlocks after the Archivist: roll with B through marked violet barriers, with an ability tip and practice barrier. Ordinary masonry remains solid.
- Five functional weapon classes (sword, dagger, greatsword, spear, axe) with varied attack timing, reach, damage and visuals; six new pieces of equipment.
- Eighteen original collectible lore scrolls, nine placed throughout earlier chapters and nine in the new region. Pause > Lore journal to read recovered text. Scrolls persist immediately without shifting the shrine checkpoint. Atlas marks scroll-bearing discovered rooms. Existing saves start with no collected scrolls and can recover them by revisiting.
- Original soundtrack, save paths, previous room IDs and equipment remain intact. Intro and boss entrance cinematics are planned for final narrative polish, not included in this update.
- Automated engine, rendering, old-save migration, actual traversal, journal save/display/controller and Veil Step tests passed. Native Scriptable/iOS gameplay verification remains pending.


## v0.7.1 — The Nameless Reflection
- Optional Reflection duel only: HP raised from 105 to 185. Copies the exact equipped weapon ID (all 14 weapons) and uses its class reach, tempo, and bounded damage; weapon changes take effect between attacks so the current move remains readable.
- Mirrored melee deals 2–5 hits depending on weapon and phase, roll strikes are more dangerous, and Gravefall now hits for four with a two-hit delayed landing sigil. Second phase has a telegraphed guard/counter and a separately telegraphed follow-up slash. Parry, dodge, flanking and recovery windows remain viable.
- Animated footfalls based on actual movement distance, planted idle, cape flutter, airborne poses, and spectral versions of the exact inventory weapon silhouettes.
- No changes to main campaign bosses, scrolls, existing rooms, rewards, save format or soundtrack. Already-cleared Reflection encounters can be replayed through boss rematches.
- All 14 weapon damage/timing tests, reach, gear swaps, actual movement, parry, dodge, combo and rendering tests passed, alongside prior campaign saves, archive and UI regression tests. On-device difficulty balance remains to be tested.


## v0.7.2 — Controller Menu Navigation
- Pause and other standard menus have an explicit controller-selected item and a visible gold highlight, independent of browser focus. D-pad or left stick moves through choices; held directions auto-repeat after a brief delay and scroll the selected button into view. A activates the highlighted item, B returns, and Start toggles pause. Controller setup can be navigated before and after calibration; calibration button presses remain isolated.
- The map and landscape inventory retain their specialized directional navigation. No campaign, save or combat changes.
- Mock controller tests passed with native focus functioning and with focus deliberately disabled, including normal and rotated landscape, menu wrapping, stick repeat, journal navigation, controller setup, map and equipment regressions. Physical device verification remains pending.


## v0.8.0 — The Sunless Cisterns (Chapter VII)
- Ten newly authored rooms (50 total), including the Pump Shaft, two hidden wings, four additional shrines and new scenery. Continue east from the defeated Pale Archivist.
- Five new ordinary enemy types (21 total): Brass Crab, Glass Eel, Lanternfish, Silt Diver and Chain Sentinel. Two distinct boss encounters: three-phase Sluice Colossus (265 HP), with anchor sweep, pressure jets, harpoon fan and charge; optional Bell Diver (220 HP), with spear combos, harpoons and pressure waves. Nine bosses total.
- Actual swimming and breath management: A/up swims upward, down dives, horizontal directions swim sideways. Air refills on surfacing; running out of air costs health. Deepbreath grants unlimited air and faster swimming, unlocked by defeating the Colossus. Practice pool in its arena and sealed side routes from Bell Foundry and Drowned Galleries.
- Five weapons, three armors and an accessory (19 weapons, 14 armor, two accessories total); Pearl of Still Water reduces pressure jet damage. The Reflection mirrors all 19 weapons.
- Twelve original scrolls, ten in the new rooms and two in earlier chambers (30 total). The lore journal and map automatically reflect the additional discoveries.
- Bestiary in Pause: original pixel-art portraits, tactical notes and tracked enemy defeats, with 30 possible records. Previously cleared bosses are recognized from existing progression; historical ordinary enemy kills cannot be reconstructed and are recorded starting with this update. Records save at checkpoints or existing autosaves. Rematches never modify campaign rewards or records.
- Existing save paths, health/armor cap, controller layout, original soundtrack and prior encounter balance retained. No cinematics yet.
- Tests passed: legacy migration, real route traversal, swimming and air, gate conditions, boss phases, rewards, practice, secret wing backtracking, shrine save/reload, bestiary persistence and portraits, 50-room rendering, controller menus and Reflection weapon matching. Native iOS playtest and difficulty/visual tuning remain pending.

## v0.8.1 — Beneath the Surface
- Natural water basins replace elevated water rectangles. Eight recessed pools extend the navigable geometry beneath the old floor; dry banks remain jump/dash routes, and actual fall hazards remain.
- The camera follows underwater depth. Air consumption starts when the knight’s head is submerged; swim up with A/up to breach the surface, and hold left/right toward a bank to climb out. Deepbreath still grants unlimited air. Aquatic enemies remain within their pools.
- Selected earlier passages now reward curiosity and backtracking. An additional hidden wing, two original pieces of equipment and a new lore record bring the world to 51 rooms, 37 equipment items and 31 scrolls. Deepbreath gates submerged passages; existing boss clears and loot persist.
- No changes to the native save paths, controller mapping or embedded music. Automated checks passed for both banks of all eight pools, drowning/recovery, real pit damage, gate returns, rewards, training, all 51 room renders, boss phases, controller menus and legacy save migration. On-device playtest remains pending.

## v0.9.0 — The Crownless Heights (Chapter VIII)
- Ten authored new chambers (61 total), including seven on the main route and three hidden wings. Continue east after defeating the Sluice Colossus. Four new shrines and region-specific mountain architecture, exposed chasms, rising platforms and chains.
- Skyhook is the seventh traversal ability, unlocked by defeating the Crownless Harrier. Hold up and press B near a gold anchor to grapple, then steer upon release. Chaining anchors opens old and new branches and the final ascent. The practice platforms appear once the main boss is defeated; regular rightward exits in rooms with high side doors require descending to ground level, avoiding accidental transitions.
- Four new ordinary enemies: Tether Husk, Rime Archer, Gale Talon and Stonewing. Crownless Harrier has 340 HP and three phases (swoops, feather volleys, talon sweeps, crosswinds). Oathbound Marshal is an optional 320 HP duel with guard, vault, rush and follow-up cleaves. Eleven bosses, 25 ordinary enemy types, 36 bestiary entries, isolated rematches.
- Eight pieces of original equipment (25 weapons, 18 armor sets and two accessories total); the optional Marshal's Panoply reaches +20 vitality. The Reflection adapts to the new weapon classes as before. Ten lore records (41 total), including revelations about the Ninth Chamber and the crown.
- Existing save paths, controller layout, sound, swimming physics and prior rooms retained. Legacy save migration is additive; previous clears and inventories carry forward. No final chapter or ending yet.
- Verified actual movement inputs across the pre-hook chasms and chain ascent; Skyhook unlock and practice, real anchor chains to three secret gates, locked doors and underwater regressions, all 61 room renders at both widths, atlas topology, boss phases and rematches, save validation, inventory and controller mock UI. Native iOS playtesting and tuning are pending.

## v0.9.1 — Marshal hotfix
- Fixed boss spawn alignment: all boss spawn coordinates derive from their actual collision-box height, preventing the Marshal's feet from spawning one pixel inside the floor and falling through it while AI continues to operate. No boss stats, attacks, equipment or save changes.
- Reproduced the original failure, tested fresh spawn and floor collision for all 11 bosses, entered the Marshal's arena via the real Skyhook door, inspected a live render, and defeated the full-health Marshal via simulated controller inputs without editing his HP or position. Verified both item rewards, save validation and rematch spawn; Chapter VIII, prior swimming, all 61 room and mock UI regressions passed. Real iOS playtest remains pending.

## v0.12.0 — Boss Encounters
- All fourteen bosses now have a staged in-engine introduction: the camera frames the arena, the boss name and ornate health bar fade in, the bar fills, then the boss emerges with an encounter-specific effect. Combat and damage are suspended during the intro; first encounters last 3.1–3.9 seconds, same-session retries and practice rematches 1.45 seconds. Entrance state is not serialized, so existing save slots remain compatible.
- The health bar remains during combat, with a trailing damage indicator and a fade as the boss falls. No new soundtrack or changes to boss stats, inventory or progression.
- Verified entrance sequencing, invulnerability, checkpoint compatibility and repeat timing for all 14 encounters; rendered 71 rooms, tested four ending paths, chapter VIII, crimson cape poses and mock controller/menu regressions. Native Scriptable playtest pending.

## v0.12.1 — Audio foundation preview
- Routes the existing embedded AAC music through a Web Audio low-pass filter. When the knight's head submerges, the cutoff glides to 1.7 kHz with a slight gain reduction; surfacing restores full clarity without restarting the source. The waterline hysteresis avoids rapid filter changes while bobbing. Pause/resume retains loop position. No new music is included yet.
- If the Web Audio graph cannot decode the existing track, the older media-element path remains available (volume reduction only). Verified audio graph behavior with mocked nodes, all ten static water-room thresholds, pause/resume offsets, and UI regressions. Actual browser audio was not verified because the environment's Chromium executable is missing; native Scriptable testing remains pending.

## v0.13.0 — Songs of Veyr
- Nine original instrumental themes generated for the nine regions. Each loop runs approximately 27.3 seconds after seam blending, with consistent levels and mono AAC compression. All nine tracks are embedded in the cartridge; audio requires no network after installation. The earlier soundtrack remains on cinematics. Dedicated boss tracks are a future update.
- Music only changes when the region changes, secret wings inherit their physical parent region (final arenas use the ninth-region theme), and new tracks fade in while the previous track fades out. Underwater low-pass filtering remains in the score bus without restarting playback. Pause/resume retains current track position; departing a region releases its decoded audio after the crossfade to limit memory usage.
- Track palette: ramparts (strings and bells), village (organ and flute), crypts (piano and cello), spire (mechanical percussion and harpsichord), conservatory (harp and woodwind), archive (chamber ensemble), cisterns (bass and metallic percussion), heights (strings and horns), throne (organ, brass and strings).
- Verified all nine files decode, levels and absence of long silence, 71 room mappings, same-region continuity, crossfade scheduling, rapid switches, wet/dry filter, exact loop endpoints, pause/resume, decode failure recovery, boss intro and mock UI regressions. Audio listening and native iOS playback were not available in development; real-device playtest pending. Bundled cartridge 3,025,013 bytes, below the Arcade 5 MiB install limit.


## v0.14.0 — Lords of Veyr
- Fourteen original 23.45-second boss music loops enter during the health-bar reveal and continue through combat. Each encounter has its own score; dormant and cleared arenas use regional music. Retries and rematches restart the boss cue; pause/resume preserves playback position.
- Boss score uses the existing crossfade and underwater filtering system. Hollow Bell's toll has a 3.6-second music-free window; ending cinematics retain the original score.
- All 23 regional/boss loops play offline. No changes to campaign progress, saves, enemies, controls, or cinematics. Built cartridge 5,085,620 bytes, below the 5 MiB install cap.
- Verified all 14 AAC decodes, boss score selection, exact loop duration, pause/resume, fresh retries, filtered water, Bell toll timing (mock UI), all fourteen entrances, four endings, room art, save and UI regressions. Native iOS playback and subjective listening quality still require device testing.


## v0.15.0 — Echoes of Veyr
- Nine original regional ambient recordings (11.35-second seam-blended AAC loops) play alongside the existing soundtrack, quietly fading between regions and ducking during boss encounters. All assets are offline.
- Original procedural sound effects cover five weapon classes, ten terrain voices, movement, abilities, items, impacts and all fourteen bosses' signature entrance, windup, attack and phase sounds. Effects use a bounded 18-voice mixer; underwater filtering covers music, effects and ambience. The final Hollow Bell retains its 3.6-second silence window.
- Existing regional/boss music and cinematic assets are byte-identical; campaign, progression, controls and saves are unchanged. Verified 109 distinct waveforms, all nine AAC decodes, event cadence, mock Web Audio integration including pause and Bell, regional and boss score, fourteen intros, chapter IX and UI regressions. Native iOS listening and performance remain to be tested.
- Cartridge: 6,086,800 bytes; requires Arcade firmware 2.4.0 or later for the 15 MiB cap.

## v0.16.0 — Secrets of Veyr
- New Game+ becomes available on any existing save slot with all four endings recorded. The ending result or Endings menu offers a confirmation to start the Crowned Knight journey. Equipment, XP, lore, bestiary and endings carry forward; route, visited rooms, checkpoints, movement abilities and bosses reset. The mastered Crown adds 7 attack damage and a shrine-refilled 8-point ward; deaths no longer trigger Possessed in NG+. The new original campaign snapshot and NG+ completion screen track progress separately.
- 30 new rooms form six Royal Dominion wings branching from the Ramparts, Village, Crypts, Conservatory, Archive and Crown's Rest. Each wing contains its own sealed sigil trial, shrine, original environment art, lore and guardian. The First King's wing requires the other five guardian victories and the campaign's Crown's Rest. Total: 101 rooms and 20 bosses. New Game+ raises enemy durability and damage; original bosses gain a royal hazard pattern later in their fights.
- Six original secret bosses: Forgotten Warden, Ashen Saint, Leviathan Below, Thorn Sovereign, Nameless Scholar, First King. Each has a distinct design, entrance, three-phase patterns, dedicated original 23.45-second AAC soundtrack and bespoke procedural sound profile. Previous music, cinematics and ambience remain byte-identical. All assets work offline after install.
- 24 additional equipment items: six legendary weapons, six legendary armors, twelve charms. Two charm slots in NG+; effects support parry, mobility, health, cooldowns, ward enhancements and different combat builds. Total 77 gear items and 14 charms. Charms are earned through exploration and guardian defeats. Six new lore inscriptions.
- Verified legacy saves, four-ending eligibility, confirmation cancellation, Crown ward, all twelve new charm effects, 24 traversal routes and six physically reachable sigils with base movement, six guardian victories with simulated player attacks and invulnerability for repeatable coverage, all 20 entrances, 30 room renders, map, boss score selection, six AAC decodes, old four endings, regional music, UI and Echoes regressions. Native iPhone balance, responsiveness, subjective audio quality and UI layout need a real-device playtest.
- Cartridge size: 7,040,714 bytes, within the Arcade firmware 2.4.0 15 MiB cap. No change to the main branch.

## v0.16.1 — New Game+ ending fix
- Corrected the intentional loss route during the original Curse of the Crown manifestation in New Game+. Choosing Wear and suffering a lethal hit now triggers The Possessed even on the Crowned Knight journey. Ordinary NG+ deaths, Break and Bell encounter failures continue to reload the checkpoint. The permanent Crown, gear, completed endings and royal guardian progression remain intact.
- Verified all four NG+ ending outcomes, ordinary deaths, save/reload, return to Crown's Rest, original four ending regression, secret guardians, charms and audio UI tests. Native iPhone retest pending. The cartridge is 7,040,674 bytes. Only the single conditional and version header changed.


## v0.17.0 — Atlas of Veyr

- Nine regional atlases and kingdom overview with discovery and completion counts.
- Opens on the current room; fit, focus, pan, pinch zoom, recenter and region switching.
- Real passages, directional gate checks, Crown trials, connected royal wings, and cross-region links. Gold routes use discovered accessible rooms; available shrine shortcuts are suggested separately.
- Optional shrine, equipment, lore, boss, secret, and completed-marker overlays. The player marker remains visible.
- Controller: D-pad inspect; A set/clear route or open region; B return; X shrine network; Y fit/focus; L recenter; R kingdom/region. Touch controls also available.
- Existing engine, art, audio, four endings, NG+ and save format unchanged. Route selection persists for the current session, not across relaunches.


## v0.18.0 — Arsenal of Veyr

- All 36 equipped weapons now reuse the inventory's unique silhouette, palette, highlights and hilt geometry in gameplay.
- Class-specific proportions and poses for swords, daggers, greatblades, axes/mauls and polearms. Real weapon graphics remain visible in idle, movement, aerial, guard, roll, swimming and Gravefall poses; directional attacks and spear thrusts use color-matched trails.
- Six legendary New Game+ weapons use their individual designs, including Leviathan Trident, Saint’s Censer, Thorn Reaper, Null Quill, Bastion Greatblade and First King’s Blade.
- All inventory icons unchanged. No changes to weapon statistics, combat timing, damage, hitboxes, game progression, audio or save format.


## v0.19.0 — Vestments of Veyr

- Redesigned player based on the approved Veyr Field Armor reference: narrow enclosed visor, articulated pauldrons, layered breastplate and tassets, shaped gauntlets and greaves, signature red scarf and tattered cape.
- Shared procedural rig supports all 27 armor sets with distinct helmet, shoulder, chest motif, palette and proportions. All six legendary sets are represented and Crowned NG+ retains its visible crown.
- The equipment loadout portrait renders the same character rig. Original armor and weapon item tiles are unchanged. All 36 individually rendered weapon silhouettes and class motions retained.
- Locomotion, idle, guard, rolling, aerial slashes, swimming, wall poses and Gravefall use the shared rig. No change to physics, hitbox dimensions, damage, statistics, save format, audio or world content.
- Native low-resolution player sprite is an interpretation of the reference, not a full-resolution texture. Device playtest remains recommended.
