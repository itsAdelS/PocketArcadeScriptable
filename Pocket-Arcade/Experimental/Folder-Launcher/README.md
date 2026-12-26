# Pocket Arcade Launcher

An alternative launcher that finds games in subfolders and keeps all saves in one place.

## Features

- Searches `Pocket-Arcade` and its subfolders; new games show up on their own, marked NEW
- Runs games inside the launcher, with a small tab at the left edge to return to the library
- Keeps saves in `Pocket-Arcade/Saves`, without changing any game file
- Recognizes Scriptable games (`.js`) and plain web games (`.html`)
- Small, medium and large Home Screen widgets

## Installation

1. Copy `pocketArcadeLauncher.js` into Scriptable's main folder in iCloud Drive.
2. Copy the `Pocket-Arcade` folder with the games next to it.
3. Run the launcher.

Games do not need to be installed or registered one by one.

## Saves

When a game is started from the launcher for the first time, its existing saves are moved from
Scriptable's main folder to `Pocket-Arcade/Saves`, unless there are saves for it already. From then on:

- A game started on its own no longer sees these saves. Start it from the launcher instead.
- Pocket Museum also has to be started from the launcher. It shows an older save once that game has
  been started from the launcher.

With iCloud enabled, saves are stored in iCloud Drive and sync between devices.

## Adding a game

Put it in any folder below `Pocket-Arcade`. Title, genre and symbol can be set with the usual header:

```js
// @pocket-arcade {"title":"My Game","genre":"Puzzle","icon":"puzzle"}
```

Folders named `src`, `tests`, `assets`, `lib`, `build` or similar are skipped.

## Troubleshooting

Set `DEBUG` to `true` in the script. The last few runs are then logged to `Pocket-Arcade/Saves/_log.txt`.
