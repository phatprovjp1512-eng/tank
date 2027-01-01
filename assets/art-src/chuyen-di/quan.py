"""The things of Quán Trọ Miệng Hầm (dist/camp.js THINGS, dist/camp-art.js): quan-tro-do.png.
One function, one picture. Coordinates are those of the thing itself: (0, 0) is its top left corner, its shadow, the grass and
the loose bits at its foot may lie outside. What the game lays over a thing (posters crossed out, bubbles, flames, stars) counts
on the places named in the comments, so move those only together with camp-art.js.

What nothing here may have is one band of gloss across everything: wood shows its boards and where hands have worn it, stone its
courses and moss, cloth its folds and its hem, iron its rust, clay its turning marks."""
from math import cos, pi, radians, sin

import numpy as np

import brush
from bay import CREAM, JADE, RED, SEA, write
from brush import FINE, SOFT, Ramp
from rig import BRICK, EARTH, GOLD, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SKY, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD
from stuff import *  # noqa: F401,F403
from stuff import Easel, rnd, step

INN = Ramp('1c1017 3c2119 643a24 8f5a33 b9814b dcae76')            # the warm wood of the house
DARKW = Ramp('160d14 2c1917 4b2b1e 6e432a 93623c b98c5c')          # the same, smoked
OLDB = Ramp('1f1713 453322 73573a a0814f c6a769 e6d09a')           # bronze that is touched every day
LACQ = Ramp('240a14 561420 8a2428 b23c30 cf6444 e69c70')           # red lacquer
STRW = Ramp('38241a 6c4a28 a27a3e cca256 e6c87e f7e7ae')
CLAYR = Ramp('2a131a 582722 8c4430 b9693f d99360 f0c294')


class Q(Easel):
    def __init__(self, w, h, l=6, t=4, r=9, b=8):
        super().__init__(w + l + r, h + t + b)
        self.ax, self.ay, self.X, self.Y = l, t, self.X - l, self.Y - t

    def tufts(self, x0, x1, y, **o):
        n = len(self.blades); super().tufts(x0, x1, y, **o)
        self.blades[n:] = [(x + self.ax, y + self.ay, c) for x, y, c in self.blades[n:]]


# ---- what the same hands have built everything of
def on_floor(e, x0, x1, y, d=5, slip=5):
    """Its shadow: away from the lamp, to the right and down."""
    e.lies([(x0, y - 3), (x1, y - 3), (x1 + slip, y), (x1 + slip - 1, y + d), (x0 + slip, y + d + 1), (x0 + 1, y + 1)], False)


def wood(e, m, l=0.5, R=INN, up=False, w=9, seed=0, **o):
    """Boards: lying (the grain runs across) or upright."""
    t = e.boards(e.X + seed * 3.1, e.Y, w, seed, vary=0.07, grain=0.15) if up else e.boards(e.Y + seed * 1.7, e.X, w, seed, vary=0.07, grain=0.15)
    return e.put(m, R, l, **{**dict(soft=1.5, form=0.20, fall=0.05, tex=t, edge=1, cast=0.45), **o})


def post(e, x, y0, y1, w, l=0.5, R=INN, seed=0):
    """One squared timber, its edges rubbed round."""
    u = np.clip((e.X - x - w / 2) / (w / 2), -1, 1)
    t = e.boards(e.X - x + 1, e.Y, w + 9, seed + 11, grain=0.2, bevel=0) + e.round_(u, 0.30)
    return e.put(e.rect(x, y0, w, y1 - y0), R, l, soft=1, form=0.10, fall=0.10, tex=t.astype(np.float32), edge=1, cast=0.45)


def beam(e, x, y, w, h, l=0.58, R=INN, seed=0):
    """A lying timber: light along the top, its end grain at both ends."""
    u = np.clip((e.Y - y - h / 2) / (h / 2), -1, 1)
    t = e.boards(e.Y - y + 1, e.X, h + 9, seed + 17, grain=0.2, bevel=0) + e.round_(u, 0.34)
    m = e.put(e.rect(x, y, w, h), R, l, soft=1, form=0.10, tex=t.astype(np.float32), edge=1, cast=0.5)
    for q in (x + 1.2, x + w - 1.2):
        e.line([(q, y + 1), (q, y + h - 1)], 1, '#e6c48c' if q < x + 3 else '#3c2119', 0.45)
    return m


def strap(e, x, y, w, h=3.4, l=0.5, rust=0.4):
    m = e.put(e.rect(x, y, w, h), IRON, l, soft=0.9, form=0.42, tex=0.10 * e.at(FINE, e.X, e.Y, 4), edge=0.95, cast=0.4)
    e.wash(e.blot(m, rust, 4, int(x + y)), RUST, 0.5, 0.4, m)
    return m


def nail(e, x, y):
    e.px(x, y, '#2a1a1c'); e.px(x, y - 1, '#a89c92')


def worn(e, m, level=0.14, seed=1, colour='#e2bf88', a=0.5, size=6):
    """Where hands, sleeves and bowls have rubbed it pale: a soft sheen that follows the grain, with a few bright threads in it."""
    b = e.blot(m, level, size, seed); e.wash(b, colour, a * 0.36, 1.8, m)
    e.wash(e.cut(b, e.mask(e.at(FINE, e.X * 0.35, e.Y * 2.4 + seed, 4) > 0.25), True), colour, a * 0.62, 0.2, m)


def stone(e, m, l=0.5, R=STONEG, w=15, h=9, seed=0, **o):
    return e.put(m, R, l, **{**dict(soft=1.5, form=0.16, fall=0.06, tex=e.stones(e.X + seed * 7, e.Y, w, h, seed, vary=0.15, deep=0.36, wob=0.8), edge=1, cast=0.45), **o})


def block(e, x, y, w, h, l=0.58, R=STONEG, seed=0, chips=3):
    """One dressed stone: pitted, its corners knocked off."""
    c = lambda k: 0.6 + 1.9 * rnd(k, 1, seed)
    m = e.poly([(x + c(0), y), (x + w - c(1), y), (x + w, y + c(2)), (x + w, y + h - c(3)), (x + w - c(4), y + h), (x + c(5), y + h), (x, y + h - c(6)), (x, y + c(7))], False)
    e.put(m, R, l, soft=1.5, form=0.28, fall=0.10, tex=(0.10 * e.at(SOFT, e.X + seed * 9, e.Y, 9) + 0.09 * e.at(FINE, e.X, e.Y, 4)).astype(np.float32), edge=1, cast=0.45)
    for k in range(chips):
        u, v = x + 3 + (w - 6) * rnd(k, 3, seed), y + 2 + (h - 4) * rnd(k, 4, seed); e.line([(u, v), (u + 2.6, v + 0.8)], 1.1, '#2b2836', 0.55, m)
    return m


def glow(e, m, x, y, r, a=0.5):
    e.wash(e.ell(x, y, r, r * 0.8), '#ff9a3c', a, r * 0.4, m)


def coals(e, x, y, rx, ry, seed=0):
    """A bed of embers: lumps that are black on top and bright between."""
    bed = e.ell(x, y, rx, ry); e.put(bed, GLOW, 0.62, soft=3, form=-0.2, edge=0.9, cast=0)
    for k in range(int(rx * ry / 7)):
        a, d = rnd(k, 1, seed) * 2 * pi, rnd(k, 2, seed) ** 0.5; u, v = x + cos(a) * d * rx * 0.9, y + sin(a) * d * ry * 0.8
        e.put(e.ell(u, v, 2.2, 1.6, 60 * rnd(k, 3, seed)), SOOT, 0.28 + 0.2 * rnd(k, 4, seed), soft=0.8, form=0.5, edge=0.4, cast=0, clip=bed)


def jar(e, x, y, w, h, R=CLAYR, l=0.52, cloth=None, seed=0):
    """A turned clay jar, its foot at (x, y): rings from the wheel, glaze that ran, a cloth tied over the mouth."""
    m = e.poly([(x - w * .28, y - h), (x + w * .28, y - h), (x + w * .34, y - h * .84), (x + w * .5, y - h * .58), (x + w * .44, y - h * .22), (x + w * .3, y), (x - w * .3, y), (x - w * .44, y - h * .22), (x - w * .5, y - h * .58), (x - w * .34, y - h * .84)])
    u = np.clip((e.X - x) / (w / 2), -1, 1)
    e.put(m, R, l, soft=1, form=0.08, fall=0.10, tex=(e.round_(u, 0.42) + 0.05 * np.sin((e.Y - y) * 2.6) + 0.06 * e.at(SOFT, e.X + seed * 5, e.Y, 7)).astype(np.float32), edge=1, cast=0.4)
    if cloth is not None:
        e.put(e.poly([(x - w * .36, y - h - 1.6), (x, y - h - 3.4), (x + w * .36, y - h - 1.6), (x + w * .42, y - h * .78), (x + w * .1, y - h * .82), (x - w * .14, y - h * .76), (x - w * .42, y - h * .8)]), cloth, 0.6, soft=1.4, form=0.4, edge=0.9, cast=0.3); e.line([(x - w * .34, y - h * .92), (x, y - h * .89), (x + w * .34, y - h * .92)], 1.1, '#5a3a22')
    else:
        e.put(e.ell(x, y - h, w * .28, 1.6), SOOT, 0.2, soft=0.5, edge=0.8, cast=0)
    return m


def bowl(e, x, y, w, R=CREAM, soup=OCHRE, l=0.72, band='#3f5f9a'):
    """Blue-rimmed bowl, its foot at (x, y)."""
    m = e.poly([(x - w / 2, y - w * .36), (x + w / 2, y - w * .36), (x + w * .3, y - 1), (x + w * .16, y), (x - w * .16, y), (x - w * .3, y - 1)]); e.put(m, R, l, soft=1.5, form=0.5, edge=1, cast=0.4)
    e.line([(x - w * .4, y - w * .22), (x, y - w * .15), (x + w * .4, y - w * .22)], 1, band, 0.85, m); e.put(e.ell(x, y - w * .36, w / 2, w * .13), R, l + 0.14, soft=0.6, form=0.2, edge=0.8, cast=0); e.put(e.ell(x, y - w * .34, w * .38, w * .08), soup, 0.56, soft=0.6, form=0.1, edge=0.5, cast=0)


def paper(e, x, y, w, h, l=0.72, seed=0, R=PAPER, curl=True):
    """A sheet somebody has pinned up: not straight, one corner lifted, stained."""
    a = (rnd(seed, 1) - 0.5) * 1.8
    m = e.poly([(x, y + a), (x + w, y - a), (x + w + 0.4, y + h - (2.6 if curl else 0)), (x + w - (2.6 if curl else 0), y + h), (x + 0.4, y + h + a * 0.4)], False)
    e.put(m, R, l, soft=0.8, form=0.14, tex=0.07 * e.at(SOFT, e.X + seed * 13, e.Y, 11), edge=0.95, cast=0.5); e.wash(e.blot(m, 0.16, 7, seed), '#9a7440', 0.26, 0.6, m)
    return m


def skull(e, x, y, seed=0):
    """A wanted beast, drawn in ink by somebody in a hurry: each its own."""
    ink = '#33231f'; k = seed % 6
    e.wash(e.ell(x, y, 6.2, 5.4 + (k == 3)), ink, 0.92, 0.25)
    if k in (0, 2): e.line([(x - 5, y - 3), (x - 7.5, y - 7.5)], 2, ink); e.line([(x + 5, y - 3), (x + 7.5, y - 7.5)], 2, ink)
    if k in (1, 4):
        for s in (-1, 1):
            for j in range(3): e.line([(x + s * 5, y - 1 + j * 2), (x + s * (9 - j * .6), y - 4 + j * 4)], 1.1, ink)
    if k == 3: e.line([(x - 5, y - 4), (x, y - 8), (x + 5, y - 4)], 1.8, ink)
    if k == 5:
        for j in range(5): e.line([(x - 6 + j * 3, y - 4), (x - 7 + j * 3.4, y - 8)], 1.6, ink)
    for s in (-1, 1): e.wash(e.ell(x + s * 2.5, y - 0.6, 1.3, 1.5), '#e8d6ac', 1, 0.1)
    e.line([(x - 3, y + 3), (x - 1, y + 2.4), (x + 1, y + 3.2), (x + 3, y + 2.4)], 0.9, '#e8d6ac')


