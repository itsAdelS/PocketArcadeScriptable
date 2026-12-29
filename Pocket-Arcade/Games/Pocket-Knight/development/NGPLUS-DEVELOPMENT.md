# Pocket Knight 0.16.0 — Secrets of Veyr (unreleased development checkpoint)

Base cartridge: Pocket Knight 0.15.0, blob 9fb6b194356460fb5f126c1b1f0fd4f8414b4375. The existing test catalog still points to the approved 0.15.0 release. Do not publish this foundation as a playable 0.16.0 until all expansion features are implemented and tested.

## Approved direction
- New Game+ unlocks once all four endings are discovered on a single save.
- The mastered Crown remains equipped, grants attack power and a shrine-refilled ward, unlocks secret wings; normal death cannot trigger Possessed. Completed endings, gear, XP, lore, bestiary carry; main campaign checkpoints, boss flags and map discovery reset.
- Six original secret bosses (Forgotten Warden, Ashen Saint, Leviathan Below, Thorn Sovereign, Nameless Scholar, First King), original theme/audio/entrance for each; expansion target 100+ total rooms, 20 bosses. Twelve additional charms and legendary gear; dual charm slots in NG+.
- Separate original and NG+ completion statistics, substantial replay value. Final tuning, on-device testing, full regression before catalog release.

## Implemented foundation
- Eligibility and new game creation; legacy migration and validation; guarded confirmation UI; first-cycle abilities reacquired in campaign order.
- Mastered Crown +7 regular attack damage, existing +7 plunge damage; 8-point ward refreshed at shrines, not by room transitions. First-cycle possession behavior unchanged. Crown displayed on standing/swimming/rolling knight and equipment portrait. NG+ ward status in HUD. NG+ health and damage scaling is preliminary and needs native playtesting.
- Second charm slot, no duplicate equipped charms, existing two charm effects work from either slot.
- All existing soundtrack, ambience and cinematic bytes unchanged.
- Existing tests and new focused mock tests passed. Internal build 6,092,055 bytes. Native iOS audio/layout/gameplay still untested for this version.

## Not implemented yet
- Royal Dominion gates, new rooms, new enemy and boss mechanics/art/score, extra charms and legendary loot, new story and completion stats. Do not advertise these as implemented.
- Balance NG+ and design special final decision behavior; original ending branches still work with the mastered Crown retained.

## Build
Put the exact released v0.15.0 cartridge in this folder as pocketKnight-v0150.js. Use the provided baseline script files and modified engine.js, art.js, ui.js. Run node ngplus-build.cjs to produce internal-only cartridge pocketKnight-v0160-dev.js and standalone game-v0160-dev.html. Original 0.15.0 cartridge remains authoritative.
Tests: node ngplus-test.cjs; ngplus-ui-test.cjs uses @napi-rs/canvas, atlas.js and cinematic-atlas.webp (same as 0.15.0). The latter files can be obtained from the existing local workspace or extracted from the exact baseline cartridge.
