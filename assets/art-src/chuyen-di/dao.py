"""Chuyến Bay 07, the island seven years later (dist/landing.js): what stands between the mouth of the tunnel and the hangar.
Same hand as ks.py: 64 pixels are one cell of the floor. Nothing here is aged by explore-art.js, it is drawn old."""
from math import cos, pi, sin

import numpy as np

from bay import *  # noqa: F401,F403
from bay import CHAR, CREAM, HONEY, HULL, JADE, LILAC, ROSE, SEA, SEAT, scrawl, write
from rig import *  # noqa: F401,F403
from rig import BRICK, EARTH, GOLD, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD
from stuff import *  # noqa: F401,F403
from stuff import COPPER, GREYW, LEAFD, LEAFR, LIME, REDP, ROCK, Easel, rnd, step
from ks import GLASS, GRASS, RUST, bottle, feet, lie, sheet, slab, top  # last: stuff.py calls a stain RUST too

DRY = Ramp('2a2a1c 4c4a2a 7a7038 aa9a4c d4c26c f0e29c')           # grass at the end of a long summer
SILK = Ramp('5a4a64 9a8a9c ccbfc0 ece2d4 fbf5e6 ffffff')
FIRE = Ramp('5a1a18 96301e d0562a ee8a3c fbbd62 fee6a4')          # the orange of a parachute, and of everything that wants to be found
YELL = Ramp('4a2c14 86551c c48a26 eab93a fbdc68 fff2b0')          # machines of an airfield


def rivets(e, pts, r=1.5):
    for x, y in pts: e.put(e.ell(x, y, r, r), STEEL, 0.62, soft=0.5, form=0.5, edge=0.7, cast=0.2)


def patch(e, pts, R, l, clip, seed=0):
    """A sheet of metal from somewhere else, riveted on."""
    m = e.put(e.poly(pts, False), R, l, soft=1.2, form=0.14, tex=0.08 * e.at(SOFT, e.X + seed * 9, e.Y, 7), edge=0.9, cast=0.35, clip=clip)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        n = max(1, int(((x1 - x0) ** 2 + (y1 - y0) ** 2) ** .5 / 11))
        cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
        for i in range(n): x, y = x0 + (x1 - x0) * (i + .5) / n, y0 + (y1 - y0) * (i + .5) / n; e.put(e.ell(x + (cx - x) * .1, y + (cy - y) * .1, 1.3, 1.3), STEEL, 0.7, soft=0.4, form=0.4, edge=0.7, cast=0, clip=clip)
    return m


def prop(e, x, y, r, a=0.5):
    for k in range(3):
        t = a + k * 2 * pi / 3; X, Y = x + r * cos(t), y + r * sin(t) * .96; nx, ny = -sin(t), cos(t)
        e.put(e.poly([(x + nx * 3, y + ny * 3), (x + (X - x) * .5 + nx * 6.4, y + (Y - y) * .5 + ny * 6.4), (X + nx * 3, Y + ny * 3), (X - nx * 2, Y - ny * 2), (x + (X - x) * .5 - nx * 2.6, y + (Y - y) * .5 - ny * 2.6), (x - nx * 3, y - ny * 3)]), CHAR, 0.52, soft=1.4, form=0.4, edge=1, cast=0.5)
        e.wash(e.poly([(X + nx * 3.4, Y + ny * 3.4), (x + (X - x) * .84 + nx * 5, y + (Y - y) * .84 + ny * 5), (x + (X - x) * .84 - nx * 2.4, y + (Y - y) * .84 - ny * 2.4), (X - nx * 2.4, Y - ny * 2.4)], False), '#f0b93a', 0.95, 0.3)
    e.put(e.ell(x, y, 8, 8), REDP, 0.6, soft=2, form=0.6, edge=1, cast=0.5)


