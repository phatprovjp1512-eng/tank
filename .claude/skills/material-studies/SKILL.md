---
name: material-studies
license: MIT
description: Why wood, cloth, metal and paper look like themselves and not like plastic - which way the grain runs, how rings, pores, threads, folds, hems, stitches, scratches, patina and worn edges are laid out, how each one answers light, and the named failure behind every fake-looking surface. Use when a drawn or rendered surface looks like plastic, printed or brand new.
---

> Collected from github.com/MengTo/Skills (agent-skills/3d: 3d-wood-material, 3d-cloth-material, 3d-metal-material, 3d-paper-material; MIT). They are written for Three.js. This game is Canvas 2D pixel art: take the **structure** (what the material is made of, where its light and dark sit, the failures) and leave the shader code. In this repository read `tank-rush-material` first.

# Material studies

What tells materials apart is not hue. It is how light and dark are spread over them:

| Material | Light and dark | The mark that sells it | The mark that kills it |
| --- | --- | --- | --- |
| Cloth | Wide soft planes, low contrast, no glint | Folds that start where the cloth is held; a hem with thickness | A round highlight in the middle of a sleeve |
| Leather | Medium contrast, a dull edge light | Creases at the bend, pale worn edges, stitches | The same shading as the cloth beside it |
| Wood | Follows the grain along the member's long side | Grain that bends round a knot; end grain darker and matt | Stripes of one width, the same on every board |
| Metal | Light next to dark with a hard border, dark overall | One narrow bright band and a dark one touching it | A soft grey gradient |
| Stone, plaster | Rough: value changes in patches, never smooth | Chips on edges, damp at the foot, joints of uneven width | Flat fill with a grid on it |
| Skin | Few steps, warm in the light, rosy where blood is near | Shadow under the hair and the jaw | A white dot on the forehead |

Read next: `references/wood.md`, `references/cloth.md`, `references/metal.md`, `references/paper.md`. In each, the lists of failures are the most useful part.
