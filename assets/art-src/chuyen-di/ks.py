"""Chuyến Bay 07, the whole guesthouse and what lies outside it (dist/hotel.js, dist/landing.js): furniture, doors, what hangs on the walls.
One function, one Easel, as in bay.py. 64 pixels are one cell of the floor; what is w cells wide is about w * 64 - 4 wide here.
How the same thing looks seven years later is not drawn here: explore-art.js lets it age."""
from math import cos, pi, sin

import numpy as np

from bay import *  # noqa: F401,F403
from bay import CHAR, CREAM, HONEY, HULL, LILAC, MINT, ROSE, SEA, _box, _knob, write, scrawl
from rig import *  # noqa: F401,F403
from rig import BRICK, EARTH, GOLD, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SKY, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD
from stuff import *  # noqa: F401,F403
from stuff import Easel, rnd, step

GRASS = Ramp('16301e 27512a 3f7a34 67a644 9ccb5e d4ea9a')
RUST = Ramp('2c1612 562a1c 8a4a2a b87444 dca46a f4d4a0')
GLASS = Ramp('1c3a4c 34687c 5a9aa8 94cccc c8ece4 f0fcf6')


def lie(e, w, y, t=5):
    e.lies([(4, y), (w / 2, y - 3), (w - 4, y), (w - 2, y + t), (w / 2, y + t + 3), (2, y + t)])


def slab(e, x, y, w, h, R, l, wood=False, **o):
    """A flat front; boards when it is of wood."""
    X, Y = e.X, e.Y
    tex = e.boards(X, Y, 13, 3 + int(x), vary=0.06) if wood else 0.05 * e.at(SOFT, X, Y, 9)
    e.put(e.rect(x, y, w, h), R, l, **{**dict(soft=1.6, form=0.16, fall=0.08, tex=tex, edge=1, cast=0.4), **o})


def top(e, x, y, w, h, R, l, wood=False):
    """The top of something, seen from above and in front."""
    e.put(e.poly([(x + 3, y), (x + w - 3, y), (x + w + 2, y + h), (x - 2, y + h)], False), R, l, soft=1.4, form=0.14, tex=e.boards(e.Y, e.X, 7, 2, vary=0.06) if wood else 0.04 * e.at(FINE, e.X, e.Y, 5), edge=1, cast=0.5)


def feet(e, x, w, y, R=WOOD, l=0.3):
    for q in (x + 4, x + w - 10):
        e.put(e.rect(q, y - 2, 6, 7), R, l, soft=0.8, form=0.4, edge=1, cast=0.3)


def bottle(e, x, y, h, R, l=0.6, cap=IRON):
    w = h * 0.22; e.put(e.poly([(x - w, y), (x - w, y - h * .6), (x - w * .4, y - h * .8), (x - w * .4, y - h), (x + w * .4, y - h), (x + w * .4, y - h * .8), (x + w, y - h * .6), (x + w, y)]), R, l, soft=1, form=0.5, edge=1, cast=0.3); e.put(e.rect(x - w * .5, y - h - 1, w, 2.6), cap, 0.5, soft=0.4, form=0.3, edge=0.8, cast=0)


def sheet(e, x, y, w, h, l=0.8, rot=0, lines=3, R=PAPER):
    e.spin(x + w / 2, y + h / 2, rot); e.put(e.rect(x, y, w, h), R, l, soft=0.8, form=0.1, edge=0.9, cast=0.35); e.spin()
    if lines and not rot: scrawl(e, x + 2, y + 3.4, w - 4, lines, '#4a4a6a', 0.8, max(2.6, (h - 4) / lines), int(x), 0.8)


# ==== What stands on the floor ===============================================================================
def dining():
    e = Easel(192, 88); lie(e, 192, 76)
    for x in (18, 166): e.put(e.poly([(x, 44), (x + 9, 44), (x + 7, 80), (x + 2, 80)], False), WOOD, 0.34, soft=1.4, form=0.4, edge=1, cast=0.3)
    slab(e, 8, 42, 176, 15, CREAM, 0.62); top(e, 4, 12, 184, 32, CREAM, 0.82)
    for k in range(12): e.wash(e.rect(8 + k * 15, 44, 7, 13), '#b8d8c8', 0.5, 1)
    for x in (30, 72, 114, 156):
        for y in (19, 36): e.put(e.ell(x, y, 8.4, 4.4), CREAM, 0.94, soft=1.4, form=0.3, edge=1, cast=0.4); e.put(e.ell(x, y - 0.6, 4.6, 2.2), SEA, 0.68, soft=1, form=0.2, edge=0.6, cast=0)
        e.line([(x + 11, 16), (x + 12, 22)], 1.2, '#7c8ea2'); e.line([(x + 11, 33), (x + 12, 39)], 1.2, '#7c8ea2'); sheet(e, x - 5, 25, 10, 5, 0.9, 0, 1)
    e.put(e.poly([(91, 26), (97, 26), (99, 14), (89, 14)], False), GLASS, 0.6, soft=1, form=0.5, edge=1, cast=0.4)
    for a in range(5): e.put(e.ell(94 + 5 * cos(a * 1.26), 9 + 3.6 * sin(a * 1.26), 3, 2.6), CREAM, 0.94, soft=0.8, form=0.3, edge=0.9, cast=0.2)
    return e


def stove():
    e = Easel(126, 98); lie(e, 126, 86); feet(e, 4, 118, 88, IRON); slab(e, 4, 40, 118, 48, IRON, 0.42); top(e, 3, 26, 120, 16, IRON, 0.62)
    for x in (12, 68): slab(e, x, 52, 46, 28, IRON, 0.30, form=-0.2, cast=0); e.put(e.rect(x + 8, 48, 30, 3), STEEL, 0.7, soft=0.6, form=0.5, edge=0.9, cast=0.4)
    for x in (22, 38, 78, 94): e.put(e.ell(x, 45, 2.4, 2.4), RED, 0.6, soft=0.6, form=0.4, edge=0.9)
    e.wash(e.rect(74, 58, 34, 16), '#ff9a3c', 0.55, 5)
    e.put(e.ell(34, 30, 24, 7), STEEL, 0.44, soft=1, edge=1); e.put(e.poly([(11, 9), (57, 9), (55, 31), (13, 31)]), STEEL, 0.62, soft=3, form=0.6, edge=1, cast=0.4); e.put(e.ell(34, 9, 23, 6), OCHRE, 0.44, soft=1, form=0.1, edge=1, cast=0)
    for x, y in ((24, 8), (34, 10), (43, 7)): e.put(e.ell(x, y, 3, 1.8), CREAM, 0.9, soft=0.5, edge=0.7, cast=0)
    for q in (6, 62): e.put(e.limb([(q, 15, 2), (q, 22, 2)]), STEEL, 0.4, soft=0.6, form=0.4, edge=1)
    e.put(e.poly([(76, 20), (104, 20), (102, 31), (78, 31)]), SOOT, 0.42, soft=2, form=0.5, edge=1, cast=0.4); e.put(e.limb([(103, 23, 2), (120, 18, 2)]), WOOD, 0.44, soft=0.8, form=0.5, edge=1)
    return e


def sink():
    e = Easel(126, 96); lie(e, 126, 84); _box(e, 5, 40, 116, 46, 0.62, 2, MINT); top(e, 3, 26, 120, 15, STEEL, 0.72)
    for x in (12, 66): slab(e, x, 48, 48, 32, MINT, 0.52, form=-0.2, cast=0.2); _knob(e, x + (42 if x < 30 else 6), 62, 2)
    e.put(e.poly([(14, 29), (60, 29), (62, 39), (12, 39)], False), STEEL, 0.34, soft=1.6, form=-0.3, edge=1, cast=0); e.put(e.limb([(36, 28, 2.4), (36, 12, 2.2), (46, 10, 2), (47, 20, 1.8)]), STEEL, 0.72, soft=1, form=0.6, edge=1, cast=0.4)
    for i in range(7): e.put(e.poly([(70 + i * 7, 22), (77 + i * 7, 22), (76 + i * 7, 32), (71 + i * 7, 32)]), CREAM, 0.88, soft=1, form=0.5, edge=1, cast=0.3); e.line([(71 + i * 7, 27), (76 + i * 7, 27)], 1, '#4f9384')
    return e


def shelf(k=0):
    """One cell wide: jars and tins (0)."""
    e = Easel(62, 104); X, Y = e.X, e.Y; lie(e, 62, 92); slab(e, 5, 8, 52, 86, WOOD, 0.30, True); top(e, 4, 3, 54, 7, WOOD, 0.56, True)
    e.put(e.rect(9, 13, 44, 78), SOOT, 0.16, soft=3, form=0, edge=0.9, cast=0)
    for j, y in enumerate((36, 62, 88)):
        e.put(e.rect(8, y, 46, 4), WOOD, 0.52, soft=0.8, form=0.4, edge=1, cast=0.5)
        for i in range(4):
            x = 14.5 + i * 11; R = (OCHRE, BRICK, JADE, CREAM, SKY, ROSE)[(i * 2 + j * 3) % 6]; h = 14 + 5 * rnd(i, j, 4)
            if (i + j) % 3: e.put(e.rect(x - 4.4, y - h, 8.8, h), R, 0.60, soft=1.4, form=0.5, edge=1, cast=0.3); e.put(e.rect(x - 4.8, y - h - 2.4, 9.6, 3.2), IRON, 0.5, soft=0.6, form=0.4, edge=0.9, cast=0.2); e.wash(e.rect(x - 3.4, y - h * .62, 6.8, 4.4), '#f6eedc', 0.9, 0.2)
            else: bottle(e, x, y, h + 4, R)
    return e


