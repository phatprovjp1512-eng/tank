---
name: tank-rush-character-movement
description: >-
  Complete character movement craft for Tank Rush and 2D top-down pixel-art
  action games: 8-direction 6-frame run-cycle animation, combat locomotion
  poses (roll, dash, leap, slash, guard, reload), seam/stiffness QA, plus
  movement physics (Engine.movePlayer), anti-tunneling collision, mobility
  budgets, PC/mobile input feel, and client-side prediction/reconciliation. Use
  when animating walk/run/action sheets, fixing stiff or glitchy movement
  sprites, adding dashes/leaps/slows/roots, or tuning movement feel and
  multiplayer smoothness.
---

# Tank Rush — Character Movement & Locomotion Craft

Character movement in Tank Rush has two inseparable halves:
1. **Visual Locomotion (Animation)** — how the 42 px anime-chibi sprite sells
   weight, speed, stride, and combat momentum across 8 directions.
2. **Mechanical Locomotion (Physics & Feel)** — how `Engine.movePlayer`,
   collision separation, input buffering, and multiplayer prediction make
   steering feel instant and fair.

Read the two deep references as needed:
- Sprite locomotion & animation timing: [references/animation-8dir-spec.md](references/animation-8dir-spec.md)
- Physics, anti-tunneling, inputs & netcode: [references/movement-physics-netcode.md](references/movement-physics-netcode.md)

## Part A — 8-Direction Run & Action Animation Rules

Tank Rush advances walk frames strictly by distance traveled (`dist/render.js`):
`walk = tr.dist * 0.095` → at base speed `131 px/s`, `move8dir` plays at
**~12.45 fps** (`~80 ms/frame`), completing 1 full 6-frame cycle every **~63 px**
(almost exactly 1 map tile `TILE = 64`).

### The 6-Frame Stride Formula (Gold Standard: `lao-thu`, `ky-su-drone`)

Every `move8dir` row (`N, NE, E, SE, S, SW, W, NW`) MUST animate a full athletic
6-frame stride, NEVER a copy-pasted idle body with 1 px foot nudges:

| Col | Phase | Body Bob | Legs (E/W side) | Arms & Secondary Motion (Hair / Cape / Scarf) |
| --- | --- | --- | --- | --- |
| `0` | Contact R | `0` | R foot forward `+4..5 px`, L foot back `-4..5 px` | Opposite arm swing; cape/scarf trails horizontally |
| `1` | Down / Squash R | `+1 px` | Weight absorbs on R knee, L heel lifts behind | Hair/cape/ponytail lags UP `1 px` |
| `2` | Passing / Up R | `-1 px` | R leg straight under hip, L knee drives forward | Arms cross torso; cape snaps down/back |
| `3` | Contact L | `0` | L foot forward `+4..5 px`, R foot back `-4..5 px` | Opposite arm swing (mirror of Col 0) |
| `4` | Down / Squash L | `+1 px` | Weight absorbs on L knee, R heel lifts behind | Hair/cape/ponytail lags UP `1 px` |
| `5` | Passing / Up L | `-1 px` | L leg straight under hip, R knee drives forward | Arms cross torso; cape snaps down/back |

### Four Hard Anti-Regression Rules

1. **NEVER slice-shift a static sprite to fake bobbing.** Cutting the upper
   torso and shifting it `±1 px` leaves a 1 px horizontal black/empty seam across
   the waist (a known defect caught on `hiep-si-move-8dir.png` cols 1 & 4).
   Always redraw torso, hips, skirt/cape, and legs parametrically per frame.
2. **Minimum real leg motion.** Leg-region (`y = 34..46`) pixel change between
   adjacent frames MUST be substantial (`>= 22%` on E/W rows, `>= 16%` on S/N
   rows). Avoid frozen/ice-skating cycles (`roi-su` / `hiep-si` anti-pattern).
3. **Zero horizontal anchor hop.** Keep the body's horizontal center of mass
   within `±2.0 px` of `anchor[0]` across all 6 walk frames and when switching
   `idle8dir ↔ move8dir ↔ slash8dir/throw8dir`.
