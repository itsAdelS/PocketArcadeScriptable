# Pocket Squadron — Campaign Expansion
Development cartridge v0.3.0. Original offline vertical scrolling shooter for Pocket Arcade V2.2.

## Campaign
| Mission | Environment | Miniboss | Major boss | Reward |
|---|---|---|---|---|
| 01 Breakwater | Coastal ocean | Ironclad | Leviathan | Viper, Mission 02 |
| 02 Dust Meridian | Desert canyon | Sandcrusher | Bastion | Tempest, Mission 03 |
| 03 Sky Citadel | Mountain outposts | Stratofort | Manticore | Barracuda, Mission 04 |
| 04 Blackout | Nighttime industrial metropolis | Switchback | Goliath | Phantom, Mission 05 |
| 05 Whiteout | Arctic research ruins | Icewarden | Kraken | Cyclone |

Clear any difficulty to unlock the corresponding aircraft and next mission. Sentinel additionally requires an S rank on Mission 04 or 05 and a Mission 05 clear. Falcon, Wraith and Titan are available at the start. Drag to move; guns fire automatically. The special button recharges over time. Collect P (weapon level), E (special energy), S (shield), and + (repair). Destroy all six major boss components to expose the core. Each component has its own attacks. Rail Lance pierces a straight corridor, Chain Storm jumps between up to eight targets, and Missile Swarm launches guided missiles.

Arrow keys or WASD move; Space triggers special; Escape pauses. Bluetooth gamepad: left stick moves, A activates special, Start pauses (WebView Gamepad API availability varies on iOS).

## Progression and saves
The existing official V2.2 two-slot save names and version are unchanged. Legacy aggregate totals, scores, best rank and fastest clear are retained, and an earlier clear grants Mission 02 and Viper. Only the most recent successful legacy result can be imported individually because v0.1 did not store individual ranks. New flights maintain best rank, score, fastest clear and clear count per aircraft, mission and difficulty. View the matrix through Flight Records. Saves checkpoint every three seconds and on pause/results. The cartridge does not resume mid-flight. No network after installation. Original synthesized sound effects; no soundtrack.

## v0.3.0 changes
Phantom deploys firing holographic decoys that intercept hostile rounds; Cyclone fires rotating side cannons and a sustained rotary barrage; Sentinel regenerates its shield and absorbs hostile fire before releasing it as a radial pulse. Goliath loses individual carriages and reconnects the remaining cars; Kraken moves its claw assemblies independently and periodically shields its exposed core. Includes two new scrolling environments, new enemies and minibosses, nine aircraft and five missions (135 aircraft/mission/difficulty record slots). Existing saves and toolbar clearance are retained.

## v0.2.0 changes
Three mechanically distinct new aircraft with original sprites, two new scrolling environments and timelines, five additional enemy/miniboss types, two original multiphase major bosses, campaign gates and mission records. Retains the v0.1.1 Scriptable native toolbar clearance.

## Tests
Run node test-engine.cjs and node test-ui.cjs in this folder. The first simulates all 45 Cadet aircraft/mission combinations with invulnerability enabled and checks a Veteran clear, special abilities, boss components and shielding, progression and legacy migration; the second exercises hangar, mission selection, record matrix, drawing and save bridge with a mock DOM. Actual iPhone playtesting is required for balance, visual quality, layout and performance. This is a feature-branch test build; the final 12-aircraft, 15-mission campaign, survival and boss rush remain future work.
