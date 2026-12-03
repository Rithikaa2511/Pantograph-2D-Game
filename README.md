# Obsidian Pantograph

**Obsidian Pantograph** is a standalone 2D puzzle-platformer built with HTML5 Canvas, CSS3, Vanilla JavaScript, and the Web Audio API. Set deep inside illuminated volcanic basalt caverns, you guide an explorer through five mechanical chambers by projecting and tracing geometric blueprints, climbing articulated pantograph linkages, navigating fragile shattering glass shelves, and synchronizing actions with a **3.0-second delayed shadow echo**.

---

## Main Objective

Traverse all **five volcanic chambers** by completing each level's blueprint scaling circuits, switch conduits, and temporal shadow echo mechanisms to unlock the Exit Portal—culminating in **The Obsidian Core** victory chamber.

---

## Core Gameplay Mechanics

- **Pantograph Mechanisms & Linkage Climbing**
  - Articulated two-link inverse-kinematics mechanical arms react to explorer proximity and puzzle resonance.
  - Grab linkage arms (`E`), climb up or down (`W` / `S` or `↑` / `↓`), and vault off (`Space`) onto elevated obsidian ledges.
- **Blueprint Scaling & Tracing System**
  - Project the **Miniature Blueprint** HUD schematic onto the oversized chamber drafting slate (`T`) while maintaining exact geometric proportions (scales `1:2.0`, `1:2.2`, and `1:2.5`).
  - Select and link nodes (`Q` / `1–6` + `F`, or `R` to reset) to complete energized schematics that power quarry bridges and chambers.
- **Three-Second Shadow Replay & Hazard System**
  - Timestamped motion playback renders a violet temporal echo that follows your exact path after a **3.0-second delay**.
  - Activate shadow-keyed Echo Plates, open resonant Vault Gates, and charge Echo Relays—while keeping your delayed shadow clear of erupting volcanic fissure hazards that drain echo stability.
- **Shattering Fragile Obsidian Glass**
  - Cyan crystalline platforms fracture progressively under player weight and break **2.2× faster** under shadow contact, bursting into rotating glowing shards.
- **Environmental Puzzles & Progression**
  - Multi-stage puzzle circuits link levers, pressure plates, movable lifts, horizontal bridges, shadow relays, and Exit Portals across **5 unlockable levels** saved automatically to `localStorage`.
- **Advanced Visual Effects & Procedural Audio**
  - Pooled particle engine (`MAX_POOL_SIZE = 96`), heat distortion ribbons above magma, parallax mountain layers, and a `[V]` quality toggle (`HIGH` → `REDUCED` → `MINIMAL`).
  - Procedural Web Audio synthesizer delivering gapless looping **Menu**, **Gameplay**, **Game Over**, and **Victory** music alongside rate-limited player, pantograph, blueprint, shadow, glass, lava, and UI sound effects, complete with an **Audio Settings** panel and `localStorage` persistence.

---

## Five-Level Progression

| Level | Title | Difficulty | Core Challenges & Mechanics |
| :--- | :--- | :--- | :--- |
| **1** | **The Volcanic Quarry** | Easy | Introduces quarry platforming, lava fissure hazards, the first pantograph arm, and 3-segment blueprint scaling (`1:2.0`). |
| **2** | **The Pantograph Chamber** | Easy to Medium | Climb linked west/mid/east pantographs, flip levers, raise the Chamber Lift, trace a 4-segment diamond blueprint (`1:2.5`), and activate the Forge Node. |
| **3** | **The Shadow Passage** | Medium | Coordinate with your 3.0s delayed shadow on Echo Pads to hold open the resonant Vault Gate, charge the Vault Relay, and activate sanctum conduits. |
| **4** | **The Shattered Depths** | Medium to Hard | Cross fragile shattering obsidian shelves, flip timed glass levers before fractures break beneath you, solve a 5-segment truss blueprint, and align shadow crystals. |
| **5** | **The Obsidian Core** | Hard | Final convergence chamber combining dual elevated glass shelves, twin horizontal/vertical lifts, 5-line blueprint scaling, shadow gate/relay coordination, and returning via east linkage to the apex Exit Portal. |

