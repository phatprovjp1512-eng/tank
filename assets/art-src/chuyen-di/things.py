"""The things and buildings of the trips. Each function paints one picture and returns its Easel."""
from math import cos, pi, radians, sin

import numpy as np

from brush import Brush, FINE, SOFT, Ramp
from rig import (BONE, BRICK, EARTH, GOLD, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SLIME, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD)
from stuff import *  # noqa: F401,F403
from stuff import Easel, rnd, step
import brush
from chat import across, band, flaked, granite, rim, rivet, scratch

INK_ = '#17111f'


def lighthouse(on):
    """The light of Mũi Gió: stone under lime wash that the salt has eaten, two red bands, an iron gallery, a copper cap."""
    e = Easel(240, 372)
    X, Y = e.X, e.Y
    cx, top, foot, bow = 120, 92, 340, 9
    e.lies([(70, 346), (120, 338), (196, 334), (238, 344), (226, 358), (160, 366), (92, 362)])
    half = lambda y: 28 + (np.clip(y, top - 14, foot + 20) - top) / (foot - top) * 29
    # how far down each point of the round wall really is: rows bow downwards towards us
    u0 = np.clip((X - cx) / half(Y), -1, 1)
    Yw = Y - bow * np.sqrt(1 - u0 * u0)
    u = np.clip((X - cx) / half(Yw), -1, 1)
    wall = e.mask((np.abs(X - cx) < half(Yw)) & (Yw > top - 8) & (Yw < foot))
    A = np.arcsin(u) * half(Yw)                         # along the wall, round the corner
    rock = e.stones(A + 400, Yw, 15, 9.4, 3, wob=0.9, vary=0.15, deep=0.34, face=0.13)
    light = e.round_(u, 0.4)
    # bare stone first
    e.put(wall, WARMR, 0.47, soft=1, form=0, fall=0.1, tex=rock + light, edge=0.8, cast=0)
    # lime and paint over it, gone in patches: more at the foot and on the weather side
    band = np.floor((Yw + 0.9 * e.at(SOFT, A, Yw, 8) - top + 6) / 42)
    worn = e.at(SOFT, A + 40, Yw + 15, 15) + 0.4 * e.at(SOFT, A, Yw, 5) + 0.5 * step(foot - 46, foot, Yw) + 0.2 * step(0.45, 1, u) + 0.12 * step(-0.6, -1, u)
    keep = worn < 0.50
    through = rock * 0.34                               # the courses still show through the paint
    dirt = 0.05 * e.at(SOFT, A * 3, Yw * 0.35, 9) + 0.05 * e.at(FINE, A, Yw, 5)
    for red in (0, 1):
        m = e.cut(wall, e.mask(keep & ((band % 2 == 1) == bool(red))), True)
        e.put(m, REDP if red else LIME, 0.52 if red else 0.60, soft=0.5, form=0.10, fall=0.04, tex=through + dirt + light * (1.0 if red else 1.12), edge=0.3, cast=0.22)
    # chipped edges of the paint: a bright lip
    # damp and moss at the foot
    e.wash(e.mask((Yw > foot - 26 + 9 * e.at(SOFT, A, Yw * 0.2, 7)) & (np.abs(X - cx) < half(Yw))), '#4a5a44', 0.42, 3.0, wall)
    e.moss(e.cut(wall, e.mask(Yw > foot - 34), True), 0.28, 4, light=light * 0.8)
    # windows climb round the stair
    for wx, wy, s in ((108, 142, 1), (130, 196, 1), (106, 250, 1)):
        ww = 7
        fr = e.poly([(wx - ww - 3, wy + 24, 1), (wx - ww - 3, wy + 6), (wx - ww + 1, wy - 3), (wx, wy - 6), (wx + ww - 1, wy - 3), (wx + ww + 3, wy + 6), (wx + ww + 3, wy + 24, 1)])
        e.put(fr, WARMR, 0.62, soft=1.2, form=0.24, tex=e.stones(X + wx, Y + 3, 6, 6, 5, wob=0.3, vary=0.12, deep=0.26), edge=0.75, cast=0.45)
        hole = e.poly([(wx - ww, wy + 22, 1), (wx - ww, wy + 6), (wx - ww + 3, wy), (wx, wy - 2), (wx + ww - 3, wy), (wx + ww, wy + 6), (wx + ww, wy + 22, 1)])
        e.put(hole, GLOW if on else PANE, 0.62 if on else 0.34, soft=3, form=-0.2 if on else 0.1, fall=0.3 if on else -0.2, edge=0.9, cast=0)
        e.wash(e.rect(wx - ww, wy - 3, 14, 5), '#140e1c', 0.5, 0.8, hole)      # the depth of the wall above it
        e.line([(wx, wy - 2), (wx, wy + 22)], 1.3, '#4a3428', clip=hole); e.line([(wx - ww, wy + 10), (wx + ww, wy + 10)], 1.3, '#4a3428', clip=hole)
        if not on:
            e.line([(wx - 5, wy + 8), (wx - 2, wy + 3)], 0.8, '#a9c0c4', 0.7, hole)
        e.put(e.poly([(wx - ww - 5, wy + 23), (wx + ww + 5, wy + 23), (wx + ww + 4, wy + 27), (wx - ww - 4, wy + 27)], False), WARMR, 0.66, soft=0.8, form=0.3, edge=0.7, cast=0.5)
        for sx, L in ((-7, 20), (6, 13), (1, 9)):
            e.streak(wx + sx, wy + 28, L, 2.2, '#4a3a40', 0.4, wall, wx)
    # iron tie bolts, bleeding rust
    for bx, by in ((86, 172), (148, 158), (152, 236), (82, 262)):
        e.streak(bx, by + 2, 26, 2.4, RUST, 0.6, wall, bx); e.put(e.ell(bx, by, 2.2, 2.0), IRON, 0.5, soft=0.6, form=0.4, edge=0.6, cast=0.4)
    e.crack([(96, 196), (99, 204), (95, 212), (100, 222), (98, 230), (104, 238)], wall, 0.8); e.crack([(99, 204), (106, 208), (108, 214)], wall, 0.6)
    # the door: worn steps, a stone arch, boards on strap hinges
    e.put(e.poly([(88, 344), (154, 344), (158, 356), (84, 356)], False), ROCK, 0.60, soft=1, form=0.2, fall=0.2, tex=e.stones(X, Y - 344, 22, 14, 8, vary=0.12), edge=0.8, cast=0.5)
    e.put(e.poly([(94, 337), (148, 337), (150, 346), (92, 346)], False), ROCK, 0.70, soft=1, form=0.2, fall=0.2, tex=e.stones(X + 9, Y - 336, 18, 12, 9, vary=0.12), edge=0.8, cast=0.4)
    arch = e.poly([(97, 338, 1), (97, 304), (101, 292), (111, 285), (121, 283), (131, 285), (141, 292), (145, 304), (145, 338, 1)])
    ang = np.arctan2(Y - 306, X - 121)
    ring = np.where(Y < 306, e.stones(ang * 26 + 100, np.hypot(X - 121, Y - 306) - 15, 9, 12, 2, wob=0.2, vary=0.14), e.stones(X + 3, Y, 12, 9, 4, wob=0.3, vary=0.14))
    e.put(arch, WARMR, 0.60, soft=1.6, form=0.22, tex=ring, edge=0.85, cast=0.5)
    door = e.poly([(103, 338, 1), (103, 306), (107, 297), (114, 291), (121, 289), (128, 291), (135, 297), (139, 306), (139, 338, 1)])
    e.put(door, TEAL, 0.44, soft=2.2, form=0.1, fall=0.16, tex=e.boards(X + 1, Y, 6.2, 3, vary=0.08), edge=0.9, cast=0)
    e.wash(e.poly([(100, 286), (142, 286), (142, 298), (104, 300), (107, 338), (100, 338)], False), '#100c18', 0.5, 1.2, door)
    m = e.blot(door, 0.16, 5, 7); e.put(m, GREYW, 0.5, soft=0.5, form=0.1, tex=e.boards(X + 1, Y, 6.2, 3, vary=0.08), edge=0.1, cast=0.1)
    for hy in (306, 326):
        e.put(e.limb([(104, hy, 1.4), (118, hy, 1.3), (128, hy - 0.4, 0.8)]), IRON, 0.5, soft=0.6, form=0.4, edge=0.6, cast=0.4)
        for i in (107, 113, 119):
            e.line([(i, hy - 0.2), (i + 0.5, hy - 0.2)], 1.0, '#8a8d92')
    e.put(e.ell(133, 318, 2.0, 2.0), GOLD, 0.5, soft=0.6, form=0.5, edge=0.6, cast=0.4)
    # corbels under the gallery, then its floor of iron, seen from above
    e.wash(e.mask((Yw < top + 12) & (np.abs(X - cx) < half(Yw))), '#1c1426', 0.55, 3.0, wall)
    for i in range(9):
        a = radians(-76 + i * 19); x = cx + sin(a) * 33; y = 84 + bow * cos(a)
        e.put(e.poly([(x - 3, y - 5), (x + 3, y - 5), (x + 2.4, y + 4), (x - 0.4 - sin(a) * 3, y + 13), (x - 2.4, y + 5)], False), WARMR, 0.50 - 0.16 * sin(a), soft=1, form=0.3, edge=0.8, cast=0.45)
    e.put(e.join(e.ell(cx, 82, 49, 12), e.rect(cx - 49, 74, 98, 8)), IRON, 0.36, soft=1.6, form=0.3, tex=e.round_(np.clip((X - cx) / 49, -1, 1), 0.3) + 0.06 * e.at(FINE, X, Y, 4), edge=0.8, cast=0.7)
    for bx in (78, 96, 120, 146, 160):
        e.streak(bx, 84 + bow * (1 - ((bx - cx) / 49) ** 2) ** 0.5, 12, 2.0, RUST, 0.55, None, bx) if False else None
    floor = e.ell(cx, 74, 48, 12)
    e.put(floor, GREYW, 0.44, soft=1.5, form=0.12, tex=e.boards(X, Y, 5.4, 6, vary=0.1), edge=0.8, cast=0)
    # lantern room: a low iron wall, glass in lozenges, the lens inside
    def drum(w, y0, y1, b):
        return e.poly([(cx - w, y0), (cx + w, y0), (cx + w, y1)] + [(cx + w * cos(t), y1 + b * sin(t)) for t in (i / 20 * pi for i in range(21))] + [(cx - w, y1)], False)
    e.wash(e.ell(cx + 10, 78, 36, 8), '#120c1a', 0.5, 1.6, floor)
    glass = drum(27, 28, 66, 7)
    uu = np.clip((X - cx) / 27, -1, 1)
    if on:
        d = np.hypot((X - cx) * 0.9, (Y - 48) * 0.8)
        e.put(glass, GLOW, 0.60, soft=2, form=0, fall=0, tex=(0.40 * step(30, 3, d) - 0.10 * np.abs(uu) ** 3).astype(np.float32), edge=0.9, cast=0.3)
    else:
        e.put(glass, PANE, 0.36, soft=2, form=0.0, fall=-0.24, tex=e.round_(uu, 0.24) + 0.05 * e.at(SOFT, X, Y, 9), edge=0.9, cast=0.3)
    lens = e.poly([(cx - 9, 34), (cx + 9, 34), (cx + 13, 44), (cx + 13, 54), (cx + 9, 64), (cx - 9, 64), (cx - 13, 54), (cx - 13, 44)])
    rings = 0.16 * np.sin((Y - 34) * 1.45) - 0.12 * np.abs((X - cx) / 13) ** 2
    e.put(lens, GLOW if on else COPPER, 0.84 if on else 0.50, soft=2, form=0.2, fall=0, tex=rings.astype(np.float32), edge=0.35 if on else 0.7, cast=0)
    if on:
        e.wash(e.ell(cx, 49, 8, 10), '#ffffff', 0.9, 1.6)
    for k in range(-3, 5):          # the glazing bars lean both ways round the drum
        for s in (1, -1):
            pts = []
            for i in range(9):
                a = radians(k * 26 + s * i * 6.5 - 13)
                if abs(a) < pi / 2:
                    pts.append((cx + 27 * sin(a), 29 + i * 4.75 + 7 * cos(a) * i / 8))
            if len(pts) > 1:
                e.line(pts, 1.25, '#5a3a2a' if on else '#2a2d38', 0.95, glass)
    if not on:
        for x in (100, 104):
            e.line([(x, 34), (x - 3, 56)], 1.1, '#b8d0d0', 0.55, glass)
    e.put(drum(28.5, 63, 69, 8), REDP, 0.42, soft=1.2, form=0.2, tex=e.round_(np.clip((X - cx) / 28.5, -1, 1), 0.3) + 0.06 * e.at(SOFT, X, Y, 5), edge=0.85, cast=0.5)
    for i in range(7):
        a = radians(-66 + i * 22); e.line([(cx + 28 * sin(a), 63 + 8 * cos(a)), (cx + 28 * sin(a), 69 + 8 * cos(a))], 1.0, '#4a1c24')
    # the cap: copper gone green, ribbed, a vent ball and a rod
    cap = e.poly([(cx - 34, 30, 1), (cx - 28, 25), (cx - 19, 16), (cx - 8, 10), (cx, 9), (cx + 8, 10), (cx + 19, 16), (cx + 28, 25), (cx + 34, 30, 1), (cx + 22, 36), (cx, 39), (cx - 22, 36)])
    uc = np.clip((X - cx) / np.maximum(4, (Y - 6) * 1.42), -1, 1)
    ribs = np.abs(((np.arcsin(uc) * 57.3 + 90) % 30) - 15)
    e.put(cap, COPPER, 0.50, soft=3, form=0.16, fall=0.12, tex=e.round_(uc, 0.42) - 0.2 * (ribs > 13.6) + 0.08 * (np.abs(ribs - 12.4) < 1) + 0.10 * e.at(SOFT, X, Y * 0.6, 5), edge=0.85, cast=0.65)
    m = e.blot(cap, 0.22, 7, 3); e.put(m, BRICK, 0.44, soft=0.6, form=0.1, tex=e.round_(uc, 0.4) + 0.06 * e.at(FINE, X, Y, 4), edge=0, cast=0)
    e.line([(cx - 33, 30.4), (cx - 22, 35), (cx, 37.6), (cx + 22, 35), (cx + 33, 30.4)], 1.1, '#cfe3c4', 0.55)
    e.put(e.limb([(cx, 11, 3.0), (cx, 7, 2.2)]), COPPER, 0.44, soft=1, form=0.4, edge=0.7); e.put(e.ell(cx, 6, 5.0, 4.4), COPPER, 0.54, soft=1.8, form=0.5, edge=0.75, cast=0.4)
    e.put(e.limb([(cx, 3, 0.8), (cx, 0.6, 0.6)]), IRON, 0.6, soft=0.5, edge=0.5)
    # the railing goes round: the far side behind the lantern is hidden, the near side in front
    rail = lambda a, y: (cx + 47 * sin(a), y + 12 * cos(a))
    for lift in (0, -8, -17):
        e.put(e.limb([(*rail(radians(-90 + i * 7.5), 75 + lift), 1.0 if lift == -17 else 0.7) for i in range(25)]), IRON, 0.58 if lift == -17 else 0.46, soft=0.5, form=0.4, edge=0.75, cast=0.25)
    for i in range(13):
        a = radians(-90 + i * 15); x, y = rail(a, 75)
        e.put(e.limb([(x, y, 0.8), (x, y - 17.4, 0.8)]), IRON, 0.62 - 0.12 * sin(a), soft=0.5, form=0.4, edge=0.75, cast=0.2); e.line([(x, y - 18.2), (x, y - 17.6)], 1.8, '#a9a7a4' if a < 0.5 else '#72767c')
    e.tufts(62, 98, 350, 1, 9, 6); e.tufts(148, 182, 349, 2, 9, 6); e.tufts(66, 90, 346, 3, 5, 9)
    return e


def banyan(_=0):
    """A banyan older than the village: hanging roots that became trunks, a hollow one could sleep in, a red cloth."""
    e = Easel(300, 290)
    X, Y = e.X, e.Y
    e.lies([(26, 268), (90, 258), (170, 256), (262, 260), (296, 272), (258, 284), (150, 288), (60, 284)])
    # far leaves, in shadow
    e.crown([(60, 98, 44, 28), (236, 98, 46, 28), (150, 106, 84, 30)], LEAFD, seed=9, lum=0.20, round_=0.10)
    def trunk(pts, lum, w=3.4, sd=0, tw=0.5):
        m = e.limb(pts)
        y0 = pts[0][1]
        xs = np.interp(Y, [p[1] for p in pts], [p[0] for p in pts]).astype(np.float32); rs = np.interp(Y, [p[1] for p in pts], [p[2] for p in pts]).astype(np.float32)
        u = np.clip((X - xs) / np.maximum(rs, 1), -1, 1)
        e.put(m, BARKR, lum, soft=3, form=0.2, fall=0.02, tex=e.bark(np.arcsin(u) * rs + sd * 31, Y, w, sd, twist=tw) + e.round_(u, 0.32), edge=0.85, cast=0.6)
        e.wash(e.mask(Y < y0 + 26), '#120e1c', 0.5, 8, m)
        return m
    trunk([(84, 108, 6), (80, 160, 5), (84, 214, 6), (81, 256, 8), (76, 270, 12)], 0.40, sd=1)
    trunk([(222, 108, 7), (228, 160, 5.4), (222, 210, 6), (227, 254, 8), (232, 268, 13)], 0.36, sd=2)
    trunk([(112, 104, 10), (108, 160, 9), (114, 214, 11), (107, 252, 13), (100, 270, 19)], 0.44, 3.8, 3)
    trunk([(196, 104, 10), (200, 160, 9), (192, 214, 11), (198, 252, 13), (206, 270, 18)], 0.40, 3.8, 4)
    body = trunk([(152, 96, 26), (150, 150, 24), (154, 206, 27), (152, 238, 30), (152, 256, 33)], 0.50, 5, 5, 0.8)
    # the foot of the trunk opens into roots, each with its own ridge
    for pts, l in (([(140, 232, 7), (126, 256, 8), (98, 271, 5), (64, 277, 2)], 0.46), ([(166, 232, 7), (184, 256, 8), (212, 271, 5), (246, 277, 2)], 0.36), ([(146, 240, 8), (140, 264, 8), (126, 280, 4), (108, 285, 1.6)], 0.50), ([(160, 240, 8), (168, 266, 7), (182, 280, 4), (202, 285, 1.6)], 0.42)):
        a = np.asarray([p[0] for p in pts], np.float32)
        e.put(e.limb(pts), BARKR, l, soft=2.6, form=0.30, fall=0.12, tex=e.bark((X if abs(pts[-1][0] - pts[0][0]) < 60 else Y * 1.6 + X * 0.3), Y, 3.2, int(pts[0][0]), 0.22, 0.8), edge=0.45, cast=0.4)
    # the hollow
    hole = e.poly([(140, 238), (138, 218), (144, 200), (152, 194), (160, 200), (165, 218), (162, 238), (152, 244)])
    e.put(e.poly([(134, 244), (132, 216), (140, 194), (152, 187), (165, 194), (171, 216), (168, 244), (152, 250)]), BARKR, 0.62, soft=2.4, form=0.4, tex=e.bark(X, Y, 3, 8), edge=0.4, cast=0.3)
    e.put(hole, SOOT, 0.10, soft=5, form=0.2, fall=-0.24, edge=1, cast=0)
    # red cloth, knotted: the village tied it on
    cloth = e.poly([(125, 166, 1), (138, 170), (154, 171.6), (170, 169), (178, 165, 1), (179, 176, 1), (168, 180), (152, 182), (136, 180), (125, 177, 1)])
    e.put(cloth, WINE, 0.62, soft=2, form=0.36, fall=0.2, edge=0.85, cast=0.6, folds=[([(126, 169), (150, 175), (176, 170)], 1.4, -0.26), ([(130, 176), (148, 178, 0.4)], 1.2, -0.2), ([(172, 167), (164, 175), (158, 179, 0.4)], 1.4, -0.22)])
    for pts in ([(168, 172, 3), (172, 184, 3.4), (169, 198, 3.0)], [(171, 172, 2.6), (179, 183, 3), (180, 193, 2.4)]):
        e.put(e.limb(pts), WINE, 0.56, soft=1.6, form=0.36, fall=0.2, edge=0.8, cast=0.5, folds=[([p[:2] for p in pts], 1.0, -0.26)])
    e.put(e.ell(169, 172, 4.2, 3.6), WINE, 0.66, soft=1.6, form=0.45, edge=0.8, cast=0.5)
    # incense sticks and a bowl among the roots
    e.put(e.poly([(146, 252), (164, 252), (161, 262), (149, 262)], True), NAVY, 0.60, soft=2, form=0.4, edge=0.85, cast=0.5); e.line([(148, 254), (162, 254)], 1, '#c9d2d2')
    for x, y in ((152, 238), (155, 236), (158, 239)):
        e.line([(155 + (x - 155) * 0.4, 252), (x, y)], 0.8, '#8a3a3c'); e.line([(x, y), (x, y - 1.4)], 1.1, '#f0a050')
    # hanging roots, thin, some in bundles
    for k in range(34):
        x = 34 + k * 7.1 + float(rnd(k, 1)) * 5; L = 24 + float(rnd(k, 2)) ** 1.6 * 96; y = 104 + 10 * sin(k * 0.7); sw = (float(rnd(k, 3)) - 0.5) * 8
        e.put(e.limb([(x, y, 1.1), (x + sw * 0.4, y + L * 0.5, 0.9), (x + sw, y + L, 0.6)]), BARKR, 0.52 + 0.2 * float(rnd(k, 4)), soft=0.7, form=0.4, edge=0.55, cast=0.2)
    # the crown: heaps of leaves, the lit ones up and to the left
    heaps = []
    for k in range(46):
        a = float(rnd(k, 5)) * 2 * pi; d = float(rnd(k, 6)) ** 0.5
        heaps.append((150 + cos(a) * d * 114, 74 + sin(a) * d * 46, 19 + float(rnd(k, 7)) * 14, k))
    heaps.sort(key=lambda q: q[1] + q[2] * 0.3)
    e.crown([(x, y, r * 1.25, r * 0.86) for x, y, r, _ in heaps], LEAFR, seed=2, lum=0.44, fade=0.13, mid=(150, 74, 50))
    e.tufts(40, 120, 276, 3, 14, 5); e.tufts(186, 270, 276, 4, 14, 5)
    return e


def base_grass(e, x0, x1, y, seed=0):
    e.tufts(x0, x1, y, seed, max(3, int((x1 - x0) / 9)), 5)


