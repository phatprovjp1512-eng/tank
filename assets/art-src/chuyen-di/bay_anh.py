"""The exhibits of Chuyến Bay 07: what one sees when a thing is held up to the light (saga.js: look).
Pictures of 176 x 112 for assets/sprites/truyen-anh.png, in the order of NAMES. Every clue of the story is
really in its picture, so somebody who looks before reading may find it first."""
from math import cos, pi, radians, sin

import numpy as np

from bay import (CHAR, CREAM, DUSK, HONEY, HULL, LILAC, MINT, ROSE, SEA, crayon, scrawl, write)
from bay_nguoi import GLOVE, STUB, UNI
from brush import FINE, SOFT, Ramp
from rig import (BONE, BRICK, BRNH, EARTH, GOLD, INKH, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SKIN, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD)
from stuff import *  # noqa: F401,F403
from stuff import Easel, rnd, step

W, H = 176, 112


def ground(ramp, lum=0.4, tex=None, fall=0.2):
    e = Easel(W, H); X, Y = e.X, e.Y
    t = 0.05 * e.at(SOFT, X, Y, 30) - 0.16 * np.clip(np.hypot((X - 88) / 100, (Y - 56) / 66) - 0.5, 0, 1)
    e.put(e.rect(-2, -2, W + 4, H + 4), ramp, lum, soft=1, form=0, fall=fall, tex=(t + (0 if tex is None else tex(e))).astype(np.float32), edge=0, cast=0)
    return e


def table(lum=0.42):
    return ground(WOOD, lum, lambda e: e.boards(e.Y, e.X, 19, 3, vary=0.07))


def hand(e, x, y, q=1, ramp=SKIN, rot=0):
    """Two fingers and a thumb that hold something from below. (x, y): where the thumb lies."""
    e.spin(x, y, rot)
    e.put(e.poly([(x - 10 * q, y + 60), (x - 14 * q, y + 22), (x - 4 * q, y + 8), (x + 12 * q, y + 12), (x + 22 * q, y + 30), (x + 24 * q, y + 60)]), ramp, 0.60, soft=5, form=0.34, edge=1, cast=0.4)
    e.put(e.limb([(x + 9 * q, y + 24, 6.4), (x + 4 * q, y + 8, 5.8), (x, y - 5, 4.8)]), ramp, 0.74, soft=3, form=0.4, edge=1, cast=0.5); e.put(e.ell(x - 0.4 * q, y - 6, 2.8, 3.4), CREAM, 0.78, soft=1, form=0.2, edge=0.5, cast=0)
    e.spin()


def ticket(e, x, y, w, rot, holes=(), lum=0.72, text=True):
    """A ticket of the 07, w wide; holes: where it was punched, 0..1 across."""
    h = w * 0.5; e.spin(x, y, rot); x0, y0 = x - w / 2, y - h / 2
    m = e.put(e.poly([(x0, y0, 1), (x0 + w, y0, 1), (x0 + w, y0 + h * .38, 1), (x0 + w - h * .1, y, 1), (x0 + w, y0 + h * .62, 1), (x0 + w, y0 + h, 1), (x0, y0 + h, 1), (x0, y0 + h * .62, 1), (x0 + h * .1, y, 1), (x0, y0 + h * .38, 1)], False), STUB, lum, soft=2, form=0.16, tex=0.05 * e.at(SOFT, e.X, e.Y, 9), edge=1, cast=0.6)
    e.put(e.poly([(x0 + 1, y0 + 1), (x0 + w - 1, y0 + 1), (x0 + w - 1, y0 + h * .26), (x0 + 1, y0 + h * .26)], False), TEAL, 0.52, soft=1, form=0.1, edge=0.5, cast=0, clip=m)
    e.line([(x0 + w * .74, y0 + h * .3), (x0 + w * .74, y0 + h * .97)], 1, '#94683c', 0.9)
    e.spin()
    if text:
        def at(u, v):
            a, dx, dy = radians(rot), (u - .5) * w, (v - .5) * h; return x + dx * cos(a) - dy * sin(a), y + dx * sin(a) + dy * cos(a)
        write(e, *at(.5, .135), 'CHUYẾN BAY 07', w * .075, '#fff3dc', 1, -rot); write(e, *at(.87, .5), '07', w * .13, '#94683c', 1, -rot)
        write(e, *at(.375, .44), '7 THÁNG 7 · GHẾ 1-4', w * .052, '#5a3a30', 0.95, -rot)
    for u in holes:
        a, dx = radians(rot), (u - .5) * w; hx, hy = x + dx * cos(a), y + dx * sin(a)
        e.put(e.ell(hx, hy, h * .09, h * .09), SOOT, 0.12, soft=0.8, edge=0.9, cast=0)
    return m


def ve():
    e = ground(MINT, 0.34, lambda e: ((np.floor(e.X / 22) + np.floor(e.Y / 22)) % 2) * 0.06)
    ticket(e, 86, 50, 132, -5)
    write(e, 72, 66, 'Đi cho đẹp nhé.', 11.5, '#2a3a9a', 1, 8, 'nghieng'); e.line([(40, 78), (72, 73.6), (102, 70)], 1.2, '#2a3a9a', 0.8)
    hand(e, 128, 84, 1)
    return e


