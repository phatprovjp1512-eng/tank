---
name: directional-sprites
description: Plan and check a small game figure seen from several sides - what each of the four or eight directions must show, five phases per direction (idle, contact A, passing A, contact B, passing B), walk cycles for people, four-legged animals, flyers, slimes and snakes, an identity record that keeps every frame the same person, pixel budgets per size, rules for one-sided details, and acceptance checks. Use when drawing or reviewing a walk cycle, a turnaround or a set of directional sprites, or when a figure slides, changes size, or looks like somebody else from behind.
license: MIT
---

> Chép cho repo này; nguồn, giấy phép và phần đã sửa ghi ở `.claude/skills/THIRD_PARTY.md`. Với Tank Rush, đọc `tank-rush-npc` trước: ở đó có cỡ hình, lệnh dựng và công cụ soi của game.

# Directional sprites

Adapted from *directional-sprite-generator* by Kevin Herr (MIT). The original drives an image generator; this copy keeps
the part that is true however the pixels are made: what to show from each side, what each step of a walk is, and when a
frame is not good enough.

## Order of work

1. **Pick the directions**: `cardinal-4` (south, west, north, east) or `compass-8`. Keep the fixed indexes, so that four
   can grow to eight later. In a game that mirrors left and right, three drawn sides are enough: front, side, back.
2. **Write the identity record** (reference section 3) before the first pixel: proportions, silhouette, head and face,
   clothes, what is held in which hand, 3 to 6 main colours, posture. "Fantasy skeleton" is too vague.
3. **Pick a pixel budget** (section 4): the grid is the native size. Nothing smaller than one of its pixels exists.
4. **Draw the idle of each direction first** and approve it. It fixes the ground line, the middle and the height.
5. **Then the walk**: contact A, passing A, contact B, passing B. The idle never appears inside the loop.
   More frames go between these four, never instead of them.
6. **Check** (section 8, and the list below) at 1x and as a running loop, not only as a large still.

## The walk, in one table

| Frame | Feet | Body | Arms |
| --- | --- | --- | --- |
| Contact A | left foot reaches ahead, right foot trails, heel up | lowest or just after | right arm ahead |
| Passing A | weight on the left, right foot passes under the hips | highest | near the body |
| Contact B | the opposite of A, **not a mirrored picture** | lowest | left arm ahead |
| Passing B | weight on the right, left foot passes | highest | near the body |

Flyers, slimes and snakes use the same four names for a wingbeat, a deformation, a travelling wave (section 6).

## Acceptance

- [ ] Every frame is the same person: same height, same volume, same colours, same thing in the same hand.
- [ ] The back is a back (hair, collar, straps, what hangs there), not the front with the face wiped off.
- [ ] Side views are true profiles: one eye, the nose breaks the outline, the far arm and leg are darker.
- [ ] The head does not slide left and right between frames; the feet stand on one line.
- [ ] Two contacts and two passings are four different pictures; none looks like the idle.
- [ ] The last frame runs into the first.
- [ ] One light, from the same side of the world, in all directions.
- [ ] Nothing is cut off by the edge of the cell.
- [ ] The figure is recognised as a black shape at its real size.

Details, texts for each direction and each phase: [references/directions-and-walk.md](references/directions-and-walk.md).
