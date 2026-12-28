# Pocket Arcade V2 — Cartridge SDK (V2.0)

A cartridge is a self-contained Scriptable JavaScript game and manifest. There is no required external package or shared runtime API.

Install in either the local or iCloud Scriptable documents directory:

```text
Pocket-Arcade/Games/My-Game/
  cartridge.json
  myGame.js
```

```json
{
  "schema": 1,
  "id": "my-game",
  "title": "My Game",
  "genre": "Puzzle",
  "icon": "puzzle",
  "entry": "myGame.js",
  "kind": "game",
  "version": "1.0.0",
  "developer": "Your name"
}
```

Use a unique lowercase kebab-case ID, a title of up to 40 characters, and a single .js entry filename without directories. Icons: game, dungeon, runner, space, puzzle, pet. Developer and version are optional display metadata, not proof of identity or automatic update checks. Do not reuse an official cartridge ID. Local installations take precedence when duplicate IDs are discovered.

## Minimal entry

```js
const view = new WebView();
await view.loadHTML('<html><body><h1>My Game</h1></body></html>');
await view.present();
Script.complete();
```

Folder cartridges are hosted inside the launcher during app runs. The user taps Done on the launcher to begin the queued game, and Done on the game to return. The host intercepts Script.complete so that it does not end the entire launcher. Keep each entry compatible with ordinary standalone Scriptable execution too. Avoid reopening the launcher recursively. Keep HTML local where possible and release timers or other resources when your game ends.

Use your own stable, namespaced save filenames. Do not write other cartridges' saves or the V2 registry. Existing official games retain their original native paths. New official games must use the reserved local pair pocket-arcade-game-<id>-v1-0.json and pocket-arcade-game-<id>-v1-1.json with {rev,state}; V2.2 backs up and restores these without a per-game allowlist. Other community-managed paths are not automatically backed up. If using checkpoint pairs, write and verify the inactive slot before relying on it. WebView storage may depend on the origin; native files are preferable for durable saves.

## Trust and lifecycle

Discovery never runs an entry. The user must explicitly select a cartridge and approve its first run. Remembered trust fingerprints the exact entry source with SHA-256 and ties it to its path and storage location. An edited or replaced entry requires reapproval; approval can be forgotten in the cartridge menu. This is not a sandbox, signature verification, or validation of code loaded by the entry at runtime. Prefer self-contained files and review all dependencies before trusting a cartridge. The launcher does not automatically download new code.

Test standalone and folder-hosted runs, two consecutive launches, cancellation, game exit and save continuity on an actual iPhone. Include your manifest and entry in a contribution; include any required assets and their licenses. Do not assume a widget can present an interactive WebView.


## Publishing a community catalog

Create a JSON file in your public GitHub repository with schema 1 and an entries array. Each entry extends the normal manifest with:

- `url`: raw.githubusercontent.com URL at a full 40-character commit SHA in the same repository, ending in the entry filename.
- `blob`: Git blob SHA-1 (from `git rev-parse COMMIT:path/to/game.js`).
- `bytes`: exact UTF-8 byte count (from `git cat-file -s COMMIT:path/to/game.js`).

Publish the catalog after the cartridge commit. Share the raw URL to the catalog JSON (a branch URL is allowed for catalog discovery). Use a unique ID that does not collide with existing official or community cartridges. Only self-contained single-file JavaScript entries are installed. V2.4 supports up to 15 MiB (15,728,640 UTF-8 bytes); older firmware supports at most 5 MiB. Persist community saves outside the cartridge folder so archiving/reinstalling does not hide them. Catalogs are never executed and the user must approve the entry before running it. Catalog checksums are not code signatures.

## Reporting cartridge issues

Provide your cartridge ID and manifest version, a description of the steps to reproduce, and the launcher diagnostic report if you choose. Diagnostics do not include custom script names or source URLs. Do not include personal data, secrets, or save contents.

## Official releases (V2.2+)

The V2.4 official catalog is System/store-catalog-v24.json on main; System/store-catalog-v22.json remains compatible with the 5 MiB legacy limit. The generator writes both catalogs and retains the last compatible release for oversized updates where available. A new game manifest and its tested entry are committed first, then the generated pinned catalog is committed in the same release PR before merge. Use node Pocket-Arcade/generate-store-catalog.cjs <full commit SHA>. V2.2 users refresh the Store to discover the release. No launcher rebuild is needed for catalog-only releases. Test-store adoption requires the exact same-repository feature/<id>/Pocket-Arcade/Games/<folder>/test-catalog.json source and an unmodified installed entry. The old catalogs remain frozen for compatibility.

