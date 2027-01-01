# Pixel tileset style



## Rules

### Defaults when the person has none

| Decision | Default for a 16-bit look | Notes |
|---|---|---|
| Tile size | 16 x 16 px | 32 x 32 for more detail. One tile size per game |
| Base resolution | 320 x 180 or 480 x 270 | Whole-number scale to 1920 x 1080 (x6, x4). Use 640 x 360 (x3) with 32 px tiles |
| Perspective | Top-down 3/4: tops and front faces show | One perspective for every tile and sprite |
| Character size | 1 tile wide, 1.5 to 2 tiles tall (16 x 24 to 16 x 32 on 16 px tiles) | Same scale for every character |
| Palette | 16 to 32 colours for the game; up to 15 colours plus transparent per tile or sprite | The 16-bit consoles gave each tile or sprite one 16-colour sub-palette |
| Shades per material | 3 to 5, hue-shifted | |
| Outline | 1 px dark outline on characters and objects; none on ground tiles | |
| Light | From the top left | One direction everywhere |
| Walk cycle | 4 directions, 3 or 4 frames each, about 8 frames per second | |

### Grid and pixels

- One pixel size in the whole game. Never scale or rotate pixel art by a fraction, and never mix art drawn at different scales.
- Every tile sits exactly on the grid. The sheet's width and height are whole multiples of the tile size. Declare margin or spacing only when the sheet really has them.
- Draw at 1x. Enlarge only by whole factors, with nearest-neighbour sampling.
- Keep each tileset image at or under 4096 x 4096 px; many GPUs cannot load a larger texture.
- Prefer cutting large objects into grid tiles: the base row on a ground or object layer, the upper rows on the layer drawn over characters. A tile taller than the grid is placed from its cell's bottom-left corner in Tiled.

### Palette and value

- Fix the palette in a file in the project (`.gpl`, `.hex`, or a swatch PNG with one pixel per colour) and map every new tile to it. An open palette list such as Lospec's is a good start.
- Build a ramp of 3 to 5 shades per material. Shift the hue along the ramp: shadows toward blue or purple, highlights toward yellow. Avoid pure black shadows and pure white highlights unless the style uses them.
- Ground tiles get lower contrast and saturation. Characters, items and anything the player can use get higher contrast, so they read on every ground.
- Check value in greyscale: ground, walls, objects and characters must separate without colour.

### Outlines and shading

- One outline rule for the whole set. The usual choice: a 1 px outline on characters and objects in a darker tone of the fill (darker on the shadow side, lighter on the lit side). Ground and floor tiles have no outline, so a field of them shows no grid lines.
- Avoid pillow shading (dark at every edge, light in the middle), banding (shades in parallel stair-steps), uneven line steps (keep step lengths regular: 1-1, 2-1, 3-1), and single stray pixels.
- Dither only on large gradients such as sky. On small repeating tiles it reads as noise.
- Do not anti-alias a sprite's outer edge against transparency: the soft pixels show as a halo on other backgrounds.

### Light and shadow

- One light direction for every tile, prop and character, by default from the top left.
- Cast shadows fall the opposite way, in one darker tone of the ground, the same for every object. A character's shadow is a small flat ellipse under the feet.

### Terrain and autotile layouts

| Layout | Tiles | Picks the tile by | Use for | Tiled | Godot |
|---|---|---|---|---|---|
| Edge | 16 | which of the 4 sides join the same terrain | one-tile walls, fences, pipes, roads | Edge set | Match Sides |
| Corner | 16 for two terrains | which terrain each of the 4 corners is | ground changes: grass to dirt, sand to water | Corner set | Match Corners |
| Blob | 47 | sides and corners (8 neighbours) | terrain with thin parts and inner corners: cliffs, water, thick walls | Mixed set | Match Corners and Sides |

- A fill tile must repeat with itself in every direction with no visible line at the tile edge. Draw 2 to 4 variants of each fill and scatter them; add rare details (a flower, a crack) at low frequency.
- At each terrain change, decide which terrain lies on top (grass over dirt) and draw the edge detail on that terrain.
- Record the index of each piece: a local id counts across, then down, from 0. In a Tiled map the stored id is the tileset's first id plus the local id.
- RPG Maker style autotiles built from quarter-tile pieces are not read by Tiled or Godot. Expand them into a full 16 or 47 tile sheet first.

### Walls, doors and tall objects (top-down 3/4)

- A wall is a top seen from above (a dark line or cap, one tile thick) plus a front face, one or two tiles tall, under every horizontal run. Vertical runs show only the top.
- Each wall tile depends on which of its four neighbours are also wall: 16 cases (runs, corners, ends, T joins, a cross, a single block). That is the edge layout.
- At a door gap, end the run with an end tile on each side, and put the door frame on the layer drawn over characters.
- Tall objects (trees, lamps, shelves, potted plants): the base row is drawn under characters and blocks movement; the upper rows go on the layer over characters, so a character can walk behind them.
- A table's top edge sits in the row above its body and is drawn over the chairs behind it. A chair in front overlaps the table's last row.
- Learn placement from a finished map ("item X goes on layout Y"), not by copying its scenery. A quick way: print the map cell by cell, layer by layer, as tileset letter plus local id, and read how its walls, tables and chairs are built.

