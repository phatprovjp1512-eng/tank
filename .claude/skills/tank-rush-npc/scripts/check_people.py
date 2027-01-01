"""Checks the sheet of small people (assets/sprites/chuyen-nguoi.png) the way a strict friend would.

    python3 -B .claude/skills/tank-rush-npc/scripts/check_people.py [names] [--shapes out.png]

For each person: hard edges only, feet on the ground line, a head and body of the right size, eight different steps in
each walk, no sliding from step to step, not too many tones, few lonely points (the heroes of the game measure 53 to 60 tones and 18 to 188 lonely points; small
people stay below them), nothing cut off by the cell.
Arms: at rest, seen from behind, the outer edge of the sleeve is one upright line from the shoulder to the hand (the project owner complained
three times about crooked arms); in every pose the elbow is never pinched in towards the chest and no arm is longer than it can be.
Between people: whose black shape is too much like somebody else's. --shapes writes everybody as a black shape.
Exit 1 when something has to be drawn again. Needs Pillow.
"""
import json
import math
import os
import sys
from multiprocessing import Pool

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..'))
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(ROOT, 'assets/art-src/dang'))
import build  # noqa: E402  the painter: where a shoulder, an elbow and a hand are
import vai  # noqa: E402

PAINT = {q.__name__: q for q in vai.PEOPLE}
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


def joints(who):
    """Shoulders, elbows and hands of somebody in every pose, as the painter has them; and how they stand seen from behind."""
    rest = PAINT[who]('sau', 'dung', 0)
    return [(view, act, k, PAINT[who](view, act, k).joints) for view, act, k in build.POSES], (rest.n, rest.tall, rest.o['toc'], rest.note)


def arms(r, who, poses, rest):
    """What is wrong with somebody's arms."""
    out, (n, tall, hair, note) = [], rest
    if note and hair != 'dai' and who != 'men':                           # long hair lies over the shoulders; men: a blanket
        p, big = cell(r, 'back-idle0'), note[4] > 4                       # big: pads on the shoulders, so only below them
        for side, edge in ((-1, min), (1, max)):
            line = [edge(x for x, y in p if y == q) for q in range(round(n) + (6 if big else 2), round(n + tall) - 1)]
            if max(line) - min(line) > (1 if note[3] else 0):             # a short sleeve is wider than the arm in it
                out.append(f'tay {"trái" if side < 0 else "phải"} nhìn từ sau: mép tay lệch {max(line) - min(line)} điểm, phải thẳng')
    for view, act, k, found in poses:
        for side, s, e, h, half in found:
            if view != 'ben' and h[1] > s[1] + 1.5 and min((s[0] - e[0]) * side, (h[0] - e[0]) * side) > 0.6:
                out.append(f'{view} {act}{k}: khuỷu tay bị kéo vào người')
            far = math.dist(s, e) + math.dist(e, h)
            if far > 2 * half * (1.8 if h[1] < s[1] else 1.35):           # the head is big: a hand on the face has further to go
                out.append(f'{view} {act}{k}: tay dài {far:.1f} điểm, chỉ nên {2 * half:.1f}')
    return out


def look(job):
    """One person: what is wrong, what to look at again, the black shape, and the line to print."""
    r, who = job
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
            new = len(set(steps[a].items()) ^ set(steps[b].items()))
            if who != 'men' and new < 30:                                 # men: a blanket down to the floor
                err.append(f'{side}walk{a} và {side}walk{b} gần như một hình ({new} điểm khác): bước bị khựng')
        top = [sum(x for x, y in s if y < box(s)[1] + 12) / max(1, sum(1 for x, y in s if y < box(s)[1] + 12)) for s in steps]
        if max(top) - min(top) > 1.6:
            err.append(f'{side}walk: đầu trượt ngang {max(top) - min(top):.1f} điểm')
        bob = [box(s)[1] for s in steps]
        if max(bob) == min(bob):
            err.append(f'{side}walk: người không nhún')
        if max(bob) - min(bob) > 3:
            err.append(f'{side}walk: nhún {max(bob) - min(bob)} điểm, nhiều quá')
    err += arms(r, who, *joints(who))
    line = f'{who:12s} cao {tall:2d}  rộng {x1 - x0 + 1:2d}  màu {len(set(front.values())):2d}  lẻ {alone:2d}  {"SỬA" if err else "ok"}'
    return who, err, warn, {(x - AX, y) for x, y in front}, line


bad, soft, black = [], [], {}
with Pool() as pool:
    for who, err, warn, shape, line in pool.imap(look, [(r, w) for r, w in enumerate(info['rowOrder']) if not only or w in only]):
        print(line)
        for e in err:
            print('     ✗', e)
        for e in warn:
            print('     ·', e)
        bad += err
        soft += warn
        black[who] = shape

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
