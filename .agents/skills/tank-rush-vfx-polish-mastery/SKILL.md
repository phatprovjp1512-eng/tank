---
name: tank-rush-vfx-polish-mastery
description: >-
  High-craft 2D pixel-art combat VFX, aerial choreography, and game-feel polish
  for Tank Rush's Canvas 2D renderer. Synthesizes proven craft from GitHub pixel
  VFX frameworks (patch-gg/pixelfx, HoangLong256/spritefx, MengTo/Skills) with
  Tank Rush's crisp 1x pixel-art cast aesthetic. Use whenever designing, auditing,
  or upgrading hero attack/Q/movement/jump/dash/slam/shield/summon VFX in
  dist/render.js.
---

# Tank Rush — Pixel-Art VFX & Combat Juice Mastery

Synthesizes battle-tested pixel-art VFX craft from:
- `patch-gg/pixelfx` (`.claude/skills/pixelfx`) — body-synced acts, fast-in/slow-out easing, readable 1× shapes, draft→render→look→refine loop.
- `HoangLong256/spritefx` (`.claude/skills/spritefx`) — 5-phase timeline (`contrast → flash → peak → decay → linger`), hot-core / cool-rim ramps, erosion instead of blurry alpha blobs.
- `MengTo/Skills` (`Pixel game`, `Game VFX`, `AAA Realism Persistence`) — frame-by-frame encounter comparison and fixing every flat/missing action beat.

## 1. The 5-Phase Pixel VFX Timing Law

Every meaningful combat action (jump takeoff, dive slam, dash start, slash release, shield burst, orb blast, summon) MUST have distinct visual phases — never a single flat fade-out shape:

1. **Anticipation / Contrast (1–2 frames / 30–60 ms)**:
   - Dark `#14101d` outline anchor or inward pull streaks before release so the eye registers the origin.
2. **Hero Impact Flash (1–2 frames / 33–80 ms)**:
   - Crisp `#ffffff` hot core star/ring at the exact action frame (launch, contact, detonation). Never hold solid white longer than 100 ms.
3. **Peak Silhouette (`ease.outQuart` / `1 - (1-k)^3`, fast rise)**:
   - Bold, unmistakable 1× pixel-snapped silhouette (`fillRect` stepped rings, tapered pixel crescents, radial lances, speed-lines). Peak happens in the first 25–35% of the effect's lifetime.
4. **Erosion Decay (slow out, ≥ 1.5× rise duration)**:
   - Shapes break apart (solid arc → notched slivers → scattered 2×2 pixel sparks/dust puffs) while stepping down the hero's 3-tone color ramp (hot white → bright accent → mid/dark cool shadow).
5. **Ground / Air Linger**:
   - Scorch fissures, crater rings, drifting dust puffs, rising embers, or fading afterimages that outlast the flash and anchor the effect to the dungeon floor.

## 2. Strict Pixel-Art Harmony Rules (Zero Style Clash!)

- **NEVER draw smooth anti-aliased vector stickers over 1× pixel sprites** (e.g. no floating Bézier shields, smooth `createLinearGradient` decals, or soft blurry circles competing with crisp sprites).
- **Snap pixel VFX coordinates with `Math.round()`** and build arcs, shock-rings, dust rings, glints, and curtains from crisp `1×1`, `2×2`, `3×3` `fillRect` clusters or thin `#14101d`-outlined pixel-harmonic strokes.
- **Hot Core, Cool Rim (3-Tone Ramp)**:
  - Core: `#ffffff` (hottest 15% only)
  - Body: Hero's bright signature accent (`#fff4be` gold, `#9be8ff` ice-cyan, `#ff9b7a` crimson-ember, `#c084fc` violet, `#7cf7c9` jade)
  - Rim / Anchor: `#14101d` cast ink or deep cool hue so the VFX reads cleanly on BOTH dark dungeon stone (`#2a2640`) and bright daylight grass/sand maps!
- **A Hit / Skill Needs a Body Behind It**:
  - Every Canvas VFX must match a real sprite pose/frame transition (launch crouch → airborne stretch → hover poise → dive plunge → impact follow-through). If the hero stands frozen like a statue while VFX play, fix the sprite sheet FIRST!

## 3. Mandatory Aerial & Locomotion VFX Checklist (All Heroes)

Audit every hero's movement and Q states against this checklist:

| Skill / State | Must Have Visually | Common Missing Bug |
| --- | --- | --- |
| **Jump Takeoff (`leapUp` / `drillUp`)** | Ground launch dust-burst ring + upward vertical speed-lines + crouched-to-stretched launch sprite + 2–3 fading rising afterimages + ground foot-crater puff | Hero silently floats upward with zero takeoff burst or wind streaks! |
| **Sky Hover (`hover`)** | Shrinking ground shadow + pulsing target ring + floating wind-ring / weapon-charge glint around airborne hero + crisp sky-ready silhouette | Hero freezes mid-air with nothing telegraphing they are hovering/aiming |
| **Meteor Dive (`down` / `drillDown`)** | Diagonal downward afterimages + piercing wind-cone streaks + hot weapon tip star + crisp plunge sprite | Static upright sprite falling vertically |
| **Ground Slam (`slam` / `drillSlam`)** | 1-frame white impact flash + radial jagged ground cracks + expanding pixel dust/shock rings + bouncing rock debris + micro screen-shake | Plain shrinking circle without dust/cracks/debris |
| **Dash / Roll (`roll` / `dash`)** | Takeoff dust kick at origin + 2–3 progressive frame-matched afterimages + directional slipstream streaks + multi-frame locomotion sprite | Single static sprite sliding across floor |
| **Guard / Shield / Orbit (`guard` / `orbit`)** | Hand-held pixel-art weapon/shield integrated into sprite + pixel-snapped energy barrier/trail + clear absorption/charge scaling + scaled detonation | Detached vector sticker or constant-size blast |
| **Summon / Pilot (`puppet` / `piloting`)** | Cast flash + tether/signal link (golden silk / cyan radio waves) + active stance animation on hero while controlling | Hero stands idle with no controller/tether feedback |
| **Attack / Reload (`shoot` / `slash` / `throw` / `reload`)** | Crisp muzzle flash / blade crescent / spin trail + visible reload/recharge pose + attacker-only crimson hit-flash on struck enemy | Missing muzzle flash or frozen reload stance |

## 4. Draft → Render → Slow-Mo Inspect → Refine Loop

1. Implement or upgrade the VFX in `dist/render.js` (keeping `this.reduced` respected for accessibility and zero allocations in hot loops).
2. Open **Test Nhân Vật** at **`0.25x` and `0.1x` slow-motion** with `∞ Hồi chiêu: BẬT`.
3. Trigger the skill across multiple directions (`N`, `E`, `SE`, `S`) and inspect live screenshots with `view_file`.
4. Critique ruthlessly: Is the takeoff/peak/decay unmistakable at 1×? Does anything cover the hero's face? Is there any blurry vector clash? Fix and re-verify until crisp!
