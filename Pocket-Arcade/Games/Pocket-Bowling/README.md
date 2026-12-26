# Pocket Bowling — Classic Lanes (v0.1.1)
An original offline 3D bowling cartridge for Pocket Arcade V2.2. This feature-branch release focuses on the bowling feel; please test on iPhone before official promotion.

- Adjust PLACE (horizontal starting point), AIM (degrees) and SPIN (left/right hook). Drag sideways across the lane to reposition the ball. Swipe upward to release; swipe distance and speed affect power, and horizontal release direction adds a small steering angle. Alternatively tap BOWL for a fixed 70% starting power.
- Follow the rolling ball from a low tracking camera, then see pin impact from behind the deck. Each pin is a rigid body with a multi-sphere collision approximation, angular impulse, floor contact, friction and damping. Shots are deterministic; strikes are not preselected. Hook uses a controlled backend acceleration approximation, not a calibrated oil simulation.
- Standard 10-frame single-player scoring, strike/spare bonuses, tenth-frame fill balls, rack persistence, scorecard, standing-pin map, best score, game/strike/spare totals and last 20 finished scorecards. Saves after each settled roll; closing during an unfinished roll resumes at the pre-roll rack. New Game asks permission before clearing an incomplete scorecard.
- Original procedural 3D environment (maple lane, gutters, neighboring lanes, retro consoles, signs and ceiling lights), themed marbled ball, original synthesized collision sounds; bundled MIT-licensed Three.js r160 reused from Pocket Chess. No network or separate assets required. The game uses a small original specialized rigid-body solver rather than a general-purpose library; further iPhone tuning may be needed.
- Native local two-slot save pair: `pocket-arcade-game-pocket-bowling-v1-0.json`, `pocket-arcade-game-pocket-bowling-v1-1.json`. Each write is verified. No launcher or Museum changes.
- Planned after device approval: CPU and local multiplayer, pro shop, additional alleys, spare practice, replays and achievements.

## v0.1.1 — Kickback physics
Visible kickback boards separate neighboring pin decks, with contact impulses that redirect pins inward and impart angular momentum. The pit is recessed so pins fall off the deck rather than being removed as soon as they pass the back row. Reduced damping, lower sleep thresholds, longer quiet-window detection and an upper settling limit keep secondary contacts active. The walls, floor edge, and pit use common engine dimensions. Existing saves and control settings are unchanged.

## Development checks
`node test-engine.cjs` tests standard score totals, all tenth-frame bonus cases, save round-trip, deterministic strikes, headpin split, gutter, symmetry, spin, varied simulated shots, left/right wall rebounds, containment and secondary contacts. `node test-ui.cjs` uses real Three.js geometry and a mocked WebGL renderer/DOM to check startup, drag, swipe, following camera, score, save event and new-game confirmation. Actual WebGL, visual layout, touch feel and hardware performance have not been validated on an iPhone. Chromium executable was unavailable in the development environment.

The cartridge is assembled by `node build.cjs` from `native-head.js`, `engine.js`, `page.html`, `three.min.js`, `ui.js` and `native-tail.js`.
