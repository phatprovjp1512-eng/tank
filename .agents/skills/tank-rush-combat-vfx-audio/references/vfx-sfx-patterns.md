# Tank Rush — Canvas 2D Pixel VFX & Web Audio SFX Reference

## 1. `drawSkillAim` Geometry Contract (`dist/render.js`)

When holding `Q` or dragging `#skill-btn`, `drawSkillAim(p, aim, t)` uses 3
canonical primitives so all heroes share one coherent tactical language:

| Primitive | Use For | Parameters to Read From `Engine` |
| --- | --- | --- |
| `arrow(x, y, ang, len, w)` | Dashes, rolls, straight launches (`Lăn Né`, `Ảnh Bộ`, `Rối Sư Q1/Q2`, `Drone` deploy) | `len = speed * time`, `w = width` or `RADIUS_PX * 2` |
| `ring(x, y, r, fill, dash)` | Range circles, AoE blasts, summon spots, blink-back targets (`Thiên Thương`, `Drone` blast, `Lên Dây`, `Khoan Đất`) | `r = range` / `radius` / `hitbox + 5` |
| `cone(x, y, ang, r, half, r0)` | Directional shields, shockwaves, wide cleaves (`Khiên 4s`, `Xung Kích`) | `r = RADIUS_PX + range`, `half = cone`/`arc`, `r0 = RADIUS_PX` |

State colors (never invent inconsistent aim colors):
- Ready: `rgba(150, 225, 255, ...)` (pulsing fill `0.20 + sin(t*8)*0.04`)
- Cooldown / Not armed: `rgba(170, 170, 180, ...)` + countdown label `Math.ceil(p.skillCd) + 's'`
- Cancel hover: `rgba(255, 96, 96, ...)` + label `'Huỷ'`

---

## 2. Proven Canvas 2D VFX Recipes (`dist/render.js`)

Keep all world coordinates snapped cleanly (`Math.round`) and clear every VFX
pool array inside `if (this.round !== s.round)` in `Arena.draw()`:

### Impact & Explosion Sequence (4-Beat Rule)
1. **Tick 0 (`0.00–0.05 s`)**: Pure white core flash (`#ffffff`) + crisp camera shake (`0.08–0.16`).
2. **Tick 1 (`0.05–0.18 s`)**: Expanding hero-accent shock ring (`lineWidth = 2`, crisp arc) + fast radial sparks (`70–160 px/s`, `size: 2..3`).
3. **Tick 2 (`0.18–0.38 s`)**: Cooling mid-tone glow + slower rising smoke squares (`10–25 px/s`, `vy -= 14`, `#6d7590` / `#474b66`, `size: 4`).
4. **Tick 3 (`0.38–0.55 s`)**: Particle shrink (`Math.ceil(p.size * Math.min(1, p.ttl * 6))`) to clean disappearance.

### Directional Slash / Beam / Dash Slipstream
- **Melee Crescent (`cut`, `cleave`)**: Draw outer bright edge (`#ffffff`) + body tint (`#5cb6ff` or `#e0bb5c`) matched to exact `MELEE.reach` / `CLEAVE.reach` and `arc`, sweeping in `cutDir` (`+1` forehand, `-1` backhand) over `0.24–0.25 s`.
- **Tapered Beam (`excalibur`)**: Draw wide outer glow → golden mid core → white hot center line, tapering smoothly as `ttl / life` decays (`0.48 s`), plus rising embers along the beam length `len`.
- **Dash Wind-Sheath & Ghosts (`Ảnh Bộ`, `Rối Sư Q1/Q2`)**:
  - Aerodynamic parabolic nose cone rotated along `p.rollA` + 5 horizontal speed streaks behind.
  - Spawn world-space tinted sprite ghosts (`this.ghosts.push(...)`) every `~17 ms` (`ttl: 0.38 s`).

### Performance & Readability Budgets
- Particle cap per burst: `4–8` (basic shot/slash), `12–24` (heavy finisher/explosion).
- Always cull offscreen draws using `inView(x, y, pad)` (critical on `65×45` Royale maps!).
- Respect `this.reduced` (`prefers-reduced-motion: reduce`): skip screen shake, speed lines, ghost trails, and ambient particles while preserving essential hitbox/telegraph rings.

### Adapting `.claude/skills/pixelfx`
Inspect ready-made timing curves and ramps before coding a new effect:
```bash
node .claude/skills/pixelfx/tools/list.mjs slash
node .claude/skills/pixelfx/tools/render.mjs explosions/small-explosion --sheet
```
Translate the keyframe timing and color ramp into a clean 15–30 line Canvas 2D
function in `dist/render.js`.

---

## 3. Procedural Web Audio SFX Recipes (`dist/app.js`)

Helper signature: `tone(fromHz, toHz, seconds, vol = 0.04, delay = 0, type = 'square')`.
Note: `exponentialRampToValueAtTime` requires `fromHz > 0`, `toHz > 0`, and `vol > 0`.

| Cue Archetype | Waveform Recipe | Pitch Envelope | Volume Budget |
| --- | --- | --- | --- |
| Light gun / orb shot | `triangle` + high `sine` ping | `980→520 Hz (0.10s)` + `1900→1400 Hz (0.05s)` | `0.035 / 0.015` |
| Crisp blade slash | `sawtooth` + `sine` sheen | `1500→500 Hz (0.07s)` + `3200→1800 Hz (0.04s)` | `0.035 / 0.015` |
| Telegraph windup | Rising `triangle` (+ `sine` harmonic for ult) | `520→1380 Hz (0.22s)` + `1040→2080 Hz (0.18s)` | `0.025 – 0.04` |
| Dash / leap whoosh | Fast `triangle` sweep + `sawtooth` tail | `1800→300 Hz (0.16s)` (dash) / `300→900 Hz (0.22s)` (rise) | `0.04 – 0.055` |
| Parry / shield block | High metallic `square` + `triangle` ping | `2400→3200 Hz (0.06s)` + `1500→2600 Hz (0.08s)` | `0.03 – 0.04` |
| Heavy slam / Excalibur | Low `sawtooth` boom + mid `triangle`/`square` + high shimmer | `120→34 Hz (0.38s)` + `740→140 Hz (0.22s)` | `0.09 – 0.11` (hard max!) |
| Local reload / ready ping | Two-step clean `triangle`/`sine` arpeggio | `460→640 Hz` then `1120→1480 Hz (+0.06s)` | `0.03 – 0.035` |

### Audio Mixing Guardrails
- Keep every single oscillator `vol <= 0.11` so multi-hero chaotic fights in 12-player Royale never clip.
- Give each hero a distinct **pitch register** (e.g., Song Kiếm high airy `1500–3200 Hz`, Hiệp Sĩ resonant brass/steel `180–2100 Hz`, Rối Sư creaky/venomous `220–1800 Hz`, Kỹ Sư crisp synth `360–2100 Hz`) so players recognize threats by ear offscreen.
