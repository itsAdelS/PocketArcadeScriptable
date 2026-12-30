# PocketArcadeScriptable

# 🎮 Pocket Arcade

A collection of original, retro-inspired games built entirely
in JavaScript for the Scriptable app on iOS.

Pocket Arcade started as an experiment to see whether a
simple arcade game could be launched from an iPhone Home
Screen widget. It eventually evolved into a modular virtual
handheld console with its own growing library of games.

No accounts. No advertisements. No microtransactions.
Just games.

## Pocket Arcade V2.2

**Firmware 2.2.0 supports new official games through catalog updates, without rebuilding the launcher.** The initial library contains sixteen games. The original V1 launcher remains available and your old scripts and saves stay in place.

### Install V2 (one script)

1. Install [Scriptable](https://scriptable.app/) on iOS.
2. Open [pocketArcadeV2.js](pocketArcadeV2.js), select **Raw**, and copy all of its text into a new Scriptable script named **Pocket Arcade V2**.
3. Run the script. Choose **Browse cartridge store**, **Migrate existing games**, or **Open library**.
4. To install a game, open the store, select the cartridge and confirm Install. For folder games, select A/Start, tap Scriptable's Done button, and approve the trusted entry on its first run. Done on the game returns to the launcher.
5. Optional: add a Scriptable Home Screen widget and select Pocket Arcade V2 as its script. Choose a small, medium, or large widget.

**Existing V1 users:** do not delete your scripts first. Use Menu → System / Saves → Migration Assistant; copy missing, test saved progress, and archive an original only when you no longer need its individual widget, V1 shortcut, or automation. Archives can be restored without overwriting an occupied filename. Native saves remain at their original paths; WebView-only data needs your own progress check.

V2 supports favorites, library filtering, remembered trust, a cartridge store, community catalogs, save backup/recovery, and controller navigation. See the [complete V2 guide](V2-README.md), [changelog](CHANGELOG.md), and [cartridge SDK](System/CARTRIDGE-SDK.md).

For bug reports, open Menu → System / Saves → Diagnostics, review the report, and copy it into your GitHub issue. It excludes raw paths, custom script names and save contents, and is never sent automatically. Hosted JavaScript is not sandboxed; install and run only code you trust. Store downloads require connectivity unless you enable offline mode to browse the bundled catalog.

---

## 🕹️ Game Library

| Game | Genre |
|---|---|
| Rift Hopper | Endless Runner |
| Pocket Depths | Dice-Based Dungeon Roguelike |
| Star Drift | Space Shooter |
| Pocket Angler | Cozy Fishing RPG |
| Pocket Pursuit | Isometric Arcade Driving |
| [Pocket Grimoire](Games/Pocket-Grimoire/README.MD) | Real-time card battler |
| [Pocket Beat](Games/Pocket-Beat/README.MD) | Rhythm arcade |
| [Pocket Pinball](Games/Pocket-Pinball/README.MD) | Physics arcade |
| [Pocket Abyss](Games/Pocket-Abyss/README.MD) | Underwater exploration |
| [Dead Signal](Games/Dead-Signal/README.MD) | Twin-stick survival shooter |
| [Pocket Pool](Games/Pocket-Pool/README.MD) | 8-ball billiards |
| [Pocket Chess](Games/Pocket-Chess/README.MD) | 3D chess strategy |
| Pocket Solitaire | Klondike and Spider |
| Pocket Casino | Offline virtual-credit casino |
| Pocket Kaiju | Isometric destruction |
| Pocket Forge | Blacksmith crafting |
| [Pocket Squadron](Games/Pocket-Squadron/README.md) | Vertical arcade shooter |
| [Pocket Knight: The Hollow Crown](Games/Pocket-Knight/README.md) | Gothic Metroidvania · 2.4+ |

Each game can be launched independently through Scriptable
or accessed through the Pocket Arcade cartridge launcher.

## 🏛️ Pocket Museum

[Visit the Pocket Museum](Museum/README.md), a walkable five-room gallery celebrating all sixteen cartridges, with four themed wings, eighteen record-based trophies, and individual exhibits for every game. It reads local saves without modifying them. Install the museum and register it in the launcher (or update the launcher for automatic recognition). The updated Rift Hopper mirrors its best score for the museum.

## 📲 Standalone games and legacy V1 installation

1. Download Scriptable from the iOS App Store.
2. Download or copy the JavaScript file for your chosen game.
3. Create a new script inside Scriptable.
4. Paste the JavaScript code into the script.
5. Name the script after the game.
6. Run the script and enjoy!

To use the Pocket Arcade launcher, install its script using
the same process. Compatible games can be discovered from
your installed Scriptable scripts. If a game does not appear automatically,
press SELECT in Pocket Arcade and register its exact Scriptable script name.

## 🧩 Home Screen Widgets

Supported games include small, medium, and large widgets
that display different information based on their size.

Widgets act as companion displays and shortcuts rather than
running the games themselves. Tapping a widget launches
the associated game inside Scriptable.

## 🔒 Offline and Private

The games are designed to run locally on your device.
No server or account is required by the launcher. Store downloads and some cartridge-specific resources may require connectivity.

## About the Project

Pocket Arcade is an experimental passion project created
by Adel Sliman.

The goal is to explore what is possible within Scriptable
while creating enjoyable, accessible, and lightweight
games inspired by the golden age of handheld gaming.

Built for fun, curiosity, and an unreasonable amount
of scope creep.