def khan():
    e = ground(TEAL, 0.32); X, Y = e.X, e.Y
    e.put(e.poly([(16, 62), (160, 62), (170, 108), (6, 108)], False), STEEL, 0.60, soft=5, form=0.5, edge=1, cast=0.5)
    for x, y, s in ((58, 78, 1), (118, 78, 1), (88, 56, 1.06)):
        e.put(e.poly([(x - 30 * s, y - 15 * s), (x + 30 * s, y - 15 * s), (x + 34 * s, y), (x + 30 * s, y + 15 * s), (x - 30 * s, y + 15 * s), (x - 34 * s, y)]), CREAM, 0.82, soft=9, form=0.5, tex=0.05 * e.at(FINE, X, Y, 3), edge=1, cast=0.6)
        e.put(e.limb([(x + 24 * s + 7 * cos(a) * (1 - a / 14), y + 10 * sin(a) * (1 - a / 14), 1.2) for a in (i / 12 * 11 for i in range(13))]), CREAM, 0.44, soft=0.8, edge=0.4, cast=0); e.line([(x - 26 * s, y + 9 * s), (x + 14 * s, y + 9 * s)], 2.4, '#4f9384', 0.95)
    for x, h, k in ((44, 46, 0), (76, 40, 1.4), (108, 44, 2.8), (134, 48, 4)):               # steam: sweet, a little violet
        e.wash(e.limb([(x + 7 * sin(i * .8 + k), h - i * 4.4, 4.4 - i * .3) for i in range(11)]), '#e6dcff', 0.34, 2.2)
    for fx, fy in ((146, 60), (155, 68), (140, 69), (150, 77)):                            # alstonia: white, five petals
        for a in range(5):
            e.put(e.ell(fx + 4.4 * cos(a * 1.257), fy + 4 * sin(a * 1.257), 3, 2.6), CREAM, 0.94, soft=1, form=0.2, edge=0.8, cast=0.2)
        e.wash(e.ell(fx, fy, 1.6, 1.6), '#9fc86a', 1, 0.2)
    e.put(e.limb([(166, 92, 1.4), (154, 80, 1.3), (146, 70, 1)]), TEAL, 0.6, soft=0.7, edge=0.9)
    return e


def tranh():
    e = ground(BRICK, 0.40, lambda e: e.stones(e.X, e.Y, 24, 12, 3, wob=0.5, vary=0.12))
    crayon(e, 14, 8, 148, 96)
    for x, y, r in ((16, 11, -42), (160, 11, 42), (16, 101, 42), (160, 101, -42)):
        e.spin(x, y, r); e.put(e.rect(x - 13, y - 5, 26, 10), OCHRE, 0.78, soft=1, form=0.1, edge=0.7, cast=0.5); e.spin()
    return e


def phieu(back=False):
    e = table()
    e.spin(88, 56, 3 if back else -3); e.put(e.rect(28, 3, 120, 118), PAPER, 0.80, soft=3, form=0.1, tex=0.05 * e.at(SOFT, e.X, e.Y, 14), edge=1, cast=0.6); e.spin()
    if back:
        for i, t in enumerate(('Đọc được dòng này', 'thì trà sắp tới.', 'ĐỪNG UỐNG TRÀ.')):
            write(e, 88 - i * 1.0, 32 + i * 22, t, 11 if i < 2 else 11.6, '#2a3a9a' if i < 2 else '#a82a3a', 1, -3, 'nghieng' if i < 2 else 'dam')
        e.line([(38, 87), (90, 84.6), (136, 86)], 2.2, '#a82a3a', 0.95)
        e.wash(e.ell(128, 98, 15, 12), '#b5834a', 0.35, 0.6); e.wash(e.ell(128, 98, 12, 9.4), '#f4e4c0', 0.6, 0.6)
        return e
    write(e, 88, 16, 'PHIẾU GÓP Ý', 13, '#2f6460', 1, 3); e.line([(44, 28), (134, 23)], 1.4, '#2f6460')
    for i, t in enumerate(('Khăn có đủ ấm?', 'Biển có đẹp?', 'Ký tên vào sổ')):
        y = 42 + i * 20; e.spin(88, 56, -3); e.put(e.rect(38, y - 6, 12, 12), CREAM, 0.94, soft=0.8, form=0.1, edge=1, cast=0); e.spin(); write(e, 58, y + 1.5, t, 10, '#4a3428', 1, 3, 'thuong', False)
        e.line([(41, y + 1), (45, y + 5), (53, y - 8)], 2.4, '#3c8a48')
    hand(e, 146, 74, 1)
    return e


def phieusau():
    return phieu(True)


def so():
    e = table(0.36); X, Y = e.X, e.Y
    e.put(e.poly([(6, 16), (170, 16), (175, 112), (1, 112)], False), WINE, 0.42, soft=2, form=0.3, edge=1, cast=0.6)
    for q in (-1, 1):
        e.put(e.poly([(88, 14), (88 + q * 40, 9), (88 + q * 76, 14), (88 + q * 80, 108), (88, 110)]), PAPER, 0.80 if q < 0 else 0.74, soft=5, form=0.24, tex=0.04 * e.at(SOFT, X, Y, 14), edge=1, cast=0.4)
    e.wash(e.rect(84, 12, 8, 98), '#5a3a30', 0.3, 3)
    write(e, 48, 24, '7 tháng 7', 9.5, '#5a3a30', 1, 2, 'thuong'); write(e, 128, 24, '7 tháng 7', 9.5, '#5a3a30', 1, -2, 'thuong')
    inks = ('#3a4a78', '#7a3a2a', '#2a5a4a', '#4a2a5a')
    for j in range(5):
        scrawl(e, 18, 38 + j * 14, 58, 1, inks[j % 4], 0.95, seed=j * 3, thick=1.3)
    for j in range(4):                                        # their own four names, long dry
        scrawl(e, 100, 40 + j * 16, 54, 1, '#1c1430', 1, seed=20 + j, thick=1.8); e.line([(98, 46 + j * 16), (158, 45 + j * 16)], 0.8, '#94683c', 0.7)
    for x, y in ((150, 101), (156, 98)):
        e.wash(e.ell(x, y, 2.4, 2), '#1c1430', 0.8, 0.3)
    return e


