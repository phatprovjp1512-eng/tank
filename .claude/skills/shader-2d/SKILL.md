---
name: shader-2d
description: "Formulas for 2D procedural textures and screen effects in GLSL - noise and FBM, domain warping, Voronoi cracks, tiled patterns, cosine palettes, 2D distance shapes, bloom, vignette, grain, WebGL2 pitfalls. Use when painting water, sand, smoke or stone by code, or when writing a WebGL2 pass."
---

> Chép 10 trong 36 kỹ thuật của `shader-dev`, github.com/MiniMax-AI/skills (MIT, xem LICENSE trong thư mục này): chỉ lấy phần dùng được cho hình 2D, bỏ các phần dò tia, mô hình 3D và mô phỏng nặng. Trang mục lục này do Claude viết. Với Tank Rush, đọc `tank-rush-visual-depth/SKILL.md` trước.

# 2D shader techniques

Two ways to use these files in a Canvas 2D game:

1. **As formulas in JavaScript.** Port the function, fill a small canvas once, cache it, draw it as an image. This is the usual way here: noise, warping, Voronoi, patterns and palettes all work at load time.
2. **As a WebGL2 pass over the finished frame.** Only for effects that change every frame across the whole screen. See `pixel-game-shaders` for a complete chain.

| Wanted | Read |
| --- | --- |
| Uneven ground, smoke, clouds, wood grain | `techniques/procedural-noise.md` |
| Marble, flowing water, swirling mist | `techniques/domain-warping.md` |
| Cracked earth, cobbles, scales, crystal | `techniques/voronoi-cellular-noise.md` |
| Bricks, hexagons, woven or tiled floors | `techniques/procedural-2d-pattern.md` |
| Colour ramps from one formula | `techniques/color-palette.md` |
| Crisp shapes, outlines, soft edges, rings | `techniques/sdf-2d.md` |
| Spirals, rays, radial menus, portals | `techniques/polar-uv-manipulation.md` |
| Bloom, vignette, grading, glitch | `techniques/post-processing.md` |
| Film grain, lens effects, motion blur | `techniques/camera-effects.md` |
| A shader that compiles wrong or shows black | `techniques/webgl-pitfalls.md` |

## Rules

- Pixel art needs steps: quantise the result to three to five palette colours and sample at the art grid, or the texture will look like a photograph under the sprites.
- Seed every noise function. The same map must look the same on every player's screen.
- The files use ShaderToy names (`iTime`, `mainImage`, `iChannel0`). In WebGL2 wrap them in `void main()`, put `#version 300 es` first and declare `out vec4`.
- Never compute noise per pixel per frame in JavaScript.