def rebuilt():
    """Flight 07 put together again, seen from in front: no two sheets of its skin are the same, and it stands on blocks."""
    e = Easel(470, 236); X, Y = e.X, e.Y; e.lies([(40, 206), (235, 196), (430, 206), (440, 220), (235, 231), (30, 220)])
    # tail behind, wings to both sides
    e.put(e.poly([(226, 66), (229, 4, 1), (241, 4, 1), (244, 66)], False), HULL, 0.42, soft=3, form=0.4, edge=1, cast=0.4)
    e.put(e.poly([(168, 52), (300, 52), (304, 60), (164, 60)]), HULL, 0.40, soft=2, form=0.4, edge=1, cast=0.4)
    for s in (-1, 1):
        f = lambda x: 235 + s * x
        w = e.put(e.poly([(f(40), 132), (f(222), 112), (f(231), 118), (f(228), 126), (f(40), 158)]), HULL, 0.56 if s < 0 else 0.48, soft=5, form=0.5, tex=0.06 * e.at(SOFT, X, Y, 10), edge=1, cast=0.5)
        if s < 0: patch(e, [(f(150), 112), (f(196), 110), (f(196), 132), (f(150), 136)], REDP, 0.52, w, 1); patch(e, [(f(74), 124), (f(98), 122), (f(98), 158), (f(74), 158)], TEAL, 0.52, w, 2)
        else: patch(e, [(f(168), 108), (f(206), 106), (f(206), 132), (f(168), 134)], OCHRE, 0.54, w, 3); patch(e, [(f(60), 124), (f(90), 122), (f(90), 158), (f(60), 158)], HULL, 0.76, w, 4)
        e.wash(e.ell(f(228), 118, 3.6, 3.6), '#58c47c' if s < 0 else '#e2503c', 1, 0.6)
        # the engine, a cowling round a dark mouth
        e.put(e.ell(f(118), 138, 29, 28), HULL, 0.50 if s < 0 else 0.42, soft=6, form=0.55, tex=0.06 * e.at(SOFT, X, Y, 8), edge=1, cast=0.6); e.put(e.ell(f(118), 138, 21, 20), SOOT, 0.16, soft=2, form=-0.2, edge=1, cast=0)
        for k in range(9): t = k * 2 * pi / 9; e.line([(f(118) + 7 * cos(t), 138 + 7 * sin(t)), (f(118) + 18 * cos(t), 138 + 17 * sin(t))], 2.6, '#59627a')
        prop(e, f(118), 138, 45, 0.3 if s < 0 else 1.1)
        # what it stands on, since the wheels are up
        for k in range(3): slab(e, f(84) - 20 + (k % 2) * 3, 176 + k * 14, 40, 13, WOOD, 0.46 + 0.05 * (k % 2), True)
    # body: a big round nose with two windows like eyes
    b = e.put(e.ell(235, 120, 76, 80), HULL, 0.62, soft=22, form=0.55, tex=0.05 * e.at(SOFT, X, Y, 14), edge=1, cast=0.6)
    e.wash(e.poly([(150, 128), (320, 128), (320, 152), (150, 152)], False), '#b4513e', 0.9, 0.6, b)
    patch(e, [(166, 84), (198, 74), (204, 112), (166, 118)], TEAL, 0.54, b, 5); patch(e, [(262, 158), (300, 154), (296, 190), (262, 194)], OCHRE, 0.54, b, 6); patch(e, [(196, 160), (232, 160), (232, 198), (198, 190)], REDP, 0.42, b, 7)
    patch(e, [(274, 88), (306, 96), (306, 124), (274, 124)], HULL, 0.80, b, 8); patch(e, [(214, 44), (252, 44), (256, 62), (210, 62)], WOOD, 0.5, b, 9)
    for s in (-1, 1):
        q = [(235 + s * 5, 72), (235 + s * 52, 78), (235 + s * 60, 104), (235 + s * 6, 104)]
        e.put(e.poly([(235 + s * 2, 68), (235 + s * 55, 74), (235 + s * 65, 108), (235 + s * 2, 108)], False), SOOT, 0.3, soft=1.6, form=0.3, edge=1, cast=0.4); g = e.put(e.poly(q, False), GLASS, 0.44, soft=2, form=0.2, edge=1, cast=0)
        e.wash(e.poly([(235 + s * 14 - 4, 72), (235 + s * 24 - 4, 72), (235 + s * 14 + 4, 106), (235 + s * 4 + 4, 106)], False), '#c8ece4', 0.55, 1, g)
    # what a child would paint on it: he has painted it from her drawings
    e.wash(e.ell(210, 140, 12, 12), '#f6cf58', 1, 0.4, b)
    for k in range(8): t = k * pi / 4; e.line([(210 + 15 * cos(t), 140 + 15 * sin(t)), (210 + 20 * cos(t), 140 + 20 * sin(t))], 2.4, '#f6cf58')
    for x in (206, 214): e.wash(e.ell(x, 138, 1.6, 1.8), '#5a2a1c', 1, 0.2)
    e.line([(205, 143), (210, 146), (215, 143)], 1.4, '#5a2a1c')
    e.line([(240, 146), (248, 152), (268, 152), (276, 146), (240, 146)], 2.4, '#fff3dc'); e.line([(258, 146), (258, 131), (270, 142), (258, 142)], 2.2, '#fff3dc')
    write(e, 235, 176, '07', 24, '#fff3dc', 0.95)
    e.put(e.ell(235, 118, 9, 9), IRON, 0.5, soft=2, form=0.6, edge=1, cast=0.5); e.put(e.ell(235, 118, 4, 4), GOLD, 0.7, soft=1, form=0.5, edge=1, cast=0)
    for k in range(3): slab(e, 208 + (k % 2) * 4, 192 + k * 11, 54, 11, WOOD, 0.44 + 0.05 * (k % 2), True)
    return e


def hangar(shut=1):
    """Two leaves of corrugated iron, a chain through the handles."""
    e = Easel(260, 136); X, Y = e.X, e.Y; e.put(e.rect(2, 2, 256, 134), IRON, 0.34, soft=1.6, form=0.4, edge=1, cast=0.6)
    for x in (12, 131):
        e.put(e.rect(x, 18, 117, 118), RUST if x > 100 else HULL, 0.50 if x < 100 else 0.44, soft=1, form=0.05, tex=(0.13 * np.sign(np.sin(X * 2 * pi / 9)) + 0.1 * e.at(SOFT, X, Y, 9)).astype(np.float32), edge=1, cast=0.3)
        slab(e, x, 62, 117, 8, IRON, 0.48, form=0.4); slab(e, x, 124, 117, 8, IRON, 0.42, form=0.4); rivets(e, [(x + 8 + k * 20, 66) for k in range(6)])
    for x, t in ((70, '0'), (190, '7')): write(e, x, 96, t, 44, '#f0e4b0', 0.75)
    slab(e, 4, 4, 252, 15, IRON, 0.5, form=0.4); write(e, 130, 11.6, 'NHÀ CHỨA MÁY BAY', 9, '#f0e4b0')
    if shut:
        for s in (-1, 1): e.put(e.limb([(130 + s * 10, 70, 2.6), (130 + s * 15, 78, 2.6), (130 + s * 10, 88, 2.6)]), STEEL, 0.6, soft=1, form=0.5, edge=1, cast=0.4)
        for k in range(7): x = 112 + k * 6; y = 82 + 7 * sin(k / 6 * pi); e.put(e.ell(x, y, 4, 2.6 if k % 2 else 3.4), STEEL, 0.54, soft=0.8, form=0.5, edge=1, cast=0.4); e.put(e.ell(x, y, 1.8, 1), SOOT, 0.2, soft=0.4, edge=0.5, cast=0)
        e.put(e.rect(121, 90, 18, 16), GOLD, 0.5, soft=1.4, form=0.4, edge=1, cast=0.5); e.put(e.ell(130, 97, 2, 2.6), SOOT, 0.1, soft=0.4, cast=0)
    for i in range(16): x = 14 + 232 * rnd(i, 1, 9); e.streak(x, 20 + 50 * rnd(i, 2, 9), 30, 5, '#6a3420', 0.4, None, i)
    return e


