---
name: tank-rush-character-appearance
description: >-
  Character visual design, 42px anime-chibi pixel art direction, silhouette and
  palette contrast against dark arena floors, cast parity, and cosmetic skin
  authoring for Tank Rush and similar 2D top-down pixel-art games. Use when
  designing a new hero's look, reworking character sprites, designing skins
  (such as Huyết Quỷ Thư), fixing visual readability on dark dungeon tiles, or
  auditing sprite quality, proportions, and palette discipline.
---

# Tank Rush — Character Appearance & Visual Design

Use this skill whenever designing, redesigning, or auditing how a Tank Rush
character or cosmetic skin looks. For exact measurements, color tables, and the
7-hero visual registry, read [references/art-bible-42px.md](references/art-bible-42px.md).

## Core Visual Standard

Tank Rush renders characters at **42 px tall** (`CAMERA_ZOOM = 1.5` in-game,
`imageSmoothingEnabled = false`, strict **binary alpha** `0` or `255`) in a
**2.5D top-down Anime-Chibi pixel style**:

- **Body cell**: `56×48`, foot anchor `[28, 46]`.
- **Action cell** (attacks/throws/casts/leaps): `64×60`, foot anchor `[32, 57]`.
- **Shared landmark rows** (keep identical across all 8 directions so turns never bob or morph):
  - Hair crown / headgear top: `y ≈ 4..6`
  - Head width: `17..20 px`, chin at `y ≈ 22..23`
  - Expressive anime eyes (S / SE / SW / E / W only; **zero face pixels on N**): `y ≈ 15..19`, `2×3` or `2×2` dark lash + saturated iris + 1 px bright specular
  - Torso & shoulders: `y ≈ 24..35` (`11..13 px` wide front/back, `9..10 px` side)
  - Legs & boots: `y ≈ 35..46` (lowest solid pixel pinned to `y = 46 ± 1`)
- **Lighting & outlines**: Top-left light vector `(-1, -1)`. Hue-shifted 4–6 step
  ramps (shadows lean cool/violet, lights lean warm/gold). Selective dark
  outline (`~42% material + 58% #100c14`) — never flat pure `#000000` blocks or
  pillow-shading.

## Mandatory Workflow

### 1. Concept & Cast Differentiation (Before Drawing Any Sheet)

1. Check the **7-Hero Cast Registry** in [references/art-bible-42px.md](references/art-bible-42px.md)
   so hair silhouette, headwear, weapon silhouette, outfit palette, `RIM_BY_CHAR`,
   and `MY_SHOT_RIM` do not collide with any existing hero.
2. Define **3 visual hooks readable in 0.3 seconds at 1.5× zoom**:
   - **Headgear / Hair Silhouette** (top-third anchor visible even from N/back view)
   - **One Signature Prop/Weapon** (clear shape contrast against body)
   - **60-30-10 Palette Ratio** (60% main outfit, 30% secondary cloth/hair, 10% high-value focal accent)
3. Present 2–3 concept proposals to the user and get sign-off before authoring full sheets.

### 2. Dark-Floor Readability Rule (Critical for Enemy Visibility)

In Tank Rush, only the local player gets a bright rim (`RIM_BY_CHAR`); enemies
and bots render **without** a rim over dark indigo-slate flagstones
(`#1c192c`–`#2d2945`, Explore `#212539`–`#272d44`).

- **Never rely on the player rim to make a character visible.**
- Every hero (and summon like Marionette / Drone) MUST have a **high-value
  focal anchor** (bright hair, glowing mask/collar, metallic trim, or light
  weapon/cape lining with perceived luminance `L >= 0.45`) covering at least
  **12–18% of non-outline opaque pixels** in BOTH front (`S`) AND back (`N`) views.
- Check dark outfits (navy, black, deep plum, dark brown) specifically on the
  dark floor without rim; add bright trim, scarf, hair highlight, or skin/collar
  framing so enemies never vanish into floor tiles.

### 3. Authoring Pipeline (Zero Script-to-PNG Drift)

Choose one pipeline and keep source and output synchronized:

- **Path A — Deterministic 4× Supersampled Python/Pillow (`assets/art-src/<id>/build.py`)**:
  Draw floating-point capsules, ellipses, and polygons at `SS = 4`, box-filter
  down with `>= 3/8` coverage for clean binary alpha, apply selective dark
  outline, then stamp crisp 1× post-downscale `details` (eyes, glint, thin wire).
  Best for clean anime-chibi parity and instant color/pose iteration.
- **Path B — Hybrid Reference Cleanup (`pixel-art-studio` / `codixel`)**:
  Only when starting from a user-supplied reference image. Quantize to a locked
  ramp palette, harden alpha (`0`/`255`), despeckle stray pixels, enforce the
  42 px landmark grid, and save the repeatable script alongside the sheets.
- **Anti-Drift Rule**: Never hand-patch exported PNGs in `assets/sprites/`
  without updating `assets/art-src/<id>/build.py` (or recording a dedicated
  override script). If a PNG was upgraded directly, mark or regenerate `build.py`
  so the next build cannot accidentally regress the hero's look.

### 4. Cosmetic Skin Workflow

Skins (e.g., *Huyết Quỷ Thư* for Rối Sư) obey strict parity rules:

- Same cell dimensions, `anchor`, `rowOrder` / `colOrder`, and frame timing as
  the base hero — zero changes to `WEAPONS`, `CHARACTERS`, `RADIUS`, or hitboxes.
- Swap outfit/hair/summon silhouette details and palette ramps while preserving
  base-hero **class readability** (enemies must still recognize which hero kit
  they are fighting within 0.5 seconds).
- Recolor VFX accents only via cosmetic palette lookup; keep telegraph colors
  (danger red, friendly/aim cyan, cancel red) consistent.

### 5. Automated Appearance Audit & Visual Verification

Run the bundled appearance auditor from the repository root after every pass:

```bash
python3 .agents/skills/tank-rush-character-appearance/scripts/audit_appearance.py <char-id> --lineup /tmp/<char-id>-lineup.png
```

Audit every hero across the cast with:

```bash
python3 .agents/skills/tank-rush-character-appearance/scripts/audit_appearance.py --lineup /tmp/cast-lineup.png
```

Then **open and visually inspect `/tmp/<char-id>-lineup.png`** (which places the
hero next to reference cast members on actual `#2a2640` dungeon flagstones at
both `1.5×` gameplay zoom and `3×` pixel zoom, with and without rim). Fix every
issue before embedding into `dist/sprites.js`:

- Zero binary-alpha errors, zero empty cells, zero unexpected clipping.
- Figure height within `38..45 px` on `move8dir`/`idle8dir`, feet on `anchor[1] ± 1 px`.
- Dark-floor contrast passes without rim in BOTH `S` and `N` views.
- Silhouette is unmistakable next to all 7 existing heroes.
