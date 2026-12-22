# Tank Rush — Movement Physics, Input Feel & Multiplayer Prediction

## 1. World & Collision Constants (`dist/engine.js`)

| Constant | Value | Design Impact |
| --- | --- | --- |
| `TILE` | `64 px` | Standard maze cell |
| Wall thickness | `16 px` (`12 px` outer border) | Clear corridor width = `64 - 16 = 48 px` |
| `RADIUS` | `17 px` (diameter `34 px`) | `14 px` total maneuvering clearance inside 1-tile corridors (`7 px` per side) |
| Base move speed | `131 px/s` (`2.05 tiles/s`) | Zero acceleration/inertia — instant directional reversal for crisp bullet-dodging |
| `speed` power-up | `190 px/s` (`1.45×` base) | Lasts `8 s` |
| `TURN` (P2 shared keyboard) | `3.65 rad/s` | Only used when `input.turn` is passed |
| Max frame step `dt` | `0.10 s` (`dist/app.js`) | Worst-case lag frame moves `13.1 px` at base speed — safe vs `16 px` wall |

### Critical Anti-Tunneling Invariant

`separateFromWalls(p, walls, RADIUS)` resolves circle-vs-AABB overlaps **in a single pass**.
At normal speed (`131 px/s`), max single-frame step (`13.1 px`) is `< 16 px` wall thickness, so walking never tunnels.
**HOWEVER**, during fast dashes (`DASH.speed = 680 px/s` → `68 px` at `dt = 0.1 s`, `PUPPET.dashSpeed = 620 px/s`, `ROLL.speed = 320 px/s`) or big knockbacks:
- A single uncapped `p.x += dx; p.y += dy; separateFromWalls(...)` step can jump **past the midpoint of a `16 px` wall** and get pushed out the far side (wall tunneling!).
- **Rule for any fast dash, lunge, or knockback (`stepDistance > 10 px`)**:
  Always apply knockbacks through `this.shove(target, angle, distance)` in `dist/engine.js` (never add directly to `x`/`y` + `separateFromWalls`, which can pop players through `12 px` borders!). For fast dashes, sub-step in chunks `<= 8 px` or clamp with `trace(walls, ...)`.

---

## 2. `Engine.movePlayer` Priority State Machine & Terrain Interactions

`Engine.movePlayer(p, input, dt, walls, speedMul = 1)` is shared by **Host simulation**, **Guest prediction (`guestStep`)**, and **Guest reconciliation (`reconcile`)**. Never put host-only or `Math.random()` logic inside it.

Order of checks (first match returns early):
1. **Power timer & cooldown decay**: decrements `p.powerTime` and `p.cooldown`.
2. **Royale Drop Plane & Parachute** (`p.air === 'plane' || p.air === 'chute'`):
   - `movePlayer` returns immediately (host drives plane flight & steerable parachute descent; player stays inside map bounds even while plane begins outside the border).
3. **Forced Roll / Dash** (`p.skillTime > 0 && Number.isFinite(p.rollA)`):
   - Direction locked to `p.rollA`, `p.body = p.rollA`.
   - Speed: `PUPPET.dashSpeed` (`620`), `DASH.speed` (`680`), or `ROLL.speed` (`320`).
   - `Lăn Né` (`!p.dash`): first wall contact mirrors `p.rollA` across wall normal and extends `skillTime >= ROLL.rebound` (`0.14 s`); second wall stops the roll immediately.
   - Aim angle `p.a` still updates from `input.a`.
4. **Airborne Skills (`p.air`)**:
   - `drillUp` / `drillDown` (Rối Sư Q3) and `up` / `hover` / `down` (Lao Thủ Q): fly over walls & portals; land with `separateFromWalls` + `recover`.
5. **Recovery / Stun (`p.recover > 0`)**: completely immobilized; `p.a` still tracks `input.a`.
6. **RC Drone Piloting (`p.piloting`)**: hero body frozen (inputs steer the active drone).
7. **Greatshield Guard (`p.guard > 0`)**: completely stationary AND rotation-locked (`turn: 0`).
8. **Basic-Attack Root** (`knightSlashing`): Hiệp Sĩ Khiên cannot move while swinging, can still rotate aim.
9. **Normal Locomotion + Terrain Modifiers**:
   - `moveVector(input)` normalizes WASD/Arrows or reads continuous `input.moveA`.
   - Speed multipliers multiply cleanly: `base * (input.pace || 1) * speedMul * charging * slowed * waterSlow` (`WATER.slow` on `'w'` tiles; `'x'` bridge tiles restore dry speed).
   - **Bushes (`'b'`)**: stealth enemies beyond `BUSH.sight`, reveal for `BUSH.reveal` s on attack/skill, play rustle SFX.
   - **Portals (`portals`)**: entering within `PORTAL.enter` px warps to paired gate (`PORTAL.leave` & `PORTAL.cooldown` prevent ping-pong); airborne/dashing players fly over gates.
   - Updates `p.body = Math.atan2(vy, vx)`, integrates position, calls `separateFromWalls(p, walls)`.
   - Independent aiming: `input.a` overrides aim; else `input.turn`; else aligns `p.a = p.body`.