def still():
    """What the scent comes from: a copper pot on a fire that has not gone out, a coil, twenty bottles a month."""
    e = Easel(126, 128); lie(e, 126, 116); X, Y = e.X, e.Y
    for x, r in ((16, 9), (34, 11), (54, 10), (70, 9)): e.put(e.ell(x, 112, r, r * .72), ROCK, 0.46 + 0.05 * (r % 2), soft=3, form=0.5, edge=1, cast=0.4)
    for x, h, c in ((30, 16, '#ff7a2c'), (42, 22, '#ffb43c'), (54, 15, '#ff7a2c')): e.wash(e.poly([(x - 7, 108), (x - 3, 108 - h * .5), (x, 108 - h), (x + 4, 108 - h * .5), (x + 7, 108)]), c, 0.95, 1)
    e.put(e.poly([(10, 70), (16, 50), (30, 42), (54, 42), (68, 50), (74, 70), (66, 94), (18, 94)]), COPPER, 0.40, soft=9, form=0.6, tex=0.1 * e.at(SOFT, X, Y, 8), edge=1, cast=0.5); e.put(e.poly([(12, 64), (72, 64), (72, 72), (12, 72)], False), GOLD, 0.44, soft=1, form=0.4, edge=0.9, cast=0.3)
    e.put(e.poly([(26, 44), (30, 26), (54, 26), (58, 44)]), COPPER, 0.54, soft=4, form=0.6, edge=1, cast=0.4); e.put(e.limb([(42, 28, 9), (44, 12, 6), (66, 8, 4.4), (92, 22, 4), (98, 44, 3.6)]), COPPER, 0.60, soft=2, form=0.6, edge=1, cast=0.5)
    slab(e, 82, 52, 36, 48, WOOD, 0.44, True); e.put(e.rect(80, 58, 40, 4), IRON, 0.5, soft=0.8, form=0.4, edge=1, cast=0.3); e.put(e.rect(80, 88, 40, 4), IRON, 0.5, soft=0.8, form=0.4, edge=1, cast=0.3); e.put(e.ell(100, 52, 18, 5), SEA, 0.5, soft=1.4, form=0.2, edge=1, cast=0.3)
    for k in range(3): e.put(e.ell(100, 48 - k * 5, 11, 4), COPPER, 0.62, soft=1, form=0.5, edge=1, cast=0.2); e.put(e.ell(100, 48 - k * 5, 7, 2), SOOT, 0.3, soft=0.6, edge=0.5, cast=0)
    e.put(e.limb([(84, 80, 2.6), (74, 84, 2.4), (76, 92, 2)]), COPPER, 0.6, soft=0.8, form=0.5, edge=1, cast=0.3); bottle(e, 76, 114, 20, GLASS, 0.72); bottle(e, 88, 118, 18, GLASS, 0.66); bottle(e, 112, 119, 18, GLASS, 0.70)
    return e


def radio_desk():
    """Where Sáo has sat for seven years: the set, the headphones, the log, a mug."""
    e = Easel(190, 122); lie(e, 190, 110); feet(e, 8, 174, 112); slab(e, 6, 74, 178, 36, WOOD, 0.40, True); top(e, 3, 52, 184, 24, WOOD, 0.60, True)
    slab(e, 14, 12, 74, 50, TEAL, 0.46, form=0.3); slab(e, 20, 18, 62, 16, SOOT, 0.3, form=0); e.wash(e.rect(22, 20, 58, 12), '#f0c86a', 0.85, 0.4)
    for k in range(9): e.line([(26 + k * 6.4, 21), (26 + k * 6.4, 24 if k % 2 else 27)], 1, '#5a3a22')
    e.line([(58, 20), (58, 32)], 1.6, '#c83a2e')
    for x in (28, 50, 72): e.put(e.ell(x, 47, 7, 7), CHAR, 0.44, soft=1.4, form=0.5, edge=1, cast=0.4); e.line([(x, 47), (x + 3, 42)], 1.4, '#f0e4b0')
    slab(e, 94, 26, 38, 36, IRON, 0.42, form=0.3)
    for y in (32, 38, 44, 50): e.line([(99, y), (127, y)], 2, '#1b171d')
    e.put(e.limb([(142, 62, 6), (144, 50, 2), (150, 40, 2)]), IRON, 0.5, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.ell(152, 37, 6, 7), STEEL, 0.56, soft=1.4, form=0.4, edge=1, cast=0.4)
    e.spin(160, 62, 8); e.put(e.rect(152, 56, 28, 16), PAPER, 0.84, soft=0.8, form=0.1, edge=1, cast=0.5); e.line([(166, 56), (166, 72)], 1, '#a89878'); e.spin()
    scrawl(e, 154, 60, 10, 3, '#3a4a7a', 0.8, 4, 3, 0.7); scrawl(e, 168, 61, 10, 3, '#3a4a7a', 0.8, 4, 5, 0.7)
    for x in (24, 64): e.line([(x, 84), (x + 22, 84), (x + 22, 102), (x, 102), (x, 84)], 1.2, '#3a2618')
    e.wash(e.rect(108, 82, 60, 18), '#e8d6a8', 0.9, 0.4); write(e, 138, 91, 'ĐÀI ĐẢO 07', 8.6, '#7a2e24'); return e


