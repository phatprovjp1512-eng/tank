"""Surfaces: what one material does that another does not. Used by ks.py, dao.py, bay.py and small.py on top of stuff.Easel.

A thing looks like plastic when it is a soft even ball of one colour. Here every surface gets three things instead:
light that follows its real shape (a drum is a cylinder, a door is flat), a grain of its own, and the marks of its use, placed where use puts them:
paint goes at the edges first, rust runs down from where the paint went, leather pales on the arms, stone is damp at the foot."""
from math import cos, pi, sin

import numpy as np
from PIL import ImageFilter

import brush
from brush import Ramp
from rig import *  # noqa: F401,F403
from rig import GOLD, IRON, LEATH, LINEN, STEEL, STONEG, WOOD
from stuff import *  # noqa: F401,F403
from stuff import BARKR, FINE, ROCK, SOFT, rnd, step

RUSTY = Ramp('26120f 4a2216 77391f a35a2c c98345 e6b070')
PETAL = Ramp('7a6a86 a794ac d2c0cc ece0e0 fbf6ee ffffff')
HULL = Ramp('2a3044 4c5a72 7c8ea2 aebfc8 d8e4e4 f6faf4')           # aluminium that has been painted (bay.py has the same)
COIN = Ramp('4a2a12 86551c c08a26 e6b83e f8de74 fff6c0')


def rim(e, m, w=2.4):
    """The outermost `w` pixels of a part: where paint and edges go first."""
    a = np.asarray(m, np.float32) / 255
    b = np.asarray(m.filter(ImageFilter.GaussianBlur(w * brush.S * 0.8)), np.float32) / 255
    return e.mask((a > 0.5) & (b < 0.80))


def across(e, x0, x1):
    """-1 at the left side of an upright cylinder, 1 at the right."""
    return np.clip((e.X - (x0 + x1) / 2) / ((x1 - x0) / 2), -1, 1)


def band(u, at, w):
    return np.exp(-((u - at) / w) ** 2).astype(np.float32)


