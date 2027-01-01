"""The things of Hầm Ngục: what stands in its rooms (crates, jars, the cask that blows up, Cụ Rùa's stalls and what lies on them,
candlesticks, the stands of the event rooms, spikes, the way down) and the furniture along its high walls. chuyen-ham.png.

Built with the hands of quan.py, and under the same law: no flat face, no band of gloss. Underground everything is older: wood is damp
at the foot, iron has bled, stone is chipped and green where water runs. THINGS: name -> (painter, the point that stands).
Names: h_... stands on the floor; v<floor>_<place> hangs on the wall, its foot line at the foot of the wall (dist/scenery.js puts those into
the ground, so they take the light of the torches). What the game lays over a thing (flames, water, bubbles, runes) counts on the places
named in the comments."""
from math import cos, hypot, pi, sin

import numpy as np

import brush
from bay import CREAM, JADE, RED, SEA
from brush import FINE, SOFT, Ramp
from quan import CLAYR, DARKW, INN, LACQ, OLDB, STRW, Q, beam, block, bowl, case, cask, coals, glow, jar, nail, on_floor, post, stone, strap, wood, worn
from rig import BRICK, EARTH, GOLD, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SKY, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD
from stuff import BARKR, GLOW, GREYW, LEAFR, MOSSR, ROCK, RUST, SLATE, WARMR, rnd

WAX = Ramp('4a3a34 8a7460 c4ac84 e6d4aa f6ead0 fffaf0')
BLUE = Ramp('101a3a 1d3564 2c5c96 4590c0 78cbe0 c6f4f6')            # what glows in the cave
VIOL = Ramp('1a1234 35205c 573697 7f4eba ab77d8 dcb4f2')
TOMB = Ramp('2a1a1c 54392c 86603e b48a58 d6b27c f0d8a8')            # the warm sandstone of the third floor
BONE = Ramp('3a2e30 75655a ac9c84 d4c6a8 eee4cc fbf6e8')
BARKR2 = Ramp('1a1010 38231a 5f4029 86603f ab8258 cfae80')          # wet roots
GILT = Ramp('3a2014 77451c b07a28 dca83c f4d470 fff2b8')


def stones_tex(e, seed=0, a=0.10):
    return (a * e.at(SOFT, e.X + seed * 9, e.Y, 9) + 0.09 * e.at(FINE, e.X, e.Y, 4)).astype(np.float32)


# ==== what can be broken ======================================================================================
def crate(k):
    """46 x 50. Three that came down with three different hands: bound with iron, tied with rope, split and leaking straw."""
    e = Q(46, 50, 6, 4, 10, 7); X, Y = e.X, e.Y; on_floor(e, 1, 45, 47, 4, 6)
    b = case(e, 0, 0, 46, 49, (3, 6, 10)[k], (INN, DARKW, INN)[k], (0.50, 0.56, 0.47)[k], 0.36)
    if k == 0:
        for x in (7, 34): strap(e, x, 18, 4.4, 30, 0.46, 0.5); strap(e, x, 0.6, 4.4, 17, 0.62, 0.35); nail(e, x + 2, 22); nail(e, x + 2, 44); nail(e, x + 2, 4)
    if k == 1:
        for p in ([(21, 0), (22, 18), (21.5, 49)], [(0, 31), (23, 33), (46, 30.6)]): e.put(e.limb([(x, y, 1.5) for x, y in p]), STRW, 0.52, soft=0.7, form=0.5, tex=(0.24 * np.sin((X + Y) * 2.4)).astype(np.float32), edge=1, cast=0.6)
        e.put(e.ell(22, 32.6, 3.4, 2.8), STRW, 0.60, soft=0.9, form=0.5, tex=(0.2 * np.sin((X - Y) * 2.2)).astype(np.float32), edge=1, cast=0.4)
    if k == 2:
        h = e.poly([(27, 24), (34, 22.6), (37, 29), (33, 36), (28, 33), (25.6, 28)], False); e.put(h, SOOT, 0.20, soft=1, edge=1, cast=0)
        for q in range(9): a = -0.5 + q * 0.33; e.line([(31, 30), (31 + cos(a) * 5, 30 + sin(a) * 4), (31 + cos(a) * 8.5, 33 + sin(a) * 7)], 1, ('#e6c87e', '#cca256', '#a27a3e')[q % 3])
    e.moss(e.rect(0, 40, 46, 9), 0.10 + 0.05 * k, 4 + k, 5)
    return e


def cave_crate(k):
    """The same case after years in the mushroom cave: grey, soft, grown over."""
    e = Q(46, 50, 6, 10, 10, 7); X, Y = e.X, e.Y; on_floor(e, 1, 45, 47, 4, 6)
    b = case(e, 0, 0, 46, 49, (4, 8)[k], GREYW, 0.44, 0.36); e.moss(e.rect(0, 0, 46, 24), 0.22 + 0.10 * k, 3 + k, 7); e.moss(e.rect(0, 36, 46, 13), 0.16, 9 + k, 5)
    for x, y, h, w, R in (((34, 8, 9, 11, VIOL), (40, 12, 6, 8, VIOL), (4, 42, 6, 8, BLUE)), ((9, 7, 8, 10, BLUE), (4, 11, 5, 7, BLUE), (40, 44, 7, 9, VIOL)))[k]: shroom(e, x, y, h, w, R)
    return e


def shroom(e, x, y, h, w, R=BLUE, l=0.55):
    """A mushroom, its foot at (x, y): a pale stalk with a ring, a cap with gills in its shade and a few spots that give light."""
    e.put(e.limb([(x - 0.6, y, max(1, w * .13)), (x, y - h, max(0.9, w * .10))]), BONE, 0.52, soft=0.9, form=0.5, tex='up', grain=0.10, edge=1, cast=0.3)
    e.put(e.ell(x, y - h, w * .44, w * .13), R, l - 0.30, soft=0.6, form=0.1, tex=(0.14 * np.sin((e.X - x) * 3.4)).astype(np.float32), edge=1, cast=0.2)
    c = e.poly([(x - w / 2, y - h + w * .02), (x - w * .42, y - h - w * .24), (x - w * .1, y - h - w * .46), (x + w * .22, y - h - w * .42), (x + w * .46, y - h - w * .2), (x + w / 2, y - h + w * .02), (x, y - h + w * .09)])
    e.put(c, R, l, soft=w * .16, form=0.46, tex=0.10 * e.at(SOFT, e.X + x * 7, e.Y, 4), edge=1, cast=0.3)
    for k in range(3 if w > 9 else 2): a = rnd(k, int(x), 5); e.wash(e.ell(x - w * .28 + w * .52 * a, y - h - w * (.12 + .18 * rnd(k, int(y), 6)), max(0.9, w * .07), max(0.7, w * .05)), '#ecffff' if R is BLUE else '#f6e4ff', 0.95, 0.1, c)


def urn(k):
    """46 x 46. Grave jars: one painted, one with its cloth still tied, one mended with wire."""
    e = Q(46, 47, 6, 5, 10, 7); X, Y = e.X, e.Y; on_floor(e, 9, 38, 44, 4, 6); R = (CLAYR, TEAL, CLAYR)[k]
    m = jar(e, 23, 46, 43, 43, R, (0.52, 0.46, 0.44)[k], LINEN if k == 1 else None, k + 2)
    if k != 1: e.put(e.poly([(11, 3.4), (35, 3.4), (36.4, 7), (34, 8.4), (12, 8.4), (9.6, 7)]), R, 0.62 - 0.06 * k, soft=1, form=0.4, edge=1, cast=0.5); e.put(e.ell(23, 3.6, 11.4, 2.3), SOOT, 0.16, soft=0.6, edge=0.9, cast=0)
    if k == 0:
        for y, a in ((16, 1.4), (30, 1.8)): e.line([(3, y), (13, y + 1.9), (23, y + 2.5), (33, y + 1.9), (43, y)], a, '#3a4d78', 0.85, m)
        for q in range(7): x = 4.5 + q * 6.2; y = 23 + 2.4 * (1 - ((x - 23) / 20) ** 2); e.line([(x - 2.4, y + 2), (x, y - 2.2), (x + 2.4, y + 2)], 1.1, '#3a4d78', 0.85, m); e.wash(e.ell(x + 3.1, y - 2, 0.8, 0.8), '#f0d8a8', 0.9, 0, m)
    if k == 1:
        e.put(e.limb([(9, 10, 1.1), (23, 12, 1.2), (37, 10, 1.1)]), STRW, 0.5, soft=0.6, form=0.4, edge=1, cast=0.5); e.streak(14, 14, 22, 4, '#cfe8d8', 0.34, m, 2); e.streak(31, 13, 16, 3, '#16302e', 0.4, m, 4)
    if k == 2:
        e.crack([(20, 9), (23, 17), (18, 25), (22, 33), (19, 42)], m, 1.1); e.crack([(23, 17), (32, 20), (38, 27)], m, 0.9)
        for y in (15, 24, 35): e.line([(17, y), (21, y + 1), (25, y - 0.4)], 0.9, '#c9a86a', 1, m)
    e.wash(e.blot(m, 0.16, 7, k + 5), '#2a1a1c', 0.28, 0.9, m); e.moss(e.rect(6, 38, 34, 9), 0.10, 5 + k, 4)
    return e


def bomb_cask():
    """The red cask: 38 x 42. Its paint has come off the edges of the staves; the sign on it is the only clean thing."""
    e = Q(38, 43, 6, 7, 9, 7); X, Y = e.X, e.Y; on_floor(e, 5, 34, 40, 4, 6); m = cask(e, 19, 41, 38, 41, 4, LACQ, 0.52, True)
    e.wash(e.cut(e.blot(m, 0.20, 5, 7), e.mask(e.at(FINE, X * .5, Y * 2.2, 4) > 0.05), True), '#7a5236', 0.62, 0.3, m); e.wash(e.rect(0, 33, 38, 9), '#2a1014', 0.40, 3, m)
    f = e.poly([(19, 12.4), (23.6, 18.4), (22.8, 20.4), (26, 19.6), (27, 25), (23.6, 30.4), (19, 31.6), (14.4, 30.4), (11, 25), (12.4, 19.6), (15, 22), (15.6, 17)]); e.put(f, GILT, 0.66, soft=1.2, form=0.14, tex=0.12 * e.at(FINE, X, Y, 4), edge=1, cast=0.25)
    e.wash(e.poly([(19, 20), (22.4, 25), (21, 29.4), (17, 29.4), (15.6, 25)]), '#fff6d4', 0.95, 0.3, f)
    e.put(e.limb([(23, 3, 1), (25, -1.6, 0.9), (22.6, -4.4, 0.9)]), STRW, 0.62, soft=0.5, form=0.4, edge=1, cast=0.3); e.px(22, -6, '#ffcf5a', 2, 2); e.px(21, -7, '#ff8a3a')
    return e


# ==== Cụ Rùa's stall ==========================================================================================
def stall():
    """54 x 27, its middle at (27, 9): boards on two trestles, a red cloth that has been folded every night for years."""
    e = Q(54, 27, 6, 3, 9, 7); X, Y = e.X, e.Y; on_floor(e, 2, 52, 24, 4, 5)
    for x in (4, 45): post(e, x, 6, 26, 5, 0.42, DARKW, x)
    beam(e, 5, 18, 44, 3.4, 0.40, DARKW, 2)
    c = e.poly([(1, 7), (53, 7), (53.6, 16), (49, 18), (45, 16.4), (40, 18.4), (35, 16.6), (30, 18.6), (25, 16.8), (19, 18.6), (14, 16.6), (9, 18.4), (5, 16.6), (0.4, 17.6)]); e.put(c, LACQ, 0.46, soft=1.6, form=0.16, fall=0.10, tex=(0.17 * np.sin(X * 0.66 + 0.8) + 0.05 * np.sin(X * 2.9)).astype(np.float32), edge=1, cast=0.55)
    e.line([(1, 14.6), (9, 15.8), (14, 14.2), (19, 16), (25, 14.4), (30, 16), (35, 14.2), (40, 15.8), (45, 14), (49, 15.4), (53, 14)], 1.5, '#d8a648', 0.9, c)
    t = e.poly([(2, 0), (52, 0), (54, 7.4), (0, 7.4)], False); e.put(t, LACQ, 0.60, soft=1, form=0.10, tex=(0.07 * e.at(FINE, X, Y, 3) + 0.05 * np.sin(X * 1.9)).astype(np.float32), edge=1, cast=0.4)
    e.line([(3, 1.4), (51, 1.4)], 1, '#d8a648', 0.75, t); e.line([(0, 7), (54, 7)], 0.8, '#f0a078', 0.55, t); e.line([(18, 0), (17, 7)], 0.8, '#6a1c22', 0.5, t); e.line([(36, 0), (37, 7)], 0.8, '#6a1c22', 0.5, t)
    return e


def soup():
    e = Q(28, 24, 3, 4, 4, 2); X, Y = e.X, e.Y
    for s in (-1, 1): e.put(e.limb([(14 + s * 11, 10, 1.3), (14 + s * 14, 12.4, 1.3), (14 + s * 11.4, 15, 1.3)]), IRON, 0.5, soft=0.6, form=0.5, edge=1, cast=0.3)
    u = np.clip((X - 14) / 12, -1, 1); m = e.poly([(2, 8), (26, 8), (26, 15), (22, 22), (18, 23.4), (10, 23.4), (6, 22), (2, 15)]); e.put(m, IRON, 0.46, soft=1.4, form=0.2, tex=(e.round_(u, 0.40) + stones_tex(e, 2)).astype(np.float32), edge=1, cast=0.4); e.wash(e.blot(m, 0.16, 4, 3), RUST, 0.5, 0.4, m)
    e.put(e.ell(14, 8, 12.4, 4), IRON, 0.66, soft=0.7, form=0.3, edge=1, cast=0); s = e.put(e.ell(14, 8.2, 10.2, 2.9), BRICK, 0.62, soft=1, form=0.1, tex=0.12 * e.at(SOFT, X, Y, 4), edge=1, cast=0)
    for x, y, c in ((9, 8, '#f4d47a'), (14, 9.4, '#8fc05a'), (18.5, 7.6, '#f4ead0'), (12.4, 6.8, '#8fc05a'), (20, 9, '#f4d47a')): e.wash(e.ell(x, y, 1.3, 0.9), c, 1, 0.1, s)
    e.put(e.limb([(18, 8, 1.1), (23, 0, 1), (25, -2.4, 1.1)]), INN, 0.62, soft=0.6, form=0.5, edge=1, cast=0.3)
    return e