def mast():
    """The antenna, made of what the sea brought."""
    e = Easel(96, 232); e.lies([(10, 214), (48, 208), (88, 214), (88, 222), (48, 228), (8, 222)])
    for x0, x1 in ((18, 42), (78, 54)): e.put(e.limb([(x0, 220, 4), (x1, 16, 2.6)]), RUST, 0.48, soft=1.2, form=0.5, edge=1, cast=0.4)
    for k in range(7):
        y = 204 - k * 27; q = (220 - y) / 204; a, b = 18 + 24 * q, 78 - 24 * q; e.put(e.limb([(a, y, 2), (b, y - 1, 2)]), RUST, 0.56, soft=0.8, form=0.4, edge=1, cast=0.3)
        if k < 6: q2 = (220 - y + 27) / 204; e.line([(a, y), (78 - 24 * q2, y - 27)], 2, '#8a4a2a')
    e.put(e.limb([(48, 18, 2), (48, 4, 1.4)]), STEEL, 0.6, soft=0.8, form=0.4, edge=1); e.wash(e.ell(48, 5, 3.4, 3.4), '#ff5a3c', 1, 0.6)
    for y, w in ((34, 30), (52, 24)): e.put(e.limb([(48 - w, y, 1.8), (48 + w, y, 1.8)]), STEEL, 0.56, soft=0.8, form=0.4, edge=1, cast=0.3)
    e.put(e.poly([(56, 92), (82, 84), (86, 104), (62, 112)]), HULL, 0.66, soft=4, form=0.5, edge=1, cast=0.5); return e


def tarp():
    """Something very large under a sheet."""
    e = Easel(382, 150); e.lies([(6, 128), (190, 116), (376, 128), (380, 140), (190, 147), (2, 140)]); X, Y = e.X, e.Y
    m = e.put(e.poly([(6, 130), (18, 78), (48, 44), (96, 34), (140, 40), (190, 28), (246, 40), (300, 32), (340, 48), (366, 82), (376, 130), (330, 138), (280, 131), (220, 140), (160, 132), (90, 140), (40, 133)]), GREYW, 0.48, soft=14, form=0.5, tex=0.07 * e.at(SOFT, X, Y, 9), edge=1, cast=0.5,
              folds=[([(60, 46), (44, 130)], 4, -0.2), ([(110, 40), (112, 134)], 5, -0.18), ([(166, 38), (150, 130)], 4, -0.2), ([(200, 34), (214, 136)], 5, -0.2), ([(262, 42), (258, 130)], 4, -0.16), ([(316, 42), (332, 134)], 5, -0.2)])
    for a, b in (((30, 62), (356, 74)), ((16, 104), (370, 108))): e.line([a, ((a[0] + b[0]) / 2, a[1] - 14), b], 2.6, '#c8a86a', 0.95, m)
    patch(e, [(128, 74), (160, 70), (164, 100), (132, 104)], TEAL, 0.46, m, 2); patch(e, [(280, 80), (304, 82), (302, 106), (278, 104)], WINE, 0.4, m, 5)
    for x, y in ((20, 134), (112, 139), (214, 141), (312, 137), (366, 133)): e.put(e.ell(x, y, 11, 7), ROCK, 0.5, soft=3, form=0.5, edge=1, cast=0.5)
    return e


def chutes(k):
    """Five parachutes, folded as they are folded in a store, each with its number. 9 and 10 share one cord."""
    e = Easel(190, 84); lie(e, 190, 70); slab(e, 3, 58, 184, 12, WOOD, 0.42, True); top(e, 1, 46, 188, 13, WOOD, 0.58, True)
    for i in range(5):
        n = k * 5 + i + 1; x = 5 + i * 36.6; R, Q = ((FIRE, SILK), (SILK, FIRE), (TEAL, SILK), (SILK, SEA))[(n * 3) % 4]
        for j in range(3): e.put(e.poly([(x + j, 44 - j * 11, 2), (x + 34 - j, 44 - j * 11, 2), (x + 34 - j, 55 - j * 11, 2), (x + j, 55 - j * 11, 2)]), (R, Q, R)[j], 0.58 + 0.04 * j, soft=2.4, form=0.5, edge=1, cast=0.4)
        e.put(e.rect(x + 14.6, 20, 4.8, 36), LEATH, 0.5, soft=0.7, form=0.3, edge=0.9, cast=0.3); e.put(e.ell(x + 17, 24, 4, 3), STEEL, 0.66, soft=0.6, form=0.4, edge=0.9, cast=0.2)
        e.put(e.rect(x + 8, 34, 18, 14), PAPER, 0.88, soft=0.5, form=0.1, edge=0.9, cast=0.4); write(e, x + 17, 41.4, str(n), 10.5, '#7a2e24')
    if k == 1: e.line([(5 + 3 * 36.6 + 17, 22), (5 + 3 * 36.6 + 26, 10), (5 + 4 * 36.6 + 8, 9), (5 + 4 * 36.6 + 17, 22)], 3.2, '#f6eedc'); e.put(e.ell(5 + 3.5 * 36.6 + 17, 9, 5, 4), SILK, 0.7, soft=1, form=0.4, edge=1, cast=0.4)
    return e


