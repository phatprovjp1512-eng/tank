# Asset, Material & Shader Craft Reference

Part of `game-art-direction`. Load when producing 2D/3D hero assets, integrating imported meshes into a game world, tuning shaders/lighting, or running a sibling-surface parity audit.

---

## 1. Concept-First, Style-Locked Asset Generation

Never jump straight into unguided text-to-3D or feed multi-object sprite sheets into image-to-3D.

1. **Two-stage pipeline for hero 3D:** Generate a clean single-subject 2D concept reference first, visually inspect it (silhouette, era accuracy, hollow spaces like open arenas or wheel spokes), then convert to a textured 3D mesh.
2. **Shared style-lock anchor across an asset family:** Keep one consistent art-direction prompt clause across every sibling asset—specifying medium, lighting, framing, and exclusions:
   - *Neutral studio lighting* (soft even light—no baked directional shadows)
   - *Plain isolated background* (no base, no pedestal, no cast shadow, no stray props or extra figures)
   - *Functional geometry cues* (neutral stance for future rigging; tapered edges on earthworks so they blend into terrain; top-down visible interiors where players view from above)
3. **Target game-ready topology upfront:** Specify realistic polygon budgets per asset class rather than decimating raw millions-poly sculpts blindly.
4. **Vertical slice before batch spend:** Produce, import, shade, and inspect **one** representative asset at real in-game scale before spending budget across a whole family.
5. **Parallelize async generation:** While slow external 2D/3D jobs run, probe game data, read integration scenes, or commit the previous verified pillar.
6. **Hybrid budget strategy:** Reserve paid/external 3D generation for high-visibility organic or intricate focal assets; use clean, hand-authored stylized DCC miniatures for secondary architectural/geometric pieces only when budgets tighten—and still hold them to full close-up visual inspection.
7. **Provenance manifest:** Record prompt, model, seed/task ID, credit cost, polycount, and SHA-256 hash in a small manifest file for reproducibility.

---

## 2. Deterministic Headless DCC Cleanup & Normalization

Raw exported/generated 3D meshes routinely have broken pivots, arbitrary scale, stray cameras/lights, or dirty geometry. Pass every external 3D asset through an automated cleanup script before engine import:

