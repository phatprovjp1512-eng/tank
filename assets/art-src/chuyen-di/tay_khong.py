"""Anh Hai and Út before they have found the guns (the opening): their own walking and standing pictures with nothing in the hands.

    python3 -B assets/art-src/chuyen-di/tay_khong.py [--look out.png]

It reads the sheets of the two heroes (assets/sprites, drawn by somebody else and never written here), takes the gun away and
closes the hand: one sheet each, eight rows of walking (N NE E SE S SW W NW, six frames), a ninth of standing (S SE SW N) and a tenth of reaching for somebody
(tale.js: grip): thrown forward with the arm out, leaning back and pulling, the hand up to a face; to the right, then the left. The eleventh: the same standing
still (the arm out, the hand up, a finger on the lips), the twelfth: looking at one's own hand, kneeling with a hand on the floor, kneeling with something held out."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'sprites'
CW, CH = 56, 48
ROWS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'yen', 'voi', 'gio', 'quy']


class Cell:
    """One frame. up: how far this frame is lifted against the first of its row (the walk bobs)."""

    def __init__(self, a, up=0):
        self.a, self.up = a, up

    def px(self, x, y): return self.a[y - self.up, x]
    def gone(self, x0, y0, x1, y1, grey=False, skin=False):
        for y in range(y0, y1 + 1):
            for x in range(max(0, x0), min(CW - 1, x1) + 1):
                p = self.px(x, y); r, g, b, o = (int(v) for v in p)
                if not o or grey and (max(r, g, b) - min(r, g, b) > 26 or max(r, g, b) > 110) or not skin and r > 185 and g > 140: continue
                p[:] = 0

    def set(self, tone, *pts):
        for x, y in pts: self.px(x, y)[:] = (*(int(tone[i:i + 2], 16) for i in (1, 3, 5)), 255)

    def copy(self, x0, y0, x1, y1, to, only=None):
        """The block again somewhere else. to(x, y) → where; only: which pixels (by colour)."""
        src = self.a.copy()
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                p = src[y - self.up, x]
                if p[3] and (only is None or only(*(int(v) for v in p[:3]))): X, Y = to(x, y); self.px(X, Y)[:] = p


pale = lambda r, g, b: r > 150 and g > 110
SKIN, DARK = '#ffd9a4', '#1d1220'


def nam(q, d):
    if d == 'N': q.gone(35, 33, 41, 41, grey=True)
    elif d == 'NE': q.gone(37, 28, 44, 37, grey=True)
    elif d == 'E':                                   # the arm is no longer held out: the fist comes back to the chest
        block = q.a[27 - q.up:32 - q.up, 34:38].copy(); q.gone(33, 24, 46, 33, skin=True)
        for y in range(5):
            for x in range(4):
                if block[y, x][3] and max(block[y, x][:3]) > 0: q.px(32 + x, 28 + y)[:] = block[y, x]
        for y in range(28, 34):
            for x in range(32, 37):
                r, g, b, o = (int(v) for v in q.px(x, y))
                if o and max(r, g, b) < 100 and max(r, g, b) - min(r, g, b) < 18 and x > 33: q.px(x, y)[:] = 0
    elif d == 'SE': q.gone(35, 28, 44, 37, grey=True)
    elif d in ('S', 'yS'):
        q.gone(15, 33, 21, 43, grey=True); q.gone(15, 37, 21, 43); q.copy(34, 30, 38, 37, lambda x, y: (56 - x, y), lambda r, g, b: True)
    elif d == 'ySW': q.gone(12, 30, 20, 42, grey=True)
    elif d == 'yN': q.gone(35, 34, 42, 42, grey=True)


def nu(q, d):
    if d == 'N': q.gone(34, 25, 39, 33)
    elif d == 'NE': q.gone(34, 25, 46, 33, skin=True)
    elif d == 'E': q.gone(34, 27, 46, 33, skin=True)
    elif d == 'SE':
        q.gone(34, 27, 46, 33, skin=True); q.set('#e9d6cc', (34, 28), (34, 29), (34, 30), (33, 31)); q.set('#c9a29a', (33, 28), (33, 30)); q.set(DARK, (35, 29), (35, 30), (34, 31), (35, 28))
    elif d in ('S', 'yS', 'ySE'):
        c = {'S': 55, 'yS': 57, 'ySE': 57}[d]; e = {'S': 34, 'yS': 35, 'ySE': 35}[d]; q.gone(e, 27 if d != 'S' else 29, 46, 34 if d != 'S' else 35, skin=True)
        q.copy(19, 26, 25, 34, lambda x, y: (c - x, y), pale)
    elif d == 'ySW':
        q.gone(10, 27, 20, 34, skin=True); q.copy(28, 26, 34, 34, lambda x, y: (53 - x, y), pale)
    elif d == 'yN': q.gone(34, 28, 40, 33)


# The arm by itself: sleeve or skin from the shoulder on, and the hand (light, middle, dark). x: where it leaves the body.
ARM = {'nam': (31, 38, ('#a9693f', '#8a5230', '#5a2420'), ('#ffd9a4', '#ffd9a4', '#cf9a7c')), 'nu': (27, 37, ('#fdf0de', '#d9b8b0'), ('#fdf0de', '#e9c8bc'))}      # hers is thin and bare, with a band at the wrist


def reach(q, who, up):
    """Stretched out from the shoulder; up: how steep it goes."""
    x0, x1, sleeve, hand = ARM[who]; y0 = 29
    if up: x1 += 3
    for x in range(x0, x1 + 1):
        y = y0 - round((x - x0) * up); tone = hand if x > x1 - 3 else sleeve
        for k, t in enumerate((DARK, *tone, DARK)):
            if k in (0, len(tone) + 1) and x < x0 + 2: continue
            q.set('#3a3560' if who == 'nu' and x == x1 - 3 and t != DARK else t, (x, y - 1 + k))
    for k in range(1 if up else 0, len(ARM[who][3]) + 1): q.set(DARK, (x1 + 1, y0 - round((x1 - x0) * up) + k - (1 if up else 0)))


def lean(f, by):
    """The feet stay where they are, the head goes `by` pixels ahead."""
    o = np.zeros_like(f)
    for y in range(CH):
        k = round(max(0, 45 - y) / 36 * by); o[y] = np.roll(f[y], k, 0)
    return o


def reaching(a, r, who):
    """Three pictures to the right: thrown forward, pulling, and the hand up."""
    out = []
    for by, up in ((3, 0), (-4, 0), (1, .72)):
        f = a[r * CH:(r + 1) * CH, :CW].copy(); q = Cell(f)
        for y in range(24, 34):
            for x in range(34 if y < 33 else 36, 48): f[y, x] = 0
        reach(q, who, up); out.append(lean(f, by))
    return out


# Standing still, three quarters towards us: the arm of the far side is taken off and put on again, bent another way.
STAND = {'nam': (34, 28), 'nu': (33, 27)}      # the shoulder


def limb(q, who, *pts, hand=3):
    """An arm along these points, one pixel of outline round it; its last `hand` pixels are skin."""
    dots = []
    for (x, y), (X, Y) in zip(pts, pts[1:]):
        n = max(abs(X - x), abs(Y - y)); dots += [(round(x + (X - x) * k / n), round(y + (Y - y) * k / n)) for k in range(n)]
    dots.append(pts[-1]); sleeve, skin = ARM[who][2:]; thick = len(sleeve)
    for x, y in dots: q.set(DARK, *[(x + i, y + j) for i in range(-1, 3) for j in range(-1, thick + 1)])
    for k, (x, y) in enumerate(dots):
        tone = skin if k > len(dots) - 1 - hand else sleeve
        for j, t in enumerate(tone): q.set(t, (x, y + j), (x + 1, y + j))


def gestures(p, a, r, who):
    x, y = STAND[who]; out = []
    def still():
        f = p.copy(); q = Cell(f)
        for v in range(y - 1, 38):
            for u in range(x + 1, 46): f[v, u] = 0
        for v in range(y + 1, 37): q.set(DARK, (x + 1, v)) if f[v, x][3] and v < 34 else None
        return f, q
    low = 2 if who == 'nam' else 1; lips = (31, 23) if who == 'nam' else (31, 22)
    for pts in ([(x, y), (x + 9, y)], [(x, y), (x + 9, y - 8)], [(x, y + 1), (x + 3, y + 3), (lips[0] + 1, lips[1] + 2)], [(x, y), (x + 3, y + 4 + low), (x + 6, y + 2)]):
        f, q = still(); limb(q, who, *pts); out.append(f)
    # Kneeling: the upper half of the one who walks to the right, let down and bent forward; the legs folded under it.
    for held in (False, True):
        f = a[r * CH:(r + 1) * CH, :CW].copy(); f[33:] = 0
        for v in range(24, 34): f[v, 34:] = 0
        g = np.zeros_like(f); down = 7
        for v in range(CH - down): g[v + down] = np.roll(f[v], round(max(0, 33 - v) / 26 * 5) - 2, 0)
        q = Cell(g); leg, hi, low, boot, sole = ('#40333a', '#5c4a52', '#2e2228', '#2a1c20', '#6a5248') if who == 'nam' else ('#343859', '#4c527c', '#23263e', '#1c1e36', '#4a4e70')
        # The thigh comes down from the hip to the knee in front; the shin lies flat behind it, the toes set on the floor.
        shape = {39: (23, 30), 40: (22, 32), 41: (20, 33), 42: (16, 34), 43: (15, 35), 44: (15, 35), 45: (16, 34)}
        for v, (l, r2) in shape.items():
            for u in range(l - 1, r2 + 2): q.set(DARK, (u, v), (u, v + 1))
        for v, (l, r2) in shape.items():
            for u in range(l, r2 + 1): q.set(boot if v > 41 and u < 21 else hi if v == l - l + 40 and u > 24 or v == 41 and u > 29 or v == 42 and u > 31 else low if v > 44 or v == 43 and 21 <= u < 29 else leg, (u, v))
        q.set(sole, (15, 43), (15, 44), (16, 42))
        if who == 'nu':
            for u in range(22, 27): q.set('#fdf0de', (u, 42)); q.set('#dcb4a8', (u, 43))
            q.set(low, *[(u, 44) for u in range(21, 28)])
        limb(q, who, *([(32, 35), (41, 34)] if held else [(33, 36), (37, 40), (40, 43)])); out.append(g)
    return out


def clean(f):
    """Whatever hangs in the air by itself after that is a crumb of the gun."""
    seen = np.zeros(f.shape[:2], bool)
    for y, x in zip(*np.nonzero(f[..., 3])):
        if seen[y, x]: continue
        seen[y, x] = True; l = [(y, x)]
        for v, u in l:
            for b in range(max(0, v - 1), min(CH, v + 2)):
                for a in range(max(0, u - 1), min(CW, u + 2)):
                    if f[b, a, 3] and not seen[b, a]: seen[b, a] = True; l.append((b, a))
        if len(l) < 12:
            for v, u in l: f[v, u] = 0


def ups(row):
    """How far each frame of a row is lifted: the one that lays its shoulders over those of the first frame best."""
    b = row[0][8:30].astype(int); out = []
    for f in row: out.append(min(range(0, 4), key=lambda k: np.abs(np.roll(f, k, 0)[8:30].astype(int) - b).sum()))
    return out


def sheet(name, hand):
    man = json.loads((OUT / 'manifest.json').read_text())['characters'][name]
    mv, ps = man['move8dir'], man['poses']
    a = np.asarray(Image.open(OUT / mv['file']).convert('RGBA')).copy(); p = np.asarray(Image.open(OUT / ps['file']).convert('RGBA')).copy()
    out = np.zeros((12 * CH, 6 * CW, 4), np.uint8)
    for d in ('N', 'NE', 'E', 'SE', 'S'):
        r = mv['rowOrder'].index(d); row = [a[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW].copy() for c in range(6)]
        for c, (f, up) in enumerate(zip(row, ups(row))):
            hand(Cell(f, up), d); clean(f); k = ROWS.index(d); out[k * CH:(k + 1) * CH, c * CW:(c + 1) * CW] = f
            # The other side is the same picture turned over, as in the sheets themselves.
            m = {'NE': 'NW', 'E': 'W', 'SE': 'SW'}.get(d)
            if m: k = ROWS.index(m); g = np.zeros_like(f); g[:, 1:] = f[:, ::-1][:, :-1]; out[k * CH:(k + 1) * CH, c * CW:(c + 1) * CW] = g
    off = (ps['cellW'] - CW) // 2
    for c, d in enumerate(('S', 'SE', 'SW', 'N')):
        x = ps['colOrder'].index('idle_' + d) * ps['cellW'] + off; f = p[:CH, x:x + CW].copy(); hand(Cell(f), 'y' + d); clean(f); out[8 * CH:9 * CH, c * CW:(c + 1) * CW] = f
    for c, f in enumerate(reaching(np.asarray(Image.open(OUT / mv['file']).convert('RGBA')), mv['rowOrder'].index('E'), hand.__name__)):
        g = np.zeros_like(f); g[:, 1:] = f[:, ::-1][:, :-1]; out[9 * CH:10 * CH, c * CW:(c + 1) * CW] = f; out[9 * CH:10 * CH, (c + 3) * CW:(c + 4) * CW] = g
    raw = np.asarray(Image.open(OUT / mv['file']).convert('RGBA'))
    for c, f in enumerate(gestures(out[8 * CH:9 * CH, CW:2 * CW].copy(), raw, mv['rowOrder'].index('E'), hand.__name__)):
        r, c = 10 + c // 3, c % 3; g = np.zeros_like(f); g[:, 1:] = f[:, ::-1][:, :-1]; out[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW] = f; out[r * CH:(r + 1) * CH, (c + 3) * CW:(c + 4) * CW] = g
    return Image.fromarray(out)


def entry(file, im): return {'file': file, 'w': im.width, 'h': im.height, 'cols': 6, 'rows': 12, 'cellW': CW, 'cellH': CH, 'anchor': [28, 46], 'rowOrder': ROWS}


if __name__ == '__main__':
    look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else ''
    made = {}
    for key, hand in (('nam-sung-luc', nam), ('nu-tieu-lien', nu)): made[key] = sheet(key, hand)
    if look:
        k = 4; w = 6 * CW * k; o = Image.new('RGB', (w * 2, 12 * CH * k), '#6f8792')
        for i, im in enumerate(made.values()): q = im.resize((im.width * k, im.height * k), 0); o.paste(q, (i * w, 0), q)
        o.save(look)
    else:
        path = OUT / 'manifest.json'; man = json.loads(path.read_text())
        for key, im in made.items():
            file = key + '-tay-khong.png'; im.save(OUT / file, optimize=True); man['characters'][key]['taykhong'] = entry(file, im); print(file, im.size)
        path.write_text(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
