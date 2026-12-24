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

## V1.1 — Legendary luck

| Equipped rod | Luck | Willow Pond | Reedwater Creek / Moonlit Cove |
|---|---:|---:|---:|
| Willow Rod | 1× | 1% | 2% |
| River Reed | 1.5× | 1.5% | 3% |
| Moon Bamboo | 2× | 2% | 4% |
| Silver Tide | 3× | 3% | 6% |

After 30 consecutive casts without selecting a legendary at a location, the chance increases by 0.25 percentage points per additional cast. If 99 casts miss, cast 100 is guaranteed. A legendary selection resets that location's counter, even if the fish subsequently escapes or the cast is canceled. All three counters persist separately; existing saves begin with zero misses. The fishing screen displays the odds of the next cast when no encounter is active. Reeling difficulty and existing progress are unchanged.

Regression test: `node tests/legendary.cjs`.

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