def hanhlang():
    """Seen through a round hole: a corridor, all its doors the same, one lamp that nobody carries."""
    e = ground(SOOT, 0.04); X, Y = e.X, e.Y
    hole = e.ell(88, 56, 53, 53)
    e.put(hole, HONEY, 0.20, soft=1, form=0, fall=0, tex=(-0.12 + 0.26 * step(52, 4, np.hypot(X - 90, Y - 50))).astype(np.float32), edge=0, cast=0)
    e.wash(e.poly([(34, 112), (142, 112), (100, 62), (80, 62)], False), '#5a2430', 0.75, 0.6, hole); e.wash(e.poly([(56, 112), (120, 112), (95, 62), (85, 62)], False), '#8a3a3c', 0.7, 0.5, hole)
    for i, (d, s) in enumerate(((46, 1), (30, .66), (19, .44), (12, .28))):
        for q in (-1, 1):
            x0, x1 = 90 + q * d, 90 + q * (d - 12 * s); y0, y1 = 62 - 40 * s * 1.0, 62 + 46 * s
            e.put(e.poly([(x0, y0 - 5 * s), (x1, y0), (x1, y1 - 6 * s), (x0, y1)], False), TEAL, 0.34 - i * 0.05, soft=1.4, form=0.2, edge=1, cast=0.3, clip=hole); e.put(e.ell((x0 + x1) / 2, y0 + 17 * s, 2 * s, 2.6 * s), SOOT, 0.05, soft=0.5, edge=0.8, cast=0, clip=hole)
    e.wash(e.ell(90, 54, 26, 24), '#ffd98a', 0.45, 8, hole); e.line([(90, 40), (93, 50)], 1.2, '#1c1216'); e.put(e.rect(89.6, 50, 7, 9), GLOW, 0.95, soft=1, form=0, edge=1, cast=0)
    e.wash(e.ell(93, 78, 9, 3), '#ffd98a', 0.5, 2, hole)
    ring = e.cut(e.ell(88, 56, 62, 62), hole); e.put(ring, GOLD, 0.30, soft=3, form=0.5, edge=0.8, cast=0)
    return e


def mat():
    """The same hole. This time something fills it."""
    e = ground(SOOT, 0.04); X, Y = e.X, e.Y
    hole = e.ell(88, 56, 53, 53); e.put(hole, Ramp('08060f 0f0c1a 1a1528 2a2440 3c3458 544a78'), 0.30, soft=14, form=0.3, edge=0, cast=0)
    d = np.hypot(X - 88, Y - 58)
    e.put(e.ell(88, 58, 27, 27), GLOW, 0.62, soft=1, form=0, tex=(0.34 * step(27, 6, d)).astype(np.float32), edge=0.5, cast=0)
    e.wash(e.ell(88, 58, 34, 34), '#f4bf5a', 0.25, 9, hole); e.put(e.ell(88, 58, 26, 26), GLOW, 0.74, soft=4, form=0.1, tex=(0.07 * np.sin(np.arctan2(Y - 58, X - 88) * 26) - 0.16 * step(20, 26, d)).astype(np.float32), edge=0.6, cast=0)
    e.put(e.ell(91, 59, 7.6, 7.9), SOOT, 0.02, soft=2, edge=0.7, cast=0); e.wash(e.ell(82, 50, 4.4, 3.6), '#ffffff', 0.95, 0.5)
    e.put(e.poly([(28, 2), (148, 2), (150, 34), (118, 27), (88, 24), (58, 27), (26, 34)]), UNI, 0.22, soft=4, form=0.3, edge=1, cast=0.6, clip=hole)            # the peak of a cap
    ring = e.cut(e.ell(88, 56, 62, 62), hole); e.put(ring, GOLD, 0.30, soft=3, form=0.5, edge=0.8, cast=0)
    return e


