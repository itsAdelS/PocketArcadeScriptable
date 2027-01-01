# Pocket Arcade V2 changelog

## 2.6.1 — PS1 Launcher rebrand (2027-01-01)
- Rename the optional expansion to PS1 Launcher and clarify that it integrates the existing EmulatorJS and PCSX-ReARMed projects.
- Pin the renamed standalone repository's launcher 0.1.12 and verify the source and license before installation.
- Recognize both new and legacy script names and keep existing storage and saves unchanged.

## 2.6.0 — Controller skins (2026-12-31)

- Add open, data-only `.paskin` schema 1 with 11 mapped controls and classic/custom geometry, embedded PNG/JPEG artwork, and validation for size, aspect ratio, and control overlap.
- Add local skin manager with preview, apply, persistent selection, export, removal and a permanent original-controller recovery button.
- Add direct WebView file import, native Files fallback, clipboard import, UTF-8 BOM handling and an offline Mint Pocket sample.
- Publish the browser-based [Skin Studio](https://itsadels.github.io/PocketArcadeScriptable/) and the creator-tested Glacier skin. No account or network upload is required to edit artwork.
- Device-tested direct import, application, and all eleven touch controls. Native fallback and export have not yet received independent device confirmation.
- Existing firmware rollback, game saves, Pocket Station integration and cartridge controls remain unchanged.

## 2.5.0 — Pocket Station expansion (device-test candidate, 2026-12-31)

- Add an optional, separately installed Pocket Station expansion to the library and controller-accessible Menu.
- Detect existing standalone scripts, queue external launch until Done, or offer an explicit pinned and verified install when missing. Respect Offline Mode, retain existing scripts, and never auto-run newly installed code.
- Independent emulator library, BIOS, controller profiles and save storage; no changes to original cartridge catalog, Museum, legacy save formats, or seamless runtime. No games, BIOS or emulator binary assets bundled.
- Stable firmware manifest is intentionally unchanged pending the maintainer’s iPhone test.

## 2.4.1 — Signature startup (2026-12-29)

- Embed the approved original Pocket Arcade startup sting from Pocket Knight and retime the five-layer pixel logo to match.
- Keep the startup cover opaque from first paint until the library is ready; no intermediate menu flash.
- Stop sound on skip and preserve one-time cold boot, silent reduced-motion, and silent direct-launch/return behavior. Autoplay restrictions fall back to the visual-only logo.
- Retain the 15 MiB cartridge limit, existing saves, and verified firmware update/rollback.

## 2.4.0 — Larger cartridges (2026-12-28)

- Raise the single JavaScript cartridge limit from 5 MiB to 15 MiB for store downloads, folder launch (classic and seamless), and migration.
- Use bounded typed buffers for SHA-1/SHA-256 hashing, preserving exact UTF-8 byte counts and existing trust fingerprints.
- Separate the V2.4 official catalog from the legacy-compatible 5 MiB feed. Firmware packages, backup limits, save paths and approval requirements are unchanged.
- Automated regression and size-boundary tests; physical iPhone memory/performance check pending.

## 2.3.0 — Stable firmware release (2026-12-27)

- Promotes the maintainer-approved RC3 firmware after physical iPhone testing of seamless launch, persistent saves, startup animation, in-app firmware download, restart and rollback.
- A permanent launcher and verified local A/B firmware slots eliminate repeated script replacement. Stable and explicitly requested preview manifests live on the main branch so development branches can be cleaned up.
- Seamless launch, classic fallback, local save paths, trust and cartridge installation behavior retained. Pixel startup sequence plays once per normal launcher invocation.
- Thanks to DarthQuintus for the shared-WebView folder-launcher proposal (PR #26), which inspired the seamless runtime.
- Production promotion changes version labels, release-channel routing and documentation only; no cartridge or save changes.

## 2.3.0-rc.3 — Firmware transport verification

- Identical updater and cartridge behavior to RC2; version labels only. Published through the explicit preview channel to verify in-app update and rollback on iPhone.

## 2.3.0-rc.2 — In-app firmware updater (device-test candidate)

- Permanent embedded recovery image, explicit official stable/preview firmware checks, pinned source and checksum verification, syntax validation and staged local A/B update slots.
- Reopen the same script to activate the downloaded firmware. Trial boot confirmation, automatic startup recovery, explicit rollback and Offline Mode support.
- Existing cartridge store, registry, saves, script identity and trust checks unchanged. User-approved RC1 boot sequence retained. Physical update-path test required.

## 2.3.0-rc.1 — Console boot sequence

- Offline, five-piece pixel-art Scriptable emblem assembly, Pocket Arcade pixel wordmark, and fade into the library. Skippable, Reduce Motion aware, and shown once per normal launcher invocation.
- Seamless launch defaults on when no explicit choice is saved; previously saved Off settings remain respected. Classic launch and exact-source trust checks remain.
- Alpha 2 passed physical iPhone checks. RC1 boot animation and default preference require final device verification. Original shared-WebView concept credited to DarthQuintus (PR #26).
- No cartridge source, save format, download or migration changes.

## 2.3.0-alpha.2 — Device-test fixes

- Never clear the shared native WebView request callback with null; custom request handlers require classic launch.
- Return loads the library snapshot and status together, avoiding an extra native evaluation immediately after navigation.
- Primary cartridge button follows highlighted selection and distinguishes Play, Continue and Queued. Queueing does not overwrite last-played history.
- Device retest required; cartridge sources and saves unchanged.

## 2.3.0-alpha.1 — Seamless runtime (experimental)

- Shared native WebView for the library and previously trusted folder cartridges, inspired by DarthQuintus's proposal in PR #26.
- Opt-in persistent setting, classic queue/approval fallback, and return-to-library overlay.
- Serial native bridge, callback release and best-effort save drain, timer cleanup and guarded return. Native Done closes the launcher.
- Existing save paths, store catalog, standalone/widget launch and cartridge sources unchanged. Device verification required.

## Official cartridge release — Pocket Bowling 0.3.1

- Original 3D bowling, solo/CPU and 2–4 player pass-and-play, six alleys, 24 balls, eight pin sets, ten trail options, thirty achievements and strike replays.
- Ships the device-approved ribbon-trail build unchanged in the V2.2 catalog. Matching test installations can adopt the official cartridge in place; native saves and records are retained.
- No firmware, legacy catalog or Museum changes.

## Official cartridge release — Pocket Squadron 0.7.0

- Fifteen campaign missions, twelve aircraft, thirty major/miniboss encounters, three difficulties and unlockable Endless Survival and Boss Rush.
- Ships the device-approved build unchanged in the V2.2 catalog. Matching test installations can adopt the official cartridge in place; saves are retained.
- No firmware, legacy catalog or Museum update required.

## 2.2.0 — Dynamic official releases (device-test candidate)

- Official catalog can register new games without firmware changes; trusted repository path and pinned integrity checks remain mandatory.
- Existing V2.0 and V2.1 catalogs remain compatible. New releases use store-catalog-v22.json.
- Dynamic official games can adopt matching test installs, archive and update safely; a locally edited or conflicting install is protected.
- Validated cached catalog for offline use; future namespaced save checkpoint pairs included in backup/recovery.
- Catalog generator and release check no longer require a fixed cartridge count.


## 2.1.0 — Expanded library (device-test candidate)

- Sixteen official games plus Museum: Solitaire, Casino, Kaiju and Forge graduate from test catalogs.
- Safe explicit adoption of unmodified test-store installs in place; edited or conflicting copies remain protected.
- Versioned catalog keeps firmware 2.0 compatible; existing save/registry paths unchanged.
- Backup and diagnostics cover the new checkpoint pairs. Museum adds Arcade Annex and five trophy conditions while preserving the Original Twelve milestone.


## 2.0.0 — Stable release (2026-12-24)

- Promoted RC1 after all 21 reported physical iPhone tests passed.
- Version labels and documentation updated; no new game, save, or launcher behavior changes.
- V1 launcher remains available for standalone and individual widget users.

## 2.0.0-rc.1 — Release candidate (2026-12-24)

- Feature freeze; no game or active save changes.
- Preview/copy diagnostics with explicit consent and redacted discovery categories.
- Official catalog prioritizes main, then the development branch, with bundled fallback; existing official store marker identities are unchanged.
- Updated installation and migration guide, contributor guide and release checks.
- Verified all 13 pinned entries against Git blob checksums, byte counts, manifests and hosted-source syntax. All eight launcher/release checks and 17 existing gameplay regression suites pass in Node. Actual Scriptable/WebView, hardware input, fresh-install and save continuity checks remain release gates.

## 2.0.0-beta.1

- First-boot setup, search, genre/favorites filters, persistent sort and launch preferences.
- System information, native save overview, store descriptions and download size, offline mode, expanded gamepad navigation.
- Ten reported device tests passed.

## Alpha 4

- Migration Assistant: verified standalone copying, per-build test gating, individual archival, restore without overwrite, and native backups.
- Eight reported device tests passed.

## Alpha 3 / 3.1

- Cartridge store, verified pinned downloads, archive-preserving updates, community catalogs and publishing tooling.
- Squirtle store/source navigation hotfix.
- Eight reported device tests and controller fix verified.

## Alpha 2

- Remembered source approval, favorites, Continue Playing, metadata, verified backups and missing-only recovery.
- Eight reported device tests passed.

## Alpha 1

- Separate V2 launcher with folder discovery, backwards-compatible standalone execution, hosted return and dynamic widgets.
- Initial device tests passed.

## Legacy V1

The original launcher and standalone scripts remain in the repository. V2 does not require centralized save migration and preserves the existing native checkpoint layout. Individual game widgets may still require standalone scripts.
