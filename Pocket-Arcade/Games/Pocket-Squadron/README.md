# Pocket Squadron — Post-Campaign Arcade
Cartridge v0.7.0. Original offline vertical scrolling shooter for Pocket Arcade V2.2.

## Campaign
| Mission | Environment | Miniboss | Major boss | Reward |
|---|---|---|---|---|
| 01 Breakwater | Coastal ocean | Ironclad | Leviathan | Viper, Mission 02 |
| 02 Dust Meridian | Desert canyon | Sandcrusher | Bastion | Tempest, Mission 03 |
| 03 Sky Citadel | Mountain outposts | Stratofort | Manticore | Barracuda, Mission 04 |
| 04 Blackout | Nighttime industrial metropolis | Switchback | Goliath | Phantom, Mission 05 |
| 05 Whiteout | Arctic research ruins | Icewarden | Kraken | Cyclone, Mission 06 |
| 06 Emberfall | Volcanic foundry | Crucible | Colossus | Inferno, Mission 07 |
| 07 Event Horizon | Orbital perimeter | Parallax | Zenith | Eclipse, Mission 08 |
| 08 Iron Tide | Sunset naval armada | Cutlass | Dreadnought | Mission 09 |
| 09 Thunderhead | Stormfront aerial assault | Thunderclap | Typhon | Mission 10 |
| 10 Deepstrike | Subterranean machine complex | Borer | Cerberus | Mission 11 |
| 11 Green Veil | Rainforest river & ruins | Canopy | Behemoth | Mission 12 |
| 12 Mirage | Salt basin & solar arrays | Prism | Heliostat | Mission 13 |
| 13 Bonefield | Derelict aircraft graveyard | Scavenger | Revenant | Mission 14 |
| 14 Iron Gate | Fortified command perimeter | Rampart | Aegis | Mission 15 |
| 15 Last Dawn | Command citadel at dawn | Regent | Monarch | Campaign complete |

Clear any difficulty to unlock the corresponding aircraft and next mission. Sentinel additionally requires an S rank on Mission 04 or 05 and a Mission 05 clear. Sovereign additionally requires an S rank on Mission 06 or 07 and a Mission 07 clear. Falcon, Wraith and Titan are available at the start. Drag to move; guns fire automatically. The special button recharges over time. Collect P (weapon level), E (special energy), S (shield), and + (repair). Destroy all major boss components to expose the core. Each component has its own attacks. Rail Lance pierces a straight corridor, Chain Storm jumps between up to eight targets, and Missile Swarm launches guided missiles.

Arrow keys or WASD move; Space triggers special; Escape pauses. Bluetooth gamepad: left stick moves, A activates special, Start pauses (WebView Gamepad API availability varies on iOS).

## Progression and saves
The existing official V2.2 two-slot save names and version are unchanged. Legacy aggregate totals, scores, best rank and fastest clear are retained, and an earlier clear grants Mission 02 and Viper. Only the most recent successful legacy result can be imported individually because v0.1 did not store individual ranks. New flights maintain best rank, score, fastest clear and clear count per aircraft, mission and difficulty. View the matrix through Flight Records. Saves checkpoint every three seconds and on pause/results. The cartridge does not resume mid-flight. No network after installation. Original synthesized sound effects; no soundtrack.

## v0.7.0 changes
Both new game modes unlock automatically after **all 15 campaign missions** have been cleared, on any difficulty. Existing saves qualify immediately; no S rank is needed for the mode gates. Aircraft-specific unlock requirements remain unchanged.
- **Endless Survival:** timed enemy formations; a mandatory sector miniboss on every fourth wave of a five-wave cycle; a major boss on every fifth. All 15 sectors cycle indefinitely, with increasingly dense formations, faster bullets and stronger enemies (bounded for mobile performance). Hull repair every three wave clears, weapon upgrades at waves 2 and 6. Major boss entry retains the existing one-hull repair and special recharge.
- **Boss Rush:** all 15 major bosses in campaign order, with their original phases and components. No intervening campaign stages. Start at weapon level 2 and upgrade after the third boss; hull, score, time and upgrades carry over. Existing boss-entry repair/recharge and a bonus shield after every fifth boss. A full clear earns the existing damage-based S/A/B rank.
- Mode selector above the existing hangar carousel; locked modes can be inspected but cannot be launched or recorded. Dedicated record matrices for each mode, aircraft and difficulty (72 additional combinations), storing score, progress, attempts, time and rush clear rank. Native saves keep their two-slot filenames and version; older campaign data is preserved. Checkpoints at every progression milestone as well as the existing three-second interval. No mid-run resume.
- Campaign progression, ranks, aircraft stats, touch movement and existing record totals are not altered by arcade results.

