"""Lao Thủ, Song Kiếm and Hiệp Sĩ with nothing in their hands: how they walk and stand in a place where they have not found a weapon yet (explore.js: bare).

    python3 -B assets/art-src/chuyen-di/tay_khong_ba.py [--look out.png]

It reads their sheets (assets/sprites, drawn by somebody else and never written here), takes the spear, the two blades, the sword and the shield out of every
picture and closes what is left. One sheet each: eight rows of walking (N NE E SE S SW W NW, six frames), then `yen` (standing: S SE SW N E W) and `yen2` (NE NW)."""
import json
import sys

import numpy as np
from PIL import Image

from tay_khong import CH, CW, OUT, clean, entry

ROWS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'yen', 'yen2']
FACES = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
INK = (20, 16, 29, 255)
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def ups(row):
    """How far each frame is lifted against the first (below nought: it stands lower)."""
    b = row[0][8:30].astype(int)
    return [min(range(-3, 4), key=lambda k: np.abs(np.roll(f, k, 0)[8:30].astype(int) - b).sum()) for f in row]


def near(x, y, a, b):
    """How far a pixel is from the line a → b."""
    ax, ay = a; dx, dy = b[0] - ax, b[1] - ay; k = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy or 1)))
    return ((x - ax - dx * k) ** 2 + (y - ay - dy * k) ** 2) ** .5


def fill(f, gone, line, never=lambda c, y: False):
    """What was behind it: a hole with something on both sides takes the colour next to it, the rest is air. line: the figure has a dark line all round, close it again."""
    o = f[..., 3] > 0; o &= ~gone; dark = f[..., :3].max(-1) < 40; body = o & ~dark; out = f.copy(); out[gone] = 0
    for y, x in zip(*np.nonzero(gone)):
        l, r = body[y, max(0, x - 7):x], body[y, x + 1:x + 8]; u, d = body[max(0, y - 7):y, x], body[y + 1:y + 8, x]
        if (l.any() and r.any()) or (u.any() and d.any()):
            best = None
            for k in range(1, 8):
                for a, b in ((x - k, y), (x + k, y), (x, y - k), (x, y + k)):
                    if 0 <= a < CW and 0 <= b < CH and body[b, a] and not never(tuple(int(v) for v in f[b, a][:3]), y): best = (a, b); break
                if best: break
            if best: out[y, x] = f[best[1], best[0]]
    if line:
        o = out[..., 3] > 0; dark = out[..., :3].max(-1) < 40
        for y, x in zip(*np.nonzero(gone & ~o)):                 # the line again, where the thing had covered it
            if any(0 <= b < CH and 0 <= a < CW and o[b, a] and not dark[b, a] for a, b in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))): out[y, x] = INK
        o = out[..., 3] > 0; body = o & ~(out[..., :3].max(-1) < 40)
        near8 = np.zeros_like(body)
        for b in (-1, 0, 1):
            for a in (-1, 0, 1): near8 |= np.roll(np.roll(body, b, 0), a, 1)
        ring = gone | np.roll(gone, 1, 0) | np.roll(gone, -1, 0) | np.roll(gone, 1, 1) | np.roll(gone, -1, 1)
        out[o & ~near8 & ring] = 0                               # and no line around nothing
    return out


# ---- Lao Thủ: the spear from tip to butt; the fist stays (skin). (tip, butt, half as thick as)
SPEAR = {'N': ((43, 12), (37, 46)), 'NE': ((48, 17), (8, 37)), 'E': ((48, 22), (8, 37)), 'SE': ((46, 43), (8, 29)), 'S': ((6, 43), (24, 31)),
         'yN': ((41, 11), (36, 46)), 'yNE': ((43, 11), (37, 46)), 'yE': ((41, 11), (34, 46)), 'ySE': ((16, 11), (21, 46)), 'yS': ((14, 11), (19, 46))}
RIBBON = {'N': (40, 18, 46, 27), 'NE': (38, 19, 44, 27), 'E': (37, 24, 42, 32), 'SE': (33, 37, 40, 43), 'S': (13, 35, 19, 42),
          'yN': (40, 19, 44, 27), 'yNE': (41, 19, 46, 27), 'yE': (39, 19, 43, 27), 'ySE': (14, 19, 18, 27), 'yS': (12, 19, 17, 27)}
# Where the body is: in there the shaft goes behind it or over it, nothing is taken away.
TRUNK = {'N': (19, 36), 'NE': (17, 37), 'E': (18, 37), 'SE': (18, 33), 'S': (18, 42), 'yN': (18, 37), 'yNE': (20, 37), 'yE': (21, 35), 'ySE': (22, 40), 'yS': (20, 40)}