def _group(e, x0, y0, k=1.0):
    """The photograph: twenty guests before the plane, a hole where every face was; two people left whole."""
    X, Y = e.X, e.Y
    sky = e.rect(x0, y0, 140 * k, 88 * k); e.put(sky, Ramp('4a3a38 7a6458 a89078 ccb698 e4d4b8 f4ead2'), 0.72, soft=2, form=0, fall=0.12, tex=0.05 * e.at(SOFT, X, Y, 12), edge=0.9, cast=0.3)
    S = Ramp('2e2224 57423e 846a5a ac9076 cdb594 e8d8b8')
    e.put(e.poly([(x0 + 6 * k, y0 + 36 * k), (x0 + 22 * k, y0 + 18 * k), (x0 + 70 * k, y0 + 13 * k), (x0 + 118 * k, y0 + 13 * k), (x0 + 124 * k, y0 + 3 * k), (x0 + 134 * k, y0 + 3 * k), (x0 + 135 * k, y0 + 26 * k), (x0 + 90 * k, y0 + 41 * k), (x0 + 20 * k, y0 + 44 * k)]), S, 0.74, soft=6, form=0.4, edge=0.9, cast=0.4)
    for i in range(6):
        e.put(e.ell(x0 + (36 + i * 13) * k, y0 + (25 - i * .6) * k, 3 * k, 3.4 * k), S, 0.2, soft=1, edge=0.7, cast=0)
    write(e, x0 + 127 * k, y0 + 13 * k, '07', 8 * k, '#57423e')
    for row, (n, y, s) in enumerate(((10, 50, .92), (10, 63, 1.0))):
        for i in range(n):
            x = x0 + (20 + i * 11.0 - row * 4) * k; yy = y0 + (y + (rnd(i, row, 4) - .5) * 3) * k; s2 = s * k * (0.72 if (row, i) == (1, 4) else 1); yy += 5 * k * ((row, i) == (1, 4))
            e.put(e.poly([(x - 5.4 * s2, yy + 26 * k), (x - 5.6 * s2, yy + 8 * s2), (x, yy + 4.6 * s2), (x + 5.6 * s2, yy + 8 * s2), (x + 5.4 * s2, yy + 26 * k)]), S, 0.34 + 0.4 * rnd(i, row, 2), soft=2, form=0.3, edge=0.9, cast=0.4, clip=sky)
            e.put(e.ell(x, yy, 4.8 * s2, 5.2 * s2), S, 0.62, soft=1.4, form=0.2, edge=0.8, cast=0.2, clip=sky); e.put(e.ell(x + .2, yy, 3.5 * s2, 3.5 * s2), CREAM, 0.98, soft=0.6, form=0, edge=0.9, cast=0)
    # at the very edge: headphones
    x, y = x0 + 131 * k, y0 + 58 * k; e.put(e.poly([(x - 6 * k, y + 32 * k), (x - 6 * k, y + 9 * k), (x, y + 5 * k), (x + 6 * k, y + 9 * k), (x + 7 * k, y + 32 * k)]), S, 0.8, soft=2, form=0.3, edge=1, cast=0.4, clip=sky); e.put(e.ell(x, y, 5.6 * k, 5.6 * k), S, 0.2, soft=1.6, form=0.3, edge=1, cast=0.3); e.put(e.ell(x, y + 1.2 * k, 4 * k, 3.9 * k), S, 0.84, soft=1.4, form=0.2, edge=0.8, cast=0)
    e.wash(e.ell(x - 1.6 * k, y + 1 * k, .8 * k, 1 * k), '#2e2224', 1, 0.1); e.wash(e.ell(x + 1.8 * k, y + 1 * k, .8 * k, 1 * k), '#2e2224', 1, 0.1)
    e.put(e.limb([(x - 5.6 * k, y + 1 * k, 1.2 * k), (x - 4.4 * k, y - 5 * k, 1 * k), (x + 1 * k, y - 7 * k, 1 * k), (x + 5.4 * k, y - 4 * k, 1 * k), (x + 6 * k, y + 1 * k, 1.2 * k)]), S, 0.4, soft=0.6, form=0.4, edge=1)
    # and at the other: somebody far too tall, his back to us, carrying a box
    x, y = x0 + 9 * k, y0 + 34 * k; e.put(e.poly([(x - 6 * k, y + 54 * k), (x - 6 * k, y + 12 * k), (x, y + 7 * k), (x + 6 * k, y + 12 * k), (x + 6 * k, y + 54 * k)]), S, 0.16, soft=2.4, form=0.4, edge=1, cast=0.5, clip=sky); e.put(e.ell(x, y + 3 * k, 5 * k, 5.4 * k), S, 0.12, soft=1.4, form=0.3, edge=1, cast=0.2, clip=sky); e.put(e.poly([(x - 7 * k, y), (x - 6 * k, y - 6 * k), (x, y - 8 * k), (x + 7 * k, y - 6 * k), (x + 7 * k, y)]), S, 0.26, soft=1.6, form=0.4, edge=1, cast=0.3, clip=sky)
    e.put(e.rect(x + 1 * k, y + 20 * k, 20 * k, 13 * k), S, 0.34, soft=1.4, form=0.3, tex=e.boards(Y, X, 5 * k, 2), edge=1, cast=0.5); e.put(e.limb([(x + 4 * k, y + 14 * k, 2 * k), (x + 6 * k, y + 26 * k, 1.8 * k)]), S, 0.2, soft=1, form=0.3, edge=1)


def anh():
    e = ground(HONEY, 0.50, lambda e: 0.05 * (np.sin(e.X * 0.39) > 0))
    e.put(e.rect(8, 3, 160, 106), WOOD, 0.36, soft=2, form=0.5, tex=0.06 * e.at(FINE, e.X, e.Y, 5), edge=1, cast=0.6); _group(e, 18, 12, 1.0)
    e.line([(30, 14), (52, 40), (48, 60)], 1.0, '#ffffff', 0.4)
    return e