def enamel(e, m, R, l=0.5, u=None, amp=0.32, chips=0.16, rust=0.5, seed=0, gloss=0.16, dust=0.05, foot=0.0, **o):
    """Painted sheet metal: flat light (or round across u) with one narrow hard sheen; chipped rim, rust under the chips and below them."""
    X, Y = e.X, e.Y
    t = dust * e.at(SOFT, X * 1.2 + seed * 7, Y, 12) + 0.03 * e.at(FINE, X + seed * 5, Y * 0.4, 3)
    if u is not None:
        t = t + e.round_(u, amp) + gloss * band(u, -0.50, 0.07) + gloss * 0.5 * band(u, -0.34, 0.03)
    e.put(m, R, l, **{**dict(soft=1.0, form=0.15, fall=0.10, tex=t.astype(np.float32), edge=1, cast=0.45), **o})
    if chips:
        c = e.blot(rim(e, m), min(0.9, chips), 3.2, seed + 1)
        e.put(c, RUSTY, 0.36, soft=0.5, form=0.1, fall=0, tex=(0.16 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0, cast=0)
        e.wash(c, '#f4e2c4', 0.0, 0.1)
        if rust:
            a = np.asarray(c, np.float32) / 255; n = brush.S; down = a.copy()
            for k in range(1, 7):
                down = np.maximum(down, np.roll(a, k * n, 0) * (1 - k / 7.0) * (rnd(np.floor(X / 1.4), 3, seed) > 0.45))
            e.wash(e.mask(down * rnd(np.floor(X / 1.1), 7, seed) > 0.22), '#7a3c22', 0.34 * rust, 0.5, m)
    if foot:
        b = m.getbbox(); y1 = b[3] / brush.S
        e.wash(e.cut(e.blot(m, 0.5, 5, seed + 3), e.mask(Y > y1 - foot), True), '#6a341e', 0.5, 0.9, m)
    return m


def rivet(e, x, y, R=STEEL, l=0.62, r=1.5):
    e.put(e.ell(x, y, r, r), R, l, soft=0.5, form=0.5, edge=0.95, cast=0.35)


def scratch(e, clip, n, seed=0, colour='#ffffff', a=0.3):
    """Thin straight scratches; two in three are short."""
    x0, y0, x1, y1 = [q / brush.S for q in clip.getbbox()]
    for i in range(n):
        x, y = x0 + (x1 - x0) * rnd(i, 1, seed), y0 + (y1 - y0) * rnd(i, 2, seed); d = (rnd(i, 3, seed) - 0.5) * 2; h = 3 + 7 * rnd(i, 4, seed) ** 2
        e.line([(x, y, 1), (x + h * (0.5 + 0.5 * d), y + h * d * 0.7, 0.4)], 0.7, colour, a, clip)


def casting(e, m, l=0.42, R=IRON, seed=0, worn=0.12, **o):
    """Cast iron: pocked, no shine but for the edges that hands and work have rubbed bright."""
    X, Y = e.X, e.Y
    e.put(m, R, l, **{**dict(soft=1.1, form=0.22, fall=0.08, tex=(0.07 * e.at(FINE, X + seed, Y, 2.6) + 0.05 * e.at(SOFT, X, Y + seed, 9)).astype(np.float32), edge=1, cast=0.45), **o})
    if worn:
        e.wash(e.blot(rim(e, m, 1.3), worn, 4, seed + 2), '#b8c4cc', 0.5, 0.25, m)
    return m


def cloth(e, m, R, l=0.6, seed=0, weave=0.06, folds=(), **o):
    """Woven stuff: threads both ways, folds that hang from where it is held."""
    X, Y = e.X, e.Y
    t = weave * (np.sin(X * 2.9) * np.sin(Y * 2.9)) + 0.05 * e.at(SOFT, X * 1.6 + seed * 9, Y * 0.6, 8)
    for x0, y0, x1, y1, w, s in folds:                                        # a hanging fold: dark side, lit side
        q = np.clip((Y - y0) / max(1, y1 - y0), 0, 1); c = x0 + (x1 - x0) * q; d = (X - c) / (w * (0.45 + 0.75 * q)); on = (Y > y0 - 1) & (Y < y1 + 1)
        t = t + on * s * (np.exp(-(d + 0.55) ** 2 * 3) - 1.15 * np.exp(-(d - 0.45) ** 2 * 4)) * np.maximum(0, np.sin(np.clip(q * 0.84 + 0.12, 0, 1) * pi)) ** 0.3
    return e.put(m, R, l, **{**dict(soft=1.0, form=0.16, fall=0.08, tex=t.astype(np.float32), edge=1, cast=0.42), **o})


def hide(e, m, R, l=0.5, seed=0, worn=0.12, pale='#e8b48c', **o):
    """Leather and old velvet: cells of fine creases, paler where it is rubbed."""
    X, Y = e.X, e.Y; d1, d2, cid, dx, dy = e.cells(X + seed * 3, Y, 3.4, seed)
    t = (rnd(cid, 2, seed) - 0.5) * 0.09 - 0.11 * step(0.8, 0.1, d2 - d1) + 0.05 * e.at(SOFT, X, Y + seed, 10)
    e.put(m, R, l, **{**dict(soft=1.6, form=0.22, fall=0.10, tex=t.astype(np.float32), edge=1, cast=0.45), **o})
    if worn:
        e.wash(e.blot(rim(e, m, 2.6), worn, 5, seed + 4), pale, 0.34, 0.6, m)
    return m


def granite(e, m, l=0.55, R=STONEG, seed=0, damp=5, moss=0.1, **o):
    """Cut stone: grains, a chipped edge, damp and moss at the foot."""
    X, Y = e.X, e.Y; n = 1.35; g = rnd(np.floor(X / n), np.floor(Y / n), seed)
    t = 0.10 * (g > 0.84) - 0.12 * (g < 0.14) + 0.06 * e.at(SOFT, X, Y + seed, 9) + 0.05 * e.at(FINE, X, Y, 3)
    e.put(m, R, l, **{**dict(soft=1.1, form=0.22, fall=0.10, tex=t.astype(np.float32), edge=1, cast=0.45), **o})
    b = m.getbbox(); y1 = b[3] / brush.S
    if damp:
        e.wash(e.cut(m, e.mask(Y > y1 - damp + 2 * e.at(SOFT, X, Y, 6)), True), '#2e3340', 0.34, 1.0, m)
    if moss:
        e.moss(e.cut(m, e.mask(Y > y1 - damp * 2.2), True), moss, seed + 2, 5)
    return m


def knocked(e, pts, m, colour='#20232f'):
    """A chip out of an edge of stone."""
    for x, y, r in pts:
        q = e.poly([(x - r, y - r * 0.5), (x + r * 0.4, y - r), (x + r, y + r * 0.3), (x - r * 0.2, y + r)], False)
        e.wash(q, colour, 0.46, 0.2, m); e.line([(x - r, y + r * 0.5), (x - r * 0.2, y + r), (x + r, y + r * 0.4)], 0.8, '#dfe4ea', 0.45, m)


def sack(e, x, y, r, l=0.58, seed=0, R=LINEN, mark='#8a3a2a'):
    """A full bag: it sits flat, bulges to one side, and every crease runs to the string."""
    s = (rnd(seed, 1, 5) - 0.5) * 0.3; X, Y = e.X, e.Y
    m = e.poly([(x - r, y + r * .5), (x - r * (.92 - s), y - r * .22), (x - r * .24, y - r * .8), (x + r * .24, y - r * .8), (x + r * (.92 + s), y - r * .18), (x + r, y + r * .5), (x + r * .66, y + r * .92), (x - r * .66, y + r * .92)])
    a = np.arctan2(X - x, Y - (y - r * 1.0)); q = np.hypot(X - x, Y - (y - r * 1.0)) / r
    t = 0.05 * np.sin(X * 2.9) * np.sin(Y * 2.9) + 0.15 * np.sin(a * 9 + seed) * step(1.35, 0.25, q) + 0.07 * e.at(SOFT, X + seed * 9, Y, 7) - 0.16 * np.clip((X - x) / r * 0.7 + (Y - y) / r * 0.6, -0.6, 1)
    e.put(m, R, l, soft=1.4, form=0.2, fall=0.08, tex=t.astype(np.float32), edge=1, cast=0.5)
    top = e.poly([(x - r * .46, y - r * 1.24), (x - r * .1, y - r * 1.12), (x + r * .14, y - r * 1.28), (x + r * .44, y - r * 1.16), (x + r * .2, y - r * .74), (x - r * .2, y - r * .74)])
    e.put(top, R, l + 0.1, soft=0.8, form=0.25, tex=(0.16 * np.sin((X - x) * 3.4)).astype(np.float32), edge=1, cast=0.3)
    e.line([(x - r * .3, y - r * .78), (x + r * .3, y - r * .74)], 2, '#6e4a26'); e.line([(x + r * .26, y - r * .72), (x + r * .4, y - r * .4)], 1.1, '#8a6238'); e.line([(x - r * .28, y - r * .84), (x + r * .28, y - r * .8)], 0.8, '#c8a060', 0.8)
    if mark:
        e.wash(e.cut(e.ell(x - r * .06, y + r * .16, r * .36, r * .33), e.mask(e.at(FINE, X, Y, 2.5) < 0.55), True), mark, 0.72, 0.2, m)
    return m


def blossom(e, x, y, r=2.9, l=0.86, turn=0.0, heart='#e8a23c'):
    """Five petals with a shadow of their own, not a dot."""
    for a in range(5):
        q = turn + a * 2 * pi / 5
        e.put(e.ell(x + r * .62 * cos(q), y + r * .54 * sin(q), r * .52, r * .46), PETAL, l - 0.11 * (0.5 * cos(q) + 0.8 * sin(q)), soft=0.5, form=0.25, edge=0.55, cast=0.18)
    e.px(x, y, heart)


def bloom(e, heaps, n, seed=0, r=2.9, l=0.84, holes=()):
    """Blossoms in bunches over a crown: most on the lit side of every heap, a few in its shade, none in straight rows."""
    spots = []
    for i in range(n * 3):
        x, y, rx, ry = heaps[int(rnd(i, 1, seed) * (len(heaps) - 0.01))]
        a = rnd(i, 2, seed) * 2 * pi; q = rnd(i, 3, seed) ** 0.6 * 0.92; px, py = x + rx * q * cos(a), y + ry * q * sin(a)
        lit = -((px - x) / rx * 0.55 + (py - y) / ry * 0.85)
        if lit < -0.25 and rnd(i, 4, seed) > 0.25 or any((px - hx) ** 2 + (py - hy) ** 2 < hr ** 2 for hx, hy, hr in holes):
            continue
        spots.append((py, px, lit))
        if len(spots) >= n:
            break
    for i, (py, px, lit) in enumerate(sorted(spots)):
        k = 1 + int(rnd(i, 5, seed) * 3.2)
        e.wash(e.ell(px + 0.8, py + 2.2, r * (1 + 0.5 * k), r * 1.1), '#0e1f22', 0.42, 1)
        for j in range(k):
            b = j * 2.1 + i; blossom(e, px + (r * 1.25 * cos(b) if k > 1 else 0), py + (r * 0.95 * sin(b) if k > 1 else 0), r * (0.84 + 0.3 * rnd(i, j, seed + 3)), l + 0.13 * min(0.6, lit) - 0.08 * (j % 2), i + j)


def trunk(e, pts, l=0.46, w=3.4, seed=0, R=BARKR, twist=0.5, amp=0.34, flat=False, **o):
    """Bark round a trunk or along a root. pts: [(x, y, half width)] from the top down (flat: a root that lies on the ground)."""
    X, Y = e.X, e.Y; m = e.limb(pts)
    if flat:
        t = e.bark(Y * 1.7 + X * 0.25, X, w, seed, 0.24, 0.7)
    else:
        ys = [p[1] for p in pts]; xs = np.interp(Y, ys, [p[0] for p in pts]); rs = np.interp(Y, ys, [p[2] for p in pts]); u = np.clip((X - xs) / np.maximum(rs, 1), -1, 1)
        t = e.bark(np.arcsin(u) * rs + seed * 31, Y, w, seed, twist=twist) + e.round_(u, amp)
    return e.put(m, R, l, **{**dict(soft=2, form=0.2, fall=0.04, tex=np.asarray(t, np.float32), edge=0.9, cast=0.5), **o})


def coins(e, pts, seed=0):
    for i, (x, y) in enumerate(pts):
        e.put(e.ell(x, y, 2.5, 1.5), COIN, 0.62 + 0.14 * (rnd(i, 1, seed) - 0.5), soft=0.5, form=0.4, edge=1, cast=0.4); e.px(x - 1, y - 1, '#fff6c0')


def grain(e, up=True, seed=0, w=40, a=0.15):
    """The grain of one wide board, without joints."""
    return e.boards(e.X + seed * 13.7, e.Y, w, seed, 0, 0, 0.04, a, bevel=0) if up else e.boards(e.Y + seed * 13.7, e.X, w, seed, 0, 0, 0.04, a, bevel=0)


def panel(e, x, y, w, h, R=WOOD, l=0.44, seed=0, tex=None, deep=2.4):
    """A panel let into a door or a counter: its frame throws a shade on it from above and the left, and the far edge catches light."""
    m = e.rect(x, y, w, h); e.put(m, R, l, soft=0.6, form=0.05, fall=0.04, tex=grain(e, True, seed) if tex is None else tex, edge=0.85, cast=0)
    d = deep
    e.wash(e.poly([(x, y), (x + w, y), (x + w - d, y + d), (x + d, y + d), (x + d, y + h - d), (x, y + h)], False), '#120a12', 0.50, 0.3, m)
    e.wash(e.poly([(x + w, y + h), (x, y + h), (x + d, y + h - d), (x + w - d, y + h - d), (x + w - d, y + d), (x + w, y)], False), '#ffe6c0', 0.26, 0.3, m)
    e.line([(x + d + 1, y + h - d - 0.6), (x + w - d - 1, y + h - d - 0.6)], 0.7, '#120a12', 0.35, m)
    return m


def brushed(e, seed=0, a=0.05):
    """Paint put on with a brush: long faint strokes, a little thick and thin."""
    return (a * e.at(FINE, e.X * 2.2 + seed * 5, e.Y * 0.16, 3) + a * e.at(SOFT, e.X + seed * 9, e.Y, 11)).astype(np.float32)


def flaked(e, m, level=0.10, seed=0, R=WOOD, l=0.56, size=4, near=3.0):
    """Paint gone from wood: only near the edges, where feet and hands come."""
    c = e.blot(rim(e, m, near), level * 2.4, size, seed)
    e.put(c, R, l, soft=0.4, form=0.15, fall=0, tex=grain(e, True, seed), edge=0.4, cast=0)
    return c


def glassy(e, m, R, l=0.6, slant=0.5, seed=0, a=0.6):
    """A pane: dark at the top, pale low down, two slanting reflections with hard sides, and its frame's shadow."""
    X, Y = e.X, e.Y; b = [q / brush.S for q in m.getbbox()]; k = (X + Y * slant - b[0] - b[1] * slant) / max(1, b[2] - b[0] + (b[3] - b[1]) * slant)
    e.put(m, R, l, soft=1, form=0, fall=-0.22, tex=(0.04 * e.at(SOFT, X, Y, 14)).astype(np.float32), edge=0.9, cast=0)
    e.wash(e.cut(m, e.mask((k > 0.44) & (k < 0.58) | (k > 0.62) & (k < 0.655)), True), '#ffffff', a, 0.2)
    e.wash(e.cut(m, e.mask((Y < b[1] + 2.4) | (X < b[0] + 1.8)), True), '#101a26', 0.42, 0.4)
    return m


def label(e, x, y, w, h, c='#f6eedc', line='#8a4a3a'):
    e.put(e.rect(x, y, w, h), Ramp('5a4a3a 8a7658 c0a880 e6d6b0 f8eed4 fffaf0'), 0.74, soft=0.5, form=0.1, edge=0.8, cast=0.2); e.line([(x + 1.2, y + h * .36), (x + w - 1.2, y + h * .36)], 0.9, line, 0.9); e.line([(x + 1.2, y + h * .7), (x + w - 2.4, y + h * .7)], 0.7, '#6a5a6a', 0.7)


def jarred(e, x, y, w, h, R, l=0.5, lid=IRON, seed=0, full=0.78, tag=True):
    """A glass jar with something in it: glass rim, the level inside, one hard light, a label."""
    g = e.poly([(x - w / 2, y - h + 2), (x - w / 2 + 1.4, y - h, 1), (x + w / 2 - 1.4, y - h, 1), (x + w / 2, y - h + 2), (x + w / 2, y, 1), (x - w / 2, y, 1)]); u = across(e, x - w / 2, x + w / 2)
    e.put(g, Ramp('1c3a4c 34687c 5a9aa8 94cccc c8ece4 f0fcf6'), 0.5, soft=0.6, form=0.1, tex=e.round_(u, 0.3), edge=1, cast=0.35)
    e.put(e.cut(g, e.mask((e.Y > y - h * full) & (np.abs(u) < 0.86) & (e.Y < y - 0.8)), True), R, l, soft=0.5, form=0.1, tex=(e.round_(u, 0.34) + 0.10 * e.at(FINE, e.X, e.Y, 3)).astype(np.float32), edge=0.3, cast=0)
    if tag:
        label(e, x - w * .36, y - h * .58, w * .72, h * .34)
    e.line([(x - w * .32, y - h + 2.4), (x - w * .32, y - 2)], 0.9, '#ffffff', 0.75, g)
    e.put(e.rect(x - w / 2 - 0.3, y - h - 2.6, w + 0.6, 3.4), lid, 0.5, soft=0.5, form=0.3, tex=(0.12 * (np.sin(e.X * 4) > 0)).astype(np.float32), edge=1, cast=0.3)


def alu(e, m, l, seed=0, gap=34, R=HULL, run=True, **o):
    """Aluminium off an aeroplane: sheets with a seam and a row of rivets along it, each a shade of its own; oil has run back from every rivet."""
    X, Y = e.X, e.Y; s = np.floor((X + seed * 13) / gap); d = (X + seed * 13) - s * gap
    t = (rnd(s, 1, seed) - .5) * 0.10 - 0.30 * (d < 0.9) + 0.14 * ((d > 0.9) & (d < 1.9)) + 0.05 * e.at(FINE, X * 0.3, Y, 3) + 0.06 * e.at(SOFT, X, Y, 12)
    t = t - 0.30 * ((np.abs(d - 4.4) < 0.9) & ((Y + 200) % 6 < 1.8)) + 0.16 * ((np.abs(d - 3.8) < 0.7) & ((Y + 200.8) % 6 < 1.4))
    e.put(m, R, l, **{**dict(soft=1.4, form=0.2, fall=0.1, tex=(t + o.pop('more', 0)).astype(np.float32), edge=1, cast=0.5), **o})
    if run: e.wash(e.blot(m, 0.10, 7, seed + 2), '#3a3440', 0.28, 1.2, m)
    return m


def rock(e, x, y, a, b, l=0.48, seed=0, moss=0.0, R=ROCK):
    """A stone as the ground gives it: a few flat faces with a hard edge between them, grain, a crack; not a ball."""
    X, Y = e.X, e.Y; n = 9; r = lambda i, k: rnd(i, k, seed + 3)
    m = e.poly([(x + a * cos(i * 2 * pi / n + .3) * (0.90 + 0.18 * r(i, 1)), y + b * sin(i * 2 * pi / n + .3) * (0.88 + 0.2 * r(i, 2)) + (b * .06 if sin(i * 2 * pi / n + .3) > .3 else 0), 1) for i in range(n)], False)
    faces = ((-0.34, -0.62, 0.20), (0.42, -0.50, 0.07), (-0.62, 0.16, 0.05), (0.16, 0.10, -0.03), (0.74, 0.24, -0.17), (-0.20, 0.74, -0.15), (0.46, 0.80, -0.24)); U = (X - x) / a + 0.16 * e.at(SOFT, X + seed * 9, Y, max(6, a * .7)); V = (Y - y) / b + 0.16 * e.at(SOFT, X, Y + seed * 7, max(6, a * .7))
    D = np.stack([(U - fx - 0.14 * (r(i, 4) - .5)) ** 2 + (V - fy - 0.14 * (r(i, 5) - .5)) ** 2 for i, (fx, fy, _) in enumerate(faces)]); o = np.sort(D, 0); k = np.argmin(D, 0); tone = np.array([f[2] for f in faces], np.float32)[k]; ridge = np.sqrt(o[1]) - np.sqrt(o[0])
    g = rnd(np.floor(X / 1.3), np.floor(Y / 1.3), seed); t = tone * 0.95 + 0.10 * (ridge < 0.05) * (V < 0.3) - 0.09 * ((ridge > 0.05) & (ridge < 0.10)) + 0.07 * (g > 0.86) - 0.08 * (g < 0.12) + 0.05 * e.at(FINE, X, Y, 4)
    e.put(m, R, l, soft=0.9, form=0.16, fall=0.08, tex=t.astype(np.float32), edge=1, cast=0.5)
    if a > 12: e.crack([(x + a * .1, y - b * .5), (x + a * .2, y - b * .1), (x + a * .06, y + b * .2), (x + a * .16, y + b * .5)], m, 0.8, 0.5)
    if moss: e.moss(e.cut(m, e.mask(Y < y - b * .1), True), moss, seed + 1, 6)
    return m