# Boxes where nothing but the shaft can be (it swings a little from frame to frame).
REST = {'NE': ((40, 10, 55, 36), (0, 30, 16, 36)), 'E': ((40, 10, 55, 36), (0, 27, 16, 36)), 'SE': ((41, 20, 55, 46), (34, 36, 55, 41), (0, 25, 16, 36)), 'yN': ((35, 34, 55, 47),), 'yE': ((33, 35, 55, 47),), 'yNE': ((36, 35, 55, 47),)}


def lao(f, d, up):
    gone = np.zeros((CH, CW), bool); a, b = SPEAR[d]; x0, y0, x1, y1 = RIBBON[d]; l, r = TRUNK[d]
    if d == 'NE' and f[21:25, 47:51, 3].any():                   # two of the six pictures hold it lower: over the trousers, up past the fist
        for y, x in zip(*np.nonzero(f[..., 3])):
            c = [int(v) for v in f[y, x][:3]]; skin = c[0] > 190 and c[1] > 130 and c[0] - c[2] > 50
            if x > 36 and 20 < y < 33 or x > 33 and y < 32 and near(x, y, (50, 22), (34, 33)) < 2.5 and y > 24 and not skin: gone[y, x] = True
            elif 37 <= y <= 42 and near(x, y, (34, 34), (17, 46)) < 2 and c[0] > c[2] and x > 20: gone[y, x] = True
        return fill(f, gone, False, lambda c, y: c[0] > c[2])
    for y, x in zip(*np.nonzero(f[..., 3])):
        c = [int(v) for v in f[y, x][:3]]; Y = y + up; skin = c[0] > 190 and c[1] > 130 and c[0] - c[2] > 50
        if x0 <= x <= x1 and y0 <= Y <= y1 and not (l <= x <= r) and c[0] > c[1] * 1.7: gone[y, x] = True
        elif near(x, Y, a, b) <= 2.6 and not (l <= x <= r) and not (skin and near(x, Y, a, b) < 2.6 and 26 <= Y <= 36): gone[y, x] = True
        elif not skin and any(x0 <= x <= x1 and y0 <= Y <= y1 for x0, y0, x1, y1 in REST.get(d, ())): gone[y, x] = True
    return fill(f, gone, False)


# ---- Song Kiếm: the two blades are the only thing on her as light a blue as that.
STEEL = {rgb(h) for h in ('#effaff', '#c8dce8', '#b8d8eb')}
EDGE = {rgb(h) for h in ('#565c7b', '#7b8499', '#8b929e', '#626a81')}
SKIRT = {rgb(h) for h in ('#e0be78', '#b79981', '#cbc9bb', '#8b929e')}      # belt, skin, stockings: not what the hole in the skirt is closed with
TIPS = {'yN': (((15, 38), (18, 36)), ((41, 38), (37, 36))), 'yNE': (((42, 39), (36, 36)),), 'yE': (((38, 38), (31, 37)),), 'ySE': (((44, 38), (38, 36)), ((24, 37), (30, 39))), 'yS': (((14, 39), (19, 35)), ((42, 40), (37, 35)))}


def kiem(f, d, up):
    gone = np.zeros((CH, CW), bool)
    if d[0] == 'y':                                              # standing she is painted without a line: the blades by where they are
        for y, x in zip(*np.nonzero(f[..., 3])):
            c = tuple(int(v) for v in f[y, x][:3])
            if any(near(x, y, *t) <= 1.8 for t in TIPS[d]) and (max(c) - min(c) < 60) and not (22 <= x <= 34 and max(c) < 120) or (x < 18 or x > 37) and y > 33: gone[y, x] = True
        return fill(f, gone, False)
    steel = np.array([[f[y, x, 3] > 0 and tuple(int(v) for v in f[y, x][:3]) in STEEL and y > 27 for x in range(CW)] for y in range(CH)]); gone |= steel
    for _ in range(2):                                           # the shaded side of the blade
        for y, x in zip(*np.nonzero(f[..., 3])):
            c = tuple(int(v) for v in f[y, x][:3])
            if gone[y, x] or c not in EDGE or not (28 <= y + up <= 40): continue
            n = steel[max(0, y - 1):y + 2, max(0, x - 1):x + 2].sum() + (gone[max(0, y - 1):y + 2, max(0, x - 1):x + 2].sum() if x < 20 or x > 36 else 0)
            if n >= (1 if x < 20 or x > 36 else 2): gone[y, x] = True
    seen = gone.copy()                                           # and its dark line
    for y, x in zip(*np.nonzero(f[..., 3])):
        if max(int(v) for v in f[y, x][:3]) < 40 and seen[max(0, y - 1):y + 2, max(0, x - 1):x + 2].any(): gone[y, x] = True
    return fill(f, gone, True, lambda c, y: c in SKIRT)