def bookshelf():
    e = Easel(126, 112); lie(e, 126, 100); slab(e, 4, 8, 118, 94, WOOD, 0.32, True); top(e, 3, 3, 120, 7, WOOD, 0.58, True); e.put(e.rect(9, 13, 108, 86), SOOT, 0.16, soft=3, form=0, edge=0.9, cast=0)
    for j, y in enumerate((40, 68, 96)):
        x, i = 11.0, 0
        while x < 108:
            w = 4 + 4 * rnd(i, j, 7); h = 17 + 7 * rnd(i, j, 8); R = (WINE, NAVY, JADE, OCHRE, PLUM, BRICK, TEAL)[int(rnd(i, j, 9) * 6.99)]
            if rnd(i, j, 10) > 0.9: x += 7
            e.put(e.rect(x, y - h, w, h), R, 0.52, soft=0.7, form=0.4, edge=0.95, cast=0.3); e.wash(e.rect(x + 1, y - h * .74, w - 2, 1.6), '#f0c86a', 0.9, 0.2); x += w + 0.5; i += 1
        e.put(e.rect(8, y, 110, 4), WOOD, 0.54, soft=0.8, form=0.4, edge=1, cast=0.5)
    return e


def desk():
    e = Easel(126, 88); lie(e, 126, 76); slab(e, 6, 36, 114, 42, WOOD, 0.42, True); top(e, 3, 17, 120, 21, WOOD, 0.62, True)
    for x in (12, 84):
        for y in (42, 60): slab(e, x, y, 30, 15, WOOD, 0.52, form=0.26); _knob(e, x + 15, y + 7.4)
    e.put(e.rect(46, 42, 34, 36), SOOT, 0.14, soft=2, form=0, edge=0.8, cast=0); sheet(e, 42, 20, 26, 15, 0.86, 0, 3); sheet(e, 70, 21, 18, 13, 0.74, -9)
    e.put(e.ell(100, 33, 9, 3), GOLD, 0.44, soft=1, form=0.4, edge=1, cast=0.4); e.put(e.limb([(100, 32, 1.8), (100, 18, 1.6)]), GOLD, 0.54, soft=0.8, form=0.5, edge=1); e.put(e.poly([(87, 18), (113, 18), (106, 5), (94, 5)], False), JADE, 0.52, soft=1.6, form=0.4, edge=1, cast=0.4); e.wash(e.rect(90, 18, 20, 2), '#fff0b0', 0.9, 0.6)
    e.put(e.rect(16, 23, 12, 9), IRON, 0.4, soft=1, form=0.4, edge=1, cast=0.3); e.line([(20, 23), (18, 14)], 1.6, '#c83a2e'); e.line([(24, 23), (27, 13)], 1.6, '#3a86cc')
    return e


def press():
    """A small hand press for cards and letters."""
    e = Easel(126, 104); lie(e, 126, 92); feet(e, 8, 110, 92, IRON); slab(e, 8, 58, 110, 34, IRON, 0.40); top(e, 6, 46, 114, 14, IRON, 0.58)
    for x in (22, 88): slab(e, x, 14, 14, 38, IRON, 0.46, form=0.4)
    slab(e, 18, 8, 88, 11, IRON, 0.54, form=0.4); e.put(e.limb([(62, 18, 5), (62, 34, 5)]), STEEL, 0.62, soft=1, form=0.6, edge=1, cast=0.4); slab(e, 40, 32, 44, 8, STEEL, 0.6, form=0.4); slab(e, 38, 44, 48, 6, WINE, 0.4)
    e.put(e.ell(110, 28, 13, 13), IRON, 0.44, soft=2, form=0.5, edge=1, cast=0.4); e.put(e.ell(110, 28, 8, 8), SOOT, 0.2, soft=1, form=0, edge=0.8, cast=0); e.line([(99, 28), (121, 28)], 2, '#7c8ea2'); e.line([(110, 17), (110, 39)], 2, '#7c8ea2')
    for k in range(3): sheet(e, 10 + k * 1.4, 50 - k * 2.4, 22, 7, 0.86, 0, 0)
    write(e, 63, 74, 'MÁY IN', 9, '#d8c8a0', 0.7); return e


def tapes(still=False):
    """Two reels and a horn (or, for the greenhouse, glass bulbs and a copper pot)."""
    e = Easel(126, 98); lie(e, 126, 86); feet(e, 5, 116, 88)
    if still:
        slab(e, 5, 46, 116, 40, WOOD, 0.42, True); top(e, 3, 32, 120, 16, WOOD, 0.58, True); e.put(e.ell(30, 28, 19, 15), GOLD, 0.44, soft=4, form=0.6, edge=1, cast=0.5); e.put(e.limb([(30, 14, 4), (30, 6, 3), (58, 5, 2.4), (72, 22, 2)]), GOLD, 0.58, soft=1, form=0.6, edge=1, cast=0.4)
        for x, R in ((76, GLASS), (100, LILAC)): e.put(e.poly([(x - 10, 38), (x - 8, 28), (x - 3, 22), (x - 3, 13), (x + 3, 13), (x + 3, 22), (x + 8, 28), (x + 10, 38)]), R, 0.72, soft=2, form=0.5, edge=1, cast=0.4); e.wash(e.rect(x - 7, 31, 14, 6), '#fff6dc', 0.7, 1)
        for x in (18, 30, 42): e.put(e.poly([(x - 4, 46), (x, 38), (x + 4, 46)]), OCHRE, 0.76, soft=1, edge=0.7, cast=0)
        return e
    slab(e, 5, 20, 116, 66, TEAL, 0.38); top(e, 3, 10, 120, 12, TEAL, 0.58)
    for x in (32, 82):
        e.put(e.ell(x, 40, 17, 17), SOOT, 0.30, soft=2, form=0.3, edge=1, cast=0.4); e.put(e.ell(x, 40, 12, 12), CREAM, 0.62, soft=1.2, form=0.3, edge=0.9, cast=0.2)
        for a in range(3): e.put(e.ell(x + 7 * cos(a * 2.09), 40 + 7 * sin(a * 2.09), 2.8, 2.8), SOOT, 0.2, soft=0.6, edge=0.7, cast=0)
        e.put(e.ell(x, 40, 2.6, 2.6), GOLD, 0.6, soft=0.6, form=0.4, edge=0.9)
    e.line([(32, 57), (44, 64), (70, 64), (82, 57)], 1.4, '#7a4a2a')
    for k in range(5): e.put(e.ell(30 + k * 13, 75, 3, 3), (RED, CREAM, CREAM, CREAM, JADE)[k], 0.6, soft=0.7, form=0.4, edge=0.9)
    slab(e, 103, 28, 13, 24, SOOT, 0.3, form=0); e.line([(109, 48), (106, 34)], 1.4, '#ffb45a'); return e


def boiler():
    e = Easel(126, 118); X, Y = e.X, e.Y; lie(e, 126, 106); e.put(e.poly([(10, 24), (22, 10), (90, 10), (102, 24), (102, 104, 1), (10, 104, 1)]), RUST, 0.46, soft=8, form=0.6, tex=0.08 * e.at(SOFT, X, Y, 9), edge=1, cast=0.4)
    for y in (26, 84):
        e.put(e.rect(9, y, 94, 5), IRON, 0.42, soft=0.8, form=0.4, edge=1, cast=0.4)
        for x in range(16, 100, 14): e.put(e.ell(x, y + 2.4, 1.6, 1.6), STEEL, 0.66, soft=0.5, form=0.4, edge=0.8)
    e.put(e.rect(34, 46, 44, 32), IRON, 0.34, soft=1.6, form=0.4, edge=1, cast=0.5); hole = e.rect(39, 51, 34, 22); e.put(hole, SOOT, 0.1, soft=1, form=0, cast=0)
    e.wash(hole, '#ff7a2c', 0.7, 3); e.wash(e.ell(56, 66, 11, 6), '#ffd76a', 0.9, 2, hole)
    for x in (46, 55, 64): e.line([(x, 51), (x, 73)], 1.8, '#1b171d')
    e.put(e.limb([(94, 18, 6), (112, 14, 6), (114, 0, 6)]), IRON, 0.46, soft=2, form=0.6, edge=1, cast=0.4); e.put(e.ell(56, 36, 6, 6), CREAM, 0.8, soft=1, form=0.2, edge=1, cast=0.3); e.line([(56, 36), (59.4, 33)], 1.2, '#c83a2e')
    pts = [(20, 60), (17, 54), (22, 50), (26, 54), (24, 62), (28, 70), (22, 76)]; e.line(pts, 2.2, '#8fd46a', 0.9); e.line([(18, 53), (14, 51)], 1.6, '#ff8a3c'); return e


def generator():
    e = Easel(126, 100); lie(e, 126, 88); slab(e, 4, 80, 118, 9, WOOD, 0.4, True); e.put(e.poly([(10, 34), (18, 26), (72, 26), (80, 34), (80, 80, 1), (10, 80, 1)]), JADE, 0.40, soft=4, form=0.5, edge=1, cast=0.5)
    for x in range(20, 72, 9): e.put(e.rect(x, 38, 4, 32), JADE, 0.24, soft=0.8, form=-0.2, edge=0.8, cast=0)
    e.put(e.poly([(80, 42), (108, 42), (112, 50), (112, 72), (108, 80), (80, 80)]), IRON, 0.46, soft=3, form=0.5, edge=1, cast=0.4); e.put(e.ell(110, 61, 8, 11), IRON, 0.34, soft=1.6, form=0.4, edge=1, cast=0.3); e.put(e.ell(111, 61, 3, 3.6), STEEL, 0.7, soft=0.7, form=0.4, edge=0.9)
    e.put(e.limb([(30, 26, 4), (30, 10, 4), (22, 6, 3.6)]), RUST, 0.44, soft=1.4, form=0.6, edge=1, cast=0.4); slab(e, 46, 12, 28, 15, IRON, 0.5); 
    for x, c in ((52, '#c83a2e'), (60, '#ffd76a'), (68, '#7cba5a')): e.wash(e.ell(x, 19, 2.6, 2.6), c, 1, 0.3)
    write(e, 45, 75, '220 V', 7, '#f0e4b0', 0.9); return e