def the():
    e = ground(BRICK, 0.36, lambda e: 0.05 * e.at(FINE, e.X, e.Y, 4)); X, Y = e.X, e.Y
    e.put(e.rect(0, 0, 176, 20), LEATH, 0.40, soft=3, form=0.4, edge=1, cast=0.6); e.put(e.rect(66, 4, 44, 24), GOLD, 0.52, soft=2, form=0.5, edge=1, cast=0.6); e.put(e.rect(82, 11, 12, 7), SOOT, 0.1, soft=1, edge=0.9, cast=0)
    e.line([(92, 24), (100, 34), (96, 42)], 1.8, '#e8dcc0')
    e.spin(90, 72, 6); m = e.put(e.poly([(28, 50), (40, 38), (152, 38), (152, 80), (148, 86), (152, 92), (146, 104), (28, 104)], False), Ramp('4a3420 7c5a34 b48a4c d8b06c ecd098 f8e8c0'), 0.70, soft=3, form=0.16, tex=0.10 * e.at(SOFT, X, Y, 11), edge=1, cast=0.7); e.put(e.ell(42, 54, 4.4, 4.4), SOOT, 0.12, soft=1, edge=1, cast=0); e.spin()
    e.blot(m, 0.1, 9); e.wash(e.blot(m, 0.18, 9, 3), '#7c5a34', 0.5, 0.8, m)
    write(e, 98, 52, 'CHUYẾN BAY 07', 11, '#7a3a2a', 0.95, -6); write(e, 94, 67, 'NGÀY 7 THÁNG 7', 9, '#5a3a30', 0.95, -6, 'thuong')
    for j in range(2):
        scrawl(e, 50, 79 + j * 11 - 1, 86, 1, '#1c1430', 0.9, seed=31 + j, thick=1.7)
    for x, y in ((150, 98), (158, 104), (36, 108), (163, 92)):
        e.put(e.poly([(x - 3, y - 2), (x + 3, y - 1), (x + 1, y + 3)], False), OCHRE, 0.7, soft=0.6, edge=0.8, cast=0.4)
    return e


def luat():
    e = ground(NAVY, 0.46, lambda e: 0.05 * e.at(FINE, e.X, e.Y, 4)); X, Y = e.X, e.Y
    e.put(e.rect(0, 96, 176, 16), LINEN, 0.40, soft=3, form=0.4, edge=1, cast=0.5)
    e.spin(88, 56, -2); e.put(e.rect(12, 5, 152, 100), CREAM, 0.80, soft=3, form=0.12, edge=1, cast=0.6); e.put(e.rect(12, 5, 152, 17), REDP, 0.54, soft=1, form=0.2, edge=0.7, cast=0); e.spin()
    write(e, 87, 14, 'THẺ AN TOÀN', 11, '#fff3dc', 1, 2)
    for i, t in enumerate(('1. Chuông kêu: VỀ GHẾ.', '2. Đèn chỉ tìm ai rời ghế.', '3. Đừng gọi tên. Lay vai.', '4. Khoá = giờ mọi đồng hồ chỉ.')):
        write(e, 19, 36 + i * 17, t, 9.2, '#2a3a9a' if i != 3 else '#a82a3a', 1, 2, 'nghieng', False)
    e.put(e.poly([(136, 24), (156, 24), (156, 46), (136, 46)], False), SEA, 0.6, soft=1, form=0.1, edge=0.9, cast=0); e.wash(e.ell(146, 30, 3, 3), '#1c1216', 1, 0.1); e.line([(146, 33), (146, 40)], 3, '#1c1216'); e.line([(146, 35), (152, 32)], 1.6, '#1c1216'); e.line([(146, 35), (140, 32)], 1.6, '#1c1216')
    return e


def nhatky():
    e = ground(STEEL, 0.34); X, Y = e.X, e.Y
    e.put(e.ell(146, 40, 27, 27), CREAM, 0.80, soft=4, form=0.4, edge=1, cast=0.6); e.line([(146, 40), (146, 58)], 3.4, '#1c1216'); e.line([(146, 40), (158, 24)], 2.2, '#a82a3a')
    for i in range(12):
        a = i / 12 * 2 * pi; e.line([(146 + 21 * cos(a), 40 + 21 * sin(a)), (146 + 24 * cos(a), 40 + 24 * sin(a))], 1.6, '#1c1216')
    e.spin(66, 58, -4); e.put(e.rect(8, 6, 108, 112), PAPER, 0.78, soft=3, form=0.1, tex=0.05 * e.at(SOFT, X, Y, 12), edge=1, cast=0.7); e.put(e.rect(8, 6, 13, 112), TEAL, 0.44, soft=2, form=0.3, edge=0.8, cast=0.2); e.spin()
    write(e, 66, 17, 'NHẬT KÝ BAY · 07', 9.4, '#2f6460', 1, 4)
    for j in range(6):
        y = 32 + j * 12.4; scrawl(e, 28, y, 40, 1, '#3a4a78', 0.85, seed=j, thick=1.1); write(e, 92, y - 1, '18:06', 10, '#a82a3a' if j == 5 else '#3a3458', 1, 4, 'dam')
        e.line([(27, y + 6), (108, y + 1)], 0.7, '#b99f74', 0.8)
    e.line([(78, 100), (106, 98)], 2.4, '#a82a3a', 0.9)
    return e