# ---- Hiệp Sĩ: the sword along its line, the shield as an oval; the arm that carried it is his other arm turned over.
SWORD = {'yNE': ((49, 43), (39, 37)), 'NE': ((50, 42), (41, 36)), 'E': ((42, 43), (31, 36)), 'SE': ((38, 45), (25, 35)), 'S': ((10, 44), (20, 35))}
SHIELD = {'NE': (18.5, 31, 3.4, 5.5), 'E': (38.4, 31.3, 4.6, 7.2), 'SE': (40, 31, 5, 7), 'S': (40, 31, 6.2, 7.6)}
ARM = {'SE': (21, 27, 26, 37, 62), 'S': (18, 24, 24, 37, 60)}      # the box of the arm he has, and the line it is turned over at


def hiep(f, d, up):
    k = d.lstrip('y')
    if k == 'N': return f
    gone = np.zeros((CH, CW), bool); a, b = SWORD.get(d) or SWORD[k]; cx, cy, rx, ry = SHIELD[k]
    for y, x in zip(*np.nonzero(f[..., 3])):
        c = [int(v) for v in f[y, x][:3]]; Y = y + up; red = c[0] > 90 and c[1] < 60
        if near(x, Y, a, b) <= (2.8 if k in ('NE', 'S') else 2.3) and not red or k in ('E', 'SE') and x > 37 and Y > 38: gone[y, x] = True
        if ((x - cx) / (rx + .6)) ** 2 + ((Y - cy) / (ry + .6)) ** 2 <= 1 and not red and (k != 'NE' or x < 22): gone[y, x] = True
    out = fill(f, gone, True, lambda c, y: y > 35 and (max(c) > 125 or c[0] > c[2] + 20))
    if k in ARM:
        x0, y0, x1, y1, m = ARM[k]
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                Y = y - up; p = f[Y, x]
                if p[3] and not gone[Y, x] and not (p[0] > 90 and p[1] < 60) and out[Y, m - x, 3] == 0 or p[3] and gone[Y, m - x] and not (p[0] > 90 and p[1] < 60) and not (y > 34 and min(p[:3]) > 150): out[Y, m - x] = p
    return out


def sheet(name, hand):
    man = json.loads((OUT / 'manifest.json').read_text())['characters'][name]; mv, idle = man['move8dir'], man['idle8dir']
    a = np.asarray(Image.open(OUT / mv['file']).convert('RGBA')).copy(); p = np.asarray(Image.open(OUT / idle['file']).convert('RGBA')).copy()
    out = np.zeros((10 * CH, 6 * CW, 4), np.uint8); put = lambda r, c, f: out.__setitem__((slice(r * CH, r * CH + CH), slice(c * CW, c * CW + CW)), f)
    turn = lambda f: np.concatenate([np.zeros_like(f[:, :1]), f[:, ::-1][:, :-1]], 1)
    for d in ('N', 'NE', 'E', 'SE', 'S'):
        r = FACES.index(d); row = [a[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW].copy() for c in range(6)]; m = {'NE': 'NW', 'E': 'W', 'SE': 'SW'}.get(d)
        for c, (f, up) in enumerate(zip(row, ups(row))):
            f = hand(f, d, up); clean(f); put(r, c, f)
            if m: put(FACES.index(m), c, turn(f))
        f = hand(p[:CH, r * CW:(r + 1) * CW].copy(), 'y' + d, 0); clean(f)
        put(*{'S': (8, 0), 'SE': (8, 1), 'N': (8, 3), 'E': (8, 4), 'NE': (9, 0)}[d], f)
        if m: put(*{'SW': (8, 2), 'W': (8, 5), 'NW': (9, 1)}[m], turn(f))
    return Image.fromarray(out)


if __name__ == '__main__':
    look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else ''
    made = {key: sheet(key, hand) for key, hand in (('lao-thu', lao), ('song-kiem', kiem), ('hiep-si', hiep))}
    if look:
        k = 4; w = 6 * CW * k
        for key, im in made.items():
            o = Image.new('RGB', (w, 10 * CH * k), '#6f8792'); q = im.resize((im.width * k, im.height * k), 0); o.paste(q, (0, 0), q); o.save(look.replace('.png', '-' + key + '.png'))
    else:
        path = OUT / 'manifest.json'; man = json.loads(path.read_text())
        for key, im in made.items():
            file = key + '-tay-khong.png'; im.save(OUT / file, optimize=True); man['characters'][key]['taykhong'] = {**entry(file, im), 'rowOrder': ROWS}; print(file, im.size)
        path.write_text(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