def _case(e, x, y, w, h, R, l):
    slab(e, x, y - h, w, h, R, l, form=0.34); e.put(e.rect(x + w * .36, y - h - 4, w * .28, 4), LEATH, 0.36, soft=0.7, form=0.4, edge=1, cast=0.2)
    for q in (0.2, 0.74): e.put(e.rect(x + w * q, y - h, 2.8, h), GOLD, 0.48, soft=0.5, form=0.3, edge=0.8, cast=0)
    e.put(e.rect(x + w * .42, y - h * .5, 8, 5), PAPER, 0.82, soft=0.5, edge=0.8, cast=0.2)


CASES = ((WINE, 0.5), (NAVY, 0.52), (JADE, 0.46), (LEATH, 0.5), (OCHRE, 0.52), (PLUM, 0.5), (TEAL, 0.5))


def rack():
    """An iron shelf with cases on it."""
    e = Easel(128, 116); lie(e, 128, 104)
    for x in (4, 61, 118): e.put(e.rect(x, 6, 5, 102), IRON, 0.44, soft=0.8, form=0.5, edge=1, cast=0.3)
    for j, y in enumerate((52, 100)):
        x, i = 11, 0
        while x < 98:
            w = 24 + 12 * rnd(i, j, 21); h = 20 + 15 * rnd(i, j, 22); R, l = CASES[int(rnd(i, j, 23) * 6.99)]; w = min(w, 117 - x)
            _case(e, x, y, w, h, R, l); x += w + 2; i += 1
        e.put(e.rect(3, y, 121, 5), IRON, 0.56, soft=0.8, form=0.4, edge=1, cast=0.5)
    return e


def heap():
    """Cases left standing on top of each other."""
    e = Easel(128, 88); lie(e, 128, 76)
    for x, y, w, h, k in ((8, 78, 44, 32, 0), (54, 78, 36, 26, 4), (92, 78, 30, 38, 1), (14, 46, 34, 22, 2), (56, 52, 30, 20, 5), (20, 24, 24, 14, 3)): _case(e, x, y, w, h, *CASES[k])
    return e


def trays():
    e = Easel(126, 78); lie(e, 126, 66); feet(e, 5, 116, 68); slab(e, 5, 40, 116, 27, WOOD, 0.40, True); top(e, 3, 14, 120, 28, WOOD, 0.58, True)
    for x, R, t in ((10, OCHRE, 'HIỆN'), (47, SKY, 'DỪNG'), (84, ROSE, 'HÃM')):
        e.put(e.poly([(x, 17), (x + 32, 17), (x + 34, 37), (x - 2, 37)]), CREAM, 0.76, soft=1, form=0.3, edge=1, cast=0.5); e.put(e.poly([(x + 3, 20), (x + 29, 20), (x + 30, 33), (x + 2, 33)]), R, 0.6, soft=1.4, form=0, edge=0.8, cast=0); e.line([(x + 6, 23), (x + 16, 22.4)], 1.4, '#ffffff', 0.7); write(e, x + 16, 50, t, 7.4, '#f6e4b0')
    sheet(e, 56, 22, 13, 9, 0.9, 8); return e


def bed_of_plants():
    e = Easel(126, 78); lie(e, 126, 66); slab(e, 3, 38, 120, 30, WOOD, 0.42, True); e.put(e.poly([(6, 26), (120, 26), (123, 40), (3, 40)], False), EARTH, 0.34, soft=1.6, form=0.1, tex=0.14 * e.at(FINE, e.X, e.Y, 5), edge=1, cast=0.4)
    for i in range(9):
        x, h = 12 + i * 12.6, 17 + 8 * rnd(i, 2, 5); e.line([(x, 34), (x + 1, 34 - h)], 1.6, '#3f7a34')
        for k in range(4): s = 1 if k % 2 else -1; e.put(e.poly([(x, 32 - k * h / 4), (x + s * 8, 28 - k * h / 4), (x + s * 7, 33 - k * h / 4)]), GRASS, 0.5 + 0.06 * k, soft=1, form=0.3, edge=0.95, cast=0.3)
        for a in range(4): e.put(e.ell(x + 3 * cos(a * 1.6), 33 - h - 2 + 2.4 * sin(a * 1.6), 2.2, 2), CREAM, 0.94, soft=0.6, edge=0.8, cast=0.1)
    return e


def sofa(stone=False):
    e = Easel(126, 82); lie(e, 126, 70)
    if stone:
        for x in (14, 92): slab(e, x, 48, 20, 25, STONEG, 0.42)
        slab(e, 4, 40, 118, 13, STONEG, 0.56); slab(e, 8, 12, 110, 24, STONEG, 0.5)
        for i in range(15): e.line([(14 + i * 6.6, 17), (14 + i * 6.6, 30)], 1, '#4c5a72', 0.7)
        return e
    feet(e, 8, 110, 72); e.put(e.poly([(8, 14), (18, 5), (108, 5), (118, 14), (118, 50), (8, 50)]), WINE, 0.44, soft=5, form=0.5, edge=1, cast=0.4)
    for x in (24, 44, 64, 84, 104): e.put(e.ell(x, 24, 1.8, 1.8), GOLD, 0.5, soft=0.6, form=0.4, edge=0.9)
    slab(e, 14, 38, 48, 15, WINE, 0.60, form=0.5, soft=4); slab(e, 64, 38, 48, 15, WINE, 0.60, form=0.5, soft=4); slab(e, 10, 53, 106, 17, WINE, 0.38)
    for x in (4, 106): e.put(e.poly([(x, 34), (x + 4, 28), (x + 13, 28), (x + 17, 34), (x + 17, 72), (x, 72)]), WINE, 0.54, soft=3.4, form=0.5, edge=1, cast=0.4)
    e.put(e.poly([(26, 26), (42, 22), (47, 37), (30, 41)]), HONEY, 0.66, soft=3, form=0.5, edge=1, cast=0.4); return e


def silver():
    """Bags of money nobody ever opened."""
    e = Easel(126, 84); lie(e, 126, 72)
    for k, (x, y, r) in enumerate(((20, 56, 15), (48, 58, 16), (78, 57, 16), (106, 57, 14), (34, 36, 14), (63, 34, 15), (92, 36, 14), (50, 17, 12), (77, 16, 12))[::-1]):
        e.put(e.poly([(x - r, y + r * .5), (x - r * .8, y - r * .4), (x - r * .24, y - r * .8), (x + r * .24, y - r * .8), (x + r * .8, y - r * .4), (x + r, y + r * .5), (x + r * .6, y + r * .9), (x - r * .6, y + r * .9)]), LINEN, 0.56 + 0.04 * (k % 3), soft=4, form=0.55, edge=1, cast=0.5)
        e.put(e.poly([(x - r * .4, y - r * 1.2), (x + r * .4, y - r * 1.2), (x + r * .2, y - r * .74), (x - r * .2, y - r * .74)]), LINEN, 0.66, soft=1, form=0.4, edge=1, cast=0.2); e.line([(x - r * .3, y - r * .74), (x + r * .3, y - r * .74)], 1.8, '#8a3a2a'); e.wash(e.ell(x, y + 1, r * .34, r * .34), '#8a3a2a', 0.75, 0.4)
    return e


def flowerbush():
    e = Easel(126, 118); lie(e, 126, 104); e.put(e.limb([(63, 108, 6), (61, 80, 5), (64, 54, 4)]), WOOD, 0.44, soft=1.4, form=0.5, edge=1, cast=0.4)
    for x, y, r in ((36, 62, 24), (90, 62, 24), (63, 72, 22), (46, 38, 24), (82, 38, 24), (63, 22, 20)): e.put(e.ell(x, y, r, r * .86), GRASS, 0.46, soft=8, form=0.5, tex=0.14 * e.at(FINE, e.X, e.Y, 6), edge=1, cast=0.4)
    for i in range(34):
        x, y = 16 + 94 * rnd(i, 1, 31), 8 + 72 * rnd(i, 2, 31)
        if ((x - 63) / 48) ** 2 + ((y - 44) / 40) ** 2 < 1:
            for a in range(4): e.put(e.ell(x + 2.6 * cos(a * 1.6), y + 2.2 * sin(a * 1.6), 2, 1.8), CREAM, 0.94, soft=0.5, edge=0.7, cast=0.15)
    return e


