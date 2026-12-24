# Pocket Arcade 2.0 — Alpha 2

This is a **separate experimental launcher**. The original Pocket Arcade script and individual games remain unchanged. The goal is a gradual, backwards-compatible transition to an organized cartridge library.

## Try the alpha on iPhone

1. Download the V2 branch ZIP from GitHub, extract it in Files, and move its inner `Pocket-Arcade` folder inside the Scriptable documents folder (On My iPhone or iCloud Drive). You can copy only one game folder to start, e.g. `Games/Rift-Hopper`, and the `cartridge.json` plus `riftHopper.js` are enough.
2. Copy the raw contents of `Pocket-Arcade/pocketArcadeV2.js` into a new Scriptable script named **Pocket Arcade V2**. Leave the old launcher installed.
3. Run Pocket Arcade V2. The launcher detects folder cartridges and known installed standalone scripts automatically. Homebrew standalone scripts can be registered with SELECT.
4. Select a folder cartridge and press A/Start. Wait for the queued-launch message, then tap Scriptable's **Done** button. Choose Trust this version, Run once, or Cancel. Remembered approval applies only to the exact entry source and location; changed files require approval again. Close the game with Done to return to the launcher. The existing standalone launch path is available under Menu → Run standalone when that script is installed.
5. Configure a Scriptable widget for Pocket Arcade V2 if desired. Small, medium and large sizes use the dynamic library; individual shortcuts route through the launcher.

Alpha 2 adds favorites, Continue Playing, cartridge details, and a System / Saves panel. Favorites and trust are saved in the V2 registry. The alpha does **not** automatically download or execute third-party code. A hosted cartridge runs trusted JavaScript with normal Scriptable privileges; it is not sandboxed. Only run files you trust. The hosted lifecycle, iCloud discovery, and widget URLs need physical iPhone verification; Node simulations are not a replacement for device testing.

## Folder layout

```text
Scriptable/
  pocketArcadeV2.js (installed Scriptable script)
  Pocket-Arcade/
    Games/
      Rift-Hopper/
        cartridge.json
        riftHopper.js
      ...
    Museum/
      cartridge.json
      pocketMuseum.js
```

The source and build tooling are in `System/`, `build-v2.cjs`, and `tests/`. Only the generated launcher and installed cartridge folders are needed on-device. Existing official game folders without a manifest are also recognized by their known entry names.

### Cartridge manifest (schema 1)

```json
{
  "schema": 1,
  "id": "example-game",
  "title": "Example Game",
  "genre": "Adventure",
  "icon": "dungeon",
  "entry": "exampleGame.js",
  "kind": "game",
  "version": "1.0",
  "developer": "Example Developer"
}
```

Use a unique lowercase kebab-case ID; entry is a single .js filename in the same folder, not a path. Only the explicitly declared entry is eligible to run; source modules, tests, and build scripts are not discovered as cartridges. Supported icons: game, dungeon, runner, space, puzzle, pet. Museum is a special facility, excluded from game counts. If IDs collide, local wins over iCloud and the launcher reports the duplicate. Missing or un-downloaded manifests and missing entry files are reported rather than executed.

## Saves and migration

Alpha 2 deliberately does **not** move any existing save files. The original twelve games and museum continue using their legacy local document checkpoint names. Folder-hosted cartridges receive the same Scriptable file manager globals and retain their code's existing save paths. The separate V2 registry imports V1 manual shortcuts, hidden entries and last selection on first launch without writing to the V1 registry. V2 has its own revision-based registry checkpoints. The migration planner describes the proposed per-cartridge central paths but performs no writes.

Use System / Saves to create and verify a timestamped local JSON backup of the official games and museum’s native checkpoint files. Recovery only restores valid checkpoint files when **both** slots for that cartridge are missing. Existing saves are never overwritten. Malformed checkpoints are preserved in the snapshot but not restored. Backups do not include WebView-only storage, community saves, or the launcher registry; copy them off-device for protection against device loss.

Before centralization, verify all twelve games and the museum in both modes. Then update standalone and hosted games to use a common save resolver, validate both revision slots, back up and verify the new records, switch authority per cartridge and retain a rollback path. Do not allow two independent writers. Rift Hopper legacy WebView-only storage may still depend on its origin, though its native museum checkpoint is preserved.

## Future contributor integration

The V2 branch is intentionally independent of the Issue #6 prototype. Review the contributor's PR when available, preserve the source and credit, and compare their return control, execution lifecycle, and save-path approach before adoption. The current two-step Done flow is an alpha fallback rather than the final UX.

## Development

```sh
node build-v2.cjs
node tests/alpha2.cjs
node tests/v2.cjs
node tests/native-v2.cjs
```

Tests cover manifests, discovery, deduplication, legacy aliases, registry migration, non-destructive save planning, trusted hosted execution in a mock, the existing handheld UI, direct widget launch routing and local HTML startup. Alpha 1 passed Adel’s initial on-device launch and save continuity testing. Alpha 2 still needs physical iPhone testing. See [Cartridge SDK](System/CARTRIDGE-SDK.md) for contributor guidance. The tests also cover SHA-256, remembered approval, favorites, resume, and safe backup recovery.
