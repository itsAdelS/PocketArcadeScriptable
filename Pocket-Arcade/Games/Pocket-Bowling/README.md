# Pocket Bowling — Ribbon Trails (v0.3.1)
An original offline 3D bowling cartridge for Pocket Arcade V2.2. This device-approved release adds the Pro Shop, strike replay and flowing ribbon trails. Install or adopt it from the official V2.2 store after the release PR merges.

- Adjust PLACE (horizontal starting point), AIM (degrees) and SPIN (left/right hook). Drag sideways across the lane to reposition the ball. Swipe upward to release; swipe distance and speed affect power, and horizontal release direction adds a small steering angle. Alternatively tap BOWL for a fixed 70% starting power.
- Follow the rolling ball from a low tracking camera, then see pin impact from behind the deck. Each pin is a rigid body with a multi-sphere collision approximation, angular impulse, floor contact, friction and damping. Shots are deterministic; strikes are not preselected. Hook uses a controlled backend acceleration approximation, not a calibrated oil simulation.
- Standard 10-frame single-player scoring, strike/spare bonuses, tenth-frame fill balls, rack persistence, scorecard, standing-pin map, best score, game/strike/spare totals and last 20 finished scorecards. Saves after each settled roll; closing during an unfinished roll resumes at the pre-roll rack. New Game asks permission before clearing an incomplete scorecard.
- Original procedural 3D environment (maple lane, gutters, neighboring lanes, retro consoles, signs and ceiling lights), themed marbled ball, original synthesized collision sounds; bundled MIT-licensed Three.js r160 reused from Pocket Chess. No network or separate assets required. The game uses a small original specialized rigid-body solver rather than a general-purpose library; further iPhone tuning may be needed.
- Native local two-slot save pair: `pocket-arcade-game-pocket-bowling-v1-0.json`, `pocket-arcade-game-pocket-bowling-v1-1.json`. Each write is verified. No launcher or Museum changes.
- Planned after device approval: spare practice and further visual/physics polish.

## v0.3.1 — Ribbon Trails
- Replaced separate sphere particles with continuous indexed mesh strips, tapered ends, a soft alpha mask and additive glow. The narrow bright core and two crossed ribbons create a flowing volume behind the ball; Prism changes color along the path.
- The trail follows real ball positions, uses fixed-size reusable buffers, clips to a short path and fades as it ages. No changes to physics, equipment unlocks or local save schema. CPU/None remain trail-free; the replay remains unchanged.
- Geometry and lifecycle verified in the mocked renderer using real Three.js buffer meshes. The ribbon-trail appearance was approved during iPhone playtesting.
 
## v0.3.0 — Pro Shop
- Shop button and in-mode menu, with compact equipment carousel, locked-item requirements, and scrollable achievement list. No purchases, currency, or network required.
- 24 balls have varied mass, hook and aim response; house ball retains original physics. CPU uses the original house ball while humans share the selected equipment in local play.
- Six modeled environments (Classic, Neon, Tokyo, Monarch, Outpost, Midnight) with distinct lane drag and hook coefficients; the original alley retains original coefficients. Physical deck, gutters and kickbacks stay standardized. These are stylized lane approximations, not measured oil patterns.
- Eight cosmetic pin sets and ten ball trails (including no trail).
- Thirty achievements based on actual game, strike, spare, win, score and perfect-game records. Older saves migrate without resetting scores. Hall of Fame is earned at five perfect games and unlocks its special ball regardless of other award count. Most other items unlock by total earned awards. Competition strike/spare counters begin with the currently retained Player 1 scorecard and accumulate from this release onward; earlier discarded scorecards cannot be reconstructed.
- Optional half-speed replay of the last human strike, available in Play Modes during the same session; captures physics poses and cannot change scoring. Selecting new gear clears the replay, and replays do not persist when closing.
- Shop and career save locally in the existing verified two-slot storage. All art and scenery are procedural and original.
- Tests cover six legacy perfect-game migration, equipment gating and persistence, all six geometry builds, engine attribute variation and replay without score mutation. No physical iPhone rendering/performance test performed in development; user device validation remains pending.

## v0.2.0 — Competition
- Solo, CPU Rookie/Pro/Master, and 2–4 player local pass-and-play. The mode menu also opens career records.
- Each player gets a separate scorecard and rack; turns rotate after full frames, including tenth-frame fill balls. Tap player chips to inspect their cards; local handoff prompts identify the next player.
- CPU opponents choose placement, aim and power based on remaining pins, with skill-dependent error, then bowl through the same physics solver as human players. They do not receive predetermined pin totals. CPU shots currently use straight aiming rather than hook.
- Solo games and competition checkpoints are stored separately; the original solo best score, counters and controls are retained on upgrade. Starting a replacement unfinished match requires confirmation.
- Match standings, rematches, strike streak celebrations, career bests, averages, perfect games and win/loss/tie counts by difficulty. Local career records track Player 1; historical solo averages use retained scorecards plus newly completed games.
- Native widget remains a solo personal-best dashboard. No cloud service or external assets.

## v0.1.1 — Kickback physics
Visible kickback boards separate neighboring pin decks, with contact impulses that redirect pins inward and impart angular momentum. The pit is recessed so pins fall off the deck rather than being removed as soon as they pass the back row. Reduced damping, lower sleep thresholds, longer quiet-window detection and an upper settling limit keep secondary contacts active. The walls, floor edge, and pit use common engine dimensions. Existing saves and control settings are unchanged.

## Development checks
`node test-engine.cjs` tests standard score totals, all tenth-frame bonus cases, save round-trip, deterministic strikes, headpin split, gutter, symmetry, spin, varied simulated shots, left/right wall rebounds, containment and secondary contacts. `node test-ui.cjs` uses real Three.js geometry and a mocked WebGL renderer/DOM to check startup, drag, swipe, following camera, score, save event and new-game confirmation. Competition tests cover legacy save migration, 2–4 players, independent racks, frame rotation, result ties and losses, CPU physical aim, local handoff, automatic CPU throws, and preserved solo progress. Actual WebGL, visual layout, touch feel and hardware performance have not been validated on an iPhone. Chromium executable was unavailable in the development environment.

The cartridge is assembled by `node build.cjs` from `native-head.js`, `engine.js`, `page.html`, `three.min.js`, `ui.js` and `native-tail.js`.
