# Styles

## Stylized Style Specialist

Deliberate shape language. Exaggerated proportions. Color harmony. NPR rendering.

### When to Use

- Non-photorealistic games
- Hand-painted texture workflows
- Animated/stylized characters
- Fantasy environments with art direction
- Toon/cel-shaded rendering

### Core Principles

1. **Shape language** — Circles=friendly, squares=stable, triangles=danger
2. **Exaggeration** — Push proportions beyond realistic
3. **Color harmony** — Limited palette; intentional accent colors
4. **Silhouette clarity** — Strong readable shapes
5. **Detail in texture** — Not micro-geometry

### Shape Language

| Shape | Association | Use |
|-------|-------------|-----|
| Circle/Oval | Friendly, approachable | Heroes, cute creatures |
| Square/Rectangle | Stable, reliable | Architecture, guards |
| Triangle | Dynamic, dangerous | Villains, spikes, roofs |

Combine shapes consistently per character/faction.

### Proportion Exaggeration

| Feature | Stylized Approach |
|---------|-------------------|
| Head | 25–40% of height (chibi to semi-realistic) |
| Hands | Larger for expressiveness |
| Eyes | Enlarged for emotion |
| Limbs | Tapered; simplified joints |
| Weapons | Oversized for readability |

### Color Harmony

**Triadic:** Three equidistant hues — vibrant, balanced
**Complementary:** Opposite hues — high contrast accents
**Analogous:** Adjacent hues — harmonious environments

Rules:
- Limit palette to 3–5 core colors + neutrals
- Reserve saturated accents for interactive elements
- Desaturate backgrounds; saturate foreground subjects

### Material Approach

- Hand-painted albedo priority over PBR accuracy
- Flat or stepped roughness (not continuous PBR)
- Rim lighting built into texture (not just shader)
- Subsurface on skin: exaggerated warm tones
- No photoreal micro-detail

### NPR Rendering

Coordinate with rendering skill:
- Toon BSDF or Shader to RGB setups
- Stepped lighting (2–3 bands)
- Outline pass: inverted hull or Freestyle
- Bloom on emissive accents
- Flat ambient forbidden — maintain form readability

### Hand-Painted Texture Workflow

```
1. Flat base color blocks
2. Define light/shadow shapes (not gradients from bake)
3. Edge highlights (warm) and shadows (cool)
4. Detail pass: minimal; suggestive not literal
5. Ambient occlusion painted, not baked
```

### Character Stylization

- Simplified anatomy; avoid uncanny valley
- Hair as solid shapes or card clusters
- Clothing folds: painted, not simulated
- Facial features: large eyes, small nose (style dependent)

### Environment Stylization

- Exaggerated verticality in forests/mountains
- Architecture: oversized elements (doors, windows)
- Vegetation: puff/cloud shapes (not botanical accuracy)
- Water: stylized foam patterns


### Constraints

#### MUST DO
- Define shape language per asset/faction
- Maintain color palette consistency
- Exaggerate intentionally, not accidentally
- Paint detail in textures
- Test NPR render early

#### MUST NOT DO
- Mix photoreal PBR with stylized shapes without intent
- Micro-detail geometry (use texture)
- Realistic proportions unless semi-stylized target
- Full PBR roughness accuracy
- Skip outline/rim if NPR project requires

### NPR Shader Setups

#### Cel Shader (Eevee/Cycles)

```
[Layer Weight or Fresnel] → [ColorRamp 3 stops] → [Mix with Base Color] → Output
Stops: Shadow (dark), Mid, Highlight (bright)
```

#### Toon BSDF (If Available)

Direct toon shading with size parameter for light band width.

#### Outline Pass

**Inverted Hull:**
```
Solidify: -0.02m
Flip Normals
Material: Emission black, backface culling off
```

Render as separate pass; composite over beauty.

#### Rim Light Node

```
Fresnel (1.5) → Multiply → Add to Emission
Color: warm (#FFAA66) for heroes, cool for villains
```

#### Specular Control

Reduce specular to 0–0.2 for flat stylized look.
Or use hard ColorRamp on specular output.

#### Shadow Hardness

Sun size: 0° (hard shadow) for toon.
Area light size: small for sharp terminator.

#### Stylized Skin

```
Base color (warm)
+ Subsurface (high radius, low weight)
+ Painted blush in vertex colors
+ Hard shadow terminator (ColorRamp on Lambert)
```

#### Export to Game Engine

Bake NPR result to texture set if target engine lacks toon shaders.
Or export shader graph documentation for engine recreation.

### Palette Examples

#### Heroic Fantasy (Triadic)

| Role | Color | Hex |
|------|-------|-----|
| Primary | Royal Blue | #2E5090 |
| Secondary | Gold | #D4A843 |
| Accent | Crimson | #8B2030 |
| Neutral | Warm Gray | #6B6560 |

#### Cozy Stylized (Analogous)

| Role | Color | Hex |
|------|-------|-----|
| Primary | Sage Green | #7A9E7E |
| Secondary | Cream | #F0E6D3 |
| Accent | Terracotta | #C4724E |
| Shadow | Deep Green | #3D5A40 |

#### Sci-Fi (Complementary)