def warning():
    """His writing, on a board across a post. Below it the grass is worn away in a ring."""
    e = Easel(96, 106); e.lies([(14, 92), (48, 86), (84, 92), (82, 100), (48, 103), (14, 100)]); e.put(e.poly([(42, 44), (54, 44), (55, 98), (41, 98)], False), WOOD, 0.36, soft=1.4, form=0.4, edge=1, cast=0.4)
    e.spin(48, 40, -3)
    for y, l in ((14, 0.50), (34, 0.44), (54, 0.48)): slab(e, 6 + (y % 4), y, 84, 19, GREYW, l, True)
    rivets(e, [(14, 24), (82, 24), (14, 44), (82, 44), (14, 64), (82, 64)], 1.4)
    for y, t, s in ((24, 'ĐỪNG ĐI', 11.5), (43, 'QUA CHỖ', 11.5), (62, 'NÀY', 11.5)): write(e, 48, y, t, s, '#6e2018', 0.95)
    e.spin(); return e


def bench():
    """Tools in a row, each on its own outline; a drawing of a wing, a lamp."""
    e = Easel(190, 108); lie(e, 190, 96); feet(e, 8, 174, 98); slab(e, 6, 62, 178, 34, WOOD, 0.38, True); top(e, 3, 40, 184, 24, WOOD, 0.56, True)
    slab(e, 14, 22, 42, 26, BRICK, 0.48, form=0.3); e.put(e.limb([(24, 22, 2), (28, 14, 2), (42, 14, 2), (46, 22, 2)]), IRON, 0.5, soft=0.8, form=0.4, edge=1); slab(e, 14, 31, 42, 3, BRICK, 0.3)
    e.put(e.limb([(66, 58, 2.6), (92, 46, 2.6)]), STEEL, 0.62, soft=0.8, form=0.5, edge=1, cast=0.4); e.put(e.ell(94, 45, 5.6, 4.6), STEEL, 0.6, soft=1, form=0.4, edge=1, cast=0.4); e.put(e.ell(96, 44, 2.4, 2), SOOT, 0.3, soft=0.4, edge=0.6, cast=0)
    e.put(e.limb([(104, 58, 2.8), (112, 47, 2.6)]), WOOD, 0.52, soft=0.8, form=0.5, edge=1, cast=0.3); slab(e, 106, 41, 20, 8, IRON, 0.5, form=0.4)
    sheet(e, 130, 45, 30, 15, 0.86, 0, 0, SEA); e.line([(134, 55), (144, 48), (156, 53)], 1.2, '#fff8e8'); e.put(e.limb([(172, 52, 5), (172, 44, 2), (164, 30, 2), (154, 26, 2)]), IRON, 0.5, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.poly([(144, 34), (150, 22), (160, 24), (162, 34)]), JADE, 0.5, soft=2, form=0.4, edge=1, cast=0.4); e.wash(e.rect(147, 33, 13, 2), '#fff0b0', 1, 0.6)
    for x in (18, 76, 134): slab(e, x, 68, 40, 20, WOOD, 0.5, form=0.24); e.put(e.ell(x + 20, 78, 3, 3), GOLD, 0.6, soft=0.8, form=0.5, edge=1, cast=0.4)
    return e


def flares():
    e = Easel(62, 64); lie(e, 62, 52); slab(e, 4, 24, 54, 28, WOOD, 0.44, True); e.put(e.rect(8, 18, 46, 10), SOOT, 0.16, soft=2, form=0, edge=1, cast=0)
    for i in range(6): x = 11 + i * 7; e.put(e.rect(x, 5 + (i % 2) * 3, 6, 22), FIRE, 0.52 + 0.05 * (i % 2), soft=1, form=0.5, edge=1, cast=0.3); e.put(e.rect(x, 5 + (i % 2) * 3, 6, 4), CREAM, 0.8, soft=0.6, form=0.4, edge=0.8, cast=0)
    e.wash(e.rect(9, 33, 44, 12), '#f0e4b0', 0.85, 0.3); write(e, 31, 39, 'PHÁO SÁNG', 6.6, '#7a2e24'); return e


def wheels():
    e = Easel(62, 74); lie(e, 62, 62)
    for x, y, r in ((40, 38, 19), (20, 48, 17)): e.put(e.ell(x, y, r, r), CHAR, 0.44, soft=4, form=0.5, edge=1, cast=0.5); e.put(e.ell(x, y, r * .56, r * .56), HULL, 0.62, soft=2, form=0.4, edge=1, cast=0.3); e.put(e.ell(x, y, r * .2, r * .2), SOOT, 0.3, soft=1, edge=0.8, cast=0); rivets(e, [(x + r * .38 * cos(k * 1.26), y + r * .38 * sin(k * 1.26)) for k in range(5)], 1.2)
    return e