- **Hierarchy:** Unparent multi-part sub-meshes preserving world transforms, then join cleanly (unless skeletal parts must remain separate).
- **Transforms:** Apply location, rotation, and scale cleanly.
- **Geometry hygiene:** Weld duplicate vertices (epsilon scaled to bounding extent), dissolve degenerate edges, remove loose vertices, recalculate consistent outward normals.
- **Assert material & UV survival:** Fail the script (non-zero exit) if UVs or material slots are lost during cleanup.
- **Canonical pivot & scale contract:**
  - Center X/Y on bounding box; snap ground-contact pivot to bottom-center (`min Z = 0` or engine's ground-up axis).
  - Normalize longest dimension (or height) to `1.0` so in-engine placement scale math is uniform and predictable across all assets.
- **Clean export:** Selection-only, canonical up-axis, no stray lights/cameras/unused animations; print an audit summary (`initial_polys`, `final_polys`, bounds, material count, file size).

---

## 3. Engine Import Hygiene & Isolated Studio Lineup

1. **Match existing repo import conventions:** Inspect existing shipped asset `.import` / meta files so new assets match texture embedding, compression, and mipmap settings (avoid dumping multi-megabyte loose uncompressed PNGs next to packed meshes).
2. **Isolated studio check before world placement:** Render newly imported assets side-by-side in a neutral studio lighting scene (orthographic/turntable camera) and assert bounding boxes, orientation, and bound albedo textures *before* wiring them into complex world scenes.
3. **Clean live rebuilds:** When dynamically rebuilding instanced art groups at runtime, detach old nodes immediately before deferred deletion and scope node names with stable entity IDs so rebuild races never break targeting.

---

## 4. Grounding, Terrain Conformance & World Integration

Imported assets look "pasted on" until grounded in the world's geometry and lighting:

- **Contact shadows & seating:** Add subtle ground-contact AO (`smoothstep` darkening near base), slight base seating/foundation skirts on slopes, and soft terrain-conforming contact-shadow decals under placed units/props so nothing floats.
- **Match terrain conformance to object physics:**

| Asset Class | Terrain Conformance Rule | Failure If Ignored |
|---|---|---|
| **Rigid point objects** (soldiers, cannons, wagons) | Sample terrain height & gentle clamped tilt at pivot only | Sheared bodies, bent barrels |
| **Architecture on slopes** (forts, buildings, monuments) | Conform foundation base (`y ≈ 0`) to slope; blend to level upper walls/roofs (`y > 0.3`) | Tilted roofs and warped stone parapets |
| **Earthworks & roads** (trenches, paths, decals) | Conform continuously per-vertex to terrain heightfield | Floating edges or buried trenches |

- **Selective color masking (never flat global tinting):** When recoloring factions or variants in shader, isolate only the intended cloth/heraldry channel **plus a spatial mask** (height/UV/mask texture) so dye never bleeds onto skin, faces, wood, or brass.
- **Shared world-space shader truth:** Override stock PBR on world miniatures when needed so imported assets consume the exact same heightfield, sun vector, ambient balance, zoom fade, and seasonal uniforms as procedural terrain and buildings.
- **Footprint & boundary containment:** Validate placed buildings, ports, roads, and farms with multi-point terrain/water/territory checks—never force a pier into an unbuildable cove or let sprawl clip into water or neighboring regions.
- **Break procedural repetition deliberately:** When placing multiple instances of any asset or strip (mills, trees, farms, houses), stagger scale, orientation (e.g., 90°/jittered angles), count, length, and curvature. Isolate RNG state around optional overlays so dynamic simulation updates don't scramble street layouts.
- **Hybridize costly detail with cheap context:** Keep static crowds/silhouettes GPU-instanced; reserve skinned/animated meshes for strictly distance-culled hero pockets; sync animation stride length to path arc-length speed so feet stay planted.
- **Lifecycle safety for persistent FX:** Cap persistent scars/debris, clear stale caches on save/load clock rewinds, and keep parent overlay nodes visible while lingering scars exist even after active events end.

---

## 5. 2D, Illustrated & Sprite Craft

Apply the same consistency and hygiene discipline to 2D worlds, portraits, icons, and illustrations:

- **Consistent pixel/texel density & line weight:** Never mix crisp high-res UI vectors, blurry upscaled sprites, and mismatched outline weights in the same viewport. Lock one resolution grid / brush scale per layer.
- **Compositional negative space for UI:** When generating or painting main menus, loading screens, or panel headers, compose intentional darker/quiet zones where titles, menus, or close buttons will sit.
- **Decouple text from baked artwork:** Never bake UI titles, labels, or buttons into illustrations so localization and scaling never break the art.
- **Readable at smallest target size:** Verify icons, crests, and thumbnails at their actual rendered pixel size (e.g., `16–32px` at `1280×720`), not zoomed in on an artboard; simplify silhouette over micro-detail.
- **Unified palette & lighting angle:** Match sprite shadows, portrait key-light direction, and ambient tint to the scene's world lighting so 2D assets feel grounded rather than pasted on.

---

## 6. Sibling Surface & System Parity Checklist

Whenever you upgrade one member of a family, inspect **every** sibling in the same row under realistic lighting (including grazing/specular sun angles) and close-up + far zoom:

| Family | Upgraded Member | Mandatory Siblings to Audit |
|---|---|---|
| **Water** | Ocean / open sea | Inland lakes, wide rivers, narrow streams, canals, harbors, coastal shallows (check normal perturbation, flow-aligned reflections, shoreline feathering—no flat plastic glare) |
| **Seasons & Weather** | Open terrain & forests | City roofs, imported 3D landmarks/buildings, farmland, roads, decals, horizon haze |
| **Borders & Overlays** | Primary terrain border shader | Secondary 3D/mesh border shaders, occupation hatching, selection highlights, sea-zone lines (must attenuate up close so world art breathes) |
| **Foliage & Biomes** | Temperate forest | Arid/desert trees, humid tropical canopy, alpine pines (evergreen vs deciduous in winter), rural farmland vs wild plains |
| **Entities & Units** | Front-line hero units | Rear patrols, garrisons, naval vessels, trade wagons/caravans, portraits/emblems |
| **UI Surfaces** | Primary HUD / one panel | Every secondary panel, modal, dropdown, tooltip, notification card, close button over bright art, loading & title screens |
| **2D Artwork & Icons** | Main menu / header illustrations | Keep text decoupled from baked artwork for localization; compose intentional dark/quiet negative space where titles or buttons sit; verify icon readability at smallest target size |