def thung():
    e = ground(IRON, 0.26); X, Y = e.X, e.Y
    e.put(e.rect(6, 18, 164, 100), CHAR, 0.44, soft=4, form=0.2, tex=e.boards(Y, X, 21, 4, vary=0.12, long=70, nails=1), edge=1, cast=0.6)
    e.put(e.poly([(2, 8), (174, 8), (170, 24), (6, 24)], False), CHAR, 0.60, soft=2, form=0.3, tex=e.boards(Y, X, 8, 7, vary=0.1), edge=1, cast=0.6)
    hole = e.poly([(46, 38), (64, 30), (74, 40), (90, 28), (108, 40), (128, 34), (124, 54), (138, 68), (116, 76), (108, 94), (88, 84), (68, 96), (62, 78), (40, 72), (54, 54)], False); e.put(hole, SOOT, 0.03, soft=8, form=-0.3, edge=1, cast=0)
    for i in range(9):
        a = i / 9 * 2 * pi + 0.3; x, y = 88 + 40 * cos(a), 60 + 28 * sin(a); e.put(e.poly([(x - 5 * sin(a), y + 5 * cos(a), 1), (x + 5 * sin(a), y - 5 * cos(a), 1), (x - 19 * cos(a), y - 14 * sin(a), 1)], False), CHAR, 0.62, soft=1.4, form=0.5, edge=1, cast=0.5)
    e.put(e.ell(88, 62, 13, 13), IRON, 0.40, soft=3, form=0.5, edge=1, cast=0); e.put(e.ell(88, 62, 9.6, 9.6), CREAM, 0.44, soft=1.4, form=0.2, tex=0.1 * e.at(SOFT, X, Y, 5), edge=0.9, cast=0); e.line([(88, 62), (88, 69)], 2, '#1c1216'); e.line([(88, 62), (92.4, 56)], 1.5, '#1c1216')      # its clock, stopped too
    e.crack([(80, 55), (87, 60), (90, 66), (96, 68)], None, 1.2)
    for x in (14, 146):
        e.put(e.rect(x, 8, 16, 108), IRON, 0.42, soft=2.4, form=0.4, tex=0.10 * e.at(FINE, X, Y, 4), edge=1, cast=0.6); e.streak(x + 8, 24, 70, 9, '#8a4424', 0.9, None, x)
        for y in (16, 58, 100):
            e.put(e.ell(x + 8, y, 3.4, 3.4), IRON, 0.62, soft=1.2, form=0.5, edge=0.9)
    return e


def hopdong():
    e = ground(CHAR, 0.34, lambda e: e.boards(e.Y, e.X, 21, 4, vary=0.1)); X, Y = e.X, e.Y
    e.spin(88, 56, 2); m = e.put(e.poly([(22, 4), (154, 4), (154, 112), (128, 120), (22, 120)], False), PAPER, 0.80, soft=3, form=0.1, tex=0.05 * e.at(SOFT, X, Y, 14), edge=1, cast=0.7); e.spin()
    e.wash(e.poly([(130, 116), (160, 84), (160, 118)], False), '#3a2418', 0.75, 3, m)
    write(e, 88, 15, 'HỢP ĐỒNG BẢO HIỂM', 11, '#4a2a30', 1, -2); write(e, 88, 28, 'Máy bay số 07', 8.6, '#4a3428', 1, -2, 'thuong')
    for i, t in enumerate(('Máy bay rơi: được bồi thường.', 'Trên máy bay PHẢI có khách.')):
        write(e, 30, 42 + i * 12, t, 8.2, '#3a3458', 1, -2, 'thuong', False)
    e.line([(29, 59.4), (130, 63)], 1.6, '#a82a3a', 0.9)
    write(e, 30, 72, 'Ký ngày 30 tháng 6', 8.4, '#a82a3a', 1, -2, 'dam', False); scrawl(e, 34, 88, 44, 1, '#1c1430', 1, seed=9, thick=1.8)
    e.wash(e.cut(e.ell(127, 94, 18, 18), e.ell(127, 94, 15, 15)), '#c8302e', 0.9, 0.3); write(e, 126, 90, 'PHỦ', 8, '#c8302e', 0.95, 12); write(e, 128, 99, 'BÁ HỘ', 8, '#c8302e', 0.95, 12)
    return e


def xac():
    """The wreck from close by: grass on the wings, the number, a sleeping mask that hangs in the door."""
    e = ground(Ramp('1e5a8a 3a86b8 70b4d4 a4d6e4 d4eeee f4fcf4'), 0.62, fall=-0.3); X, Y = e.X, e.Y
    G = Ramp('10302a 1e5238 347c46 58a852 92d068 d2f08e')
    e.crown([(20, 20, 34, 24), (150, 16, 40, 26)], Ramp('16403c 24604a 3a8054 5ca45e 8ec878 c4e89c'), size=6, clump=18, seed=3, lum=0.42)
    body = e.put(e.poly([(-20, 92), (-10, 50), (30, 30), (100, 24), (190, 26), (196, 94), (100, 106)]), HULL, 0.60, soft=20, form=0.5, tex=0.06 * e.at(SOFT, X, Y, 14), edge=1, cast=0.5); e.put(e.poly([(-20, 72), (196, 58), (196, 72), (-20, 88)], False), REDP, 0.48, soft=2, form=0.1, tex=0.12 * e.at(SOFT, X, Y, 6), edge=0.5, cast=0, clip=body)
    write(e, 146, 45, '07', 26, '#4c5a72', 0.95)
    door = e.poly([(56, 102, 1), (56, 44), (64, 36), (92, 36), (100, 44), (100, 102, 1)]); e.put(door, SOOT, 0.10, soft=6, edge=1, cast=0)
    e.put(e.limb([(74, 112, 8), (78, 70, 6.4), (72, 30, 5), (82, -4, 4)]), BARKR, 0.52, soft=3, form=0.44, tex='up', grain=0.14, edge=1, cast=0.5); e.put(e.limb([(76, 54, 4), (98, 32, 3), (112, 18, 2)]), BARKR, 0.52, soft=2, form=0.4, edge=1, cast=0.4)
    e.crown([(60, 4, 30, 15), (100, 6, 34, 15), (118, 18, 14, 9)], G, size=5, clump=15, seed=7, lum=0.54)
    e.line([(95, 38), (91, 52), (96, 64)], 1.8, '#5c4690'); e.put(e.poly([(84, 62), (96, 60), (109, 63), (108, 72), (99, 73.6), (96, 69), (92, 73.6), (84, 71)]), LILAC, 0.66, soft=2, form=0.4, edge=1, cast=0.5)
    for x in (87, 99):
        e.line([(x, 66), (x + 3, 68.4), (x + 6, 66)], 1.2, '#35245a')
    for x in (18, 40):
        e.put(e.ell(x, 50 - x * .1, 8, 9), HULL, 0.72, soft=1.6, form=0.5, edge=1, cast=0.4); e.put(e.ell(x, 50 - x * .1, 5.4, 6.2), SOOT, 0.12, soft=1, edge=0.8, cast=0); e.streak(x, 60, 26, 7, '#1a1218', 0.6, body, x)
    e.put(e.poly([(-10, 100), (40, 94), (100, 100), (190, 94), (190, 120), (-10, 120)]), G, 0.44, soft=4, form=0.3, tex=0.08 * e.at(FINE, X, Y, 4), edge=1, cast=0.4)
    e.tufts(0, 176, 104, 3, 40, 16, spread=5); e.moss(e.cut(body, e.mask(Y > 80), True), 0.24, 6)
    return e


