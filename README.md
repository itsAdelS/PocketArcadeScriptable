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

Thank you to the people helping Pocket Arcade grow. Meet our [contributors](contributor.md).

## Pocket Arcade V2.6.0 — Make it yours

**Firmware 2.6.0 introduces custom controller skins.** Create original virtual handheld controller artwork, map all 11 controls, and export a data-only `.paskin` file with the free [Pocket Arcade Skin Studio](https://itsadels.github.io/PocketArcadeScriptable/). Open Menu → System / Saves → Controller Skins to import a file, preview, apply, export, or restore the original controller. Bluetooth mappings, cartridge controls, and saves remain unchanged.

Try [Glacier](https://itsadels.github.io/PocketArcadeScriptable/skins/Pocket-Arcade-Glacier.paskin.json), an original Pocket Arcade-branded custom skin tested on iOS, or the included Mint Pocket sample. See the [skin SDK](Pocket-Arcade/Skins/SKIN-SDK.md) for the open format. Imported skins are stored locally and never execute code.

**Existing users:** Menu → System / Saves → Firmware updates → Check for updates. Install 2.6.0, then reopen Arcade.

## PS1 Launcher expansion (introduced in firmware 2.5.0; renamed in 2.6.1)

**The optional [PCSX-ReARMed Launcher for Scriptable](https://github.com/itsAdelS/PCSX-ReARMed-Launcher-Scriptable) integration is called PS1 Launcher in Arcade.** It is an independent launcher powered by EmulatorJS and PCSX-ReARMed, not a new emulator core. Open the PS1 Launcher button in the library (or Menu → PS1 Launcher with a controller). If already installed, tap Done to launch it as its own Scriptable script; otherwise, tap Done to review a checksum-verified optional installation. Existing PocketStation / Pocket Station scripts remain recognized, and their data directory is unchanged. The launcher has its own game library, BIOS, storage, and saves; no ROMs or BIOS are bundled. Arcade's backup/restore covers cartridges only.

**Firmware 2.4.1 adds a synchronized startup sound and pixel logo animation.** Firmware 2.4.0 increases the cartridge size limit from 5 MiB to 15 MiB. Firmware 2.3 introduced an updateable virtual handheld. It adds an offline pixel-art boot sequence, seamless cartridge launching and return-to-library, and an in-app firmware updater with verified local recovery and rollback. The original V1 launcher remains available and existing scripts and saves stay in place. Thanks to [DarthQuintus](contributor.md) for the shared-WebView folder-launcher proposal that inspired the seamless runtime.

### Install V2 (one script)

1. Install [Scriptable](https://scriptable.app/) on iOS.
2. Open [pocketArcadeV2.js](Pocket-Arcade/pocketArcadeV2.js), select **Raw**, and copy all of its text into a new Scriptable script named **Pocket Arcade V2**.
3. Run the script. Choose **Browse cartridge store**, **Migrate existing games**, or **Open library**.
4. To install a game, open the store, select the cartridge and confirm Install. For a newly installed or changed folder game, select A/Start, tap Scriptable’s Done button if queued, and approve the entry on its first run. Previously approved compatible cartridges open seamlessly; use the in-game Arcade tab to return to the library. Classic launch remains available in Settings.
5. Optional: add a Scriptable Home Screen widget and select Pocket Arcade V2 as its script. Choose a small, medium, or large widget.

**Existing V2.3 and RC2/RC3 users:** open Menu → System / Saves → Firmware updates → Check for updates, install the stable release, then reopen the same script. No copy/paste or new Scriptable entry is needed. Older launchers need this one-time installation to gain the updater.

**Existing V1 users:** do not delete your scripts first. Use Menu → System / Saves → Migration Assistant; copy missing, test saved progress, and archive an original only when you no longer need its individual widget, V1 shortcut, or automation. Archives can be restored without overwriting an occupied filename. Native saves remain at their original paths; WebView-only data needs your own progress check.

V2 supports favorites, library filtering, remembered trust, a cartridge store, community catalogs, save backup/recovery, and controller navigation. See the [complete V2 guide](Pocket-Arcade/V2-README.md), [changelog](Pocket-Arcade/CHANGELOG.md), and [cartridge SDK](Pocket-Arcade/System/CARTRIDGE-SDK.md).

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
| [Pocket Grimoire](Pocket-Arcade/Games/Pocket-Grimoire/README.MD) | Real-time card battler |
| [Pocket Beat](Pocket-Arcade/Games/Pocket-Beat/README.MD) | Rhythm arcade |
| [Pocket Pinball](Pocket-Arcade/Games/Pocket-Pinball/README.MD) | Physics arcade |
| [Pocket Abyss](Pocket-Arcade/Games/Pocket-Abyss/README.MD) | Underwater exploration |
| [Dead Signal](Pocket-Arcade/Games/Dead-Signal/README.MD) | Twin-stick survival shooter |
| [Pocket Pool](Pocket-Arcade/Games/Pocket-Pool/README.MD) | 8-ball billiards |
| [Pocket Chess](Pocket-Arcade/Games/Pocket-Chess/README.MD) | 3D chess strategy |
| Pocket Solitaire | Klondike and Spider |
| Pocket Casino | Offline virtual-credit casino |
| Pocket Kaiju | Isometric destruction |
| Pocket Forge | Blacksmith crafting |
| [Pocket Squadron](Pocket-Arcade/Games/Pocket-Squadron/README.md) | Vertical arcade shooter |
| [Pocket Bowling](Pocket-Arcade/Games/Pocket-Bowling/README.md) | 3D bowling |
| [Pocket Knight: The Hollow Crown](Pocket-Arcade/Games/Pocket-Knight/README.md) | Gothic Metroidvania · 2.4+ |

Each game can be launched independently through Scriptable
or accessed through the Pocket Arcade cartridge launcher.

## 🏛️ Pocket Museum

[Visit the Pocket Museum](Pocket-Arcade/Museum/README.md), a walkable five-room gallery celebrating all sixteen cartridges, with four themed wings, eighteen record-based trophies, and individual exhibits for every game. It reads local saves without modifying them. Install the museum and register it in the launcher (or update the launcher for automatic recognition). The updated Rift Hopper mirrors its best score for the museum.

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

# Rift Hopper

Run. Jump. Repeat.

Rift Hopper is a minimalist endless runner featuring an
adorable pixel-art robot navigating an unforgiving alien
landscape filled with signal pylons and lunar debris.

As your distance increases, so does your speed. Time your
jumps carefully and see how far you can travel before
crashing.

## Features

- Classic monochromatic handheld-inspired graphics
- Simple one-touch jumping controls
- Randomly generated obstacles
- Increasing speed and difficulty
- Personal high-score tracking
- Instant restarts
- Fully offline gameplay

## How to Play

Tap the screen to begin your run. Tap again to jump over
obstacles. Survive for as long as possible and try to beat
your personal best.

Keyboard controls are also supported:
Space, Up Arrow, or Enter.

## Script Name

Rift Hopper

Part of the Pocket Arcade collection.

# Pocket Depths

Every roll is a decision. Every floor is a risk.

Pocket Depths is a turn-based dungeon roguelike inspired
by tabletop dice mechanics and classic pixel-art RPGs.

Create your own hero and descend into an ever-changing
dungeon filled with monsters, treasure, traps, and
mysterious merchants.

Your survival depends on strategy, luck, and knowing
which direction to take.

## Features

- Procedurally generated dungeon floors
- Customizable pixel-art heroes
- Multiple armor styles and color palettes
- Animated 3D six-sided dice
- Dice-based directional movement
- Enemies with randomized damage values
- Gold, health, and mystery treasure chests
- Maximum health that can grow throughout a run
- Spiderweb traps
- Merchant floors every 10 levels
- Temporary blessings and upgrades
- Permadeath and fallen hero records
- Persistent local save data
- Small, medium, and large Home Screen widgets

## Movement Rules

Odd rolls allow movement in cardinal directions:
up, down, left, and right.

Even rolls allow diagonal movement only.

Move the number of spaces shown on the dice. If a wall
interrupts your movement, choose another legal direction
and spend your remaining moves.

Enemies, treasure, and traps activate whenever their
tiles are crossed.

## Health and Treasure

Health pickups can increase your maximum HP.

For example, collecting 4 HP while at 10/10 health
increases your health to 14/14.

Mystery chests require another dice roll to determine
their reward.

## Merchant Floors

Every tenth floor contains a merchant offering three
randomized blessings. Purchase one to gain an advantage
on your next dungeon floor.

## Permadeath

When your hero dies, their run ends permanently.
Create a new hero and begin another descent.

There is no daily limit on dungeon progression.

## Script Name

Pocket Depths

Part of the Pocket Arcade collection.

# Star Drift

One ship. Endless waves. No retreat.

Star Drift is a retro-inspired vertical space shooter
with roguelike upgrades, increasingly dangerous enemies,
power-ups, and challenging boss encounters.

Pilot your spacecraft through hostile territory and
build an increasingly powerful ship as you survive
successive enemy waves.

## Features

- Retro pixel-art spacecraft and enemies
- Touch-controlled spacecraft movement
- Automatic weapons fire
- Progressive enemy waves
- Boss encounters every 10 waves
- Randomized upgrade choices every 5 waves
- Multiple enemy types and attack patterns
- Collectible power-ups
- Hull health and defensive shields
- Four selectable spacecraft color palettes
- Personal score and wave records
- Resumable flight progress
- Small, medium, and large Home Screen widgets

## Upgrades

Customize your ship throughout each run with upgrades
including:

- Twin Cannons
- Plasma Drive
- Rail Cannon
- Shield Generator
- Overclock
- Scatter Shot
- Repair Kit
- Reinforced Hull

## How to Play

Drag your finger across the game screen to control your
spacecraft.

Your weapons fire automatically, allowing you to focus
on dodging enemy fire, collecting power-ups, and choosing
your upgrades.

Survive as many waves as possible and set a new record.

## Script Name

Star Drift

Part of the Pocket Arcade collection.

# Pocket Angler

Cast. Reel. Discover.

Pocket Angler is a relaxing pixel-art fishing adventure
designed for short sessions or long, peaceful afternoons.

Travel between scenic fishing locations, discover rare
fish, earn gold, upgrade your equipment, and gradually
complete your personal fishing journal.

There is no rush. The water will always be waiting.

## Features

- 15 original collectible fish species
- Five fish rarity tiers
- Randomized catch weights
- Three unique fishing locations
- Four upgradeable fishing rods
- Customizable rod color palettes
- Interactive casting and reeling mechanics
- Line tension and breakage
- Persistent fishing journal
- Personal catch records
- Peaceful looping ambient audio
- Casting, splashing, and mechanical reel sounds
- Persistent local save data
- Small, medium, and large Home Screen widgets

## Fishing Locations

### Willow Pond

A peaceful starting location surrounded by trees and
quiet shallows.

### Reedwater Creek

A flowing creek containing new species and increasingly
challenging catches.

### Moonlit Cove

A secluded nighttime fishing location home to mysterious
and legendary fish.

## How to Play

1. Cast your fishing line.
2. Wait for a fish to bite.
3. Tap the hook button.
4. Hold the reel button to retrieve your catch.
5. Release periodically to reduce line tension.
6. Avoid snapping your line.

Successful catches earn gold and are recorded in your
fishing journal.

Use your gold to upgrade your rod and unlock additional
fishing locations.

## Progression

Collect every species, discover legendary fish, and
compete against your own personal weight records.

There are no energy systems, daily limits, or mandatory
waiting periods between fishing sessions.

## Script Name

Pocket Angler

Part of the Pocket Arcade collection.

# Pocket Pursuit

Keep moving. Keep drifting. Don't get caught.

Pocket Pursuit is an endless isometric arcade driving
game featuring a procedurally generated city,
momentum-based driving physics, escalating police
pursuits, and a collection of unlockable vehicles.

Navigate the city streets, dodge traffic, collect gold,
and survive for as long as possible.

## Features

- Original isometric pseudo-3D graphics
- Endless procedurally generated city
- Dimensional buildings, vehicles, and scenery
- Momentum-based driving and drifting
- Automatic acceleration
- Brake and rechargeable boost controls
- Five escalating pursuit levels
- Civilian traffic
- Police pursuit vehicles
- Roadblocks
- Destructible environmental objects
- Vehicle health and collision damage
- Six permanently unlockable vehicles
- Dynamic engine and police siren audio
- Tire screeching and collision sounds
- Persistent high scores and survival records
- Resumable pursuits
- Small, medium, and large Home Screen widgets

## Vehicle Collection

| Vehicle | Handling Style |
|---|---|
| Hatchback | Balanced starter vehicle |
| Muscle | Power and durability |
| Interceptor | Speed and responsiveness |
| Off-Roader | Improved durability |
| Supercar | Maximum speed |
| Armored Van | Heavy-duty protection |

Each vehicle has its own speed, handling, acceleration,
durability, and boost characteristics.

## How to Play

Your vehicle accelerates automatically.

Use the left and right controls to steer, the brake
button to slow down for sharp turns, and the boost
button for additional speed.

Collect gold throughout the city and use it to unlock
new vehicles in your garage.

The longer you survive, the more intense the pursuit
becomes.

Your run ends when your vehicle is destroyed or captured.

## Script Name

Pocket Pursuit

Part of the Pocket Arcade collection.

## About the Project

Pocket Arcade is an experimental passion project created
by Adel Sliman.

The goal is to explore what is possible within Scriptable
while creating enjoyable, accessible, and lightweight
games inspired by the golden age of handheld gaming.

Built for fun, curiosity, and an unreasonable amount
of scope creep.

