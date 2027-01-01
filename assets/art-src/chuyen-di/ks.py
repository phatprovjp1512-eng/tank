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
from stuff import LEAFD, LEAFR, BARKR, Easel, rnd, step
from chat import *  # noqa: F401,F403
from chat import PETAL, RUSTY, across, band, bloom, blossom, brushed, casting, cloth, coins, enamel, flaked, glassy, grain, granite, hide, jarred, knocked, label, panel, rim, rivet, sack, scratch, trunk

GRASS = Ramp('16301e 27512a 3f7a34 67a644 9ccb5e d4ea9a')
RUST = Ramp('2c1612 562a1c 8a4a2a b87444 dca46a f4d4a0')
COPPR = Ramp('3a1410 74301c b05a2e dc8c48 f6c07a ffeac0')
GLASS = Ramp('1c3a4c 34687c 5a9aa8 94cccc c8ece4 f0fcf6')


def lie(e, w, y, t=5):
    e.lies([(4, y), (w / 2, y - 3), (w - 4, y), (w - 2, y + t), (w / 2, y + t + 3), (2, y + t)])


def slab(e, x, y, w, h, R, l, wood=False, **o):
    """A flat front; boards when it is of wood. Without boards it still is of something: one wide plank, cast iron or paint."""
    X, Y = e.X, e.Y; m = e.rect(x, y, w, h)
    if wood:
        tex = e.boards(X, Y, 13, 3 + int(x), vary=0.06)
    elif R is WOOD:
        tex = grain(e, False, int(x + y))
    elif R in (IRON, STEEL, SOOT):
        tex = (0.07 * e.at(FINE, X + x, Y, 2.8) + 0.05 * e.at(SOFT, X, Y + y, 9)).astype(np.float32)
    else:
        tex = brushed(e, int(x + y))
    e.put(m, R, l, **{**dict(soft=1.2, form=0.16, fall=0.08, tex=tex, edge=1, cast=0.4), **o})
    if R is IRON and w * h > 300:
        e.wash(e.blot(rim(e, m, 1.2), 0.14, 4, int(x + y)), '#b8c4cc', 0.45, 0.25, m)
    return m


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
    w = h * 0.22; m = e.poly([(x - w, y, 1), (x - w, y - h * .58), (x - w * .4, y - h * .78), (x - w * .4, y - h, 1), (x + w * .4, y - h, 1), (x + w * .4, y - h * .78), (x + w, y - h * .58), (x + w, y, 1)]); u = across(e, x - w, x + w)
    e.put(m, R, l - 0.10, soft=0.6, form=0.1, tex=(e.round_(u, 0.34) - 0.12 * (e.Y < y - h * .56)).astype(np.float32), edge=1, cast=0.35); e.line([(x - w * .55, y - h * .5), (x - w * .55, y - h * .12)], 0.9, '#ffffff', 0.8, m); e.put(e.rect(x - w * .55, y - h - 1, w * 1.1, 2.6), cap, 0.5, soft=0.5, form=0.4, edge=1, cast=0.2)
    if h > 15: label(e, x - w * .78, y - h * .44, w * 1.56, h * .26)


def sheet(e, x, y, w, h, l=0.8, rot=0, lines=3, R=PAPER):
    e.spin(x + w / 2, y + h / 2, rot); e.put(e.rect(x, y, w, h), R, l, soft=0.8, form=0.1, edge=0.9, cast=0.35); e.spin()
    if lines and not rot: scrawl(e, x + 2, y + 3.4, w - 4, lines, '#4a4a6a', 0.8, max(2.6, (h - 4) / lines), int(x), 0.8)


# ==== What stands on the floor ===============================================================================
def dining():
    """A long table laid for eight; the cloth hangs in folds from its edge."""
    e = Easel(192, 88); X, Y = e.X, e.Y; lie(e, 192, 76)
    for x in (18, 166): e.put(e.poly([(x, 44), (x + 9, 44), (x + 7, 80), (x + 2, 80)], False), WOOD, 0.36, soft=0.9, form=0.3, tex=grain(e, True, x), edge=1, cast=0.3)
    edge = [(8, 42, 1)] + [(184, 42, 1)] + [(184 - k * 8, 57 + (1.8 if k % 2 else -0.8)) for k in range(23)]; f = np.sin(X * 2 * pi / 16 + 0.6 * np.sin(X * 0.11))
    c = e.put(e.poly(edge), CREAM, 0.62, soft=0.8, form=0.1, fall=0.10, tex=(0.13 * f * np.clip((Y - 42) / 7, 0, 1) + 0.03 * np.sin(X * 2.9) * np.sin(Y * 2.9)).astype(np.float32), edge=1, cast=0.5); e.line([(8, 53.6), (96, 53.8), (184, 53.6)], 2.2, '#7ab8a4', 0.55, c); e.line([(8, 50.4), (184, 50.4)], 0.9, '#7ab8a4', 0.5, c)
    t = top(e, 4, 12, 184, 32, CREAM, 0.80); e.wash(e.mask((np.abs(Y - 28) < 7) & (X > 10) & (X < 182)), '#b8d8c8', 0.30, 0.2)
    for p in ([(13, 15), (179, 15)], [(9, 41), (183, 41)]): e.line(p, 1.4, '#7ab8a4', 0.6)
    for x in (62, 128): e.line([(x, 13), (x - 1, 43)], 0.9, '#b8a898', 0.45); e.line([(x + 1, 13), (x, 43)], 0.8, '#ffffff', 0.6)                         # where it was folded in the drawer
    for x in (30, 72, 114, 156):
        for y in (19, 36):
            e.put(e.ell(x, y, 8.6, 4.6), CREAM, 0.90, soft=0.7, form=0.4, edge=1, cast=0.5); e.put(e.ell(x, y, 6.2, 3), CREAM, 0.78, soft=0.6, form=-0.3, edge=0.35, cast=0); e.wash(e.mask(np.abs(np.hypot((X - x) / 7.5, (Y - y) / 3.9) - 1) < 0.06), '#3a86cc', 0.8, 0.1)
        for dy in (0, 17): e.line([(x + 11, 16 + dy), (x + 12, 22 + dy)], 1.3, '#6a7a90'); e.line([(x - 11, 16 + dy), (x - 11.6, 22 + dy)], 1.3, '#6a7a90'); e.px(x + 11, 16 + dy, '#dfe9f0')
        sheet(e, x - 5, 25, 10, 5, 0.9, 0, 1)
    v = e.poly([(91, 26, 1), (97, 26, 1), (99, 14, 1), (89, 14, 1)], False); e.put(v, GLASS, 0.52, soft=0.6, form=0.1, tex=e.round_(across(e, 89, 99), 0.34), edge=1, cast=0.4); e.wash(e.cut(v, e.mask(Y > 18), True), '#4a9ac0', 0.45, 0.2); e.line([(91.4, 16), (92.4, 25)], 0.9, '#ffffff', 0.9, v)
    for a in range(4): e.line([(94, 20), (94 + 4 * cos(a * 1.6 + .4), 10 + 2.6 * sin(a * 1.6 + .4))], 1, '#3f7a34')
    for a in range(5): blossom(e, 94 + 5.4 * cos(a * 1.26), 8.4 + 3.6 * sin(a * 1.26), 2.9, 0.88 - 0.05 * (a % 2), a)
    return e


def stove():
    """Cast iron, blackened; the soup pot is beaten aluminium, the pan is older than the cook."""
    e = Easel(126, 98); X, Y = e.X, e.Y; lie(e, 126, 86); feet(e, 4, 118, 88, IRON); m = slab(e, 4, 40, 118, 48, IRON, 0.40); top(e, 3, 26, 120, 16, IRON, 0.58)
    for x in (34, 90): e.put(e.ell(x, 34, 19, 5), SOOT, 0.22, soft=0.8, form=-0.2, edge=0.8, cast=0); e.wash(e.mask(np.abs(np.hypot((X - x) / 13, (Y - 34) / 3.3) - 1) < 0.07), '#6a7080', 0.6, 0.1)
    for x in (12, 68):
        panel(e, x, 52, 46, 29, IRON, 0.30, int(x), (0.07 * e.at(FINE, X, Y, 2.8)).astype(np.float32)); g = e.rect(x + 7, 58, 32, 16); e.put(g, SOOT, 0.14, soft=0.8, form=-0.2, edge=0.9, cast=0)
        if x > 20: e.wash(g, '#ff7a1c', 0.55, 1.4, g); e.wash(e.ell(x + 23, 73, 14, 5), '#ffd76a', 0.85, 1.6, g); [e.line([(x + 7 + k * 6.4, 58), (x + 7 + k * 6.4, 74)], 1, '#1b171d', 0.8, g) for k in range(1, 5)]
        else: e.wash(e.poly([(x + 9, 73), (x + 20, 59), (x + 25, 59), (x + 14, 73)], False), '#aab6c4', 0.35, 0.3, g)
        e.put(e.rect(x + 8, 47.4, 30, 3.2), STEEL, 0.62, soft=0.5, form=0.5, edge=1, cast=0.5); e.line([(x + 9, 48.2), (x + 37, 48.2)], 0.8, '#ffffff', 0.7)
    for x in (62, 118): e.streak(x, 44, 22, 3, '#8a6a3a', 0.4, m, int(x))
    for x in (17, 30, 77, 90, 104): e.put(e.ell(x, 44.4, 2.5, 2.5), RED, 0.5, soft=0.6, form=0.5, edge=1, cast=0.4); e.px(x - 1, 43, '#ffd0b0')
    p = e.poly([(11, 10, 1), (57, 10, 1), (56, 27), (52, 33), (16, 33), (12, 27)]); u = across(e, 11, 57); e.put(p, STEEL, 0.50, soft=0.9, form=0.12, tex=(e.round_(u, 0.40) + 0.16 * band(u, -0.5, 0.06) + 0.05 * e.cobble(X, Y, 3.4, 3, 0.2, 0.3, 0.3)).astype(np.float32), edge=1, cast=0.5)
    e.wash(e.cut(p, e.mask(Y > 29), True), '#1a1420', 0.5, 1.4); e.streak(44, 12, 10, 3, '#b87a3a', 0.6, p, 4); e.line([(12, 15), (56, 15)], 0.8, '#2a3044', 0.5, p)
    e.put(e.ell(34, 10, 24, 6.6), STEEL, 0.62, soft=0.7, form=0.4, edge=1, cast=0); so = e.ell(34, 10.4, 21, 5); e.put(so, OCHRE, 0.40, soft=1, form=-0.2, tex=(0.08 * e.at(SOFT, X, Y * 2, 5)).astype(np.float32), edge=0.8, cast=0)
    for x, y, R in ((24, 9, CREAM), (34, 11.4, GRASS), (43, 8.6, CREAM), (29, 12.6, BRICK), (39, 12.4, BRICK), (34, 7.6, CREAM)): e.put(e.ell(x, y, 2.4, 1.4), R, 0.72, soft=0.5, form=0.3, edge=0.8, cast=0.2)
    for q in (7, 61): e.put(e.limb([(q + (3 if q < 30 else -3), 16, 1.6), (q, 17, 1.6), (q, 22, 1.6), (q + (3 if q < 30 else -3), 23, 1.6)]), STEEL, 0.46, soft=0.6, form=0.5, edge=1)
    casting(e, e.poly([(76, 22), (106, 22), (103, 32), (79, 32)]), 0.34, seed=3, worn=0.3); e.put(e.ell(91, 22, 15, 3.8), IRON, 0.5, soft=0.6, form=0.4, edge=1, cast=0); e.put(e.ell(91, 22.2, 12.8, 2.7), SOOT, 0.2, soft=0.5, form=-0.2, edge=0.7, cast=0); e.put(e.limb([(104, 23, 2.2), (121, 17, 2.2)]), WOOD, 0.46, soft=0.7, form=0.4, tex=grain(e, False, 3), edge=1, cast=0.4); rivet(e, 105.6, 22.4, r=1.2); return e


