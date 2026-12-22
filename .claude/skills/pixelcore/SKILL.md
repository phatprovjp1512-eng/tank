---
name: pixelcore
description: "Method for pixel-art scenes that look lit, layered and alive: a frame as planes, shapes, forms, materials, light and motion; the laws (one light, ramps, clusters not speckle, 70 % calm, nothing stamped twice); turning words or a picture into a plan; levers and checks for a flat, muddy or repetitive picture. Use when drawing or judging backgrounds, ground, walls, water, foliage, buildings or whole scenes in pixel art. Not for vector, 3D or photoreal art."
license: MIT
---

> Rút gọn từ github.com/xikhar/pixelcore (MIT, xem LICENSE). Chỉ giữ phương pháp: đã bỏ engine WebGL2, thư viện mẫu, script và quy trình tính giờ, vì Tank Rush vẽ bằng Canvas 2D. Hai tệp trong `references/` chép nguyên, nên còn nhắc tên hàm và script không có ở đây: đọc lấy luật, bỏ qua lệnh. Với Tank Rush, đọc `tank-rush-graphics/SKILL.md` trước.

# pixelcore (method)

## What a frame is

A frame is a **stack of planes**. Each plane holds **surfaces**. A surface is three independent choices: a **shape**
(which px), a **form** (which way each px faces, and its place on the surface) and a **material** (what it is made of,
how it answers light). **Light operators** run over the stack and read only bytes, never what a thing is. **Motion
operators** move shapes over time. The lit frame is **snapped to a palette**. Every subject, at every size, from any input, is a composition
of these six families. Think in them: "a pitched plane in overlapping courses,
glossy, casting, behind a warped drape that reads the scene's wind" can be built; a noun must be looked up, and the
lookup fails for what nobody listed.

## The six families

| family | what it is | ask of any thing |
|---|---|---|
| PLANE | a layer: depth band, parallax, value range, haze share, detail level | how far; does it scroll; how dark may its darks go |
| SHAPE | a mask from any source, its edge broken on purpose | what is its silhouette; where is it quiet |
| FORM | per px: surface coordinates `u, v`, a normal, a depth offset | where would light and shade sit; which way does it turn |
| MATERIAL | a ramp, a pattern laid in `u, v`, wear, emission, cast, light props | what unit repeats; matte, glossy, lit through, mirroring, unlit |
| LIGHT OPERATOR | one cause in the lit frame, with its own switch | which operators touch it; which does it cause |
| MOTION OPERATOR | a way a painted shape changes with time | what moves it; with what phase; does its light follow |

## The laws

1. **One art pixel = one internal pixel**, shown at whole-number scales. Resampling makes unequal px: a blurry upscale.
2. **Light has one direction.** Whoever paints a surface, its lit and shade sides agree with every other surface in the frame.
3. **Every surface has a shape, a form and a material.** A flat fill is a cut-out, however good its colour. A mass over 2.5 % of the frame shows a lit and a shade side; a lone face gets relief, ridges or a second surface.
4. **Depth is planes.** Distinct depth bands, a value range and a haze share per plane; about 70 % calm, 30 % detail, and calm is never empty.
5. **Ramps, not gradients**: every material is a short list of whole steps, dark to light, and holds the colours light makes of it.
6. **Clusters, not speckle.** Marks are 2 px or more; specks (stars, sparks, glints) stay under 0.15 % of the frame, stipple under 0.25 %; no outlines on world art unless the style has them; texture follows structure. Noise blobs read as mould.
7. **Emissive accents are few, small and real lights**, each with something to land on.
8. **Motion in whole px, in held steps, from shared causes.** Sub-px motion shimmers; per-frame noise boils; uneven holds stutter; private sines read as machinery.
9. **Any size, deterministic.** Line weights and the smallest marks stay whole px. Every person, animal and named prop reads by silhouette at 1×. Seeded rng, never `Math.random`.

## From any input to a plan

One pass for any input. Write one row per visible thing: `PLANE | SHAPE | FORM | MATERIAL | LIGHT | MOTION`.

1. Squint for value: 3–5 bands become planes. 2. Trace each big silhouette as a box or outline in fractions of the
frame; note what overlaps what. 3. Name each form from where its light and shade sit. 4. Name each material by its
repeating unit and its response to light. 5. Find the key (direction, in front or behind), every local source, the
air, what reflects. 6. Say what moves, by which operator. 7. Choose the frame: the smallest thing that must read sets
a pixel floor, the floor and its share of the frame set the size. 8. Write the plan.

| input | the authority for | you supply |
|---|---|---|
| words only | what is in the frame (nouns → shapes, adjectives → materials and light, verbs → motion) | everything else, decided from the subject and written down |
| photo or painting | layout, key, colour mood, forms | pixel handling; perspective re-staged as planes; gradients as ramp steps |
| pixel-art reference | pixel size, ramp count, cluster size, edges | its painted light un-baked into albedo plus operators; your own subject |
| sketch or layout | placement and proportion (a line is a boundary, never an outline) | form, material, light, motion |
| the user's own game | everything visible: grid, palette, camera, conventions | only what is new; match it before any default here |
| clip or GIF | motion: phase order, relative amplitude, what follows what | absolute speed, design |

**No reference image or image generator is required.** With words alone the spec and the plan are the target.

## Quality levers

What separates a lit, material frame from a flat one (`references/style.md`).

1. **Judge material, not only tone**: at 4×, without the brief, say what each large surface is made of.
2. **Nothing is stamped twice**: never rows of one shape. What recurs is a recipe with a new variation per instance, silhouette first.
3. **A pitched plane is drawn tilted**: face-on, sloping courses read as upright boards.
4. **A reflective surface shows what is above it**; otherwise a liquid is a painted band.
5. **Things touch**: darken where one surface meets another. **Light has causes**: emitters spill, a big mass casts.
6. **Figures are a body plan chosen by the body's properties, at size, acting.**

## Which reference to read

| question | read |
|---|---|
| the look's rules with reasons; common misses and their fixes | `references/style.md` |
| shapes, forms, materials, patterns, wear | `references/surfaces.md` |

## Check the frame

Look first, at the size it ships and at 4×; numbers last.

- **Planes**: value order holds when squinting.
- **Shapes**: no ruled or repeated silhouette.
- **Forms**: every large mass shows a lit side and a shade side.
- **Materials**: each region at 4× reads as its material.
- **Light**: no rings or bands; every emitter lights something.
- **Motion**: every plane has a mover; whole px; no boil.
- **Frame**: whole-number output scale; the same seed and time give the same picture.

**Checks are a floor.** A frame can pass every one and be wrong. Decide, block out, light, move, then look; never polish a frame whose big shapes or light are wrong. After each look write down the three biggest differences, biggest first, as "problem -> change".
