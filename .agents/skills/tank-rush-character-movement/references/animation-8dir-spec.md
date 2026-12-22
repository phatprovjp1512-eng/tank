# Tank Rush — 8-Direction Locomotion & Action Animation Spec

## 1. Runtime Walk Cadence & Distance Coupling

In `dist/render.js`:
- `moved = Math.hypot(p.x - tr.x, p.y - tr.y)`
- `tr.dist += moved`
- `moving: moved > 0.08`
- `walk: tr.dist * 0.095`
- In `dist/showcase.js`: `walkCol = ((Math.floor(walk) % 6) + 6) % 6`

What these numbers mean for the animator:
- At base speed `131 px/s`: `131 * 0.095 = 12.445 frames/s` (`~80.3 ms/frame`).
- One full 6-frame run cycle covers `6 / 0.095 = 63.16 px` (1 map tile = `64 px`).
- With Speed buff (`190 px/s`): `18.05 frames/s` (`~55 ms/frame`).
- While slowed (`0.7×` charging / `0.6×` backstab slow): `7.5–8.7 frames/s`.
- Because `walk` is distance-driven, foot stride length in the art MUST read as a
  purposeful run (~`8–10 px` visual step span in side view), NOT a tiny 2 px shuffle.

---

## 2. Direction-by-Direction Run Biomechanics (`56×48`, Anchor `[28, 46]`)

`rowOrder`: `0=N, 1=NE, 2=E, 3=SE, 4=S, 5=SW, 6=W, 7=NW`.

### East (`E`, row 2) & West (`W`, row 6 = mirrored E)
- **Torso lean**: Lean upper body forward `1–1.5 px` toward travel direction compared to `idle8dir`.
- **Legs** (hip at `y ≈ 34.5`, ground at `y = 46`):
  - Stride amplitude `±4.5 px` horizontally (`9 px` spread between lead toe and trailing heel on Contact frames `0` & `3`).
  - Trailing leg kicks back and bends at the knee (`lift = 2..3 px` on frames `1, 4`), showing sole/heel separation from ground.
  - Far leg uses 1 ramp step darker than near leg so legs NEVER merge into a dark blob during Passing frames (`2, 5`).
- **Arms**: Pump in opposition to legs (when near leg swings forward, near arm swings back; weapon/hand tracks clear silhouette outside torso).
- **Secondary lag (1-frame delay behind body bob)**:
  - On Down frames (`1, 4`, body `+1 px`), ponytail/scarf/cape tip floats `1 px` HIGHER and extends backward.
  - On Up/Passing frames (`2, 5`, body `-1 px`), ponytail/scarf/cape whips slightly downward/back.

### Diagonals (`SE` row 3, `NE` row 1; `SW` row 5, `NW` row 7 mirrored)
- Stride amplitude `±3.0–3.5 px` horizontally AND `±1.5 px` vertically (near foot slightly lower than far foot to sell 2.5D depth).
- Torso turns 3/4 so BOTH shoulders and weapon silhouette remain legible.
- `NE` / `NW`: show back/side of hair, cape/backpack, and leading weapon tip — zero front face distortion.

### Front (`S`, row 4) & Back (`N`, row 0)
- Since stride moves toward/away from camera, horizontal leg spread is minimal — sell locomotion through **vertical foot lift & knee foreshortening**:
  - Alternating feet lift `2.5–3.0 px` off `y = 46` (contact foot stays planted at `y = 46`, lifted boot shortens vertically and shows toe/sole highlight).
  - Subtle alternating hip/shoulder counter-twist (`±1 px`) + clear arm pump forward/backward (forward hand slightly brighter & `1 px` larger, rear hand shaded `1` step darker).
  - Body vertical bounce (`0, +1, -1, 0, +1, -1`) with cape/hair/skirt hem flaring on Down frames.
  - `N` row MUST show zero face pixels; cape/ponytail/quiver/backpack sway carries the run rhythm.

---

## 3. Common Movement Sprite Defects (Caught in Tank Rush)

