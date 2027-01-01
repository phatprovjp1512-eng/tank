"""Checks the sheet of small people (assets/sprites/chuyen-nguoi.png) the way a strict friend would.

    python3 -B .claude/skills/tank-rush-npc/scripts/check_people.py [names] [--shapes out.png]

For each person: hard edges only, feet on the ground line, a head and body of the right size, eight different steps in
each walk, no sliding from step to step, not too many tones, few lonely points (the heroes of the game measure 53 to 60 tones and 18 to 188 lonely points; small
people stay below them), nothing cut off by the cell.
Between people: whose black shape is too much like somebody else's. --shapes writes everybody as a black shape.
Exit 1 when something has to be drawn again. Needs Pillow.
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..'))
OUT = os.path.join(ROOT, 'assets/sprites')
args = sys.argv[1:]
shapes = args.pop(args.index('--shapes') + 1) if '--shapes' in args else None
only = [a for a in args if not a.startswith('--')]
info = json.load(open(os.path.join(OUT, 'manifest.json'), encoding='utf8'))['characters']['chuyen']['nguoi']
sheet = Image.open(os.path.join(OUT, info['file'])).convert('RGBA')
W, H, (AX, AY) = info['cellW'], info['cellH'], info['anchor']
COLS = info['colOrder']


def cell(r, name):
    c = COLS.index(name)
    im = sheet.crop((c * W, r * H, (c + 1) * W, (r + 1) * H))
    px = im.load()
    return {(x, y): px[x, y] for x in range(W) for y in range(H) if px[x, y][3]}


def box(p):
    xs, ys = [q[0] for q in p], [q[1] for q in p]
    return min(xs), min(ys), max(xs), max(ys)


def lonely(p):
    """Points none of whose eight neighbours has nearly the same colour. Eyes and highlights are allowed a few."""
    n = 0
    for (x, y), c in p.items():
        if not any(sum(abs(a - b) for a, b in zip(c, p[x + i, y + j])) < 40 for i in (-1, 0, 1) for j in (-1, 0, 1) if (i or j) and (x + i, y + j) in p):
            n += 1
    return n


bad, soft, black = [], [], {}
for r, who in enumerate(info['rowOrder']):
    if only and who not in only:
        continue
    err, warn = [], []
    for c, name in enumerate(COLS):
        p = cell(r, name)
        if any(v[3] != 255 for v in p.values()):
            err.append(f'{name}: điểm nửa trong suốt')
        x0, y0, x1, y1 = box(p)
        if x0 < 1 or x1 > W - 2 or y0 < 1:
            err.append(f'{name}: chạm mép ô')
        if not name.endswith(('glad1',)) and not AY - 2 <= y1 <= AY + 1:
            err.append(f'{name}: chân ở hàng {y1}, đất ở hàng {AY}')
    front = cell(r, 'idle0')
    x0, y0, x1, y1 = box(front)
    tall = y1 - y0 + 1
    if not 32 <= tall <= 54:
        err.append(f'cao {tall} điểm, nên 34 tới 52')
    if len(set(front.values())) > 50:
        warn.append(f'{len(set(front.values()))} màu ở một hình')
    alone = lonely(front)
    if alone > 60:
        warn.append(f'{alone} điểm lẻ loi')
    for side in ('', 'side-', 'back-'):
        steps = [cell(r, f'{side}walk{k}') for k in range(8)]
        for a in range(8):
            b = (a + 1) % 8
            if who != 'men' and len(set(steps[a].items()) ^ set(steps[b].items())) < 30:   # men: a blanket down to the floor
                err.append(f'{side}walk{a} và {side}walk{b} gần như một hình: bước bị khựng')
        top = [sum(x for x, y in s if y < box(s)[1] + 12) / max(1, sum(1 for x, y in s if y < box(s)[1] + 12)) for s in steps]
        if max(top) - min(top) > 1.6:
            err.append(f'{side}walk: đầu trượt ngang {max(top) - min(top):.1f} điểm')
        bob = [box(s)[1] for s in steps]
        if max(bob) == min(bob):
            err.append(f'{side}walk: người không nhún')
        if max(bob) - min(bob) > 3:
            err.append(f'{side}walk: nhún {max(bob) - min(bob)} điểm, nhiều quá')
    black[who] = {(x - AX, y) for x, y in front}
    print(f'{who:12s} cao {tall:2d}  rộng {x1 - x0 + 1:2d}  màu {len(set(front.values())):2d}  lẻ {alone:2d}  {"SỬA" if err else "ok"}')
    for e in err:
        print('     ✗', e)
    for e in warn:
        print('     ·', e)
    bad += err; soft += warn

names = list(black)
twins = sorted(((len(black[a] & black[b]) / len(black[a] | black[b]), a, b) for i, a in enumerate(names) for b in names[:i]), reverse=True)
for k, a, b in [t for t in twins if t[0] > 0.93]:
    print(f'     · hình bóng {b} và {a} giống nhau {k:.0%}: chỉ được khi cùng một nhóm người')
if shapes:
    cols = 11
    im = Image.new('RGB', (W * cols, H * -(-len(names) // cols)), '#d8cfb4')
    for i, n in enumerate(names):
        for x, y in black[n]:
            im.putpixel((i % cols * W + x + AX, i // cols * H + y), (24, 18, 32))
    im.resize((im.width * 3, im.height * 3), 0).save(shapes)
print(f'phải sửa {len(bad)} · xem lại {len(soft)}')
sys.exit(1 if bad else 0)
