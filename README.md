# SHIFTED REALITY — Moving Camera Platformer

A complete, 6-level 2D Moving Camera Puzzle-Platformer built with **HTML5 Canvas, CSS3, and Vanilla JavaScript (ES6+)**.

## Core Concept
In **SHIFTED REALITY**, the camera is not just a viewport—it is the primary gameplay mechanic. Activating **Camera Trigger Zones (`E`)** smoothly pans, rotates, zooms, or inverts gravity, physically shifting platforms, revealing temporary bridges, and altering hazards.

## Features
- **6 Progressively Challenging Levels:**
  1. **The First Shift** — Horizontal camera shifts & sliding platforms.
  2. **The Rotating Dimension** — Rotating platforms, vertical camera shifts, & moving hazards.
  3. **The Vanishing World** — Disappearing platforms & camera zoom-in/zoom-out bridges.
  4. **The Gravity Paradox** — Camera rotation, gravity inversion, & bounce pads.
  5. **The Fractured Reality** — Collapsing platforms, timed lasers, & parallax-shifted platforms.
  6. **The Final Shift** — Multi-stage finale combining all mechanics.
- **Responsive Platforming:** Coyote time, jump buffering, variable jump height, and moving-platform riding.
- **Full UI & Progression:** Main Menu, 6-Card Level Select, How to Play, Settings, Pause Menu, Victory Screen, and `localStorage` persistence.
- **Procedural Audio & Particles:** Web Audio API sound effects and particle bursts with configurable settings.

## Controls
| Action | Key |
|---|---|
| Move Left / Right | `A` / `D` or `←` / `→` |
| Jump | `W` / `Space` / `↑` |
| Activate Camera Trigger | `E` |
| Restart Level | `R` |
| Pause | `P` / `Esc` |

## How to Run Locally
Because the game uses ES6 modules (`<script type="module">`), serve the directory with any static HTTP server:
```bash
npx serve .
# or
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

## Repository
`https://github.com/narkees1398/moving-camera.git`
