"""Người Soát Vé of Chuyến Bay 07, placed point by point like the people (dang.py): a greatcoat like a bell with a
high collar, nothing in the collar but two round lights, a cap with a punched hole for a badge, a sash of tickets, a
lamp in one hand, a ticket punch as long as an arm in the other, and bedroom slippers. He never lifts his feet.
chuyen-di/build.py asks for soatve(col) when it writes chuyen-dau.png (120 x 108, feet at 56, 100).

    python3 -B assets/art-src/dang/soatve.py out.png [zoom]       look at the twelve poses
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image  # noqa: E402

from dang import Sheet, limb, rgb  # noqa: E402

W, H, CX, FOOT = 120, 108, 56, 100
R = lambda s: [rgb(c) for c in s.split()]                                    # noqa: E731
PAINT = {'ao': R('191a40 2a3170 41509c 6377c6 9db2ea'), 'lot': R('3a1230 6c2040 a83a4c d9614e f6a06c'), 'den': R('0a0814 15121f 262134 3f3954 6a6286'), 'kim': R('6a3a1c a86a26 e2a63c f8d264 fff2b0'),
         've': R('8a6a54 c2a27c ecd8ac fbeecb fffbea'), 'thep': R('2c3148 57617e 8e9ab6 c6d0e0 f8fbff'), 'gang': R('5c5874 9a98b4 d2d2e0 f2f2f8 ffffff'), 'dep': R('5a2424 9a3e2a d06a38 f09a50 ffcf86'),
         'lua': R('d8842e ffc24e ffe884 fffbd2 ffffff'), 'mat': R('b8862e ffe27a fff6c0 ffffff ffffff')}


def drape(s, m, y0, rows, left, right, folds=(), hem=1, top=True, seam=True):
    """A hanging piece between two edges given row by row, lit from the left; folds (where 0..1, from, to, tone)."""
    out = {}
    for j in range(rows):
        a, b = math.floor(left(j) + 0.5), math.floor(right(j) + 0.5)
        for x in range(a, b + 1):
            u = (x - a + 0.5) / (b - a + 1)
            n = 3 if u < 0.2 else 2 if u < 0.62 else 1
            if x == a and rows > 8:
                n = 2
            if top and j == 0 and u < 0.7:
                n = 4
            if rows - 1 - j < hem:
                n = max(0, n - 1)
            for q, f, t, tone in folds:
                if f <= j < t and x == math.floor(a + q * (b - a) + 0.5):
                    n = tone
            out[x, y0 + j] = (m, n)
    s.lay(out, seam)
    return out


def blob(cx, cy, rx, ry, m, base=2):
    out = {}
    for y in range(math.floor(cy - ry), math.ceil(cy + ry) + 1):
        for x in range(math.floor(cx - rx), math.ceil(cx + rx) + 1):
            u, v = (x - cx) / rx, (y - cy) / ry
            if u * u + v * v <= 1.04:
                d = u * 0.7 + v
                out[x, y] = (m, base + 1 if d < -0.45 else base - 1 if d > 0.5 else base)
    return out


def flat(rows, x0, y0, key):
    return {(x0 + i, y0 + j): key[c] for j, r in enumerate(rows) for i, c in enumerate(r) if c in key}


def lamp(s, x, y):
    """Its handle hangs at (x, y)."""
    x, y = round(x), round(y)
    s.lay({(x + i, y + j): ('kim', n) for i, j, n in ((-3, 3, 2), (-3, 2, 3), (-2, 1, 3), (-1, 0, 3), (0, 0, 2), (1, 0, 2), (2, 1, 1), (3, 2, 1), (3, 3, 1))}, True)
    key = {'k': ('kim', 0), 'K': ('kim', 1), 'g': ('kim', 2), 'G': ('kim', 3), 'H': ('kim', 4), '1': ('lua', 0), '2': ('lua', 1), '3': ('lua', 2), '4': ('lua', 3), '5': ('lua', 4)}
    s.lay(flat(['....HGGgg....', '...HGGgggK...', '..GGggggKKk..', '.HGGGggggKKk.', '..G2333332K..', '..G3444432K..', '..G3455432K..', '..G3455443K..', '..G3455543K..', '..G3445543K..', '..G2344432K..', '..G1233321K..', '.HGGGggggKKk.', 'GGGggggKKKkkk', '.kkkkkkkkkkk.'], x - 6, y + 3, key), True)


def punch(s, x, y, a, wide):
    """The ticket punch in the hand at (x, y), pointing along a (degrees, down is positive), its jaws open by `wide`."""
    def at(u, v, b=0.0):
        t = math.radians(a + b)
        return x + math.cos(t) * u - math.sin(t) * v, y + math.sin(t) * u + math.cos(t) * v
    px, py = at(9, 0)
    def arm(u, v, b):
        t = math.radians(a + b)
        return px + math.cos(t) * u - math.sin(t) * v, py + math.sin(t) * u + math.cos(t) * v
    for side in (1, -1):                                          # two handles behind the hinge, two jaws before it
        b = side * wide
        s.lay(limb([(px, py), arm(-9, side * 3.6, 0), arm(-17, side * (3.4 + wide * 0.12), 0)], 4, 'thep', 1 if side > 0 else 2), True)
        s.lay(limb([(px, py), arm(8, side * 3, b), arm(19, side * 3, b)], 7, 'thep', 1 if side > 0 else 2), True)
        jaw = arm(19, side * 2, b)
        s.lay(blob(jaw[0], jaw[1], 4.6, 4.6, 'thep', 2 if side > 0 else 3), True)
        if side < 0:                                              # the hole it cuts
            s.lay({(round(jaw[0]) + i, round(jaw[1]) + j): ('den', 1) for i in (-1, 0, 1) for j in (-1, 0, 1) if abs(i) + abs(j) < 2}, False)
    s.lay(blob(px, py, 3.4, 3.4, 'kim', 2), True)
    s.lay({(round(px) - 1, round(py) - 1): ('kim', 4)}, False)


def glove(s, x, y):
    s.lay(blob(x, y, 4.2, 4.0, 'gang', 2), True)


def sleeve(s, pts, base=2):
    s.lay(limb(pts, 10, 'ao', base), True)
    (x0, y0), (x1, y1) = pts[-2], pts[-1]
    d = math.hypot(x1 - x0, y1 - y0) or 1
    k = ((x1 - x0) / d, (y1 - y0) / d)
    s.lay(limb([(x1 - k[0] * 2.4, y1 - k[1] * 2.4), (x1 + k[0], y1 + k[1])], 11, 'lot', base), True)      # the cuff
    s.lay(limb([(x1 + k[0] * 1.6, y1 + k[1] * 1.6), (x1 + k[0] * 2, y1 + k[1] * 2)], 11, 'kim', base), False)


def epaulette(s, x, y, side):
    """A round pad on the shoulder with a gold fringe, over the sleeve."""
    s.lay({(q[0], q[1]): m for q, m in blob(x, y, 7.4, 4.6, 'ao', 3 if side < 0 else 2).items()}, True)
    s.lay({(math.floor(x) + i, math.floor(y) + 3 + (abs(i) < 5) + j): ('kim', max(1, (3, 2, 1)[j] - (side > 0)) if i % 2 else (2, 1, 1)[j]) for i in range(-6, 7) for j in range(3 if i % 2 else 2)}, True)
    s.lay({(math.floor(x) + i, math.floor(y) - 1): ('kim', 3 if side < 0 else 2) for i in (-1, 0, 1)}, False)


def soatve(col):
    """0-5 he shuffles, 6-8 he lifts the punch, 9-10 it comes down, 11 he holds his ears."""
    s = Sheet(W, H)
    walk, wind, hit, deaf = col < 6, 6 <= col < 9, col in (9, 10), col == 11
    k = col if walk else 0
    dy = (0, 1, 1, 0, 1, 1)[k] if walk else (0, 1, 2)[col - 6] if wind else 2 if hit else 4
    lean = (0, 0, 1, 0, 0, -1)[k] if walk else (-1, -2, -3)[col - 6] if wind else (4, 5)[col - 9] if hit else 0
    sway = (1.6, 0.8, -0.6, -1.6, -0.8, 0.6)[k] if walk else (-1, -2, -2.4)[col - 6] if wind else -2.4 if hit else 0
    c, y0 = CX + lean, 46 + dy                                     # the middle of the shoulders, their height
    # ---- slippers: they slide
    step = ((-4, 4), (-2, 2), (1, -1), (4, -4), (2, -2), (-1, 1))[k] if walk else (-2, 2) if wind else (-5, 7) if hit else (0, 0)
    for side, off in ((1, step[1]), (-1, step[0])):
        x = CX + side * 9 + off - 2
        s.lay({(round(x - 3 + i), 90 + j): ('den', 2 if i < 3 else 1) for i in range(8) for j in range(6)}, True)
        s.lay(flat(['....oooo.....', '..ooOOOoo....', '.ooOPPOOoo...', 'ooooOOOooooo.', 'oqqqqqqqqqqqo', '.qqqqqqqqqqq.'], round(x) - 6, 95, {'o': ('dep', 2), 'O': ('dep', 3), 'P': ('ve', 3), 'q': ('dep', 0)}), True)
    # ---- the arm with the lamp, behind the coat's edge
    if not deaf:
        lx = c - 24 + (sway * 1.4 if walk else -sway * 0.6)
        ly = y0 + 25 - (3 if hit else 0)
    # ---- the coat: a bell
    hem = 92 - y0
    bell = lambda j: 15.5 - 2.6 * math.sin(min(1, j / 20) * math.pi) + max(0, j - 20) * 0.27                                # noqa: E731
    pull = lambda j: sway * max(0, j - 18) / 14                                                                            # noqa: E731
    drape(s, 'ao', y0, hem, lambda j: c - bell(j) - pull(j) + (0 if j else 2), lambda j: c + bell(j) - pull(j) - (0 if j else 2),
          folds=[(0.14, 24, hem, 1), (0.17, 24, hem, 3), (0.34, 28, hem, 1), (0.37, 28, hem, 3), (0.5, 2, hem, 0), (0.53, 4, hem, 3), (0.68, 26, hem, 0), (0.72, 26, hem, 2), (0.86, 24, hem, 0)], hem=0)
    drape(s, 'lot', 92 - 3, 2, lambda j: c - bell(hem - 3) - pull(hem - 3), lambda j: c + bell(hem - 3) - pull(hem - 3), hem=0, top=False, seam=False)
    drape(s, 'kim', 92 - 4, 1, lambda j: c - bell(hem - 4) - pull(hem - 4), lambda j: c + bell(hem - 4) - pull(hem - 4), hem=0, top=False, seam=False)
    # belt and buckle
    drape(s, 'den', y0 + 19, 4, lambda j: c - bell(19) - 0.4, lambda j: c + bell(19) + 0.4, hem=1)
    s.lay(flat(['HGGGg', 'G...g', 'G...K', 'gKKKK'], c - 2, y0 + 19, {'H': ('kim', 4), 'G': ('kim', 3), 'g': ('kim', 2), 'K': ('kim', 1)}), False)
    for j in (4, 10, 16, 27, 34):                                  # two rows of buttons
        for q in (-5, 6):
            if 92 - (y0 + j) > 8 and not (q < 0 and j < 17):
                s.lay({(round(c + q + (0 if j < 19 else -pull(j)) + i), y0 + j + l): ('kim', 3 if i + l == 0 else 2 if i + l == 1 else 1) for i in (0, 1) for l in (0, 1)}, True)
    # ---- the sash: tickets, one after the other, with their holes
    n = 0
    a, b = (c - 11, y0 + 3), (c + 11, y0 + 24)
    steps = 34
    strip = {}
    for i in range(steps + 1):
        u = i / steps
        x, y = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + math.sin(u * math.pi) * 1.5
        for w in range(-3, 4):
            q = (math.floor(x + w * 0.62 + 0.5), math.floor(y - w * 0.72 + 0.5))
            strip[q] = ('ve', 0 if i % 7 == 6 else 3 if w > 0 else 2 if w > -3 else 1)
            if i % 7 == 3 and w == 0:
                strip[q] = ('lot', 1)
    s.lay(strip, True)
    # ---- the face that is not there, and the collar round it
    hx = c + (1 if not deaf else 0) + (1 if hit else 0)
    hy = y0 - 10 + (1 if deaf else 0)
    s.lay(blob(hx, hy, 11.5, 11, 'den', 1), True)
    s.lay({q: ('den', 0) for q in blob(hx + 0.5, hy + 0.5, 9.6, 9.4, 'den')}, False)
    for side in (-1, 1):                                           # two wings of the collar
        rows = 15
        out = {}
        for j in range(rows):
            u = j / (rows - 1)
            inner, outer = 11.0 - u * 9.4, 14.5 - u * 2.2 if j > 1 else 13.0
            for i in range(math.floor(inner + 0.5), math.floor(outer + 0.5) + 1):
                edge = i - inner < 1.4
                out[math.floor(c + side * i + 0.5), y0 - 11 + j] = ('lot', 3 if side < 0 else 2) if edge else ('ao', 3 if side < 0 and i - inner < 4 else 2 if side < 0 else 1)
        s.lay(out, True)
    s.lay(blob(c, y0 + 3.4, 2.6, 2.6, 'kim', 2), True)               # the clasp
    # ---- eyes: lights; wide before he strikes, shut while he holds his ears
    for side in (-1, 1):
        ex, ey = round(hx + side * 4.6 + 0.6), round(hy + 1)
        if deaf:
            s.lay({(ex + i, ey + j): ('mat', 1) for i, j in ((-2, 1), (-1, 0), (0, 0), (1, 0), (2, 1))}, False)
        else:
            big = wind and col > 6 or hit
            r = 2 if big else 1
            s.lay({(ex + i, ey + j): ('mat', 1) for i in range(-r - 1, r + 1) for j in range(-r - 1, r + 2) if not (i in (-r - 1, r) and j in (-r - 1, r + 1))}, False)
            s.lay({(ex + i, ey + j): ('mat', 3) for i in range(-r, r) for j in range(-r, r + 1)}, False)
            if not big:                                               # what runs down from them
                s.lay({(ex - 1, ey + 3 + j): ('mat', 0) for j in range(2 + (side > 0))}, False)
    # ---- the cap: too large, and it sits level whatever he does
    ty = hy - 25
    tilt = 1 if deaf else 0
    crown = [(12, 0), (16, 0), (18, 0), (19.5, 0), (20, 0), (20, 0), (19.5, 0), (18.5, 0), (17, 0), (15.5, 0)]
    out = {}
    for j, (w, _) in enumerate(crown):
        for x in range(math.floor(hx - w + 0.5), math.floor(hx + w + 0.5) + 1):
            u = (x - hx) / w
            n = 4 if j < 3 and -0.7 < u < -0.1 else 3 if u < -0.25 or j < 2 else 2 if u < 0.45 else 1
            if j > 7:
                n = max(0, n - 1)
            out[x, ty + j + (tilt if x > hx else 0)] = ('ao', n)
    s.lay(out, True)
    band = {(x, ty + 10 + j): ('lot', 3 if x < hx - 5 and j < 3 else 2 if x < hx + 6 else 1) for x in range(math.floor(hx - 14.5), math.floor(hx + 15.5)) for j in range(4)}
    s.lay(band, True)
    s.lay({(x, ty + 13): ('kim', 3 if x < hx else 1) for x in range(math.floor(hx - 14.5), math.floor(hx + 15.5))}, False)
    s.lay(blob(hx, ty + 8, 5, 5, 'kim', 2), True)
    s.lay(blob(hx, ty + 8, 1.7, 1.7, 'den', 0), False)
    s.lay({(round(hx) - 2, ty + 5): ('kim', 4), (round(hx) - 3, ty + 6): ('kim', 4)}, False)
    peak = {}
    for j, (w, up) in enumerate(((14.5, 0), (16, 0), (16.5, 0), (16, 1), (13, 1))):
        for x in range(math.floor(hx - w + 0.5), math.floor(hx + w + 0.5) + 1):
            peak[x, ty + 14 + j] = ('den', 4 if j == 1 and -0.7 < (x - hx) / w < -0.2 else 3 if j == 0 else 2 if j < 3 else 1)
    s.lay(peak, True)
    # ---- arms, and what they hold
    if deaf:                                                         # everything dropped, both hands over his ears
        for side in (-1, 1):
            sleeve(s, [(c + side * 15, y0 + 5), (c + side * 24, y0 + 1), (c + side * 17, hy + 5)], 2 if side < 0 else 1)
            epaulette(s, c + side * 15, y0 + 4, side)
            glove(s, c + side * 13.5, hy + 0.5)
        lamp(s, CX - 33, FOOT - 17)
        punch(s, CX + 27, FOOT - 3, 0, 5)
        return s
    sleeve(s, [(c - 16, y0 + 5), (c - 21, y0 + 14), (lx, ly - 4)], 2)
    epaulette(s, c - 15.5, y0 + 2, -1)
    lamp(s, lx, ly + 3)
    glove(s, lx, ly + 1)
    if walk:
        hand, a, wide = (c + 20 - sway * 0.8, y0 + 21), 74 + sway * 3, 3
        elbow = (c + 21, y0 + 14)
    elif wind:
        q = col - 6
        hand, a, wide = ((c + 26, y0 + 12), (c + 25, y0 - 2), (c + 20, y0 - 12))[q], (-14, -52, -96)[q], (8, 15, 22)[q]
        elbow = ((c + 22, y0 + 13), (c + 26, y0 + 8), (c + 27, y0 + 1))[q]
    else:
        q = col - 9
        hand, a, wide = ((c + 25, y0 + 8), (c + 24, y0 + 16))[q], (6, 34)[q], (1, 0)[q]
        elbow = (c + 20, y0 + 6)
    punch(s, hand[0], hand[1], a, wide)
    sleeve(s, [(c + 15, y0 + 5), elbow, hand], 1)
    epaulette(s, c + 15.5, y0 + 2, 1)
    glove(s, hand[0] + (1 if walk else 0), hand[1] + (2 if walk else 0))
    return s


def image(col):
    return soatve(col).image(PAINT)


if __name__ == '__main__':
    z = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    out = Image.new('RGBA', (W * 6, H * 2), '#5b6b7c')
    for q in range(12):
        out.alpha_composite(image(q), (W * (q % 6), H * (q // 6)))
    out.resize((out.width * z, out.height * z), 0).convert('RGB').save(sys.argv[1])