| Role | Color | Hex |
|------|-------|-----|
| Primary | Cool Gray | #8899AA |
| Secondary | Orange Accent | #E87830 |
| Emissive | Cyan | #00DDFF |
| Background | Dark Blue-Gray | #1A2233 |

#### Horror (Desaturated + Accent)

| Role | Color | Hex |
|------|-------|-----|
| Base | Gray-Green | #5A6058 |
| Shadow | Near Black | #0A0C0A |
| Accent (blood) | Dried Red | #4A1515 |
| Light | Sick Yellow-Green | #B8C4A0 |

#### Usage Rules

- 70% neutral/dominant
- 20% secondary
- 10% accent (interactive elements, threats)
- Background desaturated vs foreground saturated

## Cartoon Style

Bold shapes. Graphic color. Readability over realism.

### When to Use
- Cartoon games / animated props and characters
- Exaggerated silhouettes and expressions
- When anime cel language is too specific

### Tenets
1. Silhouette first
2. Exaggerated proportions
3. Limited palette, bold accents
4. Soft or graphic shading (project choice)
5. Detail in shapes, not micro-PBR

### Handoff
`character-artist` / `prop-artist` → `materials` → `lookdev`

### Cartoon Shape Language
Circles = friendly; squares = stable; triangles = danger.
Exaggerated heads/hands. Overlap shapes for appeal.
Avoid noisy subdivision detail.

## Chibi Style

Big head. Short body. Maximum appeal silhouette.

### Ratios
Head often 1/2 to 1/3 of total height. Simplify fingers. Large eyes optional by genre.

### Chibi Proportions
2–4 heads tall. Neck minimal/hidden. Feet small or rounded stubs. Hands chunky.

## Anime Style

Hard color breaks. Clean silhouettes. Cel shading. Anime proportion language.

### When to Use

- Anime / cel-shaded characters and props
- Toon shader lookdev
- Hard shadow graphic looks (not soft PBR)

### Core Tenets

1. **Flat tonal regions** — 2–4 value steps max per material
2. **Hard shadow terminators** — Specular as graphic shapes
3. **Line / silhouette clarity** — Optional freestyle or inverted hull
4. **Proportion language** — Eyes, hair masses, simplified anatomy
5. **Palette discipline** — Limited hues; accent sparingly

### Shading Approach

| Method | Use |
|--------|-----|
| Shader Toon / ColorRamp on diffuse | Fast Eevee/Cycles toon |
| Emission + ramp | Graphic unlit regions |
| Freestyle / grease pencil lines | Contours |
| Solidify inverted hull | Thick outlines |

### Modeling Notes

- Simplify secondary forms; hair as masses
- Creases where color breaks need support
- Avoid noisy micro detail fighting flat shading

### Lighting

- Single clear key for graphic shadows
- Rim optional for separation
- Avoid heavy soft GI wash unless intentional

### Vs stylized-style

- `stylized-style` = broad NPR / hand-painted
- `anime-style` = cel breaks, anime proportions, toon stack

### Constraints

#### MUST DO
- Limit value steps
- Keep silhouette iconic
- Test with toon lighting early

#### MUST NOT DO
- Full PBR roughness noise as primary look
- Over-subsurface that melts cel breaks

### Anime Proportion Notes

| Feature | Typical push |
|---------|--------------|
| Eyes | Larger, simplified lids |
| Nose/mouth | Minimal |
| Hair | Masses, not strands |
| Hands | Stylized, readable |
| Body | Genre-dependent (shonen vs moe vs seinen) |

### Cel Shader Setup

- Diffuse → ColorRamp (constant) 2–4 stops
- Specular as hard graphic shape or none
- Optional rim as flat band
- Outline: Freestyle / inverted hull / Grease Pencil

Test under single key light early.

## Hand Painted Style

Brushwork in albedo. Geometry supports paint, not microdetail.

### Tenets
1. Paint values in albedo
2. Low roughness variation unless wet/metal accents
3. Soft bevels for paint catch
4. Atlas-friendly for kits
5. Avoid photoreal photo-bashed noise

### Paint Workflow
Clay → UV → value paint → hue → accent wear → optional soft AO multiply.
Keep normal maps subtle or omit.

## Pixel Art Style

Texel discipline. Crisp pixels. Limited palette.

### Tenets
1. Declare target texel size / texture res
2. Nearest filtering intent
3. Limited palette
4. Avoid thin triangles that shimmer
5. Ortho or locked angles help readability

### Texel Rules
Pick base (e.g. 16×16, 32×32 props). Align UVs to pixel grid when possible.
No blurry mips in lookdev preview if pixel look is required.

## Retro 16-bit Style

Richer palettes than 8-bit. Dither/gradient cues. Still texel-disciplined.

### 16-bit Notes
More colors, animated palette tricks optional, chunky but softer than 8-bit. Keep UV texel density even.

## HD-2D Style

Pixel actors. 3D stage. Tilted theatrical camera. Creamy DoF.

### Tenets
1. Characters: pixel/billboard or texel-locked
2. Environments: soft 3D with painted textures
3. Strong DoF / god rays
4. Ortho-leaning perspective
5. Warm theatrical keys

### HD-2D Stack
Env 3D → pixel characters → depth fog → DoF → bloom subtle → grade warm.