def shrine(_=0):
    """A shrine no bigger than a dovecote on a stone foot: tiled roof with raised corners, fruit, incense."""
    e = Easel(150, 150)
    X, Y = e.X, e.Y
    e.lies([(14, 140), (80, 132), (140, 134), (148, 142), (120, 148), (40, 148)])
    e.put(e.poly([(16, 124), (134, 124), (138, 142), (12, 142)], False), ROCK, 0.52, soft=1.5, form=0.2, fall=0.2, tex=e.stones(X, Y - 124, 22, 9, 3, vary=0.14), edge=0.85, cast=0.4)
    e.put(e.poly([(18, 116), (132, 116), (134, 125), (16, 125)], False), ROCK, 0.70, soft=1, form=0.2, fall=0.1, tex=e.stones(X + 8, Y - 115, 30, 14, 4, vary=0.10), edge=0.8, cast=0.5)
    e.moss(e.rect(12, 122, 126, 20), 0.16, 2)
    box = e.rect(36, 58, 78, 60)
    e.put(box, REDP, 0.42, soft=2, form=0.1, fall=0.14, tex=0.10 * e.at(SOFT, X, Y, 12) + 0.05 * e.at(FINE, X, Y, 4) + e.slope(58, 78, -0.3, 0), edge=0.85, cast=0.4)
    e.put(e.blot(box, 0.13, 7, 5), WARMR, 0.56, soft=0.6, form=0.12, tex=e.stones(X, Y, 11, 6, 2, vary=0.14), edge=0.4, cast=0.1)
    # the room for the spirit: dark, a tablet of gold letters, one small lamp
    e.put(e.rect(50, 72, 50, 45), WOOD, 0.42, soft=1, form=0.2, tex=e.boards(Y, X, 5, 1), edge=0.85, cast=0.4)
    hole = e.rect(54, 76, 42, 41); e.put(hole, WINE, 0.16, soft=6, form=0.1, fall=-0.3, edge=1, cast=0)
    e.wash(e.ell(75, 104, 18, 16), '#e08a3a', 0.55, 4, hole)
    e.put(e.rect(66, 82, 18, 24), REDP, 0.56, soft=1.2, form=0.3, edge=0.8, cast=0.5); e.line([(66, 82), (84, 82), (84, 106), (66, 106), (66, 82)], 1.2, '#e2b45a')
    for y in (87, 92, 97, 102):
        e.line([(72 + (y % 2), y), (78 + (y % 3), y)], 1.3, '#f0cf78')
    e.put(e.ell(75, 112, 4, 3), GOLD, 0.5, soft=1, form=0.4, edge=0.7); e.put(e.poly([(75, 101), (77.6, 107), (75, 110), (72.4, 107)]), GLOW, 0.8, soft=1.4, form=-0.3, edge=0.2, cast=0)
    for x in (40, 104):
        u = np.clip((X - x - 3) / 4, -1, 1)
        e.put(e.rect(x - 1, 62, 8, 55), WINE, 0.54, soft=1, form=0.1, tex=e.round_(u, 0.4) + 0.08 * e.at(SOFT, X, Y, 6), edge=0.85, cast=0.5); e.put(e.rect(x - 3, 112, 12, 5), ROCK, 0.6, soft=1, form=0.3, edge=0.8, cast=0.3)
        for k in range(4):
            e.line([(x + 1 + k % 2 * 3, 76 + k * 8), (x + 4 - k % 2 * 2, 79 + k * 8)], 1.2, '#d8a648')
    # the roof: tiles down both sides, a ridge with two fish, corners that lift
    roof = e.poly([(2, 60, 1), (10, 62), (20, 57), (32, 38), (42, 24, 1), (108, 24, 1), (118, 38), (130, 57), (140, 62), (148, 60, 1), (142, 69), (128, 70), (75, 67), (22, 70), (8, 69)])
    k = (Y - 24) / 44; Um = 75 + (X - 75) / (0.62 + 0.42 * np.clip(k, 0, 1.2))
    e.wash(e.rect(34, 62, 82, 14), '#120a18', 0.6, 2.4, box)
    e.put(roof, TERRA, 0.52, soft=2, form=0.14, fall=0.02, tex=e.tiles(Um, Y - 24, 8.4, 7, 1, over=3.2), edge=0.9, cast=0.7)
    e.moss(roof, 0.09, 8)
    for s in (-1, 1):
        e.put(e.limb([(75 + s * 34, 25, 2.6), (75 + s * 46, 42, 2.4), (75 + s * 58, 58, 2.4), (75 + s * 70, 60, 2.2), (75 + s * 73, 54, 1.4)]), TERRA, 0.58 if s < 0 else 0.42, soft=1.4, form=0.4, edge=0.8, cast=0.4)
    e.put(e.poly([(36, 17), (114, 17), (112, 28), (38, 28)], False), TERRA, 0.60, soft=2, form=0.34, fall=0.2, tex=e.stones(X, Y - 16, 11, 14, 3, vary=0.08, deep=0.3), edge=0.85, cast=0.5)
    for s in (-1, 1):
        x = 75 + s * 38
        e.put(e.poly([(x - s * 6, 24, 1), (x - s * 7, 14), (x - s * 1, 9), (x + s * 5, 6), (x + s * 6, 12), (x + s * 3, 16), (x + s * 5, 24, 1)]), TERRA, 0.62 if s < 0 else 0.5, soft=1.4, form=0.45, edge=0.85, cast=0.4)
    e.put(e.ell(75, 15, 5, 5), GOLD, 0.5, soft=1.5, form=0.5, edge=0.8, cast=0.4)
    # offerings
    e.put(e.poly([(24, 114), (52, 114), (47, 121), (29, 121)]), LIME, 0.62, soft=1.2, form=0.3, edge=0.85, cast=0.5); e.line([(27, 117), (49, 117)], 0.9, '#5c7f98')
    for i in range(5):
        e.put(e.limb([(30 + i * 3.6, 114, 2.0), (31.4 + i * 3.7, 108, 2.4), (35 + i * 3.4, 103, 1.2)]), OCHRE, 0.74 - 0.05 * i, soft=1, form=0.4, edge=0.7, cast=0.4)
    e.line([(36, 103), (40, 101.5), (46, 104)], 2, '#5a4a2a')
    for x, y in ((106, 111), (113, 112), (109.6, 106)):
        e.put(e.ell(x, y, 4, 3.8), Ramp('3a1a12 7a3a1c b8622a dc8a3c f0b466 fbdca0'), 0.52, soft=1.6, form=0.5, tex=0.08 * e.at(FINE, X, Y, 4), edge=0.75, cast=0.4)
    e.line([(110, 102.6), (112, 101)], 1.4, '#4a7a3a')
    e.put(e.poly([(66, 118), (84, 118), (82, 128), (68, 128)]), NAVY, 0.60, soft=2, form=0.45, edge=0.85, cast=0.5); e.line([(68, 119), (82, 119)], 1.1, '#cfd6d2')
    for x, y in ((71, 108), (75, 105), (79, 109)):
        e.line([(75 + (x - 75) * 0.5, 119), (x, y)], 0.9, '#8a3a3c'); e.line([(x, y), (x, y - 1.6)], 1.3, '#f2a452')
    base_grass(e, 6, 40, 143, 1); base_grass(e, 112, 146, 143, 2)
    return e


def well(_=0):
    """A village well: a ring of field stones worn by ropes, a thatched hood, a bucket."""
    e = Easel(140, 150)
    X, Y = e.X, e.Y
    e.lies([(20, 138), (80, 130), (132, 132), (139, 140), (110, 147), (40, 147)])
    # the back of the ring and the water
    e.put(e.ell(70, 106, 47, 22), WARMR, 0.62, soft=2, form=0.1, tex=e.stones(np.arctan2((Y - 106) * 2.1, X - 70) * 44 + 200, np.hypot(X - 70, (Y - 106) * 2.1) - 36, 13, 12, 5, wob=0.4, vary=0.14), edge=0.85, cast=0.3)
    hole = e.ell(70, 107, 36, 15.5); e.put(hole, ROCK, 0.24, soft=3, form=0.1, fall=-0.34, tex=e.stones(X, Y * 1.0, 10, 6, 6, vary=0.10), edge=1, cast=0)
    water = e.cut(e.ell(70, 114, 34, 12), hole, True); e.put(water, TEAL, 0.24, soft=3, form=0.1, fall=-0.2, tex=0.08 * np.sin(Y * 1.4 + np.sin(X * 0.3) * 1.2).astype(np.float32), edge=0.9, cast=0)
    e.line([(52, 116), (62, 117)], 1.1, '#8cb5a6', 0.8, water); e.line([(66, 119), (84, 119.4)], 1.0, '#6a9a92', 0.7, water)
    for x in (26, 106):      # posts
        e.put(e.rect(x, 30, 8, 82), GREYW, 0.5, soft=1.2, form=0.26, tex=e.boards(X - x + 0.3, Y, 8, x, gap=0.1), edge=0.85, cast=0.5)
        e.put(e.limb([(x + 4, 54, 1.6), (70 - (70 - x - 4) * 0.62, 36, 1.4)]), GREYW, 0.42, soft=1, form=0.3, edge=0.8, cast=0.4)
    e.put(e.limb([(20, 40, 3.4), (120, 40, 3.4)]), WOOD, 0.48, soft=1.4, form=0.36, tex='lie', grain=0.12, edge=0.85, cast=0.5)
    for i in range(6):
        e.line([(62 + i * 3, 36.6), (63.4 + i * 3, 43.6)], 2.2, '#c2a26c' if i % 2 else '#a98852')
    e.put(e.limb([(120, 40, 1.4), (127, 40, 1.4), (127, 50, 1.2), (133, 50, 1.6)]), IRON, 0.52, soft=0.8, form=0.4, edge=0.8, cast=0.3)
    e.line([(71, 44), (70, 70)], 1.6, '#c9ad78'); e.line([(71.7, 44), (70.7, 70)], 0.5, '#6d5236')
    e.put(e.limb([(60, 74, 0.8), (63, 68, 0.8), (70, 66, 0.9), (77, 68, 0.8), (80, 74, 0.8)]), IRON, 0.56, soft=0.5, edge=0.7)
    u = np.clip((X - 70) / 12, -1, 1)
    e.put(e.poly([(58, 72), (82, 72), (80, 90), (77, 93), (63, 93), (60, 90)], False), WOOD, 0.56, soft=1.5, form=0.1, tex=e.boards(X, Y, 4.6, 9) + e.round_(u, 0.36), edge=0.9, cast=0.5)
    e.put(e.ell(70, 72, 12, 3), EARTH, 0.24, soft=1, form=0.1, edge=0.9, cast=0)
    for y in (77, 87):
        e.line([(58.6, y), (70, y + 1.6), (81.4, y)], 1.7, '#565b66'); e.line([(60, y - 0.4), (68, y + 0.8)], 0.7, '#a4a8a8')
    # the near side of the ring
    un = np.clip((X - 70) / 48, -1, 1); Yr = Y - 21 * np.sqrt(1 - un * un)
    ring = e.mask((np.abs(X - 70) < 47.4) & (Yr > 106) & (Yr < 126))
    e.put(ring, WARMR, 0.50, soft=2, form=0.12, fall=0.16, tex=e.cobble(np.arcsin(un) * 46 + 300, Yr, 11, 2) + e.round_(un, 0.3), edge=0.9, cast=0.4)
    lip = e.cut(e.ell(70, 107, 48.4, 23), e.ell(70, 105.6, 38, 16.6)); lip = e.cut(lip, e.mask(Y > 106), True)
    e.put(lip, WARMR, 0.70, soft=1.6, form=0.2, tex=e.stones(np.arctan2((Y - 106) * 2.1, X - 70) * 44 + 200, np.hypot(X - 70, (Y - 106) * 2.1) - 36, 14, 16, 7, wob=0.5, vary=0.10), edge=0.8, cast=0.4)
    e.moss(ring, 0.17, 3, light=e.round_(un, 0.24))
    # thatched hood
    hood = e.poly([(4, 32, 1), (14, 22), (34, 9), (50, 5), (90, 5), (106, 9), (126, 22), (136, 32, 1), (120, 38), (98, 35), (70, 38), (42, 35), (20, 38)])
    e.put(hood, THAT, 0.55, soft=4, form=0.16, fall=0.02, tex=e.thatch(70 + (X - 70) * (1 - 0.34 * np.clip((Y - 5) / 30, 0, 1)), Y - 2, 15, 3), edge=0.9, cast=0.7)
    e.put(e.limb([(42, 7, 3.6), (70, 5.6, 4), (98, 7, 3.6)]), THAT, 0.62, soft=1.6, form=0.4, tex='up', grain=0.16, edge=0.8, cast=0.4)
    for x in (50, 63, 77, 90):
        e.line([(x - 2, 3), (x + 1, 10)], 1.4, '#6d4a2a')
    base_grass(e, 14, 48, 142, 5); base_grass(e, 92, 130, 142, 6)
    return e


