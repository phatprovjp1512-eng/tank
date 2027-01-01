"""What shuts the way out while a boss is fought: one kind for each of them, out of the place it stands in.
A gate is a row of these, side by side or one behind the other (hunt-art.js: GATES), so each is a thing with a
front and no direction. Two of each kind, and for the built ones a post (…p) that stands there all the time."""
from math import cos, pi, radians, sin

import numpy as np

from brush import FINE, SOFT, Ramp
from rig import BONE, BRICK, GOLD, IRON, LEATH, LINEN, PAPER, SOOT, STEEL, STONEG, WINE, WOOD
from stuff import *  # noqa: F401,F403
from stuff import Easel, rnd, step
from chat import across, alu, band, casting, enamel, flaked, granite, rim, rivet, rock, scratch
from things import GOO

SILK = Ramp('4a4460 7d7894 aeabc0 d4d2de f0eef2 ffffff')
EMBER = Ramp('3a0c16 8a1c1c d8461e f68a2a fdc850 fff6c4')
QUICK = Ramp('1d1a38 45447a 7e8cba b4c8e4 e0ecf8 ffffff')         # looking glass
JADE = Ramp('0f2a2a 1d5048 2f8068 58b088 98d8a8 dcf6d0')
WET = Ramp('171b2a 2b3a4a 47606a 6e8a8c a0b4ac d2dccc')


