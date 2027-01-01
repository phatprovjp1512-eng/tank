---
name: tank-pixel-art-audio
description: >-
  Guides designing and editing Tank Rush procedural pixel-art sprites, Canvas 2D
  effects, menu showcase tanks, Vietnamese UI/HUD, responsive desktop/mobile
  touch controls, and synthesized Web Audio sound effects. Use when changing
  visuals, CSS, HUD, icons, animations, mobile controls, or SFX.
---

# Tank Rush Pixel Art, UI & Web Audio Workflow

Use this skill when updating game visuals, sprites, animations, Vietnamese UI copy, CSS layouts, mobile touch controls, or Web Audio SFX.

## Pixel-Art & Canvas 2D Conventions

- **Intentional crisp pixel art:** Keep `ctx.imageSmoothingEnabled = false` and draw sprites at native integer pixel coordinates (`Math.round` for recoil/bobbing offsets).
- **Procedural sprites (`dist/render.js`):**
  - Tanks, turrets, barrels, treads (4 animation frames driven by distance traveled, never when idle), projectiles, and power-up icons are generated offscreen in `Arena.buildSprites()` using `sprite(width, height, paint)` with `box` and `bevel` helpers.
  - Follow the 4-tone `paints` palette structure (`[hi, paint, shade, low]`) with deep outline ink `#060c20`.
  - Keep static maze floor/walls cached via `Arena.bake(state)` on round changes instead of redrawing static geometry every frame.
- **Menu showcase (`dist/showcase.js`):** Drives `#green` and `#red` (`104x80`) hero tank canvases on `#home`; keep palette and visual style consistent with `dist/render.js`.
- **Accessibility:** Respect `prefers-reduced-motion` (`this.reduced` in `Arena`) for screen shake and intense visual motion.

## Synthesized Web Audio (`dist/app.js`)

- Tank Rush has **no external MP3/WAV audio assets** — all arcade SFX are synthesized via Web Audio (`unlock()`, `tone(from, to, seconds, vol, delay, type)`, `sound(type)`).
- Always initialize/resume `AudioContext` only after a user gesture (`unlock()`).
- Respect the persisted mute toggle (`localStorage` key `rush-sound`) and keep volumes balanced (`0.013` to `0.11`) to prevent clipping when multiple ricochets or explosions overlap.

## Vietnamese UI & Cross-Device Controls

- **Language & typography:** Keep all player-facing UI strings in concise, natural Vietnamese (`<html lang="vi">`) using bundled `Be Vietnam Pro` (`700` and `900`, Latin + Vietnamese `.woff2` subsets).
- **Script load order (`dist/index.html`):** Never reorder scripts (`showcase.js` -> `peerjs.min.js` -> `network.js` -> `engine.js` -> `render.js` -> `app.js`); they share globals (`Net`, `Engine`, `Arena`, `paints`, `bonuses`).
- **Control parity:**
  - Desktop solo/online: `WASD` or Arrows to move, mouse to aim, left click / `Space` to fire.
  - Local 2P (`#local`): Green (`WASD` + mouse/`Space`), Red (Arrows + `,`/`.` turret rotate + `Enter` fire).
  - Mobile touch (`#touch`, `#stick`, `#fire`): Left stick moves, right button aims & fires; for `laser` and `seeker`, drag to aim and release to fire.
- **SVG icons:** Inline crisp pixel SVG `<symbol>` definitions in `dist/index.html` instead of adding external icon libraries.

## Verification

1. If any new static asset (`.png`, `.svg`, `.woff2`, `.css`, `.js`) was added to `dist/`, verify both `node build.mjs` and `node bundle.cjs /tmp/Tank-Rush.html` include it cleanly.
2. Run `node tests/worker.mjs` after `node build.mjs` to ensure every file in `dist/` is served with exact byte fidelity.
3. Visually check desktop and mobile layouts in a live browser (use the `tank-playtest-qa` skill).
