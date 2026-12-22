---
name: tank-rush-combat-vfx-audio
description: >-
  Combat skill architecture, Hold-to-Aim Q indicator geometry, Canvas 2D pixel
  VFX craft, game feel (hitstop/shake/telegraphs), and procedural Web Audio SFX
  design for Tank Rush. Use when designing a hero's attack or Q skill, adding
  slash/beam/explosion/projectile VFX in dist/render.js, wiring Hold-to-Aim
  previews, or authoring procedural sound effects in dist/app.js.
---

# Tank Rush — Combat Kits, Pixel VFX & Web Audio SFX

Use this skill when designing or implementing combat abilities, hit feedback,
Canvas 2D pixel VFX (`dist/render.js`), or procedural SFX (`dist/app.js`). For
concrete Canvas 2D recipes, Hold-Q geometry specs, and Web Audio frequency
tables, read [references/vfx-sfx-patterns.md](references/vfx-sfx-patterns.md).

## 1. Combat Ability Design Rules (Real-Time Top-Down)

Tank Rush is a **manual-aim, real-time top-down arena game** played in TWO
radically different survival rulesets (**HP+Armor** and **3-Heart**):

1. **One Clear Tactical Question per Ability.** Every basic attack and Q skill
   must force a readable decision for both caster and opponent (e.g., bank
   ricochet angle vs direct shot; charge long piercing javelin vs quick melee
   slash; camp Song Kiếm's origin shadow; flank Hiệp Sĩ's locked greatshield).
2. **Proportional Telegraphing (`Tell → Impact → Recovery`).**
   - Light basic attacks (`13–25 dmg`): `0.00–0.08 s` windup + clear projectile
     or slash arc drawn to exact hitbox reach.
   - Heavy / piercing / AoE finishers (`34–80 dmg` or multi-heart): mandatory
     audible + visual tell (`0.16–0.45 s` windup, sky glow, or ground warning
     ring) so an alert opponent can roll, dash, or step out.
   - Always pair lethal reach or i-frames with a clear recovery or vulnerability
     window (`recover`, `rest`, `fireDelay`, or stationary exposure).
3. **Dual-Mode Specification Up Front.** Never spec only HP damage. Every hit
   definition MUST specify:
   - HP/Armor mode: `damage`, `knock`, `cooldown`, `mag`/`reload` (or `rest`).
   - 3-Heart mode: `hearts` (usually `1`, max `2` only on heavily telegraphed
     full-charge skillshots like Lao Thủ's 1.8 s charged javelin) plus optional
     secondary utility (`slow`, `knockback`, or `heartCharge` threshold so
     low-damage pokes don't trivially strip hearts).
4. **Hold-to-Aim Q Contract (`skillHold` + `drawSkillAim`).**
   Every Q cast (including Q2/Q3 multi-beat combos) supports Hold-to-Aim:
   - Player holds `Q` (PC) or `#skill-btn` (Mobile) → sees private tactical
     geometry (`arrow`, `ring`, or `cone`) under hero.
   - Colors are strictly standardized: **Cyan `150,225,255`** when ready,
     **Grey `170,170,180`** on cooldown/locked, **Red `255,96,96`** when
     hovering Cancel (RMB on PC, `✕ Huỷ` on Mobile).
   - Release casts along `input.skillA`; cancel aborts cleanly with zero spend.

## 2. Pixel VFX Craft (`dist/render.js`)

VFX is purely visual — **never** let visual particles or animations drive
hitboxes or damage. Keep `dist/` lean (never copy external VFX libraries into
`dist/`):

- **Method A (Preferred — Direct Canvas 2D)**: Borrow frame timing, ramp
  progression, and silhouette structure from `.claude/skills/pixelfx` (`node tools/list.mjs <tag>`)
  and write a compact crisp renderer directly in `dist/render.js`.
- **Method B (Baked Micro-Sheet)**: Bake compact pixel sheets with `pixelfx --sheet`
  or `spritefx`, register in `assets/sprites/manifest.json`, and play frames in
  `dist/render.js`.

### Visual Polish Standards

- **1–2 Frame White-Hot Flash** (`#ffffff` → hero accent → dark cool smoke/fade)
  on every crisp impact, blast, parry, or Excalibur strike.
- **Hitbox Truth**: Slash crescents, beams, shockwave cones, and blast circles
  MUST draw using the exact Engine constants (`CLEAVE`, `GUARD`, `MELEE`,
  `DRONE`, `LEAP`, `PUPPET`) so players trust what they see.
- **Friendly vs Enemy Clarity**: Local player projectiles always wear
  `MY_SHOT_RIM[p.tankId]` so crossfire stays readable in 12-player Royale.
- **Reduced Motion & Shake Budget**: Always guard heavy particles, afterimages,
  and camera shake with `if (!this.reduced)`. Keep `this.shake` strictly inside
  `0.05` (light slash) to `0.18` (Excalibur / drill slam / drone blast).

## 3. Procedural Web Audio SFX (`dist/app.js`)

All sounds are zero-asset synthesized oscillators via `tone(from, to, seconds, vol, delay, type)`:

- Layer **2–3 short oscillators** for memorable signature cues:
  1. **Transient click/zing** (`0.04–0.08 s`, high pitch `1400–3200 Hz`, low vol `0.02–0.04`)
  2. **Body sweep** (`0.10–0.28 s`, `sawtooth`/`triangle`, pitch drop for impacts/slashes or pitch rise for dashes/charges)
  3. **Sub thump / ring tail** (`0.22–0.38 s`, `40–180 Hz`, vol `<= 0.11`) for slams and explosions.
- **Local-only cues** (`if (player === this.me)`): reload start/complete, full-charge ping (`charged`), UI click.
- **Global audible cues**: shots, throws, windups (`cleaveWind`, `excaliburWind`), impacts, parries, dashes, leaps, explosions.

## 4. Full Hero Combat Integration Checklist

When wiring a new hero or combat skill, verify every touchpoint:
1. `dist/engine.js`: `WEAPONS`, `CHARACTERS`, `SKILLS`, skill constants, `newRound` state reset, `step` logic, `damage` hooks, `switchHero` (Test Nhân Vật), bot `think`.
2. `dist/showcase.js`: `CHAR_KEY_BY_STYLE`, `RIM_BY_CHAR`, `drawSheetHero` state priority branch, `SKINS` fallback entry.
3. `dist/render.js`: `MY_SHOT_RIM`, `burst` event VFX + SFX triggers, `drawSkillAim` Hold-Q shape, `guide` aim preview, `tank` draw options, projectile/summon renderer, round-reset array clears in `draw()`.
4. `dist/app.js`: `STARTERS` (`preview: true` until balanced!), `SKILL_NAMES`, `colorOfTankId`, `sound` switch cases, `hud` button label/icon/tooltip + status hint string (PC & mobile).
5. `dist/network.js`: `HEROES` list + `validFrame()` bounds for any new synced state fields.