def wing():
    """One wing on trestles, half of it still bones."""
    e = Easel(190, 88); lie(e, 190, 76)
    for x in (30, 146): e.put(e.limb([(x - 10, 78, 3), (x, 40, 3), (x + 10, 78, 3)]), WOOD, 0.44, soft=1.2, form=0.4, edge=1, cast=0.4)
    m = e.put(e.poly([(4, 40), (30, 16), (150, 8), (186, 18), (184, 30), (120, 50), (20, 56)]), HULL, 0.58, soft=5, form=0.4, tex=0.06 * e.at(SOFT, e.X, e.Y, 9), edge=1, cast=0.5); hole = e.poly([(104, 14), (150, 11), (182, 20), (178, 29), (122, 44), (106, 44)], False); e.put(hole, SOOT, 0.16, soft=2, form=-0.2, edge=1, cast=0)
    for x in (112, 126, 140, 154, 168): e.line([(x, 12), (x - 4, 44)], 3, '#b87444', 1, hole)
    e.line([(104, 28), (180, 22)], 2.4, '#8a5a3a', 1, hole); patch(e, [(40, 18), (74, 15), (72, 50), (38, 53)], REDP, 0.5, m, 1); return e


def motor(on):
    e = Easel(62, 88); lie(e, 62, 76); slab(e, 8, 14, 46, 62, IRON, 0.44, form=0.3); slab(e, 13, 20, 36, 28, SOOT, 0.3, form=0)
    if on: slab(e, 17, 30, 28, 16, JADE, 0.5, form=0.4); e.put(e.rect(21, 26, 5, 5), GOLD, 0.6, soft=0.6, edge=0.9, cast=0.2); e.put(e.rect(36, 26, 5, 5), GOLD, 0.6, soft=0.6, edge=0.9, cast=0.2); write(e, 31, 38, '12V', 8, '#f0e4b0')
    else: e.line([(20, 24), (24, 34), (21, 40)], 1.8, '#c83a2e'); e.line([(40, 24), (37, 33), (41, 41)], 1.8, '#4a8ae0')
    e.put(e.ell(31, 60, 8, 8), GOLD, 0.5, soft=1.4, form=0.4, edge=1, cast=0.4); e.put(e.ell(31, 60, 5, 5), FIRE if not on else GRASS, 0.56, soft=1.4, form=0.5, edge=1, cast=0.2); e.wash(e.ell(31, 9, 4.6, 4.6), '#7cd85a' if on else '#6a2a24', 1, 0.6); return e


def sock():
    e = Easel(96, 170); e.lies([(26, 156), (48, 152), (70, 156), (68, 164), (46, 166), (26, 163)]); e.put(e.limb([(46, 160, 3), (46, 10, 2.4)]), STEEL, 0.5, soft=1.2, form=0.5, edge=1, cast=0.4)
    m = e.put(e.poly([(46, 14), (60, 12), (74, 26), (86, 46), (92, 64), (80, 66), (68, 54), (56, 42), (46, 36)]), FIRE, 0.56, soft=4, form=0.5, edge=1, cast=0.5, folds=[([(56, 20), (76, 52)], 2, -0.2)])
    for a, b in (((60, 14), (52, 38)), ((76, 28), (64, 50)), ((90, 56), (80, 66))): e.line([a, b], 5, '#fbf5e6', 0.9, m)
    return e


def rocks(k):
    w = (62, 126)[k]; e = Easel(w, (58, 82)[k]); lie(e, w, (46, 70)[k])
    for x, y, a, b, l in (((22, 32, 18, 17, .5), (42, 38, 16, 12, .44)), ((34, 44, 30, 26, .46), (78, 36, 32, 32, .52), (106, 56, 17, 14, .44), (56, 62, 18, 10, .42)))[k]:
        e.put(e.poly([(x - a, y + b * .6), (x - a * .8, y - b * .3), (x - a * .2, y - b), (x + a * .5, y - b * .8), (x + a, y + b * .1), (x + a * .8, y + b * .8), (x - a * .4, y + b)]), ROCK, l, soft=5, form=0.55, tex=0.12 * e.at(SOFT, e.X, e.Y, 8), edge=1, cast=0.5)
        e.moss(e.poly([(x - a, y - b), (x + a * .3, y - b), (x - a * .2, y - b * .2), (x - a, y)]), 0.6, k + 3)
    return e


def reeds():
    e = Easel(62, 92); lie(e, 62, 80)
    for i in range(17):
        x = 8 + i * 2.9; h = 36 + 34 * rnd(i, 1, 3); s = (rnd(i, 2, 3) - .5) * 16; e.put(e.limb([(x, 84, 2), (x + s * .4, 84 - h * .6, 1.6), (x + s, 84 - h, 0.8)]), DRY, 0.4 + 0.24 * rnd(i, 3, 3), soft=0.7, form=0.3, edge=1, cast=0.3)
        if i % 3 == 0: e.put(e.ell(x + s, 82 - h, 2.6, 7), LEATH, 0.5, soft=1, form=0.4, edge=1, cast=0.2)
    return e