def sink():
    e = Easel(126, 96); X, Y = e.X, e.Y; lie(e, 126, 84); _box(e, 5, 40, 116, 46, 0.56, 2, MINT); flaked(e, e.rect(5, 40, 116, 46), 0.14, 4); top(e, 3, 26, 120, 15, STEEL, 0.68); e.line([(4, 40.4), (122, 40.4)], 1, '#eef4f8', 0.7)
    for x in (12, 66): m = panel(e, x, 48, 48, 32, MINT, 0.50, int(x), brushed(e, int(x))); flaked(e, m, 0.10, int(x)); _knob(e, x + (42 if x < 30 else 6), 62, 2.2)
    b = e.poly([(14, 29), (60, 29), (62, 39), (12, 39)], False); e.put(b, STEEL, 0.34, soft=1, form=-0.4, fall=-0.2, edge=1, cast=0); e.wash(e.ell(38, 37, 18, 2.6), '#9adbe8', 0.5, 0.6, b); e.put(e.ell(37, 35.6, 3, 1.3), SOOT, 0.2, soft=0.4, edge=0.8, cast=0)
    e.put(e.rect(31, 25.6, 11, 3.6), STEEL, 0.6, soft=0.5, form=0.4, edge=1, cast=0.4); e.put(e.limb([(36, 28, 2.3), (36, 13, 2.1), (41, 8.4, 2), (46, 11, 2), (47, 19, 1.9)]), STEEL, 0.62, soft=0.8, form=0.7, edge=1, cast=0.4); e.line([(35.2, 26), (35.2, 13.6), (40.4, 8)], 0.8, '#ffffff', 0.85); e.px(47, 23, '#9adbe8', 1, 2)
    for i in range(7):
        x = 73.5 + i * 7; c = e.poly([(x - 3.6, 21.6, 1), (x + 3.6, 21.6, 1), (x + 2.8, 31), (x + 1.4, 32.6), (x - 1.4, 32.6), (x - 2.8, 31)]); e.put(c, CREAM, 0.78, soft=0.6, form=0.1, tex=e.round_(across(e, x - 3.6, x + 3.6), 0.28), edge=1, cast=0.45); e.line([(x - 3.4, 25.6), (x + 3.4, 25.6)], 1.1, '#3f8a7a', 0.9, c); e.put(e.ell(x, 21.6, 3.5, 1.3), CREAM, 0.44, soft=0.4, form=0, edge=0.8, cast=0)
    return e


def shelf(k=0):
    """One cell wide: jars and tins (0)."""
    e = Easel(62, 104); X, Y = e.X, e.Y; lie(e, 62, 92); slab(e, 5, 8, 52, 86, WOOD, 0.30, True); top(e, 4, 3, 54, 7, WOOD, 0.56, True)
    e.put(e.rect(9, 13, 44, 78), SOOT, 0.16, soft=3, form=0, tex=(e.boards(X, Y, 9, 4) * 0.5).astype(np.float32), edge=0.9, cast=0)
    for j, y in enumerate((36, 62, 88)):
        e.put(e.rect(8, y, 46, 4), WOOD, 0.52, soft=0.7, form=0.3, tex=grain(e, False, j), edge=1, cast=0.6); e.wash(e.rect(9, y - 21, 44, 5), '#08050c', 0.4, 1.4)
        for i in range(4):
            x = 14.5 + i * 11; R = (OCHRE, BRICK, JADE, CREAM, SKY, ROSE)[(i * 2 + j * 3) % 6]; h = 13 + 5 * rnd(i, j, 4)
            if (i + j) % 3: jarred(e, x, y, 8.8, h, R, 0.50, (IRON, GOLD, LEATH)[(i + j) % 3], i + j, 0.62 + 0.3 * rnd(i, j, 8))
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
    """A small hand press for cards and letters: cast iron, black with ink, bright only where it is used."""
    e = Easel(126, 104); X, Y = e.X, e.Y; lie(e, 126, 92); feet(e, 8, 110, 92, IRON)
    casting(e, e.rect(8, 58, 110, 34), 0.36, seed=1); top(e, 6, 46, 114, 14, IRON, 0.56)
    for x in (14, 66): casting(e, e.rect(x, 63, 46, 24), 0.30, seed=int(x), form=-0.2, cast=0, edge=0.7, worn=0)
    for x in (22, 88): casting(e, e.poly([(x, 14, 1), (x + 14, 14, 1), (x + 15, 52, 1), (x - 1, 52, 1)], False), 0.44, seed=int(x) + 3, tex=e.round_(across(e, x, x + 14), 0.22) + 0.06 * e.at(FINE, X, Y, 2.6))
    casting(e, e.rect(18, 8, 88, 11), 0.54, seed=5); [rivet(e, x, 13.4) for x in (23, 101)]
    u = across(e, 57, 67); e.put(e.rect(57, 16, 10, 19), STEEL, 0.56, soft=0.6, form=0.1, tex=(e.round_(u, 0.36) + 0.14 * (np.sin(Y * 3.2) > 0.3)).astype(np.float32), edge=1, cast=0.4)     # the screw and its thread
    e.put(e.rect(40, 32, 44, 8), STEEL, 0.60, soft=0.8, form=0.2, tex=(0.07 * e.at(FINE, X * 0.3, Y, 3)).astype(np.float32), edge=1, cast=0.5); e.line([(41, 33), (83, 33)], 1, '#eef4f8', 0.8)
    hide(e, e.rect(38, 44, 48, 6), WINE, 0.34, 3, 0)
    casting(e, e.ell(110, 28, 13, 13), 0.44, seed=7); e.put(e.ell(110, 28, 9, 9), SOOT, 0.14, soft=1, form=0, edge=0.9, cast=0)
    for p in ([(99, 28), (121, 28)], [(110, 17), (110, 39)]): e.line(p, 2.6, '#1b1e2a'); e.line(p, 1.4, '#7c8ea2')
    e.put(e.ell(110, 28, 3.4, 3.4), STEEL, 0.6, soft=0.6, form=0.4, edge=1, cast=0.3); e.line([(100, 22, .5), (104, 17.4), (110, 15.6, .5)], 1, '#aab6c4', 0.9)
    for k in range(3): sheet(e, 10 + k * 1.4, 50 - k * 2.4, 22, 7, 0.86 - 0.07 * (2 - k), 0, 0)
    write(e, 63, 75, 'MÁY IN', 9, '#d8c8a0', 0.85); return e


def tapes(still=False):
    """Two reels and a horn (or, for the greenhouse, glass bulbs and a copper pot)."""
    e = Easel(126, 98); X, Y = e.X, e.Y; lie(e, 126, 86); feet(e, 5, 116, 88)
    if still:
        slab(e, 5, 46, 116, 40, WOOD, 0.42, True); top(e, 3, 32, 120, 16, WOOD, 0.58, True); d = np.hypot((X - 24) / 19, (Y - 20) / 15)
        p = e.ell(30, 28, 19, 15); e.put(p, COPPR, 0.52, soft=1.6, form=0.22, tex=(0.34 - 0.5 * d + 0.07 * e.cobble(X, Y, 3.6, 2, 0.3, 0.3, 0.3) + 0.16 * np.exp(-((d - 0.34) / 0.1) ** 2)).astype(np.float32), edge=1, cast=0.5); e.wash(e.blot(p, 0.14, 6, 3), '#4f8a78', 0.5, 0.6, p); e.line([(12, 30), (30, 33), (48, 30)], 1.2, '#5a2414', 0.7, p); [rivet(e, x, 31.6 + (x - 30) ** 2 * -.005, COPPR, 0.7, 1.1) for x in range(15, 48, 6)]; e.wash(e.ell(30, 42, 16, 3), '#140c12', 0.55, 1.6, p)
        e.put(e.limb([(30, 14, 4), (30, 6, 3), (58, 5, 2.4), (72, 22, 2)]), COPPR, 0.56, soft=0.9, form=0.55, edge=1, cast=0.4); [e.put(e.rect(x - 1.4, 2, 3, 6.6), GOLD, 0.56, soft=0.5, form=0.5, edge=1, cast=0.2) for x in (40, 52)]
        for x, c in ((76, '#f0c86a'), (100, '#c89ae0')):
            g = e.poly([(x - 10, 38), (x - 8, 28), (x - 3, 22), (x - 3, 13), (x + 3, 13), (x + 3, 22), (x + 8, 28), (x + 10, 38), (x + 7, 40.6), (x - 7, 40.6)]); e.put(g, GLASS, 0.62, soft=1.4, form=0.2, edge=1, cast=0.35); e.wash(e.cut(g, e.mask(Y > 31.6), True), c, 0.75, 0.3); e.line([(x - 8, 31.8), (x + 8, 31.8)], 0.8, '#ffffff', 0.8, g); e.line([(x - 5.4, 28), (x - 7, 36)], 1.3, '#ffffff', 0.85, g); e.put(e.rect(x - 3.6, 11, 7.2, 3.4), LEATH, 0.5, soft=0.5, form=0.4, edge=1)
        for x in (18, 30, 42): e.put(e.poly([(x - 4, 46), (x - 1, 41), (x, 38, 1), (x + 2, 42), (x + 4, 46)]), OCHRE, 0.72, soft=0.8, form=0.2, fall=-0.4, edge=0.6, cast=0); e.wash(e.ell(x, 45, 1.8, 1.8), '#6ab4e8', 0.8, 0.4)
        return e
    m = enamel(e, e.rect(5, 20, 116, 66), TEAL, 0.36, chips=0.22, seed=5, dust=0.07); top(e, 3, 10, 120, 12, TEAL, 0.56); scratch(e, m, 8, 4, '#bfe4dc', 0.3); [rivet(e, x, y) for x in (9, 117) for y in (24, 82)]
    for j in range(5): e.put(e.rect(106, 60 + j * 4, 11, 1.8), SOOT, 0.14, soft=0.4, edge=0.4, cast=0); e.line([(106, 62.4 + j * 4), (117, 62.4 + j * 4)], 0.7, '#9ac8c0', 0.5)
    for x in (32, 82):
        e.put(e.ell(x, 40, 17, 17), IRON, 0.34, soft=0.9, form=0.35, edge=1, cast=0.5); q = np.hypot(X - x, Y - 40); e.put(e.ell(x, 40, 14, 14), BRICK, 0.22, soft=0.8, form=0.1, tex=(0.10 * np.sin(q * 4.6) + 0.10 * np.cos(np.arctan2(Y - 40, X - x) * 2 + 1)).astype(np.float32), edge=0.8, cast=0)
        e.put(e.ell(x, 40, 9.6, 9.6), CREAM, 0.66, soft=0.9, form=0.25, edge=1, cast=0.3)
        for a in range(3): e.put(e.ell(x + 6 * cos(a * 2.09 + .5), 40 + 6 * sin(a * 2.09 + .5), 2.5, 2.5), SOOT, 0.16, soft=0.5, edge=0.8, cast=0)
        rivet(e, x, 40, GOLD, 0.6, 2.4)
    e.line([(32, 57), (44, 64), (70, 64), (82, 57)], 1.5, '#3a1c16'); casting(e, e.rect(49, 59, 16, 8), 0.5, seed=3, worn=0.5)
    for k in range(5): e.put(e.ell(30 + k * 13, 75, 3.6, 3.6), SOOT, 0.2, soft=0.5, edge=0.9, cast=0.2); e.put(e.ell(30 + k * 13, 74.6, 2.8, 2.8), (RED, CREAM, CREAM, CREAM, JADE)[k], 0.56, soft=0.6, form=0.5, edge=0.9); e.px(29 + k * 13, 73, '#ffffff')
    e.put(e.rect(103, 28, 13, 24), SOOT, 0.2, soft=0.6, form=0, edge=1, cast=0); e.wash(e.rect(105, 30, 9, 20), '#ffcf8a', 0.18, 1); e.line([(109, 48), (106, 34)], 1.4, '#ffb45a'); return e