---

## 3. Mobility Budget & Counterplay Matrix (8 Heroes)

When designing a new hero's movement kit, compare against the cast so no hero breaks chase/kite balance:

| Hero | Base / Modifier | Q Mobility | I-Frames / Wall Bypass | Built-In Counterplay / Weakness |
| --- | --- | --- | --- | --- |
| `red` / `green` | `131 px/s` | `Lăn Né`: `320 px/s × 0.4s` (~128 px), 10s CD | Bullet i-frames during roll; rebounds off 1st wall | Locked direction; `0.2s` post-roll fire delay |
| `hunter` | `0.70×` while charging | `Thiên Thương`: rise `0.24s` + hover `1.3s` + dive `0.45s` (`256 px` range), 14s CD | Bullet i-frames in air; dives over walls | Red landing circle warns foes during dive; `0.4s` immobile `recover` on landing |
| `engineer` | `131 px/s` | `Drone`: hero rooted (`piloting`), drone flies `157 px/s` (10s), 14s CD | Drone maneuvers freely | Engineer's real body is completely vulnerable & stationary while piloting |
| `blade` | `+10 px` lunge per melee cut | `Ảnh Bộ`: 2× short dash (`680 px/s × 0.14s` ≈ 95 px) + Q3 blink-back (`2.6s` window), 6.5s CD | Bullet i-frames & passes through players mid-dash | Stops on walls; origin shadow is visible so enemies can pre-aim / camp blink-back |
| `puppeteer` | `0.85×` charge; `0.92×` puppet active | `Lên Dây`: Q1/Q2 dash (`620 px/s × 0.19s`) + Q3 drill leap (`135 px`), 30s CD | Q3 drill leaps over walls | Breaking puppet (`55 HP`) stuns Rối Sư `0.5s` (`recover`) |
| `knight` | `0×` (rooted) during basic slash | `Khiên 4s`: stationary (`slow: 0`), rotation-locked (`turn: 0`), 11s CD | Reflects front projectiles & blocks front melee | Completely immobilized & locked to 1 facing — easily flanked from sides/behind |
| `chakram` | Base speed (`vong-dao`) | `Hộ Thân` orbit rings + Q2 launch | Ring orbit punishes rushdown | No hard dash/blink escape; vulnerable to long-range poke while rings return |

---

## 4. Input Parity Across PC, Mobile & Shared Keyboard (`dist/app.js`)

Every movement or directional skill MUST work cleanly on all 3 schemes:
1. **PC**: WASD/Arrows move (`up/down/left/right`), Mouse sets world-space `command.a` (converting `screenCursor / arena.zoom + arena.camX`), **Hold Q** shows `arena.skillAim`, **Release Q** emits `skill: true, skillA`, **Right-click** cancels without firing.
2. **Mobile Touch**: Left virtual thumbstick (`#stick`) outputs continuous `moveA`; right `#fire` drag outputs `touchAim` + `trigger`/`tap`; **Hold & drag `#skill-btn`** computes `skillDragAim()` (`a` + `reach`), dragging onto `#skill-cancel` (`✕ Huỷ`) sets `cancel: true`.
3. **Shared Keyboard (2P)**: P1 uses WASD + Mouse/Space + Q; P2 uses Arrows + Enter + `N` (instant cast, no hold-Q) + `,`/`.` turn.

---

## 5. Multiplayer Prediction, Reconciliation & `validFrame` Checklist

In online WebRTC rooms (`dist/app.js` + `dist/network.js`):
- Host broadcasts snapshots every `>= 30 ms` (`~33 Hz`) with `state.ack[i] = {seq, elapsed}`.
- Guest steps locally via `guestStep` → `Engine.movePlayer(predicted, mine, dt, state.walls, speedMul)`.
- On host snapshot arrival, `reconcile()` replays unacknowledged `historyInputs` (`budget = 0.35s`) onto authoritative `state.players[me]` and smooths errors `< 26 px` exponentially (`Math.exp(-dt * 22)`).
- Remote players interpolate smoothly over `40 ms` (`interpolate()`).

**Whenever adding a new movement state/field to `Engine.movePlayer`:**
1. Add the field to `p` in `Engine.newRound` / `Engine.step` (and clean it up on round reset!).
2. Ensure `Engine.movePlayer` reads ONLY fields present on `state.players[i]`.
3. Validate the new field in `validFrame()` inside `dist/network.js` (and ensure any new input parameter is sanitized in host `packet.type === 'input'` handler!).
4. Verify guest-vs-host parity in `tests/physics.cjs` (exact `Engine.movePlayer` prediction match) and `tests/rooms.cjs`.