def milktree(k=0):
    """Hoa sữa: a straight grey trunk, leaves in storeys, white bunches in every one of them."""
    e = Easel(158, 206); e.lies([(30, 186), (79, 178), (128, 186), (126, 196), (79, 201), (32, 196)]); e.put(e.limb([(79, 192, 10), (77, 140, 7), (80, 70, 5.4), (78, 30, 3)]), STONEG, 0.50, soft=2.4, form=0.5, tex=0.1 * e.at(SOFT, e.X * 2, e.Y, 7), edge=1, cast=0.5)
    for s, y in ((-1, 188), (1, 189)): e.put(e.limb([(79, 182, 7), (79 + s * 22, 192, 3)]), STONEG, 0.44, soft=2, form=0.5, edge=1, cast=0.4)
    for y, r in ((116, 66), (84, 58), (54, 46), (28, 30)):
        for q in (-1, 1): e.put(e.limb([(79, y + 12, 3), (79 + q * r * .5, y, 2.2)]), STONEG, 0.42, soft=1, form=0.4, edge=0.9)
        for q in (-.62, .62, 0): e.put(e.ell(79 + q * r, y - (0 if q else 7), r * .5, r * .30), LEAFD if k else LEAFR, 0.50 + 0.05 * (q == 0), soft=8, form=0.5, tex=0.16 * e.at(FINE, e.X, e.Y, 6), edge=1, cast=0.5)
        for i in range(9): a = i * 2.4 + y; x, z = 79 + r * .84 * cos(a), y - 5 + r * .22 * sin(a); [e.put(e.ell(x + 3.4 * cos(j * 1.3), z + 2.6 * sin(j * 1.3), 2.4, 2.1), CREAM, 0.94, soft=0.6, edge=0.7, cast=0.15) for j in range(5)]
    return e


def rowboat():
    """Yesterday's boat, hauled up. On its floor lies what nobody took home."""
    e = Easel(190, 104); e.lies([(10, 84), (95, 78), (180, 84), (176, 96), (95, 101), (14, 96)]); T = Ramp('0e2830 1c4a50 2f7370 58a090 94ccae d4f0d0')
    e.put(e.poly([(4, 30), (30, 34), (95, 38), (160, 34), (186, 30), (172, 66), (150, 86), (40, 86), (18, 66)]), T, 0.44, soft=5, form=0.4, tex=e.boards(e.Y, e.X, 11, 4, vary=0.06), edge=1, cast=0.5); e.put(e.poly([(12, 32), (95, 41), (178, 32), (164, 50), (95, 58), (26, 50)]), WOOD, 0.26, soft=3, form=-0.2, tex=e.boards(e.X, e.Y, 12, 2, vary=0.08), edge=1, cast=0)
    for x in (46, 84, 122): slab(e, x, 38, 16, 17, WOOD, 0.54, form=0.24)
    for i in range(13): x, y = 30 + 128 * rnd(i, 1, 6), 40 + 11 * rnd(i, 2, 6); e.spin(x, y, 70 * (rnd(i, 3, 6) - .5)); e.put(e.rect(x - 6, y - 3, 12, 6.4), PAPER, 0.86, soft=0.4, form=0.1, edge=0.9, cast=0.3); e.wash(e.ell(x + 3, y, 1.2, 1.2), '#c83a2e', 0.9, 0.2); e.spin()
    e.line([(4, 30), (30, 34), (95, 38), (160, 34), (186, 30)], 3.4, '#e8dcb8'); e.put(e.limb([(138, 28, 2.6), (174, 84, 2.6)]), WOOD, 0.6, soft=0.8, form=0.5, edge=1, cast=0.5); e.put(e.poly([(168, 78), (178, 74), (186, 96), (176, 99)]), WOOD, 0.58, soft=1.6, form=0.4, edge=1, cast=0.4); return e


# ==== Small things: the finer brush ==========================================================================
def ring(tied):
    e = Easel(74, 110 if tied else 60); e.put(e.ell(37, 26, 21, 20), ROCK, 0.46, soft=4, form=0.5, tex=0.1 * e.at(SOFT, e.X, e.Y, 7), edge=1, cast=0.4); e.put(e.ell(37, 14, 5, 5), IRON, 0.5, soft=1.4, form=0.5, edge=1, cast=0.4); e.put(e.ell(37, 28, 13, 13), RUST, 0.52, soft=2, form=0.5, edge=1, cast=0.5); e.put(e.ell(37, 28, 8, 8), ROCK, 0.3, soft=1, form=0, edge=0.9, cast=0)
    if tied:
        e.put(e.limb([(37, 38, 5), (37, 46, 5.4)]), SILK, 0.6, soft=1, form=0.5, edge=1, cast=0.4)
        for x in (33, 41): e.put(e.limb([(x, 44, 2.4), (x + (x - 37) * .5, 76, 2.4), (x, 108, 2.4)]), SILK, 0.62 if x < 37 else 0.52, soft=0.8, form=0.4, edge=1, cast=0.4)
        for k in range(8): e.line([(31, 50 + k * 7), (35, 53 + k * 7)], 1.2, '#d0562a')
    return e


def blueprint():
    e = Easel(118, 80); sheet(e, 3, 3, 112, 74, 0.44, 0, 0, SEA); L = '#e6f4ff'
    for k in range(6): e.line([(8 + k * 20, 5), (8 + k * 20, 75)], 0.5, '#8fc0ea', 0.5); e.line([(5, 10 + k * 13), (113, 10 + k * 13)], 0.5, '#8fc0ea', 0.5)
    e.line([(16, 40), (28, 34), (84, 34), (100, 38), (100, 43), (84, 47), (28, 46), (16, 40)], 1.6, L); e.line([(50, 34), (58, 10), (66, 10), (64, 34)], 1.6, L); e.line([(50, 47), (58, 70), (66, 70), (64, 47)], 1.6, L); e.line([(90, 35), (98, 22), (104, 22), (100, 38)], 1.4, L)
    for x, y in ((36, 40), (44, 40), (74, 40), (82, 40)): e.line([(x - 2, y - 2), (x + 2, y - 2), (x + 2, y + 2), (x - 2, y + 2), (x - 2, y - 2)], 0.8, L)
    e.line([(34, 47), (34, 58), (24, 62)], 1.4, '#ffb0a0'); e.wash(e.ell(34, 62, 7, 6), '#ff7a5a', 0.5, 0.4); write(e, 23, 71, 'càng?', 7, '#ffd8c8', 0.95, 0, 'nghieng'); write(e, 90, 66, '07', 11, L); return e