def oldtree():
    """The same tree after a very long seven years: roots like hands over the ground."""
    e = Easel(190, 200); e.lies([(10, 176), (95, 168), (180, 176), (184, 188), (95, 196), (6, 188)])
    for pts in ([(80, 160, 10), (50, 176, 7), (14, 184, 3)], [(110, 160, 10), (144, 174, 7), (178, 184, 3)], [(90, 164, 9), (76, 186, 6), (52, 194, 3)], [(102, 164, 9), (120, 186, 6), (146, 193, 3)]): e.put(e.limb(pts), WOOD, 0.36, soft=2, form=0.6, tex=0.10 * e.at(SOFT, e.X, e.Y, 7), edge=1, cast=0.4)
    e.put(e.poly([(74, 168), (80, 120), (72, 80), (118, 80), (110, 120), (118, 168)]), WOOD, 0.40, soft=6, form=0.55, tex=0.13 * e.at(SOFT, e.X * 2.4, e.Y, 9), edge=1, cast=0.4); e.put(e.ell(96, 126, 7, 11), SOOT, 0.16, soft=2, form=0, edge=0.9, cast=0)
    for x, y, r in ((40, 78, 34), (150, 78, 34), (95, 84, 34), (62, 44, 38), (128, 44, 38), (95, 26, 30)): e.put(e.ell(x, y, r, r * .82), GRASS, 0.36, soft=12, form=0.5, tex=0.16 * e.at(FINE, e.X, e.Y, 7), edge=1, cast=0.4)
    for i in range(70):
        x, y = 8 + 174 * rnd(i, 1, 33), 6 + 104 * rnd(i, 2, 33)
        if ((x - 95) / 80) ** 2 + ((y - 56) / 52) ** 2 < 1:
            for a in range(4): e.put(e.ell(x + 2.8 * cos(a * 1.6), y + 2.4 * sin(a * 1.6), 2.2, 2), CREAM, 0.92, soft=0.5, edge=0.7, cast=0.15)
    return e


def counter():
    e = Easel(190, 88); lie(e, 190, 76); slab(e, 5, 32, 180, 46, WOOD, 0.40, True); top(e, 2, 14, 186, 20, WOOD, 0.64, True)
    for x in (12, 72, 132): slab(e, x, 40, 48, 32, WOOD, 0.50, form=-0.24, cast=0.2)
    for dx, r in ((-9, 4), (0, 6), (9, 4)): e.wash(e.ell(96 + dx, 56 - r * .3, r, r * .8), '#f0c86a', 0.95, 0.3)
    e.wash(e.rect(82, 57, 28, 3), '#f0c86a', 0.95, 0.3); sheet(e, 24, 16, 22, 14, 0.86, 0, 3); e.put(e.rect(140, 6, 26, 20), WOOD, 0.36, soft=1, form=0.3, edge=1, cast=0.4)
    for i in range(3):
        for j in range(2): e.put(e.rect(142.5 + i * 7.6, 8 + j * 9, 6, 7), SOOT, 0.24, soft=0.6, edge=0.6, cast=0)
    return e


def locker(n):
    e = Easel(62, 108); lie(e, 62, 96); slab(e, 4, 6, 54, 92, STEEL, 0.46); top(e, 3, 2, 56, 6, STEEL, 0.66); slab(e, 9, 12, 44, 82, HULL if n == 2 else SKY, 0.52 if n == 2 else 0.44, form=0.2)
    for y in (20, 24, 28): e.put(e.rect(18, y, 26, 2), SOOT, 0.2, soft=0.4, edge=0.5, cast=0)
    e.put(e.rect(22, 38, 18, 13), GOLD, 0.54, soft=0.8, form=0.4, edge=1, cast=0.4); write(e, 31, 44.4, str(n), 10, '#3a2016'); e.put(e.rect(44, 54, 5, 14), STEEL, 0.72, soft=0.7, form=0.5, edge=1, cast=0.4)
    if n == 1: e.put(e.ell(46, 74, 4.4, 5), IRON, 0.36, soft=1, form=0.5, edge=1, cast=0.4); e.line([(46, 73), (46, 77)], 1.4, '#0c0a10')
    return e


def washer(run):
    e = Easel(62, 84); lie(e, 62, 72); slab(e, 4, 14, 54, 60, CREAM, 0.76); top(e, 3, 7, 56, 9, CREAM, 0.9); e.put(e.ell(31, 47, 18, 18), STEEL, 0.62, soft=2, form=0.5, edge=1, cast=0.4); hole = e.ell(31, 47, 13.4, 13.4); e.put(hole, SEA if run else SOOT, 0.42 if run else 0.2, soft=3, form=-0.3, edge=1, cast=0)
    if run:
        e.wash(e.poly([(18, 52), (26, 46), (34, 52), (44, 44), (44, 62), (18, 62)]), '#e2f5f8', 0.8, 1, hole); e.put(e.limb([(24, 42, 3), (32, 38, 3), (38, 43, 3)]), PLUM, 0.44, soft=1, edge=0.8, cast=0); e.line([(35, 52), (39, 54)], 2, '#ffd76a'); e.line([(39, 54), (39, 57)], 1.4, '#ffd76a')
    for x, R in ((12, RED if run else IRON), (20, IRON), (28, IRON)): e.put(e.ell(x, 21, 2.4, 2.4), R, 0.6, soft=0.6, form=0.4, edge=0.9)
    slab(e, 38, 18, 15, 6, SOOT, 0.3, form=0); write(e, 45.6, 21, '18:06' if run else '', 4.6, '#8df2a0'); return e


def sewing():
    e = Easel(62, 86); lie(e, 62, 74); e.put(e.poly([(10, 48), (15, 48), (19, 78), (12, 78)], False), IRON, 0.4, soft=0.8, form=0.4, edge=1); e.put(e.poly([(48, 48), (53, 48), (50, 78), (43, 78)], False), IRON, 0.4, soft=0.8, form=0.4, edge=1)
    e.put(e.rect(16, 68, 30, 4), IRON, 0.5, soft=0.7, form=0.4, edge=1, cast=0.3); slab(e, 4, 42, 54, 8, WOOD, 0.46, True); top(e, 2, 32, 58, 12, WOOD, 0.62, True)
    e.put(e.poly([(10, 34), (10, 12), (48, 12), (52, 18), (52, 34), (42, 34), (42, 22), (20, 22), (18, 34)]), SOOT, 0.36, soft=2, form=0.5, edge=1, cast=0.5); e.wash(e.rect(22, 15, 18, 2), '#ffd76a', 0.9, 0.3); e.put(e.ell(55, 22, 6, 7), STEEL, 0.62, soft=1, form=0.5, edge=1, cast=0.3); e.line([(14, 33), (14, 38)], 1.4, '#d8e4e4')
    e.put(e.ell(30, 10, 4, 3), ROSE, 0.6, soft=0.8, form=0.4, edge=1, cast=0.2); bottle(e, 30, 40, 11, GLASS, 0.7); return e


def icebox():
    e = Easel(62, 108); lie(e, 62, 96); slab(e, 3, 6, 56, 92, HULL, 0.66, form=0.3, soft=3); slab(e, 8, 11, 46, 36, HULL, 0.8, form=0.24); slab(e, 8, 51, 46, 42, HULL, 0.76, form=0.24)
    for y, h in ((20, 16), (58, 18)): e.put(e.rect(12, y, 4, h), STEEL, 0.7, soft=0.8, form=0.6, edge=1, cast=0.5)
    e.wash(e.rect(8, 88, 46, 5), '#e8fbff', 0.9, 1.6); sheet(e, 28, 18, 16, 12, 0.94, 4, 0); e.line([(31, 22), (36, 27), (42, 20)], 1.4, '#c83a2e'); return e


def ice():
    e = Easel(66, 66); lie(e, 66, 54); e.put(e.poly([(6, 18), (20, 8), (56, 10), (62, 22), (58, 56), (8, 58)]), SKY, 0.70, soft=6, form=0.4, tex=0.10 * e.at(SOFT, e.X, e.Y, 12), edge=1, cast=0.4); e.wash(e.poly([(12, 19), (22, 12), (54, 14), (57, 22), (14, 25)]), '#f4fdff', 0.75, 1.5)
    e.put(e.ell(26, 38, 5, 5), RUST, 0.6, soft=0.9, form=0.5, edge=1, cast=0); e.wash(e.ell(26, 38, 2, 2), '#a0dcf0', 1, 0.3); e.line([(31, 38), (46, 38)], 2.6, '#8a4a2a'); e.line([(42, 38), (42, 43)], 2, '#8a4a2a'); e.line([(46, 38), (46, 43)], 2, '#8a4a2a')
    e.wash(e.rect(8, 28, 50, 26), '#c8f0fa', 0.34, 3); e.line([(12, 48), (20, 30)], 1.6, '#ffffff', 0.8); e.line([(48, 50), (53, 32)], 1.4, '#ffffff', 0.7); return e


def safe():
    e = Easel(62, 74); lie(e, 62, 62); feet(e, 5, 52, 64, IRON); slab(e, 3, 8, 56, 56, IRON, 0.42, form=0.4, soft=3); top(e, 3, 3, 56, 7, IRON, 0.6); slab(e, 9, 15, 44, 43, IRON, 0.54, form=0.3)
    e.put(e.ell(27, 36, 10, 10), STEEL, 0.70, soft=1.6, form=0.5, edge=1, cast=0.5)
    for a in range(12): e.line([(27 + 7 * cos(a * pi / 6), 36 + 7 * sin(a * pi / 6)), (27 + 9 * cos(a * pi / 6), 36 + 9 * sin(a * pi / 6))], 0.8, '#1b171d')
    e.put(e.ell(27, 36, 3.6, 3.6), IRON, 0.4, soft=0.8, form=0.5, edge=1, cast=0.3); e.put(e.rect(43, 28, 4, 17), GOLD, 0.56, soft=0.7, form=0.5, edge=1, cast=0.4); return e


