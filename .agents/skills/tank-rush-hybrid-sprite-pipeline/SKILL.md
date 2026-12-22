---
name: tank-rush-hybrid-sprite-pipeline
description: Reference-anchored image-to-pixel-art sprite pipeline for Tank Rush 42px painterly anime-chibi heroes. Pairs generate_image (anchored to Tank Rush's actual cast sprites) with deterministic Python pixel-art cleanup (chroma keying, dehalo, exact 42px anchor normalization, 54-60 color quantization, selective outline tightening) and parametric 8-direction 6-frame run & action sheet assembly. Use whenever creating or visually redesigning any Tank Rush hero or skin.
---

# Tank Rush — Hybrid Painterly 42px Sprite Pipeline

Tank Rush's best heroes (`hiep-si`, `ky-su-drone`, `song-kiem`, `lao-thu`, `roi-su`) share a lush, hand-crafted **16/32-bit JRPG anime-chibi pixel-art look** (54–63 quantized colors, organic spiky hair clumps, warm peach skin, subtle shaded anime eyes, layered fantasy clothing, selective hue-tinted dark outlines). Drawing full heroes purely from geometric Pillow ellipses/polygons cannot match that painterly charm.

Use this **Reference-Anchored Hybrid Pipeline** instead:

```
1. Cast Style Anchor PNG (existing heroes @4x)
       │
       ▼
2. generate_image (ImagePaths=[cast_anchor], 5-view turnaround S/SE/E/NE/N on solid magenta #FF00FF or pure white #FFFFFF)
       │
       ▼  (LOOK with view_file — iterate prompt until genuinely gorgeous!)
3. scripts/hybrid_pixel_clean.py
       │  • Flood-fill bg removal + aggressive edge dehalo (zero halo fringe!)
       │  • Connected-component view splitting (S, SE, E, NE, N)
       │  • Exact 42px height normalization (Top=4..5, Feet=46, Anchor=[28,46])
       │  • Adaptive median-cut quantization (54–60 cohesive colors)
       │  • Strict binary alpha (0/255) + despeckle + light selout cleanup
       │  • Mirror E->W, SE->SW, NE->NW for 100% symmetrical 8-dir idle
       ▼
4. Painterly Sheet Builder (assets/art-src/<id>/build_from_base.py)
       │  • Preserves 100% of the painterly head, hair, face, torso, and shading!
       │  • Articulates legs (6-frame GOLD run cycle), arm swings, held weapon states,
       │    hair/ribbon sway, and action sheets (throw/slash/cast) with ZERO waist seams!
       ▼
5. Full Audit & Live Arena Check
       • audit_appearance.py --lineup (inspect 3x + 1.5x side-by-side with all 7 cast members!)
       • audit_movement.py <id> --strip (must pass GOLD with 0 seams!)
       • check_sheets.py <id> (0 errors, 0 warnings)
       • embed_sprites.mjs -> live browser test in Test Nhân Vật
```

## Step 1: Build the Cast Style Anchor
Before calling `generate_image`, render a clean 4× nearest-neighbor strip of 3–4 existing heroes (e.g. `ky-su-drone`, `song-kiem`, `hiep-si`, `lao-thu`) showing `S`, `SE`, `E`, `NE`, `N` views on a neutral flat background. Pass this PNG in `ImagePaths`!

## Step 2: Prompt `generate_image` Correctly
Always include these exact guardrails in the `Prompt`:
- **Exact art style lock**: `"Match the exact 16-bit JRPG anime-chibi pixel-art style, 42-pixel tall chibi proportions (big fluffy anime head, compact body, tiny crisp boots), soft painterly shading, and selective colored dark outlines of the characters in the reference image."`
- **Layout**: `"A clean horizontal turnaround sprite sheet showing 5 evenly spaced views of the SAME character in one row, left to right: 1) Front view (facing camera), 2) 3/4 Front-Right view, 3) Right side profile view, 4) 3/4 Back-Right view, 5) Back view (facing away, no face). All 5 views strictly aligned to the same horizontal ground line and identical height."`
- **Clean keying background**: `"Placed on a completely flat, solid pure white (#FFFFFF) background with ZERO ground shadows, ZERO grid lines, ZERO text, ZERO labels, ZERO UI frames, and generous blank space between each of the 5 figures."` (Pure white `#FFFFFF` avoids magenta color-bleed onto white/gold highlights and cleans cleanly with flood-fill + dehalo; if the hero has white hair/outfit, use solid bright chroma green `#00FF00` or `#FF00FF` and pass `--bg chroma` to `hybrid_pixel_clean.py`!).
- **Inspect with `view_file` immediately!** If the 5 views drift in height, costume, or face quality, regenerate once with tighter alignment instructions before moving to Step 3.

## Step 3: Clean & Normalize with `scripts/hybrid_pixel_clean.py`
Run the bundled script on the approved turnaround image:
```bash
python3 .agents/skills/tank-rush-hybrid-sprite-pipeline/scripts/hybrid_pixel_clean.py \
  <turnaround.png> --out <work_dir> --views S,SE,E,NE,N --height 42 --colors 58 --bg auto
```
What it guarantees deterministically:
1. **Border flood-fill background extraction** (auto-detects corner bg color — white, magenta, or green — and removes only connected exterior + interior enclosed bg holes matching bg within tolerance, never eating bright eyes/highlights!).
2. **Anti-halo edge decontamination**: strips semi-blended edge pixels contaminated by the background color, replacing edge RGB with nearest interior neighbor color before tightening to strict binary alpha (`0` or `255`).
3. **Exact 5-view split & ground-line normalization**: splits the 5 views left-to-right, scales each cleanly to exact target height `42px` (`Top=4..5, Feet=46` in `56×48` cell, centered horizontally on `x=28` with feet flush at `y=46`).
4. **Shared cast-level palette quantization**: quantizes all 5 views TOGETHER into a single locked 54–60 color palette so every direction uses the exact same harmonious shades!
5. **Despeckle & preview**: removes orphan 1px noise islands and outputs `views_5dir_clean.png` (1× master), `views_5dir_preview@4x.png` (on `#2a2640` dungeon floor), and individual `S.png`, `SE.png`, `E.png`, `NE.png`, `N.png` cells.

## Step 4: Animate Without Losing Painterly Quality
Once `S.png`, `SE.png`, `E.png`, `NE.png`, `N.png` look **indistinguishable in quality** from `ky-su-drone` / `hiep-si` / `song-kiem`, build the full sprite sheets from those painterly base views:
- **Never redraw the head/torso from scratch in Pillow!** Copy the painterly upper body (`y=0..35`) intact across every frame with rhythmic run bob (`[0, +1, -1, 0, +1, -1]`) and subtle `+1px` forward lean on E/SE/NE!
- **Eliminate waist seams by construction**: overlap the upper-body tunic/skirt hem (`y=32..36`) cleanly OVER animated articulated legs (`y=33..46`) sampled from the hero's own quantized legging & boot palette!
- **Animate hair/ponytail/ribbons**: apply subtle 1–2px trailing pixel shear/wave to the ponytail/ribbon tail region behind the head/back so the whole silhouette feels alive!
- **Weapon & action sheets**: use the hero's own quantized metallic/accent palette for dynamic held/thrown/cast weapon overlays (`heldBlocks`, `throw-8dir`, `cast-8dir`, projectile sheet), keeping arms articulated from the hero's actual shoulder/sleeve colors.

## Step 5: Mandatory Visual + Automated Gates
1. `audit_appearance.py --lineup <scratch>/lineup.png` → **OPEN and visually inspect** at 3× and 1.5×! Must look native beside `ky-su-drone`, `song-kiem`, `hiep-si`, `lao-thu`.
2. `audit_movement.py <id> --strip <scratch>/strip.png` → Must pass **`GOLD`** with **`0` waist-seam tears**, `0 errors, 0 warnings`.
3. `check_sheets.py <id>` → **`0 errors, 0 warnings`**.
4. `embed_sprites.mjs` + live browser screenshot in **Test Nhân Vật**.
