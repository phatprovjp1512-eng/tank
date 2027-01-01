"""Chuyến Bay 07, the island seven years later (dist/landing.js): what stands between the mouth of the tunnel and the hangar.
Same hand as ks.py: 64 pixels are one cell of the floor. Nothing here is aged by explore-art.js, it is drawn old."""
from math import cos, pi, sin

import numpy as np

from bay import *  # noqa: F401,F403
from bay import CHAR, CREAM, HONEY, HULL, JADE, LILAC, ROSE, SEA, SEAT, scrawl, write
from rig import *  # noqa: F401,F403
from rig import BRICK, EARTH, GOLD, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD
from stuff import *  # noqa: F401,F403
from stuff import BARKR, COPPER, GREYW, LEAFD, LEAFR, LIME, REDP, ROCK, Easel, rnd, step
from chat import *  # noqa: F401,F403
from chat import PETAL, RUSTY, across, alu, band, casting, cloth, enamel, glassy, grain, label, panel, rim, rivet, rock, scratch, trunk
from ks import COPPR, GLASS, GRASS, RUST, bottle, feet, lie, sheet, slab, top  # last: stuff.py calls a stain RUST too

DRY = Ramp('2a2a1c 4c4a2a 7a7038 aa9a4c d4c26c f0e29c')           # grass at the end of a long summer
SILK = Ramp('5a4a64 9a8a9c ccbfc0 ece2d4 fbf5e6 ffffff')
FIRE = Ramp('5a1a18 96301e d0562a ee8a3c fbbd62 fee6a4')          # the orange of a parachute, and of everything that wants to be found
YELL = Ramp('4a2c14 86551c c48a26 eab93a fbdc68 fff2b0')          # machines of an airfield


def rivets(e, pts, r=1.5):
    for x, y in pts: rivet(e, x, y, r=r)


def patch(e, pts, R, l, clip, seed=0):
    """A sheet of metal from somewhere else, riveted on: its own paint, its own scratches, a shadow where it overlaps."""
    q = e.poly(pts, False); e.wash(e.cut(e.poly([(x + 1.2, y + 1.8) for x, y in pts], False), clip, True), '#120e1c', 0.45, 0.8)
    m = e.put(q, R, l, soft=0.8, form=0.2, tex=(0.07 * e.at(SOFT, e.X + seed * 9, e.Y, 7) + 0.05 * e.at(FINE, e.X, e.Y * 0.4 + seed, 3)).astype(np.float32), edge=0.95, cast=0.35, clip=clip); e.wash(e.blot(rim(e, m, 2), 0.34, 4, seed), '#e6e0d4', 0.4, 0.3, m); scratch(e, m, 3, seed, '#fff6e0', 0.35)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        n = max(1, int(((x1 - x0) ** 2 + (y1 - y0) ** 2) ** .5 / 9))
        cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
        for i in range(n): x, y = x0 + (x1 - x0) * (i + .5) / n, y0 + (y1 - y0) * (i + .5) / n; e.put(e.ell(x + (cx - x) * .1, y + (cy - y) * .1, 1.2, 1.2), STEEL, 0.7, soft=0.4, form=0.4, edge=0.8, cast=0.2, clip=clip)
    return m


def prop(e, x, y, r, a=0.5):
    for k in range(3):
        t = a + k * 2 * pi / 3; X, Y = x + r * cos(t), y + r * sin(t) * .96; nx, ny = -sin(t), cos(t); d = (e.X - x) * nx + (e.Y - y) * ny; w = (e.X - x) * cos(t) + (e.Y - y) * sin(t)
        m = e.poly([(x + nx * 3, y + ny * 3), (x + (X - x) * .5 + nx * 6.4, y + (Y - y) * .5 + ny * 6.4), (X + nx * 3, Y + ny * 3), (X - nx * 2, Y - ny * 2), (x + (X - x) * .5 - nx * 2.6, y + (Y - y) * .5 - ny * 2.6), (x - nx * 3, y - ny * 3)])
        e.put(m, WOOD, 0.34, soft=0.9, form=0.3, tex=(-0.05 * d + 0.12 * (np.sin(d * 2.4 + 0.5 * np.sin(w * .2)) > 0.2)).astype(np.float32), edge=1, cast=0.5)
        e.put(e.cut(m, e.mask(w > r * .82), True), YELL, 0.56, soft=0.6, form=0.2, tex=(-0.05 * d).astype(np.float32), edge=0.7, cast=0); e.line([(x + cos(t) * r * .2 + nx * 1, y + sin(t) * r * .2 + ny * 1), (x + cos(t) * r * .8 + nx * 4, y + sin(t) * r * .8 + ny * 4)], 0.8, '#e8c090', 0.4, m)
    u = np.hypot(e.X - x + 2.4, e.Y - y + 2.6) / 8; e.put(e.ell(x, y, 8, 8), REDP, 0.64, soft=0.8, form=0.2, tex=(0.16 - 0.34 * u + 0.05 * e.at(FINE, e.X, e.Y, 3)).astype(np.float32), edge=1, cast=0.6); e.put(e.ell(x, y, 2.4, 2.4), IRON, 0.5, soft=0.5, form=0.5, edge=1, cast=0.2); e.px(x - 3, y - 4, '#ffe0c8')