def drum(oil):
    e = Easel(62, 78); lie(e, 62, 66); e.put(e.poly([(8, 14), (54, 14), (54, 66), (44, 71), (18, 71), (8, 66)]), RED if oil else SEA, 0.42, soft=6, form=0.6, tex=0.05 * e.at(SOFT, e.X, e.Y, 8), edge=1, cast=0.4)
    for y in (30, 50): e.put(e.rect(7, y, 48, 3.4), RED if oil else SEA, 0.56, soft=0.8, form=0.5, edge=0.9, cast=0.4)
    e.put(e.ell(31, 13, 23, 7), RED if oil else SKY, 0.58, soft=1.6, form=0.3, edge=1, cast=0)
    if oil: e.put(e.ell(40, 12, 4, 2.2), IRON, 0.4, soft=0.6, form=0.4, edge=1, cast=0.2); write(e, 31, 42, 'DẦU', 10, '#f6e4b0')
    else: e.wash(e.ell(31, 13, 19, 5), '#3a86cc', 0.9, 1); e.line([(20, 12), (36, 11)], 1.4, '#dcf6f8')
    return e


def grave():
    e = Easel(74, 74); e.put(e.poly([(6, 60), (20, 48), (54, 48), (68, 60), (60, 70), (14, 70)]), EARTH, 0.44, soft=5, form=0.4, tex=0.12 * e.at(FINE, e.X, e.Y, 5), edge=1, cast=0.4)
    e.put(e.poly([(22, 52), (22, 24), (28, 14), (44, 14), (50, 24), (50, 52)]), STONEG, 0.62, soft=3, form=0.4, tex=0.06 * e.at(SOFT, e.X, e.Y, 7), edge=1, cast=0.5); write(e, 36, 28, 'NA', 11, '#3a3f56'); write(e, 36, 40, '7 . 7', 7, '#3a3f56', 0.85)
    e.line([(59, 64), (59, 30)], 1.8, '#8a5a34')
    for a, c in enumerate(('#e8584a', '#ffd76a', '#58b4e4', '#7cba5a')):
        q = a * pi / 2 + 0.4; e.put(e.poly([(59, 28), (59 + 11 * cos(q), 28 + 11 * sin(q)), (59 + 9 * cos(q + 0.8), 28 + 9 * sin(q + 0.8))]), (RED, GOLD, SKY, JADE)[a], 0.66, soft=1, form=0.3, edge=1, cast=0.2)
    e.put(e.ell(59, 28, 1.8, 1.8), CREAM, 0.9, soft=0.5, edge=0.9)
    for x, y in ((14, 62), (24, 66), (44, 66)): e.put(e.ell(x, y, 2.4, 2), CREAM, 0.94, soft=0.5, edge=0.8, cast=0.2)
    return e


def swing():
    e = Easel(74, 104); lie(e, 74, 92)
    for q in (-1, 1):
        x = 37 + q * 28; e.put(e.limb([(x + q * 5, 98, 2.6), (x, 10, 2.6)]), BRICK, 0.5, soft=1, form=0.5, edge=1, cast=0.4)
    e.put(e.limb([(6, 10, 3), (68, 10, 3)]), BRICK, 0.6, soft=1, form=0.5, edge=1, cast=0.5)
    for x in (26, 48): e.line([(x, 12), (x, 74)], 1.6, '#c8a878')
    slab(e, 21, 72, 32, 6, WOOD, 0.58, True); return e


def lampbox():
    e = Easel(50, 72); lie(e, 50, 60); slab(e, 6, 44, 38, 20, WOOD, 0.44, True); e.put(e.poly([(15, 42), (35, 42), (33, 18), (17, 18)]), GLOW, 0.7, soft=2, form=0.2, edge=1, cast=0.3); e.put(e.rect(13, 40, 24, 5), IRON, 0.44, soft=0.8, form=0.4, edge=1, cast=0.3); e.put(e.poly([(15, 19), (35, 19), (29, 9), (21, 9)]), IRON, 0.5, soft=1, form=0.5, edge=1, cast=0.3); e.line([(19, 10), (19, 3), (31, 3), (31, 10)], 1.6, '#2a3044')
    e.wash(e.ell(25, 33, 3, 6), '#fffbe6', 1, 1); return e


def chair():
    e = Easel(46, 62); lie(e, 46, 50)
    for x in (9, 33): e.put(e.rect(x, 34, 4, 22), WOOD, 0.36, soft=0.7, form=0.4, edge=1, cast=0.2)
    e.put(e.poly([(8, 30), (38, 30), (41, 41), (5, 41)], False), WINE, 0.54, soft=2, form=0.4, edge=1, cast=0.5)
    for x in (9, 33): e.put(e.rect(x, 4, 4, 28), WOOD, 0.5, soft=0.7, form=0.4, edge=1, cast=0.3)
    e.put(e.rect(8, 5, 30, 8), WOOD, 0.58, soft=1, form=0.4, edge=1, cast=0.4); e.put(e.rect(11, 18, 24, 4), WOOD, 0.5, soft=0.7, form=0.4, edge=1, cast=0.3); return e


def smallchair():
    e = Easel(40, 58); lie(e, 40, 46)
    for x in (8, 28): e.put(e.rect(x, 36, 4, 16), WOOD, 0.4, soft=0.7, form=0.4, edge=1)
    for k, R in enumerate((JADE, WINE, NAVY)): e.put(e.rect(7 + k, 30 - k * 4, 26 - k * 2, 5), R, 0.56, soft=0.7, form=0.4, edge=1, cast=0.3)
    for x in (8, 28): e.put(e.rect(x, 6, 4, 24), OCHRE, 0.6, soft=0.7, form=0.4, edge=1, cast=0.2)
    e.put(e.rect(7, 7, 26, 7), OCHRE, 0.66, soft=1, form=0.4, edge=1, cast=0.4); return e


def sidechair(w, tone=None, books=False):
    """The same chairs from the side: its sitter looks right (w = 1) or left (w = -1), the back is behind them."""
    tone = tone or WOOD
    W, H, top = (40, 58, 8) if books else (46, 62, 4)
    e = Easel(W, H); lie(e, W, H - 12); R = lambda x, y, a, b: e.rect(x if w > 0 else W - x - a, y, a, b)  # noqa: E731
    leg = H - 6
    for x in (11, W - 13): e.put(R(x, leg - 24, 3, 20), WOOD, 0.3, soft=0.7, form=0.4, edge=1)                       # the far legs
    e.put(R(10, top - 2, 4, 30), tone, 0.36, soft=0.7, form=0.4, edge=1)                                             # the far post
    for y in (top + 1, top + 13): e.put(R(9, y, 4, 7 if y < 10 else 4), tone, 0.52, soft=0.7, form=0.4, edge=1)
    if books:
        for k, T in enumerate((JADE, WINE, NAVY)): e.put(R(8 + k, leg - 20 - k * 4, W - 16 - k * 2, 5), T, 0.56, soft=0.7, form=0.4, edge=1, cast=0.3)
    else:
        e.put(R(8, leg - 26, W - 16, 9), WINE, 0.54, soft=2, form=0.4, edge=1, cast=0.5)
    for x in (7, W - 12): e.put(R(x, leg - 17, 4, 17), WOOD, 0.44, soft=0.7, form=0.4, edge=1, cast=0.2)
    e.put(R(7, leg - 18, W - 15, 3), WOOD, 0.44, soft=0.7, form=0.4, edge=1)
    e.put(R(6, top, 4, leg - 16 - top), tone, 0.58, soft=0.7, form=0.4, edge=1, cast=0.3); return e


def backchair():
    """From behind: its sitter looks away from us, so the back is in front of everything."""
    e = Easel(46, 62); lie(e, 46, 50)
    e.put(e.poly([(9, 26), (37, 26), (38, 36), (8, 36)], False), WINE, 0.5, soft=2, form=0.4, edge=1, cast=0.4)
    for x in (9, 33): e.put(e.rect(x, 10, 4, 46), WOOD, 0.46, soft=0.7, form=0.4, edge=1, cast=0.3)
    e.put(e.rect(11, 38, 24, 4), WOOD, 0.36, soft=0.7, form=0.4, edge=1)
    e.put(e.rect(8, 11, 30, 8), WOOD, 0.56, soft=1, form=0.4, edge=1, cast=0.4); e.put(e.rect(11, 24, 24, 4), WOOD, 0.48, soft=0.7, form=0.4, edge=1, cast=0.3); return e


def can():
    e = Easel(38, 42); lie(e, 38, 32, 4); slab(e, 5, 12, 26, 24, RED, 0.48, form=0.4, soft=2.4); e.line([(8, 16), (28, 33)], 2, '#8a2a22'); e.line([(28, 16), (8, 33)], 2, '#8a2a22'); e.put(e.limb([(10, 11, 1.8), (13, 6, 1.8), (22, 6, 1.8), (24, 11, 1.8)]), RED, 0.6, soft=0.7, form=0.5, edge=1); e.put(e.limb([(28, 13, 2), (34, 6, 1.6)]), GOLD, 0.5, soft=0.7, form=0.5, edge=1); return e


def shovel():
    e = Easel(34, 78); e.put(e.limb([(18, 50, 1.9), (15, 8, 1.9)]), WOOD, 0.56, soft=0.8, form=0.5, edge=1, cast=0.4); e.put(e.limb([(9, 6, 1.8), (21, 5, 1.8)]), WOOD, 0.5, soft=0.8, form=0.5, edge=1); e.put(e.poly([(11, 48), (26, 47), (27, 62), (19, 74), (12, 63)]), STEEL, 0.6, soft=1.6, form=0.4, edge=1, cast=0.4); e.wash(e.poly([(13, 62), (26, 61), (19, 73)]), '#5a3a28', 0.8, 1); return e


