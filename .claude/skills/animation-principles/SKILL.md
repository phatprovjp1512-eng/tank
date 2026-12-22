---
name: animation-principles
description: "The twelve animation principles applied to game sprites and effects - anticipation, squash and stretch, arcs, follow-through, timing, exaggeration, staging - plus a table that maps 'floaty', 'stiff', 'robotic' or 'boring' to its cause. Use when drawing or fixing run, attack, hit and death frames."
---

> Ghép từ 19 skill nhỏ trong github.com/dylantarre/animation-principles (MIT, xem LICENSE trong thư mục này). Trang mục lục này do Claude viết; các tệp trong `references/` giữ nguyên lời gốc. Với Tank Rush, đọc `tank-rush-character-art/SKILL.md` (nhân vật) hoặc `tank-rush-visual-depth/SKILL.md` (hiệu ứng, cảnh) trước.

# Animation principles

Start from the symptom, then open one or two files. Do not read them all.

| What you see | Read |
| --- | --- |
| It feels wrong and you cannot say why | `references/problem-diagnosis.md` |
| Hits have no weight, landings are soft | `references/squash-stretch-mastery.md`, `references/physics-intuition.md` |
| Attacks come from nowhere | `references/anticipation-mastery.md` |
| Weapons and arms move in straight lines | `references/arc-mastery.md` |
| Cape, hair and rope stop dead with the body | `references/follow-through-overlapping.md` |
| Everything moves at one speed | `references/timing-principle-mastery.md`, `references/slow-in-out-mastery.md`, `references/rhythm-pacing.md` |
| The action is unclear at 42 px | `references/staging-mastery.md`, `references/exaggeration-mastery.md`, `references/exaggerated-clarity.md` |
| The body changes volume between frames | `references/solid-drawing-mastery.md` |
| The figure is correct but dull | `references/appeal-mastery.md`, `references/secondary-action-mastery.md` |
| Which frame to draw first | `references/straight-ahead-pose-mastery.md` |
| Idle, flame, water and other loops | `references/continuous-loops.md` |
| Several parts enter one after another | `references/orchestrated-sequences.md` |
| Players may feel sick | `references/motion-sickness.md` |

## Working rules for small sprites

- At 42 px a pose must read as a solid silhouette. Push the pose before adding a frame.
- Six frames for a run or an attack leave no room for a wasted one: wind-up, wind-up held, contact, contact held, follow-through, recovery.
- Squash and stretch by whole pixels, one or two, and keep the count of body pixels about equal.
- Hold time does more than extra frames. Hold the wind-up and the contact; pass quickly between them.
- The timings in the reference files are for interfaces and film. In a fight the rules engine sets the timing, and the drawing follows it.