def ghe12():
    e = ground(Ramp('4a3428 7a5a3a b08a52 d8b87a f0daa4 faf0cc'), 0.50, lambda e: 0.06 * e.at(FINE, e.X, e.Y, 4)); X, Y = e.X, e.Y
    e.spin(82, 56, -3); e.put(e.rect(6, 5, 150, 110), WINE, 0.42, soft=2, form=0.3, edge=1, cast=0.7); e.put(e.rect(12, 8, 140, 106), PAPER, 0.80, soft=4, form=0.12, tex=0.05 * e.at(SOFT, X, Y, 13), edge=0.9, cast=0.2); e.spin()
    write(e, 46, 20, 'GHẾ SỐ 12', 11, '#7a3a2a', 1, 3)
    for j in range(4):
        scrawl(e, 20, 35 + j * 8, 56, 1, '#3a4a78', 0.9, seed=40 + j, thick=1.2)
    def rowboat(x, y, s, n, colour='#2a3a9a'):
        e.line([(x - 13 * s, y), (x - 9 * s, y + 6 * s), (x + 9 * s, y + 6 * s), (x + 13 * s, y), (x - 13 * s, y)], 1.6, colour)
        for i in range(n):
            e.wash(e.ell(x + (-7.5 + i * 5) * s, y - 3.4 * s, 1.9 * s, 1.9 * s), colour, 1, 0.1)
    rowboat(108, 34, 1.3, 4); e.line([(128, 34), (146, 32)], 1.6, '#2a3a9a'); e.line([(141, 28.6), (146, 32), (141.6, 36)], 1.6, '#2a3a9a')
    rowboat(116, 56, 1.3, 0); e.line([(98, 57), (84, 58.6)], 1.6, '#a82a3a'); e.line([(88.6, 54), (84, 58.6), (89, 62)], 1.6, '#a82a3a')
    write(e, 74, 82, '4 × 5 = 20', 18, '#a82a3a', 1, 3, 'dam'); e.line([(28, 95), (76, 92.6), (124, 90)], 2.2, '#a82a3a')
    write(e, 82, 104, 'Nó đi được nhiều chuyến mà!', 8.6, '#2a3a9a', 1, 3, 'nghieng')
    e.put(e.poly([(158, 70), (170, 66), (173, 100), (160, 104)]), LEATH, 0.4, soft=2, form=0.4, edge=1, cast=0.5)
    return e


def cotloa():
    e = ground(DUSK, 0.50, fall=-0.6); X, Y = e.X, e.Y
    e.wash(e.ell(132, 84, 14, 14), '#fff6cc', 1, 1); e.wash(e.rect(0, 92, 176, 24), '#3a2a5a', 0.9, 0.6)
    e.put(e.limb([(66, 116, 7), (66, -6, 6)]), WOOD, 0.42, soft=3, form=0.5, tex='up', grain=0.14, edge=1, cast=0.4)
    e.put(e.poly([(60, 36), (118, 6), (118, 88), (60, 58)], False), OCHRE, 0.52, soft=8, form=0.5, edge=1, cast=0.5); e.put(e.ell(118, 47, 17, 42), OCHRE, 0.70, soft=3, form=0.4, edge=1, cast=0.4); e.put(e.ell(118, 47, 12, 34), SOOT, 0.14, soft=7, edge=0.9, cast=0); e.put(e.ell(114, 47, 5, 10), GOLD, 0.6, soft=2.4, form=0.5, edge=0.9, cast=0.2)
    e.put(e.rect(48, 34, 22, 26), STEEL, 0.44, soft=2, form=0.5, edge=1, cast=0.5)
    for i, r in enumerate((14, 24, 34)):
        e.line([(140 + r * cos(a) * .7, 47 + r * sin(a)) for a in (radians(-40 + j * 10) for j in range(9))], 2.4 - i * .4, '#fff0b0', 0.95 - i * .22)
    # somebody listening, very close
    e.put(e.poly([(-6, 120), (2, 88), (18, 80), (40, 84), (50, 120)]), HONEY, 0.6, soft=6, form=0.4, edge=1, cast=0.5); e.put(e.ell(24, 62, 23, 24), INKH, 0.44, soft=6, form=0.4, tex='up', grain=0.1, edge=1, cast=0.5); e.put(e.ell(32, 66, 14, 15), SKIN, 0.72, soft=5, form=0.3, edge=0.9, cast=0.3); e.put(e.ell(22, 68, 4.4, 6.4), SKIN, 0.66, soft=2, form=0.3, edge=1, cast=0.4)
    e.line([(35, 63), (38, 65), (42, 63.6)], 1.8, '#1a1220'); e.line([(38, 74), (42, 73.6)], 1.4, '#a8604e')
    return e