def mike2():
    e = Easel(40, 66); lie(e, 40, 56, 4); e.put(e.ell(20, 57, 11, 4), IRON, 0.42, soft=1, form=0.4, edge=1, cast=0.3); e.put(e.limb([(20, 56, 1.8), (20, 24, 1.6)]), STEEL, 0.6, soft=0.7, form=0.5, edge=1); e.put(e.ell(20, 15, 9, 11), STEEL, 0.66, soft=2.4, form=0.5, tex=0.12 * (np.sin(e.X * 2.2) * np.sin(e.Y * 2.2) > 0), edge=1, cast=0.4); return e


def small(k):
    if k == 'chuongban':
        e = Easel(26, 20); e.put(e.rect(4, 14, 18, 4), WOOD, 0.44, soft=0.6, form=0.4, edge=1); e.put(e.poly([(5, 14), (7, 7), (13, 4), (19, 7), (21, 14)]), GOLD, 0.62, soft=2, form=0.6, edge=1, cast=0.4); e.put(e.ell(13, 3, 1.8, 1.8), STEEL, 0.7, soft=0.5, edge=0.9); return e
    if k == 'hopchi':
        e = Easel(42, 40); lie(e, 42, 31, 3); slab(e, 5, 15, 32, 19, ROSE, 0.52, form=0.3); top(e, 4, 9, 34, 7, ROSE, 0.68)
        for x, R in ((12, RED), (21, SKY), (30, GOLD)): e.put(e.ell(x, 9, 3.6, 3), R, 0.6, soft=0.7, form=0.4, edge=1, cast=0.3)
        e.put(e.ell(14, 25, 3, 3), SOOT, 0.34, soft=0.6, form=0.5, edge=1, cast=0.3); e.put(e.ell(27, 26, 3, 3), CREAM, 0.8, soft=0.6, form=0.5, edge=1, cast=0.3); return e
    if k == 'hopsap':
        e = Easel(58, 50); lie(e, 58, 40, 3); slab(e, 4, 20, 50, 24, WOOD, 0.44, True); e.put(e.rect(7, 13, 44, 9), SOOT, 0.2, soft=0.8, edge=0.9, cast=0)
        for i in range(9): e.put(e.poly([(8.6 + i * 4.8, 21), (8.6 + i * 4.8, 9), (10.6 + i * 4.8, 5 + i % 3), (12.6 + i * 4.8, 9), (12.6 + i * 4.8, 21)]), GOLD, 0.7, soft=0.7, form=0.5, edge=1, cast=0.2)
        return e
    if k == 'chiaroi':
        e = Easel(34, 20); e.put(e.ell(9, 10, 6, 6), RUST, 0.56, soft=1, form=0.5, edge=1, cast=0.4); e.wash(e.ell(9, 10, 2.6, 2.6), '#2c1612', 1, 0.2); e.put(e.limb([(15, 10, 1.6), (30, 10, 1.6)]), RUST, 0.62, soft=0.6, form=0.5, edge=1, cast=0.4); e.line([(25, 11), (25, 15)], 2.2, '#8a4a2a'); e.line([(29, 11), (29, 16)], 2.2, '#8a4a2a'); return e
    if k == 'giaydat':
        e = Easel(36, 26); sheet(e, 6, 5, 23, 15, 0.84, -8, 0); e.line([(10, 10), (24, 8)], 1, '#4a4a6a'); e.line([(10, 14), (22, 12)], 1, '#4a4a6a'); return e
    if k == 'soky':
        e = Easel(46, 30); e.put(e.poly([(3, 7), (43, 7), (45, 26), (1, 26)], False), WINE, 0.42, soft=1, form=0.3, edge=1, cast=0.5)
        for q in (-1, 1): e.put(e.poly([(23, 6), (23 + q * 18, 5), (23 + q * 20, 23), (23, 24)], False), PAPER, 0.80 if q < 0 else 0.72, soft=1.2, form=0.2, edge=0.9, cast=0.3)
        scrawl(e, 6, 9, 14, 4, '#3a4a78', 0.85, 3.4); scrawl(e, 26, 9, 13, 3, '#3a4a78', 0.85, 3.4, 4); return e
    e = Easel(52, 24); e.put(e.poly([(4, 12), (10, 8), (40, 8), (47, 13), (40, 19), (9, 19)]), GRASS, 0.5, soft=2, form=0.2, tex=0.1 * e.at(FINE, e.X, e.Y, 4), edge=0.6, cast=0.2); return e


# ==== What hangs on the wall: 100 pixels of wall to hang it on ================================================
def picture(k):
    e = Easel(70, 60); slab(e, 4, 4, 62, 50, WOOD if k else GOLD, 0.44, form=0.4); e.put(e.rect(10, 10, 50, 38), CREAM, 0.76, soft=1, form=0, edge=0.9, cast=0)
    if k == 'tau':
        e.wash(e.rect(10, 10, 50, 38), '#8fd4f0', 0.9, 1); e.put(e.poly([(16, 30), (22, 25), (50, 25), (56, 29), (50, 33), (20, 33)]), HULL, 0.74, soft=2, form=0.4, edge=1, cast=0.3); e.put(e.poly([(30, 29), (40, 29), (46, 42), (38, 42)]), HULL, 0.6, soft=1, form=0.3, edge=1, cast=0.3); e.put(e.poly([(50, 26), (55, 18), (58, 18), (56, 28)]), RED, 0.5, soft=1, edge=1); write(e, 27, 29, '07', 5, '#c83a2e')
        for x in (33, 41): e.wash(e.ell(x, 20, 6, 2.4), '#ffffff', 0.9, 1)
    elif k == 'gio':
        e = Easel(58, 60); e.put(e.ell(29, 29, 25, 25), WOOD, 0.44, soft=2, form=0.5, edge=1, cast=0.5); e.put(e.ell(29, 29, 20, 20), CREAM, 0.88, soft=1.4, form=0.1, edge=1, cast=0)
        for a in range(12): e.line([(29 + 16 * cos(a * pi / 6), 29 + 16 * sin(a * pi / 6)), (29 + 18.6 * cos(a * pi / 6), 29 + 18.6 * sin(a * pi / 6))], 1.4, '#2a2030')
        e.line([(29, 29), (29, 40)], 2.6, '#2a2030'); e.line([(29, 29), (39, 20)], 1.8, '#2a2030'); e.put(e.ell(29, 29, 2, 2), GOLD, 0.6, soft=0.5, edge=0.9)
    else:
        for i, (x, R) in enumerate(((18, NAVY), (27, WINE), (36, JADE), (45, OCHRE), (53, PLUM))): e.put(e.poly([(x - 4, 42), (x - 3, 30), (x + 3, 30), (x + 4, 42)]), R, 0.5, soft=1, form=0.4, edge=0.95, cast=0); (e.put(e.ell(x, 26, 3.4, 3.8), SKIN, 0.66, soft=1, form=0.4, edge=0.95, cast=0) if i else e.wash(e.ell(x, 26, 3.6, 4), '#1b171d', 1, 0.3))
        e.wash(e.rect(10, 42, 50, 6), '#8a5a34', 0.8, 0.6)
    return e


