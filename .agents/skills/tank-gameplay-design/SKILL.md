---
name: tank-gameplay-design
description: >-
  Guides designing, implementing, and balancing Tank Rush core gameplay:
  power-ups, weapons, ricochet physics, maze generation, match rules, and bot AI.
  Use when adding or tuning tank mechanics, items, weapons, maps, scoring, or bots.
---

# Tank Rush Gameplay Design & Engine Workflow

Use this skill whenever modifying Tank Rush gameplay mechanics, physics, items, maze generation, match flow, or bot AI.

## Core Design Pillars (Preserve Unless Explicitly Changed)

- **Arcade Tank AZ feel:** Instant normalized 8-way movement without waiting for chassis rotation; independent turret aiming (mouse/touch/local keys).
- **Arena & pacing:** 15x9 tile symmetric maze (`COLS = 15`, `ROWS = 9`, `TILE = 64`, `960x576`), 3s countdown, 55s round timer, 1 point to last surviving tank, first to 5 points wins.
- **Items & fairness:** Rounds start with `0` items. First spawn after 3-6s, subsequent spawns every 5-8s, max 3 items on map. Each tank holds 1 active power-up (picking up a new one replaces the old).
- **Ricochet & risk:** Bullets and laser beams bounce off walls and can eliminate the shooter (`intersectsBeam` only ignores the initial muzzle segment for the owner).
- **One-shot safety:** Single-use powers (`DURATION[power] === 0`, e.g., `laser`, `seeker`) must never auto-fire while the player is still holding the fire button on pickup (`waitRelease` guard).

## Mandatory 5-File Sync Checklist

Whenever adding or changing a power-up, weapon, projectile, or player state field, update all affected files in lockstep:

1. **`dist/engine.js`**
   - Update `DURATION` / `POWERS` and `oneShot()` if adding a power-up.
   - Implement simulation behavior in `shoot`, `step`, `advanceMissile`, `laserPath` / `Engine.preview`, or `Engine.movePlayer`.
   - Update `think(engine, i, dt)` so bots (`Sấm`, `Chớp`, or disconnected-guest takeover bots) understand or react sensibly to the new mechanic.
   - Keep `Engine.movePlayer` pure and deterministic — it is shared directly with client-side prediction in `dist/app.js`.
2. **`dist/render.js`**
   - Register display name, HUD color, and duration in `bonuses`.
   - Draw pixel-art pickup icon / projectile / effect in `Arena.buildSprites()` and `Arena.draw()`.
3. **`dist/network.js` (CRITICAL — Silent Drop Guard)**
   - Update `validFrame(s, count)` to allow any new power name, player field, entity list, or bounds.
   - If a new power-up is not added to the whitelist inside `validFrame()`, online clients silently reject every state frame containing it.
4. **`dist/app.js`**
   - Add or map a synthesized Web Audio event in `sound(type)` if new `engine.emit(...)` events are emitted.
   - Update Vietnamese help/HUD copy if controls or item descriptions changed.
5. **`tests/physics.cjs`**
   - Add deterministic simulation tests using `sim()` / `step()` covering normal behavior, edge cases (self-hit, shield interaction, expiration, one-shot release guard), and prediction parity with `Engine.movePlayer`.

## Maze & Map Rules

- `maze()` builds 180-degree rotationally symmetric walls and verifies every floor tile is reachable (`135` cells) with bounded narrow dead ends (`tips <= 5`).
- Keep spawn exits open so tanks never spawn trapped or overlapping walls (`RADIUS = 17`).

## Verification

Run from repository root after every gameplay change:

```bash
node tests/physics.cjs
node tests/rooms.cjs
```

Confirm output ends with:
- `All checks passed, 1000 connected maps tested`
- `4-player match and rematch passed`