### Sprite sheets and animation

- One fixed cell size per sheet. The subject is centred, with the same anchor (the feet, for characters) and the same scale in every cell. Nothing crosses a cell edge.
- The delivered sheet has a transparent background. Generation may use a solid key colour (magenta `#FF00FF`) that is removed afterwards.
- Top-down characters: 4 directions (down, left, right, up), one row per direction. Mirror left into right only when the design is symmetric. Use 8 directions for smoother movement.
- Frame counts: idle 1 to 4, walk 3 or 4 per direction (a 3-frame walk plays 1, 2, 3, 2), run 6 to 8, attack 3 to 6, hurt 1 or 2, death 4 to 8.
- Timing: 6 to 12 frames per second. Give key poses (wind-up, impact) a longer duration instead of more frames.
- Tile animations (water, torches, flags): 3 to 8 frames that loop without a jump, stored side by side in the tileset. Some engines step tile animations on a fixed tick (WorkAdventure uses 100 ms), so shorter frames are skipped.
- One animated tile can keep a whole scene redrawing in some engines. Use animation where it carries meaning, not everywhere. The user: a visual feature must "not consume many RAM or CPU" (2026-12-04).
- Name sheets `<subject>_<action>.png`, with a small JSON beside each: cell size, frame count, per-frame durations, directions, anchor.

### Licences and theme

- Use only art the project has a licence for. When a pack's licence forbids passing its files on, never copy them into a repository or a shared page; show pictures of maps made with them instead.
- Never copy art, levels or code from games used as genre references.
- Record source, author and licence for every tile set, beside the art and in the game's credits.
- Keep one theme and replace pieces that do not fit it. The user, on an event map: "i don't want the event in the middle of jungle ... i want the city vibes that the pixel art covered", and studying a finished map "means inspect the pattern of design like place item x on layout y" (2026-12-06).
- Record the person's reactions to a look in the style sheet so later work avoids it (for example, a look the user found "too like a baby", 2026-12-04).

### Judging a tile set

1. Grid: every tile on the grid; sheet size a whole multiple of the tile size; margin and spacing as declared.
2. Repeat: fill a 10 x 10 area with each fill tile and its variants. Look for lines at tile edges and an obvious repeating pattern.
3. Transitions: paint a blob and a one-tile-wide line of each terrain. Every corner and edge case exists (count against 16 or 47).
4. Readability: at 1x and at the game's zoom, characters read on every ground, blocked and walkable areas differ at a glance, and usable objects stand out.
5. Greyscale: ground, walls, objects and characters separate by value.
6. Consistency: one perspective, one light direction, one outline rule, one pixel size, one palette.
7. Coverage: every piece the game needs (floors, walls, doors, windows, furniture, nature, water, signs).
8. Engine fit: tile size matches the map, animation frames suit the engine's tick, each image at or under 4096 px a side.
9. Licence: author, licence, and whether passing the files on is allowed.
10. Judge a picture of a sample map built with it, not the sheet alone.

### Map pictures from the real map

Judge and present maps by pictures drawn from the real map file, not by hand-drawn boards. The user: "render the image for me from the real asset we've built, that's it" (2026-10-25), and "from the real implemented maps not the mockup" (2026-12-05).

1. Read the map and its tileset images.
2. Draw every visible tile layer in order. Multiply each group's opacity into its layers. Leave out hidden layers, the collision layer and editor-only marker tilesets.
3. Apply each tile's flips (horizontal, vertical, diagonal). Draw tiles taller than the grid from their cell's bottom-left corner.
4. Blend each pixel over what is below by its alpha. Draw placed objects (furniture objects) at their layer's place in the order.
5. Crop any decorative margin round the playable area.
6. To make the picture smaller, average the pixels of each block with premultiplied alpha. To make it larger, use nearest-neighbour at a whole factor. Use power-of-two scales (1/4, 1/8) so a point on the picture maps back to the map exactly.
7. Save as lossless WebP or PNG. Reducing to 256 colours cut one office plan from 513 KB to 178 KB.

- Draw variants from a temporary copy of the real map and show two or three side by side.
- When pictures are redrawn automatically, hash what they are drawn from and skip the drawing when nothing visible changed.
- For a style reference of a map's look (one per visual domain), show each kind of room or area as a picture of the real map with numbered markers and a legend, plus its rules (parts, placement, sizes, what not to do). Redraw it when a map change moves that kind's look.
- When drawing maps that come from outside, check limits before decoding anything: map size in tiles and pixels, total tileset pixels, number of layers and tilesets, tile size.

## What not to do

- Do not mix tile sizes, pixel scales, perspectives or light directions in one game.
- Do not stamp identical rooms or units along a corridor. The user, 2026-10-25: "it's kinda look copy and paste :( I want you to DESIGN! ... MUST comply with the UX/UI".
- Do not use generated images as tiles without the cleanup in "Generated art".
- Do not judge a tile set by its sheet alone.
- Do not regenerate over a hand-made map. Edit it by hand, and edit parts that a script draws in that script.
