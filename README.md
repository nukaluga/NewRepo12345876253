# NATHAN'S TRIP: Three Worlds

An EarthBound-style RPG built in pure HTML5/JavaScript — no dependencies, no build step. Open `index.html` and play.

## Quick Play (one file)

`index.html` is a fully self-contained single file — all styles and scripts are bundled inside it. Download just that one file, double-click it, and play. Nothing else is needed.

## The Story

Nathan, the best football player in Maplewood Heights, is about to have the summer of a lifetime: three worlds connected by train lines, together with his two best friends. That is, until Bruiser Bruce steals the team's Train Pass, a canyon outlaw swipes the Golden Whistle, and Jimmy — the party's very own fisherman — gets a job offer he can't refuse from something speaking to him from the bottom of the sea...

## The Party

- **Nathan** — Quarterback of Destiny. Fights with kicks, tackles, and the legendary Hail Mary. Loves trains more than is medically advisable.
- **Mateo** — Cross-country machine. The team's healer and pacesetter; has read every trail map twice.
- **Jimmy** — The best fisherman on Earth (his words). Casts lures at enemies and reels in extra cash. His loyalty has... a bass line. He gets jealous and betrays the party partway through, returning as a boss.

## The Three Worlds

1. **Maplewood Heights** — suburban hometown. Enemies: Runaway Dogs, Ankle-Biters, Spiteful Crows, Skittering Skateboards. Boss: **Bruiser Bruce** at the school field.
2. **Dustpan Canyon** — dusty trails and a mining town. Enemies: Selfie Scorpions, Tumbleweed Troubadours, Cactus Creeps, Vulture Vigilantes. Boss: **Rustler Rex** in the mine.
3. **Saltwhistle Harbor** — docks, gulls, and a lighthouse that should stay shut. Enemies: Angler Fish Salesmen, Crabby Cashiers, Seagull Snatchers, Bloated Blowfish. Bosses: **Angler Jimmy**, then **The Angler King Leviathan**.

## Controls

| Key | Action |
| --- | --- |
| Arrow keys / WASD | Move |
| Z / Enter / Space | Confirm, talk, advance text |
| X / Backspace / Esc | Cancel; open the field menu |
| M | Mute |

## EarthBound Staples Included

- Rolling odometer HP meters that count down dramatically
- Psychic-style **Focus** powers (PP) unique to each character
- SMAAAASH! critical hits and 1/16 misses
- Visible roaming enemies instead of random encounters
- Psychedelic wavy battle backgrounds per world
- Quirky NPCs, item shops with tiered gear, money, and a save system (browser localStorage)
- A betrayal arc, a two-phase final boss, and a train ride between every world

## Running Locally

Open `index.html` directly in a browser (works offline, straight from disk), or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Development

The readable source lives in `style.css` and `js/`. After editing, rebuild the bundled `index.html`:

```bash
node build.js
```

## Tests

Headless smoke tests run in Node (no browser needed):

```bash
node test/maps.test.js         # validates all maps, warps, NPCs, signs
node test/playthrough.test.js  # plays the entire game start-to-finish via simulated input
node test/single-file.test.js  # boots the bundled single-file index.html and starts a game
```

The playthrough test simulates key presses frame-by-frame, fights every boss, rides every train, survives the betrayal, and verifies the credits roll.
