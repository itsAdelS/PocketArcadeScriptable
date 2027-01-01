# Pocket Arcade 2.6.1 — Controller skins and PS1 Launcher

This is a **backwards-compatible launcher**. The original Pocket Arcade script and individual games remain unchanged. The goal is a gradual, backwards-compatible transition to an organized cartridge library.

## V2.6 controller skins

- Open **Menu → System / Saves → Controller Skins**. Choose **Import file** to open the direct WebView file picker. Select a `.paskin` or `.paskin.json`, preview it, then Apply.
- **Install sample** installs Mint Pocket from the firmware; **Files fallback** opens the native picker after Done; **Paste JSON** imports clipboard text. **Export** opens the native Files destination picker after Done.
- Remove custom skins or restore the original controller from the always-visible reset control. The selected skin persists locally. Duplicate IDs are rejected; custom skins are limited to 24, with files up to 2 MiB.
- Design custom skins with the [Skin Studio](https://itsadels.github.io/PocketArcadeScriptable/), download [Glacier](https://itsadels.github.io/PocketArcadeScriptable/skins/Pocket-Arcade-Glacier.paskin.json), and see [schema 1](Skins/SKIN-SDK.md). Skin files are artwork and metadata only, not executable code.
- Skins customize the launcher, not individual games' controls. Bluetooth and saved progress remain independent. Direct import/apply and all touch regions were device-confirmed; alternative import and export paths still need broader device coverage.

## Optional PS1 Launcher expansion (introduced in V2.5)

- The cartridge library has a **PS1 Launcher** button; controller users can access it from Menu → PS1 Launcher. It detects standalone scripts named `PCSX-ReARMed Launcher`, `PCSX-ReARMed-Launcher`, or the legacy `PocketStation` / `Pocket Station` in the Scriptable documents folders. Existing scripts are never replaced.
- Select **Open PS1 Launcher**, then tap Scriptable’s Done button to launch it as a separate Scriptable script. Reopen Arcade when you finish playing. No shared WebView or cartridge trust bridge is used.
- If missing, select **Install PS1 Launcher** and tap Done to review the native confirmation. The independent standalone launcher 0.1.12 source and license are pinned to an immutable commit and verified by SHA-256 before writing a new script to the Arcade script’s documents folder. Installation does not execute the new script automatically, and respects Offline Mode. Manual installation is available from the [PCSX-ReARMed Launcher repository](https://github.com/itsAdelS/PCSX-ReARMed-Launcher-Scriptable).
- The emulator and its user-supplied ROMs, BIOS, imported files, controller mappings, memory cards and save states remain independent of Arcade. Arcade does not distribute games/BIOS and its cartridge backup/restore does not manage Pocket Station data. No game assets or emulator binaries are included in Arcade.
- This PR does not promote a stable firmware release. Physical iPhone verification of detection, install, launch, cancellation, offline behavior and existing cartridge launch is required before updating the stable manifest.

## V2.4 features and compatibility

- Cartridge entries can now be up to 15 MiB (15,728,640 UTF-8 bytes) for store install/update, folder launches, and migration. Firmware and save-backup limits are unchanged. Actual device capacity may vary.

Inspired by DarthQuintus's folder-launcher and shared-WebView bridge proposal (PR #26). Credit and contributor history are recorded in the repository's contributor.md.

- Back up via System / Saves before testing, and keep a copy of the stable V2.2 launcher.
- Install V2.5.0 in place of the existing V2 script (same name). No cartridge source or save migrations are required.
- The offline startup sequence assembles a pixel-art Scriptable emblem and Pocket Arcade title, with the same original signature sound as Pocket Knight, then cuts cleanly to the menu in about three seconds. The logo still works silently if audio autoplay is unavailable. Tap or press any key to skip; Reduce Motion presents a brief, silent static logo. It plays only once per normal launcher invocation, never when returning from a game or on direct widget shortcuts.
- Seamless runtime is on by default when no explicit preference exists. System / Settings → Seamless launch can turn it off; previously saved Off choices remain respected.
- The primary button follows the highlighted cartridge: PLAY, CONTINUE for the last played game, or QUEUED when waiting for Done. Selecting another game lets you replace the queued launch without changing last-played history.
- Select an already trusted folder cartridge; it should open inside the existing Scriptable WebView, without tapping Done. New or changed builds use the normal queue and native trust approval on their first run.
- Tap the small left-edge tab to open the in-game system overlay, then choose Continue playing or Save & return to library. The latter gives the cartridge's usual save bridge a chance to flush; it cannot guarantee unsaved progress. Native Done exits the launcher in seamless mode.
- Test callback-driven games and timer-polled games, repeated launches, offline play, and existing saves. Disable Seamless for unsupported cartridges (including those with multiple WebViews or custom native navigation handlers), or restore V2.2 if necessary. Widget shortcuts, standalone launches, and migration verification retain classic launch.
- The maintainer approved Alpha 2, the RC1 boot sequence and the RC2 → RC3 in-app update and rollback on a physical iPhone. V2.3.0 retains those tested behaviors. This is not a security sandbox. Existing exact-source approval remains mandatory; no automatic new-code execution is added.

## Firmware updates — install the loader once

1. If your current launcher predates RC2, replace it once with V2.3.0, keeping the exact Scriptable script name. This embedded source stays as the offline recovery image; no root script is rewritten by updates.
2. Open Menu → System / Saves → Firmware updates. Check the stable release channel, or explicitly check the preview channel for test builds. Offline Mode disables network checks and installs.
3. Choose Install update, tap Done, and confirm the native prompt. The launcher checks the exact pinned source, byte count, Git blob hash and SHA-256 digest, compiles without executing, and verifies an inactive local firmware slot before activating it.
4. Reopen the same launcher normally. The first successful library poll confirms the trial boot. Until then, widgets and direct shortcuts use the embedded recovery image. No new Scriptable script is created, and games, saves, settings and trust records stay intact.
5. Roll back from the firmware screen if necessary; the previous valid release or embedded image is retained. An interrupted trial selects recovery on the next normal launch. If both firmware slots fail validation, the embedded source runs. For manual emergency recovery, delete only the local Pocket-Arcade/Firmware folder (not the Pocket-Arcade root); alternatively reinstall the embedded updater script. This affects firmware only.

Firmware packages and activation records live in the local Scriptable documents folder under Pocket-Arcade/Firmware, independent of iCloud script syncing. They are shared among updater-capable copies of the launcher on the same device. Checksums protect against corrupted/mismatched downloads; the fixed official repository is the trust root, not a separately signed release system. No community source or cartridge can supply firmware through the update screen. Preview is explicitly requested and should be used only for testing.

Release workflow: commit a built launcher first, then run `node Pocket-Arcade/generate-firmware-manifest.cjs <full-firmware-commit-sha> stable "Release notes" > Pocket-Arcade/System/firmware-release.json` and commit the manifest separately to avoid a self-referential hash. Stable versions must not contain a prerelease suffix. The stable launcher checks the preview manifest on main as well; publish an explicitly requested preview by committing a newer preview build on a development branch, then updating only `System/firmware-preview.json` on main with its pinned commit. RC2/RC3 used the earlier development-branch preview URL; users on those candidates can upgrade through the stable channel. Never overwrite the root script or automatically execute a freshly downloaded package in the current session.

## Install V2 on iPhone

1. Install Scriptable. Open [pocketArcadeV2.js](pocketArcadeV2.js), select Raw, and copy the entire script into a new Scriptable script named **Pocket Arcade V2**. If upgrading a launcher that already has Firmware updates (RC2 or later), use its stable channel instead of copying source. Leave V1 and individual game scripts installed until you verify their folder counterparts.
2. Run Pocket Arcade V2. First-time users can install from the Cartridge Store or use the Migration Assistant. Existing users skip setup. The store automatically creates the local game folders and manifests; the GitHub ZIP is optional.
3. Select a folder cartridge and press A/Start. A compatible, already approved cartridge opens seamlessly. If the launch is queued, tap Scriptable's Done button and choose Trust this version, Run once, or Cancel if prompted. Changed code requires new trust. Use the in-game Pocket Arcade tab to return from seamless mode; use Done in classic mode.
4. For existing standalone games, Menu → Run standalone is available when installed. Configure a Scriptable widget targeting Pocket Arcade V2 if desired.

The launcher does not automatically execute downloaded or discovered third-party code. Hosted games execute with normal Scriptable privileges and are not sandboxed. Only run code you trust. The original V2 stable release passed all 21 reported iPhone device checks; V2.3 Alpha 2 also passed the maintainer’s seamless runtime and save checks.

## Diagnostics and release verification

Menu → System / Saves → Diagnostics generates a report from the current library. Inspect the preview and use Copy report to put the exact report on your clipboard. Nothing is transmitted automatically. It lists official installed cartridge IDs, recognized version formats, storage type, settings and category counts for discovery warnings. Custom entries and sources are counted rather than named. Raw errors, paths, source URLs, trust fingerprints, device identifiers and save contents are omitted. Include the report and reproduction steps in a GitHub issue only if you choose to share it.

The official store checks the V2.4 main-branch catalog first, then the compatible V2.2 main-branch catalog, then the V2.2 device-test branch, then the bundled catalog. The internal official installation-source identity remains compatible with prior alpha/beta markers. No migration of save content or game source changes in V2.0.

## Beta 1 system polish

First-time V2 users see a setup screen with three choices: browse the store, migrate existing official games, or open the library. Existing V2 registries bypass setup; System / Settings offers the guide again. Setup does not automatically copy, archive or delete anything.

The library includes title/genre search, a genre cycle, favorites filter, and sorting (favorites first, A–Z, Z–A, genre, last played first). Search and filters are session-only; sorting is retained across restarts. Continue Playing remains available even when a filter is active.

System / Settings stores the choice of folder-first or standalone-preferred launch, and Offline Mode. Standalone-preferred only applies if the corresponding standalone script actually exists; Test Folder in Migration Assistant always executes the folder cartridge. Offline Mode disables store network requests/downloads, showing the bundled official catalog. Locally installed games still work; a specific cartridge may depend on network resources. The catalog connection indicator reports the last catalog check, not the device's internet status. Different-build counts compare pinned content rather than semantic versions. The store includes descriptions, published download sizes and installed version where known.

System / System info reads the installed entry file sizes (not total app disk usage), official/native save checkpoint metadata and local backup count. Save overview displays both known checkpoint slots per official cartridge. No save content is modified, migrated, or decoded for this overview. Community and WebView-only data are not included.

The Squirtle gamepad now supports action focus on setup, filters, cartridge options, system menu, settings and info/save pages. Up/down and left/right navigate actions; A/Start activates, B returns. Save overview up/down selects a save row. Text entry and native dropdowns use the iOS keyboard/touch. Existing store and migration control mappings remain intact.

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

## Cartridge Store (Alpha 3.1)

Open Cartridge Store from the library. Its official catalog initially contains sixteen games and the museum. Check for updates fetches the main catalog, falls back to the V2 development branch, then to the bundled catalog if offline. The catalog lists pinned GitHub commit URLs, UTF-8 byte counts and Git blob checksums. A differing installed entry is shown as a different build available, not necessarily a newer semantic version. Downloads require an explicit install/update confirmation; they never execute automatically. First launch still requires approval of the downloaded source.

The store writes into local Scriptable documents only. It may update an official local folder with a matching manifest and entry, retaining old entry and manifest in `Pocket-Arcade/Store-Archive`. Existing standalone scripts and iCloud or noncanonical folder installs remain untouched. Store-managed installations can be archived (not permanently deleted); native saves are retained. Community cartridges should keep saves outside their installation directory. Removing a community source only unregisters its catalog; scripts already installed remain. Re-add its source to manage them again. If an update fails, the previous files are restored where possible; interrupted transactions can be recovered from Store-Archive in Files. Archive folders can grow and are not automatically purged.

Community catalogs must be raw public GitHub JSON URLs explicitly registered in Sources. Entries must have unique IDs, cannot use official IDs, and must point to a pinned 40-character commit in the same repository. Official IDs take precedence. No network request occurs in widgets, discovery, or ordinary game launches. Manual store refresh is required for notifications. Catalog checksums detect mismatch, not malicious publishers or signatures; trust and review source code.

## Migration Assistant (Alpha 4)

From Menu → System / saves → Migration assistant, scan both local and iCloud Scriptable documents for the 16 known official game names and Museum. Unknown scripts, the V1/V2 launchers, and unrelated files are not eligible. Scan is read-only. The list identifies widget-capable and WebView-storage-using code heuristically; Scriptable does not expose a list of which standalone widgets/shortcuts are actively in use.

**Copy missing** backs up official native save checkpoints and creates verified local cartridge folders for unique recognized standalone scripts where no folder exists. Duplicate standalone names or versions require selecting a specific original using Copy. Existing folder entries are never overwritten. Scripts not downloaded from iCloud must be downloaded in Files first. Failed staging copies are retained in Migration-Staging; originals are untouched.

**Test folder** queues the hosted cartridge. Tap Done to run, confirm trust if needed, verify progress in the game and tap Done to return to the migration screen. A successful hosted return records the exact entry source fingerprint and location in the V2 registry. Changes invalidate that verification. A successful return alone does not prove progress was preserved.

**Archive** becomes enabled only after the exact folder build successfully returns; if the folder contains a different build, the confirmation explicitly identifies that. Tap Done and confirm you tested progress and no longer need that standalone widget, V1 launcher shortcut or automation. The original script moves (same storage location) into Pocket-Arcade/Migration-Archive with verified metadata, after a native save backup. It is not deleted. **Restore** copies it back under its original filename only if that name is unoccupied, keeping the archive. The folder cartridge remains active; you can run standalone explicitly. Archive and restore are individual operations, intentionally not a bulk destructive action.

Use D-pad up/down to select rows, left/right or L/R to choose actions, A/Start to activate, B to cancel/back. SELECT opens Migration from System / saves. Individual game widgets require their standalone scripts; do not archive them unless you are sure they are unused. Any community or unknown script must be managed manually. Backups do not capture WebView-only storage; verify game progress before archive, especially Rift Hopper. Centralized save path migration is deferred until each game's native and WebView storage can be validated; no game or active save has been changed.

## Saves and migration

Alpha 2 deliberately does **not** move any existing save files. The original twelve games and museum continue using their legacy local document checkpoint names. Folder-hosted cartridges receive the same Scriptable file manager globals and retain their code's existing save paths. The separate V2 registry imports V1 manual shortcuts, hidden entries and last selection on first launch without writing to the V1 registry. V2 has its own revision-based registry checkpoints. The migration planner describes the proposed per-cartridge central paths but performs no writes.

Use System / Saves to create and verify a timestamped local JSON backup of the official games and museum’s native checkpoint files. Recovery only restores valid checkpoint files when **both** slots for that cartridge are missing. Existing saves are never overwritten. Malformed checkpoints are preserved in the snapshot but not restored. Backups do not include WebView-only storage, community saves, or the launcher registry; copy them off-device for protection against device loss.

Before centralization, verify all twelve games and the museum in both modes. Then update standalone and hosted games to use a common save resolver, validate both revision slots, back up and verify the new records, switch authority per cartridge and retain a rollback path. Do not allow two independent writers. Rift Hopper legacy WebView-only storage may still depend on its origin, though its native museum checkpoint is preserved.

## Future contributor integration

The V2 branch is intentionally independent of the Issue #6 prototype. Review the contributor's PR when available, preserve the source and credit, and compare their return control, execution lifecycle, and save-path approach before adoption. The current two-step Done flow is an alpha fallback rather than the final UX.

## Development

```sh
node build-v2.cjs
node tests/rc1.cjs
node tests/release-check.cjs
node tests/beta1.cjs
node tests/alpha4.cjs
node tests/alpha3.cjs
node tests/alpha2.cjs
node tests/v2.cjs
node tests/native-v2.cjs
```

Tests cover manifests, discovery, deduplication, legacy aliases, registry migration, non-destructive save planning, trusted hosted execution in a mock, the existing handheld UI, direct widget launch routing and local HTML startup. Alpha 1 passed Adel’s initial on-device launch and save continuity testing. Alpha 2 passed eight device tests. Alpha 3 and its controller hotfix passed Adel’s device tests. Alpha 4 passed all eight reported device tests. Beta 1 passed all ten reported device tests. RC1 passed all 21 reported device tests. The stable promotion reruns the automated release checks. See [Cartridge SDK](System/CARTRIDGE-SDK.md) for contributor guidance. The tests also cover SHA-256, remembered approval, favorites, resume, and safe backup recovery.

### Refreshing the official catalog

After game changes are committed to Git, run `node Pocket-Arcade/generate-store-catalog.cjs <full-game-commit-sha>` in the repository, then commit the V2.2 catalog; rebuild the launcher only for firmware changes or to refresh its bundled offline catalog. This avoids self-referential commit URLs. The generator currently expects the original twelve games and museum; expand that list and V2 built-ins deliberately when adding official cartridges.

### Store controller navigation (Alpha 3.1)

From the library, open Menu and press SELECT to enter the store. Up/down selects a cartridge; left/right or L/R cycles the highlighted available action. A or START activates it (install/update/archive require confirmation); B cancels confirmation or goes back; SELECT enters Sources. Installed playable cartridges can launch with Play. In Sources, up/down selects a source, A confirms removal, START adds a typed URL, and B returns to Store. Text entry uses the iOS keyboard.

## Upgrading from 2.0

Replace the existing launcher script in place (keep its name). The versioned v21 catalog preserves compatibility with older 2.0 launchers. Open the store and check for updates. Test-source installs for Solitaire, Casino, Kaiju and Forge show Update even when the code is identical: the operation adopts the official build in place, archives prior cartridge files, and refreshes trust. Local edits or conflicts are not overwritten. Existing game saves stay at their original paths. The four test sources are hidden from the source list because they have graduated to the official catalog. Update Museum to 2.1.0 and visit the Arcade Annex. Backups now include the four new game checkpoint pairs.

## Releasing a new official cartridge (2.2 and later)

1. Build a self-contained game in Pocket-Arcade/Games/<folder> with a schema-1 cartridge.json. Use a unique lowercase kebab-case ID and commit the tested game.
2. During testing use a dedicated test-catalog.json on feature/<id>. For automatic adoption, use the same ID, entry filename and the final repository folder.
3. After device approval, generate System/store-catalog-v24.json and System/store-catalog-v22.json from the full game commit SHA using generate-store-catalog.cjs. Review the pinned URLs, exact blob hashes, byte sizes, metadata and catalog diff; commit the catalog in the same release PR. Merge the PR. Existing 2.2 launchers see the new game after Check for updates, with no firmware replacement. Keep old store-catalog.json and store-catalog-v21.json compatible with older launchers.
4. Players explicitly install or update. First-run source trust remains required. No code runs during catalog refresh. The catalog is capped at 512 entries and 1 MiB; V2.4 downloads are capped at 15 MiB. The generator maintains a separate V2.4 catalog and keeps the legacy V2.2 catalog compatible with the 5 MiB cap. The official catalog is fetched from this repository, with a validated cached or bundled fallback.
5. For all future games use native checkpoint filenames pocket-arcade-game-<id>-v1-0.json and pocket-arcade-game-<id>-v1-1.json, with {rev,state}. Backup/restoration supports this reserved namespace even if the cartridge is archived; older saves remain unchanged. Museum is independent: add a read-only adapter and publish a Museum cartridge update when desired, without firmware changes.