4. **Support backpedal reversal.** When run-and-gunning, charging, or
   puppeteering (`showcase.js`), `Math.cos(moveAngle - aimAngle) < -0.35` plays
   walk frames backward (`5 - walkCol`). Keep stride cycles clean both forward
   and reverse.

## Part B — Movement Physics, Collision & Netcode Rules

Every movement state MUST live inside the pure, deterministic
`Engine.movePlayer(p, input, dt, walls, speedMul)` in `dist/engine.js` because
BOTH the Host (`engine.step`) and Guests (`guestStep` + `reconcile` in
`dist/app.js`) execute it.

### State Priority Stack (Top Wins)

1. `p.skillTime > 0 && Number.isFinite(p.rollA)` — **Forced Roll / Dash** (`Lăn Né`, `Ảnh Bộ`, `Rối Sư Q1/Q2`)
2. `p.air` — **Airborne** (`up`, `hover`, `down`, `drillUp`, `drillDown`)
3. `p.recover > 0` — **Landing / Stun Lock** (cannot move; can still aim)
4. `p.piloting` — **RC Drone Pilot Root** (body completely frozen while steering drone)
5. `p.guard > 0` — **Locked Greatshield** (stationary & rotation-locked `turn: 0`)
6. **Attack Root** (e.g. `knightSlashing` roots Hiệp Sĩ Khiên during basic slashes)
7. **Normal 8-Way Locomotion** (`moveVector(input)` normalized, `base 131` / `speed buff 190` × `charging` × `slowed`)

### Mandatory Engineering Invariants

- **Anti-Tunneling on Fast Dashes & Knockbacks**: Wall thickness is only
  `16 px` (`TILE = 64`, `RADIUS = 17`), while max frame `dt` is `0.1 s`. Any
  forced velocity above `160 px/s` (e.g., `ROLL.speed = 320`, `DASH.speed = 680`,
  or strong knockback) MUST sub-step in increments `<= 8 px` or trace via
  `trace(walls, ...)` so high-latency frames never tunnel through walls.
- **Mobility Budget = Power + Counterplay**: Never give a hero free high speed,
  i-frames, AND zero recovery. Pair every mobility tool with a readable window
  (e.g., `recover: 0.4s` after `leap`, `fireDelay: 0.2s` after `roll`, origin
  shadow campable after `dash`, stationary body during `drone`/`guard`).
- **3-Platform Input Parity**: Every new directional movement skill must accept
  `input.skillA` (hold-Q mouse / touch-drag aim), fall back to `moveA` / WASD,
  then `p.a`, and support right-click cancel (PC) and `✕ Huỷ` drag cancel (mobile).
- **Network Sync Parity**: Any new player field read by `Engine.movePlayer` MUST
  be present in `state.players[i]`, serialized cleanly in `dist/network.js`, and
  whitelisted in `validFrame()` so guest prediction never rubber-bands.

## Automated Movement QA Command

Run from the repository root after editing any movement sheet:

```bash
python3 .agents/skills/tank-rush-character-movement/scripts/audit_movement.py <char-id> --gif /tmp/<char-id>-run.gif --strip /tmp/<char-id>-strip.png
```

Audit all 7 characters at once:

```bash
python3 .agents/skills/tank-rush-character-movement/scripts/audit_movement.py
```

Verify BEFORE shipping:
- **0 horizontal waist-seam tear flags** on bob/mid-stride frames.
- **Pass stride-motion score** across E/W, diagonals, and S/N rows (no frozen legs).
- **Center-of-mass jitter `<= 2.0 px`** across all 6 frames.
- Inspect the exported `--strip` PNG (every frame numbered) and `--gif` (true `80 ms` cadence on Tank Rush floor).
- Run `timeout 118 node tests/physics.cjs` and `node tests/rooms.cjs` after any `Engine.movePlayer` or `network.js` change.
