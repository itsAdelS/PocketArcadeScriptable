# Folder Launcher (experimental)

An optional launcher that finds games in subfolders and runs them in its own view, with a small tab to return to the library. It does not replace the existing launchers and does not change any cartridge.

## Installation

1. Copy `pocketArcadeLauncher.js` into Scriptable's main folder.
2. Put the `Pocket-Arcade` folder with the games next to it.
3. Run the launcher. Games do not need to be registered.

Small, medium and large Home Screen widgets are included. Tapping a game in the medium or large widget starts it directly.

> The launcher runs the games it finds with normal Scriptable permissions and does not ask for approval first, unlike V2. Only put scripts you trust into the folder.

## How games are found

The launcher searches `Pocket-Arcade` and its subfolders, up to five levels deep, on every start and while the library is open. New games are marked NEW.

- **Folder with a `cartridge.json`:** only the script named in `entry` is listed. Title, genre and icon come from the manifest. Other files in that folder, such as `native.js` or `page.html`, are ignored. If the manifest is invalid or the entry is missing, the folder is skipped and a warning is written to the console.
- **Folder without a manifest:** scripts that use a `WebView` and plain web games (`.html`) are listed. A script can describe itself with a header:

  ```js
  // @pocket-arcade {"title":"My Game","genre":"Puzzle","icon":"puzzle"}
  ```

Skipped folders include `src`, `tests`, `vendor`, `assets`, `build`, `development`, `System`, `Backups`, `Store-Archive`, `Migration-Archive` and `Migration-Staging`.

## Running a game and returning

The launcher uses a single `WebView` for the library and all games. It reads the game's source and runs it with its own versions of `WebView`, `Script` and `importModule`. When the game creates its first `WebView`, it gets the one that is already open. `Script.complete()` does nothing there, so the launcher keeps running.

A slim tab sits at the left edge of the game. The first tap opens it, the second one returns to the library:

1. The launcher tells the page that it is going to the background, which is when games usually save.
2. If the game is waiting for an answer from its page, it can still deliver its last save.
3. The library is loaded into the same view.

Two details matter on iOS:

- Calls to a page are handled one after another. An unanswered call blocks all later ones, even on the next page. The tab therefore answers the call the game is waiting on.
- After `present()`, the launcher makes no calls into a game's page for 1.2 seconds. Calls during the opening animation could leave the view black.

## Saves

Saves are not moved or redirected. Games get Scriptable's real `FileManager` and the normal `localStorage`, so they use the same save files here, in V2 and when started on their own. V2 backups keep working.

The launcher only stores its own state, such as the last played game, in `Pocket-Arcade/Launcher`.

### Coming from the first version

The first version of this launcher (first commit of the pull request, also attached to issue #6) moved saves to `Pocket-Arcade/Saves`. This version does not read that folder. To keep using those saves, copy a game's `.json` files from there back to Scriptable's local main folder (On My iPhone). If newer files with the same names already exist there, decide which ones to keep first.

## Known limitations

- Only one `Pocket-Arcade` folder is used. If there is one in iCloud Drive, it wins, and games installed locally by the V2 store are not listed.
- There is no source approval as in V2, and no store, backup or gamepad navigation.
- Duplicate cartridge IDs are not detected.
- Only the first `WebView` of a game is shown inside the launcher.
- If a game does not save when its page goes to the background, progress since its last save can be lost on return.

## Testing

**This version has not been tested on an iPhone yet.**

Automated run on a Mac with ScriptX, a Scriptable-compatible app, using repository state `c163778`:

- All 19 games and the museum are listed, without any development files.
- Each one opens, shows its page and the tab, and returns to the library after two taps on the tab.
- Save files stay in the main folder, and no copies are created elsewhere.
- A test cartridge counted up in a file and in `localStorage`. The count continued correctly from a standalone run to a run in the launcher and back.

The run used a copy of the launcher that picks the games and taps the tab by itself. It depends on ScriptX, so it is not included here.

## Troubleshooting

Set `DEBUG` to `true` in the script. The last few runs are then logged to `Pocket-Arcade/Launcher/_log.txt`.