---

## Keyboard Controls

Only implemented controls are listed below:

| Action | Keys |
| :--- | :--- |
| **Move Left / Right** | `A` / `D` or `←` / `→` |
| **Jump / Vault Off Linkage** | `Space` |
| **Interact (Switches, Nodes) / Grab Linkage** | `E` |
| **Climb Pantograph Linkage Up / Down** | `W` / `S` or `↑` / `↓` *(while attached)* |
| **Project Blueprint to World Slate** | `T` |
| **Cycle Blueprint Node** | `Q` *(or `Shift + Q` backwards)* |
| **Select Blueprint Node Directly** | `1` – `6` |
| **Connect / Trace Blueprint Point** | `F` |
| **Reset Blueprint Trace** | `R` |
| **Pause / Resume Game** | `Esc` or `P` |
| **Cycle VFX Quality (`HIGH` / `REDUCED` / `MINIMAL`)** | `V` |
| **Mute / Unmute All Audio** | `M` |
| **Confirm Active Overlay Action** | `Enter` *(Start / Continue / Retry / Replay)* |

---

## How to Run the Game

**Option 1 — Open Directly in Browser**
1. Navigate to the `Pantograph-2D-Game/` folder.
2. Double-click **`index.html`** (or open it in any modern browser such as Chrome, Edge, or Firefox).
3. Click **Play** (click/key interaction also unlocks Web Audio cleanly per browser autoplay rules).

**Option 2 — Run via Local Static Server (Recommended for development)**
```bash
# Using Python 3
python -m http.server 8080

# Or using Node.js
npx serve .
```
Then visit `http://localhost:8080` in your browser.

---

## Technologies Used

- **HTML5 (`index.html`)** — Full-viewport canvas host and semantic accessible menu, level selection, sound settings, pause, game-over, level-complete, and victory overlays.
- **CSS3 (`style.css`)** — Dark obsidian & molten cyan responsive UI theming, range sliders, custom scrollbars, and adaptive breakpoints for various desktop viewports.
- **Vanilla JavaScript (`game.js`)** — Single-`requestAnimationFrame` delta-time engine, custom AABB collision, 2-link IK kinematics solver, timestamped 3.0s shadow replay buffer, pooled VFX particle renderer with static gradient caching, HUD layout engine, and procedural Web Audio API sound/music synthesizer.
- **Browser `localStorage`** — Automatic persistence for unlocked/completed levels (`obsidian_pantograph_progress_v1`) and volume/mute preferences (`obsidian_pantograph_audio_v1`).

---

## Project Structure

```text
Pantograph-2D-Game/
├── index.html   # Canvas stage & Menu / Level Select / Audio Settings / Pause / Victory overlays
├── style.css    # Volcanic dark UI theme & responsive layout rules
├── game.js      # Core engine, physics, IK pantographs, 5 levels, VFX, Web Audio synth, and state machine
└── README.md    # Documentation, controls, level overview, and setup instructions
```

---

## Features & Highlights

- Zero external engines, frameworks, or build tools—opens directly from `index.html`.
- Complete 8-state UI and gameplay flow (`MENU`, `LEVEL_SELECT`, `AUDIO_SETTINGS`, `PLAYING`, `PAUSED`, `LEVEL_COMPLETE`, `GAME_OVER`, `VICTORY`).
- Frame-rate-independent 3.0-second timestamped shadow replay that works reliably across varying refresh rates.
- Separate Master, Music, and SFX volume sliders with `[M]` instant mute, `[V]` VFX scaling toggle, and pause-time music ducking.
- Static Canvas gradient caching and zero-allocation hot update loops.

---

## Credits & Asset Acknowledgements

- **Design & Engineering:** Obsidian Pantograph Project
- **Graphics & Visual Assets:** 100% original procedural vector & canvas art rendered dynamically via the HTML5 Canvas 2D API.
- **Music & Sound Effects:** 100% original procedural audio synthesized in real time via the Web Audio API (no third-party or copyrighted commercial audio assets used).
