---
name: paper-doll
description: Paper doll for small 2D pixel figures - one blank body on one skeleton (8 walking directions, sitting, sipping, reading, crouching, reaching, carrying) and clothes as separate layers that fit every step and pose, all made by code. Use for two-bone arms and legs with the elbow on a chosen side, everyday actions built from poses times rhythm, people who must fit chairs, tables and counters, what is drawn in front, or many people who share one body.
license: MIT for code and text, CC0 1.0 for kit/body and samples (see LICENSE)
compatibility: Python 3.9+ with Pillow, numpy and scipy.
---

> Chép từ github.com/cayden970207/nb3-pixel-craft (`skills/nb3-pixel-paperdoll-craft`; chữ và mã MIT, hình mẫu CC0); phần đã sửa ghi ở `.claude/skills/THIRD_PARTY.md`. Với Tank Rush, đọc `tank-rush-npc` trước: cánh tay vẽ thế nào, đo bằng gì, mã nằm ở đâu.
>
> Chỗ đáng đọc nhất cho ta: `joints()` và `bend()` trong `kit/figure.py` (vai, khuỷu, cổ tay; khuỷu luôn có **hướng gập cho sẵn**), `references/actions.md` (một việc = tư thế × nhịp × món cầm trên tay), `references/figures-and-objects.md` (người khớp với ghế, bàn, quầy). Phần nhờ máy tạo ảnh trả phí đã bỏ. Người của Tank Rush vẽ bằng bộ khuôn riêng, **không** thay bằng thân mẫu ở đây.

# Paper doll: one body, clothes as layers

**A garment is what differs from the blank body.** The body wears turquoise underwear and nothing else. A painter (an image model or you) dresses all 56 cells of its sheet; the tool subtracts the body and keeps the clothes. So one drawing of a sweater works with every pair of trousers, in every walking picture and every pose.

![sixteen cells of four dressed dolls](samples/dolls.png)

## Start here (no key, no cost)

```bash
S=.claude/skills/paper-doll; W=$S/samples/wardrobe          # needs: pip install pillow numpy scipy
python3 $S/scripts/paper_doll.py dress look mia $W/face_calm.png $W/shoes_leather.png $W/bottom_trousers.png $W/top_sweater.png $W/hair_bob.png
python3 $S/scripts/paper_doll.py act look tea "sit:2.4 sip:1.2 sit:3.2" $W/face_calm.png $W/shoes_leather.png $W/bottom_trousers.png $W/top_sweater.png $W/hair_bob.png --prop $S/samples/things/cup.png --grip 3 4
```

`look/mia.png` is the dressed sheet, `look/mia_walk.gif` the walk in five directions, `look/tea.gif` the action, `look/tea.json` its order, times and anchor.

Try the cutting as well: `practise` makes a sheet as a painter would send it back, `cut` takes the garment off again.

```bash
python3 $S/scripts/paper_doll.py practise look/sheet.png $W/top_tee.png $W/shoes_leather.png
python3 $S/scripts/paper_doll.py cut look/sheet.png look/top_mine.png --kind top      # -> top_mine.png and top_mine_shoes.png
```

## Which way?

| Somebody wants | Do this |
| --- | --- |
| a figure out of finished layers | `dress` (above) |
| an action for everybody: tea, reading, typing, shelves | `act`; poses and recipes in [references/actions.md](references/actions.md) |
| a new garment | paint it over the 56 cells of `sheet` yourself, then `cut`; details in [references/clothes.md](references/clothes.md) |
| a simple garment, hair or hat without an image model | a few lines in `kit/figure.py` (see `WARDROBE`), then `python3 kit/figure.py wardrobe OUTDIR` |
| another skin tone | `python3 kit/figure.py body OUTDIR --skin tan` (fair, tan, brown, dark), then `--body OUTDIR` |
| another body: other proportions, your own painting | [references/own-body.md](references/own-body.md) |
| people on chairs, sofas, beds, at counters and doors: heights, front and back layer, a check | [references/figures-and-objects.md](references/figures-and-objects.md), `scripts/fit.py` |
| the doll in a game of your own | [references/actions.md](references/actions.md), last section |

## Rules that keep all layers together

1. **Never change the body** once clothes exist for it. A new pose means a new cell for every garment: build actions from the 16 poses that are there.
2. **Turquoise belongs to the body.** A garment in turquoise gets holes. Say `royal blue` or `sage`.
3. **Head, chest and arms move as one block**, one whole pixel, for all layers at once (`lift` in `kit/body/body.json`). Never move the head alone.
4. **Seated figures stand on their hip, not on their feet:** row 45 lies on the seat, row 58 on the ground.
5. **Look yourself.** Two mistakes pass every number: front rows painted as the back, and long sleeves that become short when sitting.

## What is in here

| Path | What |
| --- | --- |
| `scripts/paper_doll.py` | design, sides, sheet, cut, dress, act, practise; `-h` shows everything |
| `kit/body/body.png`, `body.json` | the body: 8 columns x 7 rows of 64 x 64; its poses, hands and lift |
| `kit/figure.py` | makes body, sample clothes and things for the hand by code: change a number, run it again |
| `samples/wardrobe/`, `samples/things/` | ten small examples: face, two hairstyles, sweater, tee, trousers, skirt, shoes; cup, book |
| `scripts/fit.py`, `kit/furniture.py` | people and furniture: sizes, demo, own, check, draw, hands; seven pieces of furniture by code |

The walk is that of the `studio_64` mannequin of `nb3-pixel-character-craft`: figures of both skills have the same height, the same feet (row 58) and the same rhythm, and can live in one game.
