"""Small things people carry, find or step into on the trips, and the skin of the two ships."""
from math import cos, pi, radians, sin

import numpy as np

from brush import FINE, SOFT, Ramp
from rig import (BONE, BRICK, EARTH, GOLD, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD)
from stuff import *  # noqa: F401,F403
from stuff import Easel, rnd, step
from things import GOO, GRAIN

BRONZE = Ramp('1f1a1c 45301f 74502a a0743a caa052 ecd68e')


def blob(e, x, y, r, look, face=True):
    G = GOO[look]; X, Y = e.X, e.Y
    e.put(e.poly([(x - r, y + r * .72), (x - r * .96, y), (x - r * .5, y - r * .8), (x + r * .1, y - r * .95), (x + r * .7, y - r * .6), (x + r, y + r * .1), (x + r * .96, y + r * .74), (x, y + r * .9)]), G, 0.50, soft=r * .5, form=0.42, fall=-0.14, tex=0.05 * e.at(SOFT, X, Y, 6), edge=1, cast=0.4)
    e.line([(x - r * .55, y - r * .3), (x - r * .3, y - r * .6)], max(1.2, r * .24), '#ffffff', 0.75)
    if face:
        for s in (-1, 1):
            e.put(e.ell(x + s * r * .36, y + r * .12, r * .15 + .3, r * .24 + .3), SOOT, 0.1, soft=0.6, edge=0.2, cast=0)
        e.line([(x - r * .16, y + r * .46), (x + r * .02, y + r * .54), (x + r * .2, y + r * .46)], 1, '#241a28')


def drop(_=0):
    e = Easel(20, 18); e.lies([(3, 13), (12, 12), (19, 14), (14, 17), (5, 17)]); blob(e, 10, 9, 7, 0, False); return e


def basket(_=0):
    e = Easel(56, 56); X, Y = e.X, e.Y
    e.lies([(8, 46), (30, 43), (52, 46), (54, 50), (32, 54), (10, 53)])
    e.put(e.limb([(10, 32, 1.6), (13, 15, 1.7), (28, 7, 1.8), (43, 15, 1.7), (46, 32, 1.6)]), WOOD, 0.46, soft=1, form=0.4, tex=0.14 * (np.sin((X - Y) * 1.4) > 0), edge=0.95, cast=0.4)
    blob(e, 18, 23, 8.4, 2); blob(e, 38, 22, 8, 3); blob(e, 28, 21, 9.4, 1)
    body = e.poly([(7, 30), (49, 30), (46, 44), (40, 51), (16, 51), (10, 44)]); row = np.floor((Y - 30) / 3.6); w = np.sin((X + (row % 2) * 4) * pi / 4) ; e.put(body, WOOD, 0.52, soft=2.4, form=0.2, tex=(0.20 * w * np.abs(np.sin((Y - 30) * pi / 3.6)) - 0.24 * (np.abs((Y - 30) % 3.6) < 0.5) + e.round_(np.clip((X - 28) / 21, -1, 1), 0.34)).astype(np.float32), edge=1, cast=0.5)
    e.put(e.limb([(6, 30, 2.2), (28, 33, 2.5), (50, 30, 2.2)]), WOOD, 0.66, soft=1.2, form=0.4, tex=0.18 * (np.sin(X * 1.7) > 0), edge=0.95, cast=0.5)
    return e


def key(_=0):
    e = Easel(44, 24); X, Y = e.X, e.Y
    e.put(e.cut(e.ell(11, 11, 9, 9), e.ell(11, 11, 4.4, 4.4), False) if False else e.limb([(11 + 6.8 * cos(a), 11 + 6.8 * sin(a), 2.5) for a in (i / 20 * 2 * pi for i in range(21))]), GOLD, 0.56, soft=1.4, form=0.5, edge=1, cast=0.3)
    e.put(e.limb([(18, 11, 2.2), (40, 11, 2.0)]), GOLD, 0.58, soft=1.2, form=0.5, edge=1, cast=0.4)
    for x, h in ((31, 8), (37, 9.4)):
        e.put(e.poly([(x - 2.2, 11), (x + 2.2, 11), (x + 2.2, 11 + h), (x - 2.2, 11 + h)], False), GOLD, 0.48, soft=1, form=0.4, edge=0.95, cast=0.3)
    for x in (19.6, 23.4):
        e.put(e.rect(x, 7.4, 2.2, 7.2), GOLD, 0.66, soft=0.8, form=0.4, edge=0.8, cast=0.3)
    e.line([(5.6, 7.4), (8.4, 4.8)], 1.3, '#fff6cc')
    return e


