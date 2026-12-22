# Visual Verification & Art-Book Reporting Reference

Part of `game-art-direction`. Load when planning visual QA captures, running Pass A → Critique → Pass B iterations, writing visual regression checks, or assembling a milestone handoff report.

---

## 1. The Double-Pass Critique Loop (Pass A → Critique → Pass B)

First renders almost always hide subtle defects that only become obvious once live lighting, terrain, and UI interact.

1. **Pass A Capture:** Run deterministic capture scripts on the live combined build (never reuse screenshots captured before a global lighting, shader, or atmosphere change).
2. **Ruthless Visual Critique:** Inspect every capture as a critical player, explicitly hunting for:
   - Floating bases, foundation gaps, or slope-warped roofs/parapets
   - Sibling surface mismatches ("plastic" lakes/rivers, bare winter roofs, bright imported stone vs dark townscape)
   - Dye/color bleed (faction color tinting faces, bridge textures bleeding onto marble plazas)
   - Cloned silhouettes, ruler-straight tracks, or runaway procedural spawn counts
   - Scale drift (oversized toy units/trees smothering houses or terrain)
   - Over-agitated shader motion (boiling water, noisy flicker) or foreground overlay occlusion
   - UI overlap, text wrapping collisions, vanished dark-theme glyphs, or unreadable labels over bright skies/snow
3. **Pass B Patch & Re-Capture:** Fix every defect found, then re-shoot the **exact same camera poses** (`Pass A` vs `Pass B`) to confirm both the fix and absence of over-correction (e.g., fixing lake glare without making coastal shallows too wide).
4. **Scientific Debugging & Clean Rollback:** Isolate stubborn shader/lighting artifacts with controlled A/B toggles. If an experiment degrades visual quality, revert cleanly and document the structural cause instead of shipping a hack.

---

## 2. Multi-Axis Visual Verification Matrix

Never rely on a single "hero shot." Cover every applicable axis:

| Axis | What to Capture | What It Catches |
|---|---|---|
| **Distance / Scale** | Dedicated **close-up inspection camera** (set low near-plane e.g. `0.004` if gameplay zoom clips) + **normal gameplay camera** + **far/strategic zoom** | Mesh seams, UV scale/checkerboard tiling, slope warping, floating bases, LOD pops, macro aliasing/clutter |
| **Motion (Video)** | Short runtime clips (5–20s) for water, weather, camera swoops, walk cycles, traffic, battles | Boiling/flickering shaders, foot-sliding, hover-flash during swoops, unnatural pacing, choppy loops |
| **Geography / Biome** | 3+ visually distinct regions (e.g., temperate, arid/desert, tropical/monsoon, coastal harbor, inland lake/river) | Palette clashes, identical tree silhouettes across climates, coastal vs inland water parity, boundary clipping |
| **Time / State** | Locked same-camera series across seasons, opposite hemispheres, day/night, or historical eras (before/after) | Bare roofs/farms in winter, missing hemisphere inversion, lack of visual progression over time |
| **Resolution & Locale** | Standard (`1920×1080`) + minimum target (`1280×720`), plus long localized strings in simultaneous worst-case UI states | Two-line title collisions, clipped buttons, HUD/panel/alert overlap, unreadable compact icons |
| **Analytical / Data Modes** | Political, terrain, or data overlays active alongside upgraded world FX | Post-processing/clouds/decorative props sabotaging strategic clarity |

---

## 3. Quantitative Checks & Automated Visual-Invariant Locks

Visual judgment catches aesthetics; lightweight measurements and tests prevent silent regressions.

- **Quantitative motion & performance checks:**
  - Measure fixed-camera temporal luminance variance when calming noisy shaders (confirm flicker drops measurably).
  - Profile frame time, GPU cost, draw calls, and primitive counts across zoom tiers (close / mid / far) and critical UI/map-mode transitions.
  - Report **both** sub-metric wins (e.g., GPU terrain shader time) and end-to-end frame time honestly—never cherry-pick a sub-metric when total FPS barely moved.
- **Automated visual-invariant smoke tests:**
  - **Hero provenance:** Assert every hero visual node exists, has active instances, binds its real imported mesh path (not a primitive), and has a valid texture bound.
  - **Animation sanity:** Assert skeletal joints actually displace/flex across frames (catches broken/static rigs).
  - **Placement & state fidelity:** Assert ships sit on water pixels, buildings stay inside province masks, zero combat units spawn on inactive fronts, procedural traffic counts stay bounded, and visual meshes align pixel-for-pixel with picking/gameplay maps.
  - **Wall-clock timers:** Drive camera/transition tests by elapsed wall-clock time, never raw frame counts that flake across hardware speeds.

---

## 4. Honest Art-Book Handoff Template

Present completed multi-pass art work visually first, with radical candor about scope, staging, and limits. Every handoff report must include these slots:

1. **Visual Showcase (Lead with Pixels):**
   - Same-camera before/after stills (or interactive art-book gallery) organized by visual pillar.
   - Short video clips for animated features (water, cameras, combat, living world traffic).
2. **Capture Provenance Tags (REQUIRED on every capture):**
   - Camera type: `gameplay camera` vs `close-up inspection camera`
   - World state: `live simulation` vs `forced-state capture` (explicitly note forced dates, seasons, weather, or triggered wars)
3. **Asset & Budget Accounting (REQUIRED when assets were produced):**
   - Table of assets produced: source (`generated` / `hand-authored` / `DCC-cleaned`), polycount, texture spec, and exact credits spent vs cap.
4. **Verification & Technical Summary (REQUIRED):**
   - Engine/runtime version, resolutions & locales checked, automated tests run + pass/fail results, performance metrics (sub-metric + end-to-end), and commit hash(es).
5. **Known Limitations & Next Art Leverage (REQUIRED):**
   - Candid disclosure of approximations (e.g., distance-based shallows vs real bathymetry, missing PBR maps, shared base rigs/silhouettes, unpersisted battle scars, stylized non-historical ornaments).
   - Highest-leverage next art priorities, clearly separated from completed work.