def armour():
    e = Q(28, 28, 3, 3, 4, 2); X, Y = e.X, e.Y
    b = e.poly([(7, 3), (11, 2), (14, 6), (17, 2), (21, 3), (24, 9), (23, 19), (24, 27, 1), (4, 27, 1), (5, 19), (4, 9)]); e.put(b, LEATH, 0.42, soft=2, form=0.34, tex=stones_tex(e, 3), edge=1, cast=0.4)
    for j, (y, w) in enumerate(((9, 8.4), (14, 8), (19, 8.2), (24, 9))):
        for s in (-1, 1): e.put(e.poly([(14 + s * 0.5, y - 3), (14 + s * w, y - 2.4), (14 + s * (w - .4), y + 2.4), (14 + s * 0.5, y + 3)], False), STEEL, 0.52 - 0.04 * j + 0.05 * (s < 0), soft=1, form=0.44, tex=0.12 * e.at(FINE, X + j * 9, Y, 4), edge=1, cast=0.4); nail(e, 14 + s * (w - 2), y)
    for s in (-1, 1): p = e.poly([(14 + s * 7, 2), (14 + s * 12, 3.4), (14 + s * 14, 8.6), (14 + s * 10, 11), (14 + s * 6.4, 8)]); e.put(p, STEEL, 0.60, soft=1.4, form=0.5, tex=0.10 * e.at(FINE, X, Y, 4), edge=1, cast=0.5); e.wash(e.blot(p, 0.16, 3, 4), RUST, 0.5, 0.3, p)
    e.put(e.rect(5, 20.6, 18, 2.6), LEATH, 0.30, soft=0.6, form=0.3, edge=1, cast=0.3); e.put(e.rect(12, 20, 4.4, 3.8), OLDB, 0.66, soft=0.6, form=0.4, edge=1, cast=0.2)
    return e


def rice():
    e = Q(28, 25, 3, 3, 4, 2); X, Y = e.X, e.Y; l = e.poly([(1, 20), (9, 15), (20, 15), (28, 20), (20, 24.6), (8, 24.6)]); e.put(l, LEAFR, 0.52, soft=1, form=0.3, tex=(0.12 * np.sin((X + Y * .4) * 1.7)).astype(np.float32), edge=1, cast=0.3); e.line([(2, 20), (27, 20)], 0.9, '#a9c768', 0.7, l)
    for x, y, r, z in ((18.6, 20, 7.6, 3), (10.4, 21, 8.4, 1)):
        m = e.poly([(x, y - r * 1.75), (x + r * .42, y - r * 1.5), (x + r, y - r * .25), (x + r * .8, y + r * .16), (x - r * .8, y + r * .16), (x - r, y - r * .25), (x - r * .42, y - r * 1.5)]); e.put(m, BONE, 0.74, soft=2, form=0.34, tex=(0.16 * e.at(FINE, X * 1.2 + z * 9, Y * 1.2, 3)).astype(np.float32), edge=1, cast=0.45)
        n = e.poly([(x - r * .36, y - r * .52), (x + r * .36, y - r * .52), (x + r * .42, y + r * .17), (x - r * .42, y + r * .17)], False); e.put(n, LEAFR, 0.20, soft=0.8, form=0.24, tex='lie', grain=0.16, edge=1, cast=0.2)
    return e


def whetstone():
    e = Q(30, 28, 3, 3, 4, 2); X, Y = e.X, e.Y; wood(e, e.poly([(1, 20), (28, 20), (30, 26), (0, 26)], False), 0.46, DARKW, w=20, seed=2)
    t = e.poly([(5, 14), (25, 14), (27, 19), (3, 19)], False); e.put(e.rect(3, 18.6, 24, 4.6), SLATE, 0.42, soft=1, form=0.24, tex=stones_tex(e, 4), edge=1, cast=0.3); e.put(t, SLATE, 0.66, soft=0.9, form=0.12, tex=stones_tex(e, 6), edge=1, cast=0); e.wash(e.ell(15, 16.4, 8, 1.7), '#cfe6ea', 0.5, 0.5, t)
    b = e.poly([(6, 17), (23.6, 1), (27, 0), (26.4, 4), (10, 19.4)], False); e.put(b, STEEL, 0.64, soft=1, form=0.34, tex=0.08 * e.at(FINE, X, Y, 4), edge=1, cast=0.5); e.line([(9.4, 18.4), (26, 3)], 1, '#f4fbff', 0.9, b)
    e.put(e.limb([(1.4, 21.6, 1.9), (7, 16.8, 1.7)]), LEATH, 0.46, soft=0.7, form=0.5, tex=(0.2 * np.sin((X - Y) * 2)).astype(np.float32), edge=1, cast=0.4); e.put(e.limb([(5, 13.6, 1.1), (10.6, 20, 1.1)]), OLDB, 0.6, soft=0.5, form=0.5, edge=1, cast=0.3)
    return e


def gift():
    """Nobody knows what is in it: a lacquer box tied with a gold band."""
    e = Q(28, 28, 3, 3, 4, 2); X, Y = e.X, e.Y; b = e.rect(3, 11, 22, 16); e.put(b, VIOL, 0.38, soft=1.4, form=0.16, fall=0.12, tex=stones_tex(e, 3, 0.07), edge=1, cast=0.4)
    for k in range(6): a, d = k / 6 * 2 * pi, 4; e.line([(8 + cos(a) * 2.4, 19 + sin(a) * 2.4), (8 + cos(a) * 3.6, 19 + sin(a) * 3.6)], 0.9, '#dca83c', 0.7, b); e.line([(20 + cos(a) * 2.4, 19 + sin(a) * 2.4), (20 + cos(a) * 3.6, 19 + sin(a) * 3.6)], 0.9, '#dca83c', 0.7, b)
    t = e.put(e.poly([(2, 6), (26, 6), (27, 12), (1, 12)], False), VIOL, 0.52, soft=1, form=0.2, tex=stones_tex(e, 5, 0.07), edge=1, cast=0.5); e.line([(2, 6.8), (26, 6.8)], 0.9, '#dcb4f2', 0.6, t)
    e.put(e.rect(12, 6, 4.4, 21), GILT, 0.56, soft=0.9, form=0.2, tex=(0.10 * np.sin(X * 3.4)).astype(np.float32), edge=1, cast=0.4)
    for s in (-1, 1): e.put(e.poly([(14, 6), (14 + s * 3.4, 1), (14 + s * 8.4, 0.6), (14 + s * 9, 4.4), (14 + s * 4, 6.6)]), GILT, 0.60, soft=1.1, form=0.45, edge=1, cast=0.3); e.line([(14, 6), (14 + s * 6, 3)], 0.8, '#77451c', 0.7)
    e.put(e.ell(14, 5.4, 2.4, 2.2), GILT, 0.66, soft=0.8, form=0.5, edge=1, cast=0.4)
    return e


def banner_flag():
    e = Q(28, 30, 3, 2, 4, 2); X, Y = e.X, e.Y; e.put(e.ell(5.4, 28, 5, 2), ROCK, 0.5, soft=0.8, form=0.4, edge=1, cast=0); e.put(e.limb([(5, 28, 1.3), (5, 2, 1.1)]), INN, 0.56, soft=0.6, form=0.5, tex='up', grain=0.14, edge=1, cast=0.3); e.put(e.ell(5, 1.2, 1.9, 1.9), GILT, 0.64, soft=0.6, form=0.5, edge=1, cast=0)
    f = e.poly([(6, 3, 1), (13, 2), (20, 4.4), (27, 3, 1), (25.4, 9), (27, 16, 1), (20, 17.6), (13, 15.4), (6, 16.6, 1)]); e.put(f, LEAFR, 0.60, soft=1.6, form=0.2, tex=(0.20 * np.sin((X + Y * .16) * 0.72 + 0.4) + 0.05 * np.sin(Y * 3)).astype(np.float32), edge=1, cast=0.4)
    h = e.poly([(16, 14), (11.4, 9.6), (11.6, 6.8), (14, 6.2), (16, 8), (18, 6.2), (20.4, 6.8), (20.6, 9.6)]); e.put(h, BONE, 0.80, soft=0.9, form=0.2, edge=0.8, cast=0.1, clip=f); e.line([(6.4, 15.4), (13, 14.2), (20, 16.4), (26, 15)], 1, '#dcb45c', 0.85, f)
    return e


# ==== what stands round the quiet rooms ========================================================================
def candle(h):
    """A candle that has stood here through many: wax in layers at its foot. The flame sits at (9, 2)."""
    e = Q(18, h + 6, 3, 4, 5, 3); X, Y = e.X, e.Y; y = h + 3; on_floor(e, 3, 14, y, 2, 3); e.put(e.poly([(1, y + 1), (3, y - 2.6), (7, y - 4), (11, y - 4), (15, y - 2.4), (17, y + 1), (12, y + 2.4), (5, y + 2.4)]), WAX, 0.46, soft=1.2, form=0.44, tex=0.10 * e.at(SOFT, X, Y, 4), edge=1, cast=0)
    u = np.clip((X - 9) / 3.4, -1, 1); m = e.put(e.rect(5.8, 2, 6.4, h), WAX, 0.58, soft=0.8, form=0.14, tex=e.round_(u, 0.40), edge=1, cast=0.2)
    for x, L in ((6.8, h * .5), (11, h * .72)): e.put(e.limb([(x, 3, 1), (x + 0.2, 3 + L, 1.3)]), WAX, 0.66, soft=0.6, form=0.4, edge=0.5, cast=0.3)
    e.put(e.ell(9, 2.2, 3.3, 1.3), WAX, 0.80, soft=0.5, form=0.1, edge=0.8, cast=0); e.wash(e.ell(9, 4, 3, 2.4), '#ffb45a', 0.42, 0.8, m); e.line([(9, 2), (9.2, -0.4)], 0.9, '#2a1a1c')
    return e


