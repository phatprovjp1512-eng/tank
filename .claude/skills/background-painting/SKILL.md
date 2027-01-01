---
name: background-painting
description: Paint a place as a background - split into far, middle and near, softened edges, lighter bevel lines, warm light and cool shadow, haze with distance, one daytime master turned into evening, night and rain, painted fake depth for cracks and edges, and set dressing that looks lived in. Use for a scene picture, a room, sky, far hills, a menu picture, or when objects built from clean rectangles look like a computer render.
license: MIT
---

# Paint stylized backgrounds

> Chép gọn từ github.com/codepawl/creator-generalist (`plugins/2d-generalist/skills/paint-stylized-backgrounds`) (MIT, xem LICENSE trong thư mục này). Bỏ các bước riêng của Blender, After Effects và phần mềm vẽ. Với Tank Rush, đọc `tank-rush-props/SKILL.md` trước.

## Core rules

1. Choose the base by the place. Block out simple shapes and paint more, or build more and paint less.
2. Paint the base bright, in daytime light, without hard shadows. Redraw shadows for each mood on their own layers.
3. Split the art into foreground, middle ground and background layers before you colour or animate. Paint behind every occlusion so a moving layer has no holes.
4. Soften the computer edge first: draw lighter bevel lines on object edges and roughen shadow and glow edges. Do this on every object, not on some.
5. Build depth with fog. Far layers get lighter and lower in contrast. Near layers stay darker and sharper.
6. Use warm light with cool or blue shadows. Tint the darkest colour of the world, because some shadows still go grey.
7. Repaint the sky for each mood. A filter on the sky looks wrong.
8. Remove frozen people and animals from a plate that will move.
9. Move far layers slower than near layers. Vary every value in a copy so wind and sway never run in sync.
10. Keep a clean daytime master and build every variant from it.

## Workflow

1. Block out the place in flat shapes and settle the style.
2. Split into layers, then set the values far to near.
3. Paint over: edges, sky, clouds, trees, grass. Then glow, rays and fog (`references/edges-sky-and-plants.md`).
4. Give objects painted depth and dress the set (`references/painted-depth-and-dressing.md`).
5. Build the time-of-day and weather variants (`references/time-of-day.md`).
6. Move it: layers first, then wind, water and the rest.

## Checks

- Look at the plate at full size and at thumbnail size. The layers must read far to near.
- Check the colours: no grey wash, no pure black shadows, no clipped glow.
- Check every layer edge for a halo, a hole or a cropped corner after the camera moves.
- Play the animation. No two elements move in sync, and every loop closes with no pop.
- Compare the day, evening and night variants side by side. Light sources must stay brighter than their surroundings.