def slime(k):
    """vua: a lump of the king's own slime, with what it has rolled over."""
    e = Easel(76, 70); X, Y = e.X, e.Y; G = GOO[0]
    e.lies([(4, 58), (38, 53), (72, 57), (75, 63), (44, 69), (6, 67)])
    body = e.poly([(5, 60), (3, 44), (12, 30), (20, 20 if k else 27), (34, 8 if k else 16), (50, 13 if k else 11), (62, 27), (72, 42), (71, 60), (54, 66), (22, 66)])
    e.put(body, G, 0.46, soft=9, form=0.44, fall=0.16, tex=(0.07 * e.at(SOFT, X, Y, 12)).astype(np.float32), edge=1, cast=0.4)
    if k:            # a rice sack half gone in
        e.spin(50, 42, 24); e.put(e.poly([(40, 33), (46, 30), (43, 25), (49, 27), (55, 25), (53, 30), (60, 33), (61, 50), (57, 55), (43, 55), (39, 50)]), LINEN, 0.50, soft=2.4, form=0.4, tex=(0.10 * (np.sin(X * 1.6) > 0.4) + 0.06 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=0.7, cast=0.3); e.line([(45, 30.4), (54, 30.4)], 2.2, '#8a5a30'); e.line([(46, 40), (54, 40)], 1.8, '#a03a34'); e.line([(47, 44), (53, 44)], 1.8, '#a03a34'); e.spin()
        e.wash(e.poly([(34, 48), (68, 44), (68, 60), (34, 62)]), '#63b852', 0.62, 2, body)
    else:
        for x, y, d in ((22, 42, 20), (50, 50, -28), (44, 28, 50)):
            c, s = cos(radians(d)), sin(radians(d)); e.put(e.poly([(x - 6 * c, y - 6 * s), (x + 2 * s, y - 3.6 * c), (x + 6 * c, y + 6 * s), (x - 2 * s, y + 3.6 * c)]), LEAFR, 0.42, soft=1, form=0.3, edge=0.6, cast=0.2)
        e.wash(e.rect(10, 26, 54, 34), '#63b852', 0.34, 2, body)
    for x, y, r in ((24, 34, 4.4), (58, 44, 3.4), (16, 52, 2.8), (36, 22, 2.8)):
        e.put(e.ell(x, y, r, r), G, 0.72, soft=1.6, form=-0.3, edge=0.35, cast=0); e.line([(x - r * .4, y - r * .4), (x - r * .3, y - r * .5)], 1.4, '#ffffff', 0.9)
    e.line([(16, 40), (20, 30), (27, 22)], 3, '#f2ffd0', 0.75); e.line([(30, 18), (31, 17.4)], 2.6, '#f2ffd0', 0.75)
    for x, w in ((13, 6), (33, 8), (56, 7)):
        e.put(e.poly([(x - w, 60), (x - w * .6, 66), (x, 68), (x + w * .7, 66), (x + w, 60)]), G, 0.60, soft=2, form=0.4, edge=0.4, cast=0)
    return e


def silk(k):
    """nhenchua: web wound round what it found: a stump, a little one of the goats' bells."""
    e = Easel(66, 90); X, Y = e.X, e.Y
    e.lies([(4, 78), (34, 73), (62, 77), (65, 83), (38, 89), (6, 87)])
    top = 8 if k else 18
    for s in (-1, 1):
        e.put(e.limb([(33 + s * 6, 40, 2.6), (33 + s * 18, 22 + 5 * s, 2), (33 + s * 25, 9 + 7 * s * (1 - k), 1.2)]), TIMB, 0.34, soft=1, form=0.4, tex='up', grain=0.14, edge=1, cast=0.3)
    body = e.poly([(6, 82), (12, 64), (17, 46), (22, 28), (28, top), (38, top - 2), (45, 26), (50, 44), (55, 62), (61, 82), (34, 87)])
    turn = np.sin((Y + 0.42 * X + 3 * np.sin(X * 0.13)) * 0.86); turn2 = np.sin((Y - 0.55 * X) * 0.62)
    e.put(body, SILK, 0.56, soft=6, form=0.4, fall=0.14, tex=(0.10 * turn + 0.07 * turn2 + 0.05 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.4)
    for pts in ([(1, 70), (16, 56), (30, 50), (48, 58), (65, 68)], [(3, 44), (18, 40), (34, 34), (50, 38), (64, 46)], [(8, 24), (24, 26), (36, 20), (56, 24)]):
        e.line(pts, 1.5, '#ffffff', 0.9)
    for x0, y0, x1, y1 in ((12, 64, 2, 86), (54, 62, 64, 86), (22, 30, 6, 22), (45, 28, 62, 14)):
        e.line([(x0, y0), (x1, y1)], 1.1, '#e6e4ee', 0.85)
    if k:
        e.put(e.ell(33, 48, 9, 13), SILK, 0.70, soft=3, form=0.5, tex=(0.12 * np.sin((Y + X * .3) * 1.5)).astype(np.float32), edge=0.7, cast=0.4)
    else:
        e.put(e.poly([(28, 52), (30, 46), (36, 46), (38, 52), (40, 57), (26, 57)]), GOLD, 0.5, soft=1.4, form=0.5, edge=0.95, cast=0.4); e.line([(33, 58), (33, 60)], 2.2, '#4a3014'); e.line([(33, 46), (32, 38)], 1.2, '#ffffff')
    return e


def boulder(k):
    """cua: rock out of the pond, still wet, pulled in front of the way in like a lid."""
    e = Easel(80, 72); X, Y = e.X, e.Y
    e.lies([(3, 60), (40, 54), (77, 59), (79, 65), (44, 71), (6, 69)])
    for i, (x, y, a, b, l) in enumerate(((40, 38, 37, 29, .46),) if k else ((56, 37, 22, 27, .42), (26, 46, 23, 19, .50))):
        m = rock(e, x, y, a, b, l, i + k * 5 + 3, 0.20, WET); e.wash(e.cut(m, e.mask(Y > y + b * .5), True), '#0e1626', 0.4, 2); e.wash(e.cut(e.blot(m, 0.10, 4, 6), e.mask(Y < y), True), '#eef6ee', 0.6, 0.2)          # wet: small hard lights on the upper faces
    for x, y, r in ((16, 56, 3.4), (21, 59, 2.8), (14, 61, 2.4), (62, 57, 3), (67, 53, 2.4)):            # limpets: ribbed little tents
        e.put(e.poly([(x - r, y + r * .7), (x - .4, y - r), (x + r, y + r * .7)]), LIME, 0.42, soft=0.7, form=0.4, tex=(0.2 * np.sin(X * 2.4)).astype(np.float32), edge=1, cast=0.4)
    e.tufts(6, 74, 67, 2 + k, 7, 5)
    return e


def glass(k):
    """lo: the sand of the mouth run together and standing up red."""
    e = Easel(68, 92); X, Y = e.X, e.Y
    e.lies([(4, 80), (34, 75), (64, 79), (67, 85), (38, 91), (6, 89)])
    e.put(e.poly([(3, 84), (10, 74), (32, 70), (56, 73), (65, 83), (52, 89), (16, 89)]), EMBER, 0.24, soft=3, form=0.3, tex=(0.14 * e.at(SOFT, X, Y, 7)).astype(np.float32), edge=1, cast=0.3)
    spikes = [(18, 80, 8, 26, -7), (50, 80, 9, 16, 6), (34, 84, 11, 4, -1)] if k else [(48, 78, 8, 30, 8), (22, 80, 10, 8, -5), (40, 84, 9, 34, 3)]
    for x, y, w, y1, lean in spikes:
        m = e.poly([(x - w, y), (x - w * .8 + lean * .5, y - (y - y1) * .56), (x + lean, y1), (x + w * .74 + lean * .5, y - (y - y1) * .62), (x + w, y), (x, y + 4)], False)
        e.put(m, EMBER, 0.62, soft=2.4, form=0.2, fall=-0.42, tex=(0.05 * e.at(SOFT, X, Y, 8)).astype(np.float32), edge=1, cast=0.35)
        e.put(e.poly([(x - w * .1, y + 2), (x + w * .12 + lean * .5, y - (y - y1) * .5), (x + lean, y1), (x + w * .74 + lean * .5, y - (y - y1) * .62), (x + w, y)], False), EMBER, 0.42, soft=2, form=0.1, fall=-0.4, edge=0.4, cast=0)
        e.line([(x - w * .62 + lean * .2, y - 8), (x - w * .5 + lean * .6, y - (y - y1) * .62)], 1.8, '#fffbe0', 0.9)
    for i in range(9):
        x, y = 6 + 56 * float(rnd(i, 1, k)), 80 + 7 * float(rnd(i, 2, k)); e.line([(x, y), (x + 1.6, y - 1)], 1.6, '#fdc850')
    return e


def tablet(k):
    """nghe: slabs of the fallen gate getting up again. One of them has the face of the one who keeps it."""
    e = Easel(64, 92); X, Y = e.X, e.Y
    e.lies([(3, 80), (32, 75), (61, 79), (63, 85), (36, 91), (5, 89)])
    m = e.poly([(7, 86, 1), (6, 30, 1), (10, 16, 1), (22, 8, 1), (38, 5, 1), (52, 12, 1), (58, 24, 1), (57, 86, 1)] if k else [(6, 86, 1), (8, 22, 1), (17, 24, 1), (24, 12, 1), (37, 16, 1), (45, 8, 1), (57, 20, 1), (58, 86, 1)], False)
    e.put(m, ROCK, 0.56, soft=3, form=0.22, fall=0.2, tex=(e.stones(X, Y - 4, 70, 42, 5 + k, wob=0.5, vary=0.10, deep=0.34) * (0.5 if k else 1) + 0.08 * e.at(FINE, X, Y, 4) + 0.06 * e.at(SOFT, X, Y, 9)).astype(np.float32), edge=1, cast=0.4)
    if k:             # the nghê: brow, eyes, a wide mouth, all cut in
        for s in (-1, 1):
            e.put(e.ell(32 + s * 11, 40, 6.4, 6), ROCK, 0.72, soft=1.6, form=0.4, edge=0.8, cast=0.3); e.put(e.ell(32 + s * 10, 41, 2.6, 3), SOOT, 0.12, soft=0.8, edge=0.3, cast=0)
            e.put(e.limb([(32 + s * 3, 34, 2.4), (32 + s * 12, 30, 2.8), (32 + s * 19, 33, 1.6)]), ROCK, 0.74, soft=1, form=0.4, edge=0.8, cast=0.3)
            e.put(e.limb([(32 + s * 17, 50, 1.8), (32 + s * 20, 58, 2), (32 + s * 15, 62, 1.4)]), ROCK, 0.68, soft=1, form=0.4, edge=0.7, cast=0.2)
        e.put(e.ell(32, 49, 7, 4.8), ROCK, 0.74, soft=1.8, form=0.4, edge=0.8, cast=0.4)
        e.put(e.poly([(17, 58), (32, 61), (47, 58), (43, 69), (32, 72), (21, 69)]), SOOT, 0.12, soft=1.4, edge=0.7, cast=0)
        for x in (22, 27, 32, 37, 42):
            e.put(e.poly([(x - 2.4, 59.4), (x + 2.4, 59.4), (x, 64.6)], False), LIME, 0.66, soft=0.6, form=0.3, edge=0.4, cast=0.2)
    else:
        for y in (34, 50, 66):
            e.line([(12, y + 2), (20, y - 4), (32, y + 2), (44, y - 4), (53, y + 2)], 1.8, '#2e2c3a', 0.8); e.line([(12, y + 3.8), (20, y - 2.2), (32, y + 3.8), (44, y - 2.2), (53, y + 3.8)], 1, '#d8d6c4', 0.6)
    e.moss(m, 0.13, 8 + k, 8); e.crack([(50, 14), (46, 26), (51, 36), (47, 44)], m, 1.1); e.tufts(4, 60, 87, 6 + k, 7, 5)
    return e


def column(k):
    """tuongquan: the temple shuts itself: square posts of old stone with a band of gold and one of jade."""
    e = Easel(48, 100); X, Y = e.X, e.Y
    e.lies([(2, 88), (24, 84), (46, 87), (47, 93), (28, 99), (4, 97)])
    u = np.clip((X - 24) / 17, -1, 1); m = e.rect(7, 12, 34, 80)
    e.put(m, STONEG, 0.54, soft=2, form=0.10, fall=0.12, tex=(e.round_(u, 0.26) + 0.08 * e.at(FINE, X, Y, 4) + 0.06 * e.at(SOFT, X, Y, 9)).astype(np.float32), edge=1, cast=0.4)
    e.put(e.poly([(4, 14), (8, 4), (40, 4), (44, 14), (42, 18), (6, 18)], False), STONEG, 0.68, soft=1.8, form=0.3, tex=(0.08 * e.at(SOFT, X, Y, 6)).astype(np.float32), edge=1, cast=0.6)
    for y, R in ((25, GOLD), (74, JADE if k else GOLD)):
        e.put(e.rect(5.4, y, 37.2, 8), R, 0.52, soft=1.4, form=0.24, tex=(e.round_(u, 0.4) + 0.10 * (np.abs((X % 7) - 3.5) < 0.8)).astype(np.float32), edge=0.95, cast=0.5)
    if k:                       # a ring of jade
        e.put(e.ell(24, 53, 12, 13), JADE, 0.56, soft=2.4, form=0.5, edge=0.95, cast=0.4); e.put(e.ell(24, 53, 5, 6), STONEG, 0.26, soft=1.4, form=0, edge=0.8, cast=0); e.line([(17, 47), (20, 43)], 1.8, '#f2ffe8', 0.8)
    else:                       # crossed blades
        for s in (-1, 1):
            e.put(e.limb([(24 - s * 10, 67, 1.6), (24 + s * 8, 42, 2.2), (24 + s * 10, 38, 0.8)]), GOLD, 0.62, soft=0.8, form=0.4, edge=0.95, cast=0.4); e.line([(24 - s * 10, 59), (24 - s * 4, 63)], 2, '#8a5a24')
    e.crack([(36, 34), (33, 44), (37, 52)], m, 1); e.moss(e.rect(7, 78, 34, 14), 0.2, 4 + k, 6); e.tufts(3, 45, 93, 3 + k, 6, 5)
    return e


def jelly(k):
    """nhot: the palace shuts a door the way it does everything: with pudding."""
    e = Easel(62, 92); X, Y = e.X, e.Y; G = GOO[3 if k else 2]
    e.lies([(3, 80), (31, 75), (59, 79), (61, 85), (34, 91), (5, 89)])
    m = e.poly([(6, 84), (9, 58), (8, 38), (13, 20), (31, 13), (49, 20), (54, 38), (53, 58), (57, 84), (32, 89)]); u = np.clip((X - 31) / 25, -1, 1)
    e.put(m, G, 0.52, soft=7, form=0.36, fall=0.10, tex=(0.11 * np.cos(u * 11) * step(16, 30, Y) + 0.05 * e.at(SOFT, X, Y, 12)).astype(np.float32), edge=1, cast=0.4)
    e.put(e.poly([(14, 27), (17, 15), (31, 9), (46, 15), (49, 27), (44, 34), (39, 27), (33, 36), (26, 28), (19, 35)]), Ramp('6a4a4c a8807a d8b8a4 f2dcc6 fdf1e0 ffffff'), 0.66, soft=3, form=0.4, edge=0.95, cast=0.5)
    e.put(e.ell(31, 10, 7, 6.6), Ramp('3a0a18 78142a b8242e e2443a f57a5c ffc0a0'), 0.52, soft=2.4, form=0.5, edge=1, cast=0.5); e.line([(28, 7.4), (29, 6.8)], 1.8, '#ffffff'); e.line([(32, 4), (36, 0.8)], 1.2, '#3c7a34')
    e.line([(14, 62), (13.4, 46), (16, 38)], 3, '#ffffff', 0.7); e.line([(15, 70), (15.2, 71)], 2.6, '#ffffff', 0.7)
    for x, y, r in ((38, 50, 3), (28, 62, 2.4), (43, 68, 3.2), (26, 46, 2)):
        e.put(e.ell(x, y, r, r), G, 0.72, soft=1.2, form=-0.3, edge=0.3, cast=0)
    return e


def logs(k):
    """xe: the night gate of the wharf: two tarred piles, a chain through both."""
    e = Easel(46, 96); X, Y = e.X, e.Y
    e.lies([(2, 84), (23, 80), (44, 83), (45, 89), (26, 95), (4, 93)])
    for i, x in enumerate((13, 33)):
        y0 = (6, 10)[(i + k) % 2]
        e.put(e.poly([(x, y0), (x + 6, y0 + 10), (x + 10, y0 + 14), (x + 10.4, 89), (x - 10.4, 89), (x - 10, y0 + 14), (x - 6, y0 + 10)], False), BARKR, 0.50, soft=2.4, form=0.14, tex=e.bark(X, Y, 3.6, i + 3 * k) + e.round_(np.clip((X - x) / 10.4, -1, 1), 0.4), edge=1, cast=0.4)
        e.put(e.poly([(x, y0), (x + 6.4, y0 + 10), (x + 9.6, y0 + 15), (x, y0 + 18), (x - 9.6, y0 + 15), (x - 6.4, y0 + 10)], False), WOOD, 0.70, soft=1.6, form=0.36, tex=e.boards(X, Y, 4, 3 + i), edge=0.95, cast=0.2)
        e.wash(e.rect(x - 10, 74, 20, 15), '#141018', 0.6, 2)
    for y in (38, 66):
        e.put(e.rect(1, y, 44, 6), IRON, 0.50, soft=1.4, form=0.4, tex=(0.10 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.6)
        for x in (6, 23, 40):
            e.line([(x, y + 3), (x + .4, y + 3)], 2.6, '#c8ccd0')
    if k:
        for i in range(6):
            x = 4 + i * 7.6; e.put(e.ell(x, 53 + 3.4 * sin(i / 5 * pi), 4.6, 3), IRON, 0.62 if i % 2 else 0.48, soft=0.9, form=0.4, edge=1, cast=0.4)
        e.put(e.rect(16, 52, 14, 13), GOLD, 0.52, soft=1.6, form=0.4, edge=1, cast=0.5); e.line([(23, 57), (23, 61)], 2.4, '#241810')
    else:
        for i in range(7):
            x = 2 + i * 7; e.put(e.ell(x, 53 + 4.4 * sin(i / 6 * pi), 4.6, 3), IRON, 0.48 if i % 2 else 0.62, soft=0.9, form=0.4, edge=1, cast=0.4)
    return e


def barrow(k):
    """lang: whatever a village can push into a road at night."""
    e = Easel(84, 80); X, Y = e.X, e.Y
    e.lies([(3, 68), (42, 62), (81, 67), (83, 73), (46, 79), (5, 77)])
    if k:                       # a cart on its side
        e.put(e.poly([(8, 30), (70, 22), (76, 50), (12, 60)], False), WOOD, 0.52, soft=2, form=0.2, tex=e.boards(Y + X * .13, X, 9, 4), edge=1, cast=0.5)
        for x0, y0, x1, y1 in ((4, 31, 74, 21), (8, 61, 79, 51)):
            e.put(e.limb([(x0, y0, 3), (x1, y1, 3)]), TIMB, 0.56, soft=1.2, form=0.4, tex='lie', grain=0.14, edge=1, cast=0.5)
        cx, cy = 34, 51; ring = [(cx + 20 * cos(a), cy + 20 * sin(a), 3.4) for a in (i / 36 * 2 * pi for i in range(37))]
        for i in range(4):
            a = i / 4 * pi + .3; e.put(e.limb([(cx - 18 * cos(a), cy - 18 * sin(a), 1.9), (cx + 18 * cos(a), cy + 18 * sin(a), 1.9)]), WOOD, 0.60, soft=1, form=0.4, edge=0.95, cast=0.4)
        e.put(e.limb(ring), TIMB, 0.54, soft=1.6, form=0.45, edge=1, cast=0.5); e.put(e.ell(cx, cy, 5.4, 5.4), IRON, 0.54, soft=1.6, form=0.45, edge=1, cast=0.4)
        e.put(e.poly([(56, 60), (60, 44), (74, 42), (81, 54), (79, 70), (60, 71)]), LINEN, 0.56, soft=3, form=0.42, tex=(0.07 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.5); e.line([(66, 45), (71, 45)], 2.4, '#8a5a34')
    else:                       # a door, a bench, a jar
        e.put(e.poly([(14, 12), (52, 7), (58, 62), (18, 66)], False), GREYW, 0.52, soft=1.8, form=0.18, tex=e.boards(X - Y * .09, Y, 10, 6), edge=1, cast=0.5)
        for y in (22, 48):
            e.put(e.limb([(15 + y * .06, y, 2.8), (54 + y * .08, y - 4.6, 2.8)]), WOOD, 0.58, soft=1.2, form=0.4, tex='lie', grain=0.13, edge=1, cast=0.5)
        e.put(e.poly([(52, 70), (49, 52), (55, 40), (72, 40), (79, 52), (76, 70), (64, 74)]), TERRA, 0.54, soft=4, form=0.42, tex=(0.06 * e.at(SOFT, X, Y, 7)).astype(np.float32), edge=1, cast=0.5); e.put(e.ell(64, 40, 10, 3.6), TERRA, 0.70, soft=1.2, form=0.3, edge=1, cast=0.3); e.put(e.ell(64, 40.4, 7, 2), SOOT, 0.12, soft=0.8, edge=0.3, cast=0)
        e.put(e.poly([(4, 54), (48, 52), (50, 59), (4, 61)], False), WOOD, 0.66, soft=1.4, form=0.3, tex='lie', grain=0.14, edge=1, cast=0.5)
        for x in (10, 41):
            e.put(e.rect(x, 60, 6, 14), WOOD, 0.44, soft=1.2, form=0.3, edge=1, cast=0.4)
    return e


def lacquer(k):
    """phu: a leaf of the front gate: red lacquer, brass studs, a beam across."""
    e = Easel(48, 104); X, Y = e.X, e.Y
    e.lies([(2, 92), (24, 88), (46, 91), (47, 97), (28, 103), (4, 101)])
    m = e.rect(5, 6, 38, 90)
    e.put(m, WINE, 0.50, soft=2, form=0.10, fall=0.14, tex=(e.boards(X - 5, Y, 19, 3 + k, vary=0.05, grain=0.07) + 0.05 * e.at(SOFT, X, Y, 10)).astype(np.float32), edge=1, cast=0.4)
    e.put(e.poly([(3, 9), (5, 2), (43, 2), (45, 9)], False), TIMB, 0.62, soft=1.4, form=0.3, edge=1, cast=0.5); e.put(e.rect(3, 88, 42, 9), IRON, 0.46, soft=1.6, form=0.3, edge=1, cast=0.4)
    for y in (20, 34, 76):
        for x in (12, 24, 36):
            e.put(e.ell(x, y, 3.6, 3.6), GOLD, 0.56, soft=1.2, form=0.5, edge=0.95, cast=0.5); e.line([(x - 1, y - 1), (x - .8, y - 1.1)], 1.2, '#fff4c0')
    e.put(e.rect(0, 50, 48, 11), TIMB, 0.52, soft=2, form=0.36, tex='lie', grain=0.16, edge=1, cast=0.7)
    if k:
        e.put(e.ell(24, 55, 9, 9), GOLD, 0.52, soft=2.4, form=0.5, edge=1, cast=0.5); e.put(e.ell(24, 55, 4, 4), WINE, 0.3, soft=1, form=0.3, edge=0.6, cast=0); e.line([(18, 50), (20, 48)], 1.6, '#fff4c0', 0.8)
    else:
        for x in (8, 40):
            e.put(e.poly([(x - 4, 47), (x + 4, 47), (x + 4, 64), (x - 4, 64)], False), IRON, 0.54, soft=1.4, form=0.4, edge=1, cast=0.5)
    return e


def pane(k):
    """guong: looking glass that has come up out of the floor. Somebody stands in it."""
    e = Easel(66, 96); X, Y = e.X, e.Y
    e.lies([(3, 84), (33, 79), (63, 83), (65, 89), (36, 95), (5, 93)])
    for i, (x, w, y1, lean) in enumerate([(48, 13, 26, 5), (24, 18, 5, -4)] if k else [(18, 13, 30, -5), (42, 18, 8, 4)]):
        L, T, R_ = (x - w + lean * .6, 36 + y1 * .3), (x + lean, y1), (x + w * .8 + lean, 28 + y1 * .5); C = (x + lean * .7 + w * .12, 46 + y1 * .34)
        m = e.poly([(x - w, 88, 1), (*L, 1), (*T, 1), (*R_, 1), (x + w, 88, 1)], False)
        e.put(m, QUICK, 0.44, soft=1.2, form=0, fall=0.30, tex=(0.05 * e.at(SOFT, X, Y * 0.4, 18)).astype(np.float32), edge=1, cast=0.45)
        for pts, l in (([L, T, C], 0.72), ([T, R_, C], 0.52), ([R_, (x + w, 88), (x + w * .5, 88), C], 0.26), ([L, C, (x - w * .55, 88), (x - w, 88)], 0.56)):                          # it is broken, not cut: each face takes the light its own way
            f = e.put(e.cut(e.poly(pts, False), m, True), QUICK, l, soft=0.4, form=0, fall=0.16, tex=(0.05 * e.at(FINE, X, Y * .4, 4)).astype(np.float32), edge=0.45, cast=0)
        for d, s, a in ((-9, 6, 0.42), (3, 2.4, 0.36)):
            e.wash(e.poly([(x + d + 14, 10), (x + d + 14 + s, 10), (x + d - 12 + s, 88), (x + d - 12, 88)], False), '#ffffff', a, 0.2, m)
        if i:                   # its own dark figure, back to front
            e.wash(e.ell(x + lean * .3, 50, 5.4, 5.6), '#17122e', 0.66, 0.7, m); e.wash(e.poly([(x - 9, 76), (x - 6 + lean * .3, 58), (x + 6 + lean * .3, 58), (x + 9, 76), (x + 7, 88), (x - 7, 88)]), '#17122e', 0.6, 1, m)
        for p, q in ((L, C), (T, C), (R_, C)): e.line([p, q], 0.9, '#ffffff', 0.75, m)
        e.line([(x - w + 1.2, 86), (L[0] + 1.2, L[1] + 1), (T[0], T[1] + 2), (R_[0] - 1, R_[1] + 1)], 1.3, '#ffffff', 0.95, m)
    for x, y, s in ((8, 90, 3), (20, 92, 2.4), (47, 91, 3), (58, 89, 2.2)): e.put(e.poly([(x - s, y + 1), (x + .4, y - s * 1.6), (x + s, y + 1)], False), QUICK, 0.62, soft=0.4, form=0.3, edge=1, cast=0.4)        # crumbs of it on the floor
    e.crack([(34, 88), (30, 76), (36, 68)], None, 1); return e


def barrier(k):
    """thaploa: the end of the queue: a striped post, a bar, and a board that says how many seats there are."""
    e = Easel(52, 88); X, Y = e.X, e.Y; W = Ramp('5a4a58 9a8a90 ccc0bc eae0d4 faf4e8 ffffff')
    e.lies([(3, 76), (26, 72), (49, 75), (51, 81), (30, 87), (5, 85)])
    e.put(e.ell(26, 78, 15, 6.4), IRON, 0.50, soft=2, form=0.4, edge=1, cast=0.4)
    e.put(e.rect(21, 18, 10, 60), W, 0.66, soft=1.4, form=0.1, tex=e.round_(np.clip((X - 26) / 5, -1, 1), 0.4), edge=1, cast=0.4)
    for y in (28, 48, 68):
        e.put(e.poly([(21, y), (31, y - 5), (31, y + 4), (21, y + 9)], False), BRICK, 0.54, soft=1.2, form=0.1, tex=e.round_(np.clip((X - 26) / 5, -1, 1), 0.36), edge=0.3, cast=0)
    e.put(e.rect(1, 40, 50, 10), W, 0.66, soft=1.6, form=0.34, edge=1, cast=0.6)
    for x in (4, 20, 36):
        e.put(e.poly([(x, 40.6), (x + 8, 40.6), (x + 13, 49.4), (x + 5, 49.4)], False), BRICK, 0.54, soft=1.4, form=0.3, edge=0.2, cast=0)
    if k:                       # the board: 4, crossed by nobody
        e.put(e.poly([(8, 4), (44, 4), (44, 32), (8, 32)], False), WOOD, 0.44, soft=1.6, form=0.24, edge=1, cast=0.6); e.put(e.rect(11, 7, 30, 22), PAPER, 0.70, soft=1, form=0.1, edge=0.6, cast=0.3)
        for a, b in (((27, 10), (20, 21)), ((20, 21), (32, 21)), ((28, 15), (28, 26))):
            e.line([a, b], 2.8, '#a02a34')
    else:
        e.put(e.ell(26, 14, 9.4, 9.4), BRICK, 0.56, soft=2.6, form=0.5, edge=1, cast=0.5); e.put(e.rect(19, 12, 14, 4.4), W, 0.8, soft=0.8, form=0.1, edge=0.5, cast=0)
    return e


def post(kind):
    """What the built gates hang on; it stands there all day."""
    H = 124; e = Easel(48, H); X, Y = e.X, e.Y
    e.lies([(3, H - 13), (24, H - 17), (46, H - 14), (47, H - 7), (28, H - 1), (4, H - 3)])
    u = np.clip((X - 24) / 13, -1, 1)
    if kind == 'xe':
        e.put(e.poly([(11, 16, 1), (37, 16, 1), (38, H - 6, 1), (10, H - 6, 1)], False), BARKR, 0.52, soft=2.4, form=0.12, tex=e.bark(X, Y, 4, 9) + e.round_(u, 0.42), edge=1, cast=0.4)
        for y in (30, 86):
            for d in (0, 4.6, 9.2):
                e.put(e.limb([(10, y + d, 2.6), (24, y + d + 1.6, 2.8), (38, y + d, 2.6)]), Ramp('3a2a22 6a5038 96764c bc9a66 dcc090 f4e2b8'), 0.56, soft=1, form=0.4, tex=(0.16 * (np.sin(X * 1.5 + Y) > 0)).astype(np.float32), edge=0.95, cast=0.4)
        e.put(e.poly([(8, 16), (12, 8), (36, 8), (40, 16), (36, 20), (12, 20)]), WOOD, 0.66, soft=1.6, form=0.4, edge=1, cast=0.5)
        e.put(e.limb([(36, 40, 2), (45, 38, 1.8)]), IRON, 0.5, soft=1, form=0.4, edge=1, cast=0.3); e.put(e.rect(38, 42, 9, 14), GLOW, 0.66, soft=2, form=0.3, edge=1, cast=0.3); e.put(e.rect(37, 40, 11, 3), IRON, 0.4, soft=0.8, form=0.3, edge=1, cast=0.2); e.put(e.rect(37, 55, 11, 3), IRON, 0.4, soft=0.8, form=0.3, edge=1, cast=0.2)
    elif kind == 'phu':
        e.put(e.rect(12, 24, 24, H - 36), WINE, 0.48, soft=2, form=0, tex=(e.round_(u, 0.56) + 0.05 * e.at(SOFT, X, Y * .3, 6)).astype(np.float32), edge=1, cast=0.4)
        w = e.rect(12, 24, 24, H - 36); [e.crack([(x, 42 + x), (x + 1, 66 + x), (x - .6, 84)], w, 0.8, 0.5) for x in (17, 27)]; flaked(e, w, 0.14, 5, WOOD, 0.44, 4, 4); flaked(e, e.rect(12, H - 34, 24, 22), 0.2, 6, WOOD, 0.4, 4, 9)
        for y in (32, H - 30):
            e.put(e.rect(10.6, y, 26.8, 7), GOLD, 0.50, soft=1.4, form=0.2, tex=e.round_(u, 0.44), edge=0.95, cast=0.5)
        e.put(e.poly([(8, H - 16), (40, H - 16), (43, H - 5), (5, H - 5)], False), ROCK, 0.60, soft=2, form=0.3, tex=(0.08 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.4)
        e.put(e.poly([(0, 25), (8, 13), (24, 5), (40, 13), (48, 25), (40, 28), (8, 28)], False), TERRA, 0.52, soft=2, form=0.16, tex=e.tiles(X, Y - 5, 8, 7, 3), edge=1, cast=0.7); e.put(e.ell(24, 6, 4.4, 5), GOLD, 0.56, soft=1.6, form=0.5, edge=1, cast=0.4)
    else:                       # thaploa: a pole with a little loudspeaker
        enamel(e, e.rect(19, 18, 10, H - 28), Ramp('26323a 44606a 6c8c90 98b4b0 c6d8cc eef6ea'), 0.48, across(e, 19, 29), 0.40, 0.2, 1, 4, foot=0.5)
        for y in (60, 86):
            e.put(e.rect(18, y, 12, 9), BRICK, 0.54, soft=1.4, form=0.1, tex=e.round_(np.clip((X - 24) / 6, -1, 1), 0.36), edge=0.8, cast=0.2)
        e.put(e.poly([(10, H - 13), (38, H - 13), (42, H - 4), (6, H - 4)], False), ROCK, 0.54, soft=2, form=0.3, edge=1, cast=0.4)
        e.put(e.poly([(14, 18), (22, 14), (22, 30), (14, 27)], False), IRON, 0.5, soft=1.4, form=0.4, edge=1, cast=0.4); h = e.poly([(21, 14), (42, 5), (46, 22), (42, 39), (21, 30)]); e.put(h, STEEL, 0.52, soft=0.8, form=0.1, tex=(e.round_(np.clip((Y - 22) / (8 + (X - 21) * .42), -1, 1), 0.40) - 0.14 * ((X - 21) % 6 < .9) + 0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.5); e.wash(e.blot(h, 0.18, 4, 3), '#7a3c22', 0.6, 0.4, h); e.put(e.ell(42, 22, 5, 16), IRON, 0.26, soft=2, form=-0.3, edge=0.9, cast=0); e.put(e.ell(42.6, 22, 2, 5), GOLD, 0.5, soft=1, form=0.4, edge=0.6, cast=0.2)
    return e


KINDS = {'vua': slime, 'nhenchua': silk, 'cua': boulder, 'lo': glass, 'nghe': tablet, 'tuongquan': column, 'nhot': jelly, 'xe': logs, 'lang': barrow, 'phu': lacquer, 'guong': pane, 'thaploa': barrier}
GATES = {**{'chan_%s%d' % (n, k): (lambda f=f, k=k: f(k)) for n, f in KINDS.items() for k in (0, 1)}, **{'chan_%sp' % n: (lambda n=n: post(n)) for n in ('xe', 'phu', 'thaploa')}}