| Defect | Symptom in Game | Root Cause | Fix |
| --- | --- | --- | --- |
| **Waist-Slice Bob Seam** | Black or empty 1 px horizontal line slicing torso on frames 1 & 4 (seen in `hiep-si-move-8dir.png`) | Copying an idle sprite and shifting rows `0..28` down/up by 1 px without repainting the seam | Redraw body layers parametrically per frame (`legs → cape → torso → arms → head`) so overlapping layers seal seamlessly |
| **Ice-Skating / Penguin Shuffle** | Character glides across dungeon tiles like a chess piece (seen in `roi-su-move-8dir.png` & `hiep-si-move-8dir.png`) | Feet only move `1–2 px` between frames, arms & cape frozen | Increase leg stride to `±4.5 px` (E/W), add knee bend + `2.5 px` foot lift, add torso lean + opposite arm pump + secondary cape/hair lag |
| **Frozen Half-Cycle** | Stride stutters or limps (frames `0–3` look nearly identical, seen in `song-kiem-move-8dir.png` row E) | Only 2 of 6 frames have leg spread | Enforce full symmetric L/R 6-phase loop (`Contact R → Down R → Pass R → Contact L → Down L → Pass L`) |
| **Horizontal Anchor Hop** | Character teleports `3–5 px` sideways when starting/stopping attack or switching `idle → move` | Attack frame centered on weapon instead of feet (`anchor`) | Always pin feet to `anchor[0], anchor[1]` (`[28,46]` or `[32,57]`); extend weapon into the extra `64×60` cell margin |
| **Backpedal Moonwalk Glitch** | Legs look broken when running backward while firing/charging (`5 - walkCol` in `showcase.js`) | Non-looping or asymmetric col 5 → col 0 jump | Verify both forward (`0,1,2,3,4,5`) and reverse (`5,4,3,2,1,0`) playback are smooth continuous loops |

---

## 4. Combat & Special Locomotion Sheet Standards

| Sheet Key | Cell & Anchor | Grid & Frame Roles | Runtime Mapping (`dist/showcase.js` & `dist/render.js`) |
| --- | --- | --- | --- |
| `idle8dir` | `56×48`, `[28,46]` | `8×1` (`N..NW`) | Standing ready pose matching `aimAngle` octant; must align pixel-for-pixel with `move8dir` col 0 landmark rows |
| `roll4dir` | `56×48`, `[28,46]` | `6×4` (`E, S, W, N`) | Plays `[0,1,2,3,1,2,3,4,5]` over `ROLL.time` (0.4s) + 2 fading trailing afterimages at `-10px` and `-20px` |
| `dash8dir` | `56×48`, `[28,46]` | `8×1` (`N..NW`) | Low aerodynamic forward lean, weapon trailing behind; paired with Canvas wind-sheath & world-space shadow phantoms (`this.ghosts`) |
| `leap4dir` | `64×60`, `[32,57]` | `6×4` (`E, S, W, N`) | `0`: crouch anticipation, `1`: upward launch, `2`: hover apex, `3`: downward meteor dive, `4`: ground impact stab (`recover > 0.2`), `5`: stand-up recovery. Shadow stays on ground and scales `max(0.35, 1 - lift/(SKY*1.5))` |
| `slash8dir` | `64×60`, `[32,57]` | `3×8` or `6×8` (`N..NW`) | 3-phase arc per hand: **Windup** (anticipation pullback, weapon cocked back), **Strike** (full extension + smear arc), **Follow-through** (weight settles). Forehand cols `0..2`, Backhand cols `3..5` |
| `spin8dir` | `64×60`, `[32,57]` | `8×1` (`N..NW`) | Sweeps all 8 octants `(aimRow + floor(swing * 8)) & 7` over `0.4s` for 360° cyclone cuts |
| `throw8dir` / `cast8dir` | `64×60`, `[32,57]` | `3..6×8` (`N..NW`) | `windCol`/`chargeCols` pull body & weapon back, `releaseCol` snaps forward, `followCol` settles |
| `runCharge8dir` / `control8dir` | `64×60` or `56×48` | `6..7×8` (`N..NW`) | Upper body locked in aiming/charging/puppeteering posture while lower body runs full 6-frame stride (`walkCol` or backpedal `5 - walkCol`) |
| `guard8dir` | `56×48`, `[28,46]` | `8×8` (`N..NW`) | `runCols: 0..5`, `idleCol: 6`, `fullCol: 7` (charged golden rim/glow) |
| `reload` / `craft` / `rest` | `56×48` or `64×60` | `4×1` | 4 clear storytelling beats played linearly over `reloadProgress` / `restProgress` (0..1); flips horizontally when `cos(aimAngle) < -0.15` |
