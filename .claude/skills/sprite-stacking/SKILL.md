---
name: sprite-stacking
description: Turnable things in pixel art without drawing every angle - an object as a stack of flat top-down slices, each turned by the same angle, squashed for the camera and lifted one pixel. Four views to draw, the gate before slicing, the drawing loop with its numbers, shadow, outline, sorting, traces of motion, and a list to check before it is done. Use for a cart, boat, crate, tower, tree or vehicle that has to turn in a top-down game.
license: MIT
---

> Rút gọn từ github.com/danielwh2/ply2d (`skills/sprite-stacking`, MIT, © 2026 Daniel White, xem LICENSE). Bỏ bộ công cụ cắt lát, bộ dựng xương, phần vẽ bằng máy tạo ảnh và phần dành cho engine khác: Tank Rush vẽ bằng Canvas 2D và không dùng máy tạo ảnh. Chưa có vật nào trong game làm theo cách này; vật đầu tiên nên là xe trâu của đoạn mở đầu hoặc thuyền. Đọc `tank-rush-light/SKILL.md` mục "Vật xoay được" trước khi làm.

# Sprite stacking

An object is a horizontal strip of flat top-down slices, ground slice on the left, roof on the right. Draw them bottom to top, each rotated by the same angle, squashed vertically for camera pitch, and lifted 1 px per slice. One small sheet gives every angle in crisp pixels.

Never ship a stack you have not rendered and looked at. Read the renderer first: pixel scale, how pictures are drawn and sorted, which objects turn. Fit the stack into that renderer; never add a second canvas or pipeline.

## 1. Four views

One row in the order TOP, SIDE, FRONT, BACK on flat white, with clear gaps. TOP looks straight down, front pointing down. SIDE has the front pointing left. Same scale in all four.

- **Chunky:** 15-20 slices, about 25×48 px. Bold silhouettes, 3-4 px stripes. This is the size for a small thing in a top-down game.
- **Detailed:** 26-44 slices, 36×72 to 46×107 px.

Choose density from the closest shot, not the output file's dimensions. Draw the part that *does* the action: a wheel needs a contact patch, a moving panel a fixed hinge.

Draw the four views yourself as pixel art in a short Python/PIL script at native resolution, one pixel per art pixel (numpy arrays or `ImageDraw`). Give each view a 1px dark outline, keep length, width and height identical across views, upscale 8x with `Image.NEAREST`, and paste them in one row on flat white with at least 40 px between views. Carve as many slices as the SIDE view is pixels high, so they land back on your pixels.

A carver keeps a voxel only where every view covers it, so:

- Round objects (pots, canopies, domes, wheels seen from above) need a pixel circle in the TOP view. A square TOP carves a box. If a round part is narrower than the widest part (a tower on a wide base, a balloon over its basket), clip each slice to the ellipse its SIDE and FRONT spans describe, or it comes out square.
- Fins, leaves, wings and any irregular plan need their real outline in the TOP view, or they carve as blocks.
- The SIDE and FRONT silhouettes set the profile: a rectangle makes a cylinder, so round them for a ball.
- Wall detail (windows, doors, panel lines) goes in SIDE, FRONT and BACK. Roof detail goes in TOP.
- Anything that sticks out of a wall (flower box, porch, sign) carves a ledge along that whole wall. Paint small protrusions flat, and give a chimney a flat strip of ridge to stand on.
- Shade with a 3-4 tone hue-shifted ramp: cool deep shadow, saturated mid, warm highlight. No gradients, no anti-aliasing.

- Centre the object: the stack spins about the middle of its bounding box, so a base that reaches further on one side makes it orbit off-axis.

### Gate: look at the sheet before slicing

1. **Orientation:** TOP front points down. SIDE front points left.
2. **Proportions:** TOP length = SIDE length, TOP width = FRONT/BACK width, SIDE height = FRONT/BACK height.
3. **Hard edges:** flat fills, crisp outlines. Soft airbrushed edges or thin 1px internal lines smear once slices rotate. Regenerate or redraw rather than salvage.
4. **Holes:** overhangs that show daylight in the SIDE view (a raised rear wing) survive. Cavities hidden from all four silhouettes (truck beds, hollow arches) fill in. Fix those slices by hand after carving.

## 2. Render: the loop and its numbers

Every renderer runs the same loop, bottom to top:

```js
// sheet: horizontal strip of `count` slices, each w × h, ground slice at z = 0
// pos: ground contact centre, rounded to whole pixels
for (let z = 0; z < count; z++) {
  // 1. rotate the slice around its centre (-floor(w/2), -floor(h/2)) by `turn`
  // 2. scale y by `squash` (camera pitch)
  // 3. lift by -round(z * spacing)
  // 4. translate to whole-pixel `pos`, draw with nearest filtering
}
```

Do not guess these:

- **`spacing = 1.0`** screen px at the art-pixel scale.
- **`squash = 0.75`** for an angled top-down camera. 1.0 looks straight down; below 0.6 roofs flatten to slivers. For a tilting camera, `squash = sin(elevation)`, `spacing = cos(elevation)`.
- **Symmetric rotation centres.** In software/pixel-buffer rasterizers, sample around `(w - 1) * 0.5, (h - 1) * 0.5` with `Math.round(...)` nearest sampling. Using `Math.floor(... + w / 2)` on even-sized slices shifts the centre by 0.5 art px and creates visible rotational wobble across 90°/180°/270° turns.
- **Smooth 60 fps placement.** Keep continuous motion (bobbing, floating, orbiting, parent-to-child projection) in floating-point screen pixels and snap only once at the final 1-screen-pixel blit (`Math.round(dx), Math.round(dy)`) with an integer display `scale`. Never quantize motion to art-pixel steps (`Math.round(...) * scale`) or round child projections independently — both cause harsh multi-pixel jumps and prop-to-ground jitter.
- **Validate strip counts at load time.** Assert `sheet.width % count === 0` (and expected slice dimensions) when slicing a strip so upgrading a strip's slice count never silently slices mid-frame.
- **Nearest-neighbour filtering.** `imageSmoothingEnabled = false` and `image-rendering: pixelated` on the web, Nearest/Point filter in engines.
- **Ground shadow:** for vehicles, the union footprint at z = 0, offset +2, +3 art px, drawn before slice 0. For tall props, project the stacked slices along the sun vector per layer, with Bayer 4×4 dithered edges, not a generic oval.
- **Outline the finished stack once, never per slice.** Per-slice outlines draw seams and speckle through the body. Render into a 1x art-pixel buffer, trace a 1px outline around its alpha, then scale up.
- **Heading:** the sheet's front points down (+y), so `turn = atan2(vy, vx) - PI / 2`. For anything that reverses, drive `turn` from a stored heading, not raw velocity.
- **Y-sort whole stacks by ground point.** Never interleave slices of two objects.
- **Bake static stacks** into plain sprites at load time. 200 trees × 30 slices is 6,000 draws a frame.

On Canvas 2D, without an outline:

```ts
function drawStack(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement | HTMLCanvasElement,
  count: number,
  x: number,
  y: number,
  turn: number,
  squash = 0.75,
  spacing = 1,
) {
  const w = sheet.width / count;
  const h = sheet.height;
  const ox = -(w - 1) * 0.5;
  const oy = -(h - 1) * 0.5;
  ctx.imageSmoothingEnabled = false;
  for (let z = 0; z < count; z++) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y - z * spacing));
    ctx.scale(1, squash);
    ctx.rotate(turn);
    ctx.drawImage(sheet, z * w, 0, w, h, ox, oy, w, h);
    ctx.restore();
  }
}
```

### When motion leaves a trace

Pick a trace the material and medium actually support (spray leaving a paddle, dust at a tire, gas leaving a thruster). A still object may need none. Use the same physical event to drive the sprite and its effect: a spacecraft speeds up opposite the expelled gas, then coasts when the valve closes. A turn under torque changes angular velocity; it need not change the center's path.

Emit at the port's **pose at birth**, not its position this frame. Give each packet the port's world velocity (including rotation about the pivot) plus its exit velocity. After release, apply only forces from the medium; don't drag the old trail with the sprite or camera. Seed birth times/directions once, or bake the simulation so scrubbing backwards gives the same frame. Group the particles into a readable shape near the source; let them separate as they travel. More isolated bright dots rarely make a better effect.

## 3. Done when

- [ ] **Delivery-size read:** inspect the closest shot, widest shot and darkest lighting in the *finished composition*, both at native resolution and at the intended viewing width (e.g. 390 px for a phone feed). Without labels, can you identify the subject, its facing direction and the important action/contact? If not, separate silhouettes, change framing or group values before adding detail.
- [ ] **Clean materials in motion:** play through a slow move at delivery size. Keep hull panels, seams and reflections in coherent clusters; if isolated bright pixels crawl like grit, simplify the material or smooth the *normals*, not the final image. Reserve the strongest contrast for functional landmarks. For orbital scenes, a quiet sky and a thin lit limb can sell distance better than full-frame stars or dither. This is a readability test, not a required style or shot sequence.
- [ ] **Cause and response (if animated):** compare three feed-sized frames: before force/contact, during it, and just after release. Is the source attached at two different headings? Do the subject, the material it sheds and the object it touches respond in the right directions? Check one frame by seeking back to it; neither the attachment nor the trail should jump.
- [ ] **Straight down:** at `squash = 1`, `turn = 0`, the render is one slice wide and `sliceHeight + count - 1` px tall.
- [ ] **Pitch and 90°:** 0.75 is visibly shorter than 1.0; at 90° the width equals `sliceHeight`.
- [ ] **Spacing:** 0 draws flat (top slice only), 2.5 separates every layer cleanly.
- [ ] **Clean diagonals:** no horizontal stripes or dark speckle inside the body at 45°.
- [ ] **Heading:** driving a circle keeps the front on the path; reversing holds heading.
- [ ] **Slow turns:** if small sprites look choppy, raise the integer display scale first. Try RotSprite only if long straight edges still crawl, and compare by eye: it rounds off tiny sprites.
- [ ] **Full turn:** watch every angle, not four.
