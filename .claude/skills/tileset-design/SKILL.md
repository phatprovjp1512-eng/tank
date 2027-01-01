---
name: tileset-design
description: Design floor and wall tiles that join without seams and do not repeat visibly - grid and pixel size, edge, corner and 47-tile blob layouts with the bit tables, transitions between two grounds, 3-5 variants with weights, seamless textures, walls with a top and a front in a three-quarter view, tall objects one can walk behind, and a checklist to judge a set. Use when drawing or reviewing floors, walls, paths, water edges, or when a floor looks like a repeating pattern.
license: MIT
---

> Chép từ github.com/claude-dev-suite/claude-dev-suite (`skills/gamedev/2d-art/tile-design`, `seamless-textures`) và github.com/suprmans/agent-skills-public (`pixel-tileset`) (MIT, xem LICENSE trong thư mục này), đã bỏ phần của Unity, Godot và phần mềm vẽ. Với Tank Rush, đọc `tank-rush-props/SKILL.md` trước: nó nói game vẽ đồ, sàn, tường bằng mã thế nào và phần nào ở đây áp dụng được.

# 2D Tile Design

Tile design = how the **art** for a tilemap is structured so the engine
can blend tiles seamlessly. The math doesn't care about the engine — same
rules apply in Unity Tilemap, Godot TileMap, Tiled, LDtk, custom raylib /
SDL renderers.

## Grid types

| Grid | Use case | Tile orientation |
|------|----------|-----------------|
| **Square (ortho)** | Most platformers, top-down RPGs | Axes aligned, simplest |
| **Hex flat-top** | Strategy / 4X (Civilization-style) | Hex columns offset Y |
| **Hex pointy-top** | Tactical RPG, board-game-look | Hex rows offset X |
| **Staggered isometric** | RPG, city-builder (Diablo, Stardew base) | Diamond grid stored as offset 2D array |
| **True isometric** | "2.5D" rendering with depth sorting | Z-axis depth, manual y-sort |

**Choosing**: hex = no diagonal-vs-orthogonal asymmetry, expensive in
art. Iso = depth feel, ~3x art cost (multiple facing). Square = cheapest
but has diagonal-step ambiguity.

## Tile sizing conventions

```
8 px    GameBoy / classic 8-bit, very low-res
16 px   SNES / Genesis era, modern lo-fi (Stardew Valley, Celeste)
24 px   Aseprite default for Halloween
32 px   Modern indie sweet spot (Hyper Light Drifter, RPG Maker)
48 px   Larger pixel art (Owlboy, Cuphead)
64 px   HD pixel art / hybrid
128 px+ Painterly 2D (Ori, Hollow Knight)
```

**Pixel-per-unit consistency**: keep ALL tilesets at the same PPU per
project. Mixing 16px and 32px in one scene without explicit scale
breaks the pixel-perfect look. In Unity: `Sprite Import Settings → Pixels
Per Unit = tile_size`.

## Autotiling: the math

Autotiling = at runtime (or design-time), pick the right tile based on
neighbors. Three common schemes:

### Wang 4-bit (16-tile)

Looks at the **4 cardinal neighbors** (N, E, S, W). Each is "same
terrain" or "different".

```
bit 0 = N (same?)
bit 1 = E
bit 2 = S
bit 3 = W

mask = (N<<0) | (E<<1) | (S<<2) | (W<<3)
tile_index = mask  // 0..15
```

16 tiles needed. Cheap. Limitation: **doesn't handle diagonal corners**
— a tile with N+E neighbor doesn't know if NE diagonal is also same,
so concave corners look wrong.

### Wang 8-bit (47-tile a.k.a. RPGMaker)

Considers diagonals only IF both adjacent cardinals are same. Avoids
the 256 explosion. Reduces to **47 unique tiles** (the rest are
mathematical impossibilities).

This is the RPG Maker autotile format. Most efficient hand-painted
scheme.

### Blob (256-tile / "Mark Cantilever pattern")

Considers all 8 neighbors. 2^8 = 256 combinations, but only ~47-48
unique after symmetry collapse. Tilesetter and Cantilever's blob
template provide automatic generation from 5-7 base tiles.

See [references/blob-256-template.md](references/blob-256-template.md)
for the canonical layout.

## Terrain transitions

When two terrains meet (grass + dirt, dirt + stone), you need
**transition tiles**:

- **Edge tiles** (cardinal): grass→dirt N/E/S/W edges (4 base, +mirrors)
- **Outer corner**: convex corner (dirt poking into grass)
- **Inner corner**: concave (grass wrapping around dirt)
- **T-junctions** and **X-intersections** (rare, often skipped)

For hand-painted: **paint base + edge tiles** (~12-15 sprites), then
the autotile rule lookup picks them. For truly modular: use blob with
~5 base tiles and let the algorithm fill 47 variants.

## Modular vs composite tilesets

**Modular (mosaic)**: every cell is one tile. Engine handles blending.
- Pro: cheap, autotileable.
- Con: visible repetition without variant tiles.

**Composite (decoration layer)**: base modular layer + larger
"decoration" sprites painted on top (single tree spans 3 tiles, broken
wall spans 2). Almost mandatory for non-grid games.
- Pro: organic, varied.
- Con: harder collision, harder Z-sort.

Most modern 2D games combine both: modular base layer + decoration
sprites + foreground accents.

## Variant tiles (repetition reduction)

For each terrain type, paint **3-5 variants** of the "fully-surrounded"
tile (interior tile). Engine picks randomly with weighted probability:
common variant 70%, alt 20%, rare 10%. Breaks visible repetition.

LDtk supports this natively; Unity Tilemap needs custom Rule Tile.

## 9-slice tiles

For walls, UI panels, repeating bars: paint a 3×3 grid where corners
stay fixed, edges tile, center repeats. Engines render any size from
the same 9 cells.

Sprite Editor. Tiled: drawn manually. Use for stretchy walls, dialog
boxes, status bars.

## Common bugs

- **Mismatched PPU**: 16px tiles imported at PPU=32 → sprites half size.
- **Sub-pixel tile positioning**: tiles drawn at fractional pixel
  coordinates → bleeding/gaps. Solution: snap camera to integer pixel.
- **Texture bleeding** at tile edges in atlases: solve with 1-2 px
  padding around each tile in the atlas (TexturePacker `--extrude`).
- **Wang scheme that ignores diagonals** painted with concave corners
  → visible "missing piece" at inner corners.
- **Inconsistent variant frequency**: heavy variant overuse looks
  noisy; rare variant invisible. Tune weights.

## References

- `references/pixel-tileset-style.md`: rules for a top-down three-quarter tile set (walls, doors, tall objects, palette, outline, light) and the checklist to judge it
- `references/seamless-textures.md`: how a texture is made to repeat, and how the repeat is hidden
- `references/wang-bitmask-table.md`, `references/blob-256-template.md`: which piece goes where