def desk(took):
    """The desk of the rich man; the red ledger lies on it until somebody takes it."""
    e = Easel(92, 66); X, Y = e.X, e.Y
    e.lies([(6, 56), (46, 53), (88, 55), (91, 60), (60, 64), (10, 63)])
    e.put(e.rect(10, 32, 72, 27), WOOD, 0.34, soft=2, form=0.12, tex=e.boards(X, Y, 24, 3, gap=0.2), edge=1, cast=0.4)
    for x in (14, 58):
        e.put(e.rect(x, 37, 20, 18), WOOD, 0.46, soft=1.2, form=0.3, tex=e.boards(Y, X, 40, x, gap=0), edge=0.9, cast=0.4); e.put(e.ell(x + 10, 46, 2, 2), GOLD, 0.56, soft=0.8, form=0.5, edge=0.9, cast=0.4)
    e.put(e.rect(37, 34, 18, 25), SOOT, 0.14, soft=3, edge=0.9, cast=0)
    e.put(e.poly([(7, 16), (85, 16), (88, 33), (4, 33)], False), WINE, 0.34, soft=1.6, form=0.14, tex=e.boards(Y, X, 9, 5, vary=0.06), edge=1, cast=0.5); e.put(e.poly([(14, 19), (78, 19), (80, 30), (12, 30)], False), Ramp('14241f 1f3d33 2f5a48 447a60 669a7c 98c0a0'), 0.46, soft=1.4, form=0.06, tex=0.07 * e.at(FINE, X, Y, 3), edge=0.4, cast=0)
    e.put(e.rect(4, 32, 84, 4), WINE, 0.46, soft=1, form=0.34, edge=0.9, cast=0.5)
    e.put(e.poly([(68, 26), (69, 17), (76, 17), (77, 26)]), NAVY, 0.5, soft=1.4, form=0.4, edge=0.95, cast=0.4); e.put(e.limb([(73, 17, 0.8), (79, 7, 1.7), (84, 2, 0.6)]), LINEN, 0.66, soft=0.8, form=0.3, edge=0.9, cast=0.2)
    e.put(e.limb([(17, 27, 2.4), (17, 18, 2.2)]), BONE, 0.66, soft=1, form=0.4, edge=0.95, cast=0.3); e.put(e.ell(17, 28, 5, 2), GOLD, 0.5, soft=1, form=0.4, edge=0.9, cast=0.4); e.put(e.poly([(17, 9), (19, 14), (17, 17), (15, 14)]), Ramp('b8481c e8742a ffae44 ffd678 fff0b8 ffffff'), 0.6, soft=1, edge=0.3, cast=0)
    if not took:
        e.spin(45, 22, -8); e.put(e.poly([(33, 13), (58, 13), (58, 30), (33, 30)], False), WINE, 0.56, soft=1.2, form=0.28, tex=0.08 * e.at(FINE, X, Y, 4), edge=1, cast=0.6); e.put(e.rect(34, 29, 24, 3), PAPER, 0.7, soft=0.6, tex=0.14 * np.sin(Y * 6), edge=0.8, cast=0); e.put(e.rect(33, 13, 4, 17), WINE, 0.36, soft=0.8, form=0.3, edge=0.6, cast=0)
        e.put(e.rect(41, 17, 13, 6), PAPER, 0.66, soft=0.6, form=0.1, edge=0.7, cast=0); e.line([(43, 19), (52, 19)], 0.8, '#5a4638'); e.line([(43, 21), (49, 21)], 0.8, '#5a4638')
        for x, y in ((56, 14.6), (56, 28)):
            e.put(e.rect(x - 1.6, y - 1.6, 3.4, 3.4), GOLD, 0.56, soft=0.6, form=0.4, edge=0.6, cast=0.2)
        e.spin()
    return e


def goldbox(took):
    e = Easel(88, 62); X, Y = e.X, e.Y
    e.lies([(6, 52), (44, 48), (82, 50), (87, 56), (50, 60), (10, 59)])
    e.put(e.poly([(9, 3), (79, 3), (81, 26), (7, 26)], False), WOOD, 0.34, soft=2, form=0.22, tex=e.boards(Y, X, 8, 4), edge=1, cast=0.4)
    for x in (16, 64):
        e.put(e.rect(x, 3, 8, 22), GOLD, 0.40, soft=1.2, form=0.4, edge=0.9, cast=0.3)
    e.put(e.rect(10, 18, 68, 14), SOOT, 0.12, soft=3, edge=1, cast=0)
    if not took:
        e.put(e.poly([(10, 31), (15, 20), (30, 13), (52, 12), (70, 18), (78, 31)]), GOLD, 0.42, soft=3, form=0.34, tex=e.tiles(X, Y, 5.4, 3.6, 3, over=2, vary=0.2), edge=0.95, cast=0.3)
        for i in range(17):
            x = 14 + 60 * float(rnd(i, 1)); y = 28 - 13 * (1 - ((x - 44) / 36) ** 2) * float(rnd(i, 2)) ** 0.5; e.put(e.ell(x, y, 3.2, 2.5), GOLD, 0.56 + 0.2 * float(rnd(i, 3)), soft=0.9, form=0.45, edge=0.8, cast=0.4)
        e.put(e.poly([(48, 10), (53, 5), (58, 10), (53, 18)], False), WINE, 0.66, soft=1.2, form=0.5, edge=0.95, cast=0.4); e.put(e.poly([(26, 14), (30, 10), (34, 14), (30, 20)], False), TEAL, 0.72, soft=1, form=0.5, edge=0.95, cast=0.4)
    e.put(e.rect(7, 30, 74, 26), WOOD, 0.50, soft=2, form=0.14, fall=0.14, tex=e.boards(Y - 30, X, 8.6, 9, vary=0.12), edge=1, cast=0.5)
    for x in (12, 68):
        e.put(e.rect(x, 29, 9, 28), GOLD, 0.44, soft=1.2, form=0.4, edge=0.9, cast=0.4)
        for y in (34, 43, 52):
            e.line([(x + 4.4, y), (x + 4.8, y)], 1.7, '#5a3a1c')
    e.put(e.poly([(37, 32), (51, 32), (51, 45), (44, 49), (37, 45)], False), GOLD, 0.54, soft=1.4, form=0.45, edge=0.95, cast=0.5); e.line([(44, 37), (44, 42)], 2.2, '#2a1a14')
    return e