def oxygen():
    e = Easel(34, 60); e.lies([(5, 50), (17, 47), (30, 50), (29, 56), (17, 58), (5, 56)]); e.put(e.poly([(8, 20), (11, 13), (23, 13), (26, 20), (26, 53), (8, 53)]), JADE, 0.50, soft=4, form=0.6, edge=1, cast=0.5); e.put(e.rect(13, 6, 8, 8), IRON, 0.5, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.limb([(9, 6, 2), (25, 6, 2)]), STEEL, 0.6, soft=0.6, form=0.4, edge=1, cast=0.3)
    e.wash(e.rect(8, 28, 18, 11), '#f6eedc', 0.95, 0.3); write(e, 17, 33.6, 'OXY', 7.4, '#1c5442'); return e


def battery():
    e = Easel(48, 44); e.lies([(4, 34), (24, 31), (45, 34), (44, 41), (24, 43), (4, 41)]); slab(e, 5, 14, 38, 25, JADE, 0.40, form=0.3); top(e, 5, 9, 38, 7, JADE, 0.6)
    for x, c in ((12, '#e2503c'), (32, '#4a8ae0')): e.put(e.rect(x, 4, 6, 7), GOLD, 0.6, soft=0.8, form=0.5, edge=1, cast=0.3); e.wash(e.rect(x, 4, 6, 2.6), c, 1, 0.3)
    write(e, 24, 27, '12V', 10, '#f0e4b0'); return e


def pins():
    """Twenty pins on one ring of wire."""
    e = Easel(46, 40)
    for k in range(20): t = k * 2 * pi / 20; e.put(e.limb([(23 + 11 * cos(t), 19 + 9 * sin(t), 1.2), (23 + 19 * cos(t), 19 + 16 * sin(t), 1.0)]), STEEL, 0.62, soft=0.4, form=0.4, edge=1, cast=0.3); e.put(e.ell(23 + 19 * cos(t), 19 + 16 * sin(t), 2, 2), FIRE, 0.56, soft=0.5, form=0.4, edge=0.8, cast=0.1)
    e.line([(23 + 10.6 * cos(k * .4), 19 + 8.6 * sin(k * .4)) for k in range(17)], 1.6, '#cf9f3e'); return e


def slate():
    """What the Inspector has written over the twenty parachutes."""
    e = Easel(118, 86); slab(e, 3, 3, 112, 72, WOOD, 0.46, True); slab(e, 8, 8, 102, 62, SOOT, 0.34, form=0.06)
    write(e, 59, 20, 'DÙ CỦA HÃNG BAY', 8.6, '#f0e4b0'); write(e, 59, 39, 'Phát ra: 20', 10, '#ffffff', 0.92, 0, 'nghieng'); write(e, 59, 55, 'Trả lại: 20', 10, '#ffffff', 0.92, 0, 'nghieng')
    for x in (20, 98): e.put(e.poly([(x - 3, 74), (x + 3, 74), (x + 2, 85), (x - 2, 85)], False), WOOD, 0.4, soft=0.8, form=0.4, edge=1, cast=0.2)
    return e


def yellowwax():
    e = Easel(40, 34); e.lies([(4, 24), (20, 21), (37, 24), (36, 31), (20, 33), (4, 31)]); e.put(e.ell(20, 21, 14, 8), IRON, 0.5, soft=2, form=0.4, edge=1, cast=0.4); e.put(e.ell(20, 18, 11, 5), YELL, 0.62, soft=2, form=0.3, edge=1, cast=0); e.put(e.limb([(28, 17, 1.6), (36, 5, 1.6)]), WOOD, 0.56, soft=0.5, form=0.4, edge=1, cast=0.3); return e


F = lambda f, *a: (lambda: f(*a))
THINGS = {
    'may07': rebuilt, 'cuanha': hangar, 'noinau': still, 'bandai': radio_desk, 'cotanten': mast, 'batdu': tarp, 'hangdu0': F(chutes, 0), 'hangdu1': F(chutes, 1), 'hangdu2': F(chutes, 2), 'hangdu3': F(chutes, 3), 'bangcam': warning, 'bangdung': bench,
    'hopphao': flares, 'banhmay': wheels, 'canhmay': wing, 'hopmo0': F(motor, 0), 'hopmo1': F(motor, 1), 'onggio': sock, 'tangda0': F(rocks, 0), 'tangda1': F(rocks, 1), 'lau': reeds, 'cayhs0': F(milktree, 0), 'cayhs1': F(milktree, 1), 'thuyenve': rowboat
}
SMALL = {'vongsat0': F(ring, 0), 'vongsat1': F(ring, 1), 'banve07': blueprint, 'binhoxy': oxygen, 'acquy': battery, 'xauchot': pins, 'bangdu': slate, 'sapvang': yellowwax}