# ==== the way down ===========================================================================================
def cua():
    """The gate: a mouth of old stone the inn was built against, worn steps that go down. The light of the gate stands in the
    middle of the opening (117, 107)."""
    e = Q(234, 182, 8, 4, 10, 8); X, Y = e.X, e.Y; on_floor(e, 2, 232, 178, 6)
    hole = e.poly([(48, 180, 1), (48, 76), (56, 54), (72, 38), (94, 29), (117, 26), (140, 29), (162, 38), (178, 54), (186, 76), (186, 180, 1)])
    e.put(hole, Ramp('0c0812 120c1a 1a1224 241a30 30243e 3e3050'), 0.30, soft=10, form=0.1, tex=(e.stones(X, Y, 20, 11, 4, vary=0.10, deep=0.16) * step(150, 40, np.hypot(X - 117, Y - 120)) * 0.8).astype(np.float32), edge=1, cast=0)
    for k in range(7):          # the steps: each worn hollow in the middle by everybody who has gone down
        y0, w, hh = 112 + [0, 7, 15, 24, 34, 46, 58][k], 44 + [0, 4, 8, 12, 16, 20, 24][k], [7, 8, 9, 10, 12, 12, 13][k]
        l = 0.20 + k * 0.055; dip = 1.2 * np.exp(-((X - 117) / 26) ** 2)
        front = e.mask((np.abs(X - 117) < w) & (Y > y0 + dip) & (Y < y0 + hh + 1)); tread = e.mask((np.abs(X - 117) < w) & (Y > y0 + dip - 1) & (Y < y0 + dip + hh * 0.42))
        e.put(front, STONEG, l - 0.10, soft=1, form=0.1, tex=e.stones(X + k * 13, Y - y0, 26, 30, k, vary=0.10, deep=0.30, wob=0.5), edge=0.95, cast=0.2); e.put(tread, STONEG, l + 0.18, soft=0.8, form=0.14, tex=0.09 * e.at(FINE, X + k * 31, Y, 5) + 0.07 * np.exp(-((X - 117) / 22) ** 2).astype(np.float32), edge=0.5, cast=0.3)
    for s in (0, 1):            # the two piers
        x = 2 if s == 0 else 184
        m = e.rect(x + 2, 40, 46, 130); stone(e, m, 0.50, w=17, h=11, seed=3 + s)
        for j in range(6): block(e, x + (33 if (s == 0) == (j % 2 == 0) else 2) - 1, 46 + j * 20, 17, 12, 0.60, seed=20 + j + s * 9)
        plate = e.rect(x + 14.5, 88, 20, 26); e.put(plate, SLATE, 0.46, soft=1.4, form=-0.24, tex=0.08 * e.at(FINE, X, Y, 4), edge=1, cast=0.1)
        for a, b in (((-4, 5), (4, 15)), ((4, 5), (-4, 15))): e.line([(x + 24.5 + a[0], 90 + a[1]), (x + 24.5, 90 + 10), (x + 24.5 + b[0], 90 + b[1])], 1.8, '#c99a46')
        e.line([(x + 18, 110), (x + 31, 110)], 1.2, '#c99a46', 0.8)
        block(e, x - 3, 30, 52, 11, 0.70, seed=40 + s, chips=5); block(e, x - 4, 167, 54, 14, 0.64, seed=42 + s, chips=6)
        e.moss(e.cut(m, plate), 0.12, 7 + s, 8); e.streak(x + 12 + s * 20, 41, 30, 4, '#3a4438', 0.4, m, s)
    n = 11
    for k in range(n):          # the ring of the arch, each stone cut for its place
        a0, a1 = pi + pi * k / n, pi + pi * (k + 1) / n; r0, r1 = 1.0, 1.24 + 0.05 * (rnd(k, 1, 5) - 0.5)
        pt = lambda a, r: (117 + cos(a) * 69 * r, 78 + sin(a) * 52 * (r + (r - 1) * 0.35)); g = 0.012
        m = e.poly([pt(a0 + g, r0), pt((a0 + a1) / 2, r0), pt(a1 - g, r0), pt(a1 - g, r1), pt((a0 + a1) / 2, r1), pt(a0 + g, r1)], False)
        e.put(m, STONEG, 0.56 + 0.12 * (rnd(k, 2, 5) - 0.5) - (k / n - 0.5) * 0.10, soft=2, form=0.34, tex=(0.11 * e.at(SOFT, X + k * 17, Y, 9) + 0.08 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.5)
        if k in (2, 7): u, v = pt((a0 + a1) / 2, 1.1); e.crack([(u - 4, v - 6), (u, v - 1), (u - 1, v + 4), (u + 3, v + 9)], m, 0.8)
    key = e.poly([(104, 2), (130, 2), (126, 31), (108, 31)], False); e.put(key, STONEG, 0.64, soft=2, form=0.34, tex=0.10 * e.at(FINE, X, Y, 4), edge=1, cast=0.55)
    e.put(e.ell(117, 15, 9.4, 9.4), OLDB, 0.52, soft=1.6, form=0.40, tex=0.10 * e.at(SOFT, X, Y, 5), edge=1, cast=0.4); e.put(e.ell(117, 15, 6.4, 6.4), OLDB, 0.34, soft=1.2, form=-0.3, tex=0.08 * e.at(FINE, X, Y, 4), edge=0.7, cast=0)
    e.line([(117, 10.5), (117, 19.5)], 1.7, '#e6d09a'); e.line([(113.4, 15), (117, 12.4), (120.6, 15), (117, 17.6), (113.4, 15)], 1.3, '#e6d09a'); e.streak(112, 24, 12, 2.4, '#4f7a64', 0.6, key, 1)
    for x0, x1, y, sd in ((4, 46, 42, 1), (188, 226, 42, 2)):       # ferns and ivy that come down with the damp
        for k in range(7):
            x = x0 + (x1 - x0) * rnd(k, 1, sd); L = 9 + 20 * rnd(k, 2, sd)
            for j in range(int(L / 3)): e.put(e.ell(x + 1.6 * sin(j * 1.4 + k), y + j * 3, 2.1, 1.5, 40 * (-1) ** j), LEAFR, 0.50 - j * 0.02 + 0.12 * rnd(k, j, sd), soft=0.7, form=0.4, edge=0.85, cast=0.3)
    e.moss(e.rect(0, 30, 52, 4), 0.5, 3, 7); e.moss(e.rect(182, 30, 52, 4), 0.4, 5, 7)
    e.tufts(2, 44, 181, seed=3, n=9, tall=5); e.tufts(190, 230, 181, seed=8, n=9, tall=5)
    return e


def duoc():
    """An iron fire bowl on three legs. The flame stands at (17, 7)."""
    e = Q(34, 52); on_floor(e, 4, 30, 49, 3)
    for x0, x1, l in ((17, 17, 0.34), (9, 3, 0.46), (25, 31, 0.40)): e.put(e.limb([(x0, 15, 1.7), (x1, 49, 1.5)]), IRON, l, soft=0.9, form=0.5, tex=0.10 * e.at(FINE, e.X, e.Y, 4), edge=1, cast=0.3)
    e.put(e.limb([(7, 32, 1.1), (17, 34, 1.2), (27, 32, 1.1)]), IRON, 0.44, soft=0.7, form=0.4, edge=0.95, cast=0.3)
    m = e.poly([(0.6, 5), (33.4, 5), (29, 15), (22, 21), (12, 21), (5, 15)]); e.put(m, IRON, 0.44, soft=3, form=0.52, tex=0.12 * e.at(SOFT, e.X, e.Y, 6), edge=1, cast=0.4); e.wash(e.blot(m, 0.26, 5, 3), RUST, 0.55, 0.5, m)
    e.put(e.ell(17, 5, 16.6, 4.2), IRON, 0.66, soft=0.8, form=0.3, edge=0.9, cast=0); coals(e, 17, 5.4, 13.6, 3, 2); glow(e, m, 17, 8, 12, 0.35)
    return e


def lua():
    """The ring of the camp fire: field stones black on the inside, logs laid like a star, embers under them."""
    e = Q(91, 46, 7, 5, 8, 7); X, Y = e.X, e.Y; on_floor(e, 6, 84, 40, 5, 4)
    e.put(e.ell(45, 24, 37, 15), EARTH, 0.22, soft=5, form=-0.2, tex=0.14 * e.at(FINE, X, Y, 5), edge=0.4, cast=0); coals(e, 45, 24, 23, 8.5, 5)
    def rock(a, k):
        x, y = 45 + 38.5 * cos(a), 24 + 17 * sin(a); r = 6 + 2.6 * rnd(k, 1, 9); n = 7
        pts = [(x + r * (0.82 + 0.34 * rnd(k, j + 3, 9)) * cos(j / n * 2 * pi), y + r * 0.80 * (0.82 + 0.34 * rnd(k, j + 20, 9)) * sin(j / n * 2 * pi)) for j in range(n)]
        m = e.poly(pts, False); e.put(m, WARMR if k % 3 == 0 else ROCK, 0.52 + 0.12 * (rnd(k, 2, 9) - 0.5), soft=2.4, form=0.5, tex=(0.10 * e.at(FINE, X, Y, 4) + 0.08 * e.at(SOFT, X + k * 9, Y, 6)).astype(np.float32), edge=1, cast=0.4)
        e.wash(e.ell(45 + 27 * cos(a), 24 + 11 * sin(a), 8, 6), '#120c12', 0.55, 1.6, m); e.wash(e.ell(45 + 30 * cos(a), 24 + 12 * sin(a), 5, 3), '#ff9a3c', 0.30, 1, m)
    order = sorted(range(15), key=lambda k: sin(k / 15 * 2 * pi))
    for k in order[:7]: rock(k / 15 * 2 * pi, k)
    for x0, y0, x1, y1 in ((26, 12, 47, 24), (66, 13, 44, 25), (18, 30, 46, 23), (74, 31, 45, 24), (45, 37, 45, 23)):
        m = e.put(e.limb([(x0, y0, 4), (x1, y1, 3.2)]), BARKR, 0.46, soft=1.6, form=0.45, tex=0.16 * e.at(SOFT, X * 2, Y * 2, 5), edge=1, cast=0.45); e.wash(e.ell(x1, y1, 13, 7), '#150c10', 0.85, 2, m); e.put(e.ell(x0, y0, 3.2, 3.4), INN, 0.72, soft=0.8, form=0.1, edge=0.9, cast=0); e.line([(x0 - 1.4, y0), (x0 + 1, y0 - 1)], 0.8, '#7a4c2c')
    e.wash(e.ell(45, 23, 13, 6), '#ffb84a', 0.55, 2.4)
    for k in order[7:]: rock(k / 15 * 2 * pi, k)
    return e


def den():
    """A paper lantern on its hook: ribs under the paper, the light strongest low down. It hangs from (10, 1)."""
    e = Q(21, 39, 3, 1, 3, 2); e.line([(10, 0), (10, 5)], 1.5, '#2c2030'); e.put(e.rect(6, 4, 9, 3), OLDB, 0.46, soft=0.7, form=0.4, edge=1, cast=0)
    m = e.poly([(6, 7), (15, 7), (19.6, 12), (20, 18), (18, 24), (14, 27), (7, 27), (3, 24), (1, 18), (1.4, 12)]); u = np.clip((e.X - 10.5) / 9.6, -1, 1)
    e.put(m, LACQ, 0.60, soft=2, form=0.14, tex=(-0.15 * (np.abs(np.sin(np.arcsin(u) * 4.2)) < 0.22) + 0.05 * e.at(SOFT, e.X, e.Y, 4)).astype(np.float32), edge=1, cast=0); e.wash(e.ell(10.5, 19, 5.5, 6), '#ffd27a', 0.85, 1.8, m); e.wash(e.ell(10.5, 20, 2.6, 3.4), '#fff6d0', 0.8, 0.8, m)
    e.put(e.rect(6, 26, 9, 3), OLDB, 0.46, soft=0.7, form=0.4, edge=1, cast=0.2); e.line([(10.5, 29), (10.5, 32)], 1.4, '#c0402e')
    for x in (9, 10.5, 12): e.line([(10.5, 31), (x, 38)], 1.1, '#d8993c' if x == 10.5 else '#a86a2c')
    return e


# ==== the back wall ==========================================================================================
def cot():
    """A pillar of the hall: one old trunk squared with an adze, an iron collar, a stone foot against the damp."""
    e = Q(42, 156); X, Y = e.X, e.Y; on_floor(e, 2, 40, 153, 4)
    m = post(e, 6, 10, 143, 30, 0.48, INN, 3); adze = (0.10 * np.sign(np.sin((Y + 4 * e.at(SOFT, X, Y, 20)) * 0.42 + np.floor(X / 9) * 2)) * step(0.1, 0.4, np.abs(np.sin(Y * 0.21)))).astype(np.float32); e.wash(e.mask(adze > 0.05), '#e0b47c', 0.16, 0.6, m)
    e.crack([(15, 62), (14, 74), (16, 88), (15, 101), (17, 110)], m, 0.9); e.crack([(28, 96), (27, 108), (29, 118)], m, 0.8); worn(e, m, 0.10, 4, a=0.35)
    e.wash(e.rect(6, 108, 30, 34), '#2a1a18', 0.28, 6, m)
    beam(e, 0, 0, 42, 13, 0.60, INN, 2); e.put(e.poly([(6, 13), (36, 13), (33, 19), (9, 19)], False), INN, 0.36, soft=1, form=0.2, edge=1, cast=0.5)
    strap(e, 4.6, 39, 33, 5, 0.5); nail(e, 10, 41); nail(e, 32, 41)
    b = block(e, 1, 140, 40, 15, 0.60, seed=5, chips=5); e.moss(b, 0.14, 2, 6)
    return e


def cuaso():
    """A window on the night: wavy panes, a moon, hills, the sill where somebody left a cup; the frame swollen with damp."""
    e = Q(84, 75, 4, 3, 6, 5); X, Y = e.X, e.Y; wood(e, e.rect(4, 0, 75, 70), 0.46, up=True, w=11, seed=4); pane = e.rect(10, 6, 63, 54)
    sky = Ramp('0d1226 16203f 22315c 33497c 5470a0 8fa6c4'); e.put(pane, sky, 0.44, soft=1, form=0, fall=-0.30, tex=0.05 * e.at(SOFT, X * 0.5, Y * 2, 12), edge=1, cast=0)
    e.put(e.ell(54, 23, 8.6, 8.6), Ramp('7a86a8 a8aeb8 cfcdbe e8e2c8 f6f0d8 fffbea'), 0.68, soft=2, form=0.16, tex=0.16 * e.at(SOFT, X, Y, 7), edge=0, cast=0); e.wash(e.ell(54, 23, 15, 15), '#9fb4dc', 0.25, 5, pane)
    for x, y in ((16, 14), (24, 24), (32, 11), (40, 31), (20, 36), (66, 12), (68, 38)): e.px(x, y, '#dfe8fa')
    e.put(e.poly([(10, 50), (22, 42), (34, 47), (46, 41), (60, 47), (73, 43), (73, 60), (10, 60)]), Ramp('0e1a24 142a30 1e3e3c 2c5648 3f7256 5c9068'), 0.44, soft=3, form=0.3, edge=0.5, cast=0, clip=pane); e.put(e.poly([(10, 56), (30, 51), (52, 56), (73, 52), (73, 60), (10, 60)]), Ramp('0c141c 10202a 18302e 244438 345a44 4a7452'), 0.44, soft=3, form=0.3, edge=0.5, cast=0, clip=pane)
    e.line([(14, 40), (28, 12)], 3.4, '#a9c2e0', 0.20, pane); e.line([(20, 42), (33, 15)], 1.4, '#a9c2e0', 0.20, pane)
    beam(e, 9, 31, 65, 4.6, 0.54, seed=3); post(e, 39, 5, 61, 5, 0.58, seed=6)
    for x in (10, 69): e.put(e.poly([(x, 6), (x + 4, 6), (x + 4, 10)] if x > 40 else [(x, 6), (x + 4, 6), (x, 10)], False), INN, 0.4, soft=0.5, edge=0.5, cast=0)
    sill = beam(e, 0, 60, 84, 9, 0.64, seed=5); worn(e, sill, 0.2, 3); e.put(e.rect(3, 68, 78, 4), INN, 0.34, soft=0.8, form=0.2, edge=1, cast=0.5); jar(e, 20, 61, 9, 9, TEAL, 0.6)
    return e


def notice(e, w, y0, y1, seed, bw=10):
    m = wood(e, e.rect(3, y0, w - 6, y1 - y0), 0.40, DARKW, False, bw, seed)
    for x in (3, w - 9): post(e, x, y0 - 2, y1 + 1, 6, 0.5, seed=seed + x)
    return m


def bang():
    """The wanted board. Six posters, 27 by 26, at (11, 20), (42, 18), (73, 21), (12, 47), (43, 46), (75, 47): camp-art.js crosses them out."""
    e = Q(112, 94); on_floor(e, 6, 108, 92, 3)
    for x in (6, 98): post(e, x, 70, 93, 8, 0.36, seed=x)
    m = notice(e, 112, 10, 76, 2); beam(e, 0, 9, 112, 6, 0.6, seed=1); s = beam(e, 0, 73, 112, 6, 0.58, seed=2); worn(e, s, 0.2, 2)
    sign = wood(e, e.rect(20, 0, 72, 14), 0.52, w=20, seed=7); e.put(e.rect(23, 2.4, 66, 9.4), DARKW, 0.22, soft=1, form=-0.2, edge=0.8, cast=0); write(e, 56, 7, 'TRUY NÃ', 8.4, '#e8c878')
    for x in (26, 86): e.line([(x, 0), (x, -3)], 1.2, '#2c2030'); nail(e, x, 3)
    for k, (x, y) in enumerate(((11, 20), (42, 18), (73, 21), (12, 47), (43, 46), (75, 47))):
        paper(e, x, y, 25, 25, 0.70, 3 + k); e.wash(e.rect(x + 3, y + 1.6, 19, 2.6), '#8a2f2a', 0.85, 0.2); skull(e, x + 12.5, y + 11.4, k); e.line([(x + 5, y + 20), (x + 20, y + 19.6)], 1, '#7a5f42', 0.8); e.line([(x + 7, y + 22.6), (x + 17, y + 22.4)], 1, '#7a5f42', 0.6)
        e.px(x + 12, y, '#d05a40', 2, 2); e.px(x + 12, y, '#f0a080')
    for x, y in ((38, 34), (69, 62), (103, 40)): nail(e, x, y)
    return e


def viec():
    """Three jobs that hang: papers 20 wide at x 8, 32 and 56; the bar of each lies at y 35."""
    e = Q(84, 84); on_floor(e, 5, 82, 82, 3)
    for x in (5, 72): post(e, x, 58, 83, 7, 0.38, seed=x)
    notice(e, 84, 4, 60, 5); beam(e, 0, 0, 84, 7, 0.6, seed=3)
    d = wood(e, e.rect(9, 44, 66, 14), 0.48, w=20, seed=9); e.put(e.limb([(37, 51, 1.1), (42, 53, 1.3), (47, 51, 1.1)]), OLDB, 0.6, soft=0.7, form=0.5, edge=1, cast=0.4)
    for k, x in enumerate((8, 32, 56)):
        paper(e, x, 11 + (k == 1) * -1, 20, 30, 0.72, 20 + k); e.px(x + 9, 11 - (k == 1), '#d05a40', 2, 2)
        for j in range(6):
            if j != 4: e.line([(x + 3, 16 + j * 3.1), (x + 10 + 6 * rnd(k, j, 3), 16 + j * 3.1)], 1, '#6a523c', 0.8)
    s = beam(e, 0, 58, 84, 6, 0.6, seed=4); worn(e, s, 0.24, 6)
    return e


def couplet(words, seed):
    """Red cloth on a rod, words in brushwork (thư pháp): đi đến nơi, về đến chốn."""
    e = Q(26, 90, 4, 3, 6, 5); X, Y = e.X, e.Y; m = e.poly([(1.6, 4), (24.4, 4), (24, 30), (25, 60), (24, 86), (13, 87.4), (2, 86), (1, 58), (2, 30)])
    e.put(m, LACQ, 0.52, soft=1.6, form=0.16, fall=0.04, tex=(0.09 * np.sin(X * 0.55 + 1.5 * np.sin(Y * 0.07 + seed)) + 0.05 * e.at(SOFT, X, Y, 9)).astype(np.float32), edge=1, cast=0.5)
    for y in (8, 82): e.line([(3, y), (23, y)], 1.3, '#d8a648', 0.9, m)
    for x in (3.4, 22.6): e.line([(x, 8), (x, 82)], 0.8, '#d8a648', 0.55, m)
    for k, w in enumerate(words): write(e, 13, 21 + k * 24, w, 8.6 if len(w) < 4 else 7.2, '#f4cf74', rot=(-3, 2, -2)[k])
    beam(e, 0, 0, 26, 5, 0.52, DARKW, seed); beam(e, 0, 85, 26, 5, 0.50, DARKW, seed + 1)
    return e


def tranh():
    """A woodblock print of a hen and her chicks on shell paper: flat colours, a black line, the paper's own shimmer."""
    e = Q(64, 54, 4, 3, 6, 5); X, Y = e.X, e.Y; wood(e, e.rect(0, 0, 63, 53), 0.48, w=70, seed=3); p = e.rect(4.6, 4.6, 54, 44); e.put(p, PAPER, 0.80, soft=1, form=-0.1, tex=(0.07 * e.at(FINE, X * 1, Y * 4, 5) + 0.05 * e.at(SOFT, X, Y, 9)).astype(np.float32), edge=1, cast=0)
    ink = '#2b1c20'
    def leaf(pts, colour, w=1.1): e.wash(e.poly(pts), colour, 0.94, 0.15, p); q = pts + pts[:1]; e.line(q, w, ink, 0.95, p)
    leaf([(9, 14), (14, 20), (20, 24), (18, 30), (12, 26), (8, 21)], '#3f7a4e'); leaf([(11, 24), (17, 27), (19, 32), (12, 30)], '#caa03c')
    leaf([(17, 26), (24, 20), (34, 21), (40, 14), (44, 11), (48, 14), (47, 21), (42, 29), (34, 35), (24, 34), (18, 31)], '#b8432f'); leaf([(23, 25), (32, 24), (35, 28), (30, 32), (24, 30)], '#3f7a4e'); leaf([(42, 11), (43, 7), (45, 9), (47, 7), (48, 12)], '#c8503a', 0.9); leaf([(48, 14), (52, 15.6), (48, 17)], '#dba63c', 0.9)
    e.px(45, 14, '#2b1c20', 2, 2); e.line([(28, 35), (27, 39)], 1.1, ink); e.line([(34, 35), (35, 39)], 1.1, ink)
    for x, s in ((12, 1), (24, 1), (40, -1), (50, -1)): leaf([(x - 3.4, 42), (x - 1, 39.6), (x + 2.6, 40), (x + 3.4, 43), (x, 45.4), (x - 3, 44.6)], '#e0b04c', 0.9); e.px(x + s * 2, 41, '#2b1c20')
    e.wash(e.rect(51, 22, 4, 6), '#b8332c', 0.85, 0.1)
    return e


def sach():
    """A bookcase that has been filled for thirty years: bindings of leather and cloth, some lying, a clay figure, a jar of seeds."""
    e = Q(86, 98); X, Y = e.X, e.Y; on_floor(e, 2, 84, 95, 4); wood(e, e.rect(1, 3, 84, 93), 0.40, up=True, w=12, seed=2); e.put(e.rect(8, 9, 70, 80), SOOT, 0.18, soft=4, form=0, edge=0.95, cast=0)
    cl = (WINE, NAVY, MOSSR, OCHRE, PLUM, BRICK, TEAL, LEATH, LEATH)
    for j, y in enumerate((34.5, 62, 89)):
        x, i = 9.0, 0
        while x < 74:
            r = rnd(i, j, 41)
            if r > 0.86 and x < 62:                          # something that is not a book
                if (i + j) % 2: jar(e, x + 5.5, y, 10, 13, (CLAYR, TEAL, STONEG)[j], 0.54, LINEN if j == 1 else None, i)
                else:
                    for q in range(3): e.put(e.rect(x + 0.6 * q, y - 4.4 * (q + 1), 12 - q, 4.2), cl[(i + q * 2) % 9], 0.50, soft=0.8, form=0.4, edge=0.95, cast=0.3); e.line([(x + 1 + 0.6 * q, y - 4.4 * q - 1.2), (x + 10, y - 4.4 * q - 1.2)], 0.9, '#e6d6ae', 0.8)
                x += 13; i += 1; continue
            w, h = 3.4 + 3.4 * rnd(i, j, 42), 14 + 7 * rnd(i, j, 43); w = min(w, 77 - x); R = cl[int(rnd(i, j, 44) * 8.99)]
            if r < 0.07 and x < 66: e.spin(x + w / 2, y, -14); x += 2.4
            b = e.put(e.rect(x, y - h, w, h), R, 0.50 + 0.10 * (rnd(i, j, 45) - 0.5), soft=0.9, form=0.42, tex=0.07 * e.at(FINE, X, Y, 4), edge=0.95, cast=0.35)
            e.wash(e.rect(x + 0.8, y - h * .78, w - 1.6, 1.2), '#dcb45c', 0.8, 0.1, b); e.wash(e.rect(x + 0.8, y - h * .24, w - 1.6, 1.1), '#dcb45c', 0.6, 0.1, b); e.wash(e.rect(x, y - h, w, 1.6), '#e8d6b0', 0.28, 0.3, b); e.spin(); x += w + 0.3; i += 1
        beam(e, 7, y, 72, 4.4, 0.56, seed=j)
    for x in (1, 78): post(e, x, 3, 96, 7, 0.50, seed=x)
    t = beam(e, -1, 0, 88, 7, 0.62, seed=6); worn(e, t, 0.14, 3); e.wash(e.rect(8, 9, 70, 5), '#0c0810', 0.5, 1.6)
    return e


# ==== kitchen and workshop ===================================================================================
def chimney(e, x, y, w, h, R, seed, soot=0.5):
    m = stone(e, e.rect(x, y, w, h), 0.44, R, 13, 7, seed); e.wash(e.poly([(x + w * .2, y + h), (x + w * .8, y + h), (x + w * .66, y), (x + w * .34, y)]), '#120c12', soot, 5, m); return m


def loren():
    """The forge: field stone black with soot, a hood, leather bellows at its side. The fire is at (56, 91)."""
    e = Q(136, 104, 6, 4, 9, 8); X, Y = e.X, e.Y; on_floor(e, 2, 134, 101, 5); chimney(e, 24, 0, 64, 40, STONEG, 3, 0.6)
    b = stone(e, e.rect(2, 43, 109, 59), 0.46, STONEG, 15, 9, 5); hole = e.poly([(24, 98, 1), (25, 74), (32, 62), (44, 56), (56, 54), (68, 56), (80, 62), (87, 74), (88, 98, 1)])
    for k in range(9):
        a0, a1 = pi + pi * k / 9, pi + pi * (k + 1) / 9; pt = lambda a, r: (56 + cos(a) * 32 * r, 84 + sin(a) * 31 * r); m = e.poly([pt(a0 + .02, 1), pt((a0 + a1) / 2, 1), pt(a1 - .02, 1), pt(a1 - .02, 1.26), pt((a0 + a1) / 2, 1.28), pt(a0 + .02, 1.26)], False); e.put(m, WARMR, 0.50 + 0.14 * (rnd(k, 2, 8) - 0.5), soft=1.6, form=0.36, tex=0.10 * e.at(FINE, X, Y, 4), edge=1, cast=0.4)
    e.put(hole, SOOT, 0.16, soft=6, form=-0.2, tex=e.stones(X, Y, 10, 7, 3, vary=0.06, deep=0.10), edge=1, cast=0); e.wash(e.ell(56, 92, 30, 20), '#c8501e', 0.60, 7, hole); coals(e, 56, 91, 27, 7, 4); e.wash(e.ell(56, 90, 15, 4), '#fff0b0', 0.6, 2, hole)
    e.wash(e.ell(56, 56, 40, 16), '#100a10', 0.5, 7, b); block(e, -1, 37, 115, 9, 0.66, seed=7, chips=9); block(e, 15, 97, 84, 7, 0.58, seed=8, chips=6)
    for x, L in ((12, 20), (17, 23)): e.put(e.limb([(x, 48, 1), (x + 0.6, 48 + L, 1)]), IRON, 0.56, soft=0.6, form=0.5, edge=1, cast=0.5)
    e.put(e.poly([(8, 67), (16, 67), (15, 75), (9, 75)]), IRON, 0.5, soft=0.9, form=0.5, edge=1, cast=0.5); nail(e, 12, 48); nail(e, 17, 48)
    e.put(e.limb([(96, 49, 1), (95, 66, 1)]), INN, 0.5, soft=0.6, form=0.5, edge=1, cast=0.5); e.put(e.poly([(90, 64), (101, 64), (101, 70), (90, 70)], False), IRON, 0.56, soft=0.9, form=0.5, edge=1, cast=0.5)
    wood(e, e.rect(112, 84, 22, 18), 0.44, up=True, w=7, seed=3)                       # the bellows: two boards, pleated leather between them
    lea = e.poly([(110, 62), (126, 52), (135, 58), (135, 82), (124, 88), (110, 84)]); e.put(lea, LEATH, 0.48, soft=3, form=0.34, tex=(0.20 * np.sin((X * 0.25 + Y) * 1.15)).astype(np.float32), edge=1, cast=0.5); wood(e, e.poly([(108, 84), (135, 81), (136, 86), (109, 89)], False), 0.56, w=20, seed=2); wood(e, e.poly([(107, 61), (124, 49), (136, 54), (136, 59), (125, 54), (109, 66)], False), 0.58, w=20, seed=4)
    e.put(e.limb([(112, 76, 2), (102, 82, 1.8), (90, 88, 1.6)]), IRON, 0.46, soft=0.8, form=0.5, edge=1, cast=0.4); e.put(e.limb([(106, 62, 1.7), (118, 46, 1.8), (132, 41, 1.9)]), INN, 0.56, soft=0.8, form=0.5, edge=1, cast=0.4)
    e.streak(30, 46, 20, 5, '#161018', 0.5, b, 1); e.streak(78, 46, 24, 5, '#161018', 0.5, b, 2)
    return e


def bepnau():
    """The stove: brick under a stone slab, the big pot, what hangs to dry, clay pots on a shelf. The fire is at (68, 95), steam at (68, 25)."""
    e = Q(138, 101, 5, 4, 8, 8); X, Y = e.X, e.Y; on_floor(e, 4, 132, 98, 5); chimney(e, 30, 0, 76, 48, BRICK, 2, 0.62)
    b = stone(e, e.rect(4, 54, 128, 45), 0.50, BRICK, 11, 6, 4); e.wash(e.blot(b, 0.2, 12, 3), '#d8c8b0', 0.16, 1, b)
    hole = e.poly([(42, 99, 1), (43, 86), (49, 77), (58, 73), (68, 72), (78, 73), (87, 77), (93, 86), (94, 99, 1)]); ring = e.poly([(36, 99, 1), (37, 84), (45, 72), (57, 67), (68, 66), (79, 67), (91, 72), (99, 84), (100, 99, 1)]); ang = np.arctan2(Y - 96, X - 68)
    e.put(ring, BRICK, 0.60, soft=1.2, form=0.2, tex=e.stones(ang * 29 + 90, np.hypot(X - 68, Y - 96) - 20, 5, 30, 2, wob=0.2, vary=0.14, deep=0.34), edge=1, cast=0.4); e.put(hole, SOOT, 0.14, soft=5, form=-0.2, edge=1, cast=0); e.wash(e.ell(68, 96, 22, 13), '#c8501e', 0.6, 5, hole); coals(e, 68, 95, 19, 4.6, 6)
    for x0, x1 in ((50, 72), (86, 66)): e.put(e.limb([(x0, 97, 2.4), (x1, 92, 2)]), BARKR, 0.42, soft=1, form=0.4, edge=1, cast=0.3, clip=hole)
    block(e, 0, 46, 136, 10, 0.66, WARMR, 6, 9)
    pot = e.poly([(37, 21), (100, 21), (99, 33), (92, 46), (80, 53), (57, 53), (45, 46), (38, 33)]); u = np.clip((X - 68.5) / 31, -1, 1); e.put(pot, IRON, 0.44, soft=3, form=0.30, tex=(e.round_(u, 0.34) + 0.09 * e.at(SOFT, X, Y, 8)).astype(np.float32), edge=1, cast=0.5); e.wash(e.poly([(40, 40), (97, 40), (84, 54), (54, 54)]), '#0c0810', 0.5, 4, pot); e.wash(e.blot(pot, 0.12, 5, 4), RUST, 0.4, 0.5, pot)
    for s in (-1, 1): e.put(e.limb([(68.5 + s * 30, 27, 1.9), (68.5 + s * 36, 26, 1.9), (68.5 + s * 36, 34, 1.9), (68.5 + s * 30, 36, 1.9)]), IRON, 0.56, soft=0.9, form=0.5, edge=1, cast=0.4)
    e.put(e.ell(68.5, 21, 32, 6), IRON, 0.62, soft=0.9, form=0.3, edge=1, cast=0); soup = e.ell(68.5, 21.6, 27.6, 4.4); e.put(soup, OCHRE, 0.60, soft=2, form=0.1, tex=0.14 * e.at(SOFT, X, Y * 2, 6), edge=0.9, cast=0)
    for x, y, c in ((54, 21, '#5c8a44'), (62, 23, '#c8552e'), (72, 20.6, '#5c8a44'), (80, 22.4, '#f4e6b8'), (86, 21, '#c8552e'), (66, 20, '#f4e6b8')): e.line([(x, y), (x + 3, y + 0.4)], 1.5, c, 1, soup)
    e.put(e.limb([(84, 19, 1.1), (96, 4, 1.3)]), INN, 0.60, soft=0.6, form=0.5, edge=1, cast=0.3)
    beam(e, 0, 5, 30, 4, 0.5, seed=4)                       # garlic, chillies, a dried fish
    for k in range(5): e.put(e.ell(5 + (k % 2) * 1.2, 13 + k * 3.9, 2.9, 2.4), LINEN, 0.66 - k * 0.02, soft=1, form=0.5, edge=0.95, cast=0.3)
    e.line([(5, 8), (5, 12)], 1, '#a88a54'); e.line([(13.5, 8), (13.5, 26)], 1, '#6a7a3c')
    for k in range(7): x = 13.5 + (-1) ** k * 2.6; e.put(e.limb([(13.5 + (-1) ** k * 0.6, 12 + k * 2.3, 1.1), (x, 15.4 + k * 2.4, 0.7)]), LACQ, 0.60, soft=0.6, form=0.5, edge=0.85, cast=0.2)
    e.line([(23, 8), (23, 12)], 1, '#a88a54'); e.put(e.poly([(23, 11), (26.4, 16), (26, 22), (23.6, 27), (26, 32), (23, 30.4), (20, 32), (22.4, 27), (20, 22), (19.6, 16)]), STEEL, 0.50, soft=1.2, form=0.4, tex=0.12 * np.sin((X + Y) * 2), edge=0.95, cast=0.3); e.px(23, 15, '#1a1420')
    beam(e, 106, 25, 31, 4.4, 0.54, seed=5); jar(e, 112, 25.6, 9, 12, CLAYR, 0.54, LINEN, 1); jar(e, 121.6, 25.6, 8.4, 10, TEAL, 0.56, None, 2); jar(e, 131, 25.6, 9, 13, OCHRE, 0.5, BRICK, 3)
    return e


def quay():
    """The long counter of the kitchen: a thick worn top, panels, what is being served. Bowls that somebody has just set down."""
    e = Q(222, 52); X, Y = e.X, e.Y; on_floor(e, 2, 220, 49, 5); m = wood(e, e.rect(2, 22, 217, 28), 0.34, DARKW, True, 11, 3)
    for k in range(7): p = e.rect(6 + k * 30.4, 27, 27, 19); e.put(p, INN, 0.42, soft=1.4, form=-0.24, tex=e.boards(X + k * 9, Y, 9, k, vary=0.08, grain=0.16), edge=0.95, cast=0); e.wash(e.rect(6 + k * 30.4, 42, 27, 4), '#150c10', 0.35, 1.4, p)
    for x in (2, 212): post(e, x, 21, 51, 7, 0.46, seed=x)
    t = wood(e, e.poly([(3, 10), (218, 10), (222, 19), (222, 23), (0, 23), (0, 19)], False), 0.62, w=6.2, seed=8); e.wash(e.rect(0, 19.4, 222, 4), '#3a1f18', 0.55, 0.3, t); e.line([(0, 19), (222, 19)], 0.9, '#f0cf98', 0.6, t); worn(e, t, 0.2, 5); worn(e, t, 0.08, 9, '#f6e2b8', 0.5, 4)
    for x in (60, 118, 176): e.wash(e.ell(x, 15, 5, 2), '#4a2a1c', 0.4, 0.3, t)
    bowl(e, 22, 16, 17); bowl(e, 46, 16, 17, soup=BRICK); jar(e, 84, 16, 17, 13, LEATH, 0.5); e.put(e.limb([(91, 9, 1.4), (97, 7, 1.2), (99, 4, 1)]), LEATH, 0.56, soft=0.6, form=0.5, edge=1, cast=0.3); e.put(e.ell(84, 2.6, 2, 1.6), LEATH, 0.66, soft=0.6, form=0.5, edge=1, cast=0)
    for x in (108, 115): e.put(e.ell(x, 13.4, 4, 3.4), LINEN, 0.78, soft=1.4, form=0.5, edge=1, cast=0.4)
    bowl(e, 151, 16, 17, JADE, LINEN, 0.6, '#e8f0dc')
    for x, y in ((180, 14), (190, 14.4), (200, 13.8), (185, 8.6), (195, 8.4)): e.put(e.ell(x, y, 5.8, 4.4), LINEN, 0.76, soft=2, form=0.5, tex=0.06 * e.at(SOFT, X, Y, 5), edge=1, cast=0.35); e.line([(x - 2, y - 2.4), (x + 2, y - 2.8)], 0.8, '#b3a594', 0.6)
    e.put(e.poly([(210, 15), (207, 9), (208.6, 3), (210.4, 0), (212.4, 3), (214, 9), (212, 15)]), JADE, 0.42, soft=1.4, form=0.5, edge=1, cast=0.4); e.put(e.rect(208.8, 1, 3.4, 3), STRAW, 0.5, soft=0.4, edge=0.9, cast=0)
    return e


def giavk():
    """A rack with what the smith has mended: spear, sword, axe, a shield of wood and hide."""
    e = Q(94, 82); X, Y = e.X, e.Y; on_floor(e, 2, 92, 79, 3)
    for x in (3, 83): post(e, x, 7, 82, 7, 0.44, seed=x)
    for y in (20, 58): beam(e, 0, y, 93, 6, 0.52, seed=y)
    def metal(pts, l=0.62, w=1.2): return e.put(e.poly(pts, False), STEEL, l, soft=w, form=0.5, tex=(0.10 * e.at(FINE, X, Y * 0.4, 4)).astype(np.float32), edge=1, cast=0.5)
    e.put(e.limb([(19, 12, 1.7), (19, 81, 1.8)]), INN, 0.62, soft=0.8, form=0.5, tex='up', grain=0.14, edge=1, cast=0.5); b = metal([(19, 0), (23, 8), (20.4, 15), (17.6, 15), (15, 8)]); e.line([(19, 1), (19, 14)], 0.8, '#3c4454', 0.8, b); e.put(e.rect(17, 14, 4.4, 4), LACQ, 0.5, soft=0.6, form=0.4, edge=0.9, cast=0.2)
    b = metal([(37, 9), (40.6, 15), (40.6, 62), (33.4, 62), (33.4, 15)]); e.line([(37, 12), (37, 61)], 1.3, '#5c6a7c', 0.9, b); e.line([(39.4, 30), (40.4, 33)], 1, '#39404e', 0.8, b); e.put(e.limb([(29, 63, 1.7), (37, 62, 2), (45, 63, 1.7)]), OLDB, 0.58, soft=0.8, form=0.5, edge=1, cast=0.4); e.put(e.limb([(37, 65, 1.8), (37, 75, 1.8)]), LACQ, 0.46, soft=0.7, form=0.4, tex=(0.2 * np.sin(Y * 3 + X)).astype(np.float32), edge=1, cast=0.3); e.put(e.ell(37, 77.6, 2.5, 2.2), OLDB, 0.6, soft=0.6, form=0.5, edge=1, cast=0)
    e.put(e.limb([(53, 9, 1.9), (53, 81, 2)]), INN, 0.56, soft=0.8, form=0.5, tex='up', grain=0.14, edge=1, cast=0.5); b = metal([(52, 11), (62, 9), (68, 17), (66, 29), (58, 32), (52, 24)], 0.56, 2); e.line([(62, 9), (68, 17), (66, 29), (58, 32)], 2, '#dfe6e6', 0.8, b); e.wash(e.blot(b, 0.14, 4, 3), RUST, 0.4, 0.3, b); strap(e, 50, 14, 6, 8, 0.4)
    s = e.ell(77, 44, 14, 16); e.put(s, LACQ, 0.48, soft=3.4, form=0.40, tex=e.boards(X, Y, 7, 3, vary=0.08, grain=0.14), edge=1, cast=0.55); e.put(e.cut(s, e.ell(77, 44, 11.6, 13.4)), IRON, 0.5, soft=0.8, form=0.45, edge=0.6, cast=0.3); e.put(e.ell(77, 44, 5, 5.6), OLDB, 0.52, soft=1.6, form=0.5, edge=1, cast=0.5)
    for a in range(6): e.put(e.ell(77 + 12.8 * cos(a * pi / 3 + .3), 44 + 14.6 * sin(a * pi / 3 + .3), 1, 1), OLDB, 0.66, soft=0.4, edge=0.7, cast=0.2)
    e.line([(70, 36), (75, 39)], 1, '#4c1018', 0.9, s); e.line([(80, 52), (84, 48)], 1, '#e6a078', 0.7, s)
    return e


def de():
    """The anvil on its stump; a blade still yellow on it."""
    e = Q(63, 53); X, Y = e.X, e.Y; on_floor(e, 9, 46, 48, 4); u = np.clip((X - 28) / 18, -1, 1)
    t = e.poly([(11, 30), (45, 30), (46, 47), (40, 52), (16, 52), (10, 47)]); e.put(t, BARKR, 0.50, soft=2, form=0.1, tex=e.bark(X, Y, 4, 3) + e.round_(u, 0.34), edge=1, cast=0.4); e.put(e.ell(28, 30, 17.4, 4.6), INN, 0.66, soft=1, form=0.1, tex=(0.10 * np.sin(np.hypot(X - 27, (Y - 30) * 3.4) * 1.5)).astype(np.float32), edge=1, cast=0); strap(e, 10, 38, 36, 3)
    a = e.poly([(0, 6), (12, 4, 1), (46, 4, 1), (46, 12, 1), (36, 15), (34, 20), (38, 26, 1), (38, 30, 1), (18, 30, 1), (18, 26, 1), (22, 20), (20, 15), (10, 12)]); e.put(a, IRON, 0.46, soft=2.2, form=0.46, tex=0.11 * e.at(FINE, X, Y, 5), edge=1, cast=0.5); e.wash(e.rect(12, 4, 34, 2.4), '#c9ced0', 0.75, 0.4, a); e.wash(e.blot(a, 0.16, 5, 4), RUST, 0.42, 0.5, a); e.px(40, 6, '#14121c', 2, 2)
    e.put(e.poly([(16, 0), (48, 0), (50, 2), (48, 4), (16, 4)], False), GLOW, 0.72, soft=0.8, form=0.1, edge=0.9, cast=0.4); e.put(e.rect(48, 0.4, 14, 3.4), IRON, 0.44, soft=0.8, form=0.4, edge=1, cast=0.3); e.wash(e.ell(32, 5, 18, 4), '#ff9a3c', 0.5, 2, a)
    return e


def banmay():
    """The bench of the drone builder: a drawing, tools, a drone with its back open, a lamp on a jointed arm."""
    e = Q(122, 78); X, Y = e.X, e.Y; on_floor(e, 4, 118, 69, 4)
    for x in (6, 104): post(e, x, 45, 71, 10, 0.38, seed=x)
    wood(e, e.rect(18, 45, 84, 22), 0.36, DARKW, False, 24, 4)
    for x in (22, 62): e.put(e.rect(x, 50, 36, 13), INN, 0.50, soft=1.2, form=0.26, tex=e.boards(Y - 50, X, 30, x, grain=0.18), edge=1, cast=0.35); e.put(e.limb([(x + 13, 56, 1.1), (x + 18, 57.6, 1.3), (x + 23, 56, 1.1)]), IRON, 0.62, soft=0.6, form=0.5, edge=1, cast=0.4)
    t = wood(e, e.poly([(3, 28), (118, 28), (122, 42), (122, 47), (0, 47), (0, 42)], False), 0.60, w=6.4, seed=5); e.wash(e.rect(0, 43, 122, 5), '#3a1f18', 0.55, 0.3, t); e.line([(0, 42.4), (122, 42.4)], 0.9, '#f0cf98', 0.5, t); worn(e, t, 0.14, 2); e.wash(e.blot(t, 0.07, 6, 7), '#1c1218', 0.6, 0.6, t)
    p = e.put(e.poly([(6, 30), (35, 29), (37, 40), (5, 41)], False), Ramp('14264a 1f3c70 2f5896 4272b0 6a94c8 a8c4e0'), 0.52, soft=1, form=0.1, tex=0.05 * e.at(SOFT, X, Y, 8), edge=1, cast=0.4)
    for q in (((11, 34), (17, 33.6), (17, 37), (11, 37), (11, 34)), ((20, 35.4), (31, 35)), ((25.6, 32), (25.6, 38))): e.line(list(q), 0.9, '#dce8f6', 0.9, p)
    e.put(e.limb([(38, 39, 1.7), (46, 37.4, 1.7)]), LACQ, 0.56, soft=0.7, form=0.5, edge=1, cast=0.4); e.put(e.limb([(47, 37.2, 0.8), (55, 35.4, 0.7)]), STEEL, 0.66, soft=0.5, form=0.4, edge=0.95, cast=0.3)
    for s in (-1, 1):                                       # the drone
        e.put(e.limb([(63, 24, 1.8), (63 + s * 17, 20, 1.4)]), STEEL, 0.42, soft=0.8, form=0.5, edge=1, cast=0.4); e.put(e.rect(63 + s * 17 - 2.6, 18.4, 5.2, 7), IRON, 0.5, soft=0.9, form=0.5, edge=1, cast=0.4); e.put(e.poly([(63 + s * 17 - 9, 17.6), (63 + s * 17, 16.4), (63 + s * 17 + 9, 17.6), (63 + s * 17, 19)]), STEEL, 0.66, soft=0.6, form=0.4, edge=0.95, cast=0.2)
    d = e.poly([(51, 26), (55, 19), (63, 16.6), (71, 19), (75, 26), (71, 32), (63, 34), (55, 32)]); e.put(d, STEEL, 0.50, soft=3, form=0.46, tex=0.07 * e.at(FINE, X, Y, 5), edge=1, cast=0.5); e.line([(53, 24), (63, 22), (73, 24)], 0.9, '#2c3240', 0.9, d); e.put(e.ell(63, 28, 4, 3.4), SOOT, 0.2, soft=0.8, form=-0.3, edge=1, cast=0); e.px(62, 27, '#56d6e6', 2, 2); e.px(66, 25, '#e6b64a', 2, 2); e.line([(56, 29), (58, 30.4)], 1, '#dfe6e6', 0.7, d)
    e.put(e.ell(87, 36, 4.4, 2.8), OLDB, 0.56, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.ell(87, 35.4, 1.6, 1), SOOT, 0.2, soft=0.3, edge=0.6, cast=0)
    for x in (94, 97.6): e.put(e.ell(x, 40 - (x > 95) * 1.6, 1.5, 1.2), OLDB, 0.6, soft=0.5, form=0.4, edge=0.9, cast=0.3)
    e.put(e.ell(107, 39, 8, 2.8), IRON, 0.44, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.limb([(107, 38, 1.5), (114, 24, 1.4), (116, 12, 1.4), (110, 3, 1.4)]), IRON, 0.52, soft=0.7, form=0.5, edge=1, cast=0.3); e.put(e.ell(115, 21, 2.2, 2.2), OLDB, 0.56, soft=0.7, form=0.5, edge=1, cast=0.2); e.put(e.poly([(102, 0), (112, 2), (109, 11), (97, 9)]), OLDB, 0.56, soft=1.6, form=0.46, edge=1, cast=0.4); e.wash(e.poly([(97, 9), (109, 11), (108, 9), (98, 7.4)]), '#fff0b0', 0.9, 0.3); glow(e, t, 98, 34, 16, 0.25)
    return e


# ==== the hall ===============================================================================================
def ban():
    """The table by the kitchen: two thick planks, rings left by cups, a pot of tea."""
    e = Q(118, 56); on_floor(e, 8, 110, 53, 4)
    for x in (10, 98): post(e, x, 30, 55, 8, 0.38, seed=x)
    beam(e, 14, 43, 90, 4, 0.34, DARKW, 3)
    t = wood(e, e.poly([(4, 12), (114, 12), (118, 27), (118, 35), (0, 35), (0, 27)], False), 0.60, w=7.6, seed=6); e.wash(e.rect(0, 28, 118, 8), '#3a1f18', 0.5, 0.3, t); e.line([(0, 27.4), (118, 27.4)], 1, '#f0cf98', 0.55, t); worn(e, t, 0.16, 4); e.crack([(66, 18), (80, 17), (92, 19), (104, 18)], t, 0.8)
    for x, y in ((44, 22), (72, 24)):
        for a in range(14): e.wash(e.ell(x + 3.6 * cos(a / 14 * 2 * pi), y + 1.6 * sin(a / 14 * 2 * pi), 0.6, 0.5), '#4a2a1c', 0.45, 0.1, t)
    e.put(e.limb([(62, 9, 1.5), (68, 7, 1.3), (71, 3, 1)]), TEAL, 0.58, soft=0.7, form=0.5, edge=1, cast=0.3); p = e.ell(56, 11, 9, 7.6); e.put(p, TEAL, 0.52, soft=3, form=0.5, tex=0.07 * e.at(SOFT, e.X, e.Y, 5), edge=1, cast=0.5); e.put(e.ell(56, 4.4, 4.4, 1.6), TEAL, 0.66, soft=0.6, form=0.3, edge=0.9, cast=0); e.put(e.ell(56, 2, 1.5, 1.3), OLDB, 0.6, soft=0.5, form=0.4, edge=1, cast=0); e.line([(49, 10), (56, 12.4), (63, 10)], 0.9, '#dfe8d8', 0.6, p)
    bowl(e, 30, 20, 10, CREAM, OCHRE, 0.74, '#5c8a5a'); bowl(e, 82, 20, 10, CREAM, OCHRE, 0.74, '#5c8a5a')
    return e


def ghe():
    """A stool: a slice of a trunk, bark still on it, the seat polished by people."""
    e = Q(30, 25); X, Y = e.X, e.Y; on_floor(e, 3, 27, 21, 3); u = np.clip((X - 15) / 14, -1, 1); m = e.poly([(1, 7), (29, 7), (28, 19), (23, 24), (7, 24), (2, 19)]); e.put(m, BARKR, 0.52, soft=1.6, form=0.1, tex=e.bark(X, Y, 3.4, 5) + e.round_(u, 0.34), edge=1, cast=0.4)
    s = e.ell(15, 7, 14, 6); e.put(s, INN, 0.68, soft=1.2, form=0.14, tex=(0.11 * np.sin(np.hypot(X - 14, (Y - 6.6) * 2.2) * 1.35 + 0.6 * e.at(SOFT, X, Y, 8))).astype(np.float32), edge=1, cast=0); e.crack([(15, 7), (21, 9), (26, 9.6)], s, 0.8); worn(e, s, 0.16, 2)
    return e


def ghedai():
    """The settle by the fire: a carved back, a blanket of Út's grandmother's kind thrown over it."""
    e = Q(137, 43); X, Y = e.X, e.Y; on_floor(e, 4, 133, 40, 4); m = wood(e, e.rect(6, 6, 124, 29), 0.46, INN, False, 9.6, 7); worn(e, m, 0.12, 3)
    for x in (24, 46, 90, 112): e.wash(e.ell(x, 15, 5, 3), '#2c1917', 0.5, 0.8, m); e.line([(x - 3, 15), (x, 13), (x + 3, 15), (x, 17), (x - 3, 15)], 0.9, '#d8a870', 0.7, m)
    beam(e, 4, 4, 128, 6, 0.62, seed=3); beam(e, 4, 26, 128, 6, 0.58, seed=5)
    for x in (1, 126): post(e, x, 4, 42, 10, 0.46, seed=x); e.put(e.ell(x + 5, 4.4, 5.6, 4.6), INN, 0.64, soft=2, form=0.46, tex=0.08 * e.at(SOFT, X, Y, 5), edge=1, cast=0.4)
    c = e.poly([(82, 2), (112, 1.4), (113, 14), (112, 31), (102, 32.6), (92, 31), (83, 32.4), (82, 16)]); e.put(c, LACQ, 0.52, soft=2, form=0.24, tex=(0.06 * np.sin(X * 2.1) + 0.05 * np.sin(Y * 2.1) + 0.08 * np.sin(X * 0.5)).astype(np.float32), edge=1, cast=0.5)
    for y, col in ((6, '#e0ae54'), (11, '#2c3c60'), (14, '#e6d6ae'), (21, '#2c3c60'), (26, '#e0ae54')): e.line([(82, y + 0.6), (97, y - 0.4), (113, y + 0.4)], 1.7, col, 0.85, c)
    for k in range(9): e.line([(84 + k * 3.4, 31.6), (84 + k * 3.4 + 0.6, 35.6)], 1.1, '#e0ae54' if k % 2 else '#b8443a')
    return e


def golao():
    """A tub of javelins, and the block the shavings come from."""
    e = Q(67, 79); X, Y = e.X, e.Y; on_floor(e, 6, 60, 73, 4)
    for i, (x, t) in enumerate(((11, 15), (17, 7), (24, 0), (31, 10))):
        foot = 19 + (x - 20) * 0.35; e.put(e.limb([(x, t + 10, 1.5), (foot, 58, 1.5)]), INN, 0.60, soft=0.7, form=0.5, tex='up', grain=0.14, edge=1, cast=0.4); b = e.put(e.poly([(x - 3.4, t + 10), (x, t - 2), (x + 3.4, t + 10), (x, t + 13)], False), STEEL, 0.62, soft=1.1, form=0.5, edge=1, cast=0.4); e.line([(x, t), (x, t + 11)], 0.7, '#4c5668', 0.8, b); e.put(e.limb([(x - 0.6, t + 14, 1.9), (x - 0.2, t + 18, 1.9)]), LACQ, 0.52, soft=0.6, form=0.4, edge=0.9, cast=0.2)
    u = np.clip((X - 20) / 14, -1, 1); m = e.poly([(7, 47), (33, 47), (34, 58), (32, 72), (8, 72), (6, 58)]); e.put(e.ell(20, 47, 13, 3.4), SOOT, 0.18, soft=0.8, edge=1, cast=0); e.put(m, INN, 0.48, soft=1.4, form=0.08, tex=e.boards(X, Y, 5, 4, vary=0.12, grain=0.16) + e.round_(u, 0.34), edge=1, cast=0.5, clip=e.cut(m, e.ell(20, 46, 12, 2.6)))
    for y in (51, 65): e.put(e.limb([(6.4, y, 1.5), (20, y + 1.8, 1.6), (33.6, y, 1.5)]), IRON, 0.5, soft=0.7, form=0.4, tex=0.1 * e.at(FINE, X, Y, 4), edge=0.95, cast=0.3)
    u = np.clip((X - 51) / 11, -1, 1); e.put(e.poly([(40, 58), (62, 58), (62, 70), (58, 74), (44, 74), (40, 70)]), BARKR, 0.52, soft=1.4, form=0.1, tex=e.bark(X, Y, 3, 7) + e.round_(u, 0.34), edge=1, cast=0.4); e.put(e.ell(51, 58, 11, 4), INN, 0.66, soft=0.9, form=0.1, tex=(0.10 * np.sin(np.hypot(X - 51, (Y - 58) * 2.8) * 1.6)).astype(np.float32), edge=1, cast=0); e.put(e.limb([(42, 57, 1.5), (60, 51, 1.5)]), INN, 0.72, soft=0.7, form=0.5, edge=1, cast=0.4); e.put(e.poly([(53, 56), (60, 50), (62, 52), (55, 58)], False), STEEL, 0.62, soft=0.6, form=0.4, edge=0.95, cast=0.3)
    for k in range(40): a, d = rnd(k, 1, 6) * 2 * pi, rnd(k, 2, 6) ** .5; x, y = 33 + cos(a) * d * 34, 74 + sin(a) * d * 4.6; e.line([(x, y), (x + 1.8, y - 0.8), (x + 3.4, y + 0.3)], 1, ('#f0d8a4', '#d8b070', '#b0844c')[k % 3])
    return e


def cocgo():
    """The post everybody hits: three arms, rope wound round it where the shins land, split and mended."""
    e = Q(59, 93); X, Y = e.X, e.Y; on_floor(e, 12, 46, 86, 5)
    e.put(e.poly([(8, 84), (16, 77), (30, 74), (45, 77), (52, 84), (46, 90), (14, 90)]), EARTH, 0.46, soft=4, form=0.4, tex=0.14 * e.at(FINE, X, Y, 5), edge=1, cast=0.3)
    for x0, y0, x1, y1 in ((22, 27, 3, 21), (22, 54, 6, 47), (38, 36, 57, 29)): e.put(e.limb([(x0, y0, 3.4), (x1, y1, 2.6)]), INN, 0.56, soft=1.2, form=0.5, tex='lie', grain=0.12, edge=1, cast=0.5); e.put(e.ell(x1, y1, 2.2, 2.7), INN, 0.74, soft=0.6, form=0.1, edge=0.9, cast=0)
    u = np.clip((X - 30) / 10, -1, 1); m = e.poly([(20.4, 8), (39.6, 8), (40, 40), (39.4, 84), (20.6, 84), (20, 40)], False); e.put(m, INN, 0.50, soft=1.2, form=0.06, tex=(e.boards(X - 19, Y, 30, 5, grain=0.22, bevel=0) + e.round_(u, 0.34)).astype(np.float32), edge=1, cast=0.5); e.put(e.ell(30, 8, 9.6, 5.6), INN, 0.68, soft=1, form=0.1, tex=(0.10 * np.sin(np.hypot(X - 29, (Y - 8) * 1.7) * 1.5)).astype(np.float32), edge=1, cast=0)
    for y0, n in ((14, 3), (57, 6)):
        for k in range(n): e.put(e.limb([(20, y0 + k * 2.9 - 0.7, 1.6), (30, y0 + k * 2.9 + 1, 1.7), (40, y0 + k * 2.9 - 0.7, 1.6)]), STRW, 0.54 - 0.04 * (k % 2), soft=0.7, form=0.4, tex=(0.16 * np.sin((X + Y) * 2.4)).astype(np.float32), edge=0.9, cast=0.25)
    e.crack([(27, 28), (26, 36), (28, 44), (27, 52)], m, 1); e.crack([(34, 40), (35, 48), (34, 54)], m, 0.8); worn(e, e.cut(m, e.rect(18, 30, 24, 26), True), 0.34, 3, '#f0d098', 0.55, 5)
    for x, y in ((31, 31), (24, 42), (34, 36)): e.line([(x, y), (x + 3, y + 1)], 1, '#4a2818', 0.8, m)
    return e


def dautruong():
    """The gate of the arena: a banner between two posts, its lower edge torn by the wind of every fight."""
    e = Q(151, 121, 6, 4, 9, 7); X, Y = e.X, e.Y; on_floor(e, 4, 18, 118, 4, 8); on_floor(e, 132, 146, 118, 4, 8)
    for x in (5, 133):
        post(e, x, 12, 120, 11, 0.48, seed=x)
        for y in (35, 76, 112): strap(e, x - 1, y, 13, 4)
        e.put(e.poly([(x + 2, 12), (x + 1, 7), (x + 5.5, 1), (x + 10, 7), (x + 9, 12)]), OLDB, 0.50, soft=1.8, form=0.45, tex=0.09 * e.at(SOFT, X, Y, 5), edge=1, cast=0.4)
    beam(e, 0, 16, 151, 9, 0.60, seed=4)
    for x, s in ((16, 1), (123, 2)): e.put(e.poly([(x, 24), (x + 11, 24), (x + 11, 55), (x + 5.5, 49), (x, 56)], False), NAVY, 0.56, soft=1.6, form=0.3, tex=(0.12 * np.sin(X * 0.9 + s)).astype(np.float32), edge=1, cast=0.45)
    sway = 0.10 * np.sin((X - 24) * 0.19 + Y * 0.02) + 0.05 * np.sin((X - 24) * 0.47 + 1); torn = [(24, 62), (31, 68), (36, 63), (42, 70), (51, 73), (58, 66), (63, 64), (70, 69), (75, 74), (82, 69), (88, 63), (95, 68), (101, 73), (108, 66), (114, 62), (120, 69), (125, 64)]
    b = e.poly([(23, 23), (127, 23), (126, 44), *[(x, y) for x, y in torn[::-1]], (24, 44)], False); e.put(b, LACQ, 0.52, soft=3, form=0.2, fall=0.10, tex=(sway + 0.03 * np.sin(X * 2.4) + 0.05 * e.at(SOFT, X, Y, 9)).astype(np.float32), edge=1, cast=0.55)
    e.line([(23, 29), (50, 30), (76, 29), (102, 30), (127, 29)], 2, '#d8a648', 0.95, b); e.line([(x, y - 3.4) for x, y in torn], 1.1, '#e69c70', 0.5, b); e.wash(e.blot(b, 0.10, 8, 5), '#3a0e16', 0.35, 0.8, b)
    for k in range(10): x = 27 + k * 10.8; e.put(e.ell(x, 24, 1.9, 2.6), OLDB, 0.52, soft=0.6, form=0.4, edge=0.9, cast=0.3)
    for s in (-1, 1):                                        # two swords sewn on, white linen gone grey
        q = [(76 - s * 13, 35), (76 + s * 9, 55)]; e.put(e.limb([(q[0][0], q[0][1], 0.8), (q[0][0] + s * 2.4, q[0][1] + 2.2, 1.7), (q[1][0], q[1][1], 1.8)]), LINEN, 0.74, soft=0.7, form=0.3, edge=0.9, cast=0.35); gx, gy = q[1][0] - s * 1.5, q[1][1] - 1.5
        e.put(e.limb([(gx - s * 4, gy + 3.6, 1.2), (gx + s * 4, gy - 3.6, 1.2)]), OLDB, 0.66, soft=0.5, form=0.3, edge=0.9, cast=0.2); e.put(e.limb([(q[1][0], q[1][1], 1.5), (q[1][0] + s * 4, q[1][1] + 3.8, 1.5)]), OLDB, 0.5, soft=0.5, form=0.3, edge=0.9, cast=0.2)
    p = e.put(e.rect(106, 46, 9, 8), LACQ, 0.66, soft=0.7, form=0.1, tex=0.06 * np.sin(X * 2), edge=0.6, cast=0.2)
    for k in range(4): e.line([(105, 47 + k * 2), (107, 47 + k * 2)], 0.8, '#f0d098'); e.line([(114, 47 + k * 2), (116, 47 + k * 2)], 0.8, '#f0d098')
    return e


def sankhau():
    """The puppet stage: a painted sky behind, curtains of real cloth, a skirt of old boards with gilt diamonds."""
    e = Q(110, 97); X, Y = e.X, e.Y; on_floor(e, 3, 107, 94, 4); sky = e.rect(10, 12, 90, 62); e.put(sky, NAVY, 0.46, soft=2, form=0, fall=-0.16, tex=(0.07 * e.at(FINE, X, Y * 0.5, 6) + 0.05 * np.sin(X * 2.2)).astype(np.float32), edge=1, cast=0)
    for k in range(16): e.px(22 + 66 * rnd(k, 1, 8), 22 + 22 * rnd(k, 2, 8), '#c8d2e6' if k % 3 else '#f0d890')
    e.put(e.poly([(14, 72), (30, 58), (40, 64), (58, 49), (72, 62), (88, 54), (98, 64), (98, 74), (14, 74)]), TEAL, 0.46, soft=3, form=0.34, tex=0.08 * e.at(FINE, X, Y, 6), edge=0.8, cast=0.2, clip=sky); e.put(e.poly([(12, 74), (34, 66), (60, 70), (84, 65), (99, 70), (99, 75)]), MOSSR, 0.46, soft=2, form=0.3, edge=0.8, cast=0.2, clip=sky)
    for x in (1, 100): post(e, x, 8, 80, 9, 0.50, seed=x); e.put(e.poly([(x + 1, 9), (x, 4), (x + 4.5, 0), (x + 9, 4), (x + 8, 9)]), OLDB, 0.52, soft=1.6, form=0.45, edge=1, cast=0.4)
    for s in (0, 1):                                         # curtains, gathered and tied
        f = (lambda x: x) if s == 0 else (lambda x: 110 - x); c = e.poly([(f(9), 12), (f(31), 12), (f(28), 28), (f(20), 44), (f(15), 50), (f(20), 60), (f(22), 73), (f(9), 73)]); e.put(c, LACQ, 0.48, soft=2, form=0.16, fall=0.10, tex=(0.22 * np.sin((X + (Y - 50) * (0.25 if s == 0 else -0.25)) * 1.15)).astype(np.float32), edge=1, cast=0.5); e.put(e.limb([(f(9), 49, 1.5), (f(17), 51, 1.6)]), OLDB, 0.60, soft=0.6, form=0.4, edge=0.95, cast=0.3); e.line([(f(13), 52), (f(13), 58)], 1.2, '#d8a648')
    v = [(7, 8), (103, 8), (103, 18)];
    for k in range(6, -1, -1): x = 7 + k * 16; v += [(x + 8 if k < 6 else 103, 24 if k < 6 else 18), (x, 18)]
    e.put(e.poly(v), LACQ, 0.56, soft=2, form=0.2, tex=(0.16 * np.sin(X * 0.79 + 0.6) + 0.05 * np.sin(X * 2.4)).astype(np.float32), edge=1, cast=0.6); e.line([(7, 17), (15, 22), (23, 17), (31, 22), (39, 17), (47, 22), (55, 17), (63, 22), (71, 17), (79, 22), (87, 17), (95, 22), (103, 17)], 1.3, '#d8a648', 0.9)
    beam(e, 5, 5, 100, 5, 0.58, seed=2); t = beam(e, -1, 71, 112, 8, 0.64, seed=7); worn(e, t, 0.16, 4)
    wood(e, e.rect(2, 79, 106, 16), 0.38, DARKW, True, 15, 5)
    for k in range(7): x = 13 + k * 14; e.put(e.poly([(x, 82), (x + 4, 87), (x, 92), (x - 4, 87)], False), OLDB, 0.54 - 0.06 * (k % 3), soft=0.9, form=0.35, tex=0.14 * e.at(SOFT, X, Y, 4), edge=0.95, cast=0.35)
    return e


def cumrua():
    """Cụ Rùa's stall: an awning sun has bleached, wares he can still find. Between awning and counter one sees him, right of the middle."""
    e = Q(158, 114, 6, 4, 9, 8); X, Y = e.X, e.Y; on_floor(e, 7, 150, 110, 5)
    for x in (9, 141): post(e, x, 8, 78, 8, 0.44, seed=x)
    m = wood(e, e.rect(7, 74, 143, 34), 0.42, INN, False, 11, 6); e.wash(e.rect(7, 74, 143, 8), '#150c10', 0.45, 2, m); worn(e, m, 0.08, 5)
    for x in (12, 76, 140): post(e, x, 74, 112, 7, 0.46, seed=x + 1); nail(e, x + 3, 84); nail(e, x + 3, 102)
    t = wood(e, e.poly([(5, 66), (152, 66), (155, 72), (155, 77), (2, 77), (2, 72)], False), 0.62, w=6, seed=3); e.wash(e.rect(0, 73, 158, 5), '#3a1f18', 0.5, 0.3, t); e.line([(2, 72.4), (155, 72.4)], 0.9, '#f0cf98', 0.55, t); worn(e, t, 0.2, 4)
    jar(e, 27, 71, 18, 21, CLAYR, 0.52, LINEN, 1); jar(e, 49, 71, 15, 18, OCHRE, 0.50, BRICK, 2); jar(e, 67, 71, 12, 14, TEAL, 0.54, None, 3)
    b = e.poly([(80, 60), (92, 60), (91, 71), (81, 71)]); e.put(b, STRW, 0.50, soft=1.2, form=0.3, tex=(0.2 * np.sin(X * 1.6) * np.sign(np.sin(Y * 1.9))).astype(np.float32), edge=1, cast=0.4)
    for x, y in ((83, 59), (87, 57.6), (90, 59.4)): e.put(e.ell(x, y, 2.6, 2.4), BRICK, 0.62, soft=0.9, form=0.5, edge=0.95, cast=0.2)
    e.put(e.limb([(127, 71, 1.4), (127, 54, 1.2)]), OLDB, 0.5, soft=0.6, form=0.5, edge=1, cast=0.3); e.put(e.limb([(119, 56, 1), (127, 54, 1.2), (135, 56, 1)]), OLDB, 0.58, soft=0.5, form=0.5, edge=1, cast=0.2); e.put(e.ell(127, 71, 5, 1.8), OLDB, 0.5, soft=0.6, form=0.4, edge=1, cast=0.3)
    for x in (119, 135): e.line([(x, 56), (x - 3, 63)], 0.8, '#6c5230'); e.line([(x, 56), (x + 3, 63)], 0.8, '#6c5230'); e.put(e.poly([(x - 4.4, 63), (x + 4.4, 63), (x + 2, 66), (x - 2, 66)]), OLDB, 0.56, soft=0.8, form=0.4, edge=0.95, cast=0.2)
    u = (Y - 7) / 24                                          # the awning: cloth, so it hangs between its ribs
    aw = e.poly([(7, 6), (150, 6), (157, 31), (0, 31)], False); k = np.floor((X - 78.5) / (1 + 0.10 * u) / 15.9 + 0.5); sag = (0.11 * np.cos(((X - 78.5) / (1 + 0.10 * u) / 15.9 + 0.5 - k - 0.5) * 2 * pi) - 0.02).astype(np.float32)
    full = e.join(aw, *[e.ell(0.8 + 7.1 + j * 15.72, 31, 7.9, 6.4) for j in range(10)]); tx = (sag + 0.05 * e.at(SOFT, X, Y, 10) + 0.03 * np.sin(X * 2.3) - 0.10 * step(28, 32, Y) + 0.08 * step(14, 8, Y)).astype(np.float32)
    e.put(full, LINEN, 0.70, soft=2, form=0.18, fall=0.10, tex=tx, edge=1, cast=0.6); e.put(e.cut(full, e.mask(k % 2 == 0), True), LACQ, 0.54, soft=0.6, form=0.05, fall=0.12, tex=tx, edge=0.25, cast=0)
    e.wash(e.blot(full, 0.16, 11, 4), '#e8c8a0', 0.25, 1.5, full); e.wash(e.blot(full, 0.05, 6, 9), '#3a2420', 0.3, 0.8, full); p = e.put(e.poly([(98, 14), (108, 13), (109, 22), (99, 23)], False), NAVY, 0.56, soft=0.8, form=0.1, tex=0.05 * np.sin(X * 2), edge=0.7, cast=0.2)
    for j in range(4): e.line([(97, 15 + j * 2.2), (99, 15 + j * 2.2)], 0.8, '#f0e0b8'); e.line([(108, 14 + j * 2.2), (110, 14 + j * 2.2)], 0.8, '#f0e0b8')
    beam(e, 6, 0, 146, 7, 0.60, seed=5)
    return e


# ==== animals, things bought =================================================================================
def rao():
    """Two rails and two stakes, split by hand."""
    e = Q(66, 37, 5, 3, 6, 6); on_floor(e, 5, 58, 34, 3, 6)
    for y, s in ((12, 1), (24, 2)): e.put(e.poly([(0, y), (30, y - 1), (65, y + 0.6), (65, y + 6), (34, y + 5), (0, y + 6.4)], False), INN, 0.52, soft=1.1, form=0.36, tex=e.boards(e.Y - y + 2, e.X, 20, s, grain=0.24, bevel=0), edge=1, cast=0.45)
    for x in (4, 37): e.put(e.poly([(x, 7), (x + 4.5, 0), (x + 9, 7), (x + 8.4, 36), (x + 0.6, 36)], False), INN, 0.50, soft=1.2, form=0.3, tex=(e.boards(e.X - x + 1, e.Y, 22, x, grain=0.22, bevel=0) + e.round_(np.clip((e.X - x - 4.5) / 4.5, -1, 1), 0.24)).astype(np.float32), edge=1, cast=0.5); nail(e, x + 4, 15); nail(e, x + 4, 27)
    for x in (5, 38): e.put(e.limb([(x - 1, 16, 1), (x + 8, 20, 1)]), STRW, 0.5, soft=0.5, form=0.4, edge=0.8, cast=0.2)
    e.tufts(2, 62, 36, seed=5, n=9, tall=5)
    return e


def chuong():
    """A kennel out of left-over boards, its roof shingled, straw in the door."""
    e = Q(76, 64); X, Y = e.X, e.Y; on_floor(e, 7, 70, 61, 4); m = wood(e, e.poly([(7, 36), (38, 8), (69, 36), (69, 63), (7, 63)], False), 0.50, INN, False, 8, 4); worn(e, m, 0.10, 3); e.wash(e.rect(7, 52, 62, 12), '#2a1a18', 0.35, 4, m)
    d = e.poly([(25, 63, 1), (25, 47), (30, 39), (38, 36), (46, 39), (51, 47), (51, 63, 1)]); e.put(e.poly([(22, 63, 1), (22, 46), (28, 37), (38, 33), (48, 37), (54, 46), (54, 63, 1)]), INN, 0.60, soft=1.2, form=0.3, tex='up', grain=0.14, edge=1, cast=0.4); e.put(d, SOOT, 0.12, soft=4, form=0, edge=1, cast=0)
    for k in range(26): x = 25 + 27 * rnd(k, 1, 3); y = 61 - 4 * rnd(k, 2, 3); e.line([(x, y), (x + 5 * (rnd(k, 3, 3) - 0.5), y + 3.6)], 1, ('#f0d690', '#d8b468', '#a87c40')[k % 3])
    for s in (-1, 1):
        r = e.poly([(38, 0), (38 + s * 38, 33), (38 + s * 33, 38), (38, 9)], False); along = (X - 38) * s * 0.75 + Y * 0.66; over = -(X - 38) * s * 0.66 + Y * 0.75; e.put(r, BRICK, 0.54 if s < 0 else 0.44, soft=1.4, form=0.2, tex=(e.boards(along, over, 6.4, 3 + s, vary=0.14, grain=0.12)).astype(np.float32), edge=1, cast=0.6)
    e.put(e.poly([(33, 3), (38, -1), (43, 3), (43, 7), (38, 4), (33, 7)], False), BRICK, 0.66, soft=0.9, form=0.4, edge=1, cast=0.4)
    for x, y, r in ((38, 25, 2.2), (35, 21.6, 1.1), (38, 20.4, 1.1), (41, 21.6, 1.1)): e.wash(e.ell(x, y, r, r * .86), '#f0dcae', 0.95, 0.1)
    return e


def rom():
    """Straw trodden flat, somebody has slept in it."""
    e = Q(86, 32, 5, 4, 7, 5); X, Y = e.X, e.Y; e.lies([(4, 24), (40, 20), (82, 22), (88, 27), (50, 33), (8, 31)])
    m = e.poly([(1, 21), (10, 12), (18, 4), (34, 0), (50, 3), (62, 9), (76, 14), (85, 22), (76, 28), (50, 31), (20, 30), (6, 27)]); e.put(m, STRW, 0.46, soft=5, form=0.36, tex=(0.16 * e.at(FINE, X * 0.5, Y * 2, 5)).astype(np.float32), edge=0.9, cast=0.2); e.wash(e.ell(44, 15, 20, 7), '#7a5228', 0.45, 4, m)
    for k in range(190):
        a, d = rnd(k, 1, 4) * 2 * pi, rnd(k, 2, 4) ** 0.55; x, y = 43 + cos(a) * d * 44, 17 + sin(a) * d * 14; r = rnd(k, 3, 4) * pi; L = 4 + 6 * rnd(k, 4, 4); lit = 0.6 - sin(a) * 0.3 - cos(a) * 0.15
        e.line([(x - cos(r) * L / 2, y - sin(r) * L / 4), (x + cos(r) * L / 2, y + sin(r) * L / 4)], 1, ('#f6e2a4', '#e2c278', '#c49a54')[k % 3] if lit > 0.5 else ('#a87c40', '#7a5228', '#c49a54')[k % 3])
    return e


def hoa():
    """Bougainvillea in a cracked pot: paper flowers in heaps, green between."""
    e = Q(43, 59); X, Y = e.X, e.Y; on_floor(e, 9, 34, 56, 4)
    for x1, y1 in ((10, 20), (33, 18), (21, 8)): e.put(e.limb([(21, 40, 1.6), ((21 + x1) / 2 + 1, (40 + y1) / 2, 1.3), (x1, y1, 1)]), BARKR, 0.5, soft=0.6, form=0.4, edge=0.95, cast=0.2)
    FL = Ramp('3a1030 6e1e4c a83a68 d0607e ea94a0 f8c8c4'); e.crown([(12, 22, 11, 9), (31, 20, 11, 10), (21, 28, 12, 7)], LEAFR, 2.8, 8, 3, 0.48); e.crown([(13, 15, 9, 8), (28, 10, 10, 9), (20, 22, 9, 6), (36, 23, 6, 6), (7, 25, 5.5, 5)], FL, 2.6, 7, 5, 0.52, vary=0.15)
    for x, y in ((6, 31), (36, 31), (21, 3), (24, 30)): e.put(e.ell(x, y, 2.4, 1.6, 30), LEAFR, 0.58, soft=0.6, form=0.4, edge=0.9, cast=0.2)
    u = np.clip((X - 21) / 13, -1, 1); p = e.poly([(9, 40), (33, 40), (30.6, 57), (11.4, 57)], False); e.put(p, CLAYR, 0.52, soft=1.4, form=0.08, tex=(e.round_(u, 0.4) + 0.08 * e.at(SOFT, X, Y, 6)).astype(np.float32), edge=1, cast=0.5); e.put(e.rect(6.6, 36, 29, 6), CLAYR, 0.62, soft=1, form=0.3, tex=e.round_(u, 0.34), edge=1, cast=0.5); e.crack([(26, 42), (25, 47), (27, 51)], p, 0.9); e.wash(e.blot(p, 0.2, 6, 4), '#e8dcc8', 0.35, 0.6, p); e.moss(e.rect(10, 52, 22, 5), 0.2, 3, 5)
    return e


def trong():
    """A rice drum on its stand: skin gone yellow in the middle, pegs, red lacquer worn through at the rim."""
    e = Q(54, 53); X, Y = e.X, e.Y; on_floor(e, 5, 50, 50, 3)
    for x0, x1 in ((12, 3), (42, 51)): e.put(e.limb([(x0, 34, 2.4), (x1, 51, 2)]), INN, 0.46, soft=0.9, form=0.5, tex='up', grain=0.12, edge=1, cast=0.3)
    b = e.ell(27, 21, 26, 20.4); e.put(b, LACQ, 0.46, soft=4, form=0.44, tex=(0.05 * np.sin(np.arctan2(Y - 21, X - 27) * 26) + 0.07 * e.at(SOFT, X, Y, 6)).astype(np.float32), edge=1, cast=0.5)
    for a in range(18): q = a / 18 * 2 * pi; e.put(e.ell(27 + 22.4 * cos(q), 21 + 17.6 * sin(q), 1.25, 1.2), OLDB, 0.62, soft=0.4, form=0.4, edge=0.9, cast=0.2)
    s = e.ell(27, 21, 19, 15.2); e.put(s, PAPER, 0.76, soft=3, form=0.16, tex=(0.06 * e.at(SOFT, X, Y, 10) + 0.04 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0); e.wash(e.ell(27, 21.6, 8, 6.2), '#b08a50', 0.5, 2.4, s)
    for r in (10.5, 5.4):
        for a in range(40): q = a / 40 * 2 * pi; e.wash(e.ell(27 + r * cos(q), 21 + r * 0.8 * sin(q), 0.7, 0.6), '#8a2f2a', 0.7, 0.1, s)
    worn(e, e.cut(b, s), 0.12, 3, '#e6b080', 0.6, 4); e.put(e.limb([(38, 40, 1.5), (52, 31, 1.3)]), INN, 0.64, soft=0.6, form=0.5, edge=1, cast=0.4); e.put(e.ell(38, 40, 2.4, 2.1), LINEN, 0.7, soft=0.7, form=0.4, edge=1, cast=0.3)
    return e


def ca():
    """A tank of gold fish on a cabinet. Bubbles rise between x 13 and 58, y 9 to 39."""
    e = Q(74, 66); X, Y = e.X, e.Y; on_floor(e, 3, 72, 63, 4); wood(e, e.rect(4, 48, 66, 17), 0.42, INN, False, 9, 3)
    for x in (22, 48): e.put(e.rect(x - 9, 53, 20, 9), INN, 0.50, soft=1, form=0.24, tex=e.boards(Y - 50, X, 30, x, grain=0.16), edge=0.95, cast=0.2); nail(e, x + 1, 57)
    w = e.rect(3, 3, 68, 43); WAT = Ramp('0e2c48 164870 1f6a94 3690b0 66b6c6 b4e0de'); ray = 0.07 * np.sin((X + Y * 0.5) * 0.28) * step(40, 6, Y); e.put(w, WAT, 0.46, soft=1, form=0, fall=0.34, tex=(ray + 0.03 * e.at(SOFT, X, Y * 2, 9)).astype(np.float32), edge=1, cast=0)
    e.put(e.poly([(3, 46, 1), (3, 39), (16, 36), (30, 39), (46, 35), (60, 39), (71, 37), (71, 46, 1)]), STRW, 0.50, soft=1.6, form=0.3, tex=0.18 * e.at(FINE, X, Y, 3), edge=0.7, cast=0.2, clip=w); e.put(e.poly([(40, 38), (44, 31), (52, 29), (58, 33), (60, 40), (40, 40)]), ROCK, 0.46, soft=2, form=0.45, tex=0.08 * e.at(FINE, X, Y, 4), edge=0.9, cast=0.2, clip=w)
    for x, h, s in ((9, 20, 1), (13, 15, -1), (17, 11, 1), (62, 24, -1), (66, 17, 1)): e.put(e.limb([(x, 41, 1.4), (x + s * 2.4, 41 - h * .4, 1.5), (x - s * 1.6, 41 - h * .75, 1.2), (x + s, 41 - h, 0.5)]), LEAFR, 0.60, soft=0.6, form=0.4, edge=0.8, cast=0.1, clip=w)
    FI = Ramp('5a1c1a 9a3a1e d86a26 f2943a fbbf64 ffe6ae')
    for x, y, s, k in ((27, 15, 1, 1), (42, 25, -1, 1.1), (32, 29, -1, 0.9)):
        g = lambda a, b: (x + a * s * k, y + b * k); e.put(e.poly([g(-5, 0), g(-11, -5), g(-9.4, 0), g(-11, 5)]), FI, 0.58, soft=0.7, form=0.3, edge=0.8, cast=0.1); m = e.poly([g(-6, 0), g(-2, -4), g(4, -4), g(8, 0), g(4, 4), g(-2, 4)]); e.put(m, FI, 0.56, soft=1.6, form=0.46, tex=(0.12 * np.sin(X * 2.2) * np.sin(Y * 2.2)).astype(np.float32), edge=0.95, cast=0.1); e.put(e.poly([g(-1, -3.4), g(2, -7), g(4, -3.6)]), FI, 0.50, soft=0.6, edge=0.7, cast=0); q = g(5.4, -1); e.px(q[0], q[1], '#1a0e16')
    e.line([(7, 9), (7, 30)], 1.5, '#e4f6f4', 0.45, w); e.line([(10, 8), (10, 18)], 0.9, '#e4f6f4', 0.4, w); e.line([(3, 7), (71, 7)], 1, '#dff4f0', 0.75, w)
    for x in (0, 70): e.put(e.rect(x, 1, 4, 47), IRON, 0.52, soft=0.8, form=0.4, edge=1, cast=0.2)
    e.put(e.rect(0, 0, 74, 4), IRON, 0.58, soft=0.8, form=0.4, edge=1, cast=0.4); beam(e, 0, 45, 74, 5, 0.58, seed=3)
    return e


def straw_man(hit):
    """A straw man under a cone hat: bundles tied with cord, a target of painted cloth."""
    e = Q(60, 74); X, Y = e.X, e.Y; cx = 29 if not hit else 28; on_floor(e, 16, 42, 70, 4)
    e.put(e.poly([(16, 70), (22, 65), (36, 65), (43, 70), (37, 73), (21, 73)]), INN, 0.44, soft=1.6, form=0.4, tex='lie', grain=0.12, edge=1, cast=0.3); e.put(e.limb([(cx, 56, 2.1), (29, 69, 2.3)]), INN, 0.5, soft=0.8, form=0.5, edge=1, cast=0.3)
    e.put(e.limb([(2, 33, 1.5), (58, 33, 1.5)]), INN, 0.50, soft=0.7, form=0.5, edge=1, cast=0.3)
    st = e.thatch(Y, X, 40, 3, strand=1.3, rag=6, vary=0.22, deep=0.2); st2 = e.thatch(X, Y, 40, 5, strand=1.3, rag=6, vary=0.22, deep=0.2)
    for s in (-1, 1):
        x = lambda a: cx + s * a; e.put(e.poly([(x(10), 29), (x(21), 30), (x(27), 29), (x(29), 33), (x(27), 37), (x(20), 36), (x(10), 38)]), STRW, 0.54 - 0.05 * s, soft=1.6, form=0.34, tex=st, edge=1, cast=0.35)
        for k in range(5): e.line([(x(26), 31 + k * 1.2), (x(30.4), 29 + k * 2)], 1, '#e6c87e' if k % 2 else '#b98d48')
        e.put(e.limb([(x(20), 29.4, 1), (x(20), 36.4, 1)]), LACQ, 0.5, soft=0.5, form=0.4, edge=0.9, cast=0.2)
    b = e.poly([(cx - 11, 29), (cx + 11, 29), (cx + 13, 42), (cx + 10, 56), (cx - 10, 56), (cx - 13, 42)]); e.put(b, STRW, 0.50, soft=3, form=0.36, tex=st2, edge=1, cast=0.45)
    for y in (30, 56): e.put(e.limb([(cx - 11, y - 0.8, 1.6), (cx, y + 0.8, 1.7), (cx + 11, y - 0.8, 1.6)]), LACQ, 0.52, soft=0.7, form=0.4, tex=(0.18 * np.sin((X + Y) * 2)).astype(np.float32), edge=0.95, cast=0.3)
    for k in range(9): e.line([(cx - 9 + k * 2.2, 57), (cx - 10 + k * 2.5, 62 - (k % 3))], 1, ('#e6c87e', '#b98d48', '#8a6030')[k % 3])
    for r, R, l in ((8.6, LINEN, 0.74), (6, LACQ, 0.52), (3.4, LINEN, 0.76), (1.5, LACQ, 0.5)): e.put(e.ell(cx, 43, r, r), R, l, soft=1, form=0.14, tex=(0.05 * np.sin(X * 2.4) + 0.05 * np.sin(Y * 2.4)).astype(np.float32), edge=0.5 if r < 8 else 0.9, cast=0.35 if r > 8 else 0)
    h = e.poly([(cx - 9, 14), (cx + 9, 14), (cx + 11, 21), (cx + 8, 28), (cx - 8, 28), (cx - 11, 21)]); e.put(h, LINEN, 0.66, soft=2.6, form=0.4, tex=(0.04 * np.sin(X * 2.2) + 0.04 * np.sin(Y * 2.2) + 0.06 * e.at(SOFT, X, Y, 6)).astype(np.float32), edge=1, cast=0.45)
    for s in (-1, 1):
        if hit: e.line([(cx + s * 4 - 1.7, 18.4), (cx + s * 4 + 1.7, 21.8)], 1.1, '#3a2420'); e.line([(cx + s * 4 + 1.7, 18.4), (cx + s * 4 - 1.7, 21.8)], 1.1, '#3a2420')
        else: e.px(cx + s * 4 - 1, 18, '#3a2420', 2, 4)
    e.line([(cx - 4, 25), (cx + 4, 25)], 0.9, '#3a2420')
    for k in range(4): e.line([(cx - 3 + k * 2, 24), (cx - 3 + k * 2, 26.2)], 0.8, '#3a2420')
    hat = e.poly([(cx, 0), (cx + 15, 14), (cx + 7, 17), (cx - 7, 17), (cx - 15, 14)]); a = np.arctan2(X - cx, Y + 3); e.put(hat, STRW, 0.60, soft=2, form=0.16, tex=(0.14 * np.sin(a * 26) - 0.34 * np.clip(a, -0.9, 0.9) * 0.6 - 0.12 * (np.abs((Y % 4.2) - 2) < 0.4)).astype(np.float32), edge=1, cast=0.55)
    return e


def lan():
    """The head of the lion dance: papier-mâché painted by hand, fur along the brows and the beard, mirrors, a horn, a cloth ear."""
    e = Q(86, 71, 5, 4, 7, 5); X, Y = e.X, e.Y; FUR = Ramp('6a5a6c 988a94 c0b4b0 ddd4c6 f0eadc fffaee'); hair = e.fur(X + Y * 0.3, Y, 1.5, 7, 4, 0.16)
    for s in (-1, 1):                                        # ears
        f = lambda a: 43 + s * a; e.put(e.poly([(f(31), 24), (f(36), 17), (f(42), 20), (f(42), 32), (f(36), 37), (f(31), 34)]), OLDB, 0.56, soft=2, form=0.4, tex=0.08 * e.at(SOFT, X, Y, 5), edge=1, cast=0.4); e.put(e.poly([(f(34), 25), (f(37), 21), (f(39.6), 24), (f(39), 31), (f(35), 33)]), LACQ, 0.5, soft=1, form=0.2, edge=0.8, cast=0); e.put(e.ell(f(37), 40, 3.6, 3.4), JADE, 0.56, soft=1.2, form=0.3, tex=hair, edge=0.95, cast=0.3)
    m = e.poly([(14, 24), (22, 12), (34, 6), (43, 5), (52, 6), (64, 12), (72, 24), (74, 38), (70, 52), (60, 60), (43, 63), (26, 60), (16, 52), (12, 38)]); e.put(m, LACQ, 0.50, soft=7, form=0.42, tex=0.07 * e.at(SOFT, X, Y, 9), edge=1, cast=0.4)
    for s in (-1, 1):
        f = lambda a: 43 + s * a
        e.put(e.poly([(f(8), 41), (f(18), 38), (f(28), 41), (f(30), 49), (f(24), 55), (f(12), 53)]), OLDB, 0.60, soft=3, form=0.4, tex=0.06 * e.at(SOFT, X, Y, 6), edge=0.95, cast=0.35)            # cheeks
        for k in range(3): e.line([(f(14 + k * 4), 42 + k * 1.2), (f(17 + k * 4), 46 + k)], 1.1, '#8a2428', 0.8)
        e.put(e.ell(f(17), 28, 11.6, 11), LINEN, 0.82, soft=3, form=0.36, tex=0.04 * e.at(SOFT, X, Y, 6), edge=1, cast=0.45); e.put(e.ell(f(15.6), 29, 6.8, 6.8), SOOT, 0.24, soft=2, form=0.4, edge=0.9, cast=0); e.wash(e.ell(f(15.6), 29, 5.4, 5.4), '#6a3a1e', 0.5, 0.8); e.wash(e.ell(f(15.6) + 0.4, 29.4, 2.8, 2.8), '#0c080e', 0.95, 0.2); e.px(f(15.6) - 3, 25, '#fffaf0', 2, 2); e.line([(f(7), 33), (f(13), 39), (f(21), 39), (f(28), 33)], 1.3, '#d8a648', 0.9)
        for k in range(9):                                    # brows of fur
            a = k / 8; x, y = f(4 + 26 * a), 18 - 8 * sin(a * pi * 0.86) + 3 * a; e.put(e.poly([(x - 3.6, y + 2), (x - 1, y - 4.4), (x + 2.6, y - 3), (x + 3.4, y + 3), (x, y + 4.4)]), FUR, 0.62 + 0.10 * rnd(k, 1, s + 3), soft=1, form=0.34, tex=hair, edge=0.8, cast=0.25)
    e.put(e.poly([(36, 42), (37, 35), (43, 33), (49, 35), (50, 42), (43, 45)]), OLDB, 0.62, soft=2.4, form=0.45, edge=1, cast=0.45)                                                              # nose
    for s in (-1, 1): e.wash(e.ell(43 + s * 3.2, 41, 1.5, 1.2), '#4a1a1c', 0.95, 0.2)
    mo = e.poly([(20, 46), (43, 49), (66, 46), (64, 55), (56, 60), (43, 61), (30, 60), (22, 55)]); e.put(mo, SOOT, 0.14, soft=2, form=-0.2, edge=1, cast=0); e.put(e.poly([(32, 57), (43, 54), (54, 57), (50, 61), (36, 61)]), LACQ, 0.56, soft=1.4, form=0.3, edge=0.6, cast=0, clip=mo)
    for k in range(8): x = 24.6 + k * 4.9; e.put(e.poly([(x, 46.4 + 1.6 * sin(k / 7 * pi)), (x + 4, 46.4 + 1.6 * sin(k / 7 * pi)), (x + 3.5, 51.4 + sin(k / 7 * pi)), (x + 0.5, 51.4 + sin(k / 7 * pi))], False), LINEN, 0.80, soft=0.8, form=0.34, edge=0.9, cast=0.1)
    for k in range(15):                                      # the beard
        a = k / 14; x = 19 + 48 * a; y = 58 + 5 * sin(a * pi); e.put(e.poly([(x - 2.8, y - 2), (x + 2.8, y - 2), (x + 2, y + 5), (x, y + 8.4), (x - 1.6, y + 5)]), FUR, 0.60 + 0.12 * (rnd(k, 2, 7) - 0.3), soft=0.9, form=0.3, tex=hair, edge=0.8, cast=0.2)
    e.put(e.poly([(40, 9), (43, -3), (46, 9), (43, 11)], False), OLDB, 0.58, soft=1, form=0.45, tex=(0.18 * np.sin(Y * 2 + X * 0.4)).astype(np.float32), edge=1, cast=0.3); e.put(e.ell(43, 15, 5.6, 5.4), JADE, 0.50, soft=2, form=0.45, edge=1, cast=0.4); e.put(e.ell(43, 15, 3, 2.9), STEEL, 0.72, soft=0.8, form=0.3, edge=0.9, cast=0)
    for x, y in ((30, 9), (56, 9), (24, 15), (62, 15)): e.put(e.ell(x, y, 2, 1.9), STEEL, 0.70, soft=0.6, form=0.35, edge=0.9, cast=0.25)
    return e


def be():
    """The pillar a statue stands on; four stars are lit on its plate (20..42, 23), the statue's foot is at y 3."""
    e = Q(62, 44); X, Y = e.X, e.Y; on_floor(e, 2, 60, 41, 4); b = e.rect(6, 12, 50, 24); e.put(b, STONEG, 0.46, soft=1.6, form=0.2, tex=(0.10 * e.at(SOFT, X, Y, 10) + 0.08 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=1, cast=0.3); e.crack([(50, 14), (48, 20), (51, 26), (49, 34)], b, 0.9)
    t = e.poly([(7, 0), (55, 0), (62, 8), (0, 8)], False); e.put(t, STONEG, 0.72, soft=1.6, form=0.16, tex=(0.10 * e.at(FINE, X, Y, 5) + 0.07 * e.at(SOFT, X, Y, 9)).astype(np.float32), edge=1, cast=0); block(e, 0, 8, 62, 7, 0.60, seed=12, chips=4); f = block(e, 0, 33, 62, 10, 0.60, seed=13, chips=5); e.moss(f, 0.12, 4, 6)
    p = e.put(e.rect(17, 18, 28, 12), OLDB, 0.50, soft=1.2, form=0.36, tex=0.13 * e.at(SOFT, X, Y, 6), edge=1, cast=0.4); e.wash(e.rect(19, 20, 24, 8), '#3a2818', 0.45, 0.4, p)
    for x, y in ((18, 19), (43, 19), (18, 28), (43, 28)): e.px(x, y, '#e6d09a')
    return e


def thung():
    """Two casks and a case."""
    e = Q(92, 46); X, Y = e.X, e.Y; on_floor(e, 3, 88, 43, 4); cask(e, 15, 40, 28, 38, 1); cask(e, 43, 43, 28, 38, 2); case(e, 59, 14, 32, 30, 3)
    return e


def cask(e, x, y, w, h, seed=0, R=INN, l=0.50, lid=True):
    """A cask, its foot at (x, y): staves, hoops that have bled rust, a lid with its bung."""
    X, Y = e.X, e.Y; u = np.clip((X - x) / (w / 2), -1, 1); A = np.arcsin(u) * w / 2
    m = e.poly([(x - w * .40, y - h * .92), (x + w * .40, y - h * .92), (x + w * .5, y - h * .5), (x + w * .40, y - 1), (x + w * .2, y + 1.4), (x - w * .2, y + 1.4), (x - w * .40, y - 1), (x - w * .5, y - h * .5)])
    e.put(m, R, l, soft=1.4, form=0.06, fall=0.08, tex=(e.boards(A + 40 + seed * 7, Y, w * 0.17, seed, vary=0.12, grain=0.16, bevel=0.10) + e.round_(u, 0.36)).astype(np.float32), edge=1, cast=0.5)
    for q in (0.24, 0.70): b = e.put(e.limb([(x - w * .47, y - h * q - 0.6, h * .038), (x, y - h * q + w * .07, h * .042), (x + w * .47, y - h * q - 0.6, h * .038)]), IRON, 0.50, soft=0.8, form=0.40, tex=(0.10 * e.at(FINE, X, Y, 4) + e.round_(u, 0.26)).astype(np.float32), edge=0.95, cast=0.4); e.wash(e.blot(b, 0.3, 4, seed + 2), RUST, 0.55, 0.4, b); e.streak(x + w * (rnd(seed, int(q * 9)) - 0.5) * .5, y - h * q + 3, h * .16, 2.2, RUST, 0.5, m, seed)
    if lid:
        t = e.ell(x, y - h * .92, w * .40, w * .13); e.put(t, R, l + 0.16, soft=0.9, form=0.16, tex=e.boards(X + seed * 3, Y, w * .2, seed + 3, vary=0.10, grain=0.14), edge=1, cast=0); e.put(e.ell(x + w * .1, y - h * .93, 1.7, 1.1), SOOT, 0.3, soft=0.4, edge=0.8, cast=0)
    return m


def case(e, x, y, w, h, seed=0, R=INN, l=0.50, deep=0.34, mark=None):
    """A packing case: its lid seen from above, the front with a frame and one brace; corners bound or split."""
    X, Y = e.X, e.Y; d = h * deep; n = 4 if w > 36 else 3
    t = e.put(e.poly([(x + 1.4, y), (x + w - 1.4, y), (x + w, y + d), (x, y + d)], False), R, l + 0.16, soft=1, form=0.14, tex=e.boards(X - x + .2, Y, w / n, seed + 5, vary=0.12, grain=0.18, bevel=0.16), edge=1, cast=0.2)
    b = e.put(e.rect(x, y + d, w, h - d), R, l - 0.12, soft=1, form=0.06, fall=0.12, tex=e.boards(Y - y - d, X, (h - d) / 4, seed + 8, vary=0.12, grain=0.18, bevel=0.14), edge=1, cast=0); f = h * 0.10
    br = e.put(e.poly([(x + f, y + d + f), (x + f * 2.4, y + d + f), (x + w - f, y + h - f * 1.9), (x + w - f, y + h - f), (x + w - f * 2.4, y + h - f), (x + f, y + d + f * 1.9)], False), R, l + 0.02, soft=0.9, form=0.24, tex='lie', grain=0.13, edge=0.95, cast=0.5)
    for yy in (y + d, y + h - f * 1.25): e.put(e.rect(x, yy, w, f * 1.25), R, l + 0.10, soft=0.9, form=0.28, tex=e.boards(e.Y - yy + 2, X, 30, seed + int(yy), grain=0.2, bevel=0), edge=0.95, cast=0.5)
    for xx in (x, x + w - f * 1.3): e.put(e.rect(xx, y + d, f * 1.3, h - d), R, l + 0.05, soft=0.9, form=0.28, tex=e.boards(X - xx + 2, Y, 30, seed + int(xx), grain=0.2, bevel=0), edge=0.95, cast=0.4)
    for xx in (x + f * .5, x + w - f * .8):
        for yy in (y + d + f * .5, y + h - f * .8): nail(e, xx, yy)
    worn(e, t, 0.14, seed + 2, a=0.5, size=5); e.wash(e.rect(x, y + h - 5, w, 5), '#21140f', 0.35, 2, b)
    k = seed % 3
    if k == 0: e.crack([(x + w * .58, y + d * .2), (x + w * .6, y + d * .6), (x + w * .57, y + d)], t, 0.9)
    if k == 1: e.put(e.poly([(x + w - 5, y + d), (x + w, y + d), (x + w, y + d + 6)], False), SOOT, 0.24, soft=0.5, edge=0.6, cast=0)
    if mark: write(e, x + w * .5, y + d * .54, mark, w * .2, '#4a2a1c', 0.75)
    return b


def banle():
    """Cô Mận's desk: carved front, a name board, a green cloth that ink has dropped on. What lies on it is drawn by the game."""
    e = Q(128, 52); X, Y = e.X, e.Y; on_floor(e, 2, 126, 49, 5); m = wood(e, e.rect(2, 19, 124, 32), 0.36, DARKW, True, 11, 6)
    for k in range(4): x = 7 + k * 29.4; p = e.put(e.rect(x, 24, 26, 22), INN, 0.46, soft=1.5, form=-0.26, tex=e.boards(X + k * 5, Y, 13, k + 3, grain=0.18), edge=0.95, cast=0); e.line([(x + 3, 27), (x + 23, 27), (x + 23, 43), (x + 3, 43), (x + 3, 27)], 1, '#d8a870', 0.35, p)
    for x in (1, 120): post(e, x, 18, 52, 7, 0.48, seed=x)
    e.put(e.rect(0, 47, 128, 5), INN, 0.40, soft=0.9, form=0.3, tex='lie', grain=0.13, edge=1, cast=0.4)
    t = wood(e, e.poly([(3, 2), (125, 2), (128, 16), (128, 20), (0, 20), (0, 16)], False), 0.62, w=6.6, seed=4); e.wash(e.rect(0, 16.6, 128, 5), '#3a1f18', 0.5, 0.3, t); e.line([(0, 16), (128, 16)], 1, '#f0cf98', 0.55, t); worn(e, t, 0.16, 5)
    c = e.put(e.poly([(24, 3.4), (88, 3.4), (91, 14.6), (21, 14.6)], False), TEAL, 0.48, soft=0.8, form=0.12, tex=(0.05 * e.at(FINE, X, Y, 4)).astype(np.float32), edge=0.7, cast=0.25); e.wash(e.ell(82, 8, 2.4, 1.4), '#101426', 0.8, 0.2, c); e.wash(e.ell(86, 11, 1.2, 0.8), '#101426', 0.8, 0.2, c)
    s = e.put(e.poly([(28, 25), (100, 25), (102, 33), (100, 41), (28, 41), (26, 33)], False), PAPER, 0.66, soft=1.4, form=0.22, tex=(e.boards(Y - 22, X, 30, 3, grain=0.14, bevel=0)).astype(np.float32), edge=1, cast=0.5); write(e, 64, 33, 'TIẾP TÂN', 11, '#7c2038'); nail(e, 30, 33); nail(e, 98, 33)
    return e


def keo():
    """A board on brackets for what people bring back: 202 wide, things stand on its top edge (y 1)."""
    e = Q(202, 18, 4, 2, 6, 5); on = e.rect(0, 1, 202, 7)
    for x in (16, 176): e.put(e.poly([(x, 7), (x + 8, 7), (x + 6.6, 12), (x + 2, 17), (x, 17)]), INN, 0.44, soft=1, form=0.4, tex='up', grain=0.12, edge=1, cast=0.5)
    beam(e, 0, 0, 202, 8, 0.60, seed=9); worn(e, on, 0.14, 3)
    return e


F = lambda f, *a: (lambda: f(*a))
# name: (painter, the point that stands on the floor, or hangs on the wall, in the thing's own coordinates)
THINGS = {
    'cua': (cua, (117, 181)), 'cot': (cot, (21, 153)), 'dautruong': (dautruong, (76, 120)), 'cumrua': (cumrua, (80, 111)), 'loren': (loren, (61, 103)), 'bepnau': (bepnau, (70, 99)), 'sach': (sach, (44, 97)),
    'sankhau': (sankhau, (55, 94)), 'bang': (bang, (56, 93)), 'cocgo': (cocgo, (30, 86)), 'cau': (F(couplet, ('ĐI', 'ĐẾN', 'NƠI'), 1), (13, 89)), 'cauphai': (F(couplet, ('VỀ', 'ĐẾN', 'CHỐN'), 2), (13, 89)), 'viec': (viec, (42, 83)),
    'giavk': (giavk, (47, 81)), 'golao': (golao, (33, 73)), 'banmay': (banmay, (61, 68)), 'cuaso': (cuaso, (42, 71)), 'bunhin': (F(straw_man, False), (29, 70)), 'bunhindau': (F(straw_man, True), (24, 70)), 'lan': (lan, (43, 69)),
    'ca': (ca, (37, 65)), 'chuong': (chuong, (38, 63)), 'hoa': (hoa, (21, 58)), 'ban': (ban, (59, 55)), 'tranh': (tranh, (32, 53)), 'de': (de, (28, 48)), 'trong': (trong, (27, 50)), 'quay': (quay, (111, 51)), 'duoc': (duoc, (17, 49)),
    'thung': (thung, (45, 45)), 'lua': (lua, (45, 27)), 'be': (be, (31, 41)), 'ghedai': (ghedai, (68, 41)), 'den': (den, (10, 1)), 'rao': (rao, (33, 36)), 'rom': (rom, (43, 25)), 'ghe': (ghe, (15, 20)), 'banle': (banle, (64, 50)), 'keo': (keo, (101, 1)),
}
BIG = ('cua', 'dautruong', 'cumrua', 'loren', 'bepnau', 'quay')


def picture(name):
    """(the picture, the x and y in it of the point that stands)"""
    from brush import limit
    brush.S = 4 if name in BIG else 8
    f, (x, y) = THINGS[name]
    e = f(); im = e.finish()
    return limit(im, 64 if im.width * im.height > 12000 else 48), x + e.ax, y + e.ay
