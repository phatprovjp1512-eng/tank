---
name: tank-rush-frame-audit-repair
description: >-
  Systematic cast-wide sprite sheet and animation frame audit & repair workflow
  for Tank Rush. Integrates Gait QC, animation frame timing, crisp pixel cluster
  validation, and frame-comparison persistence (inspired by danicat/game-studio,
  willibrandon/pixel-plugin, openai/plugins, and pixelcore). Use whenever
  auditing all heroes for ugly, seamed, frozen, drifting, or missing animation
  frames and rebuilding them cleanly.
---

# Tank Rush — Cast-Wide Frame Audit & Repair Protocol

Systematically finds and repairs **every bad, seamed, frozen, ugly, or missing frame** across all 8 Tank Rush heroes before shipping.

## 1. Automated Defect Scan (Run First!)

Run the bundled analyzer against every sprite sheet in `assets/sprites/`:

```bash
python3 .agents/skills/tank-rush-frame-audit-repair/scripts/audit_cast_frames.py
```

And validate manifest integrity across ALL heroes:

```bash
python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py
```

### Defect Categories Detected Automatically

| Defect | Metric / Signal | Fix Standard |
| --- | --- | --- |
| **Waist Horizontal Seam** | Row-to-row opaque horizontal discontinuity (`split band`) across mid-torso (`y = 48%..66%`) | Rebuild via connected torso+hip+leg slice shifting + bridge-pixel healing (zero torn rows!) |
| **Frozen / Duplicate Frames** | Adjacent frames in a run/action cycle differ by `< 1.5%` pixels or have `0px` foot/arm delta | Re-animate with full 6-frame athletic stride (1px–2px head bob, 4–5px alternating foot sweep, counter-swinging arms, trailing cape/scarf/hair follow-through) |
| **Missing Directional Coverage** | `4dir` action sheet where `8dir` is visibly jerky or `1-col` static hold during multi-phase Q skill (dash/leap/bash/cast/pilot) | Upgrade to dedicated multi-frame sheet (e.g. `launch / hover / dive / slam`, `windup / strike / follow`, `active / pulse`) and wire progress in `dist/showcase.js` |
| **Anchor / Foot Drift** | Foot bottom pixel jumps `> 3px` vertically or drifts off `anchor[0]` across idle/run frames | Re-anchor every cell to exact `[cellW/2, anchorY]` with grounded boots on contact frames |
| **Stray Orphan Pixels / Broken Outline** | Isolated 1×1 detached dark or colored pixels floating `≥ 2px` outside body silhouette | Strip orphan islands (`size <= 2` disconnected from body/weapon) and seal `#14101d` 4-connected outline gaps |
| **Palette Bloat / Soft Alpha Halo** | Any pixel with `0 < alpha < 255`, or washed-out anti-aliased fringes | Enforce strict binary alpha (`0` or `255`), sample exact cast palette, zero fuzzy edges |

## 2. Visual 3× Contact-Sheet Audit (Mandatory Eye Check!)

Metrics alone never catch ugly art. Always generate a 3× zoomed contact sheet on `#2a2640` dungeon stone for every hero and inspect it with `view_file`:

1. Inspect **Idle & Run 8-dir**: check face readability, eyes, hair silhouette, waist continuity, foot stride energy, cape/ribbon flow.
2. Inspect **Every Action Sheet** (`roll`, `leap`, `dash`, `slash`, `spin`, `throw`, `cast`, `guard`, `aegis`, `bash`, `rest`, `reload`, `control`, `pilot`, `puppet`, `drone`):
   - Does every phase of the hero's Q and primary attack have a clear, dynamic pose?
   - Does any frame clip its cell boundary (`x=0`, `x=cellW-1`, `y=0`, `y=cellH-1`)?
   - Does any frame look flat, boxy, anatomically broken, or mismatched with the cast's painterly 42px anime-chibi craft?

## 3. Surgical Repair Rules (Preserve Cast Identity!)

- **NEVER overwrite good painterly heads/faces/hair with flat geometric Pillow shapes!** Always preserve the hero's authentic painterly head/torso pixels and surgically animate limbs, capes, weapons, and pixel-art props in their exact sampled palette.
- **Keep every repair reproducible** via a clean script in `assets/art-src/<hero>/build_<action>.py` (never run legacy pre-redesign `build.py` scripts that degrade painterly heroes!).
- **Wire & verify every new/upgraded sheet**:
  1. Register in `assets/sprites/manifest.json`.
  2. Run `python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py <hero>` → must be `0 errors, 0 warnings`.
  3. Wire frame selection in `dist/showcase.js` (and pass progress/state props from `dist/render.js`).
  4. Embed via `node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs`.
  5. Inspect in live game at **`0.1x` slow-motion**!