def rebuilt():
    """Flight 07 put together again, seen from in front: no two sheets of its skin are the same, and it stands on blocks."""
    e = Easel(470, 236); X, Y = e.X, e.Y; e.lies([(40, 206), (235, 196), (430, 206), (440, 220), (235, 231), (30, 220)])
    # tail behind, wings to both sides
    alu(e, e.poly([(226, 66), (229, 4, 1), (241, 4, 1), (244, 66)], False), 0.40, 3, 60, tex=(0.05 * e.at(FINE, X, Y * .4, 3) - 0.24 * (np.abs(X - 238) < 0.6)).astype(np.float32))
    alu(e, e.poly([(168, 52), (300, 52), (304, 60), (164, 60)]), 0.38, 4, 22)
    for s in (-1, 1):
        f = lambda x: 235 + s * x
        w = alu(e, e.poly([(f(40), 132), (f(222), 112), (f(231), 118), (f(228), 126), (f(40), 158)]), 0.56 if s < 0 else 0.48, 5 + s, 31, more=0.20 * (np.clip((134 - 0.075 * np.abs(X - 235) * 1.0 - Y) / 14, -1, 1)))
        if s < 0: patch(e, [(f(150), 112), (f(196), 110), (f(196), 132), (f(150), 136)], REDP, 0.48, w, 1); patch(e, [(f(74), 124), (f(98), 122), (f(98), 158), (f(74), 158)], TEAL, 0.48, w, 2)
        else: patch(e, [(f(168), 108), (f(206), 106), (f(206), 132), (f(168), 134)], OCHRE, 0.50, w, 3); patch(e, [(f(60), 124), (f(90), 122), (f(90), 158), (f(60), 158)], HULL, 0.72, w, 4)
        e.put(e.ell(f(228), 118, 3.8, 3.8), IRON, 0.4, soft=0.6, form=0.4, edge=1); e.wash(e.ell(f(228), 118, 2.6, 2.6), '#58c47c' if s < 0 else '#e2503c', 1, 0.3); e.px(f(228) - 1, 117, '#ffffff')
        # the engine, a cowling round a dark mouth
        a = np.arctan2(Y - 138, X - f(118)); q = np.hypot(X - f(118), (Y - 138) * 29 / 28)
        alu(e, e.ell(f(118), 138, 29, 28), 0.50 if s < 0 else 0.44, 7, 400, more=0.24 * np.cos(a + 2.2) + 0.18 * band(q, 27, 1.6) - 0.26 * (np.abs(((a * 57.3 + 360) % 45) - 22) < 0.9)); rivets(e, [(f(118) + 25.6 * cos(k * pi / 8 + .2), 138 + 24.6 * sin(k * pi / 8 + .2)) for k in range(16)], 1.1)
        e.put(e.ell(f(118), 138, 21.6, 20.6), SOOT, 0.10, soft=2, form=-0.2, edge=1, cast=0)
        for k in range(9):                                                          # cylinders with their fins
            t = k * 2 * pi / 9; m = e.limb([(f(118) + 8 * cos(t), 138 + 8 * sin(t), 2.6), (f(118) + 18 * cos(t), 138 + 17 * sin(t), 3.2)]); e.put(m, STEEL, 0.40, soft=0.6, form=0.3, tex=(0.22 * np.sign(np.sin(q * 3.1))).astype(np.float32), edge=0.9, cast=0.3)
        casting(e, e.ell(f(118), 138, 9.5, 9), 0.40, seed=2); e.wash(e.cut(e.ell(f(118), 138, 21, 20), e.mask(Y < 126), True), '#06040a', 0.55, 2); prop(e, f(118), 138, 45, 0.3 if s < 0 else 1.1); e.streak(f(118) + 9, 160, 14, 5, '#1a1218', 0.6, w, 3)
        # what it stands on, since the wheels are up
        for k in range(3): slab(e, f(84) - 20 + (k % 2) * 3, 176 + k * 14, 40, 13, WOOD, 0.46 + 0.05 * (k % 2), True)
    # body: a big round nose with two windows like eyes
    u, v = (X - 235) / 76, (Y - 120) / 80; r = np.hypot(u, v); b = e.ell(235, 120, 76, 80); n = np.sqrt(np.clip(1 - r * r, 0, 1)); lit = -0.45 * u - 0.55 * v + 0.62 * n
    a = np.arctan2(v, u) * 57.3 + 360; seam = (np.abs((a % 30) - 15) < 1.6 / np.maximum(r, .2)) & (r > 0.46) | (np.abs(r - 0.46) < 0.008) | (np.abs(r - 0.80) < 0.008); sheet_ = rnd(np.floor((a + 15) / 30), np.where(r > .8, 2, np.where(r > .46, 1, 0)), 3)
    e.put(b, HULL, 0.56, soft=1.4, form=0.1, fall=0, tex=(0.52 * (lit - 0.42) + 0.10 * (sheet_ - .5) - 0.26 * seam + 0.04 * e.at(FINE, X * .5, Y, 3) + 0.05 * e.at(SOFT, X, Y, 13)).astype(np.float32), edge=1, cast=0.6)
    for k in range(36): t = k * pi / 18 + .06; q = 0.77; x, y = 235 + 76 * q * cos(t), 120 + 80 * q * sin(t); rivets(e, [(x, y)], 1.0)
    st = e.cut(e.mask((Y > 128 + 7 * u * u * -1) & (Y < 153 - 9 * u * u)), b, True); e.put(st, REDP, 0.44, soft=0.6, form=0.06, fall=0, tex=(0.44 * (lit - 0.42) - 0.16 * seam + 0.06 * e.at(FINE, X * .4, Y, 3)).astype(np.float32), edge=0.3, cast=0); g = e.blot(st, 0.12, 5, 4); e.put(g, HULL, 0.52, soft=0.4, form=0.1, tex=(0.44 * (lit - 0.42)).astype(np.float32), edge=0.2, cast=0)
    patch(e, [(166, 84), (198, 74), (204, 112), (166, 118)], TEAL, 0.50, b, 5); patch(e, [(262, 158), (300, 154), (296, 190), (262, 194)], OCHRE, 0.46, b, 6); patch(e, [(196, 160), (232, 160), (232, 198), (198, 190)], REDP, 0.40, b, 7)
    patch(e, [(274, 88), (306, 96), (306, 124), (274, 124)], HULL, 0.70, b, 8); patch(e, [(214, 44), (252, 44), (256, 62), (210, 62)], WOOD, 0.5, b, 9)
    for s in (-1, 1):
        q = [(235 + s * 5, 72), (235 + s * 52, 78), (235 + s * 60, 104), (235 + s * 6, 104)]
        fr = casting(e, e.poly([(235 + s * 2, 68), (235 + s * 55, 74), (235 + s * 65, 108), (235 + s * 2, 108)], False), 0.34, seed=3 + s, worn=0.3); glassy(e, e.poly(q if s > 0 else q[::-1], False), GLASS, 0.42, 0.9, s, 0.42); rivets(e, [(235 + s * x, y) for x, y in ((3.6, 70), (28, 72.4), (53, 75.4), (62, 106), (34, 106.4), (4, 106))], 1.0)
    for s in (-1, 1): e.line([(235 + s * 12, 104), (235 + s * 30, 84)], 1.8, '#1b1e2a'); e.line([(235 + s * 24, 90), (235 + s * 40, 80)], 1.3, '#3a4054')                       # wipers
    # what a child would paint on it: he has painted it from her drawings
    e.wash(e.ell(210, 140, 12, 12), '#f6cf58', 1, 0.3, b); e.wash(e.ell(207, 136, 6, 5), '#ffe88a', 0.6, 1.4, b)
    for k in range(8): t = k * pi / 4; e.line([(210 + 15 * cos(t), 140 + 15 * sin(t)), (210 + 20 * cos(t), 140 + 20 * sin(t))], 2.4, '#f6cf58')
    for x in (206, 214): e.wash(e.ell(x, 138, 1.6, 1.8), '#5a2a1c', 1, 0.2)
    e.line([(205, 143), (210, 146), (215, 143)], 1.4, '#5a2a1c')
    e.line([(240, 146), (248, 152), (268, 152), (276, 146), (240, 146)], 2.4, '#fff3dc'); e.line([(258, 146), (258, 131), (270, 142), (258, 142)], 2.2, '#fff3dc')
    write(e, 236, 177, '07', 24, '#3a1c1c', 0.5); write(e, 235, 176, '07', 24, '#fff3dc', 0.95)
    e.put(e.ell(235, 118, 9, 9), IRON, 0.46, soft=0.9, form=0.5, tex=(0.07 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.5); e.put(e.ell(235, 118, 6, 6), GLASS, 0.6, soft=0.8, form=0.4, edge=1, cast=0); e.wash(e.ell(235, 118, 2.6, 2.6), '#ffe9a8', 1, 0.6); e.px(232, 115, '#ffffff', 2, 1)
    for k in range(3): slab(e, 208 + (k % 2) * 4, 192 + k * 11, 54, 11, WOOD, 0.44 + 0.05 * (k % 2), True)
    return e


def hangar(shut=1):
    """Two leaves of corrugated iron, a chain through the handles."""
    e = Easel(260, 136); X, Y = e.X, e.Y; casting(e, e.rect(2, 2, 256, 134), 0.30, seed=3, worn=0.1)
    for x in (12, 131):
        R, l = (RUST, 0.44) if x > 100 else (HULL, 0.48); w = (X - x) * 2 * pi / 9 + 0.5 * np.exp(-((Y - 100) / 14) ** 2 - ((X - x - 84) / 12) ** 2); m = e.rect(x, 18, 117, 118); lap = (Y - 18) % 40
        e.put(m, R, l, soft=0.8, form=0.04, fall=0.14, tex=(0.19 * np.cos(w + 0.7) + 0.10 * (np.cos(w + 0.7) > 0.93) - 0.28 * (lap < 1) + 0.08 * ((lap > 1) & (lap < 2)) + 0.10 * e.at(SOFT, X, Y * 0.6, 9) + 0.05 * e.at(FINE, X, Y * 0.3, 3)).astype(np.float32), edge=1, cast=0.3)
        for k in range(13): [e.px(x + 4.6 + k * 9, y, '#2a2028') for y in (23, 60, 101)]
        q = e.blot(m, 0.16 if x < 100 else 0.20, 8, x); e.put(q, RUSTY if x < 100 else RUST, 0.40 if x < 100 else 0.28, soft=0.4, form=0.1, fall=0, tex=(0.16 * np.cos(w + 0.7) + 0.12 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0, cast=0); e.wash(e.rect(x, 18, 117, 12), '#0c0a14', 0.5, 3, m)
        for y in (62, 124): casting(e, e.rect(x, y, 117, 8), 0.44, seed=x + y, form=0.35); rivets(e, [(x + 8 + k * 20, y + 4) for k in range(6)]); [e.streak(x + 8 + k * 20, y + 8, 12, 3, '#6a3420', 0.5, m, k + x) for k in (0, 2, 3, 5)]
    t = e.at(FINE, X, Y, 3); w = np.cos(X * 2 * pi / 9)
    for x, c in ((70, '0'), (190, '7')): write(e, x, 97, c, 44, '#f0e4b0', 0.82)
    e.wash(e.mask((t > 0.66) & (Y > 74) & (Y < 120) & ((np.abs(X - 70) < 20))), '#8a98ac', 0.8, 0.1); e.wash(e.mask((t > 0.66) & (Y > 74) & (Y < 120) & ((np.abs(X - 190) < 20))), '#8a4a2a', 0.8, 0.1)
    casting(e, e.rect(4, 4, 252, 15), 0.48, seed=8, form=0.35); rivets(e, [(x, 11.6) for x in (10, 50, 210, 250)]); write(e, 130, 11.6, 'NHÀ CHỨA MÁY BAY', 9, '#f0e4b0')
    if shut:
        for s in (-1, 1): e.put(e.limb([(130 + s * 8, 69, 2.6), (130 + s * 15, 72, 2.6), (130 + s * 15, 86, 2.6), (130 + s * 8, 89, 2.6)]), STEEL, 0.54, soft=0.8, form=0.6, edge=1, cast=0.6); rivets(e, [(130 + s * 8, 69), (130 + s * 8, 89)])
        for k in range(8):
            x = 112 + k * 5.2; y = 79 + 9 * sin(k / 7 * pi)
            if k % 2: e.put(e.limb([(x - 3.4, y, 1.6), (x + 3.4, y, 1.6)]), STEEL, 0.60, soft=0.6, form=0.6, edge=1, cast=0.5)
            else: e.put(e.ell(x, y, 4.4, 3.2), STEEL, 0.50, soft=0.6, form=0.6, edge=1, cast=0.5); e.put(e.ell(x, y, 2.2, 1.2), SOOT, 0.16, soft=0.4, edge=0.7, cast=0)
        e.line([(125, 92), (125, 87), (130, 84), (135, 87), (135, 92)], 2, '#aab6c4'); b = e.put(e.poly([(121, 91, 1), (139, 91, 1), (139, 103), (135, 108), (125, 108), (121, 103)]), GOLD, 0.48, soft=0.9, form=0.35, tex=(0.07 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.6); e.line([(122.6, 92.6), (137, 92.6)], 0.9, '#fff0b0', 0.8, b); e.put(e.ell(130, 98, 2, 2), SOOT, 0.06, soft=0.4, edge=0.7, cast=0); e.line([(130, 98), (130, 103)], 1.6, '#1b171d')
    return e


def still():
    """What the scent comes from: a copper pot on a fire that has not gone out, a coil in a tub of cold water, twenty bottles a month."""
    e = Easel(126, 128); lie(e, 126, 116); X, Y = e.X, e.Y
    for x, r in ((14, 9), (34, 10), (56, 10), (72, 8)): rock(e, x, 112, r, r * .74, 0.44 + 0.05 * (x % 3), x)
    for x in (26, 46): log_ = e.limb([(x - 9, 111, 3), (x + 13, 105, 2.4)]); e.put(log_, BARKR, 0.34, soft=0.9, form=0.3, tex=grain(e, False, x, a=0.2), edge=1, cast=0.3)
    for x, h, c in ((28, 17, '#e8501c'), (42, 23, '#ff8a2c'), (56, 16, '#e8501c'), (35, 13, '#ffc24a'), (47, 14, '#ffd76a')): e.wash(e.poly([(x - 7, 109), (x - 3.4, 109 - h * .5), (x + 1, 109 - h, 1), (x + 4, 109 - h * .46), (x + 7, 109)]), c, 0.95, 0.5)
    b = e.poly([(10, 72), (14, 54), (28, 43), (56, 43), (70, 54), (74, 72), (69, 90), (58, 97), (26, 97), (15, 90)]); u = across(e, 9, 75); v = (Y - 70) / 28; d = np.hypot((X - 30) / 30, (Y - 60) / 26)
    e.put(b, COPPR, 0.48, soft=1.4, form=0.12, fall=0.10, tex=(e.round_(u, 0.40) - 0.10 * v + 0.07 * e.cobble(X, Y, 4.4, 2, 0.3, 0.34, 0.34) + 0.20 * np.exp(-((d - 0.2) / 0.16) ** 2)).astype(np.float32), edge=1, cast=0.55)        # beaten copper: every blow of the hammer left a small flat
    e.wash(e.blot(b, 0.24, 8, 5), '#4f9a86', 0.55, 0.7, b); e.wash(e.cut(b, e.mask(Y > 86), True), '#140a0c', 0.66, 3); e.wash(e.ell(42, 95, 24, 4), '#ff7a2c', 0.5, 1.6, b)
    s = e.put(e.mask((np.abs(Y - 66 - 4 * np.sqrt(np.clip(1 - u * u, 0, 1))) < 3) & (np.abs(u) < 0.99)), GOLD, 0.44, soft=0.7, form=0.4, tex=e.round_(u, 0.34), edge=1, cast=0.45); rivets(e, [(42 + 33 * sin(k * .36), 66 + 4 * cos(k * .36)) for k in range(-3, 4)], 1.2)
    c = e.poly([(26, 46), (29, 28), (55, 28), (58, 46), (42, 49)]); e.put(c, COPPR, 0.54, soft=1, form=0.14, tex=(e.round_(across(e, 26, 58), 0.40) + 0.06 * e.cobble(X, Y, 4, 3, 0.3, 0.34, 0.34)).astype(np.float32), edge=1, cast=0.5); e.wash(e.blot(c, 0.16, 6, 8), '#4f9a86', 0.55, 0.6, c)
    p = e.limb([(42, 30, 9), (44, 13, 6), (66, 8, 4.4), (90, 18, 4), (99, 34, 3.6)]); e.put(p, COPPR, 0.56, soft=1.5, form=0.6, tex=(0.06 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.5); e.line([(41, 26), (43, 11), (64, 5.4), (86, 12)], 1.2, '#ffe0a8', 0.7, p); e.wash(e.blot(p, 0.14, 5, 3), '#4f9a86', 0.5, 0.5, p)
    for q, r in (((34, 27.4), (51, 27.4)), ((66, 3.6), (65, 12.8))): e.put(e.limb([(*q, 1.6), (*r, 1.6)]), GOLD, 0.56, soft=0.5, form=0.5, edge=1, cast=0.4)
    for k in range(3): y = 50 - k * 5; e.put(e.mask((np.abs(np.hypot((X - 100) / 10.5, (Y - y) / 3.6) - 0.88) < 0.24)), COPPR, 0.56, soft=0.6, form=0.6, edge=1, cast=0.3)
    u2 = across(e, 82, 118); t = e.poly([(82, 54, 1), (118, 54, 1), (116, 100), (110, 102.6), (90, 102.6), (84, 100)]); e.put(t, WOOD, 0.44, soft=1, form=0.1, tex=(e.boards(np.arcsin(u2) * 20 + 40, Y, 6.4, 5, vary=0.07) + e.round_(u2, 0.30)).astype(np.float32), edge=1, cast=0.5)
    for y in (62, 90): e.put(e.mask((np.abs(Y - y - 2.4 * np.sqrt(np.clip(1 - u2 * u2, 0, 1))) < 2.1) & (np.abs(u2) < 1)), IRON, 0.5, soft=0.5, form=0.4, tex=(e.round_(u2, 0.3) + 0.07 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.5); rivet(e, 96, y + 2.2, r=1.1)
    w = e.ell(100, 54, 18, 5); e.put(w, WOOD, 0.56, soft=0.6, form=0.3, edge=1, cast=0); i = e.ell(100, 54, 15.6, 3.8); e.put(i, SEA, 0.40, soft=0.8, form=-0.2, edge=0.8, cast=0); e.wash(e.poly([(88, 54), (96, 51), (104, 51), (95, 55)]), '#c8ecf6', 0.8, 0.4, i); e.put(e.cut(e.mask((np.abs(np.hypot((X - 100) / 10.5, (Y - 52) / 3.6) - 0.88) < 0.2)), e.mask(Y < 53), True), COPPR, 0.54, soft=0.5, form=0.5, edge=0.8, cast=0)
    e.put(e.limb([(85, 82, 2.6), (77, 84, 2.4), (76, 91, 2)]), COPPR, 0.56, soft=0.8, form=0.6, edge=1, cast=0.4); bottle(e, 76, 115, 20, GLASS, 0.72); bottle(e, 89, 119, 18, GLASS, 0.66); bottle(e, 111, 120, 18, GLASS, 0.70); e.px(76, 93, '#dff4fa', 1, 2); return e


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
    """The antenna, made of what the sea brought: driftwood legs lashed with rope, a dish out of a wing flap."""
    e = Easel(96, 232); X, Y = e.X, e.Y; e.lies([(10, 214), (48, 208), (88, 214), (88, 222), (48, 228), (8, 222)])
    for k in range(6):
        y = 204 - k * 27; q, q2 = (220 - y) / 204, (220 - y + 27) / 204; e.line([(18 + 24 * q, y), (78 - 24 * q2, y - 27)], 2.8, '#2c1612'); e.line([(18 + 24 * q, y), (78 - 24 * q2, y - 27)], 1.4, '#a8622e')
    for x0, x1 in ((18, 42), (78, 54)): c = x0 + (x1 - x0) * (220 - Y) / 204; m = e.limb([(x0, 220, 4), (x1, 16, 2.6)]); e.put(m, RUST, 0.44, soft=0.7, form=0.12, tex=(e.round_((X - c) / 3.6, 0.36) + 0.10 * e.at(FINE, X, Y * .4, 3)).astype(np.float32), edge=1, cast=0.4); e.wash(e.blot(m, 0.2, 6, int(x0)), '#3a1a12', 0.5, 0.5, m); e.wash(e.cut(m, e.mask(Y > 196), True), '#e8e0cc', 0.28, 3)
    for k in range(7):
        y = 204 - k * 27; q = (220 - y) / 204; a, b = 18 + 24 * q, 78 - 24 * q; e.put(e.limb([(a, y, 2.1), (b, y - 1, 2.1)]), RUST, 0.52, soft=0.6, form=0.5, tex=(0.10 * e.at(FINE, X * .4, Y, 3)).astype(np.float32), edge=1, cast=0.5)
        for x in (a, b): e.put(e.rect(x - 3.6, y - 3.6, 7.2, 6.6), STRAW, 0.48, soft=0.5, form=0.3, tex=(0.2 * np.sign(np.sin((X * .4 + Y) * 2.6))).astype(np.float32), edge=1, cast=0.4)
    e.put(e.limb([(48, 18, 2), (48, 4, 1.4)]), STEEL, 0.56, soft=0.6, form=0.5, edge=1); e.wash(e.ell(48, 5, 5.4, 5.4), '#ff5a3c', 0.4, 1.6); e.wash(e.ell(48, 5, 3, 3), '#ff6a4c', 1, 0.3); e.px(47, 4, '#fff0e0')
    for y, w in ((34, 30), (52, 24)): e.put(e.limb([(48 - w, y, 1.8), (48 + w, y, 1.8)]), STEEL, 0.52, soft=0.6, form=0.6, edge=1, cast=0.4); [e.line([(48 + s * i * w / 3, y - 4), (48 + s * i * w / 3, y + 4)], 1.4, '#7c8ea2') for s in (-1, 1) for i in (2, 3)]
    d = e.poly([(56, 92), (70, 84), (84, 88), (87, 100), (76, 111), (62, 109)]); alu(e, d, 0.60, 4, 400, more=0.30 * (0.5 - np.hypot(X - 66, Y - 92) / 22)); e.put(e.ell(72, 98, 9, 7), HULL, 0.42, soft=0.9, form=-0.4, edge=0.5, cast=0); e.line([(72, 98), (80, 92)], 1.4, '#3a4054'); rivet(e, 80, 92, GOLD, 0.6, 1.6); rivets(e, [(60, 94), (70, 87), (82, 91), (84, 100), (75, 108), (64, 107)], 1.0)
    e.tufts(8, 28, 221, 3, 6, 6); e.tufts(68, 90, 221, 4, 6, 6); return e


def tarp():
    """Something very large under a sheet: canvas pulled over hard shapes, held down by rope and stones."""
    e = Easel(382, 150); e.lies([(6, 128), (190, 116), (376, 128), (380, 140), (190, 147), (2, 140)]); X, Y = e.X, e.Y
    tops = [(6, 130), (20, 80), (50, 44), (96, 33), (142, 42), (190, 27), (244, 42), (300, 31), (342, 48), (366, 82), (376, 130)]; feet_ = [(376, 130)] + [(376 - 23 * i, 134 + (4 if i % 2 else -2)) for i in range(1, 16)] + [(6, 130)]; m = e.poly(tops + feet_[1:-1])
    t = 0.045 * np.sin(X * 2.9) * np.sin(Y * 2.9) + 0.06 * e.at(SOFT, X, Y, 12); edge = np.interp(X, [p[0] for p in tops], [p[1] for p in tops]); q = np.clip((Y - edge) / np.maximum(1, 134 - edge), 0, 1)
    for i, (a, b) in enumerate(((50, 30), (50, 62), (96, 92), (96, 128), (142, 150), (190, 176), (190, 214), (244, 250), (300, 282), (300, 322), (342, 352))):      # the cloth falls from each high point in two or three long folds
        c = a + (b - a) * q ** 0.8; w = 3 + 9 * q; d = (X - c) / w; t = t + 0.24 * np.sin(np.clip(q * 1.1, 0, 1) * pi * .86) * (np.exp(-(d + .7) ** 2 * 2.6) - 1.2 * np.exp(-(d - .5) ** 2 * 3))
    t = t + 0.20 * (0.34 - q) + 0.12 * np.exp(-(q / 0.06) ** 2)
    e.put(m, GREYW, 0.46, soft=1.6, form=0.16, fall=0, tex=t.astype(np.float32), edge=1, cast=0.5); e.wash(e.blot(m, 0.18, 14, 4), '#4a4636', 0.34, 2, m); e.wash(e.cut(m, e.mask(Y > 124), True), '#2a2418', 0.5, 4); e.line([(x, y - 3.4) for x, y in feet_[::-1]], 1, '#e0d0a8', 0.5, m)
    for (a, b), lift in ((((20, 76), (364, 86)), 14), (((11, 112), (372, 114)), 11)):
        y = lambda x: a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) - lift * sin((x - a[0]) / (b[0] - a[0]) * pi) + 1.5 * sin(x * .09)
        P = [(x, y(x)) for x in range(a[0], b[0] + 1, 6)]; e.wash(e.limb([(x, z + 3.4, 2.4) for x, z in P]), '#120e14', 0.5, 1, m); e.put(e.limb([(x, z, 1.9) for x, z in P]), STRAW, 0.52, soft=0.6, form=0.5, tex=(0.2 * np.sign(np.sin((X + Y) * 1.7))).astype(np.float32), edge=1, cast=0.3, clip=m)
    for pts, R, s in (([(128, 74), (160, 70), (164, 100), (132, 104)], TEAL, 2), ([(280, 80), (304, 82), (302, 106), (278, 104)], WINE, 5)):
        c = cloth(e, e.poly(pts, False), R, 0.44, s, 0.07); cx, cy = sum(p[0] for p in pts) / 4, sum(p[1] for p in pts) / 4
        for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
            for i in range(6): f = (i + .5) / 6; x, y = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f; e.line([(x + (x - cx) * .08, y + (y - cy) * .08), (x - (x - cx) * .14, y - (y - cy) * .14)], 1, '#e8d8a8', 0.9)
    for i, (x, y) in enumerate(((18, 134), (112, 139), (214, 141), (312, 138), (366, 133))): rock(e, x, y, 11, 7.4, 0.5, i + 20, 0.1)
    return e


def chutes(k):
    """Five parachutes, folded as they are folded in a store, each with its number. 9 and 10 share one cord."""
    e = Easel(190, 84); X, Y = e.X, e.Y; lie(e, 190, 70); slab(e, 3, 58, 184, 12, WOOD, 0.42, True); top(e, 1, 46, 188, 13, WOOD, 0.58, True)
    for i in range(5):
        n = k * 5 + i + 1; x = 5 + i * 36.6; R, Q = ((FIRE, SILK), (SILK, FIRE), (TEAL, SILK), (SILK, SEA))[(n * 3) % 4]
        for j in range(3):                                                          # silk: many thin folds lying on each other, a shine that follows them
            y = 44 - j * 11; s = 1.2 * sin(n * 1.7 + j); m = e.poly([(x + j + 1, y + 1), (x + 9, y - .6 + s * .5), (x + 24, y - .4), (x + 33 - j, y + 1), (x + 34.4 - j, y + 6), (x + 33 - j, y + 11), (x + 17, y + 11.6), (x + j + 1, y + 11), (x + j - .4, y + 6)])
            w = Y - y + 1.1 * np.sin((X - x) * .22 + n + j); f = (w % 2.9) / 2.9; e.put(m, (R, Q, R)[j], 0.56 + 0.03 * j, soft=1, form=0.2, tex=(0.24 * (0.46 - f) - 0.16 * (f > 0.84) - 0.16 * np.exp(-((X - x - 17) / 4) ** 2) + 0.10 * band((X - x) / 34, 0.24, 0.10)).astype(np.float32), edge=1, cast=0.5)
        e.put(e.rect(x + 14.4, 20, 5.2, 36), LEATH, 0.46, soft=0.6, form=0.3, tex=(0.07 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0.95, cast=0.5); [e.px(x + 15 + d, y, '#d8a870') for y in range(22, 55, 3) for d in (0, 3)]; e.put(e.poly([(x + 12.4, 21.6), (x + 21.6, 21.6), (x + 21.6, 27), (x + 12.4, 27)], False), STEEL, 0.58, soft=0.5, form=0.5, edge=1, cast=0.4); e.put(e.rect(x + 14.8, 23, 4.4, 2.4), SOOT, 0.2, soft=0.4, edge=0.6, cast=0)
        e.put(e.rect(x + 8, 34, 18, 14), PAPER, 0.84, soft=0.5, form=0.1, tex=(0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.5); write(e, x + 17, 41.4, str(n), 10.5, '#7a2e24'); e.px(x + 17, 35, '#c8a050')
    if k == 1: e.line([(5 + 3 * 36.6 + 17, 22), (5 + 3 * 36.6 + 26, 10), (5 + 4 * 36.6 + 8, 9), (5 + 4 * 36.6 + 17, 22)], 4, '#6a5a5a'); e.line([(5 + 3 * 36.6 + 17, 22), (5 + 3 * 36.6 + 26, 10), (5 + 4 * 36.6 + 8, 9), (5 + 4 * 36.6 + 17, 22)], 2.6, '#f6eedc'); e.put(e.ell(5 + 3.5 * 36.6 + 17, 9, 5, 4), SILK, 0.64, soft=0.8, form=0.5, tex=(0.16 * np.sign(np.sin((X + Y) * 1.6))).astype(np.float32), edge=1, cast=0.4)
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
    e = Easel(62, 64); X, Y = e.X, e.Y; lie(e, 62, 52); e.put(e.rect(8, 18, 46, 10), SOOT, 0.16, soft=2, form=0, edge=1, cast=0)
    for i in range(6): x = 11 + i * 7; y = 5 + (i % 2) * 3; m = e.rect(x, y, 6, 26); e.put(m, FIRE, 0.44, soft=0.6, form=0.1, tex=e.round_(across(e, x, x + 6), 0.42), edge=1, cast=0.35); e.put(e.rect(x, y, 6, 4.4), CREAM, 0.70, soft=0.5, form=0.1, tex=e.round_(across(e, x, x + 6), 0.3), edge=0.8, cast=0); e.line([(x, y + 9), (x + 6, y + 9)], 1, '#5a1a18', 0.7, m); e.line([(x + 3, y), (x + 4, y - 2.6)], 1, '#3a2a28')
    slab(e, 4, 24, 54, 28, WOOD, 0.44, True); e.wash(e.rect(4, 24, 54, 2), '#f0c890', 0.4, 0.4); [rivet(e, x, y, IRON, 0.5, 1.2) for x in (7, 55) for y in (28, 49)]; label(e, 9, 33, 44, 12); e.put(e.rect(9.6, 33.6, 42.8, 10.8), PAPER, 0.78, soft=0.5, form=0.05, edge=0.2, cast=0); write(e, 31, 39, 'PHÁO SÁNG', 6.6, '#7a2e24'); return e


def wheels():
    e = Easel(62, 74); X, Y = e.X, e.Y; lie(e, 62, 62)
    for x, y, r in ((40, 38, 19), (20, 48, 17)):
        a = np.arctan2(Y - y, X - x); q = np.hypot(X - x, Y - y) / r; lit = 0.5 * np.cos(a + 2.25)
        e.put(e.ell(x, y, r, r), SOOT, 0.40, soft=0.9, form=0.14, tex=(0.22 * lit + 0.16 * band(q, .80, .09) - 0.24 * ((q > .9) & (np.sin(a * 26) > 0.1)) + 0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.55); e.wash(e.cut(e.ell(x, y, r, r), e.mask(Y > y + r * .6), True), '#6a5a44', 0.45, 1.2)
        e.put(e.ell(x, y, r * .60, r * .60), STEEL, 0.34, soft=0.8, form=-0.3, edge=1, cast=0); e.put(e.ell(x, y, r * .52, r * .52), HULL, 0.56, soft=0.8, form=0.2, tex=(0.26 * lit + 0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0.9, cast=0.3); e.wash(e.blot(e.ell(x, y, r * .52, r * .52), 0.2, 4, int(x)), '#7a3c22', 0.55, 0.4); e.put(e.ell(x, y, r * .2, r * .2), SOOT, 0.2, soft=0.6, edge=1, cast=0.3); rivets(e, [(x + r * .36 * cos(k * 1.26), y + r * .36 * sin(k * 1.26)) for k in range(5)], 1.3)
    return e


def wing():
    """One wing on trestles, half of it still bones."""
    e = Easel(190, 88); X, Y = e.X, e.Y; lie(e, 190, 76)
    for x in (30, 146):
        for q in (-1, 1): e.put(e.limb([(x, 40, 2.8), (x + q * 10, 79, 2.8)]), WOOD, 0.46 - 0.05 * q, soft=0.9, form=0.35, tex=grain(e, True, x + q, a=0.2), edge=1, cast=0.4)
        e.put(e.rect(x - 7, 62, 14, 3.6), WOOD, 0.5, soft=0.6, form=0.3, edge=1, cast=0.3)
    m = alu(e, e.poly([(4, 40), (30, 16), (150, 8), (186, 18), (184, 30), (120, 50), (20, 56)]), 0.54, 3, 33, more=0.26 * np.clip((32 - 0.07 * X - Y) / 20, -1, 1) * 1.0); hole = e.poly([(104, 14), (150, 11), (182, 20), (178, 29), (122, 44), (106, 44)], False); e.put(hole, SOOT, 0.10, soft=2, form=-0.2, edge=1, cast=0)
    for x in (112, 126, 140, 154, 168): e.put(e.limb([(x, 11, 1.8), (x - 4, 45, 1.8)]), WOOD, 0.58, soft=0.5, form=0.4, edge=0.9, cast=0.4, clip=hole)
    for p, l in (([(104, 29, 1.7), (181, 22, 1.5)], .50), ([(104, 40, 1.4), (150, 34, 1.3)], .44)): e.put(e.limb(p), WOOD, l, soft=0.5, form=0.4, edge=0.9, cast=0.4, clip=hole)
    for x in (112, 126, 140, 154, 168): e.px(x - 2, 28 - (x - 104) * .09, '#f0d8a0')
    patch(e, [(40, 18), (74, 15), (72, 50), (38, 53)], REDP, 0.46, m, 1); return e


def motor(on):
    e = Easel(62, 88); X, Y = e.X, e.Y; lie(e, 62, 76); enamel(e, e.rect(8, 14, 46, 62), IRON, 0.42, chips=0.24, rust=0.8, seed=4 + on, dust=0.07); [rivet(e, x, y, r=1.2) for x in (11, 51) for y in (17, 73)]
    panel(e, 13, 20, 36, 28, SOOT, 0.22, 2, (0.05 * e.at(FINE, X, Y, 3)).astype(np.float32))
    if on:
        enamel(e, e.rect(17, 30, 28, 16), JADE, 0.44, chips=0.2, rust=0, seed=3); e.wash(e.rect(18, 31, 26, 2), '#d8ffc0', 0.5, 0.4)
        for x, c in ((21, '#c83a2e'), (36, '#3a86cc')): e.line([(x + 2.5, 27), (x + (-3 if x < 30 else 8), 22)], 1.8, c); e.put(e.rect(x, 26, 5, 5), GOLD, 0.56, soft=0.6, form=0.4, edge=1, cast=0.3)
        write(e, 31, 38.6, '12V', 8, '#f0e4b0')
    else:
        for p, c in (([(20, 22), (24, 33), (21, 41)], '#c83a2e'), ([(42, 22), (37, 33), (41, 42)], '#4a8ae0')): e.line(p, 3, '#0c0810'); e.line(p, 1.8, c); e.px(p[2][0], p[2][1], '#f0c86a', 1, 2)
    e.put(e.ell(31, 60, 8.4, 8.4), GOLD, 0.46, soft=0.9, form=0.5, edge=1, cast=0.5); e.put(e.ell(31, 60, 6, 6), SOOT, 0.2, soft=0.6, form=0, edge=0.8, cast=0); d = np.hypot(X - 29, Y - 58) / 7; e.put(e.ell(31, 60, 4.9, 4.9), FIRE if not on else GRASS, 0.56, soft=0.6, form=0.2, tex=(0.2 - 0.4 * d).astype(np.float32), edge=0.9, cast=0.2); e.px(29, 57, '#ffffff', 2, 1)
    casting(e, e.ell(31, 9.6, 6, 5.4), 0.4, seed=2); e.wash(e.ell(31, 9, 4, 3.8), '#7cd85a' if on else '#6a2a24', 1, 0.4); e.px(29, 7, '#ffffff' if on else '#b87a70', 2, 1); return e


def sock():
    e = Easel(96, 170); X, Y = e.X, e.Y; e.lies([(26, 156), (48, 152), (70, 156), (68, 164), (46, 166), (26, 163)]); u = across(e, 43, 49); p = e.put(e.poly([(44, 8, 1), (48.4, 8, 1), (49.4, 162), (46, 164), (42.8, 162)], False), STEEL, 0.48, soft=0.6, form=0.1, tex=(e.round_(u, 0.42) - 0.16 * (Y % 38 < 1)).astype(np.float32), edge=1, cast=0.4); e.wash(e.blot(p, 0.2, 5, 3), '#7a3c22', 0.6, 0.4, p); rivet(e, 46, 8, GOLD, 0.6, 2.4); e.tufts(34, 60, 164, 2, 7, 6)
    m = e.poly([(46, 14), (60, 11), (75, 25), (87, 46), (93, 64), (80, 67), (68, 54), (57, 43), (46, 37)]); s = (X - 46) * .62 + (Y - 24) * .78; r = (X - 46) * .78 - (Y - 24) * .62 - 4 + s * .12
    e.put(m, FIRE, 0.50, soft=1.1, form=0.2, tex=(0.05 * np.sin(X * 2.9) * np.sin(Y * 2.9) + 0.016 * r - 0.16 * np.exp(-((r + 3 - 2.2 * np.sin(s * .2)) / 2) ** 2) + 0.14 * np.exp(-((r - 2 - 2.2 * np.sin(s * .2)) / 2) ** 2)).astype(np.float32), edge=1, cast=0.5)
    for a, w in ((12, 5), (30, 4.6), (47, 4)): e.put(e.cut(m, e.mask(np.abs(s - a) < w), True), SILK, 0.60, soft=0.6, form=0.05, tex=(0.018 * r - 0.14 * np.exp(-((r + 3) / 2) ** 2)).astype(np.float32), edge=0.25, cast=0)
    e.put(e.limb([(47, 13, 1.6), (47, 37, 1.6)]), IRON, 0.54, soft=0.5, form=0.5, edge=1, cast=0.3); e.line([(84, 66), (82, 72)], 1.2, '#d0562a'); e.line([(90, 65), (91, 71)], 1.2, '#d0562a'); return e


def rocks(k):
    w = (62, 126)[k]; e = Easel(w, (58, 82)[k]); lie(e, w, (46, 70)[k])
    for i, (x, y, a, b, l) in enumerate((((22, 32, 18, 17, .5), (43, 39, 15, 11, .44)), ((34, 45, 30, 26, .46), (80, 37, 31, 31, .50), (107, 57, 16, 13, .44), (56, 64, 17, 10, .44)))[k]):
        rock(e, x, y, a, b, l, i + k * 7 + 2, 0.24 if a > 16 else 0.12)
    for x0, x1, y, s in (((4, 20, 52, 3), (40, 58, 52, 4)), ((6, 30, 74, 3), (64, 84, 73, 4), (100, 122, 73, 5)))[k]: e.tufts(x0, x1, y, s, 6, 6)
    return e


def reeds():
    e = Easel(62, 92); lie(e, 62, 80)
    for i in range(17):
        x = 8 + i * 2.9; h = 36 + 34 * rnd(i, 1, 3); s = (rnd(i, 2, 3) - .5) * 16; e.put(e.limb([(x, 84, 2), (x + s * .4, 84 - h * .6, 1.6), (x + s, 84 - h, 0.8)]), DRY, 0.4 + 0.24 * rnd(i, 3, 3), soft=0.7, form=0.3, edge=1, cast=0.3)
        if i % 3 == 0: e.put(e.ell(x + s, 82 - h, 2.6, 7), LEATH, 0.5, soft=1, form=0.4, edge=1, cast=0.2)
    return e


def milktree(k=0):
    """Hoa sữa: a straight grey trunk, leaves in storeys, white bunches in every one of them."""
    e = Easel(158, 206); X, Y = e.X, e.Y; e.lies([(30, 186), (79, 178), (128, 186), (126, 196), (79, 201), (32, 196)]); R = LEAFD if k else LEAFR; G = Ramp('1c1a24 393540 5f5a62 88828a b4aeb0 dad6d0')
    T = ((112, 66, 17), (82, 58, 16), (54, 46, 14), (30, 31, 12)); e.crown([(79, y + 4, r * .86, h * .9) for y, r, h in T], LEAFD, 3.4, 11, 5, 0.18, round_=0.08)
    trunk(e, [(78, 26, 3), (80, 70, 5.4), (78, 130, 7), (79, 168, 9), (79, 192, 13)], 0.48, 4, 3, R=G, twist=0.3, amp=0.42)
    for s, l in ((-1, .46), (1, .36)): trunk(e, [(79 + s * 5, 180, 6), (79 + s * 15, 190, 4), (79 + s * 27, 194, 1.6)], l, 3, 6 + s, R=G, flat=True)
    for i in range(7): y = 128 + i * 8; e.line([(72, y), (78, y + 1.6), (85, y)], 0.8, '#3a3540', 0.45)
    for j, (y, r, h) in enumerate(T):
        for q in (-1, 1): trunk(e, [(79 + q * r * .56, y + 1, 1.8), (79 + q * r * .3, y + 8, 2.4), (79, y + 13, 3)], 0.40, 3, j, R=G, edge=0.8)
        H = [(79 - r * .58, y + 1, r * .44, h * .78), (79 + r * .58, y + 1, r * .44, h * .78), (79, y - 1, r * .52, h)]; e.crown(H, R, 3.2, 11, 7 + j * 3 + k, 0.44 + 0.02 * j, vary=0.13)
        for i in range(7 - j):                                                      # a bunch: eight small flowers in a ball, shade under them
            a = (i + .5) / (7 - j) * pi * 1.0; x = 79 - r * .86 * cos(a); z = y + h * .28 - h * .9 * sin(a) * rnd(i, j, 3); e.wash(e.ell(x + 1, z + 3.4, 7, 3.6), '#0e1f22', 0.5, 1)
            for n in range(8): b = n * 2.4; q = 1.1 * n ** .5; e.put(e.ell(x + 1.9 * q * cos(b), z + 1.4 * q * sin(b), 1.7, 1.5), PETAL, 0.80 - 0.10 * (sin(b) * .8 + cos(b) * .5), soft=0.4, form=0.2, edge=0.5, cast=0.15)
            e.px(x, z, '#e8d890')
    for i in range(15): e.put(e.ell(30 + 100 * rnd(i, 1, 8), 185 + 12 * rnd(i, 2, 8), 1.6, 1), PETAL, 0.84, soft=0.4, form=0.2, edge=0.7, cast=0.2)
    e.tufts(40, 66, 193, 3, 6, 6); e.tufts(94, 120, 193, 5, 6, 6); return e


def rowboat():
    """Yesterday's boat, hauled up. On its floor lies what nobody took home."""
    e = Easel(190, 104); e.lies([(10, 84), (95, 78), (180, 84), (176, 96), (95, 101), (14, 96)]); T = Ramp('0e2830 1c4a50 2f7370 58a090 94ccae d4f0d0')
    e.put(e.poly([(4, 30), (30, 34), (95, 38), (160, 34), (186, 30), (172, 66), (150, 86), (40, 86), (18, 66)]), T, 0.44, soft=5, form=0.4, tex=e.boards(e.Y, e.X, 11, 4, vary=0.06), edge=1, cast=0.5); e.put(e.poly([(12, 32), (95, 41), (178, 32), (164, 50), (95, 58), (26, 50)]), WOOD, 0.26, soft=3, form=-0.2, tex=e.boards(e.X, e.Y, 12, 2, vary=0.08), edge=1, cast=0)
    for x in (46, 84, 122): slab(e, x, 38, 16, 17, WOOD, 0.54, form=0.24)
    for i in range(13): x, y = 30 + 128 * rnd(i, 1, 6), 40 + 11 * rnd(i, 2, 6); e.spin(x, y, 70 * (rnd(i, 3, 6) - .5)); e.put(e.rect(x - 6, y - 3, 12, 6.4), PAPER, 0.86, soft=0.4, form=0.1, edge=0.9, cast=0.3); e.wash(e.ell(x + 3, y, 1.2, 1.2), '#c83a2e', 0.9, 0.2); e.spin()
    e.line([(4, 30), (30, 34), (95, 38), (160, 34), (186, 30)], 3.4, '#e8dcb8'); e.put(e.limb([(138, 28, 2.6), (174, 84, 2.6)]), WOOD, 0.6, soft=0.8, form=0.5, edge=1, cast=0.5); e.put(e.poly([(168, 78), (178, 74), (186, 96), (176, 99)]), WOOD, 0.58, soft=1.6, form=0.4, edge=1, cast=0.4); return e


# ==== Small things: the finer brush ==========================================================================
def ring(tied):
    e = Easel(74, 110 if tied else 60); X, Y = e.X, e.Y; rock(e, 37, 27, 22, 20, 0.46, 8, 0.10); q = np.hypot(X - 37, Y - 28); casting(e, e.ell(37, 14, 5.4, 5), 0.48, seed=4, worn=0.4)
    r = e.mask((q < 13) & (q > 8)); e.wash(e.ell(38.4, 30, 13.4, 13.4), '#0c0a14', 0.55, 1.2); a = np.arctan2(Y - 28, X - 37); e.put(r, RUSTY, 0.48, soft=0.8, form=0.6, tex=(0.16 * np.cos(a + 2.2) + 0.12 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.3); e.wash(e.cut(r, e.mask((Y > 36)), True), '#e8d0b0', 0.4, 0.5)
    if tied:
        for x in (33, 41):
            p = [(x + (1.6 if x < 37 else -1.6), 42, 2.6), (x + (x - 37) * .5, 76, 2.6), (x, 109, 2.6)]; e.put(e.limb(p), SILK, 0.56 if x < 37 else 0.46, soft=0.6, form=0.5, tex=(0.18 * np.sign(np.sin((Y + (X - 37) * .8) * 1.9))).astype(np.float32), edge=1, cast=0.4)
        for k in range(8): e.line([(31, 50 + k * 7), (35, 53 + k * 7)], 1.3, '#d0562a')
        e.put(e.limb([(30, 40, 3.4), (37, 43, 4.4), (44, 40, 3.4)]), SILK, 0.58, soft=0.8, form=0.5, tex=(0.2 * np.sign(np.sin((X - Y) * 1.7))).astype(np.float32), edge=1, cast=0.5); e.put(e.limb([(37, 36, 4), (37, 46, 4.4)]), SILK, 0.62, soft=0.7, form=0.5, tex=(0.2 * np.sign(np.sin((X + Y) * 1.7))).astype(np.float32), edge=1, cast=0.5)
    return e


def blueprint():
    e = Easel(118, 80); sheet(e, 3, 3, 112, 74, 0.44, 0, 0, SEA); L = '#e6f4ff'
    for k in range(6): e.line([(8 + k * 20, 5), (8 + k * 20, 75)], 0.5, '#8fc0ea', 0.5); e.line([(5, 10 + k * 13), (113, 10 + k * 13)], 0.5, '#8fc0ea', 0.5)
    e.line([(16, 40), (28, 34), (84, 34), (100, 38), (100, 43), (84, 47), (28, 46), (16, 40)], 1.6, L); e.line([(50, 34), (58, 10), (66, 10), (64, 34)], 1.6, L); e.line([(50, 47), (58, 70), (66, 70), (64, 47)], 1.6, L); e.line([(90, 35), (98, 22), (104, 22), (100, 38)], 1.4, L)
    for x, y in ((36, 40), (44, 40), (74, 40), (82, 40)): e.line([(x - 2, y - 2), (x + 2, y - 2), (x + 2, y + 2), (x - 2, y + 2), (x - 2, y - 2)], 0.8, L)
    e.line([(34, 47), (34, 58), (24, 62)], 1.4, '#ffb0a0'); e.wash(e.ell(34, 62, 7, 6), '#ff7a5a', 0.5, 0.4); write(e, 23, 71, 'càng?', 7, '#ffd8c8', 0.95, 0, 'nghieng'); write(e, 90, 66, '07', 11, L); return e


def oxygen():
    e = Easel(34, 60); X, Y = e.X, e.Y; e.lies([(5, 50), (17, 47), (30, 50), (29, 56), (17, 58), (5, 56)]); u = across(e, 8, 26); m = enamel(e, e.poly([(8, 20), (11, 14), (23, 14), (26, 20), (26, 51), (24, 54), (10, 54), (8, 51)]), JADE, 0.42, u, 0.42, chips=0.24, rust=1, seed=3)
    casting(e, e.rect(13, 7, 8, 8), 0.48, seed=2, worn=0.4); e.put(e.limb([(9, 6, 2), (25, 6, 2)]), STEEL, 0.58, soft=0.6, form=0.6, edge=1, cast=0.4); rivet(e, 17, 6, GOLD, 0.6, 1.8)
    e.put(e.rect(8, 28, 18, 11), PAPER, 0.72, soft=0.4, form=0.05, tex=e.round_(u, 0.28), edge=0.7, cast=0); write(e, 17, 33.8, 'OXY', 7.4, '#1c5442'); return e


def battery():
    e = Easel(48, 44); X, Y = e.X, e.Y; e.lies([(4, 34), (24, 31), (45, 34), (44, 41), (24, 43), (4, 41)]); m = enamel(e, e.rect(5, 14, 38, 25), JADE, 0.38, chips=0.24, rust=0.4, seed=2, dust=0.07); [e.line([(x, 17), (x, 37)], 0.9, '#0c241e', 0.4, m) for x in (11, 37)]; top(e, 5, 9, 38, 7, JADE, 0.56); [e.put(e.ell(x, 12, 1.8, 1), SOOT, 0.3, soft=0.4, edge=0.8, cast=0) for x in (21, 26)]
    for x, c in ((12, '#e2503c'), (32, '#4a8ae0')): e.put(e.rect(x, 4, 6, 7.4), GOLD, 0.52, soft=0.6, form=0.1, tex=e.round_(across(e, x, x + 6), 0.4), edge=1, cast=0.4); e.wash(e.rect(x, 4, 6, 2.6), c, 1, 0.2); e.px(x + 1, 7, '#fff6c8')
    write(e, 24, 27.4, '12V', 10, '#f0e4b0'); e.wash(e.blot(m, 0.1, 4, 6), '#e8f4e0', 0.4, 0.4, m); return e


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
    e = Easel(40, 34); X, Y = e.X, e.Y; e.lies([(4, 24), (20, 21), (37, 24), (36, 31), (20, 33), (4, 31)]); casting(e, e.poly([(6, 18), (34, 18), (32, 26), (26, 30), (14, 30), (8, 26)]), 0.44, seed=2, worn=0.4); e.put(e.ell(20, 18, 14, 6.4), IRON, 0.56, soft=0.6, form=0.4, edge=1, cast=0); w = e.ell(20, 18.4, 11.6, 4.8); e.put(w, YELL, 0.54, soft=1, form=0.2, tex=(0.12 * np.sin(np.hypot(X - 26, (Y - 17) * 2) * 1.1)).astype(np.float32), edge=0.9, cast=0); e.wash(e.ell(15, 17, 3.6, 1.2), '#fff6c8', 0.8, 0.3, w); e.put(e.limb([(28, 17, 1.7), (36, 5, 1.7)]), WOOD, 0.54, soft=0.5, form=0.4, tex=grain(e, True, 2), edge=1, cast=0.4); return e


F = lambda f, *a: (lambda: f(*a))
THINGS = {
    'may07': rebuilt, 'cuanha': hangar, 'noinau': still, 'bandai': radio_desk, 'cotanten': mast, 'batdu': tarp, 'hangdu0': F(chutes, 0), 'hangdu1': F(chutes, 1), 'hangdu2': F(chutes, 2), 'hangdu3': F(chutes, 3), 'bangcam': warning, 'bangdung': bench,
    'hopphao': flares, 'banhmay': wheels, 'canhmay': wing, 'hopmo0': F(motor, 0), 'hopmo1': F(motor, 1), 'onggio': sock, 'tangda0': F(rocks, 0), 'tangda1': F(rocks, 1), 'lau': reeds, 'cayhs0': F(milktree, 0), 'cayhs1': F(milktree, 1), 'thuyenve': rowboat
}
SMALL = {'vongsat0': F(ring, 0), 'vongsat1': F(ring, 1), 'banve07': blueprint, 'binhoxy': oxygen, 'acquy': battery, 'xauchot': pins, 'bangdu': slate, 'sapvang': yellowwax}