def candlestick():
    """Bronze, three arms: 34 x 62. The flames sit at (5, 7), (17, 4), (29, 7)."""
    e = Q(34, 64, 5, 4, 8, 5); X, Y = e.X, e.Y; on_floor(e, 7, 28, 61, 3, 5)
    for x, y, h in ((5, 7, 8), (29, 7, 8), (17, 4, 9)):
        u = np.clip((X - x) / 2.2, -1, 1); m = e.put(e.rect(x - 2.1, y, 4.2, h), WAX, 0.60, soft=0.6, form=0.1, tex=e.round_(u, 0.36), edge=1, cast=0.2); e.wash(e.ell(x, y + 1.6, 2, 1.8), '#ffb45a', 0.45, 0.6, m); e.put(e.limb([(x + 1.1, y + 1, 0.8), (x + 1.3, y + h * .7, 1)]), WAX, 0.74, soft=0.5, form=0.3, edge=0.4, cast=0.3)
    for s in (-1, 1): e.put(e.limb([(17, 30, 1.6), (17 + s * 7, 28, 1.5), (17 + s * 12, 22, 1.3), (17 + s * 12, 17, 1.2)]), OLDB, 0.50, soft=0.8, form=0.5, tex=0.10 * e.at(FINE, X, Y, 4), edge=1, cast=0.3); e.put(e.ell(17 + s * 6, 24, 2.6, 2.6), OLDB, 0.42, soft=0.7, form=0.4, edge=1, cast=0.2)
    for x, y in ((5, 15), (29, 15), (17, 13)): e.put(e.poly([(x - 4.6, y), (x + 4.6, y), (x + 2.6, y + 3.4), (x - 2.6, y + 3.4)], False), OLDB, 0.60, soft=0.8, form=0.5, edge=1, cast=0.4)
    u = np.clip((X - 17) / 2.6, -1, 1); e.put(e.limb([(17, 16, 1.8), (17, 55, 2.1)]), OLDB, 0.48, soft=0.8, form=0.16, tex=(e.round_(u, 0.42) + 0.10 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.3)
    for y, r in ((20, 3.2), (31, 3.6), (42, 2.9), (53, 3.4)): e.put(e.ell(17, y, r, r * .66), OLDB, 0.56, soft=0.7, form=0.5, edge=1, cast=0.4)
    b = e.poly([(7, 60), (10, 57), (15, 54.6), (19, 54.6), (24, 57), (27, 60), (26, 62.4), (8, 62.4)]); e.put(b, OLDB, 0.50, soft=1.3, form=0.45, tex=0.12 * e.at(SOFT, X, Y, 5), edge=1, cast=0.3); e.wash(e.blot(b, 0.2, 4, 2), '#4f7a64', 0.5, 0.4, b)
    return e


def brazier():
    """A fire basket of riveted iron: 38 x 36. The flames sit on a line at y 5, at 11, 19, 27."""
    e = Q(38, 37, 5, 4, 9, 5); X, Y = e.X, e.Y; on_floor(e, 4, 34, 34, 4, 5)
    for x0, x1, l in ((13, 11, 0.32), (25, 27, 0.30), (7, 3, 0.46), (31, 35, 0.40)): e.put(e.limb([(x0, 16, 1.7), (x1, 35 if l > .35 else 31, 1.5)]), IRON, l, soft=0.8, form=0.5, tex=0.10 * e.at(FINE, X, Y, 4), edge=1, cast=0.3)
    m = e.poly([(1, 5), (37, 5), (34, 15), (28, 19.4), (10, 19.4), (4, 15)]); e.put(m, IRON, 0.44, soft=2, form=0.44, tex=(0.12 * e.at(SOFT, X, Y, 6) + 0.05 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.4); e.wash(e.blot(m, 0.3, 5, 3), RUST, 0.6, 0.5, m)
    for x in (8, 15, 23, 30): e.put(e.rect(x - 1.3, 9, 2.6, 6), GLOW, 0.60, soft=0.6, form=0.1, edge=1, cast=0, clip=m)
    for x in (4, 11.5, 19, 26.5, 34): nail(e, x, 7)
    e.put(e.ell(19, 5, 18, 3.4), IRON, 0.64, soft=0.7, form=0.3, edge=0.95, cast=0); coals(e, 19, 5.2, 15.4, 2.5, 3); glow(e, m, 19, 7, 14, 0.30)
    return e


def shrooms():
    """Three that grew out of the wet: 30 x 32."""
    e = Q(30, 32, 4, 3, 7, 5); on_floor(e, 4, 26, 30, 3, 4); e.moss(e.ell(14, 30, 13, 2.6), 0.6, 3, 4)
    for x, y, h, w in ((20, 29, 17, 18), (8, 30.6, 10, 14), (27, 31, 5.6, 9)): shroom(e, x, y, h, w, BLUE, 0.56)
    return e


def cairn():
    """Stones somebody piled to find the way back: 36 x 30."""
    e = Q(36, 31, 5, 3, 9, 5); X, Y = e.X, e.Y; on_floor(e, 2, 34, 28, 4, 5); on = []
    for x, y, rx, ry, l, k in ((10, 24, 9.4, 6, 0.46, 1), (26, 24.6, 9, 5.4, 0.44, 2), (18, 17, 11, 5.6, 0.54, 3), (17, 9, 7.6, 4.4, 0.58, 4), (18.6, 3.6, 4.6, 3, 0.64, 5)):
        pts = [(x + rx * (0.86 + 0.26 * rnd(j, k, 3)) * cos(j / 8 * 2 * pi), y + ry * (0.86 + 0.26 * rnd(j, k, 4)) * sin(j / 8 * 2 * pi)) for j in range(8)]; m = e.poly(pts, True); e.put(m, ROCK, l, soft=1.8, form=0.46, tex=stones_tex(e, k), edge=1, cast=0.5); e.wash(e.blot(m, 0.12, 4, k), '#1d1b28', 0.4, 0.3, m); on.append(m)
    e.moss(e.cut(e.join(*on[:3]), e.rect(0, 0, 36, 13)), 0.2, 4, 5); e.tufts(2, 33, 30, seed=3, n=5, tall=3)
    return e


def straw_bale():
    """42 x 24. Somebody slept on it: pressed in the middle."""
    e = Q(42, 25, 5, 4, 9, 5); X, Y = e.X, e.Y; on_floor(e, 1, 40, 22, 4, 5)
    b = e.poly([(1, 9), (20, 10.6), (41, 9), (41.6, 22), (38, 24), (4, 24), (0.4, 22)], False); e.put(b, STRW, 0.42, soft=1.5, form=0.24, fall=0.16, tex=(0.26 * (rnd(np.floor(Y * 1.1 + 0.5 * np.sin(X * .3)), np.floor(X / 7), 3) - 0.5) + 0.10 * e.at(FINE, X * .3, Y * 2, 4)).astype(np.float32), edge=1, cast=0.4)
    t = e.poly([(3, 1.4), (12, 2.4), (21, 3.6), (30, 2.4), (39, 1.2), (41.6, 9.4), (21, 11), (0.4, 9.4)]); e.put(t, STRW, 0.62, soft=1.4, form=0.24, tex=(0.24 * (rnd(np.floor(Y * 1.1 + X * .10), np.floor(X / 6), 5) - 0.5) + 0.10 * e.at(FINE, X * .3, Y * 2, 4)).astype(np.float32), edge=1, cast=0)
    for x in (10, 31): e.put(e.limb([(x + 1, 1.6, 1), (x, 9.6, 1.1), (x, 23.6, 1)]), LEATH, 0.44, soft=0.6, form=0.4, tex=(0.2 * np.sin(Y * 3)).astype(np.float32), edge=1, cast=0.5)
    for k in range(20): x, y = 42 * rnd(k, 1, 7), (1 if k % 2 else 23) + 2 * rnd(k, 2, 7); a = 2.6 * (rnd(k, 3, 7) - 0.5); e.line([(x, y), (x + 3.4, y + a)], 0.9, ('#f0d8a4', '#d8b070', '#a27a3e')[k % 3])
    return e


# ==== the stands of the event rooms =============================================================================
def basin():
    """72 x 62, its middle at (36, 48). Water falls from (36, 18) to (36, 36); the water in the basin lies at y 34..42, x 7..65."""
    e = Q(72, 63, 6, 4, 10, 7); X, Y = e.X, e.Y; on_floor(e, 2, 70, 59, 5, 6)
    p = e.poly([(20, 40), (22, 10), (27, 2), (36, 0), (45, 2), (50, 10), (52, 40)]); stone(e, p, 0.50, w=14, h=9, seed=3); e.put(e.poly([(27, 9), (45, 9), (44, 20), (28, 20)]), STONEG, 0.58, soft=1.8, form=0.4, tex=stones_tex(e, 2), edge=1, cast=0.4)
    e.put(e.ell(36, 15.6, 4.6, 3.6), SOOT, 0.14, soft=0.6, edge=1, cast=0); e.put(e.poly([(31, 17), (41, 17), (39, 21), (33, 21)], False), STONEG, 0.70, soft=0.8, form=0.3, edge=1, cast=0.3)
    for s in (-1, 1): e.put(e.ell(36 + s * 5.6, 10.6, 1.8, 1.5), SOOT, 0.2, soft=0.4, edge=1, cast=0); e.line([(36 + s * 3, 8.6), (36 + s * 8, 7.6)], 1.3, '#3b3a4c', 0.9)
    b = e.poly([(0, 36), (72, 36), (70, 48), (64, 60), (8, 60), (2, 48)]); stone(e, b, 0.46, w=18, h=12, seed=6); e.put(e.ell(36, 37, 36, 7.4), STONEG, 0.64, soft=1.2, form=0.3, tex=stones_tex(e, 4), edge=1, cast=0)
    w = e.ell(36, 37.4, 30, 5); e.put(w, SEA, 0.44, soft=2, form=-0.2, tex=0.12 * e.at(FINE, X * .5, Y * 1.6, 5), edge=1, cast=0); e.wash(e.ell(36, 38, 9, 2.6), '#d8fbff', 0.6, 0.9, w); e.line([(12, 38), (22, 36.4)], 0.9, '#a8ecf4', 0.8, w); e.line([(46, 40.4), (58, 39)], 0.9, '#a8ecf4', 0.8, w)
    for x, L in ((12, 14), (59, 17), (30, 9)): e.streak(x, 42, L, 3.4, '#2b4a44', 0.5, b, x)
    e.moss(e.cut(b, w), 0.13, 4, 7); e.moss(p, 0.10, 6, 6); e.tufts(3, 18, 61, seed=2, n=5, tall=4); e.tufts(54, 70, 61, seed=5, n=5, tall=4)
    return e


def gourd_rack():
    """62 x 54, its middle at (31, 41). Gourds hang from the pole at x 17, 33, 47, from y 7."""
    e = Q(62, 54, 5, 3, 9, 6); on_floor(e, 2, 12, 51, 3, 5); on_floor(e, 50, 60, 51, 3, 5)
    for x in (3, 53): post(e, x, 4, 52, 6, 0.46, DARKW, x); e.put(e.poly([(x - 2, 52.6), (x + 1, 47), (x + 5, 47), (x + 8, 52.6)], False), ROCK, 0.5, soft=1, form=0.4, tex=stones_tex(e, x), edge=1, cast=0.3)
    t = beam(e, -1, 1, 64, 6.4, 0.60, INN, 3); worn(e, t, 0.14, 2)
    for x in (4, 54): e.put(e.limb([(x - 1, 2, 1.1), (x + 2, 6, 1.2), (x + 5, 2, 1.1)]), STRW, 0.56, soft=0.6, form=0.4, edge=1, cast=0.5)
    return e


def gourd():
    """16 x 32. Hangs from (8, 0)."""
    e = Q(16, 32, 2, 2, 4, 2); X, Y = e.X, e.Y; e.line([(8, -1), (8, 7)], 1.3, '#8a6a3c'); u = np.clip((X - 8) / 8, -1, 1)
    m = e.join(e.ell(8, 11, 4.8, 4.6), e.ell(8, 22.4, 7.4, 8)); e.put(m, Ramp('3a1a12 7a3e1a b8702a dc983e f2c068 fbe6b0'), 0.52, soft=1.6, form=0.2, tex=(e.round_(u, 0.40) + 0.12 * e.at(SOFT, X, Y, 5)).astype(np.float32), edge=1, cast=0.3)
    e.put(e.limb([(3.6, 15.4, 1), (8, 16.6, 1.1), (12.4, 15.4, 1)]), LACQ, 0.56, soft=0.5, form=0.4, edge=1, cast=0.5); e.put(e.rect(6.4, 4.6, 3.2, 3), INN, 0.5, soft=0.5, form=0.4, edge=1, cast=0.3); e.wash(e.blot(m, 0.12, 4, 2), '#5a2c14', 0.4, 0.4, m)
    return e


def hand(shut):
    """64 x 78, its middle at (28, 62): a stone hand from a wrist in a plinth, the palm open to take, or closed on what it took."""
    e = Q(66, 80, 5, 3, 9, 7); X, Y = e.X, e.Y; on_floor(e, 6, 52, 76, 5, 6); block(e, 6, 62, 44, 15, 0.50, seed=3, chips=5); block(e, 3, 57, 50, 8, 0.62, seed=5, chips=4)
    R, t = STONEG, lambda k: (0.13 * e.at(SOFT, X + k * 11, Y, 8) + 0.09 * e.at(FINE, X, Y, 4)).astype(np.float32)
    top = 16 if shut else 0
    for k, (x0, x1, y) in enumerate(((10, 6, 12), (20, 18.6, 3), (31, 31.4, 4), (41, 44, 13))):
        if shut: e.put(e.limb([(x0 + 1, 36, 6.3), (x0 + 1, 27 + abs(k - 1.5), 6.2)]), R, 0.54, soft=2, form=0.46, tex=t(k), edge=1, cast=0.5)
        else:
            e.put(e.limb([(x0 + 1, 36, 5.8), ((x0 + x1) / 2 + .6, (36 + y) / 2, 5.3), (x1, y + 4, 4.6)]), R, 0.52, soft=2, form=0.46, tex=t(k), edge=1, cast=0.5)
            for q in (0.36, 0.68): a, b = x0 + 1 + (x1 - x0 - 1) * q, 36 + (y + 4 - 36) * q; e.line([(a - 4, b + 0.6), (a, b + 1.4), (a + 4, b + 0.4)], 1, '#3b3a4c', 0.75)
    m = e.poly([(4, 34), (12, 30), (40, 30), (48, 34), (49, 46), (42, 58), (12, 58), (5, 46)]); e.put(m, R, 0.50, soft=4, form=0.40, tex=t(7), edge=1, cast=0.4)
    e.put(e.limb([(46, 50, 6), (55, 41, 5.4), (59 if not shut else 46, 32 if not shut else 36, 4.8)]), R, 0.55, soft=2, form=0.46, tex=t(9), edge=1, cast=0.5)
    if shut:
        for k in range(4): x = 9 + k * 10.6; e.put(e.poly([(x - 4.6, 34), (x + 4.8, 34), (x + 5, 46), (x, 49), (x - 4.8, 46)]), R, 0.58, soft=2, form=0.44, tex=t(k + 20), edge=1, cast=0.5); e.line([(x - 4, 40.5), (x + 4, 40.5)], 1, '#3b3a4c', 0.7)
    else:
        e.wash(e.ell(26, 45, 13, 9), '#2b2a3a', 0.42, 3, m); e.line([(10, 40), (20, 37), (34, 38), (42, 42)], 1, '#3b3a4c', 0.7, m); e.line([(14, 54), (20, 47), (32, 45)], 1, '#3b3a4c', 0.6, m)
    e.crack([(44, 32), (40, 40), (44, 48), (38, 57)], m, 1); e.moss(e.rect(2, 52, 52, 26), 0.14, 5, 6); e.moss(m, 0.07, 8, 5); e.tufts(4, 50, 78, seed=4, n=6, tall=4)
    return e


def jewel():
    """What the hand asks for: 18 x 16."""
    e = Q(18, 16, 2, 2, 3, 2); m = e.poly([(4, 0.6), (14, 0.6), (17.4, 5.6), (9, 15.4), (0.6, 5.6)], False); e.put(m, RED, 0.50, soft=1.2, form=0.2, tex=0.06 * e.at(FINE, e.X, e.Y, 4), edge=1, cast=0)
    for p, l in (([(4, 0.6), (9, 5), (0.6, 5.6)], 0.66), ([(4, 0.6), (14, 0.6), (9, 5)], 0.82), ([(14, 0.6), (17.4, 5.6), (9, 5)], 0.46), ([(0.6, 5.6), (9, 5), (9, 15.4)], 0.54), ([(17.4, 5.6), (9, 5), (9, 15.4)], 0.34)): e.put(e.poly(p, False), RED, l, soft=0.6, form=0.1, edge=0.3, cast=0)
    e.px(6, 2, '#fff0e8', 2, 1); e.px(5, 3, '#fff0e8')
    return e


def oath():
    """52 x 74, its middle at (26, 58). The sign is lit by the game on the dark field x 13..39, y 12..46."""
    e = Q(52, 74, 5, 3, 9, 7); X, Y = e.X, e.Y; on_floor(e, 2, 50, 70, 4, 6); block(e, 0, 58, 52, 14, 0.50, seed=4, chips=6); block(e, 3, 54, 46, 7, 0.62, seed=6, chips=3)
    m = e.poly([(7, 56), (8, 10), (13, 3), (22, 0), (34, 1.4), (42, 6), (44, 14), (45, 56)], False); e.put(m, SLATE, 0.46, soft=2.4, form=0.34, fall=0.06, tex=(0.14 * e.at(SOFT, X, Y, 10) + 0.09 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.4)
    f = e.poly([(13, 12), (39, 12), (39.4, 46), (12.6, 46)], False); e.put(f, SOOT, 0.26, soft=1.6, form=-0.34, tex=0.10 * e.at(FINE, X, Y, 4), edge=1, cast=0)
    for k in range(6): e.line([(15 + k * 4, 50.4), (16.6 + k * 4, 49.4), (17 + k * 4, 51.6)], 0.9, '#20242f', 0.9, m)
    e.crack([(42, 7), (38, 11), (41, 18), (43, 30)], m, 1); e.moss(e.cut(m, e.rect(11, 10, 30, 38)), 0.14, 5, 6); e.moss(e.rect(0, 54, 52, 18), 0.18, 8, 6); e.tufts(1, 51, 72, seed=6, n=7, tall=4)
    return e


def cage_back():
    """90 x 96, its middle at (45, 76): the floor of the cage and the bars behind whoever is in it."""
    e = Q(90, 98, 5, 3, 9, 7); X, Y = e.X, e.Y; on_floor(e, 2, 88, 94, 5, 6); f = e.poly([(4, 66), (86, 66), (89, 84), (1, 84)], False); wood(e, f, 0.34, DARKW, w=6, seed=3); wood(e, e.rect(1, 83, 88, 11), 0.40, DARKW, w=12, seed=5); strap(e, 1, 84, 88, 4, 0.46, 0.5)
    for k in range(24): x, y = 6 + 78 * rnd(k, 1, 3), 68 + 14 * rnd(k, 2, 3); e.line([(x, y), (x + 4, y + 2 * rnd(k, 3, 3) - 1)], 0.9, ('#cca256', '#a27a3e', '#e6c87e')[k % 3])
    for k in range(8): x = 6 + k * 11; e.put(e.limb([(x, 9, 1.3), (x, 67, 1.3)]), IRON, 0.30, soft=0.7, form=0.4, edge=1, cast=0.2)
    return e


def cage_front():
    """The bars in front, the roof, a lock as large as a fist at (45, 50)."""
    e = Q(90, 98, 5, 3, 9, 7); X, Y = e.X, e.Y
    for k in range(7):
        x = 5 + k * 13.3; u = np.clip((X - x) / 2.5, -1, 1); m = e.put(e.rect(x - 2.5, 8, 5, 78), IRON, 0.52, soft=0.9, form=0.1, tex=(e.round_(u, 0.44) + 0.10 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0); e.wash(e.blot(m, 0.26, 5, k), RUST, 0.6, 0.4, m); e.wash(e.rect(x - 2.5, 70, 5, 14), '#3a1c18', 0.4, 2, m)
    for y in (44, 80): strap(e, 1, y, 88, 5, 0.54, 0.4); [nail(e, 5 + k * 13.3, y + 2.4) for k in range(7)]
    t = e.put(e.poly([(3, 0), (87, 0), (90, 9), (0, 9)], False), IRON, 0.56, soft=1.4, form=0.34, tex=stones_tex(e, 3), edge=1, cast=0.5); e.wash(e.blot(t, 0.24, 7, 4), RUST, 0.6, 0.5, t)
    for x in (6, 24, 45, 66, 84): nail(e, x, 5)
    e.put(e.limb([(39.4, 45, 1.7), (39.6, 38, 1.7), (45, 35, 1.7), (50.4, 38, 1.7), (50.6, 45, 1.7)]), STEEL, 0.54, soft=0.7, form=0.5, edge=1, cast=0.5); b = e.poly([(35, 44), (55, 44), (56, 58), (52, 62), (38, 62), (34, 58)]); e.put(b, OLDB, 0.56, soft=1.6, form=0.44, tex=stones_tex(e, 5), edge=1, cast=0.6); e.wash(e.blot(b, 0.14, 4, 3), '#4f7a64', 0.5, 0.4, b)
    e.put(e.ell(45, 51, 2.5, 2.5), SOOT, 0.14, soft=0.4, edge=1, cast=0); e.put(e.poly([(44, 52), (46, 52), (47, 57.6), (43, 57.6)], False), SOOT, 0.14, soft=0.4, edge=0.8, cast=0); e.px(37, 46, '#f6e6b4', 4, 1)
    return e


def padlock():
    """18 x 20."""
    e = Q(18, 21, 2, 2, 4, 2); e.put(e.limb([(4.4, 9, 1.4), (4.6, 3.6, 1.4), (9, 1, 1.4), (13.4, 3.6, 1.4), (13.6, 9, 1.4)]), STEEL, 0.54, soft=0.6, form=0.5, edge=1, cast=0.4); b = e.poly([(1, 8), (17, 8), (17.4, 17), (14, 20.4), (4, 20.4), (0.6, 17)]); e.put(b, OLDB, 0.58, soft=1.4, form=0.42, tex=stones_tex(e, 5), edge=1, cast=0.4)
    e.wash(e.blot(b, 0.12, 3, 3), '#4f7a64', 0.5, 0.3, b); e.put(e.ell(9, 13, 1.9, 1.9), SOOT, 0.14, soft=0.4, edge=1, cast=0); e.put(e.rect(8.2, 13.4, 1.7, 4), SOOT, 0.14, soft=0.3, edge=0.8, cast=0)
    return e


# ==== doors, spikes, the way down ===============================================================================
def bar():
    """One bar of a gate, pointed: 8 x 46, its foot at (4, 46)."""
    e = Q(8, 46, 2, 2, 3, 1); u = np.clip((e.X - 4) / 3, -1, 1); m = e.put(e.rect(1, 7, 6, 39), IRON, 0.54, soft=0.8, form=0.1, tex=(e.round_(u, 0.46) + 0.12 * e.at(FINE, e.X, e.Y, 4)).astype(np.float32), edge=1, cast=0); e.wash(e.blot(m, 0.24, 4, 2), RUST, 0.62, 0.4, m)
    e.put(e.poly([(4, -1), (7, 5), (6, 9), (2, 9), (1, 5)], False), STEEL, 0.62, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.rect(0.4, 8, 7.2, 2.6), IRON, 0.62, soft=0.6, form=0.4, edge=1, cast=0.4)
    return e


def spikes(phase):
    """64 x 64, a plate let into the floor: worn iron with nine holes. phase 1: the points look out, 2: they stand."""
    e = Q(64, 64, 0, 0, 0, 0); X, Y = e.X, e.Y; e.put(e.rect(1, 1, 62, 62), SOOT, 0.20, soft=0.8, form=0, edge=0.9, cast=0)
    p = e.poly([(4, 3.4), (60, 3.4), (60.6, 4), (60.6, 60), (60, 60.6), (4, 60.6), (3.4, 60), (3.4, 4)], False); e.put(p, SLATE, 0.36, soft=1.4, form=0.34, tex=(0.10 * e.at(SOFT, X, Y, 12) + 0.08 * e.at(FINE, X, Y, 4) + 0.05 * np.sin((X + Y) * 1.1) * (e.at(SOFT, X, Y, 9) > 0)).astype(np.float32), edge=1, cast=0)
    e.wash(e.blot(p, 0.16, 11, 3), RUST, 0.42, 0.8, p)
    for q in ((20.7, 5), (41.3, 5)): e.line([(q[0] + 2.6, 5), (q[0] + 2.6, 59)], 0.8, '#171a26', 0.5, p)
    for x in (7, 57):
        for y in (7, 57): e.put(e.ell(x, y, 2, 1.8), STEEL, 0.44, soft=0.6, form=0.5, edge=1, cast=0.3)
    holes = [(14 + i * 18, 18 + j * 17) for j in range(3) for i in range(3)]
    for x, y in holes: e.put(e.ell(x, y, 6.2, 4), SLATE, 0.58, soft=0.7, form=0.34, edge=0.8, cast=0); e.put(e.ell(x, y + .3, 4.9, 3), SOOT, 0.08, soft=0.5, edge=1, cast=0); e.streak(x + 3, y + 3, 7, 2, '#3a1c18', 0.5, p, x)
    h = (0, 6, 15)[phase]
    if h:
        for x, y in holes: m = e.put(e.poly([(x, y - h), (x + 3.9, y + 0.6), (x, y + 2), (x - 3.9, y + 0.6)], False), STEEL, 0.50, soft=0.8, form=0.10, tex=((-0.20 * np.sign(X - x - 0.6)) + 0.08 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.5 if h > 9 else 0.2); e.px(x - 0.5, y - h + 1, '#ffb08a' if phase == 1 else '#ffffff', 1, 2)
    return e


def stairs():
    """100 x 82, its middle at (50, 40): a stone frame, seven worn steps that go down into the cold light."""
    e = Q(100, 82, 4, 3, 7, 6); X, Y = e.X, e.Y; on_floor(e, 2, 98, 78, 4, 4); m = e.rect(0, 0, 100, 80); stone(e, m, 0.52, w=19, h=10, seed=4)
    for k in range(5): block(e, k * 20, -1, 20, 9, 0.64, seed=10 + k, chips=2); block(e, k * 20, 71, 20, 9, 0.58, seed=20 + k, chips=2)
    for j in range(5): block(e, -1, 8 + j * 12.6, 11, 12.6, 0.60, seed=30 + j, chips=2); block(e, 90, 8 + j * 12.6, 11, 12.6, 0.50, seed=40 + j, chips=2)
    w = e.rect(10, 8, 80, 63); e.put(w, SOOT, 0.10, soft=3, form=0, edge=1, cast=0)
    for k in range(7):
        y = 62 - k * 8.4; l = 0.60 - k * 0.082; dip = 1.1 * np.exp(-((X - 50) / 20) ** 2); tr = e.mask((X > 10 + k) & (X < 90 - k) & (Y > y + dip) & (Y < y + 9 + dip)); e.put(tr, STONEG, l, soft=1, form=0.2, tex=(stones_tex(e, k, 0.12) + 0.08 * np.exp(-((X - 50) / 18) ** 2)).astype(np.float32), edge=1, cast=0)
        e.line([(11 + k, y + 0.8), (40, y + 1.5), (50, y + 2), (60, y + 1.5), (89 - k, y + 0.8)], 1, '#dfe9f4', max(0.1, 0.6 - k * 0.09)); e.wash(e.rect(10, y + 6.4, 80, 3), '#0c0c16', 0.45, 0.8, tr)
    e.wash(e.rect(10, 8, 80, 40), '#1c3a66', 0.34, 9, w); e.wash(e.rect(10, 8, 7, 63), '#0a0a14', 0.5, 2, w); e.wash(e.rect(10, 8, 80, 8), '#06060e', 0.7, 2, w); e.moss(e.cut(m, w), 0.09, 6, 6); e.tufts(0, 99, 81, seed=5, n=9, tall=4)
    return e


def sill(up):
    """What a gate slides into: a worn iron strip with a hole for each bar. Repeats: 60 long, or 57 in a wall at the side."""
    w, h = (10, 57) if up else (60, 10); e = Q(w, h, 0, 0, 0, 0); X, Y = e.X, e.Y; a = Y if up else X; n = 57 if up else 60
    e.put(e.mask(X > -9), SLATE, 0.28, soft=1, form=0, tex=(0.10 * np.sin(a / n * 2 * pi * 3) * np.sin(a / n * 2 * pi * 7 + 1) + 0.08 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=0, cast=0)
    e.wash(e.rect(0, 0, *((1.4, h) if up else (w, 1.4))), '#8b93a8', 0.6, 0.1); e.wash(e.rect(*((w - 1.6, 0, 2, h) if up else (0, h - 1.6, w, 2))), '#07060d', 0.8, 0.1)
    for p in ((11, 30, 49) if up else (10, 25, 40, 55)): x, y = (5, p) if up else (p, 5); e.put(e.ell(x, y, 4.4, 2.9), SOOT, 0.08, soft=0.4, edge=1, cast=0); e.wash(e.ell(x + 1, y + 3.4, 3, 1), '#6a3326', 0.5, 0.3)
    return e


def rail(up):
    """The iron across the bars. Repeats like the sill."""
    w, h = (5, 19) if up else (60, 6); e = Q(w, h, 0, 0, 0, 0); X, Y = e.X, e.Y; a, b, n = (Y, X, 19) if up else (X, Y, 60); u = (b - (w if up else h) / 2) / ((w if up else h) / 2)
    e.put(e.mask(X > -9), IRON, 0.52, soft=0.6, form=0, tex=(e.round_(u, 0.42) + 0.10 * np.sin(a / n * 2 * pi * 2 + 1) * np.sin(a / n * 2 * pi * 5)).astype(np.float32), edge=0, cast=0)
    for v in (0, 1): e.wash(e.rect(*((v * (w - 1), 0, 1, h) if up else (0, v * (h - 1), w, 1))), '#14101a', 0.95, 0)
    for k in range(1 if up else 2): x = 7 + k * 30; not up and e.wash(e.rect(x, 1, 9, 4), '#6f3a28', 0.5, 0.6)
    return e


def skull_piece():
    e = Q(16, 15, 2, 2, 4, 2); on_floor(e, 3, 14, 13, 1.6, 3); skully(e, 8, 12, 6.2); return e


def bone_piece():
    e = Q(20, 8, 2, 2, 4, 2); on_floor(e, 2, 18, 6, 1.6, 3); e.put(e.limb([(3, 5, 1.3), (17, 3, 1.3)]), BONE, 0.60, soft=0.6, form=0.5, edge=1, cast=0.3); [e.put(e.ell(x, y, 1.9, 1.7), BONE, 0.66, soft=0.6, form=0.5, edge=1, cast=0.2) for x, y in ((2.4, 3.8), (3, 6.4), (17, 1.6), (17.8, 4.2))]; return e


def pebble(k):
    w = (24, 15)[k]; e = Q(w, round(w * .62), 3, 2, 6, 4); on_floor(e, 1, w - 1, w * .56, 2, 4); pts = [(w / 2 + w / 2 * (.84 + .2 * rnd(j, k, 7)) * cos(j / 9 * 2 * pi), w * .3 + w * .28 * (.84 + .24 * rnd(j, k, 8)) * sin(j / 9 * 2 * pi)) for j in range(9)]; m = e.poly(pts); e.put(m, ROCK, 0.52, soft=w * .1, form=0.5, tex=stones_tex(e, k + 3), edge=1, cast=0); e.moss(m, 0.2, 3, k + 4); return e


def lily():
    e = Q(20, 12, 1, 3, 2, 2); m = e.cut(e.ell(10, 7, 9.4, 4.8), e.poly([(10, 7), (21, 5), (21, 9.6)], False)); e.put(m, LEAFR, 0.52, soft=1, form=0.3, tex=0.12 * e.at(FINE, e.X, e.Y, 4), edge=1, cast=0); [e.line([(10, 7), (10 + cos(a) * 8, 7 + sin(a) * 4)], 0.7, '#a8c56a', 0.5, m) for a in (1, 1.9, 2.8, 3.7, 4.6, 5.4)]
    for k in range(6): a = k / 6 * 2 * pi; e.put(e.ell(6 + cos(a) * 2.2, 4 + sin(a) * 1.3, 1.7, 1.3), Ramp('5a2444 a04a78 dd80ac f8b4d0 ffe0ee ffffff'), 0.62, soft=0.5, form=0.4, edge=0.6, cast=0.1)
    e.px(6, 4, '#ffe27a', 1, 1); return e


def chain_floor():
    """A chain from a plate in the floor, its last ring open. 130 x 22, the plate at the left."""
    e = Q(130, 24, 3, 2, 5, 3); e.put(e.rect(0, 3, 17, 14), IRON, 0.48, soft=1, form=0.3, tex=stones_tex(e, 2), edge=1, cast=0.4); [nail(e, x, y) for x in (3, 14) for y in (6, 14)]; e.put(e.cut(e.ell(8.6, 10, 4, 4), e.ell(8.6, 10, 2, 2)), STEEL, 0.5, soft=0.6, form=0.5, edge=1, cast=0.4)
    for k in range(13):
        x, y = 15 + k * 8, 12 + 5 * sin(k * .9)
        if k % 2: e.put(e.limb([(x - 4, y + 1.6 * cos(k * .9 - .5), 1.3), (x + 4, y + 1.6 * cos(k * .9 + .5), 1.3)]), STEEL, 0.44, soft=0.5, form=0.5, edge=1, cast=0.4)
        else: m = e.cut(e.ell(x, y, 5.2, 3.2), e.ell(x, y, 2.8, 1.2)); e.put(m, STEEL, 0.50, soft=0.6, form=0.5, edge=1, cast=0.4); e.wash(e.blot(m, .3, 3, k), RUST, .6, .3, m)
    e.put(e.cut(e.cut(e.ell(122, 11, 7, 6), e.ell(122, 11, 4.6, 3.8)), e.rect(126, 4, 9, 8)), IRON, 0.5, soft=0.6, form=0.5, edge=1, cast=0.4); return e


# ==== along the high walls ======================================================================================
# 38 px of wall above the foot line. Each is drawn about 46 x 38 with its foot at the bottom edge.
def W(w=46, h=38):
    return Q(w, h, 4, 3, 6, 4)


def blade(e, x, y, L, w=4.4, l=0.60):
    """A sword hanging point down from (x, y)."""
    e.put(e.poly([(x - w / 2, y + 7), (x + w / 2, y + 7), (x + w * .42, y + L - 4), (x, y + L), (x - w * .42, y + L - 4)], False), STEEL, l, soft=0.9, form=0.36, tex=0.10 * e.at(FINE, e.X, e.Y, 4), edge=1, cast=0.5); e.line([(x, y + 8), (x, y + L - 4)], 0.8, '#5c6a7c', 0.8)
    e.put(e.limb([(x - 4.2, y + 6.6, 1.3), (x + 4.2, y + 6.6, 1.3)]), OLDB, 0.58, soft=0.5, form=0.5, edge=1, cast=0.5); e.put(e.limb([(x, y + 1, 1.5), (x, y + 6, 1.4)]), LEATH, 0.46, soft=0.5, form=0.5, edge=1, cast=0.4); e.put(e.ell(x, y, 1.9, 1.8), OLDB, 0.62, soft=0.6, form=0.5, edge=1, cast=0.3)


def spear(e, x, y, foot, lean=0.0, R=INN):
    e.put(e.limb([(x, y + 7, 1.25), (x + lean, foot, 1.3)]), R, 0.56, soft=0.6, form=0.5, tex='up', grain=0.14, edge=1, cast=0.5); e.put(e.poly([(x, y), (x + 3.2, y + 5.4), (x + 1.2, y + 9.4), (x - 1.2, y + 9.4), (x - 3.2, y + 5.4)], False), STEEL, 0.64, soft=0.9, form=0.5, edge=1, cast=0.5); e.line([(x, y + 1), (x, y + 8)], 0.7, '#55606f', 0.9)


def axe(e, x, y, foot):
    e.put(e.limb([(x, y + 1, 1.3), (x, foot, 1.4)]), INN, 0.52, soft=0.6, form=0.5, tex='up', grain=0.14, edge=1, cast=0.5); m = e.poly([(x, y + 3), (x + 4, y + 1), (x + 8, y - .6), (x + 9.4, y + 6), (x + 8, y + 12), (x + 4, y + 9.4), (x, y + 9)]); e.put(m, STEEL, 0.54, soft=1.2, form=0.4, tex=0.12 * e.at(FINE, e.X, e.Y, 4), edge=1, cast=0.5); e.wash(e.blot(m, 0.2, 3, 2), RUST, 0.5, 0.3, m); e.line([(x + 8.4, y + .4), (x + 9.2, y + 6), (x + 8.4, y + 11)], 1, '#eef6fa', 0.8, m)


def shield(e, x, y, r, R=LACQ):
    u = e.ell(x, y, r, r); e.put(u, IRON, 0.56, soft=1, form=0.4, edge=1, cast=0.6); i = e.ell(x, y, r - 1.7, r - 1.7); e.put(i, R, 0.50, soft=2.6, form=0.34, tex=e.boards(e.X, e.Y, 4.4, 3, vary=0.09, grain=0.16), edge=0.9, cast=0); e.put(e.ell(x, y, r * .32, r * .32), OLDB, 0.60, soft=1, form=0.5, edge=1, cast=0.5)
    for k in range(6): a = k / 6 * 2 * pi; e.px(x + cos(a) * (r - .9), y + sin(a) * (r - .9), '#c8ccd0')


def rack(kind):
    e = W(); on_floor(e, 2, 44, 37, 2, 3); b = wood(e, e.rect(2, 4, 42, 33), 0.24, DARKW, True, 7, 3)
    for y in (6.6, 27): beam(e, 0, y, 46, 3.4, 0.46, INN, int(y)); [nail(e, x, y + 2) for x in (3, 43)]
    if kind: blade(e, 8, 3, 29, 4.4); axe(e, 16, 5, 36); blade(e, 30.6, 4, 27, 5); spear(e, 39.6, -2, 37, 0)
    else: spear(e, 7, -2, 37, 0.6); spear(e, 14, -1, 37, -0.4); blade(e, 39, 4, 28); shield(e, 26, 19, 9.4)
    for x in (7, 14, 39) if not kind else (8, 16, 30.6, 39.6): e.put(e.limb([(x - 2, 28, 0.9), (x, 29.4, 1), (x + 2, 28, 0.9)]), LEATH, 0.56, soft=0.4, form=0.4, edge=1, cast=0.4)
    return e


def books(k):
    e = W(46, 39); X, Y = e.X, e.Y; wood(e, e.rect(0, 1, 46, 38), 0.38, DARKW, True, 9, 2 + k); e.put(e.rect(3, 4, 40, 32), SOOT, 0.16, soft=2, form=0, edge=1, cast=0); cl = (WINE, NAVY, MOSSR, OCHRE, PLUM, BRICK, TEAL, LEATH)
    for j, y in enumerate((14, 25, 36)):
        x, i = 3.6, 0
        while x < 42:
            r, w = rnd(i, j, 61 + k), 2.6 + 2.4 * rnd(i, j, 62 + k); w = min(w, 43 - x)
            if r > 0.88 and x < 34: [e.put(e.rect(x + .5 * q, y - 2.6 * (q + 1), 8 - q, 2.5), cl[(i + q * 3) % 8], 0.50, soft=0.6, form=0.4, edge=0.95, cast=0.3) for q in range(3)]; x += 9; i += 1; continue
            if r < 0.09: x += 3.4; i += 1; continue
            h = 6.6 + 2.6 * rnd(i, j, 63 + k); b = e.put(e.rect(x, y - h, w, h), cl[int(rnd(i, j, 64 + k) * 7.99)], 0.52 + 0.1 * (rnd(i, j, 65 + k) - .5), soft=0.7, form=0.4, tex=0.08 * e.at(FINE, X, Y, 4), edge=0.95, cast=0.3); e.wash(e.rect(x + .5, y - h * .76, w - 1, 0.9), '#dcb45c', 0.8, 0.05, b); x += w + .2; i += 1
        beam(e, 2, y, 42, 2.2, 0.50, INN, j)
    beam(e, -1, -1, 48, 4.6, 0.58, INN, 5); e.wash(e.rect(3, 4, 40, 3), '#08060c', 0.5, 1)
    if k: e.line([(4, 5), (8, 9), (12, 5)], 0.6, '#b8b4c4', 0.5); e.line([(4, 9), (8, 9)], 0.5, '#b8b4c4', 0.5)
    return e


def altar():
    """Coloured glass in a pointed window, an altar cloth, two candles that still burn."""
    e = W(46, 39); X, Y = e.X, e.Y; f = e.poly([(9, 30, 1), (9, 13), (13, 5), (23, -1, 1), (33, 5), (37, 13), (37, 30, 1)]); e.put(f, STONEG, 0.58, soft=1.4, form=0.4, tex=stones_tex(e, 2), edge=1, cast=0.5); g = e.poly([(12, 28, 1), (12, 14), (15.4, 7), (23, 2.4, 1), (30.6, 7), (34, 14), (34, 28, 1)]); e.put(g, SOOT, 0.2, soft=1, edge=1, cast=0)
    hue = (BLUE, VIOL, LACQ, JADE, GILT); cx, cy = 23, 15
    for k in range(8): a0, a1 = k / 8 * 2 * pi, (k + 1) / 8 * 2 * pi; e.put(e.poly([(cx + cos(a0 + .07) * 4.6, cy + sin(a0 + .07) * 4.6), (cx + cos(a0 + .05) * 16, cy + sin(a0 + .05) * 16), (cx + cos(a1 - .05) * 16, cy + sin(a1 - .05) * 16), (cx + cos(a1 - .07) * 4.6, cy + sin(a1 - .07) * 4.6)], False), hue[k % 4], 0.56 + .08 * (k % 2), soft=1.4, form=-0.1, tex=0.16 * e.at(SOFT, X, Y, 4), edge=0.9, cast=0, clip=g)
    e.put(e.ell(cx, cy, 3.9, 3.9), GILT, 0.72, soft=1, form=0.1, edge=1, cast=0); e.line([(12, 21), (34, 21)], 0.9, '#1c1a28', 0.9)
    c = e.poly([(3, 29), (43, 29), (44, 38), (2, 38)], False); e.put(c, LINEN, 0.56, soft=1.2, form=0.2, tex=(0.14 * np.sin(X * 1.2)).astype(np.float32), edge=1, cast=0.5); e.line([(2, 35.6), (44, 35.6)], 1.2, '#b23c30', 0.85, c); block(e, 1, 26.4, 44, 4, 0.66, seed=3, chips=2)
    for x in (6, 40): e.put(e.rect(x - 1.5, 17, 3, 10), WAX, 0.66, soft=0.5, form=0.4, edge=1, cast=0.4); e.put(e.ell(x, 27, 3, 1.3), OLDB, 0.6, soft=0.5, form=0.4, edge=1, cast=0.3); e.put(e.poly([(x, 10.6), (x + 1.9, 14.6), (x, 17), (x - 1.9, 14.6)]), GLOW, 0.72, soft=0.7, form=0, edge=0.6, cast=0); e.px(x - .5, 14, '#fffbe6', 1, 2)
    return e


def casks():
    """Three casks on their sides, the heads towards you."""
    e = W(50, 40); X, Y = e.X, e.Y; on_floor(e, 1, 49, 39, 2, 3)
    for k, (x, y, r) in enumerate(((25, 12, 11), (12.4, 28, 11.4), (37.6, 28, 11.4))):
        d = np.hypot(X - x, Y - y); m = e.put(e.ell(x, y, r, r), INN, 0.40, soft=1, form=0.4, tex=(0.12 * np.sin(np.arctan2(Y - y, X - x) * 16)).astype(np.float32), edge=1, cast=0.5); e.put(e.ell(x, y, r - .9, r - .9), IRON, 0.50, soft=0.6, form=0.3, tex=0.1 * e.at(FINE, X, Y, 4), edge=0.9, cast=0)
        h = e.ell(x, y, r - 2.3, r - 2.3); e.put(h, INN, 0.52, soft=1, form=0.10, tex=e.boards(X + k * 7, Y, 4.2, k + 4, vary=0.14, grain=0.18), edge=1, cast=0); e.wash(e.mask((d > r - 4.4) & (d < r - 2)), '#1c0e0c', 0.4, 0.8, h); b = e.rect(x - r, y - 1.6, 2 * r, 3.2); e.put(b, INN, 0.62, soft=0.8, form=0.3, tex='lie', grain=0.14, edge=0.95, cast=0.4, clip=h)
        if k: e.put(e.rect(x - 1.2, y + 3.6, 2.4, 3), OLDB, 0.56, soft=0.5, form=0.4, edge=1, cast=0.4); e.put(e.limb([(x - 2.6, y + 3.4, .9), (x + 2.6, y + 3.4, .9)]), OLDB, 0.66, soft=0.5, form=0.4, edge=1, cast=0.3); e.streak(x + .2, y + 6.4, 5, 1.6, '#3a0f1c', 0.7, h, k)
        else: e.put(e.ell(x + 2, y + 5, 1.3, 1.2), SOOT, 0.2, soft=0.3, edge=1, cast=0)
    wood(e, e.rect(0, 37, 50, 3), 0.40, DARKW, w=9, seed=3)
    return e


def forge():
    """A wall forge that still glows, and an anvil on its block."""
    e = W(54, 40); X, Y = e.X, e.Y; on_floor(e, 2, 52, 39, 2, 3); m = stone(e, e.poly([(1, 39), (1, 15), (6, 9), (9, -2), (25, -2), (28, 9), (33, 15), (33, 39)], False), 0.44, WARMR, 9, 6, 3); h = e.poly([(7, 36, 1), (7, 25), (11, 20), (17, 18), (23, 20), (27, 25), (27, 36, 1)]); e.put(h, SOOT, 0.12, soft=2, edge=1, cast=0); e.wash(e.ell(17, 33, 11, 8), '#d85a20', 0.7, 3, h); coals(e, 17, 34, 9, 3, 4); e.wash(e.ell(17, 33, 5, 1.8), '#fff0b0', 0.7, 1, h); block(e, -1, 12, 36, 4, 0.56, WARMR, 3, 2); block(e, 3, 36, 28, 4, 0.52, WARMR, 4, 2); e.wash(e.ell(17, 17, 12, 5), '#120a10', 0.5, 2.4, m); glow(e, m, 17, 30, 15, 0.2)
    u = np.clip((X - 44) / 6, -1, 1); e.put(e.poly([(38, 29), (50, 29), (51, 39), (37, 39)], False), INN, 0.42, soft=1, form=0.1, tex=(e.bark(X, Y, 3, 4) + e.round_(u, .3)).astype(np.float32), edge=1, cast=0.4); e.put(e.poly([(36, 19), (52, 19), (52, 22.4), (47, 25), (47.6, 27), (49, 30), (39, 30), (40.4, 27), (41, 25), (37, 22.6), (32.6, 20)], False), STEEL, 0.40, soft=1, form=0.5, tex=stones_tex(e, 6), edge=1, cast=0.5); e.line([(35, 19.6), (52, 19.6)], 1, '#dfe9f0', 0.8); e.put(e.limb([(44, 18, 1), (51, 12, 1)]), INN, 0.56, soft=0.5, form=0.5, edge=1, cast=0.4); e.put(e.poly([(41, 14.6), (45.6, 17), (43.6, 20), (39.6, 17.6)], False), IRON, 0.56, soft=0.6, form=0.5, edge=1, cast=0.4)
    return e


def cell():
    e = W(46, 38); X, Y = e.X, e.Y; block(e, -1, -1, 48, 5, 0.52, seed=3); h = e.rect(2, 4, 42, 33); e.put(h, SOOT, 0.12, soft=3, form=0, edge=1, cast=0); e.wash(e.ell(23, 36, 18, 5), '#4a3a2c', 0.5, 2, h); skully(e, 13, 33); e.put(e.limb([(20, 35, 1), (30, 33.6, 1)]), BONE, 0.56, soft=0.5, form=0.5, edge=1, cast=0.3); e.put(e.limb([(31, 7, .8), (31.4, 16, .8)]), IRON, 0.5, soft=0.4, form=0.5, edge=1, cast=0); e.put(e.ell(31.6, 18, 2.3, 2.4), IRON, 0.5, soft=0.5, form=0.4, edge=1, cast=0); e.wash(e.ell(31.6, 18, 1.1, 1.2), '#0c0810', 1, 0)
    for k in range(7): x = 4 + k * 6.3; m = e.put(e.rect(x - 1.5, 4, 3, 33), IRON, 0.54, soft=0.6, form=0.1, tex=(e.round_(np.clip((X - x) / 1.6, -1, 1), .42) + 0.10 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.3); e.wash(e.blot(m, 0.26, 4, k), RUST, 0.6, 0.3, m)
    for y in (11, 27): strap(e, 2, y, 42, 2.8, 0.56, 0.4)
    e.put(e.rect(33, 16.4, 7, 7.6), IRON, 0.60, soft=0.8, form=0.4, edge=1, cast=0.5); e.put(e.ell(36.6, 19.6, 1.1, 1.3), SOOT, 0.1, soft=0.2, edge=0.8, cast=0)
    return e


def skully(e, x, y, r=4.4):
    m = e.join(e.ell(x, y - r * .7, r, r * .86), e.rect(x - r * .55, y - r * .4, r * 1.1, r * .8)); e.put(m, BONE, 0.62, soft=1.2, form=0.4, tex=0.08 * e.at(FINE, e.X, e.Y, 3), edge=1, cast=0.4)
    for s in (-1, 1): e.wash(e.ell(x + s * r * .42, y - r * .56, r * .27, r * .3), '#1c1218', 1, 0.05)
    e.px(x - .4, y - r * .1, '#1c1218', 1, 1); e.line([(x - r * .3, y + r * .2), (x + r * .3, y + r * .2)], 0.7, '#7a6858', 0.9)


def banner():
    """A hunting banner, its edge eaten by moths: 26 x 36."""
    e = W(26, 36); X, Y = e.X, e.Y; c = e.poly([(3, 3), (23, 3), (23, 24), (20, 30), (17, 25), (13, 34), (9, 26), (6, 31), (3, 25)], False); e.put(c, LACQ, 0.46, soft=1.4, form=0.16, fall=0.14, tex=(0.18 * np.sin(X * 0.92 + 1 + Y * .05) + 0.05 * np.sin(Y * 3)).astype(np.float32), edge=1, cast=0.6); e.line([(5.4, 4), (5.4, 24)], 1, '#d8a648', 0.8, c); e.line([(20.6, 4), (20.6, 23)], 1, '#d8a648', 0.8, c)
    e.put(e.ell(13, 13.4, 4.9, 4.9), GILT, 0.56, soft=1, form=0.3, tex=0.14 * e.at(SOFT, X, Y, 4), edge=0.8, cast=0.2, clip=c); e.wash(e.ell(13, 13.4, 3.3, 3.3), '#7a2226', 1, 0.1, c); e.line([(13, 9.6), (13, 17.4)], 1.2, '#f0cf78', 1, c); e.line([(9.8, 13.4), (16.2, 13.4)], 1.2, '#f0cf78', 1, c); e.wash(e.ell(17, 22, 1.2, 1.6), '#1a0c12', 1, 0.1, c)
    beam(e, 0, 0, 26, 3.6, 0.56, INN, 2); [e.put(e.ell(x, 1.8, 1.9, 2.2), GILT, 0.60, soft=0.6, form=0.5, edge=1, cast=0.3) for x in (0.4, 25.6)]
    return e


def window():
    e = W(30, 27); X, Y = e.X, e.Y; block(e, 0, 0, 30, 5, 0.60, seed=2); block(e, 0, 21, 30, 5, 0.64, seed=4)
    for x in (1, 24): block(e, x, 4, 5, 18, 0.52, seed=5 + x)
    h = e.rect(6, 5, 18, 16); e.put(h, NAVY, 0.24, soft=2, form=0, fall=-0.3, edge=1, cast=0); e.wash(e.ell(18, 9, 2.6, 2.6), '#cfe4f4', 0.85, 0.4, h)
    for x in (9.4, 15, 20.6): m = e.put(e.rect(x - 1.1, 4, 2.2, 18), IRON, 0.56, soft=0.5, form=0.5, edge=1, cast=0.3); e.wash(e.blot(m, .25, 3, 2), RUST, .6, .3, m)
    e.streak(9, 25, 2, 2, RUST, 0.5, None, 1); return e


def chains():
    e = W(24, 34)
    for x, n in ((5, 6), (18, 4)):
        nail(e, x, 1); e.put(e.rect(x - 2.4, 0, 4.8, 3), IRON, 0.50, soft=0.6, form=0.4, edge=1, cast=0.4)
        for k in range(n):
            y = 5 + k * 4.4
            if k % 2: e.put(e.rect(x - .8, y - 2.4, 1.7, 5), IRON, 0.58, soft=0.4, form=0.5, edge=1, cast=0.4)
            else: m = e.cut(e.ell(x, y, 2.5, 3), e.ell(x, y, 0.9, 1.4)); e.put(m, IRON, 0.54, soft=0.5, form=0.5, edge=1, cast=0.4); e.wash(e.blot(m, .3, 2, k), RUST, .6, .2, m)
        m = e.cut(e.ell(x, 6 + n * 4.4, 3.8, 3.2), e.ell(x, 6 + n * 4.4, 2, 1.6)); e.put(m, IRON, 0.48, soft=0.6, form=0.5, edge=1, cast=0.5)
    return e


# ---- the mushroom cave
def crystal(e, x, y, h, w, lean=0.0, R=BLUE, l=0.5):
    """One crystal from its foot (x, y): three faces, a broken tip, light caught inside."""
    t = (x + lean * h, y - h); a, b, c, d = (x - w / 2, y), (x + w / 2, y), (x + w / 2 + lean * h * .8, y - h * .8), (x - w / 2 + lean * h * .76, y - h * .74); m = e.put(e.poly([a, b, c, t, d], False), R, l, soft=1, form=0.1, tex=(0.10 * e.at(SOFT, e.X + x * 5, e.Y, 5)).astype(np.float32), edge=1, cast=0.4); q = (x - w * .08, y); r = (x - w * .02 + lean * h * .74, y - h * .72)
    e.put(e.poly([a, q, r, t, d], False), R, l + 0.22, soft=0.8, form=0.1, tex=0.08 * e.at(FINE, e.X, e.Y, 4), edge=0.3, cast=0); e.line([q, r, t], 0.8, '#effcff', 0.75, m); e.wash(e.ell(x, y - 1, w * .8, 3), '#0b1224', 0.45, 1.2, m); e.line([(x - w * .34, y - h * .3), (x - w * .30 + lean * h * .2, y - h * .5)], 0.8, '#ffffff', 0.8, m)


def w_shrooms():
    e = W(48, 39); on_floor(e, 4, 44, 38, 2, 3)
    for x, y, h, w, R in ((35, 38, 24, 26, VIOL), (11, 38.4, 17, 22, BLUE), (24, 39, 8, 13, VIOL), (43.6, 39, 6, 8, BLUE), (3.6, 39, 5, 7, VIOL)): shroom(e, x, y, h, w, R)
    e.moss(e.rect(2, 36, 44, 3), 0.3, 4, 4); return e


def w_webs():
    """A web in the corner; what it caught hangs wrapped."""
    e = W(48, 39); X, Y = e.X, e.Y; c = '#b9b4cc'
    for q in range(6): a = q / 5 * 1.5; e.line([(1, 0), (1 + cos(a) * 42, sin(a) * 36)], 0.98, c, 1)
    for z in (11, 21, 31): e.line([(1 + cos(q / 24 * 1.5) * z * 1.18 * (1 - .12 * sin(q / 24 * 5 * pi) ** 2), sin(q / 24 * 1.5) * z * (1 - .12 * sin(q / 24 * 5 * pi) ** 2)) for q in range(25)], 0.94, '#9a94b0', 1)
    for x, y, rx, ry, k in ((36, 23, 5.4, 9, 1), (25, 29, 4, 7, 2)):
        e.line([(x, 0), (x, y - ry + 1)], 1.1, c, 1); m = e.poly([(x - rx * .3, y - ry), (x + rx * .3, y - ry), (x + rx, y - ry * .2), (x + rx * .7, y + ry * .7), (x, y + ry), (x - rx * .7, y + ry * .7), (x - rx, y - ry * .2)]); e.put(m, BONE, 0.50, soft=1.6, form=0.44, tex=(0.16 * np.sin((Y + X * .35) * 2.3) + 0.08 * np.sin((Y - X * .5) * 1.7)).astype(np.float32), edge=1, cast=0.5)
    e.put(e.ell(12, 11, 2.3, 2), SOOT, 0.3, soft=0.6, form=0.4, edge=1, cast=0)
    for s in (-1, 1): [e.line([(12 + s * 2, 11), (12 + s * 4.6, 9 + k * 2), (12 + s * 5.6, 12 + k * 1.6)], 0.7, '#14101c') for k in range(3)]
    e.px(11, 11, '#ff6a5a'); e.px(13, 11, '#ff6a5a'); return e


def w_crystals():
    e = W(48, 40); on_floor(e, 6, 42, 39, 2, 3)
    for q in ((10, 39, 24, 8, -.24, BLUE, .46), (38, 39, 19, 7, .32, VIOL, .48), (30, 39, 30, 9, .12, BLUE, .48), (19, 39, 38, 11, -.04, BLUE, .52), (26, 39.6, 14, 6, .1, VIOL, .54), (5, 39.6, 9, 5, -.3, VIOL, .5), (43, 39.6, 9, 4, .2, BLUE, .5)): crystal(e, *q)
    for k in range(6): x = 4 + 40 * rnd(k, 1, 4); e.put(e.ell(x, 39, 2.6, 1.6), ROCK, 0.44, soft=0.6, form=0.5, edge=1, cast=0.2)
    return e


def w_hole():
    """A dark mouth the wind comes out of, roots over it."""
    e = W(48, 38); X, Y = e.X, e.Y; h = e.poly([(7, 36), (5, 24), (9, 12), (18, 6), (30, 5), (40, 11), (44, 23), (42, 36), (24, 38)]); e.put(h, SOOT, 0.10, soft=3, form=0, edge=1, cast=0); e.wash(e.ell(24, 22, 9, 8), '#1a2038', 0.6, 3, h)
    for k in range(10):
        x = 4 + k * 4.5; L = 11 + 20 * rnd(k, 1, 8); p = [(x + 1.7 * sin(j * 1.3 + k), L * j / 5 - 1, 1.9 * (1 - j / 6.4)) for j in range(6)]; e.put(e.limb(p), BARKR2, 0.52, soft=0.7, form=0.5, tex=0.16 * e.at(FINE, X * 1.5, Y * .5, 4), edge=1, cast=0.5); x2, y2, _ = p[2]; e.line([(x2, y2), (x2 + 3, y2 + 4), (x2 + 2.4, y2 + 7)], 0.8, '#8f6846', 0.9)
    for x, y in ((4, 33), (9, 36.6), (40, 36), (45, 33)): e.put(e.ell(x, y, 4, 3), ROCK, 0.46, soft=1, form=0.5, tex=stones_tex(e, x), edge=1, cast=0.4)
    return e


def w_cart():
    """A cart full of ore on a bit of rail, a pick against the wall, a lamp."""
    e = W(50, 39); X, Y = e.X, e.Y; on_floor(e, 1, 48, 38, 2, 3)
    for y in (36, 38): e.put(e.limb([(-1, y, .8), (36, y, .8)]), IRON, 0.5, soft=0.4, form=0.5, edge=1, cast=0.3)
    for x, y, r, R in ((8, 13, 5, ROCK), (16, 10, 6, ROCK), (25, 12, 5.4, ROCK), (12, 9, 3.4, GILT), (21, 8, 3.2, BLUE), (28, 14, 3, GILT)): e.put(e.poly([(x + r * (.8 + .3 * rnd(j, int(x), 3)) * cos(j / 7 * 2 * pi), y + r * .8 * (.8 + .3 * rnd(j, int(x), 4)) * sin(j / 7 * 2 * pi)) for j in range(7)], False), R, 0.54, soft=1, form=0.5, tex=stones_tex(e, x), edge=1, cast=0.5)
    m = e.poly([(0, 14), (33, 14), (30, 31), (3, 31)], False); e.put(m, IRON, 0.46, soft=1.2, form=0.2, fall=0.12, tex=(0.12 * e.at(SOFT, X, Y, 7) + 0.07 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.5); e.wash(e.blot(m, 0.34, 6, 3), RUST, 0.6, 0.6, m); strap(e, -1, 13, 35, 3, 0.60, 0.3); [nail(e, x, 19) for x in (4, 12, 21, 29)]; e.line([(11, 17), (11.6, 31)], 0.9, '#1a1620', 0.6); e.line([(22, 17), (21.6, 31)], 0.9, '#1a1620', 0.6)
    for x in (8, 25): e.put(e.ell(x, 33.6, 3.9, 3.9), IRON, 0.42, soft=0.9, form=0.5, edge=1, cast=0.4); e.put(e.ell(x, 33.6, 1.4, 1.4), STEEL, 0.6, soft=0.5, form=0.4, edge=0.9, cast=0)
    e.put(e.limb([(40, 38, 1.4), (43, 7, 1.3)]), INN, 0.56, soft=0.6, form=0.5, tex='up', grain=0.14, edge=1, cast=0.5); e.put(e.limb([(35, 12, .7), (39, 7.4, 1.5), (43.4, 6, 1.8), (48, 8, 1.4), (51, 13, .7)]), STEEL, 0.52, soft=0.7, form=0.5, edge=1, cast=0.5)
    return e


def w_spring():
    """Water down the rock, a little basin of stones it has made itself."""
    e = W(44, 39); X, Y = e.X, e.Y; c = e.poly([(13, 0), (31, 0), (33, 12), (30, 22), (33, 34), (11, 34), (14, 22), (11, 12)]); e.put(c, ROCK, 0.24, soft=2, form=-0.2, tex=stones_tex(e, 3), edge=0.9, cast=0)
    w = e.poly([(15, -1), (29, -1), (30.6, 12), (28, 22), (30, 36), (14, 36), (16, 22), (13.4, 12)]); e.put(w, SEA, 0.56, soft=2, form=0.1, fall=-0.1, tex=(0.26 * e.at(FINE, X * 1.9, Y * .35, 4) + 0.10 * np.sin(X * 2.1)).astype(np.float32), edge=0.7, cast=0.2); [e.line([(x, 2 + 5 * rnd(k, 1, 3)), (x + .6, 18), (x + .2, 32)], 0.9, '#e6fbff', 0.75, w) for k, x in enumerate((17, 20.4, 24, 27))]
    e.put(e.ell(22, 36, 20, 4), SEA, 0.44, soft=1.4, form=-0.1, tex=0.10 * e.at(FINE, X * .5, Y * 2, 4), edge=1, cast=0); [e.put(e.ell(x, y, r, r * .5), BONE, 0.86, soft=0.6, form=0.2, edge=0.3, cast=0) for x, y, r in ((15, 34.6, 3), (20, 35.6, 3.4), (26, 35, 3.2), (30, 34.4, 2.4))]
    for x, y, r in ((2, 36, 4), (8, 38.4, 3.6), (36, 38, 4), (42, 35.4, 3.8)): e.put(e.ell(x, y, r, r * .66), ROCK, 0.48, soft=1, form=0.5, tex=stones_tex(e, x), edge=1, cast=0.4)
    e.moss(e.rect(8, 0, 6, 30), 0.3, 4, 4); e.moss(e.rect(30, 0, 6, 30), 0.3, 6, 4); e.moss(e.rect(0, 33, 10, 6), 0.25, 7, 4); return e


def w_bats():
    """Three asleep, wrapped in their wings."""
    e = W(48, 32); X, Y = e.X, e.Y
    for x, y, k in ((9, 0, 1), (25, 4, 2), (40, 1, 3)):
        m = e.poly([(x - 1, y - 1), (x + 1, y - 1), (x + 4, y + 6), (x + 6.6, y + 14), (x + 4, y + 19), (x, y + 21), (x - 4, y + 19), (x - 6.6, y + 14), (x - 4, y + 6)]); e.put(m, VIOL, 0.36, soft=2, form=0.34, tex=(0.10 * np.sin((X - x) * 1.6 * (1 + .03 * (Y - y)))).astype(np.float32), edge=1, cast=0.5); e.line([(x, y), (x + .8, y + 11), (x - .4, y + 20)], 1, '#160f26', 0.85, m); e.line([(x - 1, y), (x - 4.4, y + 9), (x - 4.6, y + 17)], 0.8, '#9a78c8', 0.6, m)
        e.put(e.ell(x, y + 22, 3.9, 3.5), LEATH, 0.36, soft=1, form=0.44, tex=0.12 * e.at(FINE, X, Y, 3), edge=1, cast=0.3); [e.put(e.poly([(x + s * 1.2, y + 24), (x + s * 4.6, y + 28.4), (x + s * 4.2, y + 22)], False), LEATH, 0.42, soft=0.6, form=0.4, edge=1, cast=0.2) for s in (-1, 1)]; [e.line([(x + s * 1, y + 22.6), (x + s * 2.6, y + 22.2)], 0.8, '#100a14') for s in (-1, 1)]
    return e


def w_small(k):
    """What grows at the foot of the wall between the torches: crystals, or little lights."""
    e = W(44, 30)
    if k == 0: [crystal(e, *q) for q in ((6, 30, 13, 5, -.2, BLUE, .48), (37, 30, 15, 6, .22, BLUE, .48), (15, 30, 24, 7, -.05, BLUE, .5), (29, 30, 20, 6, .1, VIOL, .5), (22, 30, 12, 5, 0, BLUE, .54))]
    else: [shroom(e, x, 30, h, w, R) for x, h, w, R in ((7, 12, 13, VIOL), (18, 8, 9, BLUE), (28, 14, 15, VIOL), (38, 7, 9, BLUE), (13, 5, 6, VIOL))]
    e.moss(e.rect(2, 28, 40, 2), 0.3, 4, 4); return e


# ---- the tomb
def w_sun():
    """A gold sun above an altar, offerings in bowls of bronze."""
    e = W(46, 40); X, Y = e.X, e.Y; cx, cy = 23, 12
    for k in range(12): a = k / 12 * 2 * pi; e.put(e.poly([(cx + cos(a - .16) * 9, cy + sin(a - .16) * 9), (cx + cos(a) * 14, cy + sin(a) * 13), (cx + cos(a + .16) * 9, cy + sin(a + .16) * 9)], False), GILT, 0.48, soft=0.7, form=0.4, edge=1, cast=0.5)
    e.put(e.ell(cx, cy, 9.6, 9.4), GILT, 0.50, soft=1.6, form=0.4, tex=0.12 * e.at(SOFT, X, Y, 4), edge=1, cast=0.5); e.put(e.ell(cx, cy, 6.6, 6.4), GILT, 0.38, soft=1.2, form=-0.3, tex=0.10 * e.at(FINE, X, Y, 4), edge=0.8, cast=0); e.put(e.ell(cx - .3, cy - .3, 3.9, 3.8), GILT, 0.64, soft=1.2, form=0.5, edge=0.9, cast=0.3); e.streak(18, 16, 5, 1.6, '#4f7a64', 0.5, None, 2)
    stone(e, e.rect(3, 29, 40, 11), 0.46, TOMB, 14, 6, 4); block(e, 0, 25.4, 46, 5, 0.66, TOMB, 5, 3); c = e.poly([(16, 26), (30, 26), (30, 37), (26.6, 35), (23, 38), (19.4, 35), (16, 37)], False); e.put(c, LACQ, 0.48, soft=1, form=0.14, tex=(0.14 * np.sin(X * 1.5)).astype(np.float32), edge=1, cast=0.5); e.line([(17.4, 27), (17.4, 35)], 0.9, '#d8a648', 0.9, c); e.line([(28.6, 27), (28.6, 35)], 0.9, '#d8a648', 0.9, c)
    for x in (8, 38): e.put(e.poly([(x - 4.4, 21), (x + 4.4, 21), (x + 2, 25.6), (x - 2, 25.6)]), OLDB, 0.54, soft=0.9, form=0.5, edge=1, cast=0.4); e.put(e.poly([(x, 13.4), (x + 2.6, 18.4), (x, 21.4), (x - 2.6, 18.4)]), GLOW, 0.70, soft=0.8, form=0, edge=0.6, cast=0); e.px(x - .5, 18, '#fffbe6', 1, 2)
    return e


def w_coffins():
    """Two coffins that stand in the wall, faces painted long ago."""
    e = W(48, 39); X, Y = e.X, e.Y; on_floor(e, 2, 46, 38, 2, 3)
    for k, x in enumerate((12, 36)):
        m = e.poly([(x - 5, 0), (x + 5, 0), (x + 9.4, 9), (x + 6.4, 38.6, 1), (x - 6.4, 38.6, 1), (x - 9.4, 9)], True); e.put(m, TOMB, 0.48, soft=2.2, form=0.44, tex=stones_tex(e, k + 2, 0.08), edge=1, cast=0.5); i = e.poly([(x - 3.6, 2.4), (x + 3.6, 2.4), (x + 7, 9.6), (x + 4.6, 36), (x - 4.6, 36), (x - 7, 9.6)], True); e.put(i, (TEAL, WINE)[k], 0.40, soft=1.6, form=0.3, tex=0.10 * e.at(FINE, X, Y, 4), edge=0.8, cast=0)
        for y in (18, 24, 30): e.line([(x - 6, y), (x, y + 1.6), (x + 6, y)], 1.3, '#e0b25a', 0.9, i)
        e.put(e.ell(x, 8.4, 4, 4.6), TOMB, 0.64, soft=1.2, form=0.4, edge=1, cast=0.3); e.put(e.poly([(x - 4.4, 9), (x - 3.6, 3.4), (x, 2.2), (x + 3.6, 3.4), (x + 4.4, 9), (x + 2.6, 5), (x - 2.6, 5)]), GILT, 0.52, soft=0.7, form=0.4, edge=1, cast=0.2)
        for s in (-1, 1): e.px(x + s * 1.7 - .5, 8, '#2a1a1c', 1, 1); e.put(e.limb([(x + s * 5, 14, 1.5), (x - s * 1.6, 17, 1.3)]), TOMB, 0.60, soft=0.6, form=0.4, edge=1, cast=0.3)
        e.wash(e.blot(m, 0.14, 4, k + 3), '#3a2420', 0.5, 0.4, m)
    return e


def w_guards():
    """Two guards of stone with real spears; one has lost an arm."""
    e = W(50, 40); X, Y = e.X, e.Y
    for k, x in enumerate((12, 37)):
        block(e, x - 9, 35, 18, 5, 0.56, TOMB, k + 2, 2)
        for s in (-1, 1): e.put(e.limb([(x + s * 2.7, 24, 2.7), (x + s * 2.9, 35, 2.4)]), TOMB, 0.48, soft=1, form=0.5, tex=stones_tex(e, k), edge=1, cast=0.4)
        e.put(e.poly([(x - 6, 26), (x + 6, 26), (x + 4.6, 20), (x - 4.6, 20)], False), TOMB, 0.44, soft=1, form=0.3, tex=(0.14 * np.sin(X * 2)).astype(np.float32), edge=1, cast=0.4); b = e.poly([(x - 6.6, 12), (x + 6.6, 12), (x + 5, 21), (x - 5, 21)]); e.put(b, TOMB, 0.54, soft=1.8, form=0.44, tex=stones_tex(e, k + 4), edge=1, cast=0.4); e.line([(x - 5, 13), (x, 17), (x + 5, 13)], 1, '#8a5a34', 0.8, b)
        if not k: e.put(e.limb([(x - 7, 13, 2), (x - 8, 21, 1.8)]), TOMB, 0.50, soft=0.8, form=0.5, edge=1, cast=0.4)
        spear(e, x + 10, -2, 37, 0, DARKW); e.put(e.limb([(x + 6.6, 13, 2), (x + 9.6, 18, 1.8)]), TOMB, 0.52, soft=0.8, form=0.5, edge=1, cast=0.4)
        e.put(e.poly([(x - 5, 9.4), (x - 4.6, 3), (x, 0.6), (x + 4.6, 3), (x + 5, 9.4)]), LACQ if k else TEAL, 0.44, soft=1, form=0.4, tex=0.10 * e.at(FINE, X, Y, 4), edge=1, cast=0.4); e.put(e.ell(x, 7.4, 3.6, 4), TOMB, 0.60, soft=1.2, form=0.44, edge=1, cast=0.4); [e.line([(x + s * .9, 7), (x + s * 2.3, 6.8)], 0.9, '#3a2420') for s in (-1, 1)]; e.line([(x - 1.2, 9.8), (x + 1.2, 9.8)], 0.7, '#3a2420', 0.8)
        e.crack([(x - 3, 13), (x - 1, 17), (x - 3, 21)], b, 0.8)
    return e


def w_mural():
    """Plaster with a hunt painted on it, flaking."""
    e = W(50, 37); X, Y = e.X, e.Y; m = e.put(e.rect(0, 1, 50, 34), TOMB, 0.72, soft=1.2, form=0.08, tex=(0.10 * e.at(SOFT, X, Y, 12) + 0.06 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.4)
    for y, c in ((3.6, '#a2392e'), (31.6, '#a2392e'), (29, '#2f5f7c')): e.wash(e.rect(0, y - 1, 50, 2), c, 0.85, 0.1, m)
    for x, c in ((9, '#2f5f7c'), (19, '#a2392e'), (29, '#2f5f7c')):
        ink = '#5a2c20'; e.wash(e.ell(x, 11, 2, 2.1), ink, 0.95, 0.1, m); e.wash(e.poly([(x - 2.8, 14), (x + 2.8, 14), (x + 2, 21), (x - 2, 21)], False), c, 0.95, 0.1, m); [e.line([(x + s, 21), (x + s * 2.4, 27)], 1.5, ink, 0.95, m) for s in (-1, 1)]; e.line([(x + 2, 15), (x + 5, 17)], 1.3, ink, 0.95, m); e.line([(x + 5, 8), (x + 5, 27)], 0.9, ink, 0.95, m); e.line([(x - 2, 15), (x - 4, 19)], 1.2, ink, 0.95, m)
    e.wash(e.ell(42, 20, 4.4, 2.8), '#8a5a2c', 0.95, 0.1, m); [e.line([(42 + q, 22), (42 + q * 1.1, 27)], 1, '#8a5a2c', 0.95, m) for q in (-3, -1.4, 1.4, 3)]; e.line([(45.6, 18.6), (47.6, 14), (46.6, 11)], 1, '#8a5a2c', 0.95, m); e.line([(45.6, 18.6), (49, 15)], 0.9, '#8a5a2c', 0.95, m); e.put(e.ell(42, 9, 2.6, 2.5), GILT, 0.6, soft=0.8, form=0.2, edge=0.3, cast=0, clip=m)
    h = e.cut(e.blot(m, 0.16, 6, 9), e.rect(4, 7, 46, 21)); e.put(h, TOMB, 0.38, soft=0.8, form=0.1, tex=stones_tex(e, 4), edge=0.6, cast=0); e.crack([(14, 2), (16, 10), (13, 18), (16, 27)], m, 0.8); e.crack([(36, 35), (34, 27), (37, 20)], m, 0.8); return e


def w_offerings():
    """Shelves cut into the wall, jars and little figures on them."""
    e = W(48, 39); X, Y = e.X, e.Y; stone(e, e.rect(0, 0, 48, 39), 0.44, TOMB, 16, 8, 3); cl = (CLAYR, TEAL, OCHRE, CLAYR, LINEN)
    for j, y in enumerate((18, 37)):
        h = e.rect(3, y - 15.6, 42, 15.6); e.put(h, SOOT, 0.14, soft=2, form=0, edge=1, cast=0)
        for q in range(4):
            x, k = 8.4 + q * 10.4, q + j * 4
            if k in (2, 5): e.put(e.poly([(x - 3, y), (x + 3, y), (x + 2.2, y - 7), (x - 2.2, y - 7)]), TOMB, 0.56, soft=1, form=0.4, edge=1, cast=0.4); e.put(e.ell(x, y - 9.4, 2.5, 2.8), TOMB, 0.64, soft=0.8, form=0.4, edge=1, cast=0.4); [e.px(x + s - .5, y - 10, '#2a1a1c') for s in (-1, 1)]
            elif k == 7: skully(e, x, y - .6, 4)
            else: jar(e, x, y, 8.4 + rnd(k, 1, 3), 10.4 + 2 * rnd(k, 2, 3), cl[k % 5], 0.54, LINEN if k == 4 else None, k)
        block(e, 0, y - .6, 48, 3, 0.66, TOMB, j + 3, 2); e.wash(e.rect(3, y - 15.6, 42, 3), '#08060c', 0.5, 1)
    return e


def w_spears():
    e = W(48, 40); on_floor(e, 2, 46, 39, 2, 3)
    for y in (16, 31): beam(e, 0, y, 48, 3.4, 0.46, DARKW, int(y))
    for k in range(7):
        x = 4.5 + k * 6.5; spear(e, x, -2 + 2.4 * rnd(k, 1, 5), 39.6, 0.6 * (rnd(k, 2, 5) - .5), (INN, DARKW)[k % 2]); e.put(e.poly([(x - 1.6, 9), (x + 1.6, 9), (x + 2.6, 14), (x + .6, 12.6), (x - .6, 15), (x - 2.4, 13)], False), (LACQ, TEAL)[k % 2], 0.50, soft=0.7, form=0.3, edge=1, cast=0.5)
    for y in (17.4, 32.4): [nail(e, x, y) for x in (1.6, 46)]
    return e


def w_steles():
    """Two slabs full of a writing nobody reads any more."""
    e = W(48, 39); X, Y = e.X, e.Y; on_floor(e, 2, 46, 38, 2, 3)
    for k, x in enumerate((12, 36)):
        m = e.poly([(x - 8, 37, 1), (x - 8, 6), (x - 5, 1.6), (x, 0), (x + 5, 1.6), (x + 8, 6), (x + 8, 37, 1)]); e.put(m, TOMB, 0.54, soft=1.8, form=0.36, tex=stones_tex(e, k + 3), edge=1, cast=0.5); e.put(e.poly([(x - 5.8, 34), (x - 5.8, 8), (x, 3.4), (x + 5.8, 8), (x + 5.8, 34)]), TOMB, 0.46, soft=1, form=-0.24, tex=stones_tex(e, k + 7), edge=0.5, cast=0)
        for j in range(6):
            for i in range(3):
                r = rnd(i, j, 31 + k); u, v = x - 3.9 + i * 3.9, 10.6 + j * 4.1
                if r < .18: continue
                if r < .5: e.line([(u - 1, v - 1), (u + 1, v - 1), (u + 1, v + 1.1)], 0.8, '#4a2a20', 0.95)
                elif r < .8: e.line([(u - 1, v - 1.2), (u - 1, v + 1.2)], 0.8, '#4a2a20', 0.95); e.line([(u + 1, v - 1.2), (u - 1, v), (u + 1, v + 1.2)], 0.8, '#4a2a20', 0.95)
                else: e.line([(u - 1.2, v), (u + 1.2, v)], 0.8, '#4a2a20', 0.95); e.line([(u, v - 1.3), (u, v + 1.3)], 0.8, '#4a2a20', 0.95)
        block(e, x - 10, 35.4, 20, 4, 0.60, TOMB, k + 5, 2); e.crack([(x + 4, 2), (x + 1, 9), (x + 4, 15)] if k else [(x - 7, 22), (x - 2, 25), (x - 4, 33)], m, 0.9)
    return e


def w_niche(k):
    """An arch cut into the wall, 28 wide: a grave jar, or somebody kneeling."""
    e = W(30, 37); X, Y = e.X, e.Y; f = e.poly([(1, 37, 1), (1, 12), (6, 4), (15, 0), (24, 4), (29, 12), (29, 37, 1)]); e.put(f, TOMB, 0.56, soft=1.4, form=0.34, tex=stones_tex(e, 5 + k), edge=1, cast=0.4); h = e.poly([(5, 34, 1), (5, 13), (9, 7), (15, 4.4), (21, 7), (25, 13), (25, 34, 1)]); e.put(h, SOOT, 0.16, soft=2, form=0, edge=1, cast=0)
    if k == 0: m = jar(e, 15, 33.4, 15, 21, CLAYR, 0.54, None, 3); e.line([(7.6, 21), (15, 22.4), (22.4, 21)], 1.3, '#3a4d78', 0.9, m); e.line([(8, 24.6), (15, 26), (22, 24.6)], 1.3, '#3a4d78', 0.9, m)
    else:
        e.put(e.poly([(8, 33.6), (9, 24), (12, 18), (18, 18), (21, 24), (22, 33.6)]), TOMB, 0.52, soft=1.8, form=0.44, tex=stones_tex(e, 3), edge=1, cast=0.3); [e.put(e.limb([(15 + s * 4.6, 20, 1.8), (15 + s * 5, 26, 1.7), (15 + s * 1, 26.6, 1.5)]), TOMB, 0.58, soft=0.8, form=0.5, edge=1, cast=0.4) for s in (-1, 1)]; e.put(e.ell(15, 14, 3.8, 4.2), TOMB, 0.62, soft=1.2, form=0.44, edge=1, cast=0.4); [e.line([(15 + s * .9, 14), (15 + s * 2.4, 14.3)], 0.9, '#3a2420') for s in (-1, 1)]; e.line([(13.8, 16.6), (16.2, 16.6)], 0.7, '#3a2420', 0.7)
        e.put(e.poly([(15, 21.4), (17.4, 24), (15, 27), (12.6, 24)], False), GILT, 0.60, soft=0.7, form=0.4, edge=1, cast=0.3)
    block(e, -1, 33, 32, 4.4, 0.66, TOMB, 6 + k, 3); return e


# ==== laid into the floor ========================================================================================
def polar(e, cx, cy, flat):
    x, y = e.X - cx, (e.Y - cy) / flat; return np.hypot(x, y), np.arctan2(y, x)


def ring_of_stone(e, d, a, r0, r1, R=STONEG, l=0.5, w=24, seed=3):
    m = e.mask((d > r0) & (d < r1)); h = (r1 - r0) / 1.0; mid = (r0 + r1) / 2; n = round(2 * pi * mid / w); return e.put(m, R, l, soft=1.4, form=0.24, tex=e.stones((a + pi) * n * w / (2 * pi) + .01, d - r0, w, h, seed, wob=0.5, joint=0.9, vary=0.14, deep=0.38), edge=1, cast=0)


def floor_hand():
    """Seven channels that lead to the hand, let in with bronze: 430 x 236, its middle in the middle."""
    e = Q(430, 236, 2, 2, 2, 2); X, Y = e.X, e.Y; d, a = polar(e, 215, 118, .56); ring_of_stone(e, d, a, 160, 194, STONEG, .44, 30, 4); red = OLDB
    for k in range(28):
        t = k / 28 * 2 * pi; pt = lambda r, o: (215 + cos(t + o) * r, 118 + sin(t + o) * r * .56); e.put(e.poly([pt(171, 0), pt(177, .040), pt(184, 0), pt(177, -.040)], False), LACQ, 0.36 + .1 * rnd(k, 1, 3), soft=0.9, form=0.2, tex=0.16 * e.at(SOFT, X, Y, 5), edge=0.9, cast=0)
    for k in range(7):
        t = (k + .5) / 7 * 2 * pi; q = [(215 + cos(t) * r, 118 + sin(t) * r * .56) for r in (46, 100, 162)]; e.put(e.limb([(x, y, 3.6) for x, y in q]), STONEG, .34, soft=.8, form=-.3, tex=stones_tex(e, k), edge=.9, cast=0); m = e.limb([(x, y, 2.1) for x, y in q]); e.put(m, red, .40, soft=.8, form=-.2, tex=.18 * e.at(SOFT, X, Y, 6), edge=.8, cast=0); e.wash(e.blot(m, .3, 5, k), '#3f6a56', .6, .3, m)
    ring_of_stone(e, d, a, 38, 56, STONEG, .48, 20, 7); e.moss(e.mask((d > 158) & (d < 197)), .07, 5, 9); return e


def floor_oath():
    """Three stones, one oath: signs in three colours of glass set into a ring, a line to each stone. 560 x 250, its middle (280, 135)."""
    e = Q(560, 262, 2, 2, 2, 2); X, Y = e.X, e.Y; d, a = polar(e, 280, 135, .5); ring_of_stone(e, d, a, 192, 240, SLATE, .46, 42, 5); ring_of_stone(e, d, a, 62, 74, SLATE, .50, 22, 8)
    for k in range(6): t = k / 6 * 2 * pi; e.put(e.limb([(280 + cos(t) * r, 135 + sin(t) * r * .5, 1.7) for r in (76, 130, 191)]), SLATE, .32, soft=.6, form=-.3, tex=stones_tex(e, k), edge=.7, cast=0)
    G = (LACQ, JADE, VIOL); S = (((-1, -1, 1, 1), (-1, 1, 1, -1)), ((0, -1.2, 0, 1.2), (-1.1, 0, 1.1, 0), (-.8, -1, .8, -1)), ((-1, -1, -1, 1), (0, -1, 0, 1), (1, -1, 1, 1)))
    for k in range(36):
        t = k / 36 * 2 * pi; cx, cy = 280 + cos(t) * 216, 135 + sin(t) * 108
        for x0, y0, x1, y1 in S[k % 3]: e.put(e.limb([(cx + x0 * 6, cy + y0 * 3.6, 1.7), (cx + x1 * 6, cy + y1 * 3.6, 1.7)]), G[k % 3], .46, soft=.6, form=.2, tex=.14 * e.at(SOFT, X, Y, 4), edge=.9, cast=0)
    e.moss(e.mask((d > 190) & (d < 243)), .07, 6, 9); return e


def carpet():
    """A runner nobody rolled up when they left: woven, trodden pale down the middle, torn, fringed. 436 x 138."""
    e = Q(436, 138, 3, 2, 5, 5); X, Y = e.X, e.Y; x, y = X - 218, Y - 69; e.lies([(8, 6), (432, 6), (432, 140), (8, 140)], False); torn = e.at(SOFT, X, Y, 22) * 1.6
    for s in (-1, 1):
        for q in range(4, 136, 4): e.line([(218 + s * 204, q), (218 + s * (211 + 5 * rnd(q, s, 3)), q + 2 * rnd(q, 5, 3))], 1.4, '#c2ab80' if q % 8 else '#9c8460')
    weave = (0.06 * np.sin(X * 1.57) * np.sin(Y * 1.57) + 0.04 * np.sin(Y * .8) + .05 * e.at(SOFT, X, Y, 24)).astype(np.float32); base = (np.abs(x) < 206 + .6 * torn) & (np.abs(y) < 66 + .6 * torn)
    for hx, hy, hw, hh in ((52, 132, 20, 9), (150, 3, 16, 7), (306, 137, 26, 10), (428, 24, 12, 15), (6, 96, 11, 13), (388, 2, 11, 5)): base &= np.hypot((X - hx) / hw, (Y - hy) / hh) + .34 * e.at(SOFT, X, Y, 9) + .26 * e.at(FINE, X, Y, 4) > .8
    full = e.mask(base); ax, ay = np.abs(x), np.abs(y)
    for w, h, R, l in ((206, 66, WINE, .30), (201, 61, OCHRE, .44), (195, 55, WINE, .36), (190, 50, NAVY, .34), (187, 47, WINE, .44)): e.put(e.mask(base & (ax < w) & (ay < h)), R, l, soft=.7, form=.05, tex=weave, edge=.9 if w == 206 else .3, cast=0)
    for q in range(-7, 8):
        z = 26; cx = q * z
        for r, R, l in ((18, OCHRE, .42), (14.6, WINE, .36), (8, NAVY, .38), (4, OCHRE, .46)): e.put(e.mask(base & (np.abs(x - cx) / .72 + np.abs(y) / 1.5 < r)), R, l, soft=.6, form=.05, tex=weave, edge=.25, cast=0)
    for q in range(-14, 14): [e.put(e.mask(base & (np.abs(x - q * 13.4 - 6) + np.abs(y - s * 58) < 3.4)), (LACQ, TEAL)[q % 2], .50, soft=.5, form=.05, tex=weave, edge=.25, cast=0) for s in (-1, 1)]
    e.wash(e.ell(218, 69, 190, 26), '#e6c8a0', .12, 14, full); [e.wash(e.ell(30 + 380 * rnd(k, 1, 9), 20 + 100 * rnd(k, 2, 9), 16, 8), '#170a10', .26, 4, full) for k in range(7)]
    for cx, cy in ((158, 109), (170, 115), (198, 130), (254, 103), (266, 111), (262, 117), (314, 128), (68, 126), (226, 49), (60, 20), (372, 26)): e.put(e.ell(cx, cy, 3.4, 2.4), GILT, .56, soft=.7, form=.4, edge=1, cast=.4); e.px(cx - 2, cy - 1, '#fff2b8', 2, 1)
    return e


def dais():
    """What the treasure stands on: a low drum of twelve stones, a bronze ring, a sun worn by feet. 212 x 124, its middle (106, 58)."""
    e = Q(212, 126, 3, 2, 6, 6); X, Y = e.X, e.Y; d, a = polar(e, 106, 57, .55); d2, _ = polar(e, 106, 66, .55); e.lies([(110 + cos(t / 24 * pi) * 104, 72 + sin(t / 24 * pi) * 56) for t in range(48)], False)
    side = e.mask((d2 < 102) | ((np.abs(X - 106) < 102) & (Y > 57) & (Y < 66))); n = 24; e.put(side, STONEG, .30, soft=1.4, form=.1, tex=e.stones((a + pi) * n * 26 / (2 * pi), Y - 200, 26, 400, 3, wob=.4, joint=.9, vary=.10), edge=1, cast=0)
    e.put(e.mask(d < 102), STONEG, .62, soft=1, form=.3, edge=1, cast=0); ring_of_stone(e, d, a, 56, 98, STONEG, .52, 40, 6); e.put(e.mask((d > 50) & (d < 57)), OLDB, .50, soft=1, form=.3, tex=.12 * e.at(SOFT, X, Y, 5), edge=1, cast=0); i = e.mask(d < 50); e.put(i, SLATE, .36, soft=1.4, form=-.1, tex=stones_tex(e, 3), edge=1, cast=0)
    for k in range(12): t = k / 12 * 2 * pi; pt = lambda r, o: (106 + cos(t + o) * r, 57 + sin(t + o) * r * .55); e.put(e.poly([pt(15, -.16), pt(46, 0), pt(15, .16)], False), OLDB, .50, soft=.8, form=.3, tex=.14 * e.at(SOFT, X, Y, 4), edge=.9, cast=0)
    e.put(e.mask(d < 15), OLDB, .46, soft=1.6, form=.3, tex=.12 * e.at(SOFT, X, Y, 5), edge=1, cast=0); e.wash(e.mask(d < 92), '#efe2c8', .10, 6, None); e.moss(e.cut(side, e.mask(d < 102)), .2, 4, 6); e.crack([(150, 20), (158, 32), (152, 42), (164, 54)], e.mask(d < 100), 1); e.crack([(40, 74), (52, 80), (50, 92)], e.mask(d < 100), 1); return e


F = lambda f, *a: (lambda: f(*a))
THINGS = {
    **{'h_thung%d' % k: (F(crate, k), (23, 49)) for k in range(3)}, **{'h_thungreu%d' % k: (F(cave_crate, k), (23, 49)) for k in range(2)}, **{'h_hu%d' % k: (F(urn, k), (23, 46)) for k in range(3)}, 'h_no': (bomb_cask, (19, 41)),
    'h_quay': (stall, (27, 9)), 'h_thuoc': (soup, (14, 24)), 'h_ao': (armour, (14, 27)), 'h_com': (rice, (14, 25)), 'h_mai': (whetstone, (15, 26)), 'h_hop': (gift, (14, 27)), 'h_co': (banner_flag, (14, 29)),
    'h_nen0': (F(candle, 10), (9, 13)), 'h_nen1': (F(candle, 15), (9, 18)), 'h_chan': (candlestick, (17, 61)), 'h_lochan': (brazier, (19, 35)), 'h_nam': (shrooms, (15, 30)), 'h_dalan': (cairn, (18, 29)), 'h_rom': (straw_bale, (21, 23)),
    'h_bon': (basin, (36, 48)), 'h_gia': (gourd_rack, (31, 41)), 'h_bau': (gourd, (8, 0)), 'h_tay0': (F(hand, False), (28, 62)), 'h_tay1': (F(hand, True), (28, 62)), 'h_ngoc': (jewel, (9, 8)), 'h_the': (oath, (26, 58)),
    'h_cui0': (cage_back, (45, 76)), 'h_cui1': (cage_front, (45, 76)), 'h_khoa': (padlock, (9, 10)), 'h_song': (bar, (4, 46)), **{'h_chong%d' % k: (F(spikes, k), (0, 0)) for k in range(3)}, 'h_thang': (stairs, (50, 40)),
    'h_ranh': (F(sill, False), (0, 0)), 'h_ranhdoc': (F(sill, True), (0, 0)), 'h_ngang': (F(rail, False), (0, 0)), 'h_doc': (F(rail, True), (0, 0)),
    'h_so': (skull_piece, (8, 13)), 'h_xuong': (bone_piece, (10, 6)), 'h_da0': (F(pebble, 0), (12, 13)), 'h_da1': (F(pebble, 1), (7, 8)), 'h_sen': (lily, (10, 7)), 'h_xichdat': (chain_floor, (8, 10)),
    'h_sanmau': (floor_hand, (215, 118)), 'h_santhe': (floor_oath, (280, 135)), 'h_sanruong': (carpet, (218, 69)), 'h_sanchest': (dais, (106, 57)),
    'v1_0': (F(rack, 0), (23, 38)), 'v1_1': (F(rack, 1), (23, 38)), 'v1_2': (F(books, 0), (23, 38)), 'v1_2b': (F(books, 1), (23, 38)), 'v1_3': (altar, (23, 38)), 'v1_4': (casks, (25, 39)), 'v1_5': (forge, (22, 39)), 'v1_6': (cell, (23, 37)),
    'v1_co': (banner, (13, 38)), 'v1_cuaso': (window, (15, 32)), 'v1_xich': (chains, (12, 36)),
    'v2_0': (w_shrooms, (24, 38)), 'v2_1': (w_webs, (24, 38)), 'v2_2': (w_crystals, (24, 38)), 'v2_3': (w_hole, (24, 37)), 'v2_4': (w_cart, (25, 38)), 'v2_5': (w_spring, (22, 37)), 'v2_6': (w_bats, (24, 37)), 'v2_tinh': (F(w_small, 0), (22, 30)), 'v2_nam': (F(w_small, 1), (22, 30)),
    'v3_0': (w_sun, (23, 39)), 'v3_1': (w_coffins, (24, 38)), 'v3_2': (w_guards, (25, 39)), 'v3_3': (w_mural, (25, 36)), 'v3_4': (w_offerings, (24, 38)), 'v3_5': (w_spears, (24, 39)), 'v3_6': (w_steles, (24, 38)), 'v3_hoc': (F(w_niche, 0), (15, 36)), 'v3_tuong': (F(w_niche, 1), (15, 36)),
}
WIDE = ('h_sanmau', 'h_santhe', 'h_sanruong', 'h_sanchest')


def picture(name):
    """(the picture, the x and y in it of the point that stands)"""
    brush.S = 2 if name in WIDE else 8
    f, (x, y) = THINGS[name]
    e = f(); im = e.finish()
    return brush.limit(im, 64 if im.width * im.height > 12000 else 44), x + e.ax, y + e.ay

