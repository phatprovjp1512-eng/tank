---
name: wet-pixels
description: Working order and checks for lighting 2D pixel art as if it stood in a real place - lamps that lift a pixel along a ramp of chosen inks, shadows that touch the feet, wet ground and reflections, rain and gusts of wind, contrast checked at every hour and in every weather, one pivot for an action, looking after each decision. Use when a scene is lit, wet, windy or at night, when a figure looks pasted on the ground, or when deciding how far to go with light and weather.
license: MIT
---

> Rút gọn từ github.com/DeadInternetStudios/wet-pixels (MIT, © 2026 Dead Internet Studios, xem LICENSE). Bộ dựng hình gốc cần Godot 4.8 và card đồ hoạ nên không chép: ở đây chỉ có phương pháp. Hai tệp trong `references/` chép nguyên, còn nhắc lệnh `pixel …`, `room.json` và Godot không có ở đây: đọc lấy cách nghĩ, bỏ qua lệnh. Với Tank Rush đọc `tank-rush-light/SKILL.md` trước.

# Light, water and weather on pixel art (method)

## Start in the game

Read the art notes and look at the nearest finished picture. Say one goal: what should a player notice first? Check the native resolution, how tall a figure stands, its pivot, the floor line, the camera angle and the pitch of a tile. A 32 px figure in a 48 px frame is still a 32 px figure.

## Light

1. **Light one pose first.** Same pose, lamp on the left, then on the right. Look at the plain paint, the shadow, the bounce and the reflection one by one before looking at the sum.
2. **Move a pixel along a ramp, do not multiply it.** Two to fifteen inks from dark to light for each material; a lamp lifts a pixel one or two steps, shade drops it one or two. The darkest ink rises one step at most, so outlines survive. Watch for single pixels that flip colour while a lamp moves (`references/light.md`).
3. **Steps, not a glow.** Two or three steps of brightness per doubling. Tune the material before increasing the glow.
4. **Gaps and cover.** Light passes through gaps in a figure; under a roof the floor stays dry and dark.
5. **Blackout.** When the light goes, lower the sky and the bounce too, and keep lamps independent. Check the reflection as well.
6. **Reading comes first.** The figure must read in the darkest and in the brightest state.

## Contrast as a rule that can be tested

Write rules such as "courier over ground: at least 0.6 stops". Measure along the edge the two share, two pixels on each side, medians of log luminance; one stop is twice the brightness. A third object is neither side. An edge that cannot be found is a failure, so a hidden figure cannot pass in silence. Test noon, midnight, midnight with the lamps out, rain and snow, and look at the twelve cases with the least margin.

## Contact and weight

- One pivot for a whole action. A trail, a shadow or a floating prop fools an automatic baseline.
- Inspect first contact, longest reach, highest point and landing.
- A foot counts as planted only while it carries weight; ground speed equals the backward travel of that foot.
- A tool leaves a mark only during the working stroke. Break the trail on a turn or a change of action.
- Something loose stays in the world: it answers to water, wind and touch, then comes to rest.

## Water, rain, wind

- The tallest reflection needs room below the contact line. Look for drops moving in front of a wall and on the last row while the floor under a roof stays dry.
- Test a dry floor in rain and a wet floor after it clears.
- A gust **travels**: it has a start, a speed, a rise, a hold and a fall, and it reaches things one after the other (`references/weather.md`). Bend answers with a spring: about 0.9 Hz, damping .35.
- Rooted plants: the trunk and the root stay fixed, whole clusters move by whole pixels. Never wave single texture coordinates across painted leaves.
- Cloth: draw the hanging pose and the lifted pose before any flutter. Wet cloth reaches less far.
- A lamp in a hand hangs on a painted point of that hand. Check it through a turn and a pause.

## Look after every decision

Render the change and look at it before choosing the next mark: the earlier version, the whole picture at play size, and an enlarged crop. Keep what works. A still says nothing about motion: look at the frames at normal speed too.

**Spend effort selectively.** Painstaking detail in places a painter would leave quiet is a common tell of a machine. Ask what the player would lose if the next texture or effect were left out. Put the effort into the important shapes, the weight of the movement and the moment of contact. Stop when the goal reads.

## Work that lasts

Keep a short local art guide, one representative picture with a play-size crop, approved sizes, contact points and a build command that can be repeated. Write the owner's choices apart from your own observations. When a task repeats, save a small tool with an example and a check for the mistake it prevents. Report apart what was verified, what was assumed, and what still needs the real machine.