def boiler():
    """Plates riveted round a drum, a cast door with the fire behind it, soot over the door, lime under every joint."""
    e = Easel(126, 118); X, Y = e.X, e.Y; lie(e, 126, 106); u = across(e, 10, 102); wrap = np.arcsin(u) * 46
    b = e.poly([(10, 24), (20, 12), (56, 8.6), (92, 12), (102, 24), (102, 104, 1), (56, 107), (10, 104, 1)])
    seam = np.abs((wrap + 84) % 36 - 18) < 0.9
    e.put(b, RUST, 0.47, soft=1.4, form=0.10, fall=0.12, tex=(e.round_(u, 0.46) + 0.14 * band(u, -0.5, 0.06) + 0.10 * e.at(SOFT, wrap, Y * 0.7, 9) + 0.05 * e.at(FINE, wrap, Y, 3) - 0.28 * seam * (Y > 31) * (Y < 84)).astype(np.float32), edge=1, cast=0.45)
    e.wash(e.blot(b, 0.16, 6, 2), '#4d6b5c', 0.55, 0.5, b); e.wash(e.blot(b, 0.10, 5, 7), '#3a1a12', 0.45, 0.5, b)          # green where it sweats, dark where it burnt
    for s in (-1, 1):
        for y in range(36, 84, 8): x = 56 + 46 * sin((18 * s + 0.0) / 46 * 1.0) + s * 0; rivet(e, x + s * 3, y, RUST, 0.66, 1.3)
    for y in (26, 84):
        casting(e, e.poly([(9, y, 1), (30, y + 2.2), (56, y + 3), (82, y + 2.2), (103, y, 1), (103, y + 6, 1), (82, y + 8.2), (56, y + 9), (30, y + 8.2), (9, y + 6, 1)]), 0.40, seed=y, tex=(e.round_(u, 0.34) + 0.06 * e.at(FINE, X, Y, 3)).astype(np.float32))
        for k in range(-5, 6): x = 56 + 45 * sin(k * 0.29); rivet(e, x, y + 6 - 3 * (1 - cos(k * 0.29)) * 1.0 - (abs(k) == 5), STEEL, 0.66 - 0.03 * (k + 5))
        for k in (-4, -1, 2, 4): e.streak(56 + 45 * sin(k * 0.29), y + 9, 11, 3, '#e6d6b8', 0.34, b, k + 9)
    casting(e, e.rect(32, 44, 48, 36), 0.36, seed=8, worn=0.3); hole = e.rect(39, 51, 34, 22); e.put(hole, SOOT, 0.1, soft=1, form=0, cast=0)
    e.wash(hole, '#ff6a1c', 0.8, 3); e.wash(e.ell(56, 69, 15, 8), '#ffb43c', 0.95, 2, hole); e.wash(e.ell(54, 71, 8, 4), '#fff2b0', 0.9, 1.2, hole)
    for x in (45, 52, 59, 66): e.line([(x, 51), (x, 73)], 2, '#1b171d'); e.line([(x - 0.8, 56), (x - 0.8, 72)], 0.7, '#ffb45a', 0.8)
    for y in (48, 72): e.put(e.rect(28, y, 8, 4.4), IRON, 0.52, soft=0.6, form=0.4, edge=1, cast=0.3)
    e.put(e.limb([(75, 60, 1.6), (84, 60, 1.6)]), STEEL, 0.6, soft=0.6, form=0.5, edge=1, cast=0.4); e.wash(e.poly([(36, 46), (76, 46), (68, 34), (46, 34)]), '#150d14', 0.46, 3, b)
    for w, l in ((7, 0.36), (5, 0.48)): e.limb([(94, 18, w), (112, 14, w), (114, 0, w)])
    casting(e, e.limb([(94, 18, 6), (110, 15, 6), (114, 0, 6)]), 0.44, seed=12, form=0.5, soft=2.2); casting(e, e.poly([(88, 13), (94, 9), (100, 22), (93, 26)], False), 0.52, seed=13); casting(e, e.rect(106, 4, 16, 4), 0.56, seed=14)
    e.put(e.ell(56, 30, 8.4, 8.4), GOLD, 0.46, soft=0.9, form=0.5, edge=1, cast=0.5); e.put(e.ell(56, 30, 6, 6), CREAM, 0.84, soft=0.8, form=0.1, edge=0.9, cast=0.2); e.line([(56, 30), (59.6, 27)], 1.2, '#c83a2e')
    for a in range(6): e.px(56 + 4.6 * cos(pi * .8 + a * .56), 30 + 4.6 * sin(pi * .8 + a * .56), '#4a4050')
    pts = [(20, 60), (17, 54), (22, 50), (26, 54), (24, 62), (27, 70), (21, 76)]; e.line(pts, 2.2, '#8fd46a', 0.95); e.line([(18, 53), (14, 51)], 1.6, '#ff8a3c'); return e


