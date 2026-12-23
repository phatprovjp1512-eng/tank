---
name: sprite-finish
description: Turn clean art or renders into real pixel sprites and plan their animation - supersampled majority vote instead of blending, one palette per character, outline colour taken from the figure, flicker control between frames, attack phases, near and far legs, planted feet. Use when finishing a sprite sheet or when a downscaled picture looks muddy.
---

> Chép cho repo này; nguồn, giấy phép và phần đã sửa ghi ở `.claude/skills/THIRD_PARTY.md`. Với Tank Rush, đọc `tank-rush-sculpt` trước.

# Sprite finish

Taken from a kit whose own scripts call image services; only its written method is here. Commands named inside the files (`*.py`, `route_media.py`) are **not** in this repo: read them as descriptions of a step, not as something to run.

| File in `references/` | For |
| --- | --- |
| `hibit.md` | flat art to clean pixels: supersample, one palette, majority vote, lone-pixel cleanup, outline colour taken from the figure |
| `pixel-looks.md` | what a small real pixel sprite needs at a given height |
| `palette-and-pixels.md` | shared palettes, locking colours, variants, flicker |
| `animation-planning.md` | poses, near and far legs, spacing and timing |
| `character-animation.md` | index of character animation |
| `action-recipes.md` | phases of attacks, hits, casts, deaths |
| `rig-animation.md` | planted feet and joints for a code-drawn rig |
| `style-envelope.md` | what code-drawn art does well and badly, and the review loop |