def upturned(_=0):
    """A rowing boat turned over on two logs: clinker boards, paint scraped by sand, patches of tin."""
    e = Easel(224, 104)
    X, Y = e.X, e.Y
    e.lies([(16, 92), (110, 86), (210, 86), (222, 94), (190, 101), (50, 102)])
    for x in (46, 172):
        e.put(e.ell(x, 88, 9, 7), BARKR, 0.5, soft=2.4, form=0.4, tex=e.bark(X, Y, 3, x), edge=0.9, cast=0.3); e.put(e.ell(x + 3, 88, 5.4, 5), WOOD, 0.74, soft=1.4, form=0.2, tex=(-0.16 * (np.sin(np.hypot(X - x - 3, Y - 88) * 2.6) > 0.5)).astype(np.float32), edge=0.7, cast=0)
    up = lambda x: 58 * np.sqrt(np.clip(1 - np.abs((x - 112) / 106) ** 2.3, 0, 1))
    hull = e.mask((Y < 88) & (Y > 88 - up(X)))
    v = np.clip((88 - Y) / np.maximum(up(X), 1), 0, 1)         # 0 at the gunwale, 1 at the keel
    row = np.floor(v * 6.2); fv = v * 6.2 - row
    clink = (rnd(row, 1, 3) - 0.5) * 0.12 - 0.30 * step(0.16, 0.02, fv) + 0.12 * step(0.72, 0.95, fv) + 0.30 * (v - 0.45) - 0.1 * (X - 112) / 106
    joints = np.abs((X + rnd(row, 2, 5) * 90) % 74 - 37) < 0.45
    old = clink - 0.3 * joints + 0.10 * GRAIN(e, X, Y)
    e.put(hull, GREYW, 0.50, soft=2, form=0.1, fall=0, tex=old.astype(np.float32), edge=0.95, cast=0.4)
    paint = e.mask((e.at(SOFT, X * 0.5, Y * 1.6, 11) + 0.5 * e.at(FINE, X, Y, 9) + 0.5 * step(0.7, 1, v) < 0.42))
    e.put(e.cut(hull, paint, True), Ramp('16202e 25405a 3b6482 5c8aa2 8ab0bc c0d6d2'), 0.52, soft=1, form=0.05, fall=0, tex=(clink - 0.2 * joints + 0.05 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=0.25, cast=0.15)
    band = e.mask((v > 0.03) & (v < 0.17)); e.put(e.cut(e.cut(hull, band, True), paint, True), REDP, 0.52, soft=1, form=0.1, tex=0.10 * e.at(SOFT, X, Y, 6), edge=0.3, cast=0)
    e.wash(e.cut(hull, e.mask(v < 0.3), True), '#4a5a4a', 0.35, 2)
    for x, y, w, a in ((72, 58, 17, -6), (128, 50, 15, 5), (162, 68, 13, 10)):    # patches
        e.spin(x, y, a); m = e.poly([(x - w / 2, y - 6), (x + w / 2, y - 6.5), (x + w / 2 + 0.6, y + 5), (x - w / 2 - 0.6, y + 6)], False); e.put(m, STEEL, 0.46, soft=1, form=0.3, tex=0.14 * e.at(SOFT, X, Y, 6), edge=0.85, cast=0.4)
        for sx in (-1, 0, 1):
            for sy in (-1, 1):
                e.line([(x + sx * (w / 2 - 2), y + sy * 4), (x + sx * (w / 2 - 2) + 0.3, y + sy * 4)], 1.1, '#2c3038')
        e.spin(); e.streak(x + 4, y + 6, 13, 2.4, RUST, 0.55, hull, x)
    keel = [(x, float(88 - up(np.float32(x))) - 0.4, 2.4) for x in range(12, 214, 10)]
    e.put(e.limb(keel), WOOD, 0.56, soft=1.2, form=0.4, tex='lie', grain=0.12, edge=0.85, cast=0.5)
    # weed that grew up through it, an oar
    e.put(e.limb([(20, 97, 1.5), (120, 92, 1.5)]), WOOD, 0.62, soft=0.9, form=0.4, edge=0.85, cast=0.5); e.put(e.poly([(118, 88), (146, 86), (152, 90), (146, 94), (118, 95)]), WOOD, 0.66, soft=1.4, form=0.3, tex='lie', grain=0.12, edge=0.85, cast=0.5)
    e.tufts(8, 60, 96, 1, 9, 13); e.tufts(172, 216, 95, 2, 9, 12); e.tufts(60, 170, 100, 3, 9, 5)
    return e


def GRAIN(e, X, Y):
    from brush import GRAIN_Y
    return GRAIN_Y[np.asarray(Y * 3.2, np.int64) % 1024, np.asarray(X * 1.6, np.int64) % 1024]


def tea_table(_=0):
    e = Easel(90, 80)
    X, Y = e.X, e.Y
    e.lies([(14, 70), (50, 65), (84, 66), (89, 72), (62, 78), (26, 78)])
    e.put(e.poly([(34, 44), (56, 44), (54, 58), (60, 71), (30, 71), (36, 58)]), ROCK, 0.46, soft=3, form=0.36, fall=0.2, tex=0.12 * e.at(FINE, X, Y, 5) + 0.10 * e.at(SOFT, X, Y, 7), edge=0.9, cast=0.4)
    e.put(e.ell(45, 42, 38, 15), ROCK, 0.36, soft=2, form=0.3, tex=0.10 * e.at(FINE, X, Y, 5), edge=0.9, cast=0.6)
    e.put(e.ell(45, 37, 38, 15), ROCK, 0.66, soft=2, form=0.16, tex=0.10 * e.at(FINE, X, Y, 5) + 0.10 * e.at(SOFT, X, Y, 10), edge=0.7, cast=0)
    e.crack([(20, 41), (30, 39), (36, 44), (48, 45)], None, 0.8, 0.5)
    CLAY = Ramp('241214 47241e 74402c 9c6040 bf8860 dcb48c')
    e.wash(e.ell(52, 40, 16, 5), '#1c1a28', 0.45, 1.6)
    e.put(e.limb([(57, 31, 2), (63, 29, 1.7), (66, 24, 1.3)]), CLAY, 0.5, soft=1, form=0.4, edge=0.85, cast=0.3); e.put(e.limb([(34, 25, 1.3), (28, 26, 1.4), (28, 33, 1.4), (34, 35, 1.3)]), CLAY, 0.5, soft=1, form=0.4, edge=0.8, cast=0.3)
    e.put(e.poly([(34, 24), (45, 20), (56, 24), (59, 31), (55, 38), (45, 40), (35, 38), (31, 31)]), CLAY, 0.5, soft=4, form=0.5, fall=0.1, tex=0.05 * e.at(SOFT, X, Y, 5), edge=0.9, cast=0.4)
    e.put(e.ell(45, 21.4, 8.6, 3), CLAY, 0.62, soft=1.4, form=0.4, edge=0.8, cast=0.3); e.put(e.ell(45, 18, 2.4, 2.2), CLAY, 0.62, soft=1, form=0.5, edge=0.8, cast=0.4); e.line([(38, 26), (36.6, 31)], 1.6, '#f0d8b4', 0.7)
    for x, y in ((18, 33), (24, 41), (70, 40)):
        e.put(e.poly([(x - 4.4, y - 2.6), (x + 4.4, y - 2.6), (x + 3, y + 3.4), (x - 3, y + 3.4)]), LIME, 0.62, soft=1.3, form=0.4, edge=0.85, cast=0.5); e.put(e.ell(x, y - 2.6, 4.2, 1.7), Ramp('2a2414 4c4420 6e6a2c 90904a b4b46c d6d6a0'), 0.5, soft=0.8, form=0.1, edge=0.6, cast=0); e.line([(x - 4, y + 0.8), (x + 4, y + 0.8)], 0.8, '#5c7f98')
    base_grass(e, 22, 70, 74, 4)
    return e


def net(_=0):
    """Nets hung out to dry on three posts, with floats, and two fish somebody forgot."""
    e = Easel(230, 136)
    X, Y = e.X, e.Y
    e.lies([(18, 124), (120, 119), (214, 120), (226, 126), (150, 132), (40, 132)])
    for x in (22, 110, 198):
        e.put(e.poly([(x, 10), (x + 4, 7), (x + 8, 10), (x + 8, 126), (x, 126)], False), GREYW, 0.5, soft=1.4, form=0.26, tex=e.boards(X - x + 0.3, Y, 8, x, gap=0.1), edge=0.9, cast=0.4)
        for i in range(4):
            e.line([(x - 0.6, 17 + i * 2.2), (x + 8.6, 18 + i * 2.2)], 1.3, '#c2a26c' if i % 2 else '#94733f')
    pole = e.limb([(8, 20, 3), (112, 19, 3.2), (220, 21, 3)]); e.put(pole, WOOD, 0.52, soft=1.3, form=0.4, tex='lie', grain=0.14, edge=0.9, cast=0.4)
    sag = lambda x: np.sin((x - 20) / 190 * pi * 2) ** 2 * 14
    fold = 3.0 * np.sin(X * 0.15) + 1.6 * np.sin(X * 0.37 + 1)
    x1 = X + fold; y1 = Y - sag(X)
    hem = 92 + 7 * np.sin(X * 0.09) + 4 * np.sin(X * 0.23)
    p = np.abs(((x1 + y1 * 1.0) % 7.5) - 3.75); q = np.abs(((x1 - y1 * 1.0) % 7.5) - 3.75)
    on = ((p < 0.62) | (q < 0.62)) & (X > 20) & (X < 208) & (y1 > 24) & (y1 < hem)
    body = e.mask((X > 20) & (X < 208) & (y1 > 24) & (y1 < hem)); e.wash(body, '#1c2230', 0.10, 0)
    shade = 0.16 * np.cos(X * 0.15) * 1.2 + 0.1 * np.cos(X * 0.37 + 1) - 0.12 * (y1 - 24) / 70
    e.net = (e.mask(on), shade)
    e.put(e.mask(on), STRAW, 0.60, soft=0.4, form=0, fall=0, tex=shade.astype(np.float32), edge=0, cast=0)
    rope = [(x, 25 + float(sag(np.float32(x))), 1.3) for x in range(20, 210, 8)]
    e.put(e.limb(rope), STRAW, 0.6, soft=0.7, form=0.4, edge=0.8, cast=0.3)
    low = [(x, float(np.interp(x, X[0], hem[0])) + float(sag(np.float32(x))), 1.0) for x in range(20, 210, 6)]
    e.put(e.limb(low), STRAW, 0.44, soft=0.6, form=0.3, edge=0.7, cast=0.2)
    for i in range(0, len(low), 3):
        e.put(e.ell(low[i][0], low[i][1] + 2, 2.2, 2.6), IRON, 0.46, soft=0.8, form=0.4, edge=0.8, cast=0.2)
    for i in range(10):
        x = 26 + i * 19.6; y = 27 + float(sag(np.float32(x)))
        e.put(e.ell(x, y, 5.2, 4.4, 8 * (i % 3 - 1)), (BRICK, OCHRE, TEAL)[i % 3], 0.56, soft=1.8, form=0.5, tex=0.10 * e.at(SOFT, X, Y, 4), edge=0.85, cast=0.4); e.line([(x, y - 4), (x, y + 4)], 1.0, '#6d5236')
    for x, y, a in ((66, 74, 70), (150, 68, 104)):
        e.spin(x, y, a); m = e.poly([(x - 12, y), (x - 5, y - 4.6), (x + 5, y - 4), (x + 11, y), (x + 5, y + 4), (x - 5, y + 4.6)]); e.put(e.poly([(x + 9, y), (x + 17, y - 5), (x + 15, y), (x + 17, y + 5)], False), STEEL, 0.5, soft=0.8, edge=0.8); e.put(m, STEEL, 0.60, soft=2.4, form=0.5, tex=e.tiles(X, Y, 3, 2.6, 2, over=1.2, vary=0.06) * 0.5, edge=0.85, cast=0.5); e.line([(x - 8, y - 1), (x - 7.6, y - 1)], 1.7, '#14161f'); e.line([(x - 5, y - 3.4), (x - 4.4, y + 3.4)], 0.7, '#505a68'); e.spin()
    base_grass(e, 14, 40, 128, 1); base_grass(e, 100, 126, 128, 2); base_grass(e, 188, 214, 128, 3)
    return e


def stove(_=0):
    """A clay stove with one pot of broth: soot where the fire licks out, a crack mended with more clay."""
    e = Easel(80, 84)
    X, Y = e.X, e.Y
    e.lies([(12, 74), (44, 68), (74, 70), (79, 76), (54, 82), (22, 82)])
    CLAY = Ramp('2c1618 55291f 844530 ae6a48 cc9068 e6bc92')
    u = np.clip((X - 40) / 27, -1, 1)
    e.put(e.poly([(16, 40), (64, 40), (67, 60), (64, 76), (16, 76), (13, 60)]), CLAY, 0.50, soft=3, form=0.14, fall=0.14, tex=e.round_(u, 0.34) + 0.10 * e.at(SOFT, X, Y, 9) + 0.05 * e.at(FINE, X, Y, 4), edge=0.95, cast=0.4)
    e.wash(e.ell(40, 50, 17, 10), '#1c1218', 0.7, 3)
    hole = e.poly([(27, 72, 1), (27, 62), (31, 55), (40, 52), (49, 55), (53, 62), (53, 72, 1)]); e.put(hole, SOOT, 0.08, soft=2, form=0.1, edge=1, cast=0)
    e.wash(e.ell(40, 70, 14, 10), '#c8521e', 0.9, 3, hole)
    for x, h, w in ((34, 10, 4), (40, 15, 5), (46, 9, 4)):
        e.put(e.cut(e.poly([(x - w, 72), (x - w * 0.7, 72 - h * 0.5), (x + 0.6, 72 - h), (x + w * 0.7, 72 - h * 0.4), (x + w, 72)]), hole, True), GLOW, 0.66, soft=2, form=-0.5, fall=-0.3, edge=0, cast=0)
    e.put(e.limb([(24, 75, 2.6), (44, 71, 2.4)]), BARKR, 0.4, soft=1.2, form=0.4, edge=0.85, cast=0.3); e.put(e.limb([(56, 76, 2.6), (38, 71, 2.2)]), BARKR, 0.5, soft=1.2, form=0.4, edge=0.85, cast=0.3); e.line([(40, 71.5), (44, 70.6)], 2, '#ffb84a')
    e.put(e.ell(40, 40, 29, 7), CLAY, 0.66, soft=1.6, form=0.24, tex=0.10 * e.at(SOFT, X, Y, 7), edge=0.85, cast=0.4)
    e.crack([(58, 46), (55, 54), (59, 61), (57, 70)], None, 0.9)
    up = np.clip((X - 40) / 21, -1, 1)
    for s in (-1, 1):
        e.put(e.limb([(40 + s * 19, 22, 1.4), (40 + s * 26, 22, 1.5), (40 + s * 26, 28, 1.4), (40 + s * 20, 29, 1.4)]), IRON, 0.5, soft=0.8, form=0.4, edge=0.85, cast=0.3)
    e.put(e.poly([(20, 16), (60, 16), (61, 28), (55, 38), (25, 38), (19, 28)]), IRON, 0.44, soft=2, form=0.16, tex=e.round_(up, 0.44) + 0.07 * e.at(FINE, X, Y, 4), edge=0.95, cast=0.5)
    e.wash(e.poly([(20, 32), (60, 32), (55, 40), (25, 40)], False), '#120c14', 0.6, 2)
    e.put(e.ell(40, 16, 20.5, 6), IRON, 0.60, soft=1, form=0.3, edge=0.85, cast=0.2); e.put(e.ell(40, 16.4, 17.6, 4.4), Ramp('3a2012 6a4020 a06c34 cc9a54 e8c888 fae8c0'), 0.62, soft=1.4, form=0.1, tex=0.16 * e.at(SOFT, X, Y, 4), edge=0.8, cast=0)
    for x, y in ((33, 15.6), (44, 17.8), (47, 14.6)):
        e.line([(x, y), (x + 2.6, y + 0.4)], 1.5, '#6a9a48')
    e.put(e.limb([(48, 16, 1.3), (57, 4, 1.1)]), WOOD, 0.6, soft=0.7, form=0.4, edge=0.8, cast=0.4)
    return e


def windowed(e, x, y, w, h, lit=True, bars=2, frame=WOOD, shut=False):
    """A window with its frame: warm light behind, or dark glass."""
    X, Y = e.X, e.Y
    e.put(e.rect(x - 3, y - 3, w + 6, h + 6), frame, 0.50, soft=1, form=0.3, tex=e.boards(Y, X, 40, 2, gap=0), edge=0.85, cast=0.4)
    m = e.rect(x, y, w, h)
    d = np.hypot((X - x - w * 0.4) / w, (Y - y - h * 0.55) / h)
    if lit:
        e.put(m, GLOW, 0.62, soft=1, form=0, fall=0, tex=(0.24 * (0.5 - d) * 2 + 0.06 * e.at(SOFT, X, Y, 6)).astype(np.float32), edge=1, cast=0)
    else:
        e.put(m, PANE, 0.3, soft=1, form=0, fall=-0.2, edge=1, cast=0); e.line([(x + 2, y + h - 3), (x + w * 0.5, y + 2)], 1.4, '#8fb0b6', 0.6, m)
    e.wash(e.rect(x, y - 1, w, 3), '#2a1420', 0.55, 0.7, m)
    for i in range(1, bars + 1):
        q = x + w * i / (bars + 1); e.line([(q, y), (q, y + h)], 1.4, '#4a2c22')
    e.line([(x, y + h * 0.48), (x + w, y + h * 0.48)], 1.3, '#4a2c22')
    e.put(e.rect(x - 5, y + h + 2, w + 10, 3), frame, 0.62, soft=0.7, form=0.3, edge=0.8, cast=0.4)


def doorway(e, x, y, w, h, ramp=WOOD, two=True, seed=0):
    X, Y = e.X, e.Y
    e.put(e.rect(x - 4, y - 5, w + 8, h + 5), WOOD, 0.44, soft=1, form=0.3, tex=e.boards(Y, X, 60, 4, gap=0), edge=0.9, cast=0.45)
    m = e.rect(x, y, w, h)
    e.put(m, ramp, 0.46, soft=1, form=0.1, fall=0.1, tex=e.boards(X - x + 0.2, Y, w / (6 if two else 4), seed, vary=0.07), edge=1, cast=0)
    e.wash(e.rect(x, y - 1, w, 5), '#140c18', 0.6, 1.4, m)
    if two:
        e.line([(x + w / 2, y), (x + w / 2, y + h)], 1.2, '#1c1218')
    for hy in (y + h * 0.28, y + h * 0.74):
        e.line([(x + 1, hy), (x + w - 1, hy)], 2.2, '#3c2620', 0.8, m); e.line([(x + 1, hy - 0.8), (x + w - 1, hy - 0.8)], 0.7, '#a47c54', 0.5, m)
    e.put(e.ell(x + (w * 0.62 if two else w * 0.8), y + h * 0.52, 1.6, 1.8), GOLD, 0.6, soft=0.7, form=0.5, edge=0.7, cast=0.4)


def cottage(w, h, kind, seed=0):
    """A house w x h cells seen from the front and above: mud plaster over a stone foot, under thatch or tiles."""
    W, H = w * 64 + 40, h * 64 + 84
    e = Easel(W, H)
    X, Y = e.X, e.Y
    x0, x1 = 22, W - 22; foot = H - 12; wall = 52; y0 = foot - wall
    mid = W / 2
    e.lies([(x0 + 4, foot - 2), (mid, foot - 6), (W - 4, foot - 5), (W - 1, foot + 4), (mid, foot + 10), (x0 + 12, foot + 9)])
    body = e.rect(x0, y0 - 8, x1 - x0, wall + 8)
    grand = kind == 'chung'
    base = LIME if kind != 'tranh' else MUDW
    e.put(body, WARMR, 0.44, soft=2, form=0.05, fall=0.1, tex=e.cobble(X, Y, 9, 4 + seed), edge=0.9, cast=0.3)
    f = e.at(SOFT, X + seed * 90, Y, 15) + 0.4 * e.at(SOFT, X, Y + seed * 7, 5) + 0.9 * step(foot - 15, foot - 7, Y + 2.4 * e.at(SOFT, X, 0 * Y, 9))
    plaster = e.cut(body, e.mask(f < 0.62), True)
    straw = 0.05 * e.at(FINE, X * 0.7, Y * 2, 4) if kind == 'tranh' else 0.03 * e.at(FINE, X, Y, 4)
    e.put(plaster, base, 0.60, soft=1.4, form=0.16, fall=0.06, tex=(0.09 * e.at(SOFT, X, Y, 18) + 0.05 * e.at(SOFT, X, Y, 5) + straw - 0.05 * (X - mid) / W).astype(np.float32), edge=0.45, cast=0.35)
    e.wash(e.rect(x0, y0 - 8, x1 - x0, 24), '#1a1020', 0.55, 5, body)          # the eaves keep the light out
    e.wash(e.rect(x0, foot - 14, x1 - x0, 14), '#4a4a3c', 0.32, 3, body)
    for k in range(3 * w):
        x = x0 + 8 + float(rnd(k, 1, seed)) * (x1 - x0 - 16); e.streak(x, y0 + 8, 14 + 16 * float(rnd(k, 2, seed)), 2.6, '#54443e', 0.22, body, k)
    # timber: posts, a sill, a brace
    posts = [x0 + 1] + [x0 + (x1 - x0) * k / w - 3 for k in range(1, w)] + [x1 - 7]
    if w == 2:
        posts = [x0 + 1, x1 - 7]
    for i, x in enumerate(posts):
        m = e.rect(x, y0 - 8, 6.4, wall + 6)
        e.put(m, REDP if grand else TIMB, 0.46, soft=1.2, form=0.26, tex=e.boards(X - x + 0.4, Y, 7, i + 11, gap=0.1), edge=0.85, cast=0.45); e.wash(e.rect(x, y0 - 8, 7, 16), '#1a1020', 0.5, 4, m)
        e.put(e.poly([(x - 2, foot - 5), (x + 8, foot - 5), (x + 9, foot + 1), (x - 3, foot + 1)], False), ROCK, 0.60, soft=1, form=0.3, edge=0.85, cast=0.3)
    # door in the middle, windows beside it, a step
    dw = 34 if grand else 26
    e.put(e.poly([(mid - dw / 2 - 9, foot - 3), (mid + dw / 2 + 9, foot - 3), (mid + dw / 2 + 12, foot + 5), (mid - dw / 2 - 12, foot + 5)], False), ROCK, 0.64, soft=1, form=0.24, fall=0.24, tex=e.stones(X, Y - foot + 3, 17, 12, 3, vary=0.12), edge=0.85, cast=0.45)
    doorway(e, mid - dw / 2, y0 + 12, dw, wall - 15, REDP if grand else (WOOD if kind == 'tranh' else TEAL), w > 2, seed)
    span = (x1 - x0) / w
    if w == 2:
        windowed(e, x0 + 12, y0 + 16, 15, 14, True, 1)
    else:
        for k in range(w):
            cx = x0 + span * (k + 0.5)
            if abs(cx - mid) < dw / 2 + 18:
                continue
            windowed(e, cx - 13, y0 + 14, 26, 17, True, 2)
    # what people leave by the wall
    if kind == 'tranh':
        jx = x1 - 22 if w == 2 else mid + dw / 2 + 21
        e.put(e.poly([(jx - 6, foot - 15), (jx + 6, foot - 15), (jx + 9, foot - 8), (jx + 6, foot + 1), (jx - 6, foot + 1), (jx - 9, foot - 8)]), TERRA, 0.42, soft=3, form=0.5, tex=0.10 * e.at(SOFT, X, Y, 6), edge=0.9, cast=0.5); e.put(e.ell(jx, foot - 15, 6, 2.2), SOOT, 0.2, soft=1, form=0.2, edge=0.8, cast=0)
        for k in range(5):      # garlic and chillies under the eaves
            e.put(e.ell(x0 + 14 + k * 4.4, y0 + 7 + (k % 2) * 3, 2.2, 2.6), BRICK if k % 2 else BONE, 0.6, soft=0.9, form=0.4, edge=0.75, cast=0.3)
    elif not grand:
        px = mid + dw / 2 + 21
        e.put(e.poly([(px - 7, foot - 9), (px + 7, foot - 9), (px + 5, foot + 2), (px - 5, foot + 2)], False), TERRA, 0.5, soft=2, form=0.4, edge=0.9, cast=0.5)
        e.crown([(px, foot - 17, 11, 10)], LEAFR, size=2.6, clump=8, seed=4, lum=0.46)
        for q in range(5):
            e.line([(px - 7 + q * 3.4, foot - 21 + (q * 5) % 8), (px - 6 + q * 3.4, foot - 21 + (q * 5) % 8)], 2, '#e08a94' if q % 2 else '#f0b0a8')
    # ---- the roof
    top = 12; eave = y0 + 5; half0 = (x1 - x0) / 2 * (0.66 if w > 2 else 0.5); half1 = W / 2 - 3
    k = np.clip((Y - top) / (eave - top), 0, 1.15)
    spread = half0 + (half1 - half0) * k ** 0.85
    U = mid + (X - mid) / spread * half1
    n = 14
    if kind == 'tranh':
        side = [(mid - half0 - (half1 - half0) * (i / n) ** 0.85, top + (eave - top) * i / n) for i in range(n + 1)]
        ragged = [(3 + (W - 6) * i / 40, eave + 1 + 3.4 * float(rnd(i, 9, seed)) + (3 if 0 < i < 40 else -1)) for i in range(41)]
        roof = e.poly([(mid + half0, top - 3), (mid - half0, top - 3)] + side + ragged + [(W - x, y) for x, y in side[::-1]], False)
        R = OLDT if seed % 2 else THAT
        e.put(roof, R, 0.52, soft=5, form=0.10, fall=0.02, tex=(e.thatch(U, Y - top, 23, 3 + seed, rag=8) - 0.10 * (X - mid) / W + 0.10 * e.at(SOFT, X, Y, 26)).astype(np.float32), edge=0.95, cast=0.75)
        e.moss(roof, 0.05, 2 + seed, 10)
        # a cap of straw on the ridge, tied down with bamboo
        cap = [(mid - half0 - 7, top + 4), (mid - half0, top - 5), (mid, top - 7), (mid + half0, top - 5), (mid + half0 + 7, top + 4)]
        m = e.poly(cap + [(mid + half0 + 10 - (2 * half0 + 20) * i / 26, top + 13 + 4 * float(rnd(i, 3, seed))) for i in range(27)], False)
        e.put(m, R, 0.62, soft=3, form=0.34, fall=0.1, tex=e.thatch(X, Y - top + 20, 60, 7 + seed) * 0.8, edge=0.85, cast=0.55)
        for y in (top + 1, top + 8):
            e.put(e.limb([(mid - half0 - 5, y + 2, 1.3), (mid, y, 1.4), (mid + half0 + 5, y + 2, 1.3)]), WOOD, 0.62, soft=0.8, form=0.4, edge=0.8, cast=0.4)
        for i in range(int(half0 / 11) * 2 + 1):
            x = mid - half0 + 6 + i * 11; e.line([(x, top - 2), (x + 2.4, top + 12)], 1.4, '#5d3f26')
    else:
        lift = 9 if grand else 6
        side = [(mid - half0 - (half1 - half0) * (i / n) ** 1.25, top + (eave - top) * i / n) for i in range(n + 1)]
        edge = [(1, eave - lift), (8, eave - lift + 5), (22, eave + 2), (50, eave + 4)]
        roof = e.poly(side[:-1] + edge + [(mid, eave + 5)] + [(W - x, y) for x, y in edge[::-1]] + [(W - x, y) for x, y in side[:-1][::-1]], False)
        R = SLATE if grand and False else TERRA
        spread = half0 + (half1 - half0) * k ** 1.25; U = mid + (X - mid) / spread * half1
        e.put(roof, R, 0.50, soft=3, form=0.10, fall=0.02, tex=(e.tiles(U, Y - top - 2 + 0.0004 * (X - mid) ** 2 * (Y > eave - 30), 9.6, 8, 2 + seed, over=3.8) - 0.10 * (X - mid) / W + 0.08 * e.at(SOFT, X, Y, 30)).astype(np.float32), edge=0.95, cast=0.75)
        e.moss(roof, 0.06, 5 + seed, 9)
        for q in range(4):      # tiles somebody replaced
            gx, gy = mid + (float(rnd(q, 5, seed)) - 0.5) * half0 * 2, top + 24 + float(rnd(q, 6, seed)) * (eave - top - 40)
            e.wash(e.ell(gx, gy, 5, 4), '#e0a070', 0.45, 0.5, roof)
        # ridges down to the corners, then the top ridge
        for s in (-1, 1):
            pts = [(mid + s * (mid - x), y, 3.0) for x, y in side[::2]][:-1] + [(mid + s * (mid - 14), eave - lift + 7, 3.0), (mid + s * (mid - 3), eave - lift - 2, 2.0)]
            m = e.limb(pts); e.put(m, R, 0.60 if s < 0 else 0.44, soft=1.5, form=0.4, tex=(0.16 * (np.floor(Y / 6) % 2 - 0.5)).astype(np.float32), edge=0.85, cast=0.5)
        m = e.poly([(mid - half0 - 6, top - 7), (mid + half0 + 6, top - 7), (mid + half0 + 3, top + 5), (mid - half0 - 3, top + 5)], False)
        e.put(m, R, 0.60, soft=2, form=0.36, fall=0.2, tex=e.stones(X, Y - top + 7, 13, 14, 2, vary=0.08, deep=0.26), edge=0.9, cast=0.55)
        e.line([(mid - half0 - 4, top - 5.4), (mid + half0 + 4, top - 5.4)], 0.9, '#f0c08a', 0.6)
        for s in (-1, 1):
            x = mid + s * (half0 + 4); e.put(e.poly([(x - s * 8, top + 3, 1), (x - s * 7, top - 7), (x, top - 11), (x + s * 7, top - 11), (x + s * 4, top - 5), (x + s * 5, top + 4, 1)]), R, 0.62 if s < 0 else 0.5, soft=1.6, form=0.45, edge=0.9, cast=0.4)
        if grand:
            e.put(e.ell(mid, top - 6, 6.4, 6), GOLD, 0.5, soft=2, form=0.55, edge=0.85, cast=0.4)
            for s in (-1, 1):
                e.put(e.limb([(mid + s * 12, top - 6, 2.6), (mid + s * 24, top - 9.4, 2.6), (mid + s * 36, top - 6, 2.2), (mid + s * 46, top - 9, 1.4)]), COPPER, 0.5, soft=1.4, form=0.45, edge=0.85, cast=0.4)
            # the name board and two lamps
            by = y0 + 1
            e.put(e.rect(mid - 38, by - 5, 76, 18), WOOD, 0.4, soft=1.2, form=0.3, edge=0.9, cast=0.6); e.put(e.rect(mid - 34, by - 2, 68, 12), WINE, 0.40, soft=1, form=0.16, tex=0.08 * e.at(SOFT, X, Y, 6), edge=0.6, cast=0.1); e.line([(mid - 34, by - 2), (mid + 34, by - 2), (mid + 34, by + 10), (mid - 34, by + 10), (mid - 34, by - 2)], 0.9, '#d8a648')
            for s in (-1, 1):
                x = mid + s * 52; e.line([(x, by - 2), (x, by + 4)], 1.2, '#2a1c20'); e.put(e.ell(x, by + 11, 7.4, 7.6), Ramp('4a1218 842024 c23a2c e8703c f8b45e ffe8a8'), 0.52, soft=3, form=0.3, tex=(-0.14 * (np.abs(((X - x) % 3.6) - 1.8) < 0.5)).astype(np.float32), edge=0.9, cast=0.4); e.line([(x - 4, by + 4), (x + 4, by + 4)], 1.6, '#c99a40'); e.line([(x - 4, by + 18), (x + 4, by + 18)], 1.6, '#c99a40'); e.line([(x, by + 19), (x, by + 25)], 1.6, '#b0392c')
    base_grass(e, x0, mid - dw / 2 - 12, foot + 4, 1 + seed); base_grass(e, mid + dw / 2 + 14, x1, foot + 4, 2 + seed)
    return e


def coop(_=0):
    """The house of the ducks: planks of every age, a round door worn smooth, thatch that has slipped, a bell."""
    e = Easel(292, 190)
    X, Y = e.X, e.Y
    e.lies([(20, 172), (150, 164), (282, 166), (291, 176), (220, 186), (60, 186)])
    body = e.rect(26, 86, 240, 84)
    e.put(body, GREYW, 0.46, soft=2, form=0.06, fall=0.12, tex=e.boards(X, Y, 11.4, 21, vary=0.17, long=70, nails=1), edge=0.95, cast=0.4)
    e.wash(e.rect(26, 86, 240, 22), '#1a1020', 0.6, 5, body); e.wash(e.rect(26, 156, 240, 16), '#4a4234', 0.4, 4, body)
    m = e.blot(body, 0.08, 9, 4); e.put(m, WINE, 0.46, soft=0.6, form=0.05, tex=e.boards(X, Y, 11.4, 21, vary=0.1), edge=0, cast=0)     # it was painted once
    for y in (118, 152):
        e.put(e.rect(26, y, 240, 5), TIMB, 0.42, soft=1, form=0.34, tex='lie', grain=0.14, edge=0.85, cast=0.4)
    # one board has been replaced, one hangs by a nail
    e.put(e.poly([(232, 96), (243, 96), (244, 150), (233, 151)], False), WOOD, 0.66, soft=1, form=0.2, tex=e.boards(X - 232, Y, 12, 5, gap=0), edge=0.8, cast=0.4)
    e.spin(94, 124, 7); e.put(e.rect(89, 122, 11, 38), GREYW, 0.52, soft=1, form=0.2, tex=e.boards(X - 89, Y, 12, 8, gap=0), edge=0.9, cast=0.6); e.spin(); e.line([(94, 125), (94.6, 125)], 1.8, '#2a2a30')
    for x in (27, 259):
        e.put(e.rect(x, 86, 7, 85), TIMB, 0.46, soft=1.2, form=0.3, tex=e.boards(X - x + 0.4, Y, 8, x, gap=0), edge=0.85, cast=0.4)
    for x in (56, 212):
        windowed(e, x, 104, 24, 20, True, 1)
        for i in range(8):
            e.line([(x + 1 + i * 3, 124), (x - 1 + i * 3.6, 128 + (i * 7) % 5)], 1.0, '#d8b96a')
    # the door
    hole = e.poly([(122, 171, 1), (122, 146), (128, 134), (146, 127), (164, 134), (170, 146), (170, 171, 1)])
    rim = e.poly([(115, 171, 1), (115, 144), (123, 128), (146, 119), (169, 128), (177, 144), (177, 171, 1)])
    a = np.arctan2(Y - 146, X - 146); e.put(rim, WOOD, 0.60, soft=1.6, form=0.24, tex=np.where(Y < 146, e.boards(np.hypot(X - 146, Y - 146), a * 30, 30, 3, gap=0) - 0.3 * (np.abs(((a * 30 + 200) % 12) - 6) < 0.4), e.boards(X, Y, 30, 4, gap=0)), edge=0.9, cast=0.5)
    e.put(hole, SOOT, 0.12, soft=5, form=0.2, fall=-0.3, edge=1, cast=0)
    e.wash(e.ell(146, 170, 26, 12), '#a8732e', 0.6, 4, hole)
    for i in range(40):
        x = 123 + float(rnd(i, 1)) * 46; e.line([(x, 171), (x + (float(rnd(i, 2)) - 0.5) * 9, 166 - 5 * float(rnd(i, 3)))], 1.1, ('#c49a4e', '#e2c27c', '#8a6430')[i % 3], 1, hole)
    ramp = e.poly([(126, 168), (166, 168), (172, 186), (120, 186)], False)
    e.put(ramp, WOOD, 0.62, soft=1.4, form=0.2, fall=0.1, tex=e.boards(X, Y, 9, 7, vary=0.12), edge=0.95, cast=0.5)
    for y in (172, 177, 182):
        e.put(e.rect(123, y, 46, 2), TIMB, 0.62, soft=0.6, form=0.3, edge=0.7, cast=0.4)
    # thatch
    top, eave, mid = 16, 92, 146
    k = np.clip((Y - top) / (eave - top), 0, 1.15); U = mid + (X - mid) / (0.76 + 0.24 * k ** 0.85)
    side = [(36 - 34 * (i / 12) ** 0.85, top + (eave - top) * i / 12) for i in range(13)]
    rag = [(2 + 288 * i / 60, eave + 3 + 4.4 * float(rnd(i, 9, 3)) - 3 * float(rnd(i // 5, 7, 3))) for i in range(61)]
    roof = e.poly(side + rag + [(292 - x, y) for x, y in side[::-1]], False)
    e.put(roof, THAT, 0.54, soft=5, form=0.10, fall=0.02, tex=(e.thatch(U, Y - top, 24, 9, rag=9) - 0.10 * (X - mid) / 292 + 0.12 * e.at(SOFT, X, Y, 28)).astype(np.float32), edge=0.95, cast=0.75)
    e.moss(roof, 0.05, 3, 11)
    patch = e.poly([(188, 44), (226, 42), (232, 66), (190, 69)]); e.put(patch, THAT, 0.72, soft=2, form=0.2, tex=e.thatch(X, Y, 14, 14), edge=0.6, cast=0.4)     # new straw
    m = e.poly([(28, 20), (38, 9), (146, 6), (254, 9), (264, 20)] + [(262 - 232 * i / 40, 27 + 5 * float(rnd(i, 3, 4))) for i in range(41)], False)
    e.put(m, THAT, 0.62, soft=3.4, form=0.34, fall=0.1, tex=e.thatch(X, Y + 20, 60, 5) * 0.8, edge=0.9, cast=0.6)
    for y in (14, 22):
        e.put(e.limb([(30, y + 2, 1.5), (146, y - 2, 1.6), (262, y + 2, 1.5)]), WOOD, 0.62, soft=0.9, form=0.4, edge=0.85, cast=0.4)
    for i in range(18):
        e.line([(38 + i * 12.6, 9), (40.6 + i * 12.6, 26)], 1.5, '#5d3f26')
    # feathers in the straw, the bell that calls them home
    for x, y, r in ((74, 52, 20), (132, 74, -30), (242, 80, 40)):
        e.spin(x, y, r); e.put(e.ell(x, y, 5, 1.7), LIME, 0.7, soft=0.8, form=0.3, edge=0.6, cast=0.4); e.spin()
    e.put(e.limb([(262, 84, 1.8), (274, 84, 1.6)]), WOOD, 0.5, soft=0.8, form=0.4, edge=0.85, cast=0.4); e.line([(272, 85), (272, 96)], 1.2, '#c9ad78')
    e.put(e.poly([(268, 98), (272, 95), (276, 98), (278, 108), (282, 113, 1), (262, 113, 1), (266, 108)]), GOLD, 0.52, soft=2, form=0.5, tex=0.10 * e.at(SOFT, X, Y, 5), edge=0.9, cast=0.4); e.put(e.ell(272, 115, 2.4, 2.4), IRON, 0.5, soft=0.8, form=0.4, edge=0.8, cast=0.2)
    base_grass(e, 24, 112, 178, 1); base_grass(e, 178, 272, 178, 2)
    return e


def haystack(k=0):
    """Straw heaped round a pole; the cattle have pulled at one side of it."""
    e = Easel(170, 172)
    X, Y = e.X, e.Y
    e.lies([(24, 156), (90, 148), (160, 152), (169, 160), (130, 169), (44, 168)])
    e.put(e.limb([(86, 2, 2.6), (86, 40, 3)]), TIMB, 0.6, soft=1.2, form=0.4, tex='up', grain=0.14, edge=0.85, cast=0.3)
    top, foot = 22, 160
    v = np.clip((Y - top) / (foot - top), 0.0, 1)
    half = 10 + 57 * np.sqrt(v) - 26 * np.clip(v - 0.8, 0, 1) - (9 if k else 0) * np.exp(-((v - 0.78) / 0.12) ** 2) * (X > 85)
    half = half + 1.8 * e.at(SOFT, Y * 2, 0 * X, 5)
    u = np.clip((X - 85) / half, -1.2, 1.2)
    m = e.mask((np.abs(u) < 1) & (Y > top) & (Y < foot + 3 * e.at(FINE, X, 0 * Y, 4)))
    A = 85 + np.arcsin(np.clip(u, -1, 1)) * 58
    tex = e.thatch(A + 0.25 * Y * (A - 85) / 58, Y - top - 6 * np.sqrt(np.clip(1 - u * u, 0, 1)), 30, 5 + k, strand=1.2, rag=12, vary=0.24, deep=0.24) + e.round_(u, 0.34)
    e.put(m, THAT, 0.56, soft=4, form=0.10, fall=0.12, tex=tex.astype(np.float32), edge=0.95, cast=0.4)
    e.wash(e.ell(118, 138, 30, 26), '#4a2c20', 0.35, 9, m)
    for i in range(150):       # loose straws, every way
        a = float(rnd(i, 1, k)); y = top + 10 + float(rnd(i, 2, k)) ** 0.8 * (foot - top - 6); w = 10 + 55 * ((y - top) / (foot - top)) ** 0.5; x = 85 + (a - 0.5) * 2 * w * 0.98
        r = radians(60 + 60 * float(rnd(i, 3, k)) + (a - 0.5) * 70); L = 4 + 7 * float(rnd(i, 4, k)); lit = 1 - a
        e.line([(x, y), (x + cos(r) * L, y + sin(r) * L)], 1.0, ('#f0d690', '#d8b468', '#7a532e', '#e2c27c')[int(float(rnd(i, 5, k)) * 4)] if lit > 0.3 else ('#a87c40', '#5c3c24', '#c49a54')[i % 3], 1)
    cap = e.poly([(70, 34), (76, 22), (86, 17), (96, 22), (103, 34), (96, 40), (86, 37), (76, 41)]); e.put(cap, THAT, 0.64, soft=3, form=0.36, tex=e.thatch(X, Y, 30, 9 + k) * 0.8, edge=0.8, cast=0.5); e.put(e.limb([(74, 31, 1.5), (86, 34, 1.6), (99, 31, 1.5)]), TIMB, 0.6, soft=0.9, form=0.4, edge=0.8, cast=0.4)
    for i in range(46):
        x = 14 + 148 * float(rnd(i, 7, k)); y = 158 + 8 * float(rnd(i, 8, k)); a = (float(rnd(i, 9, k)) - 0.5) * 1.2; e.line([(x, y), (x + 8 * cos(a), y + 4 * sin(a))], 1.1, ('#e2c27c', '#b98d48', '#8a6030')[i % 3])
    base_grass(e, 18, 60, 164, k); base_grass(e, 110, 156, 165, 3 + k)
    return e


HIDE = Ramp('15121c 272330 3b3642 544e58 736c74 988f92')


def buffalo_lying(_=0):
    """A buffalo that has decided to lie here: dried mud, a sagging back, horns like a crescent moon, and an egret."""
    e = Easel(190, 130)
    X, Y = e.X, e.Y
    e.lies([(10, 112), (90, 102), (176, 106), (189, 114), (150, 125), (40, 125)])
    hair = e.fur(X + Y * 0.5, Y, 1.2, 10, 3, 0.07) + 0.06 * e.at(FINE, X, Y, 4)
    e.put(e.limb([(22, 74, 3), (13, 86, 2.2), (14, 100, 1.8)]), HIDE, 0.36, soft=1.2, form=0.4, edge=0.9, cast=0.3); e.put(e.ell(14, 104, 3.4, 5), SOOT, 0.3, soft=1.4, form=0.4, edge=0.9)
    body = e.poly([(18, 92), (20, 70), (32, 54), (52, 47), (74, 50), (96, 48), (116, 54), (130, 70), (132, 96), (116, 112), (70, 116), (34, 112)])
    e.put(body, HIDE, 0.50, soft=9, form=0.42, fall=0.16, tex=hair, edge=0.95, cast=0.4, folds=[([(38, 62), (34, 80), (42, 98)], 3, -0.16), ([(52, 58), (50, 76), (58, 92)], 2, -0.08), ([(66, 58), (65, 74), (71, 88)], 2, -0.07), ([(80, 58), (80, 72), (85, 86)], 2, -0.07), ([(108, 58), (104, 78), (112, 100)], 3, -0.16)])
    # haunch and folded legs
    e.put(e.poly([(18, 98), (22, 80), (38, 74), (56, 82), (62, 100), (50, 114), (28, 114)]), HIDE, 0.50, soft=6, form=0.42, fall=0.14, tex=hair, edge=0.8, cast=0.5)
    for x, y in ((40, 112), (96, 110)):
        e.put(e.limb([(x, y - 2, 7), (x + 18, y + 2, 5.4), (x + 32, y - 1, 4.6)]), HIDE, 0.42, soft=3, form=0.42, tex=hair, edge=0.9, cast=0.5); e.put(e.poly([(x + 29, y - 6), (x + 38, y - 5), (x + 40, y + 3), (x + 29, y + 4)]), SOOT, 0.34, soft=1.6, form=0.4, edge=0.9, cast=0.3); e.line([(x + 33, y + 3), (x + 36, y - 1)], 0.9, '#0f0c14')
    # mud up to where it lay down
    mud = e.blot(e.cut(body, e.mask(Y > 88 + 5 * e.at(SOFT, X, Y, 12)), True), 0.62, 8, 5); e.put(mud, Ramp('1d161c 3a2c2c 574540 74604f 927e66 b4a284'), 0.56, soft=1.2, form=0.10, tex=(0.5 * e.cobble(X, Y, 6, 8, gap=0.35, deep=0.22, vary=0.06) + 0.10 * e.at(SOFT, X, Y, 6)).astype(np.float32), edge=0.12, cast=0.12)
    # neck, ears, horns, head
    e.put(e.poly([(108, 58), (124, 52), (146, 60), (150, 88), (134, 104), (114, 98)]), HIDE, 0.46, soft=6, form=0.36, tex=hair, edge=0.8, cast=0.5, folds=[([(120, 62), (118, 78), (126, 94)], 2.4, -0.16)])
    HORN = Ramp('2a2228 55484a 877668 b8a688 dccfa8 f4ecd0')
    for s in (-1, 1):
        pts = [(146 + s * 11, 60, 6.4), (146 + s * 25, 50, 6.2), (146 + s * 35, 37, 4.8), (146 + s * 34, 24, 3.2), (146 + s * 26, 15, 1.0)]
        a = np.hypot(X - 146, Y - 60)
        e.put(e.limb(pts), HORN, 0.56 if s < 0 else 0.44, soft=2.4, form=0.46, tex=(-0.13 * (np.sin(a * 1.5) > 0.55) + 0.12 * step(30, 50, a)).astype(np.float32), edge=0.9, cast=0.4)
        e.put(e.poly([(146 + s * 15, 66), (146 + s * 27, 62), (146 + s * 35, 68), (146 + s * 27, 75), (146 + s * 16, 74)]), HIDE, 0.44, soft=2, form=0.4, tex=hair, edge=0.9, cast=0.4); e.put(e.ell(146 + s * 26, 69, 6, 2.6), PLUM, 0.44, soft=1.4, form=0.2, edge=0.3, cast=0)
    head = e.poly([(146, 50), (158, 53), (167, 64), (165, 80), (160, 94), (156, 104), (146, 108), (136, 104), (132, 94), (127, 80), (125, 64), (134, 53)])
    e.put(head, HIDE, 0.54, soft=7, form=0.40, fall=0.06, tex=hair, edge=0.95, cast=0.55, folds=[([(134, 66), (139, 82), (138, 94)], 2, -0.12), ([(158, 66), (153, 82), (154, 94)], 2, -0.12)])
    for i in range(9):
        r = 146 + (i - 4) * 2.4; e.put(e.limb([(146 + (i - 4), 50, 1.6), (r, 57, 1.5), (r + (i - 4) * 0.4, 64, 0.4)]), SOOT, 0.42 + 0.04 * (i % 3), soft=0.8, form=0.4, edge=0.4, cast=0.3)
    e.put(e.poly([(133, 92), (146, 88), (159, 92), (160, 101), (154, 109), (146, 111), (138, 109), (132, 101)]), Ramp('241c24 45383c 6b5a58 93807a b8a498 d8c8ba'), 0.56, soft=4, form=0.4, tex=0.06 * e.at(FINE, X, Y, 4), edge=0.7, cast=0.3)
    for s in (-1, 1):
        e.put(e.ell(146 + s * 6, 97, 2.4, 3.0, s * 20), SOOT, 0.08, soft=1, edge=0.4, cast=0)
        ex = 146 + s * 12; e.put(e.ell(ex, 74, 4.4, 3.2), HIDE, 0.26, soft=1.2, edge=0.5, cast=0); e.put(e.ell(ex, 74.6, 3, 2), SOOT, 0.12, soft=1, edge=0.3, cast=0); e.line([(ex - 1, 73.8), (ex - 0.6, 73.8)], 1.3, '#e8e0d4'); e.line([(ex - 4.4, 72.6), (ex, 70.6), (ex + 4.4, 72.6)], 1.6, '#272330')
    e.line([(140, 105), (146, 106.4), (152, 105)], 1.0, '#3a2c30'); e.line([(141, 91), (147, 90)], 1.4, '#d8c8ba', 0.6)
    e.put(e.limb([(140, 100, 0.9), (146, 103.6, 1.0), (152, 100, 0.9)]), STRAW, 0.6, soft=0.5, edge=0.6, cast=0.3)
    # the egret on its back
    for x in (68, 73):
        e.line([(x, 40), (x - 0.6, 49)], 1.2, '#3a3440')
    e.put(e.poly([(56, 40), (62, 31), (72, 27), (80, 30), (81, 37), (74, 42), (62, 43)]), SNOWY, 0.66, soft=3, form=0.36, fall=0.2, edge=0.85, cast=0.4, folds=[([(60, 38), (68, 34), (77, 35, 0.6)], 1.2, -0.2), ([(63, 41), (72, 38, 0.5)], 1, -0.18)])
    e.put(e.limb([(77, 33, 3), (81, 24, 1.8), (77, 17, 1.7), (81, 12, 2.2)]), SNOWY, 0.68, soft=1.2, form=0.4, edge=0.85, cast=0.3); e.put(e.ell(82, 11.4, 3.6, 2.8), SNOWY, 0.7, soft=1.2, form=0.4, edge=0.8, cast=0.2)
    e.put(e.poly([(85, 10), (95, 13), (85, 13.4)], False), OCHRE, 0.66, soft=0.6, edge=0.7, cast=0); e.line([(83, 11), (83.6, 11)], 1.3, '#1a1220')
    base_grass(e, 18, 90, 119, 1); base_grass(e, 100, 172, 119, 2)
    return e


SNOWY = Ramp('4d4f66 7c8298 a9b1be ced5d8 e8ebe6 f8f6ee')


def mast(kind):
    """A mast in its iron-bound foot, a yard, the sail rolled up and tied with short lines, shrouds to the deck."""
    e = Easel(260, 330)
    X, Y = e.X, e.Y
    c = 130; bad = kind == 'cuop'
    e.lies([(106, 318), (150, 312), (206, 314), (210, 320), (160, 326), (112, 326)])
    for s in (-1, 1):          # shrouds with rungs
        for k in (0, 1, 2):
            e.line([(c + s * 4, 40), (c + s * (30 + k * 11), 316 - k * 2)], 1.3, '#4a3a30' if bad else '#6d5840')
        for y in range(120, 312, 15):
            u = (y - 40) / 276; e.line([(c + s * (4 + 26 * u), y), (c + s * (4 + 48 * u), y - 2)], 1.1, '#5c4838' if bad else '#86704e')
    e.put(e.poly([(c - 17, 300), (c + 17, 300), (c + 19, 322), (c - 19, 322)], False), WOOD, 0.36, soft=2, form=0.24, tex=e.boards(X, Y, 8, 3), edge=0.95, cast=0.5)
    for y in (303, 315):
        e.put(e.rect(c - 19, y, 38, 4), IRON, 0.52, soft=0.9, form=0.4, edge=0.85, cast=0.4)
    u = np.clip((X - c) / (5.4 + 2.6 * (Y - 10) / 300), -1, 1)
    e.put(e.poly([(c - 5, 8), (c + 5, 8), (c + 8.4, 306), (c - 8.4, 306)], False), GREYW if bad else WOOD, 0.46 if bad else 0.54, soft=2, form=0.06, tex=e.boards(X - c + 20, Y, 40, 5, gap=0, vary=0) + e.round_(u, 0.44), edge=0.95, cast=0.4)
    for y in range(52, 296, 40):       # rope bands
        for i in range(4):
            e.line([(c - 7 - y * 0.006, y + i * 2.1), (c + 7 + y * 0.006, y + i * 2.1 + 0.8)], 1.7, ('#c2a26c', '#957648')[i % 2] if not bad else ('#8a7050', '#5f4a36')[i % 2])
    e.put(e.ell(c, 7, 7, 4.4), GOLD if not bad else IRON, 0.52, soft=1.6, form=0.5, edge=0.9, cast=0.3)
    # crow's nest: a tub
    e.put(e.poly([(c - 19, 36), (c + 19, 36), (c + 15, 56), (c - 15, 56)], False), GREYW if bad else WOOD, 0.46, soft=2, form=0.10, tex=e.boards(X, Y, 5, 6) + e.round_(np.clip((X - c) / 19, -1, 1), 0.36), edge=0.95, cast=0.6)
    for y in (39, 51):
        e.line([(c - 18.4, y), (c, y + 1.6), (c + 18.4, y)], 1.7, '#565b66')
    e.put(e.ell(c, 36, 19, 3.4), SOOT, 0.3, soft=1, form=0.2, edge=0.9, cast=0)
    # the yard and the furled sail
    e.put(e.limb([(12, 72, 3), (c, 69, 5), (248, 72, 3)]), GREYW if bad else WOOD, 0.5, soft=1.6, form=0.42, tex='lie', grain=0.14, edge=0.95, cast=0.5)
    up = [(18, 74)] + [(18 + i * 7.47, 73.4 - (i % 5 == 0) * 0.4) for i in range(1, 30)] + [(242, 74)]
    low = [(18 + 224 * i / 60, 88 + 8.4 * abs(sin(i / 60 * pi * 6)) ** 0.7 + 3 * sin(i / 60 * pi)) for i in range(61)]
    m = e.poly(up + low[::-1], False)
    bulge = np.abs(np.sin((X - 18) / 224 * pi * 6)); 
    cloth = 0.20 * bulge - 0.10 * (X - c) / 130 + 0.08 * np.sin(X * 0.5 + 2 * np.sin(Y * 0.3)) * (1 - bulge) + 0.05 * e.at(SOFT, X, Y, 8)
    e.put(m, SAILB if bad else LINEN, 0.42 if bad else 0.52, soft=4, form=0.46, fall=0.3, tex=cloth.astype(np.float32), edge=0.95, cast=0.5, folds=[([(20 + 224 * i / 24, 82 + 4 * abs(sin(i / 24 * pi * 6))) for i in range(25)], 1.6, -0.24)])
    for i in range(7):
        x = 18 + 224 * i / 6
        e.put(e.limb([(x, 68, 1.6), (x + 0.6, 80, 1.8), (x, 92, 1.4)]), STRAW, 0.5, soft=0.8, form=0.4, edge=0.85, cast=0.4); e.line([(x, 90), (x - 2.4, 101)], 1.2, '#a98852'); e.line([(x + 0.6, 90), (x + 2.6, 99)], 1.2, '#7d6238')
    if bad:
        for x, y in ((62, 86), (168, 90)):
            e.put(e.poly([(x - 7, y - 5), (x + 6, y - 4), (x + 7, y + 5), (x - 6, y + 5)], False), WINE, 0.46, soft=1, form=0.2, edge=0.7, cast=0.3)
            for q in range(4):
                e.line([(x - 7 + q * 4, y - 6), (x - 6 + q * 4, y - 3)], 0.9, '#cdbd9c')
    return e


OIL = Ramp('3a1e12 6e3f1a a86c24 d8a034 f2cc5c fdf0b0')
SAILB = Ramp('14101c 2a2230 45394a 625362 83727a a69494')


def cabin(w, h, kind):
    """A cabin on deck: caulked roof boards, a painted band, a wall with brass ports and one door."""
    W, H, up = w * 64, h * 64, 52
    e = Easel(W + 20, H + up + 16)
    X, Y = e.X, e.Y
    bad = kind == 'cuop'; wy = H - 16; foot = H + up + 2
    e.lies([(10, foot - 2), (W, foot - 6), (W + 19, foot - 5), (W + 19, foot + 6), (W * 0.6, foot + 11), (16, foot + 9)])
    wall = e.rect(6, wy, W, foot - wy)
    lap = np.floor((Y - wy) / 8.5); fy = (Y - wy) - lap * 8.5
    boards = -0.34 * step(1.2, 0.2, fy) + 0.12 * step(6, 8, fy) + (rnd(lap, 1, w) - 0.5) * 0.12 - 0.34 * (np.abs(((X + rnd(lap, 2, 5) * 80) % 66) - 33) < 0.4) + 0.08 * GRAIN(e, X, Y)
    e.put(wall, GREYW if not bad else TIMB, 0.42, soft=2, form=0.05, fall=0.1, tex=boards.astype(np.float32), edge=0.95, cast=0.4)
    worn = e.mask((e.at(SOFT, X, Y * 1.5, 12) + 0.5 * e.at(FINE, X, Y, 8) + 0.7 * step(foot - 12, foot, Y)) < (0.5 if not bad else -0.05))
    e.put(e.cut(wall, worn, True), LIME if not bad else WINE, 0.62 if not bad else 0.34, soft=1, form=0.04, tex=boards.astype(np.float32) * 0.6, edge=0.2, cast=0.1)
    e.wash(e.rect(6, wy, W, 18), '#1a1020', 0.55, 4, wall); e.wash(e.rect(6, foot - 8, W, 8), '#3c4238', 0.4, 3, wall)
    for x in (6, W - 2):
        e.put(e.rect(x, wy, 8, foot - wy), WOOD, 0.46, soft=1.2, form=0.3, tex=e.boards(X - x + 0.4, Y, 9, 4, gap=0), edge=0.9, cast=0.4)
    n = w - 1 if w > 3 else 2
    xs = [38, W - 26] if w <= 3 else [38, 82, W - 70, W - 26]
    for x in xs:
        if abs(x - W / 2 - 3) < 34:
            continue
        cy = wy + 34
        e.put(e.ell(x, cy, 13, 12.4), GOLD if not bad else IRON, 0.5, soft=1.6, form=0.45, tex=(0.1 * np.sin(np.arctan2(Y - cy, X - x) * 8)).astype(np.float32), edge=0.95, cast=0.5); g = e.ell(x, cy, 8.8, 8.4); e.put(g, GLOW, 0.6, soft=2, form=-0.1, fall=0.2, edge=1, cast=0); e.wash(e.rect(x - 9, cy - 9, 18, 5), '#4a1c18', 0.5, 1.2, g); e.line([(x, cy - 9), (x, cy + 9)], 1.3, '#4a2c22', 1, g); e.line([(x - 5.6, cy - 1), (x - 3, cy - 5)], 1.3, '#fff8dc', 0.9, g)
        for a in range(4):
            q = radians(45 + a * 90); e.line([(x + 11 * cos(q), cy + 10.6 * sin(q)), (x + 11 * cos(q) + 0.4, cy + 10.6 * sin(q))], 1.6, '#5a3a1c' if not bad else '#15161c')
        e.streak(x + 2, cy + 13, 12, 3, RUST if bad else '#6a5a3a', 0.45, wall, x)
    dx = W / 2 + 6
    doorway(e, dx - 14, wy + 10, 28, foot - wy - 11, WINE if bad else TEAL, False, 3)
    windowed(e, dx - 6, wy + 17, 12, 9, True, 1, GOLD if not bad else IRON) if False else None
    g = e.ell(dx, wy + 24, 5, 5); e.put(e.ell(dx, wy + 24, 7, 7), GOLD if not bad else IRON, 0.5, soft=1.2, form=0.4, edge=0.85, cast=0.3); e.put(g, GLOW, 0.6, soft=2, form=-0.1, edge=1, cast=0)
    # the roof, seen from above
    roof = e.rect(4, 2, W + 4, wy - 4)
    e.put(roof, WOOD if not bad else GREYW, 0.50 if not bad else 0.36, soft=2, form=0.05, fall=0.06, tex=(e.boards(Y, X, 11, 8 + w, vary=0.13, long=84, nails=1) + 0.07 * e.at(SOFT, X, Y, 24)).astype(np.float32), edge=0.95, cast=0.4)
    e.wash(e.rect(4, wy - 18, W + 4, 14), '#241820', 0.28, 5, roof); e.wash(e.rect(4, 2, 10, wy), '#f4d8a0', 0.12, 5, roof)
    # a skylight, a coil of rope and a crate up there
    sx, sy = 6 + W * 0.52, 2 + (wy - 4) * 0.42
    e.put(e.rect(sx - 25, sy - 17, 50, 34), WOOD if not bad else TIMB, 0.52, soft=2, form=0.3, tex=e.boards(Y, X, 50, 3, gap=0), edge=0.95, cast=0.6)
    for i in (0, 1):
        g = e.rect(sx - 20 + i * 21, sy - 12, 19, 24); e.put(g, GLOW, 0.46, soft=2, form=0, tex=(0.10 * e.at(SOFT, X, Y, 8) - 0.012 * (X - sx + 20 - i * 21)).astype(np.float32), edge=1, cast=0); e.line([(sx - 18 + i * 21, sy + 8), (sx - 10 + i * 21, sy - 9)], 2, '#fff4d0', 0.5, g)
        e.line([(sx - 20 + i * 21, sy), (sx - 1 + i * 21, sy)], 1.4, '#4a2c22')
    rx, ry = 6 + W * 0.17, 2 + (wy - 4) * 0.72
    for r in (13, 9.4, 5.8):
        ring = [(rx + r * cos(t), ry + r * 0.66 * sin(t), 2.1) for t in (i / 20 * 2 * pi for i in range(21))]; a = np.arctan2(Y - ry, X - rx); e.put(e.limb(ring), STRAW, 0.5, soft=1, form=0.4, tex=(0.14 * (np.sin(a * r * 1.5) > 0)).astype(np.float32), edge=0.85, cast=0.4)
    # its edge: a painted board all round
    e.put(e.rect(2, wy - 8, W + 8, 9), NAVY if not bad else WINE, 0.52, soft=1.4, form=0.34, fall=0.2, tex=0.10 * e.at(SOFT, X, Y, 6), edge=0.95, cast=0.6); e.line([(3, wy - 6.6), (W + 9, wy - 6.6)], 0.9, '#d8a648' if not bad else '#8f6a48', 0.8)
    e.put(e.rect(2, 0.6, W + 8, 5), NAVY if not bad else WINE, 0.62, soft=1, form=0.3, edge=0.9, cast=0.3)
    for x in (2, W + 5):
        e.put(e.rect(x, 2, 5, wy - 4), NAVY if not bad else WINE, 0.6 if x < 5 else 0.42, soft=1, form=0.3, edge=0.9, cast=0.3)
    return e


def cannon(_=0):
    """A ship's gun seen from behind and above, muzzle away from us: cast iron rings, a carriage on four trucks, rope."""
    e = Easel(64, 84)
    X, Y = e.X, e.Y
    e.lies([(8, 72), (40, 66), (62, 68), (63, 76), (40, 82), (14, 81)])
    for x in (4, 48):
        for y, k in ((40, 0.8), (58, 1)):
            e.put(e.poly([(x, y), (x + 12, y), (x + 12, y + 17 * k), (x, y + 17 * k)]), WOOD, 0.46, soft=2, form=0.4, tex='up', grain=0.14, edge=0.95, cast=0.4); e.line([(x + 1, y + 5 * k), (x + 11, y + 5 * k)], 1.7, '#4c505a'); e.line([(x + 1, y + 12 * k), (x + 11, y + 12 * k)], 1.7, '#4c505a')
    e.put(e.poly([(14, 34), (50, 34), (53, 72), (11, 72)], False), WOOD, 0.50, soft=2, form=0.24, tex=e.boards(X, Y, 9, 6, vary=0.12), edge=0.95, cast=0.5)
    for y in (40, 64):
        e.put(e.rect(11, y, 42, 5), IRON, 0.48, soft=1.2, form=0.4, edge=0.85, cast=0.4)
        for x in (15, 48):
            e.line([(x, y + 2.2), (x + 0.4, y + 2.2)], 1.8, '#9a9c98')
    prof = [(4, 8.0), (7, 9.4), (10, 8.0), (26, 9.2), (28, 11), (31, 9.8), (46, 11.6), (48, 13), (52, 12.2), (59, 12.6), (62, 9)]
    hw = np.interp(Y, [p[0] for p in prof], [p[1] for p in prof]).astype(np.float32); u = np.clip((X - 32) / hw, -1, 1)
    e.put(e.mask((np.abs(X - 32) < hw) & (Y > 4) & (Y < 62)), IRON, 0.40, soft=1.4, form=0.16, tex=e.round_(u, 0.62) + 0.06 * e.at(FINE, X, Y, 4) + 0.05 * e.at(SOFT, X, Y, 6), edge=1, cast=0.7)
    for y in (8, 29, 49):
        w = float(np.interp(y, [p[0] for p in prof], [p[1] for p in prof])) + 0.6; e.put(e.limb([(32 - w, y - 0.8, 1.6), (32, y + 1.4, 1.7), (32 + w, y - 0.8, 1.6)]), IRON, 0.56, soft=0.9, form=0.5, edge=0.8, cast=0.4)
    e.wash(e.blot(e.rect(20, 4, 24, 58), 0.2, 6, 3), '#7a4a2e', 0.35, 0.5)
    e.put(e.ell(32, 4.6, 8, 2.8), IRON, 0.6, soft=0.8, form=0.3, edge=0.9, cast=0); e.put(e.ell(32, 4.8, 4.8, 1.6), SOOT, 0.04, soft=0.5, edge=0.5, cast=0)
    e.line([(32, 54), (32.6, 57)], 2.2, '#0f0f16'); e.put(e.ell(32, 64, 4.6, 4.2), IRON, 0.54, soft=1.4, form=0.5, edge=0.95, cast=0.5)
    for s in (-1, 1):
        e.put(e.limb([(32 + s * 5, 66, 1.4), (32 + s * 14, 72, 1.5), (32 + s * 22, 76, 1.4), (32 + s * 27, 71, 1.3)]), STRAW, 0.5, soft=0.8, form=0.4, tex=(0.14 * (np.sin((X + Y) * 2) > 0)).astype(np.float32), edge=0.85, cast=0.4)
    return e


GOO = [Ramp('12302a 1f5a40 36894a 63b852 9edc6c dcf5a6'), Ramp('3a1c12 77401a b96f22 e6a037 f6cb66 fdf0b4'), Ramp('330f22 6c1c3a ab3450 d9607a f09aa8 fcdcdc'), Ramp('10203c 1b4470 2f77a8 56aad2 92d4e8 daf4f6')]


def jar(look, open_):
    """A big glass jar with a live slime in it, a cork tied down; or the same jar with nobody home."""
    e = Easel(56, 74)
    X, Y = e.X, e.Y
    e.lies([(10, 64), (34, 60), (52, 62), (55, 67), (40, 72), (14, 71)])
    G = GOO[look % 4]
    prof = [(18, 14), (22, 16), (28, 20.4), (38, 22.6), (52, 22), (62, 18.6), (66, 14)]
    hw = np.interp(Y, [p[0] for p in prof], [p[1] for p in prof]).astype(np.float32); u = np.clip((X - 28) / hw, -1, 1)
    glass = e.mask((np.abs(X - 28) < hw) & (Y > 18) & (Y < 66 + 2 * np.sqrt(np.clip(1 - u * u, 0, 1))))
    ice = Ramp('26384a 46647a 7698a8 a6c4cc cfe2e2 f4fbf6')
    if open_:
        e.put(glass, ice, 0.46, soft=2, form=0.1, tex=e.round_(u, 0.3) + 0.12 * np.abs(u) ** 3, edge=1, cast=0.4)
        e.put(e.cut(glass, e.mask(np.abs(u) < 0.72), True), ice, 0.34, soft=4, form=-0.2, fall=-0.14, edge=0, cast=0)
        e.put(e.cut(e.ell(28, 62, 17, 5), glass, True), G, 0.54, soft=1.4, form=0.3, edge=0.6, cast=0.2)
        e.crack([(38, 26), (34, 34), (40, 42), (35, 52)], glass, 0.9, 0.7, '#e8f6f6')
    else:
        level = 27 + 1.6 * np.sin(X * 0.35)
        e.put(glass, ice, 0.5, soft=2, form=0.1, tex=e.round_(u, 0.3), edge=1, cast=0.4)
        m = e.cut(glass, e.mask((Y > level) & (np.abs(u) < 0.95)), True)
        d = np.hypot((X - 26) / 18, (Y - 50) / 17)
        e.put(m, G, 0.48, soft=5, form=0.24, fall=-0.22, tex=(e.round_(u, 0.24) + 0.14 * step(1.0, 0.2, d)).astype(np.float32), edge=0.5, cast=0)
        e.line([(28 - 17, 28), (22, 27), (34, 29), (28 + 18, 27)], 1.5, G.c[4], 0.9, glass)
        for x, y, r in ((18, 58, 1.8), (37, 34, 1.5), (40, 56, 2.2), (32, 61, 1.3), (16, 36, 1.3)):
            e.put(e.ell(x, y, r, r), G, 0.8, soft=0.6, form=-0.3, edge=0.25, cast=0)
        for x in (21, 33):
            e.put(e.ell(x + 0.6, 43, 2.6, 3.8), SOOT, 0.12, soft=1, edge=0.2, cast=0); e.line([(x, 41.4), (x + 0.4, 41.4)], 1.7, '#ffffff')
        e.line([(25, 50), (27.6, 51.6), (30.4, 50)], 1.4, '#241a28')
    # glass: a long light on the left, a thin one back on the right
    e.line([(11.6, 30), (9.4, 40), (10.4, 52)], 2.4, '#ffffff', 0.66, glass); e.line([(13.6, 57), (15, 61)], 1.8, '#ffffff', 0.5, glass); e.line([(47, 34), (47.6, 48), (45.4, 58)], 1.0, '#ffffff', 0.4, glass)
    e.put(e.poly([(13, 12), (43, 12), (43, 19), (13, 19)]), ice, 0.66, soft=1.4, form=0.4, edge=0.9, cast=0.35)
    if not open_:
        e.put(e.poly([(15, 4), (28, 2.4), (41, 4), (43, 13), (28, 15), (13, 13)]), WOOD, 0.56, soft=2, form=0.3, tex=e.cobble(X, Y, 3, 3, gap=0.3, deep=0.16, vary=0.12), edge=0.95, cast=0.4)
        e.put(e.limb([(13, 15.6, 1.4), (28, 17.4, 1.5), (43, 15.6, 1.4)]), WINE, 0.62, soft=0.8, form=0.4, edge=0.85, cast=0.3); e.put(e.poly([(38, 17), (46, 16), (49, 24), (41, 26)], False), PAPER, 0.62, soft=0.8, form=0.2, edge=0.8, cast=0.4); e.line([(42, 20), (45.6, 19.4)], 1, '#5a4638')
    else:
        for x, y in ((10, 68), (46, 67), (20, 70)):
            e.put(e.poly([(x - 4, y), (x, y - 4), (x + 4, y - 1), (x + 1, y + 2)], False), ice, 0.7, soft=0.7, form=0.4, edge=0.85, cast=0.3)
    return e


def kegs_(n):
    """Powder kegs, one to three."""
    e = Easel(90, 48)
    X, Y = e.X, e.Y
    e.lies([(6, 40), (40, 37), (84, 38), (88, 43), (50, 47), (10, 46)])
    spots = [(18, 30), (44, 30), (70, 30)][:n] if n < 3 else [(18, 32), (68, 32), (43, 24)]
    for i, (x, y) in enumerate(spots):
        u = np.clip((X - x) / 12.5, -1, 1)
        m = e.poly([(x - 9.6, y - 11), (x + 9.6, y - 11), (x + 12, y), (x + 9.6, y + 11), (x - 9.6, y + 11), (x - 12, y)]); e.put(m, WOOD, 0.46, soft=2, form=0.10, tex=e.boards(X + i * 20, Y, 4.4, i) + e.round_(u, 0.42), edge=1, cast=0.5)
        for yy in (-7, 6):
            e.put(e.limb([(x - 11, y + yy - 0.6, 1.4), (x, y + yy + 1, 1.5), (x + 11, y + yy - 0.6, 1.4)]), IRON, 0.5, soft=0.8, form=0.4, edge=0.8, cast=0.3)
        e.put(e.ell(x, y - 11, 9.6, 2.8), WOOD, 0.66, soft=1, form=0.2, tex=e.boards(X, Y, 4, 5), edge=0.85, cast=0); e.put(e.ell(x + 1, y - 11.2, 2, 1.1), SOOT, 0.2, soft=0.5, edge=0.5, cast=0)
        e.rows_ = None; e.line([(x - 3.4, y - 1.6), (x + 3.4, y + 2)], 1.3, '#d8c39a', 0.8); e.line([(x + 3.4, y - 1.6), (x - 3.4, y + 2)], 1.3, '#d8c39a', 0.8)
    return e


def buffalo(f):
    """The buffalo that pulls the cart, walking to the right: four steps."""
    e = Easel(110, 84)
    X, Y = e.X, e.Y
    s = (0, 5, 0, -5)[f]; y = 1 if f % 2 else 0
    e.lies([(12, 76), (56, 72), (100, 74), (106, 78), (70, 82), (20, 82)])
    hair = e.fur(X + Y * 0.5, Y, 1.2, 9, 3, 0.07) + 0.05 * e.at(FINE, X, Y, 4)
    def leg(x, d, l, back):
        up = 2.4 if d * (1 if back else 1) > 2 else 0
        e.put(e.limb([(x, 48, 6.6), (x + d * 0.4 - (2 if back else 0), 60, 4.6), (x + d, 74 - up, 3.6)]), HIDE, l, soft=2.4, form=0.4, tex=hair, edge=0.95, cast=0.3); e.put(e.poly([(x + d - 4, 73 - up), (x + d + 4.4, 73 - up), (x + d + 5.4, 78.6 - up), (x + d - 4.6, 78.6 - up)]), SOOT, 0.3, soft=1.2, form=0.4, edge=0.9, cast=0.2)
    leg(26, -s, 0.24, 1); leg(70, s, 0.24, 0)
    e.put(e.limb([(9, 32 + y, 2.2), (5, 44 + y, 1.7), (7 + s * 0.4, 56 + y, 1.4)]), HIDE, 0.4, soft=1, form=0.4, edge=0.95); e.put(e.ell(7 + s * 0.4, 58 + y, 2.6, 4), SOOT, 0.3, soft=1, form=0.3, edge=0.9)
    e.put(e.poly([(6, 44 + y), (8, 30 + y), (18, 22 + y), (36, 23 + y), (54, 22 + y), (70, 17 + y), (84, 24 + y), (88, 40 + y), (80, 54 + y), (54, 61 + y), (28, 59 + y), (12, 56 + y)]), HIDE, 0.50, soft=7, form=0.44, fall=0.2, tex=hair, edge=0.95, cast=0.4, folds=[([(24, 32 + y), (20, 44 + y), (25, 55 + y)], 2.4, -0.16), ([(40, 30 + y), (39, 42 + y), (43, 53 + y)], 1.6, -0.07), ([(50, 30 + y), (49, 42 + y), (54, 53 + y)], 1.6, -0.07), ([(66, 26 + y), (63, 40 + y), (67, 54 + y)], 2.4, -0.15)])
    leg(18, s, 0.46, 1); leg(76, -s, 0.46, 0)
    e.wash(e.rect(0, 62, 110, 18), '#6d5642', 0.36, 2.5)
    # harness: a wooden yoke, a red cloth, a bell
    e.put(e.poly([(56, 22 + y), (70, 16 + y), (74, 34 + y), (66, 46 + y), (56, 40 + y)]), WINE, 0.5, soft=2, form=0.3, tex=0.08 * e.at(SOFT, X, Y, 6), edge=0.8, cast=0.4); e.line([(57, 40 + y), (66, 45 + y), (74, 34 + y)], 1.3, '#d8a648')
    e.put(e.limb([(62, 14 + y, 3), (68, 13 + y, 3.6), (72, 24 + y, 3.2), (72, 44 + y, 2.4)]), WOOD, 0.56, soft=1.4, form=0.4, tex='up', grain=0.14, edge=0.95, cast=0.5)
    # head low, nose to the right
    HORN = Ramp('2a2228 55484a 877668 b8a688 dccfa8 f4ecd0')
    e.put(e.limb([(94, 26 + y, 2.8), (102, 18 + y, 2.6), (103, 8 + y, 1.6), (98, 3 + y, 0.6)]), HORN, 0.40, soft=1.2, form=0.4, edge=0.95, cast=0.3)
    e.put(e.poly([(78, 26 + y), (88, 21 + y), (98, 25 + y), (105, 36 + y), (109, 46 + y), (106, 54 + y), (97, 54 + y), (88, 48 + y), (80, 42 + y)]), HIDE, 0.52, soft=5, form=0.42, fall=0.1, tex=hair, edge=0.95, cast=0.5)
    e.put(e.poly([(98, 44 + y), (106, 42 + y), (109.4, 48 + y), (106, 55 + y), (98, 55 + y), (95, 50 + y)]), Ramp('241c24 45383c 6b5a58 93807a b8a498 d8c8ba'), 0.56, soft=2.4, form=0.4, edge=0.5, cast=0.2); e.line([(105, 47 + y), (105.6, 48.6 + y)], 1.7, '#1c1418'); e.line([(100, 52.4 + y), (106, 52 + y)], 0.9, '#3a2c30')
    e.put(e.limb([(88, 26 + y, 3.4), (80, 18 + y, 3.2), (77, 8 + y, 2.2), (81, 1.6 + y, 0.7)]), HORN, 0.58, soft=1.6, form=0.45, tex=(-0.13 * (np.sin(Y * 1.6) > 0.5)).astype(np.float32), edge=0.95, cast=0.4)
    e.put(e.poly([(82, 28 + y), (74, 27 + y), (69, 32 + y), (75, 36 + y), (83, 34 + y)]), HIDE, 0.5, soft=1.5, form=0.4, edge=0.95, cast=0.4); e.put(e.ell(94.6, 33.6 + y, 2.4, 1.9), SOOT, 0.1, soft=0.8, edge=0.5, cast=0); e.line([(94, 33 + y), (94.4, 33 + y)], 1.2, '#efe6da'); e.line([(91.6, 31 + y), (97, 31.4 + y)], 1.4, '#272330')
    e.line([(103, 50 + y), (92, 46 + y), (74, 40 + y)], 1.4, '#b98d52'); e.put(e.ell(84, 50 + y, 3, 3.4), GOLD, 0.54, soft=1.1, form=0.5, edge=0.9, cast=0.3); e.line([(84, 46 + y), (82, 43 + y)], 1.2, '#8a3a3c')
    return e


def cart(open_):
    """The cart without its wheels and beast: a bed of boards and, on it, the box with air holes that breathes."""
    e = Easel(176, 128)          # (88, 92) is the point q.x, q.y
    X, Y = e.X, e.Y
    ox, oy = 88, 92
    e.put(e.limb([(ox + 14, oy + 6, 2.6), (ox + 60, oy + 3, 2.4), (ox + 86, oy - 1, 2.2)]), WOOD, 0.5, soft=1.2, form=0.4, tex='lie', grain=0.14, edge=0.95, cast=0.4)
    bed = e.rect(ox - 82, oy - 8, 114, 27); e.put(bed, WOOD, 0.44, soft=2, form=0.14, fall=0.14, tex=e.boards(Y - oy + 8, X, 9, 13, vary=0.13), edge=0.95, cast=0.4)
    for x in (-80, -44, -6, 24):
        e.put(e.rect(ox + x, oy - 10, 6, 31), TIMB, 0.46, soft=1.2, form=0.34, tex=e.boards(X, Y, 20, x + 90, gap=0), edge=0.9, cast=0.5); e.line([(ox + x + 3, oy - 5), (ox + x + 3.4, oy - 5)], 1.8, '#9a9c98'); e.line([(ox + x + 3, oy + 13), (ox + x + 3.4, oy + 13)], 1.8, '#9a9c98')
    e.put(e.limb([(ox - 84, oy - 9, 2.2), (ox + 33, oy - 9, 2.2)]), WOOD, 0.62, soft=1, form=0.4, edge=0.9, cast=0.5)
    for i in range(26):       # straw under the box
        x = ox - 74 + 82 * float(rnd(i, 1)); e.line([(x, oy - 10), (x + 7 * (float(rnd(i, 2)) - 0.5), oy - 14 + 9 * float(rnd(i, 3)))], 1.1, ('#d8b96a', '#a87c40', '#ecd38c')[i % 3])
    # the box
    x0, y0, w, h = ox - 72, oy - 66, 80, 58
    box = e.rect(x0, y0, w, h)
    e.put(box, WOOD, 0.54, soft=2, form=0.10, fall=0.14, tex=e.boards(X - x0, Y, 13.4, 31, vary=0.13, nails=0), edge=1, cast=0.5)
    for x in (x0 - 1, x0 + w - 6):
        e.put(e.rect(x, y0 - 1, 7, h + 2), TIMB, 0.50, soft=1.2, form=0.34, edge=0.9, cast=0.4)
    e.spin(x0 + 40, y0 + 32, -28); e.spin()
    e.put(e.rect(x0 - 1, y0 + 24, w + 2, 6), IRON, 0.44, soft=1.2, form=0.36, tex=0.08 * e.at(SOFT, X, Y, 5), edge=0.9, cast=0.4)
    for x in range(x0 + 5, x0 + w, 14):
        e.line([(x, y0 + 27), (x + 0.4, y0 + 27)], 1.7, '#9a9c98')
    e.put(e.poly([(x0 + 33, y0 + 21), (x0 + 47, y0 + 21), (x0 + 47, y0 + 35), (x0 + 40, y0 + 38), (x0 + 33, y0 + 35)], False), GOLD, 0.46, soft=1.4, form=0.4, edge=0.95, cast=0.5); e.line([(x0 + 40, y0 + 27), (x0 + 40, y0 + 32)], 2, '#2a1a14')
    for x in (12, 52):          # air holes: the page puts eyes in them
        e.put(e.ell(x0 + x + 5.6, y0 + 38.4, 7, 4.6), SOOT, 0.10, soft=1.4, form=0.1, edge=1, cast=0)
    e.wash(e.rect(x0, y0 + h - 8, w, 8), '#3c3228', 0.4, 2.5, box); e.streak(x0 + 40, y0 + 38, 13, 3, RUST, 0.4, box)
    if open_:
        e.put(e.rect(x0 + 5, y0 - 1, w - 10, 13), SOOT, 0.12, soft=3, form=0.1, edge=1, cast=0)
        e.put(e.poly([(x0 - 5, y0 - 26), (x0 + w - 3, y0 - 28), (x0 + w + 4, y0 - 2), (x0 - 1, y0 - 1)], False), WOOD, 0.46, soft=2, form=0.24, tex=e.boards(Y, X, 9, 33), edge=1, cast=0.4)
    else:
        e.put(e.poly([(x0 - 5, y0 - 9), (x0 + w + 5, y0 - 9), (x0 + w + 5, y0 + 2), (x0 - 5, y0 + 2)], False), WOOD, 0.62, soft=1.6, form=0.26, tex=e.boards(Y - y0 + 9, X, 6, 33, vary=0.1), edge=1, cast=0.55)
        for x in (10, 60):
            e.put(e.limb([(x0 + x, y0 - 10, 1.7), (x0 + x + 1, y0 + 6, 1.7), (x0 + x, y0 + 22, 1.5)]), STRAW, 0.5, soft=0.8, form=0.4, tex=(0.14 * (np.sin(Y * 2.6) > 0)).astype(np.float32), edge=0.85, cast=0.4)
    return e


def wheel(broken):
    """A solid old wheel: eight spokes, a rim in four pieces, an iron hub. Turned by the page."""
    e = Easel(48, 48)
    X, Y = e.X, e.Y
    r, a = np.hypot(X - 24, Y - 24), np.arctan2(Y - 24, X - 24)
    gone = (a > 0.4) & (a < 2.2) if broken else np.zeros_like(a, bool)
    for i in range(8):
        q = i * pi / 4 + 0.2
        if broken and 0.4 < (q if q < pi else q - 2 * pi) < 2.2:
            e.put(e.limb([(24 + 4 * cos(q), 24 + 4 * sin(q), 2), (24 + 11 * cos(q), 24 + 11 * sin(q), 1.3)]), WOOD, 0.5, soft=1, form=0.4, edge=0.9, cast=0.2); continue
        e.put(e.limb([(24 + 4 * cos(q), 24 + 4 * sin(q), 1.8), (24 + 18 * cos(q), 24 + 18 * sin(q), 1.6)]), WOOD, 0.52, soft=1, form=0.4, tex=0.10 * e.at(FINE, X, Y, 4), edge=0.9, cast=0.2)
    rim = e.mask((r > 16.4) & (r < 22) & ~gone); seam = np.abs(((a * 57.3 + 380) % 60) - 30) < 1.5
    e.put(rim, WOOD, 0.50, soft=1.2, form=0.34, tex=(0.10 * np.sin(r * 5) - 0.36 * seam + 0.08 * e.at(SOFT, X, Y, 5)).astype(np.float32), edge=1, cast=0.4)
    e.line([(24 + 21.4 * cos(q), 24 + 21.4 * sin(q)) for q in (i / 40 * 2 * pi for i in range(41)) if not broken or not (0.4 < (q if q < pi else q - 2 * pi) < 2.2)][:41], 1.2, '#4c505a') if not broken else None
    e.put(e.ell(24, 24, 5.4, 5.4), IRON, 0.5, soft=1.6, form=0.5, edge=0.95, cast=0.4); e.put(e.ell(24, 24, 2.4, 2.4), GOLD, 0.5, soft=0.9, form=0.5, edge=0.8, cast=0)
    return e


def log_(e, cx, cy, L, deg, r=17, seed=1, stubs=()):
    """A trunk lying at an angle; bark, moss and light follow the angle, the pixels do not turn."""
    X, Y = e.X, e.Y; c, s = cos(radians(deg)), sin(radians(deg))
    U, V = (X - cx) * c + (Y - cy) * s, (-(X - cx) * s + (Y - cy) * c) / r
    at = lambda u, v: (cx + u * c - v * s, cy + u * s + v * c)
    h = L / 2
    m = e.poly([at(-h, -r * .9), at(-h - 5, -r * .3), at(-h - 2, r * .5), at(-h + 3, r), at(0, r * 1.03), at(h, r), at(h, -r), at(0, -r * .96)])
    q = np.clip(V, -1, 1); lit = q * (s * 0.55 - c * 0.80)              # the side that faces the light
    e.put(m, BARKR, 0.50, soft=2, form=0.05, tex=(e.bark(np.arcsin(q) * r + 90, U + 300, 4, 12 + seed, 0.32, 0.8) + 0.36 * lit - 0.12 * q * q).astype(np.float32), edge=1, cast=0.4)
    e.moss(e.cut(m, e.mask(lit > 0.22), True), 0.26, 3 + seed)
    for u, long, side in stubs:
        e.put(e.limb([(*at(u, side * r * .6), 4.6), (*at(u + 5, side * (r + long * .6)), 3.6), (*at(u + 8, side * (r + long)), 3.2)]), BARKR, 0.56, soft=1.6, form=0.4, tex=e.bark(X, Y, 3, 7), edge=0.9, cast=0.4); e.put(e.ell(*at(u + 8, side * (r + long)), 3.2, 2.6), WOOD, 0.8, soft=0.8, form=0.2, edge=0.8, cast=0)
    end = at(h, 0); d = np.hypot((U - h) * 1.9, V * r)
    e.put(e.ell(*end, 8, r * .97, deg), WOOD, 0.76, soft=1.6, form=0.12, tex=(-0.16 * (np.sin(d * 1.7 + 1.2 * e.at(SOFT, X, Y, 8)) > 0.45) + 0.08 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=0.95, cast=0.2)
    for v, k in ((-8, 4), (9, -3)):
        e.line([end, at(h + k, v)], 0.9, '#5a3a28', 0.7)


def leaves_(e, cx, cy, seed):
    for i in range(12):
        a = i / 12 * 2 * pi + 0.2; e.put(e.limb([(cx, cy + 2, 3), (cx + cos(a) * 40, cy + sin(a) * 34, 2), (cx + cos(a) * 66, cy + sin(a) * 52, 0.9)]), BARKR, 0.5, soft=1.2, form=0.4, edge=0.85, cast=0.3)
    heaps = []
    for k in range(20):
        a, d = float(rnd(k, 1, seed)) * 2 * pi, float(rnd(k, 2, seed)) ** 0.5; heaps.append((cx + cos(a) * d * 52, cy - 2 + sin(a) * d * 40, 24 + 9 * float(rnd(k, 3, seed)), 17 + 6 * float(rnd(k, 4, seed))))
    heaps.sort(key=lambda q: q[1]); e.crown(heaps, LEAFR, seed=6, lum=0.44, fade=0.12, mid=(cx, cy - 2, 44))


def fallen(cut):
    """The tree across the road, and the same tree cut and pulled aside. (110, 210) and (210, 190) are the point beside it."""
    if not cut:
        e = Easel(220, 330)
        e.lies([(100, 120), (150, 118), (166, 310), (132, 322), (90, 300)]); e.lies([(20, 140), (90, 130), (168, 136), (178, 148), (120, 164), (40, 158)])
        log_(e, 110, 210, 206, 77, 17, 1, ((-20, 13, -1), (38, 10, 1))); leaves_(e, 84, 78, 4)
        return e
    e = Easel(330, 330)
    e.lies([(96, 118), (150, 108), (222, 122), (226, 132), (160, 136), (100, 128)]); e.lies([(214, 306), (270, 290), (322, 288), (326, 298), (270, 314), (222, 318)]); e.lies([(26, 140), (90, 130), (170, 136), (180, 148), (120, 164), (40, 158)])
    leaves_(e, 90, 80, 4); log_(e, 160, 98, 108, 14, 17, 2, ((-10, 12, -1),)); log_(e, 268, 288, 98, -11.5, 17, 3, ((14, 11, -1),))
    for i in range(26):
        x, y = (214 + 20 * float(rnd(i, 1)), 118 + 18 * float(rnd(i, 2))) if i % 2 else (314 + 12 * float(rnd(i, 1)), 296 + 12 * float(rnd(i, 2))); e.line([(x, y), (x + 2.6, y + 1)], 1.1, ('#ecd6a4', '#c49a62')[i % 3 == 0])
    return e


def stakes(n):
    """Barricades. 1, 2: one stake (two heights). plank: a board across. nailed: a board with iron."""
    if n == 0:                  # what is left of one
        e = Easel(20, 26); X, Y = e.X, e.Y
        e.put(e.poly([(4.6, 24, 1), (5, 9, 1), (7, 4, 1), (8.6, 9, 1), (10.6, 1, 1), (12.4, 8, 1), (14.8, 5, 1), (15.4, 24, 1)], False), BARKR, 0.52, soft=1.8, form=0.14, tex=e.bark(X, Y, 3.2, 7) + e.round_(np.clip((X - 10) / 5.6, -1, 1), 0.36), edge=1, cast=0.3); e.put(e.poly([(6, 9), (7, 4, 1), (8.6, 9, 1), (10.6, 1, 1), (12.4, 8, 1), (14.8, 5, 1), (14, 11)], False), WOOD, 0.8, soft=0.8, form=0.2, tex=e.boards(X, Y, 2, 3), edge=0.6, cast=0)
        return e
    if n in (1, 2):
        H = 64 if n == 2 else 50
        e = Easel(20, H + 8); X, Y = e.X, e.Y
        e.put(e.poly([(10, 1), (14.4, 13), (15.4, H + 3), (4.6, H + 3), (5.4, 13)], False), BARKR, 0.52, soft=1.8, form=0.14, tex=e.bark(X, Y, 3.2, n) + e.round_(np.clip((X - 10) / 5.6, -1, 1), 0.36), edge=1, cast=0.3)
        e.put(e.poly([(10, 0.6), (14.6, 14), (11, 17), (5.4, 14)], False), WOOD, 0.74, soft=1.2, form=0.4, tex=e.boards(X, Y, 3, 3), edge=0.95, cast=0.2); e.line([(10, 2), (10.6, 15)], 1, '#7c5030', 0.7)
        for y in (H - 18, H - 15.6):
            e.line([(4.4, y), (15.6, y + 0.8)], 1.8, '#b98d52')
        return e
    w = 260
    e = Easel(w, 14); X, Y = e.X, e.Y
    e.put(e.poly([(1, 3), (w - 2, 2), (w - 1, 11), (2, 12)], False), WOOD if n == 'plank' else GREYW, 0.54, soft=1.4, form=0.3, tex=e.boards(Y + 4, X, 40, 7, gap=0), edge=1, cast=0.4)
    for x in range(8, w, 17):
        e.line([(x, 7), (x + 0.4, 7)], 1.9, '#30343f' if n == 'plank' else '#c4c6c2')
    return e


def gong(_=0):
    e = Easel(70, 84)
    X, Y = e.X, e.Y
    e.lies([(8, 76), (36, 72), (64, 74), (69, 78), (44, 82), (12, 82)])
    for x in (10, 53):
        e.put(e.poly([(x, 14), (x + 7, 14), (x + 8, 78), (x - 1, 78)], False), TIMB, 0.5, soft=1.4, form=0.26, tex=e.boards(X - x + 0.4, Y, 9, x, gap=0), edge=1, cast=0.4)
        e.put(e.poly([(x - 5, 74), (x + 12, 74), (x + 13, 80), (x - 6, 80)], False), TIMB, 0.42, soft=1, form=0.3, edge=0.95, cast=0.3)
    e.put(e.limb([(2, 11, 2.4), (35, 13, 4), (68, 11, 2.4)]), TIMB, 0.56, soft=1.6, form=0.4, tex='lie', grain=0.14, edge=1, cast=0.5)
    for s in (-1, 1):
        e.line([(35 + s * 7, 15), (35 + s * 8, 25)], 1.4, '#b98d52')
    r = np.hypot(X - 35, Y - 39)
    e.put(e.ell(35, 39, 16.6, 16.6), GOLD, 0.44, soft=2, form=0.42, tex=(0.10 * np.sin(r * 2.3) + 0.12 * e.at(SOFT, X, Y, 7)).astype(np.float32), edge=1, cast=0.5); e.wash(e.blot(e.ell(35, 39, 16, 16), 0.25, 7, 3), '#3f6a5a', 0.4, 0.6)
    e.put(e.ell(35, 39, 6, 6), GOLD, 0.56, soft=2.2, form=0.6, edge=0.7, cast=0.4)
    e.line([(60, 26), (63, 46)], 1.6, '#83603e'); e.put(e.ell(63.4, 49, 3.6, 4.4), WINE, 0.5, soft=1.4, form=0.45, edge=0.9, cast=0.4)
    return e


def brazier(_=0):
    """A bronze bowl for the fire of the village, three feet, rings, two hundred years of rubbing."""
    e = Easel(96, 50)
    X, Y = e.X, e.Y
    e.lies([(8, 42), (50, 38), (90, 40), (95, 44), (60, 49), (14, 48)])
    B = Ramp('1f1a1c 45301f 74502a a0743a caa052 ecd68e')
    u = np.clip((X - 48) / 37, -1, 1)
    for x in (18, 78):
        e.put(e.poly([(x - 5, 28), (x + 5, 28), (x + 4, 44), (x + 6, 47), (x - 6, 47), (x - 4, 44)]), B, 0.42, soft=1.8, form=0.4, edge=1, cast=0.3)
    e.put(e.poly([(11, 10), (85, 10), (83, 24), (72, 36), (48, 39), (24, 36), (13, 24)]), B, 0.46, soft=4, form=0.22, fall=0.14, tex=e.round_(u, 0.4) + 0.10 * e.at(SOFT, X, Y, 7) + 0.05 * e.at(FINE, X, Y, 4), edge=1, cast=0.5)
    e.put(e.poly([(42, 28), (54, 28), (53, 46), (43, 46)]), B, 0.5, soft=1.8, form=0.4, edge=0.95, cast=0.4)
    band = e.poly([(13.4, 18), (48, 22.6), (82.6, 18), (81, 27), (48, 31.6), (15, 27)]); e.put(band, B, 0.38, soft=1, form=0.3, edge=0.7, cast=0.2)
    for i in range(7):
        x = 20 + i * 9.3; y = 23 + 4 * (1 - ((x - 48) / 34) ** 2); e.put(e.ell(x, y, 2.9, 2.6), B, 0.62, soft=1, form=0.55, edge=0.7, cast=0.4)
    e.wash(e.blot(e.rect(11, 10, 74, 30), 0.24, 8, 6), '#3f6a5a', 0.45, 0.8, band if False else None)
    e.put(e.ell(48, 10, 38, 7.4), B, 0.66, soft=1.4, form=0.3, edge=0.95, cast=0.2); e.put(e.ell(48, 10, 33, 5.4), SOOT, 0.16, soft=2, form=0.1, tex=e.cobble(X, Y, 6, 3, vary=0.2), edge=1, cast=0)
    for i in range(16):
        x = 22 + 52 * float(rnd(i, 1)); y = 7.6 + 5 * float(rnd(i, 2)); e.line([(x, y), (x + 2, y + 0.4)], 1.7, ('#d8541e', '#f49a34', '#7a2a1a')[i % 3])
    for s in (-1, 1):
        e.put(e.limb([(48 + s * 37, 14, 1.8), (48 + s * 44, 17, 1.7), (48 + s * 43, 27, 1.7), (48 + s * 36, 27, 1.6)]), B, 0.54, soft=1, form=0.5, edge=0.95, cast=0.4)
    return e


def pillar(_=0):
    e = Easel(64, 190)
    X, Y = e.X, e.Y
    e.lies([(4, 178), (34, 172), (60, 174), (63, 182), (40, 188), (8, 187)])
    e.put(e.poly([(5, 166), (59, 166), (61, 185), (3, 185)], False), ROCK, 0.56, soft=2, form=0.3, fall=0.2, tex=0.10 * e.at(FINE, X, Y, 5) + 0.10 * e.at(SOFT, X, Y, 9), edge=1, cast=0.4)
    e.put(e.poly([(8, 158), (56, 158), (60, 168), (4, 168)]), ROCK, 0.68, soft=2, form=0.34, tex=0.08 * e.at(FINE, X, Y, 5) - 0.16 * (np.abs(((X - 32) % 9) - 4.5) < 0.6), edge=0.95, cast=0.4)
    u = np.clip((X - 32) / 20, -1, 1)
    shaft = e.rect(12, 16, 40, 144)
    e.put(shaft, WINE, 0.46, soft=1, form=0, tex=(e.round_(u, 0.62) + 0.05 * e.at(SOFT, X, Y * 0.3, 6) + 0.10 * step(0.09, 0.0, np.abs(u + 0.52))).astype(np.float32), edge=1, cast=0.4)
    # a carp climbs it in gold leaf, half rubbed away
    for k in range(3):
        y = 52 + k * 33
        for i in range(5):
            a = i * 0.9 + k; e.put(e.limb([(32 + 12 * cos(a), y + i * 4.6, 1.5), (32 + 12 * cos(a + 0.5), y + 3 + i * 4.6, 1.8), (32 + 11 * cos(a + 0.9), y + 5 + i * 4.6, 0.8)]), GOLD, 0.52 - 0.12 * cos(a), soft=0.8, form=0.4, edge=0.5, cast=0.2)
        e.put(e.ell(32, y - 3, 4, 4), GOLD, 0.56, soft=1.2, form=0.4, edge=0.6, cast=0.2)
    for i, x in enumerate((19, 27, 38, 46)): e.crack([(x, 30 + i * 9), (x + 1.4, 60 + i * 11), (x - .6, 92 + i * 9)], shaft, 0.8, 0.5)
    flaked(e, shaft, 0.12, 5, WOOD, 0.44, 5, 5); flaked(e, e.rect(12, 124, 40, 36), 0.16, 7, WOOD, 0.40, 5, 14)          # lacquer over wood: it cracks along the grain, and goes first at the foot
    for y in (24, 144):
        e.put(e.poly([(10, y), (54, y), (54, y + 9), (32, y + 11), (10, y + 9)]), GOLD, 0.46, soft=1.6, form=0.2, tex=(e.round_(np.clip((X - 32) / 22, -1, 1), 0.5) + 0.08 * np.sin(X * 1.3)).astype(np.float32), edge=0.95, cast=0.5)
    e.wash(e.rect(12, 16, 40, 20), '#120a18', 0.55, 6, shaft); e.wash(e.rect(12, 148, 40, 12), '#120a18', 0.4, 4, shaft)
    e.put(e.poly([(1, 1), (63, 1), (60, 12), (52, 18), (12, 18), (4, 12)]), TIMB, 0.5, soft=2, form=0.34, fall=0.2, tex=e.boards(Y, X, 6, 5), edge=1, cast=0.6); e.line([(6, 9), (58, 9)], 1.4, '#c99a40', 0.8)
    return e


def soften(a, r):
    """A blur that keeps the small steps of a float picture (Pillow's works on 256 of them)."""
    n = int(r * 3); g = np.exp(-0.5 * (np.arange(-n, n + 1) / r) ** 2); g /= g.sum()
    for ax in (0, 1):
        a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, n, mode='edge'), g, 'valid'), ax, a)
    return a.astype(np.float32)


def goldman(_=0):
    """The rich man had himself cast in gold, three times as large as life and a good deal thinner."""
    import people
    e = Easel(128, 250)
    X, Y = e.X, e.Y
    e.lies([(6, 240), (64, 232), (122, 236), (127, 243), (80, 249), (12, 249)])
    e.put(e.rect(8, 186, 112, 58), ROCK, 0.42, soft=2, form=0.16, fall=0.16, tex=e.stones(X, Y - 186, 28, 19.4, 3, vary=0.10, wob=0.3), edge=1, cast=0.4)
    granite(e, e.poly([(12, 174), (116, 174), (123, 190), (5, 190)], False), 0.62, ROCK, 3, 0, 0, edge=1, cast=0.5)
    granite(e, e.rect(4, 188, 120, 6), 0.54, ROCK, 4, 0, 0, form=0.3, cast=0.5); granite(e, e.rect(2, 238, 124, 8), 0.48, ROCK, 5, 3, 0.1, form=0.3, cast=0.3); e.moss(e.rect(4, 226, 120, 20), 0.16, 4, 6)
    e.put(e.rect(26, 202, 76, 27), GOLD, 0.44, soft=1, form=0.3, tex=(0.08 * e.at(FINE, X * .3, Y, 3) + 0.16 * band(X + Y * .5, 150, 7)).astype(np.float32), edge=1, cast=0.55); e.put(e.rect(30, 206, 68, 19), GOLD, 0.28, soft=0.8, form=-0.2, tex=0.08 * e.at(SOFT, X, Y, 9), edge=0.7, cast=0); [rivet(e, x, y, GOLD, 0.6, 1.4) for x in (28.4, 99.6) for y in (204.4, 226.6)]
    for y, w in ((211, 48), (216, 54), (221, 30)):
        for i in range(int(w / 5)):
            e.line([(64 - w / 2 + i * 5, y), (64 - w / 2 + i * 5 + 2 + 2 * float(rnd(i, y)), y)], 1.4, '#f4dc94')
    # him: the painter of people, at the size of a statue, and then no longer paint: one metal, modelled by light, with the sky in it
    b = Brush(128, 250, 64, 178, 2.86)
    people.baho(b, 'idle', 0)
    k = brush.S; lum = (b.col @ np.array([0.3, 0.59, 0.11], np.float32)) / 255 * b.al; blur = lambda a, r: soften(a, r * k)
    h = 1.5 * blur(b.al, 4.4) + 1.0 * blur(b.al, 1.8) + 1.1 * blur(lum, 1.5); gy, gx = np.gradient(h); slope = -(gx * 0.72 + gy * 0.70) * k * -1.0
    lit = np.clip(0.5 + slope * 3.0, 0, 1)                                            # towards the lamp, or away from it
    seam = sum(np.hypot(*np.gradient(blur(b.col[..., c] / 255 * b.al, 0.45))) for c in range(3)) * k; inside = np.clip(blur(b.al, 1.0) * 2 - 1, 0, 1)        # where two parts of him meet the casting keeps a dark seam
    tone = 0.12 + 0.78 * lit ** 1.2 - 0.50 * np.clip(seam * inside - 0.10, 0, 0.8) + 0.16 * np.exp(-((lit - 0.80) / 0.05) ** 2) - 0.10 * np.exp(-((lit - 0.66) / 0.05) ** 2) + 0.05 * e.at(FINE, X, Y, 3) + 0.05 * e.at(SOFT, X, Y, 9) - 0.10 * step(150, 176, Y)
    A = b.al[..., None]
    e.wash(e.ell(70, 178, 34, 7), '#100c18', 0.6, 3)
    e.col = e.col * (1 - A) + GOLD.at(np.clip(tone, 0, 1)) * A; e.al = np.maximum(e.al, b.al)
    m = e.mask(b.al > 0.5); g = e.blot(m, 0.06, 5, 4); e.put(g, Ramp('10302a 1c5446 347c64 58a586 92cdaa d0f0d2'), 0.44, soft=0.5, form=0.1, fall=0, tex=(0.5 * (lit - 0.5)).astype(np.float32), edge=0.2, cast=0)
    for x, y in ((50, 128), (84, 132), (66, 168)): e.streak(x, y, 16, 3, '#3d8a72', 0.45, m, x)                                                        # green where the rain runs: it was never gold all through
    for x, y in ((57, 101), (72, 101)):        # its eyes: two holes
        e.put(e.ell(x, y, 2.4, 3), SOOT, 0.12, soft=1, edge=0.8, cast=0); e.line([(x - 2, y + 3.4), (x + 2, y + 3.4)], 0.8, '#ffe9a0', 0.8)
    return e


def counter(seed):
    """A kitchen counter: drawers, a scarred top, and what the cook left on it."""
    e = Easel(192, 104)
    X, Y = e.X, e.Y
    e.lies([(8, 96), (100, 92), (188, 94), (191, 99), (120, 103), (12, 103)])
    e.put(e.rect(4, 54, 184, 46), WOOD, 0.36, soft=2, form=0.1, fall=0.12, tex=e.boards(X, Y, 23, 6, gap=0.2), edge=1, cast=0.4)
    for x in range(9, 170, 45):
        e.put(e.rect(x, 61, 40, 32), WOOD, 0.46, soft=1.4, form=0.3, tex=e.boards(Y, X, 40, x, gap=0), edge=0.95, cast=0.4); e.put(e.rect(x + 4, 65, 32, 24), WOOD, 0.38, soft=1.2, form=-0.2, tex=e.boards(Y, X, 40, x + 1, gap=0), edge=0.4, cast=0); e.put(e.limb([(x + 15, 77, 1.4), (x + 20, 79.4, 1.6), (x + 25, 77, 1.4)]), GOLD, 0.52, soft=0.8, form=0.5, edge=0.9, cast=0.5)
    e.put(e.poly([(6, 33), (186, 33), (190, 57), (2, 57)], False), WOOD, 0.64, soft=1.6, form=0.12, tex=e.boards(Y, X, 8, 9, vary=0.1) , edge=1, cast=0.55); e.put(e.rect(2, 56, 188, 5), WOOD, 0.5, soft=1.2, form=0.34, edge=0.9, cast=0.5)
    for i in range(12):
        x = 20 + 150 * float(rnd(i, 1, seed)); y = 40 + 12 * float(rnd(i, 2, seed)); e.line([(x, y), (x + 9, y + 3 * (float(rnd(i, 3, seed)) - 0.5))], 0.7, '#6a4628', 0.6)
    if seed:
        u = np.clip((X - 38) / 21, -1, 1)
        e.put(e.poly([(18, 18), (58, 18), (57, 44), (50, 49), (26, 49), (19, 44)]), IRON, 0.44, soft=2, form=0.16, tex=e.round_(u, 0.44) + 0.06 * e.at(FINE, X, Y, 4), edge=1, cast=0.5); e.put(e.ell(38, 18, 20.4, 5), IRON, 0.62, soft=1, form=0.3, edge=0.9, cast=0.2); e.put(e.ell(38, 18.4, 17.4, 3.6), BRICK, 0.5, soft=1, form=0.1, tex=0.2 * e.at(SOFT, X, Y, 4), edge=0.9, cast=0); e.put(e.limb([(44, 18, 1.3), (54, 5, 1.1)]), WOOD, 0.6, soft=0.7, edge=0.85, cast=0.3)
        e.put(e.poly([(80, 40), (106, 38), (110, 49), (84, 51)], False), WOOD, 0.76, soft=1, form=0.2, tex=e.boards(Y, X, 20, 4, gap=0), edge=0.95, cast=0.5)
        for x, y in ((90, 42), (97, 43), (103, 42)):
            e.put(e.ell(x, y, 3.9, 3.6), BRICK, 0.56, soft=1.6, form=0.5, edge=0.85, cast=0.4); e.line([(x, y - 3.4), (x + 1, y - 4.6)], 1.3, '#4a7a3a')
        g = e.poly([(126, 50), (126, 32), (130, 28), (130, 20), (138, 20), (138, 28), (142, 32), (142, 50)]); e.put(g, PANE, 0.62, soft=2.4, form=0.4, edge=1, cast=0.4); e.put(e.cut(g, e.mask(Y > 34), True), Ramp('2a2010 5a4418 8c6c22 b89434 dcc05e f2e4a0'), 0.5, soft=2, form=0.4, edge=0.3, cast=0); e.line([(129, 32), (129, 46)], 1.3, '#ffffff', 0.6); e.put(e.rect(130.6, 15, 6.6, 6), WOOD, 0.6, soft=1, form=0.3, edge=0.9, cast=0.2)
        for i in range(4):
            e.put(e.ell(158 + i * 6, 46 - (i % 2) * 3, 4, 3.4), BONE, 0.6, soft=1.4, form=0.45, edge=0.85, cast=0.4)
    else:
        e.put(e.poly([(18, 44), (74, 44), (70, 52), (22, 52)]), WOOD, 0.56, soft=1.6, form=0.3, tex=e.cobble(X, Y, 4, 3, gap=0.4, deep=0.2), edge=1, cast=0.5)
        e.crown([(30, 36, 11, 10)], Ramp('17301f 28552c 43803a 70a84e a4ca68 dbe8a0'), size=3.2, clump=9, seed=3, lum=0.5)
        for x, y, R, r in ((46, 38, BRICK, 6), (57, 39, OCHRE, 5.4), (66, 41, PLUM, 4.6)):
            e.put(e.ell(x, y, r, r * 0.92), R, 0.56, soft=2, form=0.5, edge=0.9, cast=0.4); e.line([(x, y - r + 0.6), (x + 1, y - r - 1.4)], 1.5, '#4a7a3a')
        e.put(e.ell(112, 45, 19, 6), LIME, 0.66, soft=1.6, form=0.3, edge=0.95, cast=0.5); e.put(e.poly([(96, 42), (100, 30), (112, 24), (125, 30), (128, 42), (112, 47)]), Ramp('2c1514 5e2c1c 95502a c47e40 e2ab64 f6d79c'), 0.52, soft=5, form=0.5, tex=0.08 * e.at(SOFT, X, Y, 5), edge=0.95, cast=0.4); e.put(e.limb([(124, 38, 3.4), (133, 32, 2.6), (138, 29, 1.6)]), BONE, 0.62, soft=1.2, form=0.4, edge=0.9, cast=0.4)
        e.put(e.limb([(152, 47, 1.5), (164, 44, 1.6)]), WOOD, 0.46, soft=0.7, form=0.4, edge=0.95, cast=0.4); e.put(e.poly([(163, 41), (184, 36), (185, 40), (166, 48)]), STEEL, 0.6, soft=1.2, form=0.4, edge=0.95, cast=0.4)
    return e


BOOKR = [WINE, NAVY, MOSSR, OCHRE, PLUM, TERRA, PAPER, TEAL]


def shelf(w, h, seed):
    """Shelves nobody reads from: spines, gaps, a skull of a bird, dust; the tall one also shows its top."""
    front = 106
    e = Easel(w, h)
    X, Y = e.X, e.Y
    top = h - front - 8
    e.lies([(6, h - 10), (w / 2, h - 13), (w - 2, h - 11), (w - 1, h - 5), (w / 2, h - 1), (10, h - 1)])
    e.put(e.rect(2, 1, w - 4, h - 8), WOOD, 0.34, soft=2, form=0.1, tex=e.boards(X, Y, 40, seed, gap=0), edge=1, cast=0.4)
    if top > 20:
        e.put(e.rect(3, 2, w - 6, top), WOOD, 0.52, soft=1.6, form=0.12, tex=e.boards(X, Y, 14.5, seed + 2), edge=0.95, cast=0.4)
        for i, y in enumerate(range(12, top - 26, 33)):
            x = 10 + 6 * (i % 2); e.spin(x + 18, y + 10, (float(rnd(i, seed)) - 0.5) * 24)
            e.put(e.rect(x, y, 34, 22), BOOKR[(i + seed) % 6], 0.46, soft=1.4, form=0.3, tex=0.08 * e.at(SOFT, X, Y, 6), edge=1, cast=0.6); e.put(e.rect(x + 2, y + 18, 31, 3.4), PAPER, 0.6, soft=0.6, tex=(0.12 * np.sin(Y * 5)).astype(np.float32), edge=0.5, cast=0); e.line([(x + 6, y + 3), (x + 28, y + 3), (x + 28, y + 14), (x + 6, y + 14), (x + 6, y + 3)], 0.8, '#d8a648', 0.8); e.spin()
    else:
        e.put(e.rect(3, 2, w - 6, 14), WOOD, 0.62, soft=1.4, form=0.2, tex=e.boards(Y, X, 14, seed, gap=0), edge=0.95, cast=0.4)
    for k in range(3):
        y = top + 14 + k * 30
        e.put(e.rect(7, y, w - 14, 27), SOOT, 0.16, soft=4, form=0.1, fall=-0.2, edge=1, cast=0)
        x = 9.0; q = 0
        while x < w - 15:
            bw = 4.4 + 4.4 * float(rnd(q, k, seed)); bh = 15 + 9 * float(rnd(q, k, seed + 1)); r = float(rnd(q, k, seed + 2)); q += 1
            if r < 0.10:
                x += bw + 3; continue
            if r > 0.93 and x < w - 30:       # a small thing among them
                e.put(e.poly([(x + 2, y + 25), (x, y + 17), (x + 4, y + 12), (x + 9, y + 13), (x + 12, y + 18), (x + 10, y + 25)]), TERRA if q % 2 else NAVY, 0.54, soft=1.6, form=0.5, edge=0.95, cast=0.4); x += 15; continue
            tilt = 0 if r < 0.8 else 9
            e.spin(x + bw / 2, y + 26, tilt); R = BOOKR[int(float(rnd(q, k, seed + 3)) * 8)]
            e.put(e.rect(x, y + 26 - bh, bw, bh), R, 0.46, soft=0.9, form=0.36, tex=0.08 * e.at(SOFT, X, Y, 4), edge=0.95, cast=0.35)
            for yy in (3.4, bh - 4):
                e.line([(x + 0.8, y + 26 - bh + yy), (x + bw - 0.8, y + 26 - bh + yy)], 0.9, '#dcb258' if q % 3 else '#c9bfae', 0.85)
            e.spin(); x += bw + 0.5 + (3 if tilt else 0)
        e.wash(e.rect(7, y, w - 14, 7), '#100a16', 0.6, 2.4)
        e.put(e.rect(4, y + 26, w - 8, 4.4), WOOD, 0.60, soft=1, form=0.36, tex='lie', grain=0.14, edge=0.9, cast=0.4)
    for x in (3, w - 9):
        e.put(e.rect(x, top + 10, 6, front - 6), WOOD, 0.5, soft=1.2, form=0.3, tex=e.boards(X, Y, 30, x, gap=0), edge=0.95, cast=0.4)
    return e


def hoard(seed):
    """The treasury: chests, sacks, a blue vase, coins that rolled."""
    e = Easel(128, 104)
    X, Y = e.X, e.Y
    e.lies([(6, 94), (60, 90), (122, 92), (127, 98), (80, 103), (10, 103)])
    e.put(e.poly([(50, 10), (54, 4), (74, 4), (78, 10), (74, 16), (84, 28), (84, 44), (74, 56), (54, 56), (44, 44), (44, 28), (54, 16)]), LIME, 0.60, soft=5, form=0.46, edge=1, cast=0.4)
    for y in (12, 24, 48):
        e.line([(46 if y > 20 else 53, y), (64, y + 2), (82 if y > 20 else 75, y)], 1.5, '#33598a', 0.9)
    for i in range(5):
        a = i * 1.26; e.put(e.ell(64 + 11 * cos(a), 36 + 6 * sin(a), 3.4, 2.4, i * 70), NAVY, 0.5, soft=0.8, form=0.2, edge=0.1, cast=0)
    e.put(e.poly([(96, 30), (104, 22), (113, 24), (121, 34), (124, 54), (90, 56), (91, 40)]), EARTH, 0.66, soft=4, form=0.45, tex=e.cobble(X, Y, 2.4, 5, gap=0.2, deep=0.10, vary=0.06), edge=1, cast=0.4, folds=[([(106, 28), (102, 40), (104, 52)], 1.8, -0.2), ([(114, 30), (116, 44)], 1.6, -0.16)]); e.line([(100, 27), (114, 28)], 2, '#a98852')
    def chest(x, y, opened):
        if opened:
            e.put(e.poly([(x, y - 17), (x + 56, y - 17), (x + 57, y + 2), (x - 1, y + 2)], False), WOOD, 0.36, soft=2, form=0.2, tex=e.boards(Y, X, 7, 4), edge=1, cast=0.5)
        m = e.rect(x, y, 57, 40); e.put(m, WOOD, 0.50, soft=2, form=0.14, fall=0.14, tex=e.boards(Y - y, X, 10, 7 + x, vary=0.12), edge=1, cast=0.5)
        if opened:
            e.put(e.poly([(x + 1, y + 3), (x + 6, y - 7), (x + 20, y - 12), (x + 38, y - 11), (x + 51, y - 6), (x + 56, y + 3)]), GOLD, 0.42, soft=3, form=0.3, tex=e.tiles(X, Y, 5, 3.4, 3, over=2, vary=0.2), edge=0.95, cast=0.3)
            for i in range(9):
                cx, cy = x + 7 + i * 5.2, y - 6 - 4 * sin(i / 8 * pi) + (i % 3); e.put(e.ell(cx, cy, 2.9, 2.2), GOLD, 0.7, soft=0.9, form=0.45, edge=0.7, cast=0.3)
            e.put(e.poly([(x + 26, y - 14), (x + 30, y - 18), (x + 34, y - 14), (x + 30, y - 8)], False), WINE, 0.66, soft=1, form=0.5, edge=0.8, cast=0.3)
        else:
            e.put(e.poly([(x - 1, y + 2), (x + 1, y - 9), (x + 10, y - 13), (x + 47, y - 13), (x + 56, y - 9), (x + 58, y + 2)]), WOOD, 0.60, soft=3, form=0.36, tex=e.boards(Y - y, X, 7, 9 + x), edge=1, cast=0.4)
        for q in (5, 43):
            e.put(e.rect(x + q, y - (0 if opened else 12), 8, 40 + (0 if opened else 12)), GOLD, 0.44, soft=1.2, form=0.4, edge=0.9, cast=0.4)
            for yy in (5, 18, 33):
                e.line([(x + q + 4, y + yy), (x + q + 4.4, y + yy)], 1.7, '#5a3a1c')
        e.put(e.poly([(x + 23, y + 5), (x + 34, y + 5), (x + 34, y + 16), (x + 28.5, y + 20), (x + 23, y + 16)], False), GOLD, 0.54, soft=1.4, form=0.45, edge=0.95, cast=0.5); e.line([(x + 28.5, y + 10), (x + 28.5, y + 14)], 2, '#2a1a14')
    chest(4, 57, not seed); chest(66, 57, bool(seed))
    for i in range(7):
        e.put(e.ell(12 + 104 * float(rnd(i, 1, seed)), 98 + 3 * float(rnd(i, 2, seed)), 2.8, 1.9), GOLD, 0.6, soft=0.7, form=0.45, edge=0.9, cast=0.4)
    return e


def mirror(crack):
    """A standing mirror of dark violet wood, carved with leaves that all lean the wrong way."""
    e = Easel(150, 214)
    X, Y = e.X, e.Y
    V = Ramp('140c1c 2c1a3a 4a2f5e 6c4c80 9a7ca4 d2bcd0'); G = Ramp('1a1634 34305e 5a5a92 8a92c0 bcc8e2 eef4fa'); W = (0.13 * GRAIN(e, Y, X) + 0.06 * e.at(SOFT, X, Y, 9)).astype(np.float32); W2 = (0.13 * GRAIN(e, X, Y) + 0.06 * e.at(FINE, X, Y, 4)).astype(np.float32)
    e.lies([(20, 200), (80, 194), (136, 196), (146, 203), (100, 211), (28, 211)])
    for s in (-1, 1):
        e.put(e.poly([(75 + s * 34, 188), (75 + s * 52, 186), (75 + s * 62, 204), (75 + s * 40, 207)]), V, 0.40, soft=1.1, form=0.3, tex=W2, edge=1, cast=0.4); e.put(e.ell(75 + s * 54, 200, 4.6, 4.2), V, 0.52, soft=0.9, form=0.5, tex=(0.10 * np.sin(np.hypot(X - 75 - s * 54, Y - 200) * 2.2)).astype(np.float32), edge=1, cast=0.4)
    frame = e.poly([(20, 194, 1), (18, 60), (24, 30), (46, 12), (75, 6), (104, 12), (126, 30), (132, 60), (130, 194, 1), (75, 202)])
    e.put(frame, V, 0.42, soft=1.4, form=0.24, fall=0.1, tex=W, edge=1, cast=0.5)
    pane = e.poly([(33, 184, 1), (31, 64), (37, 40), (54, 25), (75, 20), (96, 25), (113, 40), (119, 64), (117, 184, 1)])
    e.put(e.poly([(30, 188, 1), (28, 63), (34, 37), (52, 21), (75, 16), (98, 21), (116, 37), (122, 63), (120, 188, 1)]), V, 0.60, soft=0.9, form=0.4, tex=W, edge=1, cast=0.4)
    e.put(pane, G, 0.44, soft=4, form=-0.12, fall=0.42, tex=(0.05 * np.sin(Y * 0.22 + 0.6 * np.sin(X * 0.09)) + 0.05 * e.at(SOFT, X, Y * 0.4, 20)).astype(np.float32), edge=1, cast=0)
    # what stands in it: a hall that is not the one behind you
    e.wash(e.poly([(60, 120), (75, 104), (90, 120), (90, 184), (60, 184)]), '#120c2a', 0.5, 3, pane); e.wash(e.ell(75, 150, 8, 26), '#0c0820', 0.55, 3, pane)
    for x0, w, a in ((44, 9, 0.30), (60, 4, 0.22), (92, 12, 0.16)):
        e.wash(e.poly([(x0 + 36, 20), (x0 + 36 + w, 20), (x0 - 20 + w, 188), (x0 - 20, 188)], False), '#f0f4ff', a, 0.3, pane)
    old = e.cut(e.blot(pane, 0.46, 6, 9), rim(e, pane, 9), True); e.wash(old, '#2a1c3a', 0.55, 0.5, pane); e.wash(e.blot(pane, 0.05, 3, 4), '#1a1230', 0.5, 0.3, pane)                  # the silver goes from the edge inwards, in spots
    e.wash(e.cut(pane, e.mask(Y < 34), True), '#120c22', 0.45, 3)
    for s in (-1, 1):           # carved leaves up both sides, each with a vein and two cuts
        for i in range(8):
            y = 178 - i * 17; x = 75 + s * (50.5 - (0 if y > 60 else (60 - y) * 0.22)); d = (X - x) * s
            e.put(e.poly([(x - s * 4, y + 7), (x - s * 3, y - 2), (x + s * 2, y - 8, 1), (x + s * 4.4, y), (x + s * 2, y + 6)]), V, 0.58 if (i + (s > 0)) % 2 else 0.50, soft=0.8, form=0.25, tex=(0.14 * np.sign(-(X - x) - (Y - y) * .2) + 0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.55)
            e.line([(x - s * 1.6, y + 6), (x, y), (x + s * 1.8, y - 6)], 0.8, '#1a0f26', 0.75); e.line([(x, y + 2), (x + s * 2.6, y)], 0.7, '#1a0f26', 0.6)
    e.put(e.poly([(56, 16), (62, 5), (75, 1), (88, 5), (94, 16), (75, 22)]), V, 0.54, soft=1.1, form=0.3, tex=W2, edge=1, cast=0.55); [e.line([(75 + s * 10, 17), (75 + s * 15, 9), (75 + s * 9, 4)], 0.9, '#1a0f26', 0.7) for s in (-1, 1)]
    e.put(e.ell(75, 11, 8, 5), LIME, 0.62, soft=1, form=0.3, edge=1, cast=0.3); e.put(e.ell(75, 11, 3, 3.6), V, 0.12, soft=0.8, edge=0.4, cast=0); e.line([(73.6, 9.6), (74, 9.6)], 1.4, '#ffffff')
    scratch(e, frame, 9, 4, '#c8a8d8', 0.35); flaked(e, e.cut(e.rect(18, 180, 114, 24), pane), 0.10, 3, WOOD, 0.40, 3, 5)
    if crack:
        cx, cy = 77, 104; hole = e.poly([(66, 98, 1), (74, 88, 1), (86, 94, 1), (90, 108, 1), (80, 118, 1), (68, 112, 1)], False)
        for k, (a, r) in enumerate(((0.3, 60), (1.2, 74), (2.2, 66), (3.2, 50), (4.1, 78), (5.1, 70), (5.8, 58))):
            pts = [(cx, cy)]
            for i in range(1, 6):
                q = a + (float(rnd(i, k, 7)) - 0.5) * 0.6; pts.append((cx + cos(q) * r * i / 5, cy + sin(q) * r * i / 5))
            for p, q in zip(pts, pts[1:]):
                e.line([(p[0] + 1, p[1] + 1), (q[0] + 1, q[1] + 1)], 1.0, '#1a1634', 0.8, pane); e.line([p, q], 1.4, '#f6faff', 0.95, pane)
            if k < 6:
                e.line([(cx + cos(a) * r * 0.5, cy + sin(a) * r * 0.5), (cx + cos(a + 0.9) * r * 0.46, cy + sin(a + 0.9) * r * 0.46)], 1.0, '#e6eefc', 0.8, pane)
        e.put(hole, SOOT, 0.04, soft=3, form=0.1, edge=1, cast=0)
        for x, y in ((44, 206), (66, 209), (92, 207), (110, 204)):
            e.put(e.poly([(x - 5, y + 1), (x + 1, y - 6), (x + 5, y + 2)], False), G, 0.72, soft=0.8, form=0.4, edge=0.95, cast=0.4)
    return e


def shroom(off):
    """A mushroom that throws people: a fat springy cap, gills under it. Off: it has gone slack and grey."""
    e = Easel(120, 80)
    X, Y = e.X, e.Y
    e.lies([(18, 68), (64, 62), (108, 65), (116, 70), (80, 77), (26, 76)])
    C = Ramp('1e1a2a 38324a 57506a 7c748a a49cae d0c8d2') if off else Ramp('3a141a 7c2a1c b84a28 e07c38 f4b060 ffe0a8')
    u = across(e, 42, 78); e.put(e.poly([(46, 40), (74, 40), (76, 54), (84, 68), (60, 74), (36, 68), (44, 54)]), BONE, 0.52, soft=1.1, form=0.12, fall=0.1, tex=(e.round_(u, 0.30) + e.fur(X, Y, 1.6, 30, 2, 0.16)).astype(np.float32), edge=1, cast=0.4); e.wash(e.cut(e.mask(e.al > .5), e.mask((Y > 66) & (Y < 76)), True), '#6a5a40', 0.35, 2)
    e.put(e.poly([(43, 50), (60, 53), (77, 50), (80, 56), (70, 59), (60, 60), (50, 59), (40, 56)]), BONE, 0.58, soft=0.8, form=0.2, tex=(0.16 * np.sin(X * 1.9)).astype(np.float32), edge=1, cast=0.5)                       # its torn skirt
    e.put(e.ell(60, 41, 46, 12), BONE, 0.36, soft=1.2, form=0.05, fall=-0.2, tex=(0.22 * np.sin(np.arctan2((Y - 34) * 2.2, X - 60) * 46)).astype(np.float32), edge=1, cast=0.5)
    cap = e.poly([(8, 40), (11, 26), (24, 13), (42, 6), (60, 4), (78, 6), (96, 13), (109, 26), (112, 40), (98, 46), (60, 49), (22, 46)])
    a, d = (X - 60) / 53, (Y - 46) / 42; r = np.hypot(a, d); t = np.arctan2(d, a); lit = np.sqrt(np.clip(1 - r * r * .9, 0, 1)) * 0.35 - 0.34 * a - 0.42 * (d + .5)
    e.put(cap, C, 0.44, soft=1.4, form=0.12, fall=0, tex=(0.62 * lit + 0.07 * np.sin(t * 60 + 3 * e.at(SOFT, X, Y, 8)) * step(.3, .9, r) + 0.07 * e.at(FINE, X, Y, 3) + 0.06 * e.at(SOFT, X, Y, 9) - 0.18 * step(.84, 1.02, r)).astype(np.float32), edge=1, cast=0.55)      # fine fibres run from the middle to the rim
    for i, (x, y, rx, ry, q) in enumerate(((38, 20, 9, 5.4, -18), (62, 13, 8, 4.4, 0), (86, 24, 8, 5.4, 18), (58, 31, 10, 5.4, 0), (24, 34, 5.4, 4.2, -20), (99, 37, 4.6, 3.6, 20), (78, 38, 5.4, 3.2, 8), (47, 41, 4, 2.4, 0), (74, 24, 3, 2, 0))):       # crumbs of the veil it came up in: thick, ragged, each with a shadow
        e.spin(x, y, q); n = 9; m = e.poly([(x + rx * cos(j * 2 * pi / n) * (.84 + .3 * float(rnd(j, i, 3))), y + ry * sin(j * 2 * pi / n) * (.84 + .3 * float(rnd(j, i, 4)))) for j in range(n)]); e.put(m, BONE, 0.66 if not off else 0.46, soft=0.8, form=0.3, tex=(0.12 * e.at(FINE, X, Y, 3) - 0.10 * (X - x) / rx).astype(np.float32), edge=1, cast=0.6); e.spin()
    if off:
        e.crack([(70, 6), (74, 16), (70, 24), (76, 34)], cap, 1); e.crack([(30, 14), (34, 26), (30, 38)], cap, 0.9, 0.6)
    base_grass(e, 26, 94, 74, 5)
    return e


def tent(_=0):
    """A canvas ridge tent on two poles, patched, one flap tied back, pegs and lines."""
    e = Easel(120, 92)
    X, Y = e.X, e.Y
    e.lies([(8, 80), (60, 74), (114, 78), (119, 84), (80, 90), (16, 89)])
    C = Ramp('2a1420 57281f 8c4a2c b87442 d8a064 f0cf98')
    for s in (-1, 1):
        e.line([(60 + s * 6, 14), (60 + s * 55, 80)], 1.2, '#c2a26c'); e.put(e.limb([(60 + s * 54, 74, 1.4), (60 + s * 56, 83, 1.4)]), WOOD, 0.6, soft=0.7, form=0.4, edge=0.9, cast=0.2)
    e.put(e.limb([(60, 3, 1.8), (60, 20, 2)]), WOOD, 0.56, soft=1, form=0.4, edge=0.95, cast=0.2)
    m = e.poly([(60, 11, 1), (50, 28), (34, 52), (12, 79), (12, 83, 1), (60, 86), (108, 83, 1), (108, 79), (86, 52), (70, 28)])
    sag = 0.12 * np.sin((X - 60) * 0.13 + (Y - 10) * 0.05) * step(20, 70, Y)
    e.put(m, C, 0.50, soft=5, form=0.14, fall=0.04, tex=(sag - 0.13 * np.sign(X - 60) * step(0, 5, np.abs(X - 60)) + 0.05 * e.at(FINE, X, Y, 3) + 0.05 * e.at(SOFT, X, Y, 10)).astype(np.float32), edge=1, cast=0.4, folds=[([(60, 14), (44, 44), (26, 80)], 1.4, -0.16), ([(60, 14), (80, 46), (96, 81)], 1.4, -0.16), ([(58, 18), (38, 54), (36, 82)], 1.2, -0.08)])
    for y, w in ((34, 15), (60, 34)):          # seams
        e.line([(60 - w, y), (60, y + 2), (60 + w, y)], 0.8, '#57281f', 0.7, m)
    hole = e.poly([(60, 26, 1), (52, 50), (44, 85, 1), (76, 85, 1), (68, 50)]); e.put(hole, SOOT, 0.10, soft=4, form=0.1, fall=-0.2, edge=1, cast=0); e.wash(e.ell(60, 86, 14, 12), '#a8622a', 0.6, 4, hole)
    e.put(e.poly([(60, 25, 1), (50, 48), (38, 85, 1), (47, 85, 1), (52, 62), (58, 44)]), C, 0.72, soft=2, form=0.34, edge=0.9, cast=0.5, folds=[([(58, 32), (49, 58), (44, 82)], 1.2, -0.24)])
    e.line([(49, 60), (54, 62)], 1.7, '#c2a26c')
    e.spin(84, 60, 12); e.put(e.rect(78, 55, 13, 10), OCHRE, 0.5, soft=1, form=0.2, tex=0.08 * e.at(FINE, X, Y, 3), edge=0.7, cast=0.2)
    for i in range(4):
        e.line([(78 + i * 4, 54), (79 + i * 4, 56.4)], 0.9, '#f0dcb0'); e.line([(78 + i * 4, 64), (79 + i * 4, 66.4)], 0.9, '#f0dcb0')
    e.spin()
    base_grass(e, 14, 42, 86, 1); base_grass(e, 80, 108, 86, 2)
    return e


def gatepost(part):
    """The gate between the lands. post: old carved stone, mossy, with three sockets for light; beam: the lintel."""
    if part == 'post':
        e = Easel(32, 116); X, Y = e.X, e.Y
        u = np.clip((X - 16) / 12, -1, 1)
        e.put(e.rect(5, 12, 22, 96), ROCK, 0.52, soft=2, form=0.10, fall=0.12, tex=e.stones(X + 3, Y - 12, 60, 24, 3, wob=0.4, vary=0.10, deep=0.36) + e.round_(u, 0.24) + 0.06 * e.at(FINE, X, Y, 4), edge=1, cast=0.3)
        for y in (30, 54, 78):       # sockets
            e.put(e.poly([(16, y - 7), (22, y), (16, y + 7), (10, y)], False), ROCK, 0.70, soft=1, form=0.3, edge=0.85, cast=0.3); e.put(e.poly([(16, y - 4.4), (19.6, y), (16, y + 4.4), (12.4, y)], False), SOOT, 0.1, soft=1, edge=0.8, cast=0)
        for y in (42, 66, 90):       # a carved wave
            e.line([(7, y + 1), (11, y - 2), (16, y + 1), (21, y - 2), (25, y + 1)], 1.2, '#2e2c3a', 0.75); e.line([(7, y + 2.2), (11, y - 0.8), (16, y + 2.2), (21, y - 0.8), (25, y + 2.2)], 0.8, '#bcbbab', 0.5)
        e.crack([(22, 14), (20, 22), (24, 28)], None, 0.9); e.moss(e.rect(5, 70, 22, 38), 0.24, 5)
        e.put(e.poly([(2, 4), (30, 4), (28, 14), (4, 14)], False), ROCK, 0.66, soft=1.6, form=0.3, tex=0.08 * e.at(SOFT, X, Y, 6), edge=1, cast=0.5); e.put(e.poly([(2, 102), (30, 102), (32, 114), (0, 114)], False), ROCK, 0.56, soft=1.6, form=0.3, tex=0.10 * e.at(SOFT, X, Y, 6), edge=1, cast=0.4)
        e.tufts(1, 30, 113, 4, 7, 5)
        return e
    e = Easel(140, 40); X, Y = e.X, e.Y
    e.put(e.poly([(4, 18, 1), (14, 14), (40, 12), (70, 9), (100, 12), (126, 14), (136, 18, 1), (132, 32, 1), (8, 32, 1)]), ROCK, 0.56, soft=2.4, form=0.24, fall=0.2, tex=e.stones(X, Y - 8, 32, 40, 5, wob=0.4, vary=0.08, deep=0.36) + 0.06 * e.at(FINE, X, Y, 4), edge=1, cast=0.4)
    e.line([(12, 27), (70, 26), (128, 27)], 1.2, '#2e2c3a', 0.8); e.line([(12, 28.4), (70, 27.4), (128, 28.4)], 0.8, '#bcbbab', 0.5)
    for s in (-1, 1):
        for i in range(3):
            x = 70 + s * (24 + i * 14); e.line([(x, 24), (x + s * 5, 19), (x + s * 9, 23), (x + s * 5, 23)], 1.2, '#2e2c3a', 0.8); e.line([(x, 25), (x + s * 5, 20.2)], 0.7, '#cfcdbc', 0.6)
        e.put(e.poly([(70 + s * 62, 30), (70 + s * 60, 16), (70 + s * 67, 6), (70 + s * 68, 14), (70 + s * 69, 28)]), ROCK, 0.6 if s < 0 else 0.48, soft=1.4, form=0.4, edge=0.95, cast=0.3)
    e.moss(e.rect(4, 8, 132, 14), 0.2, 3, 8)
    e.put(e.poly([(57, 22), (59, 8), (70, 1), (81, 8), (83, 22), (70, 34)]), GOLD, 0.50, soft=3, form=0.5, tex=0.08 * e.at(SOFT, X, Y, 5), edge=1, cast=0.5); e.put(e.ell(70, 17, 7, 7.4), SOOT, 0.12, soft=1.4, edge=0.9, cast=0); return e


def ring_of_stones(_=0):
    """Where the camp fire burns: stones, ash, two logs. The page draws the flame."""
    e = Easel(64, 36); X, Y = e.X, e.Y
    e.put(e.ell(32, 21, 24, 10), SOOT, 0.34, soft=4, form=0.1, tex=0.14 * e.at(FINE, X, Y, 4), edge=0.3, cast=0)
    st = [(a, 26, 11.6) for a in range(180, 361, 26)]
    def stone(a, i):
        x, y = 32 + 26 * cos(radians(a)), 21 + 10.6 * sin(radians(a)); r = 4.6 + 1.6 * float(rnd(i, 3)); e.put(e.poly([(x - r, y + 2), (x - r * 0.8, y - r * 0.6), (x, y - r * 0.9), (x + r * 0.9, y - r * 0.4), (x + r, y + 2), (x, y + r * 0.7)]), ROCK if i % 3 else WARMR, 0.58, soft=2, form=0.46, tex=0.10 * e.at(FINE, X, Y, 4), edge=1, cast=0.4)
    for i, a in enumerate(range(186, 355, 24)):
        stone(a, i)
    e.put(e.limb([(18, 25, 3), (42, 17, 2.8)]), BARKR, 0.40, soft=1.4, form=0.4, tex=e.bark(X, Y, 3, 1), edge=1, cast=0.4); e.put(e.limb([(46, 25, 3), (23, 17, 2.8)]), BARKR, 0.48, soft=1.4, form=0.4, tex=e.bark(X, Y, 3, 2), edge=1, cast=0.4); e.wash(e.ell(32, 20, 12, 5), '#120c10', 0.6, 2); e.line([(28, 21), (33, 20)], 2, '#e8702a'); e.line([(34, 22), (37, 21)], 1.5, '#ffb84a')
    for i, a in enumerate(range(8, 175, 24)):
        stone(a, i + 9)
    return e


def lily(look):
    """Lotus: pads with a notch, one flower open or still closed."""
    e = Easel(80, 56); X, Y = e.X, e.Y
    P_ = Ramp('0f2a2c 1c4a3c 2f6e48 4f9458 82b86c bcdc94')
    for x, y, r in ((20, 34, 16), (56, 42, 13), (46, 22, 11)):
        a = np.arctan2((Y - y) * 1.9, X - x); m = e.cut(e.ell(x, y, r, r * 0.56), e.poly([(x, y), (x + r * 1.3, y - 3), (x + r * 1.3, y + 5)], False))
        e.put(m, P_, 0.50, soft=2, form=0.2, tex=(0.12 * (np.sin(a * 11) > 0.86) - 0.05 * np.hypot(X - x, (Y - y) * 1.9) / r + 0.06 * e.at(SOFT, X, Y, 5)).astype(np.float32), edge=0.95, cast=0)
    if look == 2:
        return e
    R = Ramp('4a1a3a 8c3460 c8608a ea98b0 f8c8d0 fff0ee'); x, y = (18, 24) if not look else (58, 28)
    def petal(dx, dy, w, h, l, rot=0):
        e.spin(x, y + 4, rot); e.put(e.poly([(x + dx, y + 5), (x + dx - w, y - h * 0.3), (x + dx, y - h), (x + dx + w, y - h * 0.3)]), R, l, soft=1.8, form=0.3, fall=-0.34, edge=0.85, cast=0.3); e.spin()
    for rot, l in ((-62, 0.5), (62, 0.42), (-36, 0.6), (36, 0.5)):
        petal(0, 0, 4.4, 14, l, rot)
    petal(0, 0, 4.6, 15, 0.68); petal(-3, 1, 4, 10, 0.72, -14); petal(3, 1, 4, 10, 0.6, 14); e.put(e.ell(x, y + 1, 3.4, 2), GOLD, 0.66, soft=0.8, form=0.3, edge=0.6, cast=0)
    return e


def corn(k):
    """One stalk of maize (three of them): a jointed stem, long leaves that bend over, a cob in its husk, a tassel."""
    H = 86; e = Easel(56, H + 6); X, Y = e.X, e.Y; h = (62, 72, 66)[k]; x0 = 28
    L_ = Ramp('1c2a1a 35491f 567230 7f9c42 b0c45e dce694')
    stem = [(x0, H + 2, 2.5), (x0 + 0.6, H - h * 0.5, 2.0), (x0 - 0.4, H - h, 1.3)]
    def leaf(y, d, long, droop, l):
        pts = [(x0 + d, y, 1.0), (x0 + d * long * 0.35, y - long * 0.42, 2.9), (x0 + d * long * 0.75, y - long * 0.34, 2.5), (x0 + d * long, y - long * 0.34 + droop, 0.3)]
        e.put(e.limb(pts), L_, l, soft=1.4, form=0.4, tex='lie', grain=0.10, edge=0.9, cast=0.35, folds=[([(p[0], p[1]) for p in pts], 0.8, 0.18)])
    leaf(H - h * 0.42, -1 if k % 2 else 1, 20, 12, 0.36); leaf(H - h * 0.70, 1 if k % 2 else -1, 18, 10, 0.44)
    e.put(e.limb(stem), L_, 0.52, soft=1, form=0.4, tex='up', grain=0.10, edge=0.95, cast=0.3)
    for q in (0.22, 0.45, 0.68):
        e.line([(x0 - 2, H - h * q), (x0 + 2.4, H - h * q)], 1.2, '#dce694', 0.7)
    d = 1 if k != 1 else -1
    if k != 2:
        cy = H - h * 0.5; e.put(e.poly([(x0 + d * 2, cy + 7), (x0 + d * 2, cy - 5), (x0 + d * 6, cy - 14), (x0 + d * 9.4, cy - 6), (x0 + d * 7, cy + 6)]), OIL, 0.66, soft=2, form=0.36, tex=e.stones(X, Y, 2.0, 2.0, 3, wob=0.1, vary=0.16, joint=0.35, deep=0.2), edge=0.95, cast=0.4); e.put(e.poly([(x0 + d * 1, cy + 9), (x0 + d * 1.4, cy - 3), (x0 + d * 4.4, cy + 1), (x0 + d * 9.4, cy - 2), (x0 + d * 7.4, cy + 8)]), L_, 0.62, soft=1.4, form=0.4, edge=0.85, cast=0.3)
        for i in range(4):
            e.line([(x0 + d * 6, cy - 13), (x0 + d * (5 + i * 1.7), cy - 18 - i % 2)], 0.8, '#a8683a')
    leaf(H - h * 0.26, 1 if k % 2 else -1, 21, 13, 0.56); leaf(H - h * 0.56, 1 if k == 0 else -1, 19, 13, 0.62); leaf(H - h * 0.84, 1 if k == 1 else -1, 13, 8, 0.7)
    for i in range(5):
        a = -90 + (i - 2) * 17; e.put(e.limb([(x0 - 0.4, H - h + 1, 0.8), (x0 + 12 * cos(radians(a)), H - h + 12 * sin(radians(a)), 0.6)]), STRAW, 0.62 + 0.05 * (i % 2), soft=0.5, form=0.3, edge=0.6, cast=0.2)
    return e


def rail(_=0):
    """The rail of the windy bridge: seven posts with red rags, two bars, all of it bleached."""
    w = 448; e = Easel(w + 24, 66); X, Y = e.X, e.Y; ox, oy = 12, 58
    for y, r in ((-26, 3.0), (-11, 2.5)):
        pts = [(ox + w * i / 28, oy + y + 1.3 * sin(i / 28 * 7 * pi) ** 2, r) for i in range(29)]; e.put(e.limb(pts), GREYW, 0.58 if y < -20 else 0.48, soft=1.2, form=0.42, tex='lie', grain=0.16, edge=1, cast=0.4)
    for k in range(8):
        x = ox + k * w / 7; lean = (float(rnd(k, 3)) - 0.5) * 5
        e.spin(x, oy, lean); e.put(e.poly([(x - 4.6, oy - 35), (x, oy - 38), (x + 4.6, oy - 35), (x + 5, oy + 5), (x - 5, oy + 5)], False), GREYW, 0.54, soft=1.4, form=0.2, tex=e.boards(X - x + 30, Y, 40, k, gap=0) + e.round_(np.clip((X - x) / 5, -1, 1), 0.3), edge=1, cast=0.4)
        for y in (-27, -12):
            for i in range(3):
                e.line([(x - 5.4, oy + y + i * 1.9), (x + 5.4, oy + y + 1 + i * 1.9)], 1.5, ('#c2a26c', '#94733f')[i % 2])
        if k in (0, 7):
            e.put(e.limb([(x, oy - 35, 1.2), (x, oy - 55, 1.1)]), WOOD, 0.56, soft=0.7, form=0.4, edge=0.95); f = 1 if k == 0 else -1; e.put(e.poly([(x, oy - 55), (x + f * 12, oy - 53), (x + f * 9, oy - 48), (x + f * 13, oy - 43), (x, oy - 43)]), BRICK, 0.54, soft=1.4, form=0.4, edge=0.95, cast=0.3, folds=[([(x + f * 2, oy - 50), (x + f * 9, oy - 48)], 1, -0.2)])
        e.spin()
    return e


def deck(kind):
    """A piece of deck that repeats: 256 x 132, eleven boards."""
    e = Easel(256, 132); X, Y = e.X, e.Y; bad = kind == 'cuop'
    b = np.floor(Y / 12); l = Y - b * 12
    n = 128.0                                    # two boards in every length, so it joins at the edges
    off = np.floor(rnd(b, 1, 3) * 8) * 16; v = (X + off) % 256; piece = np.floor(v / n); e_ = v - piece * n
    s = 256 / 1024
    from brush import GRAIN_Y
    g = GRAIN_Y[(np.asarray(l * 3.2 + rnd(b, piece, 5) * 900, np.int64)) % 1024, np.minimum(np.asarray(v * 1.55, np.int64), 1023)]
    g = g * step(0, 14, e_) * step(n, n - 14, e_)
    tone = (rnd(b, piece, 4) - 0.5) * (0.20 if not bad else 0.24) + 0.10 * g + 0.10 * step(2.2, 0.8, l) - 0.12 * step(10, 11.4, l)
    d = np.sqrt((l - 6) ** 2 + ((e_ - 30 - 60 * rnd(b, piece, 8)) * 0.6) ** 2); tone = np.where(rnd(b, piece, 9) > 0.66, tone - 0.18 * step(1.9, 0.8, d) - 0.09 * (np.abs(d - 2.7) < 0.45), tone)
    tone = np.where((np.abs(e_ - 4) < 0.55) & ((np.abs(l - 3.4) < 0.55) | (np.abs(l - 8.6) < 0.55)), -0.30, tone)
    tone = np.where((np.abs(e_ - n + 4) < 0.55) & ((np.abs(l - 3.4) < 0.55) | (np.abs(l - 8.6) < 0.55)), -0.30, tone)
    tone = np.where((l < 0.7) | (e_ < 0.7), -0.36, tone)
    e.put(e.rect(0, 0, 256, 132), WOOD if not bad else TIMB, 0.60 if not bad else 0.40, soft=1, form=0, fall=0, tex=tone.astype(np.float32), edge=0, cast=0)
    e.flat = True
    return e


def winch(k, chain=False):
    """A windlass for one: a drum between two posts, rope (or chain) wound on it, a crank that turns in four steps."""
    e = Easel(78, 62); X, Y = e.X, e.Y
    e.lies([(4, 53), (30, 50), (64, 51), (72, 55), (52, 60), (10, 60)])
    e.put(e.poly([(3, 50), (62, 50), (64, 57), (2, 57)], False), TIMB, 0.40, soft=1.2, form=0.3, tex='lie', grain=0.16, edge=1, cast=0.3)
    for x in (9, 50):
        e.put(e.poly([(x - 1, 14), (x + 6, 13), (x + 8, 53), (x - 3, 53)], False), TIMB, 0.52, soft=1.4, form=0.28, tex=e.boards(X - x + 0.4, Y, 9, x, gap=0), edge=1, cast=0.4)
        e.put(e.poly([(x - 7, 56), (x, 38), (x + 3, 38), (x - 2, 56)], False), TIMB, 0.44, soft=1, form=0.3, tex='up', grain=0.14, edge=0.9, cast=0.3)
        for y in (18, 47):
            e.put(e.ell(x + 2.6, y, 1.6, 1.5), IRON, 0.62, soft=0.8, form=0.5, edge=0.6, cast=0.2)
    v = np.clip((Y - 28) / 10, -1, 1)
    e.put(e.poly([(13, 21), (52, 21), (52, 35), (13, 35)], False), TIMB, 0.44, soft=1.4, form=0.2, tex=(0.26 * (-v - 0.25 * v * v)).astype(np.float32), edge=1, cast=0.4)
    if chain:
        for i in range(7):
            x = 20 + i * 4.4
            for j in range(4):
                y = 20 + j * 4.6 + (i % 2) * 1.4; e.put(e.ell(x, y, 1.9, 2.7), IRON, 0.66 - j * 0.10, soft=0.8, form=0.5, edge=0.95, cast=0.4); e.put(e.ell(x, y, 0.7, 1.4), SOOT, 0.12, soft=0.4, form=0, edge=0, cast=0)
        for j in range(5):
            e.put(e.ell(47.6, 37 + j * 4, 1.7, 2.6), IRON, 0.58, soft=0.8, form=0.5, edge=0.95, cast=0.3); e.put(e.ell(47.6, 37 + j * 4, 0.6, 1.3), SOOT, 0.1, soft=0.4, form=0, edge=0, cast=0)
    else:
        for i in range(10):
            x = 19 + i * 2.9 + (float(rnd(i, 3, 5)) - 0.5) * 0.8
            e.put(e.limb([(x - 1, 19.6, 1.5), (x + 0.3, 28, 1.6), (x + 1.2, 36.4, 1.4)]), STRAW, 0.56, soft=1, form=0.42, tex=(0.14 * np.sin((X * 0.8 + Y) * 2.2) - 0.18 * v).astype(np.float32), edge=0.9, cast=0.3)
        e.put(e.limb([(46, 36, 1.4), (46.6, 46, 1.3), (45, 54, 1.4), (39, 57, 1.3)]), STRAW, 0.5, soft=1, form=0.4, tex=(0.14 * np.sin((X + Y) * 2.2)).astype(np.float32), edge=0.95, cast=0.4)
    a = k * pi / 2 + 0.5; cx, cy = 59.5, 28
    e.put(e.poly([(55, 25.4), (62, 25.4), (62, 30.6), (55, 30.6)], False), IRON, 0.5, soft=1, form=0.45, edge=1, cast=0.4)
    hx, hy = cx + cos(a) * 5.4, cy + sin(a) * 12.5
    e.put(e.limb([(cx + 1, cy, 2.1), (hx, hy, 1.7)]), IRON, 0.56, soft=1, form=0.45, edge=1, cast=0.4)
    e.put(e.limb([(hx, hy, 1.9), (hx + 9.4, hy + 0.8, 2.1)]), LEATH, 0.62, soft=1.1, form=0.45, tex='lie', grain=0.1, edge=1, cast=0.4)
    if chain:
        e.tufts(2, 62, 57, 3, 5, 4)
    return e


def scarecrow(_=0):
    """A scarecrow of the maize: a cross of sticks, straw in somebody's old shirt, a sack for a head, a crow that does not care."""
    e = Easel(100, 122); X, Y = e.X, e.Y
    e.lies([(34, 114), (56, 111), (82, 114), (86, 118), (56, 121), (36, 119)])
    e.put(e.limb([(50, 117, 3), (50, 14, 2.8)]), GREYW, 0.46, soft=1.2, form=0.4, tex='up', grain=0.16, edge=1, cast=0.2)
    e.put(e.limb([(5, 53, 2.4), (50, 50, 2.8), (95, 54, 2.4)]), GREYW, 0.52, soft=1.2, form=0.4, tex='lie', grain=0.16, edge=1, cast=0.3)
    straw = lambda x, y, ang, n, L, s: [e.line([(x + (float(rnd(i, 1, s)) - .5) * 9 * abs(sin(radians(ang))), y + (float(rnd(i, 1, s)) - .5) * 9 * abs(cos(radians(ang)))), (x + cos(radians(ang + (float(rnd(i, 2, s)) - .5) * 60)) * L * (0.6 + .5 * float(rnd(i, 3, s))), y + sin(radians(ang + (float(rnd(i, 2, s)) - .5) * 60)) * L * (0.6 + .5 * float(rnd(i, 3, s))))], 1.5, ('#d8b96a', '#a87c40', '#ecd38c', '#c09448')[i % 4]) for i in range(n)]
    straw(14, 53, 180, 9, 13, 1); straw(86, 54, 0, 9, 13, 2); straw(50, 88, 90, 22, 17, 3)
    C = Ramp('241a2c 463349 71505e 9c7474 c49c8e e8cdb8')          # faded red check
    shirt = e.poly([(38, 42), (62, 42), (74, 47), (89, 47, 1), (88, 60, 1), (72, 60), (66, 64), (69, 90, 1), (60, 87), (52, 92), (44, 87), (32, 91, 1), (35, 64), (28, 60), (12, 60, 1), (11, 46, 1), (27, 46)])
    check = 0.10 * (np.sin(X * 0.9) > 0.3) + 0.10 * (np.sin(Y * 0.9) > 0.3) - 0.10
    e.put(shirt, C, 0.50, soft=5, form=0.34, fall=0.16, tex=(check + 0.05 * e.at(SOFT, X, Y, 6)).astype(np.float32), edge=1, cast=0.5, folds=[([(42, 48), (46, 66), (42, 86)], 1.8, -0.2), ([(60, 50), (57, 68), (61, 85)], 1.8, -0.18), ([(20, 52), (32, 54), (38, 60)], 1.4, -0.14), ([(80, 52), (68, 54), (62, 60)], 1.4, -0.14)])
    e.put(e.poly([(52, 66), (65, 65), (66, 77), (53, 78)], False), NAVY, 0.52, soft=1, form=0.2, tex=0.08 * e.at(FINE, X, Y, 3), edge=0.8, cast=0.3)
    for i in range(4):
        e.line([(53 + i * 3.6, 64.6), (54 + i * 3.6, 67.4)], 0.9, '#ecd8b0'); e.line([(54 + i * 3.6, 76.6), (55 + i * 3.6, 79.2)], 0.9, '#ecd8b0')
    e.put(e.limb([(33, 70, 1.5), (50, 72, 1.7), (68, 70, 1.5)]), STRAW, 0.44, soft=0.8, form=0.4, tex=0.16 * (np.sin(X * 2) > 0), edge=0.9, cast=0.4)
    e.put(e.poly([(39, 40), (35, 28), (41, 18), (59, 18), (65, 28), (61, 40), (56, 45), (44, 45)]), EARTH, 0.72, soft=5, form=0.44, tex=(0.05 * np.sin(X * 2.8) + 0.05 * np.sin(Y * 2.8) + 0.06 * e.at(SOFT, X, Y, 6)).astype(np.float32), edge=1, cast=0.5, folds=[([(43, 44), (46, 39)], 1, -0.2), ([(56, 44), (54, 39)], 1, -0.2)])
    e.put(e.limb([(43, 45, 1.6), (50, 46.6, 1.8), (57, 45, 1.6)]), STRAW, 0.40, soft=0.8, form=0.4, edge=0.9, cast=0.4)
    for x in (43.6, 56):
        e.put(e.ell(x, 31, 2.7, 2.9), SOOT, 0.16, soft=1, form=0.4, edge=0.8, cast=0.3); e.line([(x - 1, 30), (x - 0.6, 30)], 1, '#a8a6a0')
    for i in range(6):
        x = 44 + i * 2.4; e.line([(x, 37.2 + (i % 2) * .5), (x, 40 + (i % 2) * .5)], 0.9, '#4a3028')
    e.line([(43, 38.4), (50, 39.4), (57, 38)], 1, '#4a3028')
    # an old straw hat with a bite out of it
    hat = lambda y: (0.13 * np.sin((np.hypot((X - 50), (Y - y) * 2.4)) * 1.9)).astype(np.float32)
    e.put(e.poly([(37, 21), (40, 8), (50, 4), (60, 8), (63, 21), (50, 24)]), STRAW, 0.60, soft=4, form=0.4, tex=hat(10), edge=1, cast=0.3); e.put(e.poly([(37.4, 15), (50, 18), (62.6, 15), (63, 20), (50, 23), (37, 20)]), WINE, 0.5, soft=1, form=0.3, edge=0.6, cast=0.2)
    e.put(e.poly([(21, 24), (30, 20), (40, 21), (50, 22.4), (60, 21), (70, 20), (79, 24), (74, 27.4, 1), (70, 25, 1), (66, 29), (50, 30.4), (33, 28.6)]), STRAW, 0.56, soft=2, form=0.3, tex=hat(23), edge=1, cast=0.35)
    straw(39, 27, 115, 4, 9, 5); straw(61, 27, 65, 4, 9, 6)
    # the crow
    e.put(e.poly([(78, 46), (77, 40), (82, 36), (90, 38), (99, 46), (91, 47), (85, 49)]), SOOT, 0.40, soft=2.4, form=0.45, tex=0.10 * np.sin((X + Y) * 1.6), edge=1, cast=0.4); e.put(e.ell(80, 36, 4.6, 4.2), SOOT, 0.46, soft=1.6, form=0.45, edge=1, cast=0.3); e.put(e.poly([(76.6, 35), (70, 37.4), (76.6, 38)]), IRON, 0.5, soft=0.8, form=0.4, edge=1, cast=0); e.line([(79, 35), (79.4, 35)], 1.4, '#f4e8c8'); e.line([(84, 48), (84, 52)], 1.1, '#4a4440'); e.line([(87, 48), (87, 52)], 1.1, '#4a4440')
    e.tufts(38, 62, 117, 4, 8, 6)
    return e


THINGS = {'mieu': shrine, 'gieng': well, 'thuyenup': upturned, 'banda': tea_table, 'luoi': net, 'bepthan': stove, 'chuong': coop, 'dongrom0': lambda: haystack(0), 'dongrom1': lambda: haystack(1), 'traunam': buffalo_lying,
          'nha_tranh3': lambda: cottage(3, 2, 'tranh', 1), 'nha_tranh2': lambda: cottage(2, 2, 'tranh', 2), 'nha_ngoi3': lambda: cottage(3, 2, 'ngoi', 3), 'nhachung': lambda: cottage(4, 3, 'chung', 4),
          **{'cot_%s' % k: (lambda k=k: mast(k)) for k in ('khach', 'cuop')}, 'buong_khach4': lambda: cabin(4, 4, 'khach'), 'buong_khach3': lambda: cabin(3, 4, 'khach'), 'buong_cuop3': lambda: cabin(3, 3, 'cuop'),
          'phao': cannon, **{'hu%d%d' % (k, o): (lambda k=k, o=o: jar(k, o)) for k in range(4) for o in (0, 1)}, **{'thungsung%d' % n: (lambda n=n: kegs_(n)) for n in (1, 2, 3)},
          **{'trau%d' % f: (lambda f=f: buffalo(f)) for f in range(4)}, 'xe0': lambda: cart(0), 'xe1': lambda: cart(1), 'banh0': lambda: wheel(0), 'banh1': lambda: wheel(1),
          'bunhin': scarecrow, **{f'toi{k}': (lambda k=k: winch(k)) for k in range(4)}, **{f'xich{k}': (lambda k=k: winch(k, True)) for k in range(4)}, 'caydo0': lambda: fallen(0), 'caydo1': lambda: fallen(1),
          'coc0': lambda: stakes(0), 'coc1': lambda: stakes(1), 'coc2': lambda: stakes(2), 'van1': lambda: stakes('plank'), 'van2': lambda: stakes('nailed'), 'keng': gong, 'lo': brazier,
          'cot': pillar, 'tuong': goldman, 'bep0': lambda: counter(0), 'bep1': lambda: counter(1), 'kho0': lambda: hoard(0), 'kho1': lambda: hoard(1),
          'ke_doc': lambda: shelf(64, 252, 2), 'ke_doc1': lambda: shelf(64, 252, 5), 'ke_ngang': lambda: shelf(128, 132, 4), 'guong0': lambda: mirror(0), 'guong1': lambda: mirror(1),
          'nam0': lambda: shroom(0), 'nam1': lambda: shroom(1), 'leu': tent, 'cong_tru': lambda: gatepost('post'), 'cong_xa': lambda: gatepost('beam'), 'vongda': ring_of_stones,
          **{'sen%d' % k: (lambda k=k: lily(k)) for k in range(3)}, **{'bap%d' % k: (lambda k=k: corn(k)) for k in range(3)}, 'lancan': rail,
          'san_khach': lambda: deck('khach'), 'san_cuop': lambda: deck('cuop'),
          'den0': lambda: lighthouse(0), 'den1': lambda: lighthouse(1), 'cayda': banyan}