def keyboard(n):
    e = Easel(78, 62); slab(e, 4, 6, 70, 52, WOOD, 0.44, True); slab(e, 4, 2, 70, 6, WOOD, 0.6, True)
    for i in range(6):
        x, y = 16 + (i % 3) * 23, 18 + (i // 3) * 23; e.put(e.rect(x - 5, y - 5, 10, 6), PAPER, 0.84, soft=0.5, edge=0.8, cast=0.2); write(e, x, y - 2, str(i + 1), 5.6, '#3a2016'); e.put(e.limb([(x, y + 4, 1.3), (x + 2, y + 6, 1.2)]), GOLD, 0.6, soft=0.5, form=0.4, edge=0.9)
        if not n and i in (2, 4): e.put(e.ell(x, y + 7, 2.6, 2.6), GOLD, 0.66, soft=0.7, form=0.5, edge=1, cast=0.3); e.line([(x, y + 9), (x, y + 15)], 1.8, '#dca44a'); e.line([(x, y + 14), (x + 3, y + 14)], 1.4, '#dca44a')
    return e


def board():
    e = Easel(66, 60); slab(e, 3, 3, 60, 53, WOOD, 0.42, True); e.put(e.rect(7, 7, 52, 45), OCHRE, 0.56, soft=1, form=0, tex=0.09 * e.at(FINE, e.X, e.Y, 4), edge=0.8, cast=0); sheet(e, 10, 10, 26, 34, 0.86, 0, 7); sheet(e, 39, 11, 17, 15, 0.8, 5, 0); sheet(e, 40, 31, 16, 17, 0.88, -4, 0); e.line([(43, 17), (52, 18)], 1, '#4a4a6a'); e.line([(43, 38), (52, 37)], 1, '#4a4a6a')
    for x, y in ((23, 11), (47, 12), (48, 32)): e.put(e.ell(x, y, 1.8, 1.8), RED, 0.6, soft=0.5, form=0.4, edge=0.9)
    return e


def timeclock():
    """Two slots, IN and OUT, and a dial between them that has stopped at 18:06."""
    e = Easel(58, 78); slab(e, 4, 4, 50, 66, IRON, 0.40, form=0.4, soft=2.4); e.put(e.ell(29, 25, 17, 17), GOLD, 0.5, soft=1.6, form=0.5, edge=1, cast=0.4); e.put(e.ell(29, 25, 13.6, 13.6), CREAM, 0.9, soft=1, form=0.1, edge=0.9, cast=0)
    for a in range(12): e.line([(29 + 10.6 * cos(a * pi / 6), 25 + 10.6 * sin(a * pi / 6)), (29 + 12.6 * cos(a * pi / 6), 25 + 12.6 * sin(a * pi / 6))], 1.1, '#2a2030')
    e.line([(29, 25), (29, 32)], 2.2, '#2a2030'); e.line([(29, 25), (35.4, 19)], 1.5, '#c83a2e')
    for x, R, t in ((7, JADE, 'VÀO'), (31, RED, 'TAN')): slab(e, x, 46, 20, 19, R, 0.44, form=0.2, cast=0.3); write(e, x + 10, 51, t, 6, '#fff6dc'); write(e, x + 10, 57, 'CA', 6, '#fff6dc'); e.put(e.rect(x + 3, 60.6, 14, 2.4), SOOT, 0.1, soft=0.4, edge=0.6, cast=0)
    return e


def coat():
    e = Easel(56, 82); e.put(e.rect(6, 4, 44, 5), WOOD, 0.5, soft=0.8, form=0.4, edge=1, cast=0.4); e.put(e.limb([(28, 8, 2), (28, 13, 2)]), GOLD, 0.6, soft=0.6, form=0.4, edge=1); e.put(e.poly([(18, 16), (28, 12), (38, 16), (46, 40), (44, 74), (12, 74), (10, 40)]), NAVY, 0.44, soft=5, form=0.45, edge=1, cast=0.5, folds=[([(22, 34), (20, 70)], 2.2, -0.16), ([(35, 34), (37, 70)], 2.2, -0.14)])
    e.line([(28, 18), (28, 73)], 1.4, '#161c3a'); 
    for y in (28, 40, 52): e.put(e.ell(31, y, 1.8, 1.8), GOLD, 0.66, soft=0.5, form=0.4, edge=0.9)
    slab(e, 32, 44, 10, 11, NAVY, 0.5, form=0.2, cast=0.2); e.put(e.poly([(34, 45), (41, 43), (42, 48), (35, 50)]), PAPER, 0.86, soft=0.6, edge=0.9, cast=0.2); return e


def line_():
    e = Easel(150, 92); e.line([(2, 8), (75, 14), (148, 8)], 1.8, '#c8a878')
    for k, (x, R) in enumerate(((8, CREAM), (44, MINT), (80, CREAM), (114, ROSE))): y = 11 + (3 if 0 < k < 3 else 0); e.put(e.poly([(x, y), (x + 30, y + 1), (x + 31, y + 66), (x + 22, y + 63), (x + 10, y + 68), (x - 1, y + 64)]), R, 0.74, soft=5, form=0.4, edge=1, cast=0.4, folds=[([(x + 9, y + 8), (x + 8, y + 60)], 2, -0.12), ([(x + 21, y + 8), (x + 22, y + 58)], 2, -0.12)]); e.put(e.rect(x + 3, y - 3, 3, 7), WOOD, 0.6, soft=0.4, edge=1); e.put(e.rect(x + 25, y - 3, 3, 7), WOOD, 0.6, soft=0.4, edge=1)
    return e


def hoist():
    e = Easel(74, 80); slab(e, 4, 2, 66, 76, STEEL, 0.46, form=0.4); hole = e.rect(11, 10, 52, 60); e.put(hole, SOOT, 0.1, soft=3, form=0, edge=1, cast=0); slab(e, 14, 46, 46, 22, WOOD, 0.42, True); e.put(e.rect(12, 42, 50, 5), WOOD, 0.6, soft=0.7, form=0.4, edge=1, cast=0.4)
    e.line([(24, 10), (24, 42)], 1.4, '#c8a878'); e.line([(50, 10), (50, 42)], 1.4, '#c8a878'); e.put(e.ell(37, 40, 13, 3.6), CREAM, 0.9, soft=1, form=0.3, edge=1, cast=0.3); return e


def breaker():
    e = Easel(48, 62); slab(e, 4, 4, 40, 52, IRON, 0.42, form=0.4); slab(e, 9, 9, 30, 42, IRON, 0.58, form=0.2)
    for x in (16, 32): e.put(e.rect(x - 2, 14, 4, 26), GOLD, 0.5, soft=0.6, form=0.4, edge=0.9, cast=0.2)
    e.put(e.limb([(16, 24, 2), (32, 24, 2)]), STEEL, 0.7, soft=0.7, form=0.5, edge=1); e.put(e.limb([(24, 24, 2.6), (24, 13, 3)]), RED, 0.56, soft=0.9, form=0.5, edge=1, cast=0.4); e.put(e.poly([(24, 41), (20, 47), (23.6, 47), (22, 52), (28, 45), (24.4, 45), (27, 41)]), GOLD, 0.8, soft=0.4, edge=0.9); return e


def valve():
    e = Easel(56, 66); e.put(e.limb([(28, 0, 6), (28, 66, 6)]), SEA, 0.44, soft=2, form=0.6, edge=1, cast=0.4); e.put(e.rect(19, 26, 18, 12), SEA, 0.56, soft=1.2, form=0.5, edge=1, cast=0.4); e.put(e.ell(28, 32, 17, 17), RED, 0.52, soft=2, form=0.5, edge=1, cast=0.5); e.put(e.ell(28, 32, 11.6, 11.6), SEA, 0.3, soft=1, form=0, edge=0.9, cast=0)
    for a in range(3): e.put(e.limb([(28 + 14 * cos(a * pi / 3), 32 + 14 * sin(a * pi / 3), 1.7), (28 - 14 * cos(a * pi / 3), 32 - 14 * sin(a * pi / 3), 1.7)]), RED, 0.56, soft=0.7, form=0.5, edge=1)
    e.put(e.ell(28, 32, 3.4, 3.4), GOLD, 0.6, soft=0.8, form=0.5, edge=1); return e


def photos():
    e = Easel(150, 52); e.line([(2, 6), (75, 12), (148, 6)], 1.4, '#c8a878')
    for k in range(5): x = 10 + k * 28; y = 9 + (3 if 0 < k < 4 else 0); e.spin(x + 9, y, (-4, 3, -2, 4, -3)[k]); e.put(e.rect(x, y, 20, 26), CREAM, 0.86, soft=0.6, form=0.1, edge=1, cast=0.4); e.put(e.rect(x + 2, y + 2, 16, 18), PLUM, 0.26 + 0.05 * k, soft=1.4, form=0, edge=0.7, cast=0); e.put(e.ell(x + 9, y + 17, 3, 2), SKIN, 0.6, soft=0.7, edge=0.6, cast=0); e.put(e.rect(x + 8, y - 3, 3, 6), WOOD, 0.6, soft=0.4, edge=1); e.spin()
    return e


def drawings():
    """A wall of children's drawings: the lower the better."""
    e = Easel(168, 96); C = ('#e8584a', '#3a86cc', '#f2b134', '#4a9a3e', '#8a4ab0', '#e07ab0')
    for j in range(4):
        for i in range(6):
            x, y = 3 + i * 27.4 + 2 * rnd(i, j, 3), 3 + j * 23 + 1.6 * rnd(i, j, 4); e.spin(x + 12, y + 9, 8 * (rnd(i, j, 5) - 0.5)); e.put(e.rect(x, y, 24, 19), PAPER, 0.86, soft=0.6, form=0.06, edge=0.95, cast=0.4)
            e.line([(x + 3, y + 14 + rnd(i, j, 6)), (x + 21, y + 14)], 1.6, '#58b4e4', 0.9)
            if j == 0: e.line([(x + 5, y + 8), (x + 9, y + 12), (x + 14, y + 6), (x + 18, y + 11)], 1.4, C[i], 0.95)
            else:
                e.line([(x + 5, y + 11), (x + 7, y + 14), (x + 17, y + 14), (x + 19, y + 11), (x + 5, y + 11)], 1.4, C[i], 1)
                for q in range(j): e.wash(e.ell(x + 8 + q * 4, y + 8.6, 1.6, 1.6), C[(i + q + 1) % 6], 1, 0.2); e.line([(x + 8 + q * 4, y + 10), (x + 8 + q * 4, y + 11.6)], 1.2, C[(i + q + 1) % 6])
                if j > 2: e.wash(e.ell(x + 19, y + 4, 2.4, 2.4), '#f2b134', 1, 0.2)
            e.spin()
    return e


def scribbles():
    """Drawn on the wall at the height of a child of six: somebody very tall, somebody very small, a boat."""
    e = Easel(118, 74); C = '#c8302e'; e.put(e.poly([(4, 6), (60, 3), (114, 7), (115, 66), (58, 70), (3, 67)]), CREAM, 0.80, soft=1.6, form=0, tex=0.05 * e.at(SOFT, e.X, e.Y, 9), edge=0.25, cast=0)
    for x, y, h, c in ((26, 64, 46, '#3a5ab0'), (52, 64, 18, '#d0509a')):
        e.line([(x, y - h * .8), (x, y - h * .36)], 2.6, c, 0.95); e.line([(x, y - h * .36), (x - h * .14, y)], 2.4, c, 0.95); e.line([(x, y - h * .36), (x + h * .14, y)], 2.4, c, 0.95); e.line([(x - h * .2, y - h * .6), (x + h * .24, y - h * .66)], 2.4, c, 0.95); r = max(3.4, h * .13)
        e.line([(x + r * cos(a * .7), y - h * .8 - r + r * sin(a * .7)) for a in range(10)], 2.2, c, 0.95)
    e.line([(18, 13), (34, 13)], 3, C, 0.95); e.line([(21, 12), (23, 7), (30, 7), (32, 12)], 2.4, C, 0.95); write(e, 54, 32, 'NA', 11, '#8a4ab0', 0.95, -6); e.line([(72, 48), (78, 60), (104, 60), (110, 48), (72, 48)], 2.6, '#e08a2e', 0.95); e.line([(91, 48), (91, 24)], 2.2, '#e08a2e', 0.95); e.line([(92, 25), (106, 42), (92, 42)], 2.2, '#3a86cc', 0.95)
    for k in range(4): e.line([(68 + k * 12, 65), (74 + k * 12, 62), (80 + k * 12, 65)], 1.8, '#3a86cc', 0.8)
    return e


def calendar():
    e = Easel(44, 54); slab(e, 4, 4, 36, 46, CREAM, 0.86, form=0.1); e.put(e.rect(4, 4, 36, 12), RED, 0.52, soft=0.8, form=0.2, edge=1, cast=0); write(e, 22, 10, 'THÁNG 7', 5.4, '#fff6dc'); write(e, 22, 31, '7', 24, '#c83a2e'); return e


def seam():
    """Wallpaper newer than its neighbours, and the pattern does not quite meet."""
    e = Easel(72, 96); q = e.rect(3, 0, 66, 78); e.put(q, PLUM, 0.47, soft=1, form=0, tex=(0.09 * (np.sin((e.X + 9) * 2 * pi / 32) > 0.0)).astype(np.float32), edge=0.35, cast=0.12)
    for j in range(4):
        for i in range(2): x, y = 20 + i * 32 - (j % 2) * 12, 13 + j * 18; e.wash(e.rect(x - 5, y - 3, 10, 6), '#c08ac8', 0.7, 0.2); e.wash(e.ell(x, y, 1.7, 1.7), '#4a2a58', 0.9, 0.1)
    e.line([(3, 2), (4, 40), (3, 78)], 1, '#2a1630', 0.8); e.line([(69, 2), (68, 44), (69, 78)], 1, '#e0b0e0', 0.5); return e


def hole(big=False):
    """Loose bricks in the shape of a door."""
    e = Easel(80, 104); q = e.poly([(8, 104, 1), (6, 22), (18, 8), (62, 6), (74, 24), (72, 104, 1)]); e.put(q, BRICK, 0.42, soft=1.4, form=0.1, tex=e.stones(e.X, e.Y, 17, 9, 3, 0.5, 0.8), edge=1, cast=0.3)
    for x, y in ((30, 40), (48, 58), (24, 74), (52, 28)): e.put(e.rect(x - 7, y - 4, 14, 8), SOOT, 0.12, soft=1, form=0, edge=0.8, cast=0)
    e.line([(40, 10), (36, 30), (44, 46), (37, 70), (42, 100)], 1.4, '#1a0c10', 0.9); return e


def pipe():
    e = Easel(40, 100)
    for x, R in ((12, RUST), (28, SEA)): e.put(e.limb([(x, 0, 5), (x, 100, 5)]), R, 0.48, soft=1.8, form=0.6, edge=1, cast=0.4); [e.put(e.rect(x - 7, y, 14, 5), R, 0.58, soft=0.8, form=0.5, edge=1, cast=0.4) for y in (22, 70)]
    return e


def mirror():
    e = Easel(58, 72); e.put(e.ell(29, 34, 24, 31), GOLD, 0.5, soft=2, form=0.5, edge=1, cast=0.5); e.put(e.ell(29, 34, 19, 26), GLASS, 0.72, soft=3, form=0, fall=-0.14, edge=1, cast=0); e.line([(18, 46), (34, 14)], 3, '#ffffff', 0.6); e.line([(28, 52), (42, 24)], 1.6, '#ffffff', 0.5); return e


def skylight():
    e = Easel(62, 48); slab(e, 3, 3, 56, 42, STONEG, 0.4); e.put(e.rect(9, 9, 44, 30), SKY, 0.8, soft=2, form=0, fall=-0.1, edge=1, cast=0); e.wash(e.ell(24, 28, 9, 4), '#ffffff', 0.9, 1.4); e.line([(31, 9), (31, 39)], 2, '#4c5a72'); e.line([(9, 24), (53, 24)], 2, '#4c5a72'); return e


# ==== Doors ==================================================================================================
def door(kind):
    e = Easel(84, 120); X, Y = e.X, e.Y; W = {'go': (WOOD, 0.44), 'sat': (IRON, 0.42), 'kinh': (GOLD, 0.42), 'kinhnho': (JADE, 0.4)}[kind]
    e.put(e.rect(4, 6, 76, 114), WOOD if kind == 'go' else IRON, 0.32, soft=1.6, form=0.4, tex=0.05 * e.at(FINE, X, Y, 5), edge=1, cast=0.6); e.put(e.rect(11, 13, 62, 107), SOOT, 0.08, soft=3, form=0, edge=0.8, cast=0)
    if kind[:4] == 'kinh':
        for x in (12, 43):
            e.put(e.rect(x, 14, 29, 106), W[0], W[1], soft=1.4, form=0.3, edge=1, cast=0.3); e.put(e.rect(x + 5, 20, 19, 58), GLASS, 0.66, soft=1.4, form=0, fall=-0.12, edge=0.95, cast=0); e.line([(x + 7, 66), (x + 20, 30)], 2, '#ffffff', 0.6); e.put(e.rect(x + 5, 86, 19, 26), W[0], W[1] + 0.1, soft=1, form=-0.2, edge=0.9, cast=0)
        for x in (38, 45): e.put(e.rect(x, 58, 3, 22), GOLD, 0.66, soft=0.7, form=0.5, edge=1, cast=0.4)
        return e
    e.put(e.rect(12, 14, 60, 106), W[0], W[1], soft=1.4, form=0.2, fall=0.1, tex=e.boards(X, Y, 15, 6, vary=0.06) if kind == 'go' else 0.06 * e.at(SOFT, X, Y, 9), edge=1, cast=0.3)
    if kind == 'go':
        for y, h in ((22, 38), (70, 42)): e.put(e.rect(20, y, 44, h), WOOD, 0.36, soft=1.2, form=-0.3, edge=0.9, cast=0)
    else:
        for y in (26, 92): e.put(e.rect(12, y, 60, 7), IRON, 0.56, soft=0.8, form=0.4, edge=1, cast=0.4); [e.put(e.ell(x, y + 3.4, 1.8, 1.8), STEEL, 0.7, soft=0.5, form=0.4, edge=0.9) for x in (18, 30, 42, 54, 66)]
    e.put(e.ell(63, 66, 3.6, 3.6), GOLD, 0.64, soft=1, form=0.6, edge=1, cast=0.5); return e


def shutter():
    e = Easel(116, 120); e.put(e.rect(3, 6, 110, 114), IRON, 0.30, soft=1.6, form=0.4, edge=1, cast=0.6); e.put(e.rect(10, 18, 96, 102), STEEL, 0.46, soft=1, form=0.05, tex=(0.16 * np.sign(np.sin(e.Y * 2 * pi / 8))).astype(np.float32), edge=1, cast=0.2); slab(e, 6, 6, 104, 14, IRON, 0.52, form=0.4); write(e, 58, 13, 'KHO HÀNH LÝ', 8, '#f0e4b0')
    for x in (30, 58, 86): e.put(e.ell(x, 108, 5, 6), GOLD, 0.52, soft=1.2, form=0.5, edge=1, cast=0.5); e.line([(x, 106), (x, 111)], 1.6, '#1b171d')
    return e


F = lambda f, *a: (lambda: f(*a))
THINGS = {
    'bananai': dining, 'bepga': stove, 'chaurua': sink, 'kebep': shelf, 'kesach': bookshelf, 'banviec': desk, 'mayin': press, 'loahop': tapes, 'chungcat': F(tapes, True), 'lohoi': boiler, 'mayphat': generator, 'kehanhly': rack, 'valido': heap, 'khayrua': trays, 'luongcay': bed_of_plants, 'ghesofa': sofa, 'gheda': F(sofa, True),
    'bacdong': silver, 'cayhoa': flowerbush, 'caycothu': oldtree, 'quay': counter, 'locker1': F(locker, 1), 'locker2': F(locker, 2), 'maygiat0': F(washer, 0), 'maygiat1': F(washer, 1), 'maykhau': sewing, 'tulon': icebox, 'cucda': ice, 'ketsat': safe, 'thungdau': F(drum, 1), 'thungphi': F(drum, 0), 'mo': grave, 'xichdu': swing, 'denbao': lampbox,
    'ghean': chair, 'ghean-e': F(sidechair, 1), 'ghean-w': F(sidechair, -1), 'ghean-n': backchair, 'ghenho': smallchair, 'ghenho-e': F(sidechair, 1, OCHRE, True), 'canxang': can, 'xengdung': shovel, 'micro2': mike2, 'cuago': F(door, 'go'), 'cuasat': F(door, 'sat'), 'cuakinh': F(door, 'kinh'), 'cuakinhnho': F(door, 'kinhnho'), 'cuacuon': shutter, 'cua6': F(door4, 0, '6')
}
SMALL = {
    **{k: F(small, k) for k in ('chuongban', 'hopchi', 'hopsap', 'chiaroi', 'giaydat', 'soky', 'datbang')}, 'khung': F(picture, 0), 'tranhtau': F(picture, 'tau'), 'donghotreo': F(picture, 'gio'), 'bangchia0': F(keyboard, 0), 'bangchia1': F(keyboard, 1), 'bangtruc': board, 'dongho': timeclock, 'aokhoac': coat, 'daykhan': line_, 'thangdo': hoist, 'caudao': breaker, 'vannuoc': valve,
    'dayanh': photos, 'tranhtuong': drawings, 'bangve2': scribbles, 'lich': calendar, 'giaydan': seam, 'gachvo': hole, 'ongnuoc': pipe, 'guongtuong': mirror, 'giengtroi': skylight
}
