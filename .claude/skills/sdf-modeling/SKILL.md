---
name: sdf-modeling
description: Model solid forms with signed distance functions and light them - primitives, smooth blends, cuts, repeated details, ray marching, normals, key/fill/rim light, creases and cast shadows. Formulas in GLSL. Use when a character or object is built as a real 3D form in code and then turned into a sprite.
---

> Chép cho repo này; nguồn, giấy phép và phần đã sửa ghi ở `.claude/skills/THIRD_PARTY.md`. Với Tank Rush, đọc `tank-rush-sculpt` trước.

# SDF modeling

A shape is a function that returns the distance to its surface. Join, cut, bend and round shapes with arithmetic; march rays to see them; take the gradient for normals.

| File in `techniques/` | For |
| --- | --- |
| `sdf-3d.md` | primitives, smooth union, bending and twisting |
| `csg-boolean-operations.md` | cutting, joining, rounding edges |
| `sdf-tricks.md` | small tricks: hollow, layers, detail only near the surface |
| `domain-repetition.md` | many copies (scales, studs, spikes) for the price of one |
| `ray-marching.md` | finding the surface |
| `normal-estimation.md` | which way the surface faces |
| `lighting-model.md` | key, fill, rim, specular |
| `ambient-occlusion.md` | darkness in creases |
| `shadow-techniques.md` | cast shadows, hard and soft |

The 2D techniques from the same source are in `shader-2d`.