def note(_=0):
    e = Easel(28, 34); X, Y = e.X, e.Y; V = Ramp('2c1a44 54357c 8456b4 b083dc d6b8f4 f6ecff')
    e.spin(14, 17, 5); e.put(e.poly([(4, 3, 1), (22, 2, 1), (24, 7, 1), (23, 18), (25, 29, 1), (18, 31), (5, 30, 1), (6, 16)], False), V, 0.66, soft=3, form=0.14, tex=(0.06 * e.at(SOFT, X, Y, 5) + 0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.3); e.put(e.poly([(18, 2), (24, 7), (18.6, 8)], False), V, 0.86, soft=0.8, form=0.2, edge=0.7, cast=0.4)
    for i, w in enumerate((8, 13, 11, 12, 7)):
        y = 9 + i * 3.8; e.line([(8, y), (8 + w * .5, y + 0.6), (8 + w, y)], 1, '#4a2a6c', 0.9)
    e.spin(); return e


def torch(_=0):
    e = Easel(20, 38); X, Y = e.X, e.Y
    e.put(e.limb([(10, 36, 2.6), (10, 13, 3.1)]), WOOD, 0.46, soft=1.2, form=0.4, tex='up', grain=0.16, edge=1, cast=0.2)
    for y in (9, 13):
        e.put(e.limb([(6.4, y, 1.8), (13.6, y + 1, 1.8)]), LEATH, 0.40, soft=0.9, form=0.4, edge=0.95, cast=0.3)
    e.put(e.rect(5.6, 17, 8.8, 2.8), IRON, 0.56, soft=0.9, form=0.4, edge=0.95, cast=0.4); e.put(e.ell(10, 7.4, 4.4, 2.2), SOOT, 0.2, soft=1, edge=0.9, cast=0)
    e.tufts(3, 17, 36, 2, 4, 4) if False else None
    return e


def noodles(table):
    """The bowl of pho: blue brush strokes on the rim, beef, herbs, a slice of chilli, two chopsticks."""
    e = Easel(52, 50 if not table else 78); X, Y = e.X, e.Y; y0 = 24
    if table:
        e.lies([(4, 68), (26, 65), (48, 67), (51, 72), (30, 76), (8, 76)])
        for x in (8, 38):
            e.put(e.rect(x, 48, 6, 24), WOOD, 0.36, soft=1.2, form=0.3, tex=e.boards(X, Y, 30, x, gap=0), edge=1, cast=0.3)
        e.put(e.rect(3, 41, 46, 9), WOOD, 0.56, soft=1.6, form=0.26, tex=e.boards(Y, X, 9, 4, gap=0), edge=1, cast=0.5); e.wash(e.ell(27, 42, 15, 3), '#1a1018', 0.5, 1.4)
    P_ = Ramp('3a4668 7484a4 a9b8cc d2dde6 eef4f6 ffffff')
    e.put(e.poly([(18, 38), (34, 38), (33, 43), (19, 43)]), P_, 0.44, soft=1.2, form=0.3, edge=1, cast=0.3)
    e.put(e.poly([(4, y0), (48, y0), (45, y0 + 8), (37, y0 + 16), (15, y0 + 16), (7, y0 + 8)]), P_, 0.56, soft=3, form=0.2, tex=e.round_(np.clip((X - 26) / 22, -1, 1), 0.42), edge=1, cast=0.5)
    for i in range(6):
        x = 11 + i * 6; y = y0 + 8 + 3 * (1 - ((x - 26) / 17) ** 2); e.line([(x - 2, y), (x, y - 2), (x + 2, y)], 1.2, '#2f5f9c', 0.9)
    e.line([(8, y0 + 5.4), (26, y0 + 7.4), (44, y0 + 5.4)], 1, '#2f5f9c', 0.8)
    e.put(e.ell(26, y0, 22.4, 6.6), P_, 0.72, soft=1.2, form=0.3, edge=1, cast=0); e.put(e.ell(26, y0 + .3, 19.4, 5), Ramp('4a2414 7a4420 aa6e34 cf9a54 e8c484 f8e6bc'), 0.50, soft=2, form=0.1, tex=0.10 * e.at(SOFT, X, Y, 4), edge=0.7, cast=0)
    for i in range(7):
        x = 14 + i * 3.4; e.line([(x, y0 + 2.4), (x + 4, y0 - .6), (x + 8, y0 + 2)], 1.1, '#f8eed2' if i % 2 else '#e2d2a8')
    for x, y, r in ((17, y0 - 1.4, 5.6), (24, y0 - 2.6, 5.2)):
        e.put(e.ell(x, y, r, 2.5, -8), Ramp('3a1a18 6c3428 9c5840 c08464 dcae90 f2d8c4'), 0.5, soft=1, form=0.4, tex=0.16 * np.sin(X * 1.6), edge=0.8, cast=0.3)
    for i in range(9):
        x, y = 28 + 12 * float(rnd(i, 1)), y0 - 3 + 4 * float(rnd(i, 2)); e.line([(x, y), (x + 1.6, y - .8)], 1.4, ('#4f9a48', '#8cc65a', '#2f7440')[i % 3])
    e.line([(38, y0 + 1), (41, y0)], 1.6, '#d8402e'); e.line([(35, y0 + 2.4), (37, y0 + 2)], 1.3, '#e85a3c')
    for d in (0, 4):
        e.put(e.limb([(33 + d, y0 - 1, 0.9), (43 + d * 1.4, 3, 1.2)]), WOOD, 0.36 + d * .03, soft=0.6, form=0.4, edge=1, cast=0.3)
    return e


def jaws(shut):
    """A steel jaw trap: open with its plate, or shut."""
    e = Easel(76, 54); X, Y = e.X, e.Y; k = 0.26 if shut else 0.56
    e.lies([(4, 30), (38, 14), (72, 30), (74, 38), (40, 50), (6, 40)])
    for s in (-1, 1):
        e.put(e.poly([(38 + s * 27, 26), (38 + s * 37, 27), (38 + s * 37, 33), (38 + s * 27, 33)], False), IRON, 0.48, soft=1.2, form=0.4, tex=0.08 * e.at(FINE, X, Y, 4), edge=1, cast=0.3); e.line([(38 + s * 33, 30), (38 + s * 33.4, 30)], 1.8, '#9a9c98')
    ring = [(38 + 28 * cos(a), 28 + 28 * k * sin(a), 2.9) for a in (i / 40 * 2 * pi for i in range(41))]; e.put(e.limb(ring), IRON, 0.54, soft=1.3, form=0.46, tex=(0.10 * e.at(FINE, X, Y, 4) + 0.06 * e.at(SOFT, X, Y, 5)).astype(np.float32), edge=1, cast=0.4); e.wash(e.blot(e.limb(ring), 0.2, 6, 3), '#8a4a26', 0.5, 0.5)
    for i in range(16):
        a = i / 16 * 2 * pi + 0.1; x, y = 38 + 26 * cos(a), 28 + 26 * k * sin(a) - 1; e.put(e.poly([(x - 2.7, y + 1.6), (x + (0 if shut else -cos(a) * 3), y - 8), (x + 2.7, y + 1.6)], False), STEEL, 0.62, soft=0.8, form=0.4, edge=1, cast=0.3)
    if not shut:
        e.put(e.ell(38, 29, 9.6, 6), BRICK, 0.50, soft=1.6, form=0.4, tex=0.08 * e.at(SOFT, X, Y, 4), edge=1, cast=0.4); e.put(e.ell(38, 28.4, 4.4, 2.6), BRICK, 0.68, soft=1, form=0.4, edge=0.6, cast=0.2)
    return e


def bones(_=0):
    e = Easel(190, 90); X, Y = e.X, e.Y; B = Ramp('241c26 5a4c48 938270 c2b294 e2d6b8 f8f2de')
    def bone(x, y, L, deg):
        c, s = cos(radians(deg)), sin(radians(deg)); e.lies([(x - 4, y + 3), (x + c * L + 6, y + s * L + 2), (x + c * L + 6, y + s * L + 7), (x - 2, y + 8)]); e.put(e.limb([(x, y, 2.6), (x + c * L * .5, y + s * L * .5, 1.8), (x + c * L, y + s * L, 2.6)]), B, 0.6, soft=1.2, form=0.45, tex=0.08 * e.at(FINE, X, Y, 4), edge=1, cast=0.3)
        for u in (0, 1):
            for v in (-2.4, 2.4):
                e.put(e.ell(x + c * L * u - s * v + (u * 2 - 1) * c, y + s * L * u + c * v + (u * 2 - 1) * s, 2.9, 2.6), B, 0.64, soft=1.2, form=0.45, edge=1, cast=0.3)
    for q in ((22, 48, 24, 12), (124, 60, 28, -16), (66, 78, 20, 6), (152, 22, 18, 30), (8, 18, 20, -10), (104, 14, 16, 50)):
        bone(*q)
    e.lies([(76, 44), (100, 40), (118, 46), (114, 54), (84, 54)])
    for i in range(4):           # ribs
        x = 128 + i * 8; e.put(e.limb([(x, 50, 1.8), (x + 5, 38, 1.6), (x + 1, 28, 1)]), B, 0.56, soft=0.9, form=0.45, edge=1, cast=0.3)
    e.put(e.poly([(78, 34), (80, 22), (92, 16), (106, 18), (113, 28), (111, 38), (104, 42), (103, 50), (87, 50), (86, 43)]), B, 0.60, soft=4, form=0.45, tex=0.07 * e.at(SOFT, X, Y, 6), edge=1, cast=0.4)
    for x in (88, 102):
        e.put(e.ell(x, 34, 4.6, 5), SOOT, 0.12, soft=1.4, edge=0.7, cast=0)
    e.put(e.poly([(95, 38), (97.6, 43), (92.4, 43)], False), SOOT, 0.14, soft=0.8, edge=0.5, cast=0)
    for x in range(89, 104, 3):
        e.line([(x, 45), (x, 50)], 0.9, '#5a4c48')
    e.crack([(98, 17), (95, 23), (98, 28)], None, 1)
    return e


def cage(broken):
    e = Easel(84, 72); X, Y = e.X, e.Y
    e.lies([(6, 60), (42, 56), (78, 59), (83, 65), (50, 70), (10, 69)])
    if broken:
        for x0, y0, x1, y1 in ((8, 62, 46, 54), (38, 50, 74, 60), (24, 68, 62, 65), (60, 68, 78, 56)):
            e.put(e.limb([(x0, y0, 2.8), (x1, y1, 2.6)]), WOOD, 0.5, soft=1.2, form=0.4, tex=0.12 * e.at(FINE, X, Y, 4), edge=1, cast=0.5)
        for i in range(8):
            x, y = 14 + 56 * float(rnd(i, 1)), 58 + 10 * float(rnd(i, 2)); e.line([(x, y), (x + 4, y - 1.6)], 1.2, '#dcc090')
        return e
    for x in (12, 27, 42, 57, 72):
        e.put(e.limb([(x, 10, 2.7), (x + .4, 36, 3), (x, 64, 2.8)]), WOOD, 0.50 - .02 * abs(x - 30) / 10, soft=1.2, form=0.4, tex='up', grain=0.16, edge=1, cast=0.5)
        e.put(e.poly([(x - 2.4, 10), (x, 4), (x + 2.4, 10)]), WOOD, 0.74, soft=0.8, form=0.3, edge=1, cast=0)
    for y in (15, 58):
        e.put(e.limb([(4, y, 3), (42, y + .6, 3.3), (80, y, 3)]), WOOD, 0.56, soft=1.3, form=0.42, tex='lie', grain=0.15, edge=1, cast=0.6)
        for x in (12, 27, 42, 57, 72):
            e.line([(x - 3.4, y - 3.6), (x + 3.4, y + 3.6)], 1.7, '#c2a26c'); e.line([(x + 3.4, y - 3.6), (x - 3.4, y + 3.6)], 1.7, '#94733f')
    e.put(e.poly([(38, 32), (50, 32), (50, 44), (38, 44)], False), IRON, 0.52, soft=1.4, form=0.4, edge=1, cast=0.5); e.put(e.limb([(41, 32, 1.3), (41.4, 26, 1.3), (46.6, 26, 1.3), (47, 32, 1.3)]), IRON, 0.6, soft=0.7, form=0.4, edge=1, cast=0.3); e.line([(44, 37), (44, 40)], 2, '#0d0c14')
    return e


# ---- The ships: what repeats along them -------------------------------------------------------------------
def hull(kind):
    """256 x 60 of the side of a ship: lapped planks, a painted band, caulk, salt and weed at the water."""
    e = Easel(256, 60); X, Y = e.X, e.Y; bad = kind == 'cuop'; f = 2 * pi / 256
    loop = lambda fr, amp, s: amp * (np.sin(X * f * fr + s) + 0.6 * np.sin(X * f * (fr * 2 + 1) + s * 2.3 + Y * 0.21) + 0.4 * np.sin(X * f * (fr * 5 + 2) + Y * 0.5 + s))
    row = np.floor(Y / 10); l = Y - row * 10; v = (X + row * 53) % 128
    lap = 0.13 * step(3.4, 0.8, l) - 0.16 * step(7, 10, l) - 0.34 * (l < 0.7) + (rnd(row, np.floor((X + row * 53) / 128) % 2, 4) - 0.5) * 0.12 - 0.36 * (v < 0.7) - 0.3 * ((np.abs(v - 5) < .6) | (np.abs(v - 123) < .6)) * (np.abs(l - 5) < .6)
    grain = 0.05 * np.sin(Y * 3.1 + 1.4 * np.sin(X * f * 3 + row)) + 0.04 * np.sin(Y * 5.3 + 2 * np.sin(X * f * 5 + row * 2))
    fall = -0.14 * (Y - 26) / 30
    e.put(e.rect(0, 0, 256, 60), TIMB, 0.40, soft=1, form=0, tex=(lap + grain + fall).astype(np.float32), edge=0, cast=0)
    w = X / 256; ring = lambda F, x, s: e.at(F, x, Y * 1.7, s) * (1 - w) + e.at(F, x - 256, Y * 1.7, s) * w      # noise that meets itself at the edge
    n = ring(SOFT, X, 16); peel = 1.5 * n + 0.8 * ring(FINE, X, 9) + 0.8 * step(44, 60, Y) + 0.35 * step(3, 0, l)
    e.put(e.mask(peel < (0.78 if not bad else -0.35)), LIME if not bad else SOOTY, 0.66 if not bad else 0.5, soft=0.8, form=0.02, tex=((lap + fall) * .8 + grain * .5).astype(np.float32), edge=0.25, cast=0.1)
    e.put(e.cut(e.rect(0, 11, 256, 8), e.mask(peel < 1.05), True), NAVY if not bad else WINE, 0.50, soft=1, form=0.1, tex=(lap * .5).astype(np.float32), edge=0.3, cast=0.1); e.line([(0, 11), (256, 11)], 0.9, '#d8a648', 0.8); e.line([(0, 19), (256, 19)], 0.9, '#d8a648', 0.6)
    e.wash(e.rect(-2, 48, 260, 14), '#1c2a2a', 0.55, 4)
    weed = Y > 57.2 - 3.4 * np.clip(ring(FINE, X * 1.0, 7) + 0.3, 0, 1) - 1.2 * np.sin(X * f * 41) ** 2; e.put(e.mask(weed), MOSSR, 0.24, soft=1, form=0.1, tex=(0.10 * ring(FINE, X, 4)).astype(np.float32), edge=0.2, cast=0.2)
    e.flat = True; return e


SOOTY = Ramp('120f16 241d26 3a2f38 544650 74646a 9a8a88')


def port(kind):
    e = Easel(30, 40); X, Y = e.X, e.Y; M = GOLD if kind == 'khach' else IRON
    e.streak(15, 26, 12, 6, RUST, 0.5, None, 3)
    e.put(e.ell(15, 14, 12.4, 12), M, 0.5, soft=1.6, form=0.46, tex=(0.1 * np.sin(np.arctan2(Y - 14, X - 15) * 8)).astype(np.float32), edge=1, cast=0.5); g = e.ell(15, 14, 8.2, 7.8); e.put(g, GLOW, 0.62 if kind == 'khach' else 0.4, soft=2, form=-0.1, fall=0.2, edge=1, cast=0); e.line([(15, 6), (15, 22)], 1.2, '#4a2c22', 1, g); e.line([(9.6, 13), (12, 9)], 1.4, '#fff8dc', 0.9, g)
    for a in range(4):
        q = radians(45 + a * 90); e.line([(15 + 10.4 * cos(q), 14 + 10 * sin(q)), (15.4 + 10.4 * cos(q), 14 + 10 * sin(q))], 1.6, '#5a3a1c' if kind == 'khach' else '#15161c')
    return e


def gunwale(kind):
    """64 x 20 of the rail: a capped board, one post in every 64."""
    e = Easel(64, 20); X, Y = e.X, e.Y; bad = kind == 'cuop'; W_ = TIMB if bad else WOOD
    e.put(e.rect(-2, 8, 68, 9), W_, 0.36, soft=1.4, form=0.1, tex=(0.12 * np.sin(Y * 2.4 + np.sin(X * 2 * pi / 64)) - 0.1 * step(12, 17, Y)).astype(np.float32), edge=1, cast=0.2)
    e.put(e.rect(-2, 4, 68, 6), W_ if bad else LINEN, 0.52 if bad else 0.66, soft=1.2, form=0.3, tex=(0.08 * np.sin(Y * 3 + 1.4 * np.sin(X * 2 * pi / 32))).astype(np.float32), edge=1, cast=0.5)
    e.put(e.poly([(27, 2), (37, 2), (38, 18), (26, 18)], False), W_, 0.5, soft=1.2, form=0.3, tex=e.boards(X, Y, 30, 4, gap=0), edge=1, cast=0.4); e.put(e.ell(32, 3.4, 5.4, 2.6), GOLD if not bad else IRON, 0.56, soft=1.2, form=0.45, edge=1, cast=0.3)
    e.flat = True; return e


def parquet(_=0):
    """64 x 64 of the dance floor: two dark squares, two light, waxed."""
    e = Easel(64, 64); X, Y = e.X, e.Y; a, b = np.floor(X / 32), np.floor(Y / 32); odd = (a + b) % 2; along = np.where(odd > 0, Y, X) % 32; l = along % 8; k = np.floor(along / 8)
    tone = (rnd(k + 8 * b, a, 3) - 0.5) * 0.12 - 0.22 * (l < .6) + 0.06 * np.sin(l * 2.6 + np.sin(np.where(odd > 0, X, Y) * 2 * pi / 32 + k)) - 0.36 * ((X % 32 < .7) | (Y % 32 < .7)) + 0.10 * step(14, 0, np.hypot(X % 32 - 11, Y % 32 - 9))
    e.put(e.rect(0, 0, 64, 64), WOOD, 0.70, soft=1, form=0, tex=tone.astype(np.float32), edge=0, cast=0); e.put(e.mask(odd > 0), WINE, 0.44, soft=1, form=0, tex=tone.astype(np.float32), edge=0, cast=0)
    e.flat = True; return e


def gangway(_=0):
    """132 x 128 of loose planks laid from ship to ship."""
    e = Easel(136, 128); X, Y = e.X, e.Y
    for k in range(8):
        x = 3 + k * 16.4; u = X - x; e.put(e.rect(x, -4, 15, 136), WOOD, 0.48 + 0.12 * float(rnd(k, 3)), soft=1.4, form=0.14, tex=(0.09 * np.sin(u * 2.2 + 1.2 * np.sin(Y * 2 * pi / 128 + k)) + 0.05 * np.sin(u * 4.1 + 2 * np.sin(Y * 2 * pi / 64 + k * 2))).astype(np.float32), edge=1, cast=0.3)
    e.put(e.rect(0, 58, 136, 8), TIMB, 0.46, soft=1.2, form=0.36, tex='lie', grain=0.14, edge=1, cast=0.6)
    for k in range(8):
        for d in (4, 11):
            e.line([(3 + k * 16.4 + d, 62), (3.4 + k * 16.4 + d, 62)], 1.7, '#1c1218')
    e.flat = True; return e


def footprints(lit):
    """Where one person has to stand: a flat stone sunk in the ground, two shoe prints worn into it."""
    e = Easel(74, 42); X, Y = e.X, e.Y
    slab = e.poly([(6, 22), (9, 12), (22, 5), (40, 3.4), (58, 6), (68, 14), (69, 24), (60, 33), (42, 37.6), (22, 36), (10, 31)])
    e.put(slab, STONEG, 0.56 if lit else 0.47, soft=1.6, form=0.26, tex=(0.10 * e.at(SOFT, X, Y, 9) + 0.07 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0)
    e.crack([(12, 17), (18, 19), (22, 25), (29, 34)], slab, 0.7, 0.6); e.crack([(60, 9), (57, 14), (62, 20)], slab, 0.7, 0.6)
    e.moss(slab, 0.18, 7, 6)
    for s in (-1, 1):
        x = 37 + s * 8.4
        for m in (e.poly([(x - 5, 11.4), (x - 1.6 + s, 7.4), (x + 3.4 + s * .6, 8.6), (x + 5, 14), (x + 3.4, 21), (x - 3.2, 21), (x - 5.2, 16)]), e.poly([(x - 3.4, 24), (x + 3, 24), (x + 3.6, 28.6), (x, 31.4), (x - 3.8, 29)])):
            e.put(m, GOLD if lit else STONEG, 0.62 if lit else 0.24, soft=1, form=-0.3, tex=0.06 * e.at(SOFT, X, Y, 6), edge=0.7, cast=0)
    return e


KEM = Ramp('6a4a4c a8807a d8b8a4 f2dcc6 fdf1e0 ffffff')
HONG = Ramp('4a1c34 86365a c85c84 ee8cac ffb8cc ffe4ea')
XOP = Ramp('3a2016 6a3e22 9c6a38 c8964e e4bc78 f6dca4')
DAU = Ramp('3a0a18 78142a b8242e e2443a f57a5c ffc0a0')


def berry(_=0):
    e = Easel(16, 16)
    e.put(e.poly([(3.4, 5.6), (8, 4.2), (12.8, 5.6), (12, 10), (8, 14.4), (4, 10)]), DAU, 0.56, soft=2, form=0.5, edge=1, cast=0)
    for x, y in ((6.2, 7.6), (9.6, 7.4), (8, 10), (10.6, 9.6), (6, 10.4)):
        e.line([(x, y), (x + 0.1, y + 0.7)], 0.8, '#ffe08a')
    for a in (-1, 0, 1):
        e.put(e.poly([(7.2 + a, 5.4), (8 + a * 3.8, 2.4 + abs(a) * 1.4), (8.8 + a, 5.4)], False), Ramp('12301c 1f5a2c 358a3a 5fb64e 9ada74 d4f4b0'), 0.6, soft=0.7, form=0.4, edge=0.8, cast=0.2)
    return e


def tier(e, x, y, rx, ry, h, ramp, drip, lean=0.0, seed=0, bite=None):
    """One round of the cake: the side, the cream that ran down over it, the top. (x, y): middle of the top."""
    X, Y = e.X, e.Y; low = y + h
    side = e.poly([(x - rx, y), (x - rx + lean, low), (x - rx * .72 + lean, low + ry * .7), (x + lean, low + ry), (x + rx * .72 + lean, low + ry * .7), (x + rx + lean, low), (x + rx, y)], False)
    if bite:
        side = e.cut(side, e.join(*[e.ell(*b) for b in bite]))
        for b in bite:
            e.put(e.cut(e.ell(b[0], b[1] + 1, b[2] * .96, b[3] * .96), e.poly([(x - rx, y), (x - rx + lean, low), (x + lean, low + ry), (x + rx + lean, low), (x + rx, y)], False), True), XOP, 0.36, soft=1.4, form=0.16, tex=(0.16 * e.at(FINE, X, Y, 3) + 0.24 * (np.abs(Y - b[1] - 1) < 1.1)).astype(np.float32), edge=0.7, cast=0)
    e.put(side, ramp, 0.60, soft=1.6, form=0.10, tex=(e.round_(np.clip((X - x) / rx, -1, 1), 0.42) + 0.04 * e.at(SOFT, X, Y, 7)).astype(np.float32), edge=1, cast=0.5)
    # a rope of cream round the foot of it
    n = max(7, int(rx / 3.1))
    for i in range(n + 1):
        a = pi * i / n; bx, by = x + lean - (rx + .6) * cos(a), low + ry * sin(a) * .96
        if not bite or all(np.hypot(bx - b[0], by - b[1]) > b[2] + 1 for b in bite):
            e.put(e.ell(bx, by, 2.9, 2.5), KEM, 0.62 - 0.1 * (i / n), soft=1.4, form=0.5, edge=0.7, cast=0.3)
    # the icing on top, running down in tongues of different length
    pts = [(x - rx - .8, y)]
    for i in range(drip * 2 + 1):
        u = i / (drip * 2); a = pi * u; long = (3.4 + h * .42 * float(rnd(i, 5, seed))) if i % 2 else 1.6
        pts.append((x - (rx + .6) * cos(a), y + ry * sin(a) + long))
    pts += [(x + rx + .8, y), (x + rx * .7, y - ry * .72), (x, y - ry), (x - rx * .7, y - ry * .72)]
    icing = e.poly(pts)
    if bite:
        icing = e.cut(icing, e.join(*[e.ell(*b) for b in bite]))
    e.put(icing, KEM, 0.70, soft=1.8, form=0.28, tex=(e.round_(np.clip((X - x) / rx, -1, 1), 0.2) + 0.03 * e.at(SOFT, X, Y, 6)).astype(np.float32), edge=0.9, cast=0.5)
    e.put(e.ell(x, y - ry * .08, rx * .86, ry * .78), KEM, 0.86, soft=1.4, form=0.08, edge=0.12, cast=0)


def cake(state):
    """Three tiers on a tea trolley with brass wheels. 0: whole, 1: knocked about, 2: flat on its face."""
    e = Easel(108, 128); X, Y = e.X, e.Y
    e.lies([(8, 116), (54, 112), (100, 115), (106, 119), (60, 125), (12, 123)])
    for x in (18, 90):
        e.put(e.limb([(x, 90, 1.9), (x, 112, 1.7)]), GOLD, 0.48, soft=0.9, form=0.5, edge=1, cast=0.3)
        e.put(e.ell(x, 114, 6, 6), IRON, 0.42, soft=1.2, form=0.4, edge=1, cast=0.3); e.put(e.ell(x, 114, 2.4, 2.4), GOLD, 0.6, soft=0.8, form=0.5, edge=0.8, cast=0.2)
    e.put(e.rect(16, 104, 76, 4), GOLD, 0.44, soft=1, form=0.4, edge=0.95, cast=0.4)
    e.put(e.limb([(96, 88, 1.8), (102, 78, 1.8), (104, 68, 2)]), GOLD, 0.56, soft=0.9, form=0.5, edge=1, cast=0.3)
    cloth = e.poly([(6, 83), (102, 83), (102, 95), (96, 100), (88, 95), (79, 101), (70, 95), (61, 101), (52, 95), (43, 101), (34, 95), (25, 101), (16, 95), (8, 99)])
    e.put(cloth, Ramp('2a2c4c 4c5a86 8094bc b4c6de deeaf4 ffffff'), 0.68, soft=1.6, form=0.2, folds=[([(x, 86), (x + 1, 98)], 2.4, -0.4) for x in (17, 35, 53, 71, 89)], edge=1, cast=0.5)
    e.put(e.poly([(4, 82), (14, 76), (94, 76), (104, 82), (102, 86), (6, 86)], False), Ramp('2a2c4c 4c5a86 8094bc b4c6de deeaf4 ffffff'), 0.80, soft=1.2, form=0.14, edge=0.9, cast=0.3)
    e.put(e.ell(54, 80, 43, 5), STEEL, 0.76, soft=1.4, form=0.4, edge=0.95, cast=0.4)
    if state == 2:
        e.put(e.poly([(12, 78), (16, 66), (28, 62), (40, 54), (52, 60), (66, 55), (80, 63), (92, 66), (98, 77), (84, 83), (54, 85), (24, 84)]), HONG, 0.56, soft=5, form=0.36, tex=(0.10 * e.at(SOFT, X, Y, 8)).astype(np.float32), edge=1, cast=0.5)
        e.put(e.poly([(18, 70), (30, 61), (41, 53), (53, 59), (66, 54), (82, 63), (91, 70), (80, 70), (74, 76), (66, 68), (56, 74), (47, 66), (38, 73), (30, 68)]), KEM, 0.72, soft=3, form=0.4, edge=0.9, cast=0.5)
        for x, y, r in ((24, 77, 6), (76, 78, 7), (50, 79, 5)):
            e.put(e.poly([(x - r, y + r * .3), (x - r * .4, y - r * .7), (x + r * .7, y - r * .5), (x + r, y + r * .4), (x, y + r * .6)]), XOP, 0.5, soft=1.4, form=0.4, tex=(0.2 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0.9, cast=0.3)
        e.put(e.limb([(66, 58, 1.6), (76, 49, 1.5)]), Ramp('1c2c50 2f5a8c 5a94c8 92c4e8 c8e6f8 ffffff'), 0.62, soft=0.7, form=0.4, tex=(0.3 * (np.sin((X + Y) * 1.2) > 0)).astype(np.float32), edge=0.95, cast=0.2)
        return e
    hurt = state == 1
    tier(e, 54, 60, 37, 6.4, 16, HONG, 9, 0, 2, [(84, 70, 9, 8)] if hurt else None)
    tier(e, 54 + (2 if hurt else 0), 41, 26, 4.8, 15, Ramp('4a3a52 7e6a92 b09ac4 d2c0e2 eadff4 fbf6ff'), 7, 0, 4, [(31, 50, 6, 7)] if hurt else None)
    tier(e, 54 + (6 if hurt else 0), 24, 16, 3.4, 13, HONG, 5, -3 if hurt else 0, 7)
    # one candle, not yet lit
    x, d = (62, 4) if hurt else (54, 0)
    e.put(e.limb([(x, 21, 1.6), (x + d, 7, 1.5)]), Ramp('1c2c50 2f5a8c 5a94c8 92c4e8 c8e6f8 ffffff'), 0.62, soft=0.7, form=0.4, tex=(0.34 * (np.sin((X + Y * 1.2) * 1.3) > 0)).astype(np.float32), edge=1, cast=0.2)
    e.line([(x + d, 6), (x + d + .4, 3.6)], 0.9, '#3a2a30')
    # the card on it: two letters
    e.spin(40, 66, -4); e.put(e.rect(26, 60, 24, 14), PAPER, 0.74, soft=0.8, form=0.12, edge=1, cast=0.5)
    for a, b in (((36, 64.4), (33, 63.8)), ((33, 63.8), (31.6, 67)), ((31.6, 67), (33.2, 70.2)), ((33.2, 70.2), (36, 69.4)), ((40, 70.4), (40, 64)), ((40, 64), (44.4, 70.4)), ((44.4, 70.4), (44.4, 64))):
        e.line([a, b], 1.3, '#a02a3c')
    for x in (38, 46.6):
        e.line([(x, 70), (x, 70.5)], 1.4, '#a02a3c')
    e.spin()
    return e


SMALL = {'dauchan0': lambda: footprints(False), 'dauchan1': lambda: footprints(True), 'giot': drop, 'gio': basket, 'khoa': key, **{'so%d' % k: (lambda k=k: desk(k)) for k in (0, 1)}, **{'vang%d' % k: (lambda k=k: goldbox(k)) for k in (0, 1)}, 'giaytim': note, 'lua': torch,
         **{'to%d' % k: (lambda k=k: noodles(k)) for k in (0, 1)}, **{'bay%d' % k: (lambda k=k: jaws(k)) for k in (0, 1)}, 'xuong': bones, **{'cui%d' % k: (lambda k=k: cage(k)) for k in (0, 1)},
         **{n + '_' + k: (lambda f=f, k=k: f(k)) for n, f in (('mantau', hull), ('cuatron', port), ('lancan', gunwale)) for k in ('khach', 'cuop')}, 'sannhay': parquet, 'cauvan': gangway, **{'banhkem%d' % k: (lambda k=k: cake(k)) for k in range(3)}, 'dautay': berry}