## v0.6.0 changes
Full 15-mission campaign and all 30 major/miniboss encounters are now implemented. Green Veil: Behemoth has four independently animated legs that affect body mobility, plus a drone hatch. Mirage: Heliostat moves mirror arrays and briefly reflects hits during its exposed-core phase; solar flare lanes are telegraphed. Bonefield: Revenant has independently moving hull halves. Iron Gate: Aegis has two shield nodes that must fall before its other weapon components can take damage; warned gate hazards and a final-core lance. Last Dawn: Monarch has eight functional components, a reactor phase, then a compulsory mobile ejected-core phase with a telegraphed beam. New regular enemies, minibosses, authored silhouettes, scrolling scenery and a campaign-complete result. All 12 aircraft, 15 missions, 3 difficulties and 540 record combinations. No changes to aircraft balance, controls or the save schema.

## v0.5.0 changes
Incremental touch tracking removes edge overshoot and cancels pending motion when a drag reverses. Movement uses a normalized elliptical speed cap: horizontal speed +22%, downward speed +18%, upward speed unchanged. Touch displacement gain +13%; keyboard/controller use the same axis gains. All aircraft base stats and special ability timings remain unchanged. Iron Tide adds a sunset fleet and Dreadnought, whose surviving catapults and lift launch fighters directly from its flight deck. Thunderhead adds rolling storm scenery, visible lightning lane warnings and Typhon with independently moving escort modules. Deepstrike adds scrolling mechanical corridors, warned shutter gaps, and Cerberus with independently moving, distinctly armed heads. Seven new enemy types, staggered and pincer formations, six new boss encounters, 10 missions and 360 record slots. Save schema unchanged.

## v0.4.0 changes
A compact hangar with a centered aircraft, neighboring previews, wraparound arrows and swipe, locked craft inspection and explicit launch gating. Mission selection uses arrows and a named dropdown; flight records use a separate mission dropdown and scrollable matrix. Inferno fires close-range plasma and a piercing Plasma Nova; Eclipse charges and releases a sustained wide Solar Lance; Sovereign alternates three attack systems and combines them in eight-second Arsenal Overdrive. Emberfall features Colossus with telescoping hammer arms; Event Horizon features Zenith with six rotating arrays. Both bosses warn before firing a fixed dangerous energy lane in their final phase. All twelve aircraft, seven missions, 14 boss encounters and 252 record slots. Fixed direct-target specials not correctly listing exposed boss cores. No change to save schema or gameplay toolbar clearance.

## v0.3.0 changes
Phantom deploys firing holographic decoys that intercept hostile rounds; Cyclone fires rotating side cannons and a sustained rotary barrage; Sentinel regenerates its shield and absorbs hostile fire before releasing it as a radial pulse. Goliath loses individual carriages and reconnects the remaining cars; Kraken moves its claw assemblies independently and periodically shields its exposed core. Includes two new scrolling environments, new enemies and minibosses, nine aircraft and five missions (135 aircraft/mission/difficulty record slots). Existing saves and toolbar clearance are retained.

## v0.2.0 changes
Three mechanically distinct new aircraft with original sprites, two new scrolling environments and timelines, five additional enemy/miniboss types, two original multiphase major bosses, campaign gates and mission records. Retains the v0.1.1 Scriptable native toolbar clearance.

## Tests
Run node test-engine.cjs and node test-ui.cjs in this folder. The first simulates all 180 Cadet aircraft/mission combinations with invulnerability enabled and checks a Veteran clear, directional movement and edge reversal, new hazards, shield protection, reflection, forced third-phase transition, boss behavior, special abilities, boss components and shielding, progression and legacy migration; the second exercises carousel navigation, locked selection, mission dropdown, record matrix, drawing and save bridge with a mock DOM. Actual iPhone playtesting is required for balance, visual quality, layout and performance. Additional engine tests cover both complete 15-boss rushes, accelerated 80-wave survival and sector loop, both campaign locks, record isolation, invalid report rejection, and save migration. Mock UI tests cover locked and unlocked modes, mode records, HUD, and returning to the campaign. Released in the official V2.2 cartridge catalog after device approval. Existing test installations can be adopted in place through the Store.