def generator():
    """An engine, a dynamo and the belt guard between them, bolted on two sleepers; oil has run down it for years."""
    e = Easel(126, 100); X, Y = e.X, e.Y; lie(e, 126, 88); slab(e, 4, 80, 118, 9, WOOD, 0.4, True)
    for x in (16, 62, 104): rivet(e, x, 84, IRON, 0.5, 1.8)
    # the exhaust, burnt blue near the engine
    p = e.limb([(30, 30, 4), (30, 11, 4), (21, 7, 3.6)]); e.put(p, RUST, 0.42, soft=1.3, form=0.5, tex=(0.12 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.4); e.wash(e.rect(25, 18, 10, 10), '#5a6a9a', 0.5, 1.6, p); e.put(e.ell(18.6, 6.6, 2, 3.4), SOOT, 0.1, soft=0.6, edge=0.9, cast=0)
    m = enamel(e, e.poly([(9, 36, 1), (12, 30), (18, 28, 1), (72, 28, 1), (78, 30), (81, 36, 1), (81, 80, 1), (9, 80, 1)]), JADE, 0.37, chips=0.3, rust=1, seed=4, dust=0.08)
    e.wash(e.rect(10, 28, 70, 5), '#dff4cf', 0.26, 0.6, m)                                                     # the lit top edge
    for y in range(37, 66, 6):                                                                                 # cooling fins: a lip of light, a deep gap
        e.put(e.rect(16, y, 46, 4), JADE, 0.46, soft=0.5, form=0.2, tex=(0.05 * e.at(FINE, X * 0.3, Y, 3)).astype(np.float32), edge=0.95, cast=0.6); e.line([(17, y + 0.6), (61, y + 0.6)], 0.8, '#a8e4a4', 0.55)
    e.wash(e.blot(m, 0.16, 7, 3), '#1a2016', 0.5, 1, m); [e.streak(x, 68, 12, 3, '#14160f', 0.6, m, int(x)) for x in (24, 44, 71)]
    casting(e, e.rect(65, 38, 12, 30), 0.34, seed=2, worn=0.3); [rivet(e, 71, y, STEEL, 0.6, 1.3) for y in (42, 64)]
    u = (Y - 61) / 19; d = casting(e, e.poly([(81, 43, 1), (106, 43), (112, 49), (112, 73), (106, 80, 1), (81, 80, 1)]), 0.44, seed=6, tex=(0.28 * (0.4 - u) * 0.9 - 0.2 * ((X - 84) % 6 < 1.4) * (X < 104) + 0.06 * e.at(FINE, X, Y, 3)).astype(np.float32))
    e.wash(e.rect(82, 47, 27, 1.6), '#c8d4dc', 0.55, 0.3, d); casting(e, e.ell(111, 61, 8, 12), 0.36, seed=9, worn=0.4); e.put(e.ell(112, 61, 3.4, 4.2), STEEL, 0.62, soft=0.7, form=0.5, edge=1, cast=0.3); rivet(e, 112, 61, IRON, 0.3, 1.2)
    enamel(e, e.rect(46, 13, 30, 15), IRON, 0.48, chips=0.2, rust=0.3, seed=7); e.put(e.rect(48, 11, 26, 3), IRON, 0.6, soft=0.5, form=0.3, edge=0.9, cast=0.2)
    for x, c, h in ((52.6, '#c83a2e', '#ffb0a0'), (61, '#ffd76a', '#fff6d0'), (69.4, '#7cba5a', '#d8ffc0')): e.put(e.ell(x, 21, 3.4, 3.4), SOOT, 0.2, soft=0.6, edge=0.9, cast=0.2); e.wash(e.ell(x, 21, 2.3, 2.3), c, 1, 0.3); e.px(x - 1, 20, h)
    e.put(e.rect(26, 69.6, 38, 9.4), GOLD, 0.42, soft=0.7, form=0.2, tex=(0.08 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.4); write(e, 45, 74.4, '220 V', 7, '#3a1f14', 1); return e


def _case(e, x, y, w, h, R, l):
    """A suitcase: leather or canvas over board, brass at the corners, straps with a buckle, scuffed where it was dragged."""
    k = int(x * 7 + y); m = hide(e, e.poly([(x, y - h + 2), (x + 2, y - h), (x + w - 2, y - h), (x + w, y - h + 2), (x + w, y, 1), (x, y, 1)]), R, l - 0.03, k, 0.3)
    e.put(e.limb([(x + w * .36, y - h, 1.5), (x + w * .38, y - h - 3.4, 1.5), (x + w * .62, y - h - 3.4, 1.5), (x + w * .64, y - h, 1.5)]), LEATH, 0.34, soft=0.6, form=0.4, edge=1, cast=0.2)
    e.line([(x + 1.5, y - h * .66), (x + w - 1.5, y - h * .66)], 1.1, '#17101a', 0.75, m); e.line([(x + 1.5, y - h * .66 + 1), (x + w - 1.5, y - h * .66 + 1)], 0.8, '#f0d0b0', 0.22, m)          # where it opens
    for q in (0.2, 0.74):
        e.put(e.rect(x + w * q, y - h, 3, h), LEATH, 0.50, soft=0.5, form=0.2, tex=(0.10 * e.at(FINE, e.X, e.Y, 3)).astype(np.float32), edge=0.95, cast=0.3); e.put(e.rect(x + w * q - 0.6, y - h * .66 - 1.6, 4.2, 3.6), GOLD, 0.56, soft=0.4, form=0.4, edge=0.95, cast=0.3)
    for cx, cy in ((x + .6, y - h + .6), (x + w - 3.6, y - h + .6), (x + .6, y - 3.6), (x + w - 3.6, y - 3.6)): e.put(e.rect(cx, cy, 3, 3), GOLD, 0.50, soft=0.5, form=0.4, edge=0.9, cast=0.2)
    e.put(e.rect(x + w * .42, y - h * .48, 8, 5), PAPER, 0.80, soft=0.5, edge=0.9, cast=0.3); e.line([(x + w * .42 + 1.4, y - h * .48 + 2.4), (x + w * .42 + 6, y - h * .48 + 2.4)], 0.9, '#6a5a6a', 0.8)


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
    """Three enamel trays in a row, and what is in them lies still."""
    e = Easel(126, 78); X, Y = e.X, e.Y; lie(e, 126, 66); feet(e, 5, 116, 68); slab(e, 5, 40, 116, 27, WOOD, 0.40, True); top(e, 3, 14, 120, 28, WOOD, 0.56, True)
    for x, R, t in ((10, OCHRE, 'HIỆN'), (47, SKY, 'DỪNG'), (84, ROSE, 'HÃM')):
        o = e.poly([(x, 17, 1), (x + 32, 17, 1), (x + 34, 37.6, 1), (x - 2, 37.6, 1)], False); enamel(e, o, CREAM, 0.78, chips=0.24, rust=0, seed=int(x)); e.put(e.poly([(x + 2.6, 19.4), (x + 29.4, 19.4), (x + 31, 34.6), (x + 1, 34.6)], False), CREAM, 0.46, soft=0.6, form=-0.3, edge=0.8, cast=0)
        q = e.poly([(x + 3.4, 22), (x + 28.6, 22), (x + 30, 33.6), (x + 2, 33.6)], False); e.put(q, R, 0.46, soft=0.8, form=0, fall=-0.3, tex=(0.06 * e.at(SOFT, X, Y * 2, 7)).astype(np.float32), edge=0.5, cast=0); e.wash(e.poly([(x + 6, 31), (x + 13, 23), (x + 17, 23), (x + 10, 31)], False), '#ffffff', 0.45, 0.2, q)
        label(e, x + 3, 45.4, 26, 10, line='#f6eedc'); e.put(e.rect(x + 3.6, 46, 24.8, 8.8), PAPER, 0.8, soft=0.5, form=0.05, edge=0.2, cast=0); write(e, x + 16, 50.6, t, 7.4, '#4a2018')
    sheet(e, 56, 23, 13, 9, 0.9, 8); return e


def bed_of_plants():
    """A long box of earth: nine plants, each its own height, none of them a copy of the next."""
    e = Easel(126, 78); X, Y = e.X, e.Y; lie(e, 126, 66); slab(e, 3, 38, 120, 30, WOOD, 0.42, True); e.put(e.rect(3, 38, 120, 4), WOOD, 0.58, soft=0.7, form=0.3, tex=e.boards(Y, X, 9, 3, vary=0.05), edge=0.9, cast=0.5); [rivet(e, x, 64, IRON, 0.5, 1.2) for x in (7, 119)]
    e.put(e.poly([(6, 26), (120, 26), (123, 39), (3, 39)], False), EARTH, 0.30, soft=1, form=0.08, tex=e.cobble(X, Y * 1.4, 4, 3, 0.5, 0.3, 0.14), edge=1, cast=0.4)
    for i in range(9):
        x, h = 12 + i * 12.6 + 3 * (rnd(i, 7, 5) - .5), 17 + 9 * rnd(i, 2, 5); s = 3 * (rnd(i, 3, 5) - .5); e.wash(e.ell(x + 2, 36, 7, 2), '#120c12', 0.5, 1); e.line([(x, 36), (x + s, 34 - h)], 1.8, '#2c5a2c'); e.line([(x - .5, 35), (x + s - .5, 34 - h)], 0.7, '#8fc060', 0.8)
        for k in range(6):
            q = 1 if (k + i) % 2 else -1; t = k / 6; yy = 33 - t * h * 0.94; r = 8.6 * (1 - 0.45 * t); xx = x + s * t
            m = e.poly([(xx, yy), (xx + q * r * .5, yy - 4.4), (xx + q * r, yy - 1.4 + 2 * rnd(k, i, 4)), (xx + q * r * .5, yy + 1)]); e.put(m, LEAFR if (i + k) % 3 else GRASS, 0.42 + 0.07 * k - 0.05 * (q > 0), soft=0.7, form=0.3, edge=0.9, cast=0.35); e.line([(xx, yy), (xx + q * r * .8, yy - 1.6)], 0.7, '#cfe69a', 0.5, m)
        blossom(e, x + s, 32 - h, 3.5, 0.88, i); i % 2 and blossom(e, x + s + 4, 36 - h, 2.6, 0.78, i + 2)
    return e


def sofa(stone=False):
    e = Easel(126, 82); X, Y = e.X, e.Y; lie(e, 126, 70)
    if stone:                                                                         # a bench cut from two slabs; rain has been at it
        for x in (14, 92): granite(e, e.poly([(x, 48, 1), (x + 20, 48, 1), (x + 18, 73, 1), (x + 2, 73, 1)], False), 0.40, seed=int(x), moss=0.16)
        b = granite(e, e.poly([(8, 14), (11, 12, 1), (116, 12, 1), (118, 15), (118, 37, 1), (8, 37, 1)]), 0.50, seed=4, moss=0.05); e.put(e.rect(13, 16, 100, 16), STONEG, 0.42, soft=0.8, form=-0.3, tex=(0.08 * e.at(FINE, X, Y, 3) - 0.16 * (np.sin(X * 2 * pi / 8.4) > 0.72)).astype(np.float32), edge=0.5, cast=0, clip=b)
        s = granite(e, e.rect(4, 42, 118, 11), 0.54, seed=6, damp=2, moss=0.05); e.put(e.poly([(7, 36.6), (119, 36.6), (122, 43), (4, 43)], False), STONEG, 0.72, soft=0.7, form=0.1, tex=(0.07 * e.at(FINE, X, Y, 3) + 0.05 * e.at(SOFT, X, Y, 7)).astype(np.float32), edge=0.95, cast=0.4)
        knocked(e, ((30, 51, 3), (97, 43, 3), (112, 14, 3.4)), s); e.crack([(70, 42), (67, 46), (71, 50), (69, 53)], s); e.moss(b, 0.10, 5, 6); e.moss(s, 0.10, 8, 5); return e
    for x in (12, 106): e.put(e.poly([(x, 70), (x + 8, 70), (x + 6, 77), (x + 2, 77)], False), WOOD, 0.36, soft=0.7, form=0.4, edge=1, cast=0.3)
    b = e.poly([(9, 16), (20, 7), (63, 4), (106, 7), (117, 16), (117, 50, 1), (9, 50, 1)]); tuft = [(x + (11 if j else 0), 15 + j * 11) for j in range(2) for x in ((24, 43.5, 63, 82.5, 102) if not j else (22, 41.5, 61, 80.5))]
    t = np.zeros(X.shape, np.float32)                                                                       # buttoned velvet: pads between the buttons, creases from one to the next
    for i, (x, y) in enumerate(tuft): d = np.hypot(X - x, (Y - y) * 1.15); t -= 0.34 * np.exp(-(d / 2.8) ** 2)
    for i, (x, y) in enumerate(tuft):
        for x2, y2 in tuft[i + 1:]:
            if abs(x2 - x) < 13 and abs(y2 - y) > 5:
                L = np.hypot(x2 - x, y2 - y); q = np.clip(((X - x) * (x2 - x) + (Y - y) * (y2 - y)) / L ** 2, 0, 1); d = np.hypot(X - x - q * (x2 - x), Y - y - q * (y2 - y)); t += -0.20 * np.exp(-(d / 1.1) ** 2) + 0.09 * np.exp(-((d - 2.6) / 1.5) ** 2)
    hide(e, b, WINE, 0.43, 2, 0.34, tex=(t + 0.05 * e.at(FINE, X, Y, 3) + 0.07 * e.at(SOFT, X, Y, 12)).astype(np.float32)); [rivet(e, x, y, GOLD, 0.52, 1.4) for x, y in tuft]
    e.line([(20, 8.6), (63, 5.6), (106, 8.6)], 1, '#e89a8c', 0.5, b)
    for x in (14, 64):
        c = hide(e, e.poly([(x, 41), (x + 4, 38), (x + 44, 38), (x + 48, 41), (x + 48, 53, 1), (x, 53, 1)]), WINE, 0.56, int(x), 0.2, form=0.3); e.wash(e.ell(x + 23, 43, 15, 3.4), '#f0b4a0', 0.20, 2.4, c); e.line([(x + 1, 50.6), (x + 47, 50.6)], 0.8, '#3a0e1a', 0.7, c); [e.crack([(x + 20 + k * 7, 44), (x + 17 + k * 7, 47)], c, 0.7, 0.35) for k in range(2)]
    f = hide(e, e.rect(10, 53, 106, 17), WINE, 0.36, 9, 0.1); e.line([(12, 67.4), (114, 67.4)], 0.9, '#d8a24a', 0.6, f)
    for x in (4, 106):
        a = hide(e, e.poly([(x, 34), (x + 4, 28), (x + 13, 28), (x + 17, 34), (x + 17, 72, 1), (x, 72, 1)]), WINE, 0.50, int(x) + 3, 0.4, form=0.34); e.wash(e.ell(x + 8, 30.6, 6.4, 2.6), '#f0b898', 0.5, 0.9, a); q = np.hypot(X - x - 8.5, (Y - 37) * 1.0); e.wash(e.mask((np.abs(q - 5) < 0.6) & (Y < 42)), '#3a0e1a', 0.6, 0.2, a)
        for y in range(44, 70, 4): e.px(x + 8, y, '#d8a24a')
    cloth(e, e.poly([(25, 27), (42, 22, 1), (47, 37), (30, 42, 1)]), HONEY, 0.62, 3, folds=((30, 27, 34, 40, 4, 0.16),)); e.line([(28, 32), (44, 27.6)], 1.2, '#b4522e', 0.7); e.line([(29.4, 36.6), (45.4, 32.2)], 1.2, '#b4522e', 0.7); return e


def silver():
    """Bags of money nobody ever opened. Mice have: one at the bottom has a hole."""
    e = Easel(126, 84); lie(e, 126, 72)
    for k, (x, y, r) in enumerate(((20, 56, 15), (48, 58, 16), (78, 57, 16), (106, 57, 14), (34, 36, 14), (63, 34, 15), (92, 36, 14), (50, 17, 12), (77, 16, 12))[::-1]):
        m = sack(e, x, y, r, 0.52 + 0.04 * (k % 3), k)
    e.put(e.poly([(70, 62), (78, 59), (80, 66), (72, 68)]), SOOT, 0.2, soft=0.6, form=0, edge=0.7, cast=0); coins(e, [(74, 64), (77, 66), (70, 70), (76, 71), (82, 72.6), (66, 73.6), (90, 74)], 4); return e


def flowerbush():
    e = Easel(126, 118); lie(e, 126, 104)
    trunk(e, [(66, 50, 3), (63, 74, 4), (63, 96, 5), (61, 109, 8)], 0.42, 3, 3); [trunk(e, p, 0.40, 2.6, i) for i, p in enumerate(([(49, 54, 2), (56, 68, 2.6), (62, 82, 3)], [(80, 54, 2), (72, 66, 2.6), (64, 78, 3)]))]; trunk(e, [(62, 106, 4), (52, 110, 2.6), (43, 111, 1)], 0.38, 2.6, 4, flat=True); trunk(e, [(64, 106, 4), (74, 110, 2.6), (84, 111, 1)], 0.34, 2.6, 5, flat=True)
    H = [(37, 62, 24, 17), (91, 62, 24, 17), (64, 68, 24, 16), (44, 40, 25, 18), (84, 40, 24, 18), (64, 24, 24, 17)]
    e.crown(H, LEAFR, 3.4, 12, 3, 0.47, vary=0.14); bloom(e, H, 26, 5, 2.8); e.tufts(40, 60, 110, 3, 5, 5); e.tufts(68, 88, 110, 5, 5, 5)
    for x, y in ((38, 108), (50, 112), (84, 107), (96, 110), (73, 113)): e.put(e.ell(x, y, 1.9, 1.1), PETAL, 0.84, soft=0.4, form=0.2, edge=0.8, cast=0.2)
    return e


def oldtree():
    """The same tree after a very long seven years: roots like hands over the ground, a hollow big enough for a child's treasure."""
    e = Easel(190, 200); X, Y = e.X, e.Y; e.lies([(10, 176), (95, 168), (180, 176), (184, 188), (95, 196), (6, 188)])
    back = [(40, 84, 30, 22), (149, 84, 30, 22), (95, 92, 40, 20)]; e.crown(back, LEAFD, 3.6, 13, 7, 0.22, round_=0.10)
    for i, p in enumerate(([(92, 104, 9), (66, 88, 6), (46, 72, 4)], [(98, 104, 9), (124, 88, 6), (146, 72, 4)], [(95, 106, 9), (96, 80, 7), (92, 56, 4)])): trunk(e, p[::-1], 0.34, 3.4, i + 20)
    for i, (p, l) in enumerate((([(80, 158, 9), (54, 176, 6), (14, 184, 2)], 0.42), ([(110, 158, 9), (140, 175, 6), (178, 184, 2)], 0.32), ([(88, 160, 9), (76, 184, 6), (50, 194, 2)], 0.46), ([(102, 160, 9), (118, 184, 6), (146, 193, 2)], 0.36))): trunk(e, p, l, 3.2, i + 9, flat=True)
    b = trunk(e, [(95, 92, 21), (94, 116, 15.6), (95, 140, 17), (95, 160, 23), (95, 172, 27)], 0.46, 4.4, 2, twist=0.9, amp=0.4)
    for x, y, r, k in ((95, 125, 10, 0.5), (106, 152, 5, 0.5)): q = np.hypot((X - x) / r, (Y - y) / r / 1.45); e.put(e.mask((q < 1.28) & (q > 0.2)), BARKR, 0.56, soft=1, form=0.4, tex=(0.12 * np.sin(q * 16)).astype(np.float32), edge=0.5, cast=0.3, clip=b)
    e.put(e.ell(95, 125, 7.6, 11.6), SOOT, 0.10, soft=3, form=0.1, fall=-0.2, edge=0.9, cast=0); e.put(e.ell(106, 152, 3, 4), SOOT, 0.16, soft=1, form=0, edge=0.8, cast=0); e.moss(e.cut(b, e.mask(X < 92), True), 0.14, 4, 7)
    H = [(41, 76, 31, 22), (148, 76, 31, 22), (95, 82, 36, 21), (62, 48, 38, 25), (127, 48, 37, 25), (96, 64, 30, 18), (95, 29, 38, 23)]
    e.crown(H, LEAFR, 3.8, 14, 5, 0.44, vary=0.14); bloom(e, H, 50, 9, 3.0)
    for i in range(17): x, y = 20 + 150 * rnd(i, 1, 41), 182 + 12 * rnd(i, 2, 41); e.put(e.ell(x, y, 2, 1.2), PETAL, 0.82, soft=0.4, form=0.2, edge=0.8, cast=0.2)
    e.tufts(24, 60, 187, 3, 7, 6); e.tufts(112, 160, 188, 5, 8, 6); return e


def counter():
    e = Easel(190, 88); X, Y = e.X, e.Y; lie(e, 190, 76); slab(e, 5, 32, 180, 46, WOOD, 0.38, True); t = top(e, 2, 14, 186, 20, WOOD, 0.60, True); e.wash(e.ell(70, 24, 46, 5), '#f2d2a0', 0.30, 3); e.line([(4, 33.2), (186, 33.2)], 1, '#e8b878', 0.6)
    for x in (12, 72, 132): panel(e, x, 40, 48, 32, WOOD, 0.46, int(x))
    e.wash(e.rect(6, 72, 178, 6), '#160c10', 0.5, 1.4)
    for o, c, a in ((0.9, '#3a2016', 0.8), (0, '#f0c86a', 0.95)):
        for dx, r in ((-9, 4), (0, 6), (9, 4)): e.wash(e.ell(96 + dx + o, 56 - r * .3 + o, r, r * .8), c, a, 0.2)
        e.wash(e.rect(82 + o, 57 + o, 28, 3), c, a, 0.2)
    sheet(e, 24, 16, 22, 14, 0.86, 0, 3); e.put(e.rect(140, 6, 26, 20), WOOD, 0.36, soft=0.8, form=0.3, tex=grain(e, False, 5), edge=1, cast=0.5)
    for i in range(3):
        for j in range(2): e.put(e.rect(142.5 + i * 7.6, 8 + j * 9, 6, 7), SOOT, 0.18, soft=0.5, edge=0.7, cast=0); e.px(145 + i * 7.6, 10 + j * 9, '#e8c070', 1, 3) if (i + j) % 2 else None
    e.put(e.ell(118, 24, 6, 2), GOLD, 0.44, soft=0.5, form=0.4, edge=1, cast=0.4); e.put(e.poly([(112.6, 23), (113.6, 18.6), (118, 16.6), (122.4, 18.6), (123.4, 23)]), GOLD, 0.56, soft=0.8, form=0.5, edge=1, cast=0.3); e.px(118, 15, '#fff0b0', 1, 2); return e


def locker(n):
    e = Easel(62, 108); X, Y = e.X, e.Y; lie(e, 62, 96); enamel(e, e.rect(4, 6, 54, 92), STEEL, 0.42, chips=0.2, seed=n); top(e, 3, 2, 56, 6, STEEL, 0.64)
    R, l = (HULL, 0.56) if n == 2 else (SKY, 0.43); m = enamel(e, e.rect(9, 12, 44, 82), R, l, chips=0.26, rust=1, seed=n + 4, dust=0.08, foot=7, form=0.2)
    e.wash(e.rect(10, 13, 1.6, 80), '#ffffff', 0.34, 0.3, m); e.wash(e.rect(51, 13, 1.8, 80), '#101a30', 0.36, 0.3, m); scratch(e, m, 7, n, '#eef6ff', 0.34)
    d = np.hypot((X - 24) / 9, (Y - 78) / 6); e.wash(e.mask((d < 1) & (Y < 78)), '#0e1830', 0.26, 1.4, m); e.wash(e.mask((d < 1) & (Y > 80)), '#ffffff', 0.18, 1.2, m)
    for y in (19, 23.4, 27.8): e.put(e.rect(18, y, 26, 2.2), SOOT, 0.14, soft=0.4, edge=0.4, cast=0); e.line([(18, y + 2.8), (44, y + 2.8)], 0.8, '#ffffff', 0.36)
    for y in (16, 86): e.put(e.rect(6.4, y, 4, 7), STEEL, 0.6, soft=0.5, form=0.4, edge=0.95, cast=0.3)
    e.put(e.rect(22, 38, 18, 13), GOLD, 0.50, soft=0.7, form=0.3, tex=(0.09 * e.at(FINE, X, Y, 3) + 0.08 * (Y < 42)).astype(np.float32), edge=1, cast=0.45); [e.px(x, 39.6, '#5a3216') for x in (24, 38)]; write(e, 31, 44.8, str(n), 10, '#3a2016')
    e.put(e.rect(44, 54, 5, 14), STEEL, 0.62, soft=0.6, form=0.5, edge=1, cast=0.5); e.line([(45.2, 55.4), (45.2, 66)], 0.8, '#ffffff', 0.7)
    if n == 1: e.line([(43.6, 72), (43.6, 69), (48.4, 69), (48.4, 72)], 1.3, '#aab6c4'); casting(e, e.ell(46, 75, 4.6, 5), 0.34, seed=2, worn=0.4); e.line([(46, 74), (46, 77.6)], 1.4, '#0c0a10')
    return e


def washer(run):
    e = Easel(62, 84); X, Y = e.X, e.Y; lie(e, 62, 72); m = enamel(e, e.rect(4, 14, 54, 60), CREAM, 0.72, chips=0.14, rust=0.9, seed=3 + run, dust=0.05, foot=5); top(e, 3, 7, 56, 9, CREAM, 0.88); e.line([(6, 17.4), (56, 17.4)], 0.8, '#8a7c74', 0.5)
    e.line([(5, 27), (57, 27)], 1, '#7e7268', 0.6, m); e.line([(5, 28), (57, 28)], 0.8, '#ffffff', 0.6, m)
    ring = np.arctan2(Y - 47, X - 31); e.put(e.ell(31, 47, 18, 18), STEEL, 0.58, soft=1, form=0.25, tex=(0.20 * np.cos(ring * 2 + 1.1) + 0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.5); e.put(e.ell(31, 47, 15, 15), IRON, 0.28, soft=0.8, form=-0.3, edge=0.9, cast=0)
    hole = e.ell(31, 47, 13, 13); e.put(hole, SEA if run else SOOT, 0.40 if run else 0.16, soft=3, form=-0.3, edge=0.9, cast=0)
    if run:
        e.wash(e.poly([(18, 52), (26, 46), (34, 52), (44, 44), (44, 62), (18, 62)]), '#e2f5f8', 0.8, 1, hole); e.put(e.limb([(24, 42, 3), (32, 38, 3), (38, 43, 3)]), PLUM, 0.44, soft=1, edge=0.8, cast=0); e.line([(35, 52), (39, 54)], 2, '#ffd76a'); e.line([(39, 54), (39, 57)], 1.4, '#ffd76a')
        for i in range(9): e.put(e.ell(21 + 20 * rnd(i, 1, 6), 50 + 7 * rnd(i, 2, 6), 1.5, 1.5), SKY, 0.9, soft=0.4, form=0.4, edge=0.5, cast=0, clip=hole)
    else:
        for a in range(10): e.px(31 + 8 * cos(a * .63), 47 + 8 * sin(a * .63), '#4a4e60')
    e.wash(e.poly([(21, 42), (27, 36), (31, 35), (23, 46)]), '#ffffff', 0.5, 0.5, hole); e.put(e.rect(46, 42, 4, 10), STEEL, 0.7, soft=0.5, form=0.5, edge=1, cast=0.4)
    for x, R in ((12, RED if run else IRON), (20, IRON), (28, IRON)): e.put(e.ell(x, 21.6, 2.8, 2.8), R, 0.5, soft=0.6, form=0.5, edge=1, cast=0.4); e.px(x - 1, 20, '#ffffff')
    e.put(e.rect(38, 18, 15, 7), SOOT, 0.2, soft=0.6, form=0, edge=1, cast=0); write(e, 45.6, 21.6, '18:06' if run else '', 4.6, '#8df2a0'); return e


def sewing():
    e = Easel(62, 86); lie(e, 62, 74); e.put(e.poly([(10, 48), (15, 48), (19, 78), (12, 78)], False), IRON, 0.4, soft=0.8, form=0.4, edge=1); e.put(e.poly([(48, 48), (53, 48), (50, 78), (43, 78)], False), IRON, 0.4, soft=0.8, form=0.4, edge=1)
    e.put(e.rect(16, 68, 30, 4), IRON, 0.5, soft=0.7, form=0.4, edge=1, cast=0.3); slab(e, 4, 42, 54, 8, WOOD, 0.46, True); top(e, 2, 32, 58, 12, WOOD, 0.62, True)
    e.put(e.poly([(10, 34), (10, 12), (48, 12), (52, 18), (52, 34), (42, 34), (42, 22), (20, 22), (18, 34)]), SOOT, 0.36, soft=2, form=0.5, edge=1, cast=0.5); e.wash(e.rect(22, 15, 18, 2), '#ffd76a', 0.9, 0.3); e.put(e.ell(55, 22, 6, 7), STEEL, 0.62, soft=1, form=0.5, edge=1, cast=0.3); e.line([(14, 33), (14, 38)], 1.4, '#d8e4e4')
    e.put(e.ell(30, 10, 4, 3), ROSE, 0.6, soft=0.8, form=0.4, edge=1, cast=0.2); bottle(e, 30, 40, 11, GLASS, 0.7); return e


def icebox():
    """It was white once. Yellow round the handles, rust at the foot, a drawing nobody has taken down."""
    e = Easel(62, 108); X, Y = e.X, e.Y; lie(e, 62, 96); enamel(e, e.poly([(3, 10), (7, 6), (55, 6), (59, 10), (59, 98, 1), (3, 98, 1)]), HULL, 0.52, chips=0.1, seed=2)
    for y, h, k in ((11, 36, 3), (51, 42, 6)):
        m = enamel(e, e.poly([(8, y + 2), (10, y), (52, y), (54, y + 2), (54, y + h, 1), (8, y + h, 1)]), HULL, 0.72, chips=0.16, rust=1, seed=k, foot=6 if k == 6 else 0, form=0.24)
        e.wash(e.rect(10, y + 1, 42, 2.4), '#ffffff', 0.55, 0.6, m); e.wash(e.ell(15, y + h * .45, 11, 13), '#d8b878', 0.30, 4, m); e.wash(e.rect(49, y + 3, 4, h), '#4a6a88', 0.22, 1, m); scratch(e, m, 4, k, '#5a6a7a', 0.4)
    e.put(e.rect(8, 47.4, 46, 3.2), IRON, 0.24, soft=0.5, form=0, edge=0.5, cast=0)
    for y, h in ((20, 16), (58, 18)): e.put(e.rect(12, y, 4, h), STEEL, 0.62, soft=0.7, form=0.6, edge=1, cast=0.6); e.line([(13, y + 1.6), (13, y + h - 2)], 0.8, '#ffffff', 0.8)
    sheet(e, 28, 18, 16, 12, 0.92, 4, 0); e.line([(31, 22), (36, 27), (42, 20)], 1.4, '#c83a2e'); e.put(e.ell(36, 18, 1.8, 1.8), RED, 0.56, soft=0.5, form=0.5, edge=1, cast=0.3); return e


def ice():
    """A block from the ice works, with a key frozen in the middle of it."""
    e = Easel(66, 66); X, Y = e.X, e.Y; lie(e, 66, 54); e.wash(e.ell(33, 58, 30, 5), '#a8d8e8', 0.5, 1)
    f = e.poly([(6, 21, 1), (60, 21, 1), (58, 56), (54, 58, 1), (11, 58, 1), (7, 55)], False); c1, c2, cid, dx, dy = e.cells(X + 0.3 * Y, Y, 15, 4)
    e.put(f, SKY, 0.56, soft=1.2, form=0.14, fall=-0.16, tex=((rnd(cid, 1, 2) - .5) * 0.16 + 0.16 * step(1.0, 0.1, c2 - c1) + 0.05 * e.at(SOFT, X, Y, 9)).astype(np.float32), edge=1, cast=0.4)
    e.wash(e.ell(33, 38, 20, 12), '#e6f8ff', 0.5, 5, f)
    e.put(e.ell(25, 39, 5, 5), RUST, 0.52, soft=0.9, form=0.5, edge=0.9, cast=0); e.wash(e.ell(25, 39, 2.2, 2.2), '#a0dcf0', 1, 0.3); e.line([(30, 39), (46, 39)], 2.6, '#8a4a2a'); e.line([(42, 39), (42, 44)], 2, '#8a4a2a'); e.line([(46, 39), (46, 44)], 2, '#8a4a2a'); e.line([(30, 38.2), (46, 38.2)], 0.8, '#e6b070', 0.9); e.wash(e.rect(9, 28, 48, 24), '#c8f0fa', 0.30, 3, f)
    e.put(e.poly([(6, 21, 1), (17, 9, 1), (53, 8, 1), (60, 21, 1)], False), SKY, 0.84, soft=0.9, form=0.1, tex=(0.10 * e.at(SOFT, X, Y * 2, 8)).astype(np.float32), edge=0.9, cast=0); e.line([(7, 21.4), (59, 21.4)], 1.1, '#ffffff', 0.9)
    for p in ([(12, 52), (20, 27)], [(15, 52), (22, 31)], [(50, 54), (55, 30)]): e.line(p, 1.3, '#ffffff', 0.8, f)
    for p in ([(44, 22), (47, 29), (43, 33), (46, 37)], [(14, 57), (18, 50), (15, 46)]): e.line(p, 0.9, '#ffffff', 0.8, f)
    for i in range(14): e.px(12 + 42 * rnd(i, 1, 9), 28 + 26 * rnd(i, 2, 9), '#f4fdff')
    return e


def safe():
    e = Easel(62, 74); X, Y = e.X, e.Y; lie(e, 62, 62); feet(e, 5, 52, 64, IRON); casting(e, e.rect(3, 8, 56, 56), 0.36, seed=1, worn=0.2); top(e, 3, 3, 56, 7, IRON, 0.58)
    d = casting(e, e.rect(9, 15, 44, 43), 0.48, seed=4, worn=0.4, form=0.3); q = np.maximum(np.abs(X - 31) / 22, np.abs(Y - 36.5) / 21.5); [e.line(p, 1, '#c8963c', 0.9, d) for p in ([(13, 19), (49, 19)], [(49, 19), (49, 54)], [(49, 54), (13, 54)], [(13, 54), (13, 19)])]
    for x, y in ((12, 18), (50, 18), (12, 55), (50, 55)): rivet(e, x, y)
    for y in (22, 46): e.put(e.rect(5.4, y, 5, 8), IRON, 0.6, soft=0.6, form=0.5, edge=1, cast=0.4)
    e.put(e.ell(27, 36, 10.6, 10.6), STEEL, 0.50, soft=1, form=0.4, tex=(0.16 * np.cos(np.arctan2(Y - 36, X - 27) * 2 + 1)).astype(np.float32), edge=1, cast=0.55); e.put(e.ell(27, 36, 8.6, 8.6), IRON, 0.30, soft=0.8, form=0.2, edge=0.8, cast=0)
    for a in range(12): e.line([(27 + 6.4 * cos(a * pi / 6), 36 + 6.4 * sin(a * pi / 6)), (27 + 8 * cos(a * pi / 6), 36 + 8 * sin(a * pi / 6))], 0.9, '#f0ece0')
    e.put(e.ell(27, 36, 4, 4), STEEL, 0.62, soft=0.7, form=0.6, edge=1, cast=0.4); e.line([(27, 32.6), (27, 35)], 1, '#1b171d'); e.put(e.rect(43, 28, 4, 17), GOLD, 0.52, soft=0.7, form=0.5, edge=1, cast=0.55); e.line([(44, 29.6), (44, 43)], 0.8, '#fff0b0', 0.8); scratch(e, d, 8, 3, '#dfe8f0', 0.4); return e


def drum(oil):
    """Steel, rolled and seamed. The red one has lost paint where it was rolled; the blue one stands open under a gutter and is full of rain."""
    e = Easel(62, 78); X, Y = e.X, e.Y; R = RED if oil else SEA; lie(e, 62, 66); u = across(e, 8, 54); cap = lambda y: e.ell(31, y, 23, 6.4)
    b = enamel(e, e.join(e.rect(8, 13, 46, 52), cap(65)), R, 0.43, u, 0.44, chips=0.0, seed=oil + 3, fall=0.06, dust=0.08)
    dent = np.hypot((X - 42) / 7, (Y - 41) / 5); e.wash(e.mask((dent < 1) & (Y < 41)), '#14101c', 0.28, 1.4, b); e.wash(e.mask((dent < 1) & (Y > 43)), '#ffffff', 0.16, 1.2, b)
    for y in (29, 48):                                                                     # two hoops rolled out of the sheet itself: they follow the round
        c = y + 6.4 * np.sqrt(np.clip(1 - u * u, 0, 1)) - 1.2; h = e.mask((np.abs(Y - c - 1.6) < 1.9) & (np.abs(u) < 1)); e.put(h, R, 0.50, soft=0.6, form=0.45, fall=0, tex=(e.round_(u, 0.46) + 0.2 * band(u, -0.5, 0.08)).astype(np.float32), edge=0.55, cast=0.5)
        w = e.blot(h, 0.34, 3.4, y + oil); e.put(w, RUSTY, 0.42, soft=0.4, form=0.1, tex=(e.round_(u, 0.3) + 0.14 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0, cast=0); [e.streak(x, y + 9, 9, 2.6, '#6a341e', 0.5, b, int(x + y)) for x in (14, 25, 43)]
    foot = e.blot(e.cut(b, e.mask(Y > 60 + 4 * e.at(SOFT, X, Y, 6)), True), 0.62, 4, 5); e.put(foot, RUSTY, 0.34, soft=0.5, form=0.1, tex=(e.round_(u, 0.34) + 0.14 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0, cast=0)
    e.put(cap(13), R, 0.52, soft=0.8, form=0.4, edge=1, cast=0); e.line([(9, 11.4, .4), (16, 8.4), (28, 6.8), (40, 7.8, .5)], 0.9, '#ffffff', 0.5)
    if oil:
        e.put(e.ell(31, 13.6, 20.6, 5), R, 0.44, soft=0.8, form=-0.3, tex=(0.10 * e.at(SOFT, X, Y * 2, 8)).astype(np.float32), edge=0.7, cast=0); e.wash(e.ell(36, 14.6, 9, 2.6), '#1a0c12', 0.5, 1.2); casting(e, e.ell(41, 12.4, 4, 2.2), 0.46, seed=3); e.put(e.ell(20, 15, 2.4, 1.3), STEEL, 0.6, soft=0.4, form=0.4, edge=0.9)
        t = e.at(FINE, X, Y, 2.6); write(e, 31, 43.4, 'DẦU', 10, '#f6e4b0', 0.95); e.wash(e.cut(e.mask((t > 0.55) & (np.abs(Y - 42) < 7) & (np.abs(X - 31) < 15)), b, True), '#b43428', 0.8, 0.1); [e.streak(x, 16, h, 2.4, '#1c0e12', 0.7, b, int(x)) for x, h in ((45, 30), (48.6, 18))]
    else:
        w = e.ell(31, 14, 20.4, 5); e.put(w, SEA, 0.30, soft=1, form=-0.2, fall=-0.3, edge=0.8, cast=0); e.wash(e.poly([(14, 14), (24, 10.6), (34, 10.4), (22, 15.4)]), '#c8ecf6', 0.75, 0.6, w); e.line([(34, 16.4), (43, 15)], 1, '#dcf6f8', 0.8); e.put(e.ell(25, 15.6, 2.6, 1.3), LEAFR, 0.6, soft=0.4, edge=0.8, cast=0); e.put(e.ell(40, 12.4, 2, 1), PETAL, 0.8, soft=0.4, edge=0.8, cast=0)
    return e


def grave():
    e = Easel(74, 74); X, Y = e.X, e.Y; e.put(e.poly([(4, 62), (16, 50), (36, 46), (58, 50), (70, 61), (60, 70), (14, 70)]), EARTH, 0.40, soft=3, form=0.24, tex=(e.cobble(X, Y * 1.3, 4.6, 5, 0.5, 0.3, 0.15) + 0.06 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.4)
    s = granite(e, e.poly([(21, 53, 1), (22, 24), (27, 14), (36, 11), (46, 14), (51, 25), (51, 53, 1)]), 0.58, seed=3, damp=6, moss=0.16); knocked(e, ((49, 21, 3), (23, 44, 2.4)), s); e.crack([(45, 46), (42, 50), (44, 53)], s)
    for dx, dy, c, a in ((0.8, 0.9, '#f2f4f4', 0.6), (0, 0, '#2a2e42', 1)): write(e, 36 + dx, 28 + dy, 'NA', 11, c, a); [write(e, x + dx, 40 + dy, '7', 7.6, c, a) for x in (31, 41)]
    e.px(36, 42, '#2a2e42', 2, 1)
    e.line([(59, 64), (59, 30)], 2, '#5a3820'); e.line([(58.4, 62), (58.4, 31)], 0.8, '#c8965a')
    for a in range(4):
        q = a * pi / 2 + 0.4; R = (RED, GOLD, SKY, JADE)[a]; e.put(e.poly([(59, 28), (59 + 11 * cos(q), 28 + 11 * sin(q)), (59 + 9 * cos(q + 0.8), 28 + 9 * sin(q + 0.8))], False), R, 0.64, soft=0.6, form=0.2, edge=1, cast=0.3); e.put(e.poly([(59, 28), (59 + 9 * cos(q + 0.8), 28 + 9 * sin(q + 0.8)), (59 + 5 * cos(q + 1.0), 28 + 5 * sin(q + 1.0))], False), R, 0.40, soft=0.5, form=0.1, edge=0.6, cast=0)
    rivet(e, 59, 28, GOLD, 0.7, 1.6); e.tufts(8, 24, 66, 3, 5, 5); e.tufts(44, 66, 67, 4, 6, 5); blossom(e, 15, 62, 2.8, 0.88, 1); blossom(e, 25, 66, 3, 0.9, 2); blossom(e, 46, 66, 2.7, 0.84, 3); return e


def swing():
    e = Easel(74, 104); X, Y = e.X, e.Y; lie(e, 74, 92)
    for q in (-1, 1):
        x = 37 + q * 28; m = e.limb([(x + q * 5, 98, 2.8), (x, 10, 2.8)]); enamel(e, m, BRICK, 0.48, chips=0.0, seed=q + 3, form=0.45, soft=1.1); w = e.blot(m, 0.24, 5, q + 5); e.put(w, WOOD, 0.62, soft=0.5, form=0.3, tex=(0.14 * e.at(FINE, X, Y * 0.3, 3)).astype(np.float32), edge=0.35, cast=0); e.wash(e.cut(m, e.mask(Y > 88), True), '#2a1a18', 0.5, 2, m); e.tufts(x + q * 5 - 5, x + q * 5 + 5, 99, 3 + q, 4, 5)
    m = e.limb([(6, 10, 3.2), (68, 10, 3.2)]); enamel(e, m, BRICK, 0.58, chips=0.0, seed=8, form=0.45, soft=1.1); e.put(e.blot(m, 0.24, 5, 2), WOOD, 0.66, soft=0.5, form=0.3, edge=0.35, cast=0); [rivet(e, x, 10, IRON, 0.5, 1.8) for x in (9, 65)]
    for x in (26, 48):
        for y in range(12, 74, 1): e.px(x + (0.5 if (y // 2) % 2 else -0.5), y, '#8a6238' if y % 4 < 2 else '#dcb878', 2, 1, False)
        e.put(e.rect(x - 3, 7, 6, 7), IRON, 0.46, soft=0.6, form=0.4, edge=1, cast=0.3)
    s = e.put(e.poly([(20, 72), (54, 72), (55, 78), (19, 78)], False), WOOD, 0.56, soft=0.7, form=0.2, tex=e.boards(Y, X, 8, 4, vary=0.04, grain=0.16), edge=1, cast=0.5); e.wash(e.ell(37, 73.6, 11, 1.8), '#f2d2a0', 0.5, 1, s); return e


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
    e = Easel(38, 42); lie(e, 38, 32, 4); m = enamel(e, e.poly([(5, 14), (8, 11, 1), (28, 11, 1), (31, 14), (31, 36, 1), (5, 36, 1)]), RED, 0.44, chips=0.3, rust=1, seed=2, foot=4)
    for p in ([(9, 16), (27, 33)], [(27, 16), (9, 33)]): e.line(p, 2.2, '#7a2018', 0.9, m); e.line([(p[0][0], p[0][1] + 1.6), (p[1][0], p[1][1] + 1.6)], 0.8, '#ffb0a0', 0.45, m)
    e.put(e.limb([(10, 11, 1.8), (13, 6, 1.8), (22, 6, 1.8), (24, 11, 1.8)]), RED, 0.56, soft=0.6, form=0.5, edge=1, cast=0.3); e.put(e.limb([(28, 13, 2), (34, 6, 1.6)]), GOLD, 0.48, soft=0.7, form=0.5, edge=1); e.px(34, 6, '#1b171d'); return e


def shovel():
    e = Easel(34, 78); X, Y = e.X, e.Y; e.put(e.limb([(18, 50, 1.9), (15, 8, 1.9)]), WOOD, 0.54, soft=0.7, form=0.4, tex=grain(e, True, 2, a=0.2), edge=1, cast=0.4); e.put(e.limb([(9, 6, 1.9), (21, 5, 1.9)]), WOOD, 0.48, soft=0.7, form=0.5, tex=grain(e, False, 3), edge=1); m = e.poly([(11, 48, 1), (26, 47, 1), (27, 62), (19, 74, 1), (12, 63)]); e.put(m, STEEL, 0.54, soft=0.9, form=0.25, tex=(0.10 * e.at(FINE, X, Y, 3) + 0.10 * (X < 19)).astype(np.float32), edge=1, cast=0.4); e.line([(19, 48), (19.4, 62)], 1.2, '#2a3044', 0.7, m); e.wash(e.blot(m, 0.2, 5, 3), '#7a3c22', 0.7, 0.4, m); e.put(e.cut(e.blot(m, 0.6, 5, 6), e.mask(Y > 61), True), EARTH, 0.44, soft=0.5, form=0.2, tex=(0.12 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0.3, cast=0.2); return e


def mike2():
    e = Easel(40, 66); X, Y = e.X, e.Y; lie(e, 40, 56, 4); casting(e, e.ell(20, 57, 11, 4), 0.42, seed=2, worn=0.4); e.put(e.rect(18.2, 24, 3.8, 33), STEEL, 0.52, soft=0.6, form=0.1, tex=e.round_(across(e, 18, 22), 0.4), edge=1, cast=0.4); e.put(e.rect(16.6, 40, 7, 4), IRON, 0.5, soft=0.5, form=0.5, edge=1, cast=0.3)
    h = e.ell(20, 15, 9, 11); g = (np.sin((X + Y) * 2.3) > 0.2) | (np.sin((X - Y) * 2.3) > 0.2); d = np.hypot((X - 17) / 11, (Y - 10) / 14); e.put(h, STEEL, 0.64, soft=1, form=0.12, tex=(0.22 - 0.34 * d - 0.24 * ~g).astype(np.float32), edge=1, cast=0.4); e.put(e.rect(10.4, 14, 19.4, 3.4), IRON, 0.5, soft=0.5, form=0.4, edge=0.95, cast=0.3, clip=e.ell(20, 15, 10, 12)); return e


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
    """Sheets on a line: each hangs from two pegs, and its folds come from those two."""
    e = Easel(150, 92); X, Y = e.X, e.Y; e.line([(2, 8), (75, 14), (148, 8)], 1.8, '#c8a878')
    for k, (x, R) in enumerate(((8, CREAM), (44, MINT), (80, CREAM), (114, ROSE))):
        y = 11 + (3 if 0 < k < 3 else 0); s = (k % 2) * 2 - 1
        m = cloth(e, e.poly([(x, y, 1), (x + 10, y + 2.4), (x + 20, y + 2.4), (x + 30, y + 1, 1), (x + 31, y + 66, 1), (x + 24, y + 63), (x + 17, y + 67), (x + 9, y + 64.6), (x - 1, y + 67, 1)]), R, 0.72 if R is CREAM else 0.62, k + 2, 0.05, ((x + 5, y, x + 4 + s, y + 66, 4, 0.20), (x + 15, y + 8, x + 14 + 2 * s, y + 66, 5, 0.17), (x + 25, y, x + 25, y + 66, 4, 0.20)))
        for j in (62, 60.6): e.line([(x, y + j), (x + 15, y + j - 1), (x + 30, y + j - 1)], 0.8, '#ffffff' if j > 61 else '#7a7080', 0.35, m)
        if R is not CREAM: [e.line([(x, y + j), (x + 30, y + j)], 1.8, '#ffffff', 0.42, m) for j in (50, 54)]
        for q in (4, 26): e.put(e.rect(x + q - 1.6, y - 3.4, 3.2, 7.6), WOOD, 0.58, soft=0.4, form=0.3, edge=1, cast=0.4); e.px(x + q, y, '#3a2418')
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
    e = Easel(84, 120); X, Y = e.X, e.Y; R, l = {'go': (WOOD, 0.44), 'sat': (IRON, 0.42), 'kinh': (GOLD, 0.40), 'kinhnho': (JADE, 0.38)}[kind]
    fr = WOOD if kind == 'go' else IRON; ft = lambda up, s: grain(e, up, s) if kind == 'go' else (0.07 * e.at(FINE, X, Y, 3)).astype(np.float32)  # noqa: E731
    for x in (4, 73): e.put(e.rect(x, 12, 7, 108), fr, 0.36, soft=0.8, form=0.4, tex=ft(True, x), edge=1, cast=0.5)
    e.put(e.rect(3, 5, 78, 8.6), fr, 0.42, soft=0.8, form=0.4, tex=ft(False, 2), edge=1, cast=0.6); e.put(e.rect(11, 13, 62, 107), SOOT, 0.08, soft=3, form=0, edge=0.8, cast=0)
    if kind[:4] == 'kinh':
        for x in (12, 43):
            m = e.put(e.rect(x, 14, 29, 106), R, l, soft=0.9, form=0.25, tex=brushed(e, x, 0.07), edge=1, cast=0.3); e.put(e.rect(x + 4, 19, 21, 60), R, l - 0.16, soft=0.6, form=-0.3, edge=0.8, cast=0); glassy(e, e.rect(x + 5.4, 20.4, 18, 57), GLASS, 0.52, 0.5, x)
            e.line([(x + 5, 48), (x + 24, 48)], 2, '#3a2a1c' if kind == 'kinh' else '#103a2c', 0.85); panel(e, x + 5, 86, 19, 26, R, l + 0.04, x, brushed(e, x + 3, 0.07)); flaked(e, m, 0.16, x, near=2.4)
        for x in (37.6, 45.4): e.put(e.rect(x, 56, 3.4, 26), GOLD, 0.60, soft=0.6, form=0.6, edge=1, cast=0.6); e.line([(x + 1, 58), (x + 1, 79)], 0.8, '#fff6c8', 0.85)
        e.wash(e.rect(12, 113, 60, 7), '#0c0812', 0.5, 1.4); return e
    if kind == 'go':
        m = e.put(e.rect(12, 14, 60, 106), R, l, soft=0.9, form=0.15, tex=grain(e, True, 3), edge=1, cast=0.4)
        for y, h in ((21, 40), (69, 42)): panel(e, 20, y, 44, h, WOOD, 0.40, y); panel(e, 25, y + 5, 34, h - 10, WOOD, 0.48, y + 2, deep=1.6)
        e.wash(e.poly([(56, 56), (70, 56), (70, 82), (58, 80)]), '#f0c890', 0.28, 3, m); e.put(e.rect(60, 58, 7, 16), GOLD, 0.44, soft=0.5, form=0.3, edge=1, cast=0.4)
    else:
        m = enamel(e, e.rect(12, 14, 60, 106), IRON, 0.40, chips=0.24, rust=1, seed=3, dust=0.07); scratch(e, m, 9, 5, '#dfe8f0', 0.35)
        for y in (26, 92):
            s = casting(e, e.rect(12, y, 60, 8), 0.54, seed=y, form=0.35); [rivet(e, x, y + 4, r=1.8) for x in (18, 30, 42, 54, 66)]; [e.streak(x, y + 8, 12, 3, '#7a3c22', 0.55, m, int(x + y)) for x in (18, 42, 66)]
        e.put(e.rect(59, 57, 9, 18), STEEL, 0.5, soft=0.6, form=0.3, edge=1, cast=0.4)
    e.wash(e.rect(12, 112, 60, 8), '#0c0812', 0.5, 1.4); e.put(e.ell(63.5, 64, 3.6, 3.6), GOLD, 0.62, soft=0.9, form=0.6, edge=1, cast=0.6); e.px(62, 62, '#fff6c8'); e.px(63, 71, '#120a10', 1, 2); return e


def shutter():
    """Slats rolled out of thin steel: every one is round, two of them are bent, the paint has gone along the bottom."""
    e = Easel(116, 120); X, Y = e.X, e.Y
    for x in (3, 104): casting(e, e.rect(x, 18, 9, 102), 0.32, seed=x, form=0.4)
    dent = 1.6 * np.exp(-((X - 76) / 13) ** 2 - ((Y - 62) / 10) ** 2) - 1.1 * np.exp(-((X - 34) / 10) ** 2 - ((Y - 92) / 8) ** 2); t = ((Y + dent) % 8) / 8
    m = e.rect(11, 18, 94, 102); e.put(m, STEEL, 0.46, soft=1, form=0.03, fall=0.14, tex=(0.34 * (0.40 - t) + 0.16 * (t < 0.14) - 0.34 * (t > 0.88) + 0.05 * e.at(FINE, X * 0.3, Y, 3) + 0.06 * e.at(SOFT, X, Y * 0.5, 13)).astype(np.float32), edge=1, cast=0)
    e.wash(e.rect(11, 18, 94, 9), '#0c0a14', 0.5, 2.4, m); r = e.blot(e.cut(m, e.mask(Y > 86 + 12 * e.at(SOFT, X, Y, 12)), True), 0.34, 5, 4); e.put(r, RUSTY, 0.40, soft=0.4, form=0.1, tex=(0.34 * (0.40 - t) - 0.3 * (t > 0.88) + 0.12 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0, cast=0)
    for x in (22, 51, 90): e.streak(x, 26 + 16 * (x % 3), 40, 4, '#5a3424', 0.34, m, x)
    casting(e, e.rect(3, 4, 110, 16), 0.50, seed=6, form=0.34); [rivet(e, x, 12) for x in (8, 108)]; write(e, 58, 12.4, 'KHO HÀNH LÝ', 8, '#f0e4b0')
    e.put(e.rect(11, 112, 94, 8), STEEL, 0.40, soft=0.7, form=0.3, tex=(0.08 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.4)
    for x in (30, 58, 86): e.line([(x - 3.4, 105), (x - 3.4, 101), (x, 99), (x + 3.4, 101), (x + 3.4, 105)], 1.6, '#b8c4d0'); e.put(e.poly([(x - 5.4, 104, 1), (x + 5.4, 104, 1), (x + 5.4, 112), (x + 3, 115), (x - 3, 115), (x - 5.4, 112)]), GOLD, 0.48, soft=0.8, form=0.4, tex=(0.07 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.55); e.line([(x - 4.4, 105.4), (x + 4, 105.4)], 0.8, '#fff0b0', 0.8); e.put(e.ell(x, 108, 1.4, 1.4), SOOT, 0.1, soft=0.3, edge=0.6, cast=0); e.line([(x, 108), (x, 111.6)], 1.2, '#1b171d')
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