def vetrao():
    """His own ticket. Nobody has ever put a hole in it, and he will not either."""
    e = ground(Ramp('2a2458 4a4a94 7a80c8 aab4e4 d4dcf6 f6f8ff'), 0.60, fall=-0.3); X, Y = e.X, e.Y
    e.wash(e.ell(88, 50, 70, 50), '#fff3c0', 0.6, 14); ticket(e, 88, 48, 124, 0, lum=0.86)
    write(e, 73, 62, 'Khách: Người Soát Vé', 7.8, '#2a3a9a', 1, 0, 'nghieng')
    for q in (-1, 1):
        x = 88 + q * 50; e.put(e.poly([(x + q * 34, 118), (x + q * 26, 78), (x + q * 6, 72), (x - q * 8, 80), (x - q * 2, 96), (x + q * 6, 118)]), GLOVE, 0.66, soft=6, form=0.4, edge=1, cast=0.5); e.put(e.poly([(x + q * 40, 120), (x + q * 30, 92), (x + q * 4, 98), (x + q * 6, 120)]), UNI, 0.48, soft=4, form=0.4, edge=1, cast=0.3)
        for i in range(3):
            e.put(e.limb([(x + q * (12 - i * 7), 86 + i * 2, 4.6), (x - q * (2 + i * 4), 74 + i * 1.4, 4)]), GLOVE, 0.74 - .05 * i, soft=2, form=0.4, edge=1, cast=0.4)
    return e


def tranhthu():
    """Bé Na's new picture: the boat goes back and forth, everybody is aboard, somebody tall waves from the end. A corner of violet paper."""
    e = table(0.40); X, Y = e.X, e.Y
    e.spin(140, 30, 14); e.put(e.rect(104, 8, 66, 46), Ramp('35245a 5c3c90 8a5cc4 b88ce8 dcc0fa f4e8ff'), 0.62, soft=2, form=0.2, edge=1, cast=0.6); e.spin(); write(e, 158, 25, '?', 16, '#fff0ff', 1, -14)
    e.spin(82, 58, -3); e.put(e.rect(10, 12, 142, 94), CREAM, 0.88, soft=1.4, form=0.06, tex=0.04 * e.at(FINE, X, Y, 3), edge=1, cast=0.7); e.spin()
    m = e.poly([(13, 18), (149, 12), (153, 100), (17, 106)], False)
    for i in range(11):
        y = 20 + i * 3.2; e.line([(18, y + 2 * rnd(i, 1)), (80, y - 1 + 2 * rnd(i, 2)), (146, y - 3 + 2 * rnd(i, 3))], 2.6, '#ffd08a' if i > 6 else '#a4dcf4', 0.8, m)
    for i in range(12):
        y = 56 + i * 3.8; e.line([(18, y + 2 * rnd(i, 5)), (80, y - 1 + 3 * rnd(i, 6)), (150, y - 3 + 2 * rnd(i, 7))], 3, '#2f7fd0' if i % 3 else '#5cb4ec', 0.92, m)
    e.wash(e.ell(36, 33, 8, 8), '#ffb02e', 1, 0.3, m)
    for i in range(10):
        a = i / 10 * 2 * pi; e.line([(36 + cos(a) * 10.6, 33 + sin(a) * 10.6), (36 + cos(a) * 15, 33 + sin(a) * 15)], 1.8, '#ff9a2a', 0.95, m)
    for b in range(5):
        bx, by = 38 + b * 24 + (b % 2) * 3, 62 + (b * 17) % 30; c = ('#c0502e', '#2a8a4a', '#e0902a', '#7a3aa8', '#c83a6a')[b]
        e.wash(e.poly([(bx - 10, by), (bx + 10, by), (bx + 6.4, by + 6), (bx - 6.4, by + 6)], False), c, 1, 0.2, m)
        for i in range(4):
            e.wash(e.ell(bx - 6 + i * 4, by - 3, 1.7, 1.7), '#3a2030', 1, 0.1, m); e.line([(bx - 6 + i * 4, by - 1.4), (bx - 6 + i * 4, by)], 1.5, c, 1, m)
    x, y = 132, 48; e.line([(x, y - 14), (x, y)], 5, '#3c4276', 1, m); e.wash(e.ell(x, y - 18, 3.2, 3.2), '#14122a', 1, 0.1, m); e.line([(x - 4.4, y - 21), (x + 4.4, y - 21)], 2.4, '#5a68a0', 1, m); e.line([(x, y - 11), (x + 7, y - 19)], 1.8, '#3c4276', 1, m); e.put(e.rect(x + 5, y - 24, 8, 4.6), STUB, 0.8, soft=0.5, edge=0.9, cast=0)
    e.wash(e.poly([(x - 9, y), (x + 9, y), (x + 6, y + 5), (x - 6, y + 5)], False), '#2f6460', 1, 0.2, m)
    return e


NAMES = ['ve', 'khan', 'tranh', 'phieu', 'phieusau', 'so', 'hanhlang', 'mat', 'anh', 'the', 'luat', 'nhatky', 'thung', 'hopdong', 'xac', 'ghe12', 'cotloa', 'vetrao', 'tranhthu']
