"""Chuyến Bay 07: the room without a window, the plane, the wreck on the island, the tower of loudspeakers.
Things as in things.py (one function, one Easel). The people are in bay_nguoi.py, the exhibits in bay_anh.py."""
from math import cos, pi, radians, sin

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from brush import FINE, SOFT, Ramp
from rig import (SNOWH, TAN, OLD, BONE, BRICK, EARTH, GOLD, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SKIN, SKY, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD, INKH, BRNH)
from stuff import *  # noqa: F401,F403
from stuff import Easel, rnd, step
import brush
from chat import RUSTY, across, alu, band, blossom, brushed, casting, cloth, enamel, flaked, grain, hide, jarred, panel, rim, rivet, rock, sack, scratch, trunk

HONEY = Ramp('4a2c26 7d5232 b5834a dcb06c f0d294 faecc4')         # wallpaper of a nice little hotel
MINT = Ramp('1c3a3c 2f6460 4f9384 7dbfa4 b2dec4 e2f5e4')
SEA = Ramp('16305a 24559a 3a86cc 63b4e4 a0dcf0 dcf6f8')
CREAM = Ramp('5a4650 8e7a7c c0ada0 e4d6c0 f6eedc fffaf0')
ROSE = Ramp('4a1a34 86324e c25a6c e48a8a f4b8a8 fbe0cc')
HULL = Ramp('2a3044 4c5a72 7c8ea2 aebfc8 d8e4e4 f6faf4')           # painted aluminium
LILAC = Ramp('35245a 5c4690 8a74c4 b4a4e4 d8d0f6 f4f0ff')         # satin of the sleeping masks
CHAR = Ramp('0c0a10 1b171d 2f2829 4a3e3a 6b5a50 8f7a68')           # burnt wood
FONT = {'dam': '/usr/share/fonts/opentype/inter/Inter-Black.otf', 'nghieng': '/usr/share/fonts/opentype/inter/Inter-MediumItalic.otf', 'thuong': '/usr/share/fonts/opentype/inter/Inter-Bold.otf'}


def write(e, x, y, text, size, colour, a=1.0, rot=0, face='dam', mid=True, clip=None):
    """Letters: printed, or by hand when they lean. (x, y): the middle of the line, or its left end."""
    f = ImageFont.truetype(FONT[face], int(size * brush.S))
    m = Image.new('L', (e.w * brush.S, e.h * brush.S), 0); d = ImageDraw.Draw(m); X, Y = e.P(x, y)
    d.text((X, Y), text, font=f, fill=255, anchor='mm' if mid else 'lm')
    if rot:
        m = m.rotate(rot, Image.BICUBIC, center=(X, Y))
    if clip is not None:
        m = e.cut(m, clip, True)
    e.wash(m, colour, a, 0)
    return m


def scrawl(e, x, y, w, rows, colour, a=0.8, gap=5.0, seed=0, thick=0.9):
    """Lines of handwriting nobody can read from here."""
    for j in range(rows):
        L = w * (0.62 + 0.36 * rnd(j, 1, seed)); pts = []
        n = int(L / 2.2)
        for i in range(n):
            pts.append((x + i * 2.2, y + j * gap + (rnd(i, j, seed + 3) - 0.5) * 2.6))
        if len(pts) > 2:
            e.line(pts, thick, colour, a)


def _pillow(e, x0, x1, y, h, seed=0):
    """Somebody's head has been on it: a dent, creases that run out of it to the corners, a seam."""
    X, Y = e.X, e.Y; c = (x0 + x1) / 2; w = (x1 - x0) / 2; m = e.poly([(x0, y + 2, 1), (x0 + w * .3, y + 1), (c, y - 1), (x1 - w * .3, y + 1), (x1, y + 2, 1), (x1 + 1.4, y + h * .5), (x1, y + h - 1, 1), (x1 - w * .3, y + h + .6), (c, y + h + 1.6), (x0 + w * .3, y + h + .6), (x0, y + h - 1, 1), (x0 - 1.4, y + h * .5)])
    u, v = (X - c) / w, (Y - y - h / 2) / (h / 2); a = np.arctan2(v, u); d = np.hypot(u * 1.5, v * 1.2)
    e.put(m, CREAM, 0.74, soft=1.2, form=0.22, tex=(0.05 * np.sin(X * 2.9) * np.sin(Y * 2.9) - 0.20 * np.exp(-((d - .1) / .44) ** 2) + 0.13 * np.sin(a * 8 + seed) * step(.4, 1.0, d) - 0.12 * v).astype(np.float32), edge=1, cast=0.55); return m


def _stripes(e, m, seed=0, pitch=7.5):
    """The warning paint round something that can kill: yellow over grey steel, rubbed through at its edge."""
    X, Y = e.X, e.Y; on = np.sin((X + Y) * pi / pitch) > 0
    e.put(m, OCHRE, 0.52, soft=0.9, form=0.2, tex=(np.where(on, 0.16, -0.40) + 0.05 * e.at(FINE, X, Y, 3) + 0.04 * e.at(SOFT, X, Y, 7)).astype(np.float32), edge=1, cast=0.55); e.put(e.blot(rim(e, m, 2.6), 0.30, 4, seed), STEEL, 0.56, soft=0.4, form=0.2, edge=0.3, cast=0); return m


def _case(e, x, y, w, h, R, l, band_=GOLD, seed=0, handle=True):
    """An old suitcase: pasteboard or hide with a crease in it, corners knocked pale, two stitched straps with a buckle each, two snap locks."""
    X, Y = e.X, e.Y
    if handle: e.put(e.limb([(x + w / 2 - 9, y + 1, 2), (x + w / 2 - 7, y - 6, 2), (x + w / 2 + 7, y - 6, 2), (x + w / 2 + 9, y + 1, 2)]), LEATH, 0.38, soft=0.7, form=0.5, edge=1, cast=0.3); [rivet(e, x + w / 2 + q, y + .4, GOLD, 0.56, 1.6) for q in (-9, 9)]
    m = hide(e, e.poly([(x, y + 4), (x + 4, y), (x + w - 4, y), (x + w, y + 4), (x + w, y + h - 3), (x + w - 3, y + h), (x + 3, y + h), (x, y + h - 3)]), R, l, seed + int(x), 0.16, cast=0.5)
    for cx, cy in ((x, y), (x + w, y), (x, y + h), (x + w, y + h)): c = e.cut(e.ell(cx, cy, 7, 7), m, True); e.put(c, LEATH, 0.44, soft=0.5, form=0.2, tex=(0.07 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0); e.px(cx + (2 if cx < x + w / 2 else -3), cy + (2 if cy < y + h / 2 else -3), '#f0c86a')
    v = y + h * .42; e.line([(x + 1, v), (x + w - 1, v)], 1.6, '#160c12', 0.85, m); e.line([(x + 1, v + 1.5), (x + w - 1, v + 1.5)], 0.7, '#ffe8c8', 0.35, m)
    for q in (0.2, 0.74):
        s = e.rect(x + w * q, y, 5, h); e.put(s, band_, 0.40, soft=0.5, form=0.25, tex=(0.07 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.45)
        for i in range(int(h // 4)): e.px(x + w * q + 1, y + 2 + i * 4, '#ffe6a8' if band_ is GOLD else '#d8a870')
        if h > 20: e.put(e.rect(x + w * q - 1, v + 4, 7, 5), STEEL, 0.60, soft=0.5, form=0.4, edge=1, cast=0.4); e.put(e.rect(x + w * q + 1.2, v + 5.6, 2.6, 1.8), SOOT, 0.3, soft=0.3, edge=0.5, cast=0)
    return m


def _pot(e, x, y0, y1, r0, r1, R=TEAL, l=0.48, seed=0):
    """A glazed jar: the glaze runs thin over the rim, drips before the foot, and is chipped where it was knocked."""
    X, Y = e.X, e.Y; u = across(e, x - r0, x + r0); m = e.poly([(x - r0, y0, 1), (x + r0, y0, 1), (x + r0 * .98, y0 + (y1 - y0) * .5), (x + r1, y1, 1), (x - r1, y1, 1), (x - r0 * .98, y0 + (y1 - y0) * .5)])
    e.put(m, TERRA, 0.44, soft=0.9, form=0.1, tex=(e.round_(u, 0.34) + 0.07 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.4)
    g = e.cut(m, e.mask(Y < y1 - 5 - 3.4 * np.sin(X * .55 + seed) - 2 * np.sin(X * 1.3)), True); e.put(g, R, l, soft=0.7, form=0.1, tex=(e.round_(u, 0.36) + 0.06 * e.at(SOFT, X, Y, 5) + 0.24 * band(u, -0.52, 0.10)).astype(np.float32), edge=0.9, cast=0.2)
    e.put(e.rect(x - r0 - 3, y0 - 5, r0 * 2 + 6, 8), R, l + 0.06, soft=0.7, form=0.2, tex=e.round_(across(e, x - r0 - 3, x + r0 + 3), 0.34), edge=1, cast=0.55); e.put(e.blot(e.rect(x - r0 - 3, y0 - 5, r0 * 2 + 6, 8), 0.12, 3, seed), TERRA, 0.5, soft=0.4, edge=0.4, cast=0)
    return m


def _horn(e, x, y, q, s, l=0.50, R=OCHRE, seed=0):
    """A loudspeaker's horn: spun tin, rings round it, a rolled lip, rust that starts in the rings, and a driver of cast iron behind."""
    X, Y = e.X, e.Y; n = 24 * s; a = np.clip((X - x) * q / n, 0, 1); hw = (3 + 11 * a ** 1.6) * s; v = np.clip((Y - y) / hw, -1, 1)
    c = e.mask(((X - x) * q > 0) & ((X - x) * q < n + 1) & (np.abs(Y - y) < hw)); e.put(c, R, l, soft=0.7, form=0.1, tex=(e.round_(v, 0.42) - 0.16 * ((a * 5) % 1 < .14) + 0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.5); g = e.blot(c, 0.20, 5, seed); e.put(g, RUSTY, 0.44, soft=0.4, form=0.1, tex=e.round_(v, 0.3), edge=0.3, cast=0)
    t = np.arctan2(Y - y, (X - x - q * n) * 2.6); e.put(e.ell(x + q * n, y, 5.6 * s, 14.6 * s), R, l + 0.08, soft=0.7, form=0.3, tex=(0.18 * np.cos(t + 2.2)).astype(np.float32), edge=1, cast=0.4); k = e.ell(x + q * n, y, 3.9 * s, 11.4 * s); e.put(k, SOOT, 0.12, soft=1.4, form=0, tex=(0.10 * np.clip((Y - y) / 10 / s, -1, 1)).astype(np.float32), edge=1, cast=0); e.put(e.ell(x + q * (n - 1), y, 1.6 * s, 3.2 * s), GOLD, 0.48, soft=0.6, form=0.5, edge=0.8, cast=0, clip=k)
    casting(e, e.ell(x - q * 2 * s, y, 4.8 * s, 5.2 * s), 0.46, STEEL, seed=seed + 2, worn=0.3); rivet(e, x - q * 2.4 * s, y, r=1.2 * s)


def _face(e, x, y, r, seed=0):
    """The same horn from in front: lip, throat, driver."""
    X, Y = e.X, e.Y; a = np.arctan2(Y - y, X - x); q = np.hypot(X - x, Y - y) / r; e.put(e.ell(x, y, r, r), OCHRE, 0.56, soft=0.8, form=0.2, tex=(0.20 * np.cos(a + 2.2)).astype(np.float32), edge=1, cast=0.55); e.put(e.blot(e.ell(x, y, r, r), 0.16, 4, seed), RUSTY, 0.46, soft=0.4, form=0.1, edge=0.3, cast=0)
    e.put(e.ell(x, y, r * .78, r * .78), OCHRE, 0.28, soft=1, form=-0.1, tex=(-0.16 * np.cos(a + 2.2) - 0.30 * (1 - q)).astype(np.float32), edge=1, cast=0); e.put(e.ell(x, y, r * .5, r * .5), SOOT, 0.12, soft=1, edge=0.8, cast=0); e.put(e.ell(x, y, r * .24, r * .24), GOLD, 0.54, soft=0.7, form=0.6, edge=0.9, cast=0.2); e.px(x - 1, y - 1, '#fff0b8')


# ==== Phòng Số 4 =============================================================================================
def wallpaper(_=0):
    """Two cells of the north wall: honey paper with small lucky clouds, a dado of dark boards, a rail between."""
    e = Easel(128, 116); X, Y = e.X, e.Y
    e.put(e.rect(0, 0, 128, 116), HONEY, 0.60, soft=1, form=0, fall=-0.10, tex=(0.05 * e.at(SOFT, X, Y, 26) + 0.05 * (np.sin(X * 2 * pi / 16) > 0.0)).astype(np.float32), edge=0, cast=0)
    for j in range(4):
        for i in range(5):
            x, y = 8 + i * 32 - (j % 2) * 16, 14 + j * 17
            for dx, r in ((-5, 2.6), (0, 4.0), (5, 2.8)):
                e.wash(e.ell(x + dx, y - r * 0.4, r, r * 0.9), '#fbeec6', 0.8, 0.3)
            e.wash(e.rect(x - 8, y, 16, 2), '#fbeec6', 0.8, 0.3); e.line([(x - 7, y + 2.6), (x + 7, y + 2.6)], 0.9, '#b5834a', 0.7)
    e.put(e.rect(0, 0, 128, 9), WOOD, 0.36, soft=1.4, form=0.3, tex=e.boards(Y, X, 4.5, 3), edge=0.9, cast=0.6)
    e.wash(e.rect(0, 9, 128, 7), '#3a1c22', 0.36, 2)
    e.put(e.rect(0, 80, 128, 36), WOOD, 0.44, soft=1, form=0.1, fall=0.14, tex=e.boards(X, Y, 16, 5, vary=0.10, bevel=0.2), edge=0.9, cast=0.4)
    e.put(e.rect(0, 77, 128, 6), WOOD, 0.62, soft=1.2, form=0.4, tex=0.05 * e.at(FINE, X, Y, 5), edge=0.9, cast=0.6)
    e.wash(e.rect(0, 108, 128, 8), '#160c18', 0.5, 2)
    return e


def crayon(e, x, y, w, h):
    """The sea as a child knows it: strokes that do not quite fill the paper, a sun with rays, one boat, many people."""
    X, Y = e.X, e.Y
    paper = e.rect(x, y, w, h); e.put(paper, CREAM, 0.80, soft=1, form=0.08, tex=0.04 * e.at(FINE, X, Y, 3), edge=0.8, cast=0.4)
    k = w / 100.0
    def strokes(x0, y0, x1, y1, colour, n, seed, a=0.8, t=1.7):
        for i in range(n):
            v = y0 + (y1 - y0) * (i + 0.5) / n; r = lambda q: (rnd(i, q, seed) - 0.5)
            e.line([(x0 + 2 * r(1) + 1.5, v + 1.2 * r(2)), ((x0 + x1) / 2, v + 2.2 * r(3)), (x1 - 2 * r(4) - 1.5, v + 1.2 * r(5))], t * k * 1.3, colour, a, paper)
    strokes(x + 2, y + 2, x + w - 2, y + h * 0.52, '#8fd4f0', 9, 1, 0.75)
    strokes(x + 2, y + h * 0.50, x + w - 2, y + h * 0.80, '#2f7fd0', 7, 2, 0.9, 2.0)
    strokes(x + 2, y + h * 0.80, x + w - 2, y + h - 2, '#f2c65a', 4, 3, 0.95, 2.4)
    sx, sy = x + w * 0.80, y + h * 0.20
    e.wash(e.ell(sx, sy, 6.4 * k, 6.4 * k), '#ffb02e', 1, 0.2, paper)
    for i in range(10):
        a = i / 10 * 2 * pi; e.line([(sx + cos(a) * 8.4 * k, sy + sin(a) * 8.4 * k), (sx + cos(a) * 12.5 * k, sy + sin(a) * 12.5 * k)], 1.5 * k, '#ff9a2a', 0.95, paper)
    for i in range(4):
        wx = x + w * (0.12 + i * 0.22); wy = y + h * (0.60 + (i % 2) * 0.10)
        e.line([(wx - 5 * k, wy), (wx - 2 * k, wy - 2.6 * k), (wx + 1 * k, wy), (wx + 4 * k, wy - 2.6 * k), (wx + 7 * k, wy)], 1.2 * k, '#e4f6ff', 0.95, paper)
    bx, by = x + w * 0.42, y + h * 0.52
    e.wash(e.poly([(bx - 17 * k, by), (bx + 17 * k, by), (bx + 11 * k, by + 8 * k), (bx - 11 * k, by + 8 * k)], False), '#c0502e', 1, 0.2, paper)
    def man(mx, my, colour, up=False, s=1.0):
        e.wash(e.ell(mx, my - 6 * k * s, 2.3 * k * s, 2.3 * k * s), '#3a2030', 1, 0.1, paper); e.line([(mx, my - 4 * k * s), (mx, my)], 2.0 * k * s, colour, 1, paper)
        u = -5.4 if up else 1.6
        for q in (-1, 1):
            e.line([(mx, my - 3 * k * s), (mx + q * 3 * k * s, my + u * k * s)], 1.1 * k * s, colour, 1, paper)
    for i in range(4):
        man(bx + (-10.5 + i * 7) * k, by, ('#c8302e', '#2a8a4a', '#7a3aa8', '#2a4a9a')[i])
    for i in range(9):
        man(x + w * (0.08 + i * 0.106), y + h * (0.93 + 0.02 * (i % 2)), ('#444058', '#6a3a3a', '#3a5a4a')[i % 3], True, 0.82)


def window(_=0):
    """Curtains, a rod, a sill with a shell on it, and behind them bricks with a drawing taped over."""
    e = Easel(112, 92); X, Y = e.X, e.Y
    e.put(e.rect(10, 8, 92, 70), WOOD, 0.60, soft=1.4, form=0.34, tex=0.05 * e.at(FINE, X, Y, 4), edge=1, cast=0.6)
    e.put(e.rect(15, 13, 82, 60), BRICK, 0.36, soft=1, form=0, tex=e.stones(X, Y, 12, 6.4, 3, wob=0.3, vary=0.12), edge=0.9, cast=0)
    crayon(e, 21, 16, 70, 53)
    for x, y, r in ((22, 17, -40), (90, 17, 40), (22, 68, 40), (90, 68, -40)):       # tape
        e.spin(x, y, r); e.put(e.rect(x - 6, y - 2.2, 12, 4.4), OCHRE, 0.76, soft=0.5, form=0.1, edge=0.5, cast=0.3); e.spin()
    for q in (0, 1):
        s = (lambda v: 112 - v) if q else (lambda v: v)
        e.put(e.poly([(s(6), 6, 1), (s(30), 6, 1), (s(27), 26), (s(17), 47), (s(21), 60), (s(20), 82, 1), (s(6), 82, 1)]), ROSE, 0.60 - 0.08 * q, soft=3, form=0.24, fall=0.1, tex=(0.13 * np.sin(X * 0.95)).astype(np.float32), edge=1, cast=0.5)
        e.put(e.limb([(s(6), 48, 2.2), (s(12), 49.5, 2.2), (s(18.6), 47, 1.8)]), OCHRE, 0.62, soft=0.8, form=0.4, edge=0.9, cast=0.3)
    e.put(e.limb([(3, 6, 2.2), (109, 6, 2.2)]), GOLD, 0.5, soft=1, form=0.5, edge=1, cast=0.5)
    for x in (3, 109):
        e.put(e.ell(x, 6, 3.8, 3.8), GOLD, 0.62, soft=1.2, form=0.5, edge=1, cast=0.2)
    e.put(e.rect(4, 78, 104, 8), WOOD, 0.66, soft=1.2, form=0.4, tex=0.08 * e.at(FINE, Y * 3, X, 6), edge=1, cast=0.6)
    e.put(e.poly([(74, 78), (78, 70), (86, 69), (91, 76), (88, 79), (78, 80)]), ROSE, 0.74, soft=1.6, form=0.4, tex=0.1 * np.sin(np.arctan2(Y - 79, X - 82) * 9), edge=1, cast=0.4)
    return e


def frame(k):
    """The picture on the wall; k=1: gone, only the clean patch of paper it left."""
    e = Easel(46, 40)
    if k:
        m = e.poly([(4, 7, 1), (42, 6, 1), (43, 35, 1), (5, 36, 1)], False); e.put(m, HONEY, 0.90, soft=0.5, form=0, edge=0.35, cast=0)     # paper the sun never saw
        for x in range(8, 44, 7):
            e.wash(e.rect(x, 5, 2.6, 32), '#dcb06c', 0.75, 0.2, m)
        for x, y in ((14.4, 14), (28.4, 14), (21.4, 25), (35.4, 25)):
            e.wash(e.ell(x, y, 1.7, 2.2), '#c25a6c', 0.7, 0.2, m)
        e.line([(4, 7), (42, 6), (43, 35), (5, 36), (4, 7)], 1.6, '#6e4a30', 0.75)                      # and seven years of dust round it
        e.wash(e.poly([(7, 33), (24, 35), (41, 32), (43, 37), (5, 38)]), '#5a3a28', 0.5, 0.6)
        e.put(e.ell(23, 4.4, 1.7, 1.7), IRON, 0.6, soft=0.5, form=0.5, edge=0.9); e.line([(23, 5), (17, 9), (15.6, 13.6)], 1.0, '#4a3428')
        return e
    e.line([(11, 8), (23, 1), (35, 8)], 1, '#4a3428')
    e.put(e.rect(3, 6, 40, 30), WOOD, 0.36, soft=1.2, form=0.5, edge=1, cast=0.6); e.put(e.rect(7, 10, 32, 22), CREAM, 0.62, soft=1, form=0.1, edge=0.8, cast=0)
    e.wash(e.rect(7, 10, 32, 9), '#9ab0b8', 0.7, 0.4); e.put(e.poly([(9, 17), (33, 13), (37, 15), (35, 18), (12, 20)]), HULL, 0.7, soft=1, form=0.3, edge=0.7)
    for i in range(8):
        x = 10 + i * 3.7; e.put(e.ell(x, 23.4 - (i % 2), 1.6, 1.7), CREAM if i not in (0,) else SKIN, 0.95 if i else 0.7, soft=0.5, form=0.1, edge=0.9); e.put(e.rect(x - 1.8, 25.4, 3.6, 6), [WINE, TEAL, NAVY, OCHRE][i % 4], 0.5, soft=0.5, edge=0.6)
    return e


def door4(open_, n='4'):
    """A room door with its number on it, and a hole as round as a punched ticket. All the doors of the corridor are this one."""
    e = Easel(76, 116); X, Y = e.X, e.Y
    e.put(e.rect(4, 6, 68, 110), WOOD, 0.36, soft=0.9, form=0.16, tex=grain(e, True, 3), edge=1, cast=0.6); e.put(e.rect(4, 6, 68, 8), WOOD, 0.44, soft=0.8, form=0.3, tex=grain(e, False, 2), edge=0.9, cast=0.4)
    inner = e.rect(11, 13, 54, 103); e.put(inner, SOOT, 0.10, soft=4, form=0, fall=0, edge=0.8, cast=0)
    if open_:
        for i in range(5):                             # a corridor: boards going away, a lamp far off
            e.wash(e.poly([(11, 116 - i * 5), (65, 116 - i * 5), (58, 111 - i * 5), (18, 111 - i * 5)], False), '#5a4048', 0.34 - i * 0.06, 0.8, inner)
        e.wash(e.ell(38, 52, 13, 17), '#8a7ac0', 0.35, 5, inner); e.wash(e.ell(38, 50, 3, 4), '#ffe9a8', 1, 1, inner)
        e.put(e.poly([(11, 13), (20, 19), (20, 110), (11, 116)], False), TEAL, 0.28, soft=0.8, form=0.2, tex=brushed(e, 2), edge=1, cast=0.3)
        return e
    s = int(n) * 3; m = e.rect(12, 14, 52, 102); e.put(m, TEAL, 0.46, soft=0.9, form=0.08, fall=0.08, tex=brushed(e, s), edge=1, cast=0.3)
    for x in (16.6, 59.4): e.line([(x, 15), (x, 116)], 0.8, '#0e2c30', 0.4, m); e.line([(x + 1, 15), (x + 1, 116)], 0.7, '#8fd0c4', 0.28, m)
    for y, h in ((66, 20), (90, 20)): panel(e, 19, y, 38, h, TEAL, 0.38, s, brushed(e, s + y))
    flaked(e, m, 0.10, s, WOOD, 0.50, 4, 2.6); flaked(e, e.rect(12, 104, 52, 12), 0.16, s + 4, WOOD, 0.44, 5, 9); e.wash(e.rect(50, 58, 12, 18), '#e8d8b0', 0.13, 3, m)
    p = e.rect(24, 20, 28, 18); e.put(p, GOLD, 0.48, soft=0.7, form=0.3, tex=(0.07 * e.at(FINE, X * 0.3, Y, 2.4) + 0.16 * band(X + Y * .6, 50, 4)).astype(np.float32), edge=1, cast=0.6); [e.px(x, y, '#5a3418', 1, 1) for x in (26, 49) for y in (22, 35)]; write(e, 38.6, 29.8, n, 17, '#fbe39a', 0.5); write(e, 38, 29, n, 17, '#3a2016')
    a = np.arctan2(Y - 51, X - 38); e.put(e.ell(38, 51, 8.6, 8.6), GOLD, 0.44, soft=0.8, form=0.3, tex=(0.20 * np.cos(a + 2.3)).astype(np.float32), edge=1, cast=0.55); e.put(e.ell(38, 51, 5.8, 5.8), SOOT, 0.02, soft=1, form=0, edge=0.9, cast=0); e.line([(35, 56), (38, 57), (41, 56)], 0.8, '#c89a4a', 0.7)
    e.put(e.rect(52.8, 58, 6.4, 17), GOLD, 0.40, soft=0.6, form=0.3, tex=(0.06 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.5); e.put(e.ell(56, 63, 3.2, 3.2), GOLD, 0.64, soft=0.7, form=0.7, edge=1, cast=0.5); e.px(55, 62, '#fff4c0'); e.put(e.ell(56, 70.6, 1.2, 1.5), SOOT, 0.1, soft=0.3, edge=0.6, cast=0)
    e.wash(e.rect(12, 108, 52, 8), '#0c0812', 0.5, 1.4)
    return e


# ---- The corridor behind the door: plum paper, a red runner, every door alike.
RED = Ramp('2a0c14 5c1620 9a2430 d8443c ff8a5a ffd8b0'); JADE = Ramp('0c241e 1c5442 2f8a64 52c486 a0f0b0 e8ffe0')


def corridor_wall(_=0):
    """Two cells of its north wall: plum paper in stripes, now and then a small punched ticket, a dado of nearly black boards."""
    e = Easel(128, 116); X, Y = e.X, e.Y
    e.put(e.rect(0, 0, 128, 116), PLUM, 0.40, soft=1, form=0, fall=-0.12, tex=(0.05 * e.at(SOFT, X, Y, 26) + 0.09 * (np.sin(X * 2 * pi / 32) > 0.0)).astype(np.float32), edge=0, cast=0)
    for j in range(4):
        for i in range(4):
            x, y = 16 + i * 32 - (j % 2) * 16, 18 + j * 16
            e.wash(e.rect(x - 5, y - 3, 10, 6), '#a87ab0', 0.62, 0.2); e.wash(e.ell(x, y, 1.7, 1.7), '#3a2146', 0.9, 0.1)
    e.put(e.rect(0, 0, 128, 9), WOOD, 0.24, soft=1.4, form=0.3, tex=e.boards(Y, X, 4.5, 3), edge=0.9, cast=0.6); e.wash(e.rect(0, 9, 128, 8), '#180c1e', 0.42, 2)
    e.put(e.rect(0, 80, 128, 36), WOOD, 0.26, soft=1, form=0.1, fall=0.14, tex=e.boards(X, Y, 16, 5, vary=0.10, bevel=0.2), edge=0.9, cast=0.4); e.put(e.rect(0, 77, 128, 6), WOOD, 0.44, soft=1.2, form=0.4, tex=0.05 * e.at(FINE, X, Y, 5), edge=0.9, cast=0.6)
    e.wash(e.rect(0, 106, 128, 10), '#100814', 0.55, 2)
    return e


def doorway(_=0):
    """The frame of door 4 seen from the room when it stands open: two jambs, a lintel, the leaf folded against the wall. Its middle is empty."""
    e = Easel(96, 126); X, Y = e.X, e.Y
    m = e.put(e.poly([(8, 12), (22, 8), (22, 122), (8, 126)], False), TEAL, 0.38, soft=0.8, form=0.2, tex=brushed(e, 4), edge=1, cast=0.3); flaked(e, m, 0.14, 3, WOOD, 0.46, 4, 3)      # the leaf, seen from its edge
    e.put(e.ell(12, 70, 2.4, 3), GOLD, 0.62, soft=1, form=0.6, edge=1, cast=0.4)
    for x in (18, 78): e.put(e.rect(x, 6, 10, 118), WOOD, 0.38, soft=0.8, form=0.16, tex=(grain(e, True, x) + e.round_(across(e, x, x + 10), 0.14)).astype(np.float32), edge=1, cast=0.5); e.line([(x + 2.6, 14), (x + 2.6, 124)], 0.8, '#1e120e', 0.5)
    e.put(e.rect(14, 0, 78, 14), WOOD, 0.46, soft=0.9, form=0.3, tex=grain(e, False, 2), edge=1, cast=0.7)
    e.put(e.rect(42, 1, 22, 12), GOLD, 0.48, soft=0.6, form=0.3, tex=(0.07 * e.at(FINE, X * .3, Y, 2.4) + 0.14 * band(X + Y * .6, 52, 4)).astype(np.float32), edge=1, cast=0.5); write(e, 53, 7.4, '4', 11, '#3a2016')
    return e


def painted_door(_=0):
    """At the end of the corridor, under a sign that is lit: a door of paper and wax crayon, taped to the wall."""
    e = Easel(88, 116); X, Y = e.X, e.Y
    paper = e.rect(6, 10, 76, 106)
    for x, y, r in ((6, 9, -1.4), (43, 8, 1.2), (7, 62, 0.8), (43, 61, -1.0)):
        e.spin(x + 19, y + 26, r); e.put(e.rect(x, y, 39, 54), CREAM, 0.78, soft=1, form=0.06, tex=0.04 * e.at(FINE, X, Y, 3), edge=0.8, cast=0.4); e.spin()
    r = lambda i, q: rnd(i, q, 77) - 0.5
    for i in range(24):
        x = 14 + i * 2.6; e.line([(x + 1.6 * r(i, 1), 15 + 3 * r(i, 2)), (x + 2 * r(i, 3), 64), (x + 1.6 * r(i, 4), 110 + 4 * r(i, 5))], 1.9, ('#3f9a8a', '#2f7f72', '#52b09a')[i % 3], 0.92, paper)
    for k in (0, 1.4):
        e.line([(12 + k, 113), (11 + k, 13), (77 - k, 13), (76 - k, 113)], 2.6, '#6a3a22', 0.95, paper)
    e.wash(e.rect(22, 24, 44, 28), '#f6eedc', 1, 0.2, paper)
    for i in range(7):
        e.line([(23, 26 + i * 2.6), (44, 25.4 + i * 2.6 + r(i, 6)), (65, 26 + i * 2.6)], 1.8, '#8fd4f0', 0.8, paper)
    for i in range(3):
        e.line([(23, 46 + i * 2.2), (65, 46 + i * 2.2)], 1.8, '#7cba5a', 0.95, paper)
    e.wash(e.ell(57, 31, 3.8, 3.8), '#ff9d1e', 1, 0.2, paper); e.line([(29, 46), (29, 38), (35, 32), (41, 38), (41, 46), (29, 46)], 1.7, '#c8302e', 1, paper)
    e.line([(22, 24), (66, 24), (66, 52), (22, 52), (22, 24)], 2.0, '#6a3a22', 0.95, paper); e.line([(44, 24), (44, 52)], 1.4, '#6a3a22', 0.9, paper)
    e.wash(e.ell(66, 72, 4.4, 4.4), '#f2b134', 1, 0.3, paper); e.line([(62, 69), (68, 68), (70, 75), (64, 76), (62, 69)], 1.2, '#a8621e', 0.95, paper)
    write(e, 36, 70, 'NHÀ', 13, '#fff6dc', 0.95, 5, 'dam', True, paper); e.line([(22, 82), (50, 80)], 2.2, '#fff6dc', 0.95, paper); e.line([(44, 75), (51, 80), (45, 86)], 2.0, '#fff6dc', 0.95, paper)
    write(e, 25, 104, 'NA', 9, '#5a1f92', 0.95, 6, 'dam', True, paper)
    for x, y, a in ((8, 12, -42), (80, 11, 42), (8, 112, 42), (80, 111, -42), (6, 62, 86), (82, 62, 88)):
        e.spin(x, y, a); e.put(e.rect(x - 6, y - 2.2, 12, 4.4), OCHRE, 0.76, soft=0.5, form=0.1, edge=0.6, cast=0.3); e.spin()
    return e


def staff_door(open_):
    """The one real door besides the rooms': grey iron, a brass sign, a pane of rough glass. Behind it stands somebody's lamp."""
    e = Easel(84, 120); X, Y = e.X, e.Y; casting(e, e.rect(4, 6, 76, 114), 0.34, seed=2, form=0.2)
    inner = e.rect(11, 13, 62, 107); e.put(inner, SOOT, 0.06, soft=4, form=0, fall=0, edge=0.8, cast=0)
    if open_:
        e.wash(e.ell(44, 66, 24, 46), '#7a2a1c', 0.6, 6, inner); e.wash(e.ell(44, 74, 13, 26), '#ffb45a', 0.75, 5, inner); e.wash(e.ell(44, 76, 6, 12), '#fff0c0', 0.9, 3, inner)
        e.put(e.poly([(73, 13), (62, 20), (62, 113), (73, 120)], False), STEEL, 0.40, soft=0.9, form=0.2, tex=brushed(e, 3), edge=1, cast=0.3); return e
    m = enamel(e, e.rect(12, 14, 60, 106), STEEL, 0.40, chips=0.16, rust=1, seed=5, dust=0.08, gloss=0.05, cast=0.3); [rivet(e, x, y, r=1.3) for x in (15.4, 68.6) for y in (18, 36, 76, 94)]
    g = e.rect(22, 22, 40, 28); e.put(e.rect(20, 20, 44, 32), IRON, 0.42, soft=0.7, form=0.4, edge=1, cast=0.4); e.put(g, SKY, 0.30, soft=0.8, form=-0.2, tex=(0.16 * (np.sin(X * 1.5) * np.sin(Y * 1.5) > 0.2) + 0.010 * (Y - 36)).astype(np.float32), edge=1, cast=0); e.wash(e.poly([(28, 50), (42, 22), (48, 22), (34, 50)], False), '#c8e8f0', 0.35, 0.3, g)
    for x in (35.4, 48.6): e.line([(x, 22), (x, 50)], 0.9, '#1c2434', 0.55, g)                                                         # the wire in it
    e.put(e.rect(17, 57, 50, 13), GOLD, 0.48, soft=0.7, form=0.3, tex=(0.07 * e.at(FINE, X * .3, Y, 2.4) + 0.14 * band(X + Y * .6, 62, 5)).astype(np.float32), edge=1, cast=0.55); [e.px(x, y, '#5a3418', 1, 1) for x in (18, 65) for y in (58, 68)]; write(e, 42, 63.8, 'NHÂN VIÊN', 6.8, '#3a2016')
    casting(e, e.rect(58, 75, 8, 17), 0.46, seed=7, worn=0.3); e.put(e.ell(62, 81, 3.4, 3.4), GOLD, 0.62, soft=0.8, form=0.6, edge=1, cast=0.5); e.px(61, 80, '#fff4c0'); e.put(e.ell(62, 88, 1.1, 1.6), SOOT, 0.1, soft=0.3, edge=0.6, cast=0)
    k = e.rect(16, 100, 52, 14); e.put(k, STEEL, 0.50, soft=0.7, form=0.2, tex=(0.10 * e.at(FINE, X * 0.2, Y, 2.4) + 0.12 * band(X - Y, -50, 8)).astype(np.float32), edge=1, cast=0.45); scratch(e, k, 8, 4, '#1a2230', 0.5); [rivet(e, x, y, r=1) for x in (18.6, 65.4) for y in (102.4, 111.6)]; e.wash(e.rect(12, 113, 60, 7), '#0c0812', 0.6, 1.4)
    return e


def exit_sign(lit):
    e = Easel(76, 30)
    for x in (16, 60):
        e.line([(x, 0), (x, 6)], 1.6, '#1b171d')
    e.put(e.rect(3, 5, 70, 22), SOOT, 0.22, soft=1, form=0.4, edge=1, cast=0.5); e.put(e.rect(6, 8, 64, 16), JADE if lit else SOOT, 0.52 if lit else 0.3, soft=1.4, form=0.16, edge=0.8, cast=0)
    write(e, 34, 16, 'LỐI RA', 10.5, '#f6fff0' if lit else '#6a6470'); e.line([(58, 16), (66, 16)], 1.8, '#f6fff0' if lit else '#6a6470'); e.line([(63, 12.6), (67, 16), (63, 19.4)], 1.6, '#f6fff0' if lit else '#6a6470')
    return e


def beacon(on):
    """An alarm lamp under the ceiling, in a cage."""
    e = Easel(30, 28)
    e.put(e.rect(8, 1, 14, 6), IRON, 0.4, soft=1, form=0.4, edge=1); e.put(e.poly([(6, 7, 1), (24, 7, 1), (23, 17), (15, 24), (7, 17)]), RED, 0.80 if on else 0.30, soft=2.4, form=0.4, edge=1, cast=0.3)
    e.wash(e.ell(12, 12, 2.6, 3.4), '#fff0d8' if on else '#d8443c', 0.95 if on else 0.4, 0.8)
    for x in (10, 15, 20):
        e.line([(x, 7), (15 + (x - 15) * 0.6, 22)], 1, '#1b171d', 0.9)
    e.line([(6, 13), (24, 13)], 1, '#1b171d', 0.9)
    return e


def trolley(k):
    """What the maids left standing: towels below, cups above (k=1: a sack of sheets)."""
    e = Easel(84, 86); X, Y = e.X, e.Y
    e.lies([(6, 74), (42, 70), (78, 74), (80, 80), (42, 84), (4, 80)])
    for x in (12, 72):
        e.put(e.ell(x, 77, 5, 5), SOOT, 0.4, soft=1.4, form=0.5, edge=1, cast=0.3); e.put(e.ell(x, 77, 1.8, 1.8), STEEL, 0.7, soft=0.6, form=0.4, edge=0.6)
    if k:
        e.put(e.poly([(10, 34), (24, 27), (42, 30), (60, 26), (74, 34), (72, 72, 1), (12, 72, 1)]), LINEN, 0.52, soft=5, form=0.4, tex=0.06 * e.at(SOFT, X, Y, 8), edge=1, cast=0.5, folds=[([(24, 38), (20, 66)], 2.4, -0.16), ([(44, 38), (44, 68)], 2.4, -0.14), ([(62, 38), (64, 66)], 2.4, -0.16)])
        for x, y, r, R in ((26, 26, 11, CREAM), (48, 22, 13, CREAM), (62, 29, 8, MINT)):
            e.put(e.ell(x, y, r, r * 0.72), R, 0.76, soft=3, form=0.5, edge=1, cast=0.5)
        e.put(e.rect(8, 33, 68, 5), STEEL, 0.56, soft=1, form=0.5, edge=1, cast=0.4); write(e, 42, 54, '07', 13, '#8a6a4c', 0.8); return e
    for x in (10, 70):
        e.put(e.rect(x, 18, 4.6, 56), STEEL, 0.5, soft=0.8, form=0.6, edge=1, cast=0.2)
    e.put(e.rect(8, 62, 68, 8), WOOD, 0.44, soft=1.2, form=0.4, tex=e.boards(Y, X, 8, 2, vary=0.05), edge=1, cast=0.5)
    for i in range(4):
        for j in range(2 if i % 3 else 1):
            e.put(e.rect(14 + i * 14.6, 54 - j * 8, 13, 8), CREAM if (i + j) % 2 else MINT, 0.78, soft=1.6, form=0.5, edge=1, cast=0.4)
    e.put(e.poly([(6, 26), (78, 26), (80, 38), (4, 38)], False), WOOD, 0.56, soft=1.4, form=0.3, tex=e.boards(Y, X, 6, 4, vary=0.05), edge=1, cast=0.6)
    for x in (18, 34, 50):
        e.put(e.poly([(x - 5, 20), (x + 5, 20), (x + 4, 29), (x - 4, 29)]), CREAM, 0.84, soft=1.4, form=0.5, edge=1, cast=0.4); e.put(e.ell(x, 20, 5, 1.8), OCHRE, 0.4, soft=0.6, edge=0.7, cast=0); e.line([(x - 3.6, 25), (x + 3.6, 25)], 1, '#4f9384')
    e.put(e.poly([(60, 14), (72, 14), (75, 24), (72, 31), (60, 31), (57, 24)]), STEEL, 0.62, soft=2, form=0.6, edge=1, cast=0.4); e.put(e.limb([(74, 20, 1.6), (79, 16, 1.2)]), STEEL, 0.5, soft=0.7, form=0.4, edge=0.9)
    return e


def speaker(k=0):
    e = Easel(44, 40); X, Y = e.X, e.Y
    e.put(e.poly([(4, 3), (40, 3), (38, 35), (6, 35)], False), WOOD, 0.52, soft=1.6, form=0.4, tex=e.boards(Y, X, 8, 2, vary=0.05), edge=1, cast=0.6)
    e.put(e.ell(22, 18, 13, 12.4), SOOT, 0.30, soft=2, form=-0.4, tex=0.12 * (np.sin(X * 2.3) * np.sin(Y * 2.3) > 0.1), edge=1, cast=0); e.put(e.ell(22, 18, 4.6, 4.4), GOLD, 0.46, soft=1.4, form=0.5, edge=0.9, cast=0.2)
    e.put(e.ell(34, 31, 1.8, 1.8), Ramp('3a1010 7a2020 c83a2e f0604a ff9a7a ffd0b8'), 0.7, soft=0.6, form=0.4, edge=0.8)
    return e


def sconce(on):
    e = Easel(26, 38)
    e.put(e.limb([(13, 34, 2.2), (13, 22, 2)]), GOLD, 0.46, soft=0.8, form=0.5, edge=1); e.put(e.ell(13, 34, 4.4, 3), GOLD, 0.5, soft=1, form=0.5, edge=1)
    e.put(e.poly([(7, 5), (19, 5), (24, 23), (2, 23)], False), GLOW if on else CREAM, 0.72 if on else 0.4, soft=2, form=0.1, fall=-0.2, edge=1, cast=0.4)
    e.line([(9, 9), (6, 20)], 1.2, '#fffbe6', 0.7)
    return e


def bed(part):
    """0: head board, pillow, sheet. 1: the blanket alone, laid over whoever lies in it."""
    e = Easel(74, 112 if not part else 74); X, Y = e.X, e.Y
    if part:
        q = e.poly([(3, 9), (37, 3), (71, 9), (72, 66, 1), (2, 66, 1)]); i, j = np.floor(X / 12), np.floor(Y / 12); sx, sy = (X % 12), (Y % 12); u = (X - 37) / 35
        t = (rnd(i, j, 2) - .5) * 0.20 + 0.10 * np.sin(sx / 12 * pi) * np.sin(sy / 12 * pi) - 0.22 * ((sx < 1) | (sy < 1)) + 0.05 * np.sin(X * 2.9) * np.sin(Y * 2.9) - 0.16 * np.abs(u) ** 3
        e.put(q, MINT, 0.46, soft=1.2, form=0.16, fall=0.08, tex=t.astype(np.float32), edge=1, cast=0.4, folds=[([(18, 20), (14, 40), (18, 62)], 2.0, -0.18), ([(56, 18), (60, 40), (55, 62)], 2.0, -0.18), ([(38, 26), (35, 60)], 1.8, 0.12)])
        for x in range(0, 72, 12):
            for y in range(24, 62, 12):
                if (x / 12 + y / 12) % 2: blossom(e, x + 6, y + 6, 2.0, 0.84, x + y, '#e8a23c')
                else: e.line([(x + 1, y + 2), (x + 1, y + 11)], 0.7, '#e2f5e4', 0.5, q)
        e.put(e.poly([(2, 8), (37, 1.6), (72, 8), (71, 18), (37, 12), (3, 18)]), CREAM, 0.72, soft=1, form=0.2, tex=(0.05 * np.sin(X * 2.9) * np.sin(Y * 2.9) + 0.09 * np.sin(X * .55 + 2 * np.sin(Y * .3))).astype(np.float32), edge=1, cast=0.55)
        e.put(e.rect(1, 63, 72, 9), WOOD, 0.46, soft=0.9, form=0.3, tex=grain(e, False, 2), edge=1, cast=0.5); e.line([(3, 65), (71, 65)], 0.8, '#e0b070', 0.5)
        return e
    e.lies([(2, 98), (72, 98), (74, 106), (4, 110)])
    e.put(e.poly([(4, 40, 1), (4, 14), (12, 6), (28, 6), (37, 2), (46, 6), (62, 6), (70, 14), (70, 40, 1)]), WOOD, 0.44, soft=1.1, form=0.25, tex=grain(e, True, 7), edge=1, cast=0.5); e.line([(8, 15), (14, 9.4), (28, 9), (37, 5), (46, 9), (60, 9.4), (66, 15)], 1, '#e0b070', 0.55)
    e.put(e.poly([(12, 34, 1), (12, 17), (20, 12), (54, 12), (62, 17), (62, 34, 1)]), WOOD, 0.34, soft=0.8, form=-0.2, tex=grain(e, True, 3), edge=0.9, cast=0)
    for dx, r in ((-6, 3.2), (0, 4.8), (6, 3.4)): e.put(e.ell(37 + dx, 20 - r * 0.3, r, r * 0.9), GOLD, 0.56, soft=0.7, form=0.4, edge=0.8, cast=0.35)
    s = e.rect(4, 34, 66, 68); u = (X - 37) / 33; e.put(s, CREAM, 0.64, soft=1.2, form=0.12, tex=(0.05 * np.sin(X * 2.9) * np.sin(Y * 2.9) + 0.07 * e.at(SOFT, X, Y, 8) + 0.13 * np.sin(X * .30 + 2.6 * np.sin(Y * .07 + 1)) * step(50, 74, Y) - 0.12 * np.abs(u) ** 4).astype(np.float32), edge=1, cast=0.4); e.line([(4, 92), (37, 95), (70, 92)], 1, '#8e7a7c', 0.6, s)
    _pillow(e, 11, 63, 31, 19, 2); e.put(e.rect(1, 98, 72, 9), WOOD, 0.46, soft=0.9, form=0.3, tex=grain(e, False, 2), edge=1, cast=0.4); e.line([(3, 100), (71, 100)], 0.8, '#e0b070', 0.5)
    return e


def cot(part):
    """A folding bed, set up in a hurry for whoever is more than the room has beds. 0: frame and pillow, 1: the blanket."""
    e = Easel(74, 112 if not part else 74); X, Y = e.X, e.Y
    if part:
        q = e.poly([(7, 9), (37, 4), (67, 9), (68, 64, 1), (6, 64, 1)]); cloth(e, q, NAVY, 0.46, 3, 0.09, folds=((20, 16, 20, 60, 5, 0.16), (53, 14, 54, 60, 5, 0.16)), cast=0.4); e.wash(e.blot(q, 0.14, 4, 3), '#8aa0d0', 0.22, 0.8, q)
        for y in (22, 50): e.put(e.cut(e.rect(6, y, 62, 4), q, True), LINEN, 0.66, soft=0.5, form=0.05, tex=(0.10 * np.sin(X * 2.9) * np.sin(Y * 2.9)).astype(np.float32), edge=0.3, cast=0)
        e.put(e.poly([(6, 8), (37, 2.4), (68, 8), (67, 16), (37, 11), (7, 16)]), CREAM, 0.72, soft=1, form=0.2, tex=(0.05 * np.sin(X * 2.9) * np.sin(Y * 2.9) + 0.09 * np.sin(X * .55 + 2 * np.sin(Y * .3))).astype(np.float32), edge=1, cast=0.5)
        return e
    e.lies([(4, 98), (70, 98), (72, 106), (6, 110)])
    for x in (8, 66): e.put(e.limb([(x, 40, 2), (74 - x, 104, 2)]), STEEL, 0.44, soft=0.6, form=0.6, edge=1, cast=0.3)        # thin steel legs, crossed
    c = e.poly([(6, 30, 1), (6, 25), (68, 25), (68, 30, 1), (69, 100), (5, 100)]); e.put(c, LINEN, 0.58, soft=1, form=0.12, tex=(0.07 * np.sin(X * 2.9) * np.sin(Y * 2.9) + 0.06 * e.at(SOFT, X, Y, 8) - 0.16 * band((X - 37) / 32, 0, 0.5) * step(40, 70, Y) + 0.05 * np.sin(Y * .5 + np.abs(X - 37) * .1)).astype(np.float32), edge=1, cast=0.4)
    for y in range(32, 100, 8):
        for x in (10, 64): e.line([(x, y), (x + (-4 if x < 37 else 4), y)], 1.4, '#8a6238')                                       # laced to its frame
    for x in (6, 68): e.put(e.limb([(x, 22, 2.4), (x, 102, 2.4)]), STEEL, 0.56, soft=0.6, form=0.6, tex=(0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.4)
    e.put(e.limb([(6, 22, 2.4), (68, 22, 2.4)]), STEEL, 0.60, soft=0.6, form=0.6, edge=1, cast=0.4); [rivet(e, x, 22, GOLD, 0.5, 2) for x in (6, 68)]; _pillow(e, 18, 56, 33, 15, 4)
    return e


def guest_table(_=0):
    """The round-edged table of the room with the guest book open on it, a pen on a chain, a lamp."""
    e = Easel(140, 92); X, Y = e.X, e.Y
    e.lies([(8, 80), (70, 76), (134, 80), (137, 86), (70, 90), (6, 87)])
    for x in (16, 116):
        e.put(e.poly([(x, 44), (x + 9, 44), (x + 7, 82), (x + 2, 82)], False), WOOD, 0.36, soft=1.4, form=0.4, edge=1, cast=0.3)
    e.put(e.rect(12, 46, 116, 16), WOOD, 0.40, soft=1.6, form=0.2, tex=e.boards(Y, X, 16, 2, vary=0.04), edge=1, cast=0.5)
    e.put(e.poly([(6, 24, 1), (10, 18), (130, 18), (134, 24, 1), (137, 46), (130, 50), (10, 50), (3, 46)]), WOOD, 0.60, soft=2, form=0.2, tex=e.boards(Y, X, 8, 5, vary=0.07), edge=1, cast=0.5)
    e.put(e.poly([(30, 24), (110, 24), (116, 44), (24, 44)], False), MINT, 0.62, soft=1, form=0.12, tex=0.04 * e.at(FINE, X, Y, 4), edge=0.9, cast=0.4)
    e.put(e.poly([(40, 22), (100, 22), (105, 43), (35, 43)], False), WINE, 0.44, soft=1, form=0.3, edge=1, cast=0.6)
    for q in (-1, 1):
        e.put(e.poly([(70, 22), (70 + q * 26, 20), (70 + q * 31, 40), (70, 42)], False), PAPER, 0.78 if q < 0 else 0.70, soft=1.6, form=0.24, edge=0.9, cast=0.3)
    scrawl(e, 45, 25, 20, 4, '#3a4a78', 0.85, 4); scrawl(e, 74, 25, 20, 4, '#3a4a78', 0.85, 4, 5)
    e.line([(104, 40), (112, 32), (118, 26)], 2.2, '#2a2030'); e.line([(104, 40), (106, 38)], 1.6, '#f0c860')
    e.put(e.poly([(15, 20), (27, 20), (32, 4), (10, 4)], False), GLOW, 0.74, soft=2, form=0.1, edge=1, cast=0.3); e.put(e.limb([(21, 34, 5), (21, 32, 5)]), GOLD, 0.44, soft=1.4, form=0.5, edge=1, cast=0.4); e.put(e.limb([(21, 31, 2), (21, 20, 1.8)]), GOLD, 0.54, soft=0.8, form=0.5, edge=1)
    return e


def towels(_=0):
    """A stand with a tray: four rolled towels, very white, still steaming."""
    e = Easel(66, 74); X, Y = e.X, e.Y
    e.lies([(8, 64), (34, 61), (60, 64), (62, 69), (32, 72), (7, 69)])
    for x in (13, 47):
        e.put(e.poly([(x, 34), (x + 6, 34), (x + 5, 66), (x + 1, 66)], False), WOOD, 0.40, soft=1.2, form=0.4, edge=1, cast=0.3)
    e.put(e.rect(12, 50, 42, 5), WOOD, 0.36, soft=1, form=0.4, edge=0.9, cast=0.4)
    e.put(e.poly([(5, 28), (61, 28), (63, 40), (3, 40)], False), WOOD, 0.58, soft=1.4, form=0.3, tex=e.boards(Y, X, 6, 4, vary=0.05), edge=1, cast=0.5)
    e.put(e.poly([(9, 24), (57, 24), (60, 36), (6, 36)], False), STEEL, 0.62, soft=1.4, form=0.5, edge=1, cast=0.5)
    for i, (x, y) in enumerate(((17, 27), (31, 27), (45, 27), (31, 17))):
        e.put(e.poly([(x - 7, y - 5), (x + 7, y - 5), (x + 8, y), (x + 7, y + 5), (x - 7, y + 5), (x - 8, y)]), CREAM, 0.84, soft=2.4, form=0.5, edge=1, cast=0.5); e.line([(x + 5, y - 3), (x + 2.6, y), (x + 5, y + 2.6)], 1, '#c0ada0', 0.9); e.line([(x - 5, y + 3), (x + 1, y + 3)], 1.2, '#7dbfa4', 0.9)
    e.put(e.ell(12, 16, 3, 2.4), CREAM, 0.9, soft=0.8, form=0.3, edge=0.9)      # a sprig of white blossom
    for a in range(5):
        e.put(e.ell(16 + 3 * cos(a * 1.26), 14 + 2.6 * sin(a * 1.26), 1.7, 1.6), CREAM, 0.92, soft=0.6, edge=0.7, cast=0.1)
    return e


def plant(dead):
    """A rubber tree in a glazed pot; after the tea its leaves hang like wet paper."""
    e = Easel(80, 104); X, Y = e.X, e.Y; e.lies([(16, 92), (42, 88), (68, 92), (68, 99), (40, 102), (14, 98)])
    m = _pot(e, 40, 66, 97, 22, 14, TEAL, 0.46, 2); e.line([(20, 79), (40, 82), (60, 79)], 1.6, '#e8c884', 0.9, m)
    e.put(e.ell(40, 62, 21, 3.6), EARTH, 0.26, soft=0.9, tex=(0.2 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0.9, cast=0)
    G = Ramp('12261f 1c4a34 2f7440 54a050 90cc6c d2eea4') if not dead else Ramp('2a2420 4c4030 746240 988252 b8a470 d6c89a')
    trunk(e, [(41, 26, 1.8), (38, 44, 2.4), (40, 63, 3)], 0.44, 3, 2)
    L = ((40, 24, 40, 2), (39, 34, 12, 16), (41, 32, 68, 14), (38, 44, 6, 34), (41, 42, 74, 32), (39, 52, 12, 52), (41, 52, 70, 52)) if not dead else ((40, 28, 52, 40), (39, 34, 20, 54), (41, 36, 62, 58), (38, 44, 12, 68), (41, 46, 70, 72), (39, 54, 26, 80), (41, 54, 58, 82))
    for i, (x0, y0, x1, y1) in enumerate(L):
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2 - (5 if not dead else -1); w = 7.4 if not dead else 5; n = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** .5; dx, dy = (x1 - x0) / n, (y1 - y0) / n
        bend = (0 if x0 == x1 else 5 if not dead else -1); a = (X - x0) * dx + (Y - y0) * dy; s = (X - x0) * -dy + (Y - y0) * dx; mid = -bend * dx * np.sin(np.clip(a / n, 0, 1) * pi); d = s - mid                            # across the leaf, from its middle vein
        side = np.where(d * (dx if abs(dx) > .2 else 1) < 0, 0.11, -0.13) if not dead else 0.05 * np.sign(d); veins = np.sin((a - np.abs(d) * 1.1) * 1.5) > 0.72
        e.put(e.limb([(x0, y0, 1.2), (mx, my, w), (x1, y1, 0.8)]), G, 0.50 - 0.025 * i, soft=0.9, form=0.16, tex=(side - 0.10 * veins * (np.abs(d) < w * .8) + 0.05 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.55)
        e.line([(x0, y0), (mx, my), (x1, y1)], 0.9, '#c8ec98' if not dead else '#d6c89a', 0.75)
    return e


def luggage(n=4):
    """Strange cases with well-known names on the tags, one for everybody in the party: four side by side, the rest piled on them."""
    o = 0 if n <= 4 else 22 if n < 7 else 50
    e = Easel(200, 84 + o); X, Y = e.X, e.Y
    e.lies([(4, 72 + o), (100, 68 + o), (196, 72 + o), (197, 79 + o), (100, 82 + o), (3, 79 + o)])
    def tag(x, y, r):
        e.line([(x, y - 8), (x + 1, y)], 1, '#e8dcc0'); e.spin(x, y, r); e.put(e.poly([(x - 5, y + 2), (x, y - 1), (x + 5, y + 2), (x + 5, y + 15), (x - 5, y + 15)], False), OCHRE, 0.74, soft=0.5, form=0.1, tex=(0.06 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.5); e.px(x, y + 2, '#3a2016'); e.line([(x - 3, y + 6), (x + 3, y + 6)], 1, '#5a3622'); e.line([(x - 3, y + 9), (x + 2, y + 9)], 1, '#5a3622'); e.spin()
    _case(e, 8, 34 + o, 58, 42, BRICK, 0.46, seed=1); _case(e, 74, 28 + o, 50, 48, NAVY, 0.52, seed=2); _case(e, 132, 38 + o, 60, 38, OCHRE, 0.44, LEATH, 3); _case(e, 84, 6 + o, 44, 24, MINT, 0.46, LEATH, 4)
    more = ((14, 5 + o, 46, 27, TEAL), (138, 10 + o, 50, 26, WINE), (86, o - 20, 38, 24, OCHRE), (18, o - 20, 38, 23, PLUM))[:max(0, n - 4)]
    for i, q in enumerate(more): _case(e, *q, 0.46, LEATH if q[4] is OCHRE else GOLD, 5 + i)
    tag(42, 36 + o, 8); tag(104, 34 + o, -8); tag(164, 42 + o, 6); tag(112, 10 + o, -6)
    for k, (x, y, w, h, _) in enumerate(more): tag(x + w * 0.52, y + 5, (6, -6)[k % 2])
    return e


def tea(n=4):
    """A tray with one cup for everybody in the room."""
    w = 62 + (n - 4) * 11; m = w / 2
    e = Easel(w, 36); X, Y = e.X, e.Y
    e.lies([(4, 26), (m, 23), (w - 4, 26), (w - 3, 31), (m - 1, 34), (3, 31)])
    e.put(e.ell(m, 23, m - 4, 8.6), WOOD, 0.36, soft=1.6, form=0.3, edge=1, cast=0.3); e.put(e.ell(m, 21, m - 7, 6.6), WOOD, 0.60, soft=1, form=-0.2, tex=e.boards(Y, X, 4, 2, vary=0.05), edge=0.9, cast=0)
    for x, y in ((16, 17), (27, 20), (38, 20), (48, 17)) if n == 4 else [(16 + i * 11, 17 if i in (0, n - 1) else 20) for i in range(n)]:
        e.put(e.poly([(x - 5, y - 6, 1), (x + 5, y - 6, 1), (x + 3.6, y + 2), (x, y + 3.4), (x - 3.6, y + 2)]), CREAM, 0.78, soft=1.6, form=0.5, edge=1, cast=0.4); e.put(e.ell(x, y - 6, 4.6, 1.7), Ramp('3a2016 70421c a86a28 cf9a3e e8c868 f8eaa8'), 0.5, soft=0.6, edge=0.9, cast=0); e.line([(x - 3, y - 1), (x + 3, y - 1)], 1, '#63b4e4', 0.9)
    return e


# ---- What one can rummage through: each of them shut, and after somebody has been at it.
def _box(e, x, y, w, h, l=0.44, seed=0, ramp=WOOD):
    """The front of a piece of furniture, a little top to it, short feet."""
    X, Y = e.X, e.Y
    for q in (x + 3, x + w - 9):
        e.put(e.rect(q, y + h - 1, 6, 6), ramp, 0.28, soft=0.8, form=0.4, edge=1, cast=0.3)
    e.put(e.rect(x, y, w, h), ramp, l, soft=1.8, form=0.14, fall=0.10, tex=e.boards(X, Y, 13, 3 + seed, vary=0.07), edge=1, cast=0.4)
    e.put(e.poly([(x + 3, y - 9), (x + w - 3, y - 9), (x + w + 2, y + 2), (x - 2, y + 2)], False), ramp, l + 0.18, soft=1.2, form=0.14, tex=e.boards(Y, X, 5, 2 + seed, vary=0.06), edge=1, cast=0.5)


def _knob(e, x, y, r=1.9):
    e.put(e.ell(x, y, r, r), GOLD, 0.62, soft=0.7, form=0.6, edge=0.95, cast=0.5)


def wardrobe(open_):
    """Two doors as tall as a hat; open: a rail, two hangers, a spare blanket up on the shelf."""
    e = Easel(96, 120); X, Y = e.X, e.Y
    e.lies([(10, 108), (48, 104), (86, 108), (88, 114), (48, 118), (8, 114)])
    for q in (13, 77):
        e.put(e.rect(q, 104, 7, 8), WOOD, 0.26, soft=0.8, form=0.4, edge=1, cast=0.3)
    e.put(e.rect(10, 14, 76, 92), WOOD, 0.40, soft=1.8, form=0.14, tex=e.boards(X, Y, 15, 4, vary=0.06), edge=1, cast=0.4)
    e.put(e.poly([(9, 5), (48, 2), (87, 5), (90, 15), (6, 15)]), WOOD, 0.60, soft=1.6, form=0.3, tex=e.boards(Y, X, 6, 6, vary=0.05), edge=1, cast=0.6)
    for dx, r in ((-6, 2.4), (0, 3.4), (6, 2.6)):
        e.wash(e.ell(48 + dx, 9.6 - r * 0.3, r, r * 0.8), '#f0c86a', 0.9, 0.3)
    if not open_:
        for x in (15, 49):
            e.put(e.rect(x, 20, 32, 82), WOOD, 0.52, soft=1.4, form=0.2, tex=e.boards(X, Y, 11, 7 + x, vary=0.05), edge=1, cast=0.4)
            for y, h in ((25, 34), (64, 33)):
                e.put(e.rect(x + 5, y, 22, h), WOOD, 0.42, soft=1.2, form=-0.3, edge=0.8, cast=0)
        _knob(e, 44, 62, 2.4); _knob(e, 52, 62, 2.4)
        return e
    hole = e.rect(15, 20, 66, 82); e.put(hole, SOOT, 0.12, soft=5, form=0, fall=-0.1, edge=0.9, cast=0)
    e.put(e.rect(15, 36, 66, 4), WOOD, 0.46, soft=0.8, form=0.4, edge=0.9, cast=0.5)
    e.put(e.poly([(22, 26), (50, 25), (54, 30), (52, 36), (20, 36), (19, 30)]), ROSE, 0.54, soft=2, form=0.44, edge=1, cast=0.4); e.line([(20, 31), (53, 30.6)], 1.1, '#fbe0cc', 0.8)
    e.put(e.limb([(16, 45, 1.5), (80, 45, 1.5)]), STEEL, 0.64, soft=0.6, form=0.6, edge=0.95, cast=0.4)
    for x, r in ((36, 5), (60, -7)):
        e.spin(x, 45, r); e.line([(x, 45), (x + 1.6, 49), (x, 52)], 1.4, '#d6d9e2'); e.line([(x, 52), (x - 11, 59), (x + 11, 59), (x, 52)], 1.9, '#c98a4e'); e.spin()
    e.put(e.poly([(56, 92), (76, 90), (78, 101), (55, 102)]), CREAM, 0.6, soft=1.6, form=0.4, edge=0.95, cast=0.4)     # one hotel slipper box, open
    for q in (-1, 1):                                                                                     # the doors, thrown open
        x0, x1 = (15, 3) if q < 0 else (81, 93)
        e.put(e.poly([(x0, 20), (x1, 26), (x1, 110), (x0, 102)], False), WOOD, 0.50 if q < 0 else 0.36, soft=1.2, form=0.2, tex=e.boards(X, Y, 6, 9, vary=0.05), edge=1, cast=0.3)
    return e


def nightstand(k, lamp=True):
    """A small chest beside a bed: a lamp or a jug on it, one drawer, one door. 0: shut, 1: open, 2: shut and the lamp out."""
    open_ = k == 1
    e = Easel(56, 80); X, Y = e.X, e.Y
    e.lies([(6, 70), (28, 67), (50, 70), (52, 75), (28, 78), (4, 75)])
    _box(e, 7, 38, 42, 32, 0.44)
    if open_:
        e.put(e.rect(11, 42, 34, 10), SOOT, 0.10, soft=1.4, form=0, edge=0.9, cast=0)
        e.put(e.poly([(9, 48), (47, 48), (49, 59), (7, 59)], False), WOOD, 0.56, soft=1.2, form=0.3, tex=e.boards(Y, X, 11, 5, vary=0.04), edge=1, cast=0.7); _knob(e, 28, 54)
        e.put(e.poly([(16, 43), (28, 42), (29, 48), (15, 48)]), PAPER, 0.76, soft=0.8, edge=0.8, cast=0.2); e.line([(18, 45), (26, 44.6)], 0.8, '#5a3622')
        e.put(e.rect(13, 61, 30, 7), WOOD, 0.36, soft=1, form=-0.2, edge=0.8, cast=0)
    else:
        e.put(e.rect(11, 42, 34, 10), WOOD, 0.54, soft=1.2, form=0.26, edge=1, cast=0.4); _knob(e, 28, 47)
        e.put(e.rect(11, 55, 34, 13), WOOD, 0.50, soft=1.2, form=0.26, edge=1, cast=0.4); _knob(e, 40, 61, 1.6)
    if lamp:
        e.put(e.ell(28, 34, 7, 2.6), GOLD, 0.44, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.limb([(28, 34, 2.2), (28, 20, 1.8)]), GOLD, 0.54, soft=0.8, form=0.5, edge=1); e.put(e.poly([(18, 22), (38, 22), (34, 6), (22, 6)], False), CREAM if k else GLOW, 0.52 if k else 0.70, soft=2, form=0.14, edge=1, cast=0.3); e.line([(19, 19.6), (37, 19.6)], 1.3, '#c8863a', 0.8)
    else:
        e.put(e.poly([(20, 34), (18, 24), (22, 15), (32, 15), (37, 24), (35, 34)]), CREAM, 0.72, soft=2, form=0.5, edge=1, cast=0.4); e.line([(37, 19), (42, 22), (36, 29)], 2.2, '#c0ada0'); e.line([(20, 25), (36, 25)], 1.6, '#4f9384', 0.9); e.put(e.ell(27, 15, 5.4, 1.8), SKY, 0.6, soft=0.8, edge=0.9, cast=0)
    return e


def fridge(open_):
    """A small round-shouldered ice box that hums."""
    e = Easel(64, 88); X, Y = e.X, e.Y; e.lies([(8, 78), (30, 75), (54, 78), (56, 83), (30, 86), (6, 83)]); u = across(e, 8, 50)
    enamel(e, e.poly([(8, 16), (14, 8), (44, 8), (50, 16), (50, 80, 1), (8, 80, 1)]), CREAM, 0.62, u, 0.22, 0.2, 0.7, 3, 0.10)
    if not open_:
        for p, s in ((e.poly([(11, 19), (16, 12), (42, 12), (47, 19), (47, 32, 1), (11, 32, 1)]), 5), (e.rect(11, 35, 36, 40), 6)): enamel(e, p, MINT, 0.52, u, 0.28, 0.14, 0.8, s, 0.20, foot=0.4, cast=0.45)
        for y, h in ((22, 7), (40, 12)): casting(e, e.rect(13.4, y - 1, 4.8, h + 2), 0.44, STEEL, seed=y); e.put(e.rect(14, y, 3.2, h), STEEL, 0.66, soft=0.5, form=0.6, edge=1, cast=0.5); e.px(14, y + 1, '#ffffff', 1, 3)
        e.put(e.rect(29, 18, 14, 4.6), STEEL, 0.56, soft=0.5, form=0.4, edge=1, cast=0.3); e.line([(31, 20.4), (41, 20.4)], 0.9, '#3a4a5a'); e.put(e.rect(28, 42, 11, 9), PAPER, 0.8, soft=0.4, form=0.05, edge=0.9, cast=0.3); e.line([(30, 45), (37, 45)], 0.8, '#5a4a6a'); e.line([(30, 48), (35, 48)], 0.8, '#5a4a6a'); e.put(e.ell(33.4, 42, 1.3, 1.3), REDP, 0.6, soft=0.4, form=0.5, edge=0.9, cast=0.3)
        return e
    e.put(e.rect(12, 14, 34, 62), STEEL, 0.70, soft=3, form=-0.3, tex=(0.03 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0); e.wash(e.rect(12, 14, 34, 20), '#ffffff', 0.5, 5)
    for y in (32, 50):
        for x in range(14, 46, 4): e.line([(x, y - 2), (x, y)], 0.8, '#7c8ea2', 0.6)
        e.put(e.rect(12, y, 34, 2.4), STEEL, 0.5, soft=0.6, form=0.4, edge=0.9, cast=0.4)
    jarred(e, 21.5, 32, 9, 14, CREAM, 0.84, REDP, 2, 0.7, False); e.put(e.ell(35, 28, 5, 4), OCHRE, 0.54, soft=1, form=0.4, tex=(0.08 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.4); e.line([(33, 26), (36, 28)], 0.9, '#7a4a1e'); e.put(e.ell(24, 47, 4.6, 3.4), BRICK, 0.5, soft=0.9, form=0.4, tex=(0.08 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.4)
    m = e.poly([(47, 12), (60, 18), (60, 86), (47, 78)], False); enamel(e, m, MINT, 0.40, None, chips=0.14, rust=0.7, seed=4); e.put(e.poly([(49, 38), (58, 41), (58, 46), (49, 43)], False), CREAM, 0.62, soft=0.5, form=0.2, edge=1, cast=0.35)
    return e


def basket(open_):
    """The laundry of the hotel in a wicker basket; open: half of it lies on the floor."""
    e = Easel(74, 66); X, Y = e.X, e.Y
    e.lies([(10, 54), (38, 51), (62, 54), (66, 60), (36, 64), (8, 60)])
    if open_:
        e.put(e.poly([(4, 56), (10, 49), (20, 51), (26, 57), (18, 62), (6, 61)]), ROSE, 0.60, soft=1.8, form=0.4, edge=1, cast=0.4); e.put(e.poly([(54, 58), (62, 51), (71, 54), (70, 61), (58, 63)]), CREAM, 0.78, soft=1.8, form=0.4, edge=1, cast=0.4)
    e.put(e.poly([(15, 24, 1), (59, 24, 1), (56, 44), (52, 57), (22, 57), (18, 44)]), STRAW, 0.48, soft=2.6, form=0.4, tex=(0.10 * np.sign(np.sin(X * 0.9) * np.sin(Y * 1.1))).astype(np.float32), edge=1, cast=0.4)
    if open_:
        e.put(e.ell(37, 24, 21, 6), SOOT, 0.14, soft=1.6, form=0, edge=0.9, cast=0); e.put(e.poly([(22, 25), (30, 20), (42, 22), (48, 27), (36, 29)]), SKY, 0.60, soft=1.6, form=0.4, edge=0.95, cast=0.3)
    else:
        for (x, y, w, h), R, l in (((18, 10, 24, 17), CREAM, 0.80), ((34, 7, 22, 19), SKY, 0.62), ((25, 4, 20, 15), ROSE, 0.62)):
            e.put(e.poly([(x, y + h * .6), (x + w * .3, y), (x + w * .8, y + 1), (x + w, y + h * .6), (x + w * .7, y + h), (x + w * .2, y + h)]), R, l, soft=2.4, form=0.44, edge=1, cast=0.5)
    e.put(e.limb([(14, 25, 2.6), (37, 29, 2.8), (60, 25, 2.6)]), STRAW, 0.60, soft=1, form=0.5, tex=(0.14 * np.sign(np.sin(X * 1.1))).astype(np.float32), edge=1, cast=0.5)
    for x in (12, 62):
        e.put(e.limb([(x, 32, 1.7), (x + (3 if x > 30 else -3), 38, 1.8), (x, 43, 1.7)]), STRAW, 0.44, soft=0.8, form=0.4, edge=0.95, cast=0.3)
    return e


def bin_(open_):
    """A tin for waste paper; after: on its side, and what was in it."""
    e = Easel(58, 52); X, Y = e.X, e.Y
    if not open_:
        e.lies([(14, 41), (29, 39), (43, 41), (45, 46), (29, 49), (13, 46)])
        for x, y, r in ((23, 11, 5), (33, 9, 5.4), (38, 14, 4)):
            e.put(e.poly([(x - r, y), (x - r * .3, y - r), (x + r * .8, y - r * .6), (x + r, y + r * .5), (x, y + r), (x - r * .8, y + r * .7)]), PAPER, 0.80, soft=1, form=0.4, edge=1, cast=0.4)
        e.put(e.poly([(15, 15, 1), (43, 15, 1), (40, 45), (18, 45)]), TEAL, 0.50, soft=2, form=0.46, edge=1, cast=0.4); e.put(e.limb([(14.6, 15.4, 1.7), (29, 18, 1.8), (43.4, 15.4, 1.7)]), TEAL, 0.72, soft=0.8, form=0.5, edge=1, cast=0.4); e.line([(17, 33), (29, 35), (41, 33)], 1.7, '#e8c884', 0.9)
        return e
    e.lies([(6, 40), (28, 37), (50, 40), (54, 45), (28, 49), (4, 45)])
    e.put(e.poly([(4, 24), (30, 16), (36, 40), (10, 44)]), TEAL, 0.48, soft=2, form=0.46, edge=1, cast=0.4); e.put(e.ell(33, 28, 5.6, 12.6), SOOT, 0.10, soft=1, form=0, edge=1, cast=0); e.line([(17, 21), (21, 42)], 1.6, '#e8c884', 0.9)
    for x, y, r in ((42, 40, 5), (51, 33, 4), (47, 45, 3.6)):
        e.put(e.poly([(x - r, y), (x - r * .3, y - r), (x + r * .8, y - r * .6), (x + r, y + r * .5), (x, y + r), (x - r * .8, y + r * .7)]), PAPER, 0.80, soft=1, form=0.4, edge=1, cast=0.5)
    return e


def bed_low(_=0):
    """What sticks out from under a bed once somebody has pulled at it: one odd slipper, a dust ball."""
    e = Easel(48, 24)
    e.put(e.poly([(6, 14), (12, 8), (22, 9), (25, 14), (20, 18), (9, 18)]), ROSE, 0.56, soft=1.6, form=0.4, edge=1, cast=0.4); e.put(e.poly([(13, 9), (21, 10), (20, 16), (13, 16)]), ROSE, 0.72, soft=1, form=0.3, edge=0.8, cast=0.2)
    e.put(e.ell(36, 15, 5, 3.6), STONEG, 0.56, soft=1.6, form=0.3, edge=0.9, cast=0.3)
    return e


def bar_down(_=0):
    """The iron bar on the tiles of the corridor, flat at one end, with the rust one has seen on it close up."""
    e = Easel(60, 26); u = lambda a, v: (30 + a * .955 + v * .29, 13 - a * .29 + v * .955)
    e.put(e.poly([u(-26, -2.6), u(-26, 2.6), u(16, 2.6), u(21, 4.4), u(27, 3.6), u(27, -3.6), u(21, -4.4), u(16, -2.6)]), STEEL, 0.62, soft=0.8, form=0.3, edge=1.1, cast=0.6)
    e.line([u(-24, -1.0), u(15, -1.0), u(25, -1.6)], 1.2, '#eef4fa')
    for a, r in ((-17, 1.7), (-5, 1.3), (9, 1.5)): e.put(e.ell(*u(a, 1), r, r * .7), BRICK, 0.5, soft=0.4, form=0.1)
    return e


# ==== Chuyến 07 ==============================================================================================
DUSK = Ramp('2a1c50 5a3a80 a8567c ea8a5a ffc46a fff0b0')         # the sky at six in the evening, always
SEAT = Ramp('1c1e44 2e3a78 4a62aa 7290cc a4c0e4 dcecf6')


def cabin_wall(k):
    """One seat row of the plane's side: a round window with the same sunset in it, a locker above, a strip of light."""
    e = Easel(192, 112); X, Y = e.X, e.Y; w = e.rect(0, 0, 192, 112); d = X % 96
    e.put(w, HULL, 0.62, soft=1, form=0, fall=0.10, tex=(0.03 * e.at(FINE, X * .4, Y, 3) + 0.04 * e.at(SOFT, X, Y, 20) + 0.05 * (Y < 84) - 0.28 * (np.abs(Y - 85) < .6) + 0.14 * (np.abs(Y - 86.2) < .6)).astype(np.float32), edge=0, cast=0)
    e.put(e.rect(0, 0, 192, 28), HULL, 0.44, soft=1.6, form=0.2, edge=1, cast=0.6)                 # lockers
    for x in (4, 100):
        l = e.put(e.poly([(x, 4), (x + 88, 4), (x + 88, 20), (x + 84, 25), (x + 4, 25), (x, 20)], False), HULL, 0.66, soft=0.9, form=0.22, tex=(0.20 * band(Y, 7, 3) - 0.18 * step(17, 25, Y) + 0.04 * e.at(FINE, X * .4, Y, 3)).astype(np.float32), edge=1, cast=0.4); scratch(e, l, 3, x, '#4c5a72', 0.4); e.put(e.rect(x + 35, 17, 18, 5.4), STEEL, 0.32, soft=0.5, form=0.4, edge=1, cast=0); e.put(e.rect(x + 37, 18.4, 14, 2.4), STEEL, 0.66, soft=0.4, form=0.4, edge=0.8, cast=0.2); write(e, x + 12, 13, '%d%s' % (1 + (x > 50), 'AB'[k % 2]), 6.4, '#4c5a72', 0.9)
    e.put(e.rect(0, 28, 192, 5), CREAM, 0.86, soft=0.6, form=0.1, edge=0.5, cast=0); e.wash(e.rect(0, 29, 192, 3), '#fff3c0', 0.9, 0.6); e.wash(e.rect(0, 33, 192, 10), '#fff0c0', 0.28, 4)
    for x in (0, 96, 191):                                                                      # frames of the hull, rivets
        e.line([(x, 33), (x, 92)], 2, '#5f7088'); e.line([(x + 1.8, 33), (x + 1.8, 92)], 1, '#fafdf8', 0.8)
        for y in range(38, 84, 7): e.put(e.ell(x + 5, y, 1.1, 1.1), STEEL, 0.62, soft=0.4, form=0.4, edge=0.7, cast=0.25)
    for x in (48, 144):
        r = np.hypot((X - x) / 21, (Y - 60) / 23); a = np.arctan2(Y - 60, X - x); e.put(e.ell(x, 60, 21, 23), HULL, 0.66, soft=0.9, form=0.1, tex=(0.24 * np.cos(a + 2.2) * step(.72, .95, r) - 0.24 * np.cos(a + 2.2) * step(.95, .78, r)).astype(np.float32), edge=1, cast=0.45); [e.px(x + 18.4 * cos(t), 60 + 20.4 * sin(t), '#5f7088') for t in (i * pi / 4 + .4 for i in range(8))]
        m = e.put(e.ell(x, 60, 15, 17), DUSK, 0.52, soft=1, form=0, tex=e.slope(42, 78, -0.40, 0.42), edge=1, cast=0)
        e.wash(e.rect(x - 15, 68, 30, 12), '#5a3a80', 0.6, 0.4, m); e.wash(e.ell(x + 3, 67, 5, 5), '#fff6cc', 1, 0.6, m); e.wash(e.rect(x - 15, 68.4, 30, 12), '#6a4488', 0.75, 0.2, m)
        for i in range(3): e.line([(x - 4 + i * 2, 71 + i * 2.6), (x + 9 - i * 2, 71 + i * 2.6)], 1.1, '#ffc46a', 0.9, m)
        e.wash(e.ell(x, 40, 17, 8), '#1a1030', 0.5, 2.4, m); e.put(e.poly([(x - 15, 43), (x + 15, 43), (x + 14, 50 + (k * 5)), (x - 14, 50 + (k * 5))], False), CREAM, 0.68, soft=0.7, form=0.2, tex=(0.10 * np.sin(Y * 2.1)).astype(np.float32), edge=1, cast=0.5, clip=m); e.put(e.rect(x - 4, 48 + k * 5, 8, 2), CREAM, 0.5, soft=0.4, edge=0.8, cast=0, clip=m)
        e.wash(e.poly([(x - 13, 74), (x - 3, 50 + k * 5), (x + 1, 50 + k * 5), (x - 9, 77)], False), '#ffffff', 0.30, 0.3, m)
    for x in (22, 118):                                                                          # what the wall is made of near the knees: a vent, scuffs
        for j in range(3): e.line([(x - 12, 88 + j * 1.6), (x - 2, 88 + j * 1.6)], 0.7, '#4c5a72', 0.0)
    b = e.rect(0, 92, 192, 20); e.put(b, HULL, 0.36, soft=0.9, form=0.16, tex=(0.07 * e.at(FINE, X, Y, 3) + 0.05 * e.at(SOFT, X, Y, 9) + 0.07 * (np.sin(X * 1.6) > 0.7)).astype(np.float32), edge=1, cast=0.5); e.line([(0, 97), (192, 97)], 2.4, '#8a3a52'); e.line([(0, 96.4), (192, 96.4)], 0.9, '#e48a8a')
    for x in range(8, 192, 24): e.put(e.ell(x, 106, 1.4, 1.4), STEEL, 0.6, soft=0.4, form=0.4, edge=0.9, cast=0.3)
    scratch(e, b, 12, k + 5, '#aebfc8', 0.4)
    return e


def seat(who):
    """From the side: everybody looks at the cockpit, which is to the right. 0 empty. 6: only what is nearer than whoever
    sits (the shell of the seat, which hides the legs). The guests asleep in it come from dang/ghe.py (build.py: thing)."""
    e = Easel(74, 80); X, Y = e.X, e.Y; w = (0.055 * np.sin(X * 2.9) * np.sin(Y * 2.9) + 0.05 * e.at(SOFT, X, Y, 6)).astype(np.float32)
    if who != 6:
        e.lies([(8, 73), (36, 69), (64, 73), (68, 77), (36, 79), (5, 77)])
        casting(e, e.poly([(24, 64, 1), (52, 64, 1), (48, 76, 1), (28, 76, 1)]), 0.40, STEEL, seed=2, worn=0.3); rivet(e, 30, 74); rivet(e, 46, 74)
        e.put(e.limb([(33, 37, 2.6), (54, 37, 2.6)]), STEEL, 0.34, soft=0.8, form=0.5, edge=1, cast=0.3)                             # the arm on the far side
        e.put(e.poly([(6, 14), (9, 5), (17, 2), (24, 5), (27, 13), (35, 52), (30, 62), (17, 64), (12, 56)]), SEAT, 0.34, soft=1.6, form=0.26, tex=w, edge=1, cast=0.4); e.line([(11, 14), (18, 54)], 0.9, '#a4c0e4', 0.45); e.line([(8.6, 15), (15, 56)], 0.8, '#14163a', 0.5)
        b = e.poly([(20, 21), (27, 19), (35, 51), (27, 54)]); s = (X - 20) * -.24 + (Y - 20) * .97; e.put(b, SEAT, 0.56, soft=0.9, form=0.16, tex=(w + 0.13 * np.sin(s / 8.4 * 2 * pi)).astype(np.float32), edge=1, cast=0.25)                  # where one leans: quilted in four
        h = e.poly([(15, 7), (22, 4), (27, 9), (29, 20), (21, 23), (17, 18)]); cloth(e, h, CREAM, 0.72, 2, 0.05, folds=((20, 8, 24, 20, 3, 0.12),), cast=0.45); e.line([(21, 21.4), (28, 18.6)], 0.9, '#c25a6c', 0.9, h)
        c = e.poly([(20, 50), (54, 47), (62, 51), (62, 60), (22, 63)]); e.put(c, SEAT, 0.56, soft=1.1, form=0.2, tex=(w - 0.16 * np.exp(-((X - 40) / 9) ** 2 - ((Y - 51) / 3) ** 2)).astype(np.float32), edge=1, cast=0.5); e.line([(22, 54), (60, 51.4)], 0.9, '#dcecf6', 0.5, c)
        if who == 0:
            e.put(e.limb([(37, 50, 1.6), (45, 48.6, 1.6), (52, 51, 1.6)]), LINEN, 0.56, soft=0.5, form=0.3, tex=(0.2 * np.sign(np.sin(X * 2.4))).astype(np.float32), edge=1, cast=0.35); e.put(e.rect(42, 46.2, 6.4, 5), STEEL, 0.64, soft=0.6, form=0.5, edge=1, cast=0.4); e.px(44, 48, '#2a3044', 2, 1)   # the belt, open
    shell = e.poly([(14, 56), (17, 47), (26, 43), (54, 43), (62, 48), (64, 60), (59, 69), (22, 69), (15, 64)])
    e.put(shell, SEAT, 0.38, soft=1.5, form=0.26, tex=(0.06 * e.at(FINE, X, Y, 3) - 0.10 * step(56, 69, Y)).astype(np.float32), edge=1, cast=0.5); scratch(e, shell, 4, 3, '#a4c0e4', 0.4)
    p = e.poly([(21, 57), (24, 51), (53, 51), (57, 55), (57, 60), (54, 64), (26, 64), (21, 61)]); e.put(p, SEAT, 0.52, soft=0.9, form=0.14, tex=w, edge=1, cast=0.2); e.line([(24, 57), (26.4, 53.4), (52, 53.4), (54.8, 56), (54.8, 59.6), (52.6, 61.8), (27, 61.8), (24, 60), (24, 57)], 0.8, '#1c1e44', 0.55, p)
    e.put(e.limb([(25, 41.5, 3.3), (56, 41.5, 3.3)]), SOOT, 0.42, soft=0.9, form=0.1, tex=(e.round_(np.clip((Y - 41.5) / 3.3, -1, 1), 0.36) + 0.06 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.55); e.put(e.rect(47, 39.6, 7, 2.6), STEEL, 0.6, soft=0.4, form=0.4, edge=0.9, cast=0)        # its arm: worn rubber, the lid of an ashtray
    return e


def hatch(open_):
    """The back door of the plane: a wheel and a sign nobody follows, or the evening itself and a great deal of wind."""
    e = Easel(96, 116); X, Y = e.X, e.Y; _stripes(e, e.poly([(6, 116, 1), (6, 22), (14, 8), (30, 3), (66, 3), (82, 8), (90, 22), (90, 116, 1)]), 2)
    m = e.poly([(16, 116, 1), (16, 27), (22, 16), (34, 12), (62, 12), (74, 16), (80, 27), (80, 116, 1)])
    if open_:
        e.put(m, DUSK, 0.5, soft=1, form=0, tex=e.slope(10, 116, -0.44, 0.46), edge=1, cast=0)
        for x, y, r in ((30, 84, 11), (46, 90, 13), (66, 82, 10), (22, 98, 12), (76, 100, 12), (50, 106, 15)): e.wash(e.ell(x, y, r * 1.5, r * 0.7), '#fff0d0', 0.85, 0.5, m)
        e.wash(e.ell(60, 58, 9, 9), '#fff8dc', 1, 0.8, m)
        e.wash(e.poly([(28, 112), (40, 104), (58, 105), (70, 113), (60, 118), (34, 118)]), '#2a6a4a', 0.95, 0.4, m); e.wash(e.poly([(28, 112), (40, 108), (58, 109), (70, 113)]), '#f0d890', 0.7, 0.4, m)
        return e
    alu(e, m, 0.54, 3, 400, HULL, more=0.10 * np.clip((60 - Y) / 60, -1, 1) + 0.14 * band(X - Y * .4, 6, 6)); flaked(e, m, 0.10, 5, STEEL, 0.44, 4, 3); scratch(e, m, 6, 3, '#4c5a72', 0.45)
    rivets_ = [(20.4, y) for y in range(32, 114, 9)] + [(75.6, y) for y in range(32, 114, 9)] + [(x, 15.6) for x in range(36, 64, 8)]; [rivet(e, x, y, r=1.1) for x, y in rivets_]
    a = np.arctan2(Y - 40, X - 48); e.put(e.ell(48, 40, 13, 14), HULL, 0.54, soft=0.8, form=0.1, tex=(0.26 * np.cos(a + 2.2)).astype(np.float32), edge=1, cast=0.5); [rivet(e, 48 + 11 * cos(t), 40 + 12 * sin(t), r=1) for t in (i * pi / 4 for i in range(8))]; q = e.put(e.ell(48, 40, 8.6, 9.6), DUSK, 0.5, soft=1, form=0, tex=e.slope(30, 50, -0.3, 0.4), edge=1, cast=0); e.wash(e.poly([(41, 46), (48, 30), (51, 30), (44, 49)], False), '#ffffff', 0.4, 0.3, q)
    s = enamel(e, e.rect(22, 62, 52, 14), REDP, 0.48, chips=0.2, rust=0.5, seed=7); write(e, 48, 69.6, 'CỬA SAU', 10, '#fff3dc')
    e.wash(e.ell(50, 97, 14, 12), '#1a2030', 0.45, 1.6, m); r = np.hypot((X - 48) / 13, (Y - 94) / 11)
    for a_ in (0, 60, 120): c, s_ = cos(radians(a_)), sin(radians(a_)); e.put(e.limb([(48 - 12 * c, 94 - 10 * s_, 1.7), (48 + 12 * c, 94 + 10 * s_, 1.7)]), REDP, 0.46, soft=0.6, form=0.5, edge=1, cast=0.4)
    w = e.mask((r < 1.14) & (r > 0.80)); e.put(w, REDP, 0.50, soft=0.8, form=0.5, tex=(0.14 * np.cos(np.arctan2(Y - 94, X - 48) + 2.2)).astype(np.float32), edge=1, cast=0.5); e.put(e.blot(w, 0.16, 3, 4), STEEL, 0.56, soft=0.4, edge=0.3, cast=0); rivet(e, 48, 94, STEEL, 0.6, 2.8)
    return e


def lever(down):
    """One of the two handles of the back door: a striped plate, a slot, a red grip as large as a head."""
    e = Easel(50, 84); X, Y = e.X, e.Y; e.lies([(4, 78), (25, 75), (46, 78), (46, 82), (4, 82)]); _stripes(e, e.poly([(6, 30, 1), (44, 30, 1), (47, 80, 1), (3, 80, 1)], False), 4, 6.3)
    casting(e, e.poly([(12, 36, 1), (38, 36, 1), (40, 74, 1), (10, 74, 1)], False), 0.42, STEEL, seed=3, worn=0.3); e.put(e.rect(21, 39, 8, 32), SOOT, 0.06, soft=1, edge=1, cast=0); e.line([(29.6, 39), (29.6, 71)], 0.9, '#b8c4d0', 0.7)
    for x, y in ((14.6, 40), (35.4, 40), (13.6, 70), (36.4, 70)): rivet(e, x, y, r=1.6)
    y = (16, 66)[down]
    e.put(e.limb([(25, 52, 3.8), (25, y, 3.2)]), STEEL, 0.60, soft=0.8, form=0.1, tex=(e.round_(across(e, 21, 29), 0.42)).astype(np.float32), edge=1, cast=0.5); g = e.limb([(14, y, 5.4), (36, y, 5.4)]); e.put(g, REDP, 0.52, soft=0.9, form=0.16, tex=(e.round_(np.clip((Y - y) / 5.4, -1, 1), 0.34) + 0.06 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=1, cast=0.55); e.line([(13, y - 2.9), (33, y - 3)], 1, '#ffc8b0', 0.8, g)
    for x in (16, 20.4, 24.8, 29.2, 33.6): e.line([(x, y - 3.6), (x, y + 4.4)], 1.1, '#55202c', 0.75, g)
    return e


def bulkhead(shut):
    """The wall before the hold: a grey door, a warning, a lock with four wheels of numbers."""
    e = Easel(150, 122); X, Y = e.X, e.Y
    if not shut:
        for x in (0, 130): alu(e, e.rect(x, 8, 20, 114), 0.46, x, 400, HULL, form=0.3); [rivet(e, x + 3.4, y, r=1.1) for y in range(24, 120, 12)]; [rivet(e, x + 16.6, y, r=1.1) for y in range(24, 120, 12)]
        _stripes(e, e.rect(0, 2, 150, 16), 3); return e
    alu(e, e.rect(0, 6, 150, 116), 0.42, 2, 400, HULL); _stripes(e, e.rect(0, 2, 150, 10), 3)
    for x0, x1, s in ((12, 75, 3), (75, 138, 5)): m = alu(e, e.rect(x0, 22, x1 - x0, 100), 0.55, s, 400, HULL, form=0.14, more=0.08 * np.clip((70 - Y) / 50, -1, 1) + 0.10 * band(X - Y * .35, x0 + 8, 6)); flaked(e, m, 0.10, s, STEEL, 0.42, 4, 3); scratch(e, m, 7, s, '#4c5a72', 0.5); e.put(e.rect(x0 + 6, 94, x1 - x0 - 12, 22), HULL, 0.48, soft=0.7, form=-0.16, tex=(0.05 * e.at(FINE, X * .4, Y, 3)).astype(np.float32), edge=0.8, cast=0)
    e.line([(75, 23), (75, 122)], 2.4, '#1c2434'); e.line([(77, 23), (77, 122)], 0.8, '#f0f6f2', 0.7)
    for x in (16, 134):
        for y in range(28, 120, 11): rivet(e, x, y, r=1.4)
    for y in (34, 104):
        for x in (12, 138): casting(e, e.rect(x - 5, y - 6, 10, 12), 0.44, seed=x + y, worn=0.3); rivet(e, x, y, r=1.6)                         # hinges
    t = e.at(FINE, X, Y, 2.6) < 0.62
    for x, w in ((46, 'KHOANG'), (105, 'HÀNG')): write(e, x, 42, w, 11, '#2a3044', 0.9, clip=e.mask(t))
    casting(e, e.rect(46, 56, 58, 30), 0.36, seed=6, worn=0.24, cast=0.7); [rivet(e, x, y, r=1.2) for x in (49, 101) for y in (59, 83)]
    for i in range(4): e.put(e.rect(52 + i * 11.8, 62, 10, 17), CREAM, 0.72, soft=0.5, form=0.05, tex=e.round_(np.clip((Y - 70.5) / 8.5, -1, 1), 0.30), edge=1, cast=0); write(e, 57 + i * 11.8, 70.8, '0247'[i], 11, '#1c1216'); e.line([(52 + i * 11.8, 62.6), (62 + i * 11.8, 62.6)], 1.2, '#14101a', 0.6)
    for x in (64, 86): casting(e, e.rect(x - 3, 90, 6, 8), 0.44, seed=x)
    h = e.limb([(64, 94, 3), (86, 94, 3)]); e.put(h, REDP, 0.50, soft=0.8, form=0.16, tex=e.round_(np.clip((Y - 94) / 3, -1, 1), 0.34), edge=1, cast=0.6); e.line([(65, 92.6), (84, 92.6)], 0.9, '#ffc8b0', 0.8, h)
    return e


def bomb(hot):
    """The box from the photograph. Whatever was in it went off long ago; the boards are charred from the inside."""
    e = Easel(140, 104); X, Y = e.X, e.Y
    e.lies([(4, 90), (70, 85), (136, 90), (138, 98), (70, 102), (2, 98)])
    e.put(e.poly([(8, 30), (132, 30), (134, 94), (6, 94)], False), CHAR, 0.42, soft=2, form=0.2, tex=e.boards(Y, X, 15, 4, vary=0.12, long=52, nails=1), edge=1, cast=0.4)
    hole = e.poly([(38, 40), (52, 34), (60, 41), (74, 33), (88, 41), (102, 38), (100, 54), (108, 66), (94, 72), (86, 82), (70, 76), (56, 83), (48, 71), (36, 66), (43, 53)], False)
    if hot:
        e.put(hole, GLOW, 0.5, soft=9, form=-0.5, tex=0.12 * e.at(SOFT, X, Y, 9), edge=1, cast=0)
    else:
        e.put(hole, SOOT, 0.06, soft=4, form=-0.2, edge=1, cast=0)
    for x0, y0, x1, y1, w in ((40, 42, 56, 52, 5), (92, 40, 84, 54, 5), (40, 66, 54, 62, 4), (104, 66, 90, 62, 4), (70, 34, 72, 48, 4)):
        e.put(e.poly([(x0 - w * .5, y0 - w * .4, 1), (x0 + w * .5, y0 + w * .6, 1), (x1, y1, 1)], False), CHAR, 0.62, soft=0.8, form=0.4, edge=1, cast=0.4)
    e.put(e.poly([(4, 22), (136, 22), (132, 34), (8, 34)], False), CHAR, 0.60, soft=1.4, form=0.3, tex=e.boards(Y, X, 6, 7, vary=0.1), edge=1, cast=0.5)
    for x in (16, 112):
        e.put(e.rect(x, 22, 12, 72), IRON, 0.40, soft=1.4, form=0.4, tex=0.08 * e.at(FINE, X, Y, 4), edge=1, cast=0.5); e.streak(x + 6, 34, 40, 5, RUST, 0.8, None, x)
        for y in (28, 60, 88):
            e.put(e.ell(x + 6, y, 2.4, 2.4), IRON, 0.62, soft=0.8, form=0.5, edge=0.9)
    e.spin(70, 60, -6); e.wash(e.rect(50, 52, 0, 0), '#000000', 0, 0); e.spin()
    e.put(e.poly([(30, 12), (108, 12), (112, 24), (26, 24)], False), CHAR, 0.5, soft=1.4, form=0.3, tex=e.boards(Y, X, 6, 3, vary=0.1), edge=1, cast=0.4) if False else None
    for x, y, r in ((24, 18, 5), (66, 20, 4), (104, 18, 6)):
        e.put(e.ell(x, y, r, r * 0.6), SOOT, 0.4, soft=1.4, form=0.4, edge=0.9, cast=0.3)
    return e


def cargo(k):
    e = Easel(80, 78); X, Y = e.X, e.Y; e.lies([(4, 66), (40, 62), (76, 66), (77, 72), (40, 76), (3, 72)])
    if k == 0:                      # sacks and a net
        sack(e, 25, 49, 22, 0.50, 3, STRAW, None); sack(e, 56, 51, 21, 0.50, 5, LINEN); sack(e, 41, 29, 20, 0.56, 7, STRAW, '#7a3a26')
    elif k == 1:                    # a crate with somebody's bicycle in it
        e.put(e.rect(6, 22, 68, 46), WOOD, 0.46, soft=1, form=0.14, tex=e.boards(Y, X, 11, 3, vary=0.10), edge=1, cast=0.4); e.put(e.poly([(4, 14), (76, 14), (74, 24), (6, 24)], False), WOOD, 0.62, soft=0.9, form=0.2, tex=e.boards(Y, X, 5, 2, vary=0.07), edge=1, cast=0.5)
        for a, b in (((8, 26), (72, 64)), ((72, 26), (8, 64))): e.put(e.poly([(a[0], a[1] - 3, 1), (b[0], b[1] - 3, 1), (b[0], b[1] + 3, 1), (a[0], a[1] + 3, 1)], False), WOOD, 0.56, soft=0.7, form=0.2, tex=grain(e, False, a[0], a=0.2), edge=1, cast=0.55); [rivet(e, x, y, IRON, 0.5, 1.2) for x, y in (a, b)]
        rivet(e, 40, 45, IRON, 0.5, 1.4); [e.put(e.rect(x, 21, 8, 47), WOOD, 0.50, soft=0.7, form=0.2, tex=grain(e, True, x, a=0.2), edge=1, cast=0.45) for x in (4, 68)]; [rivet(e, x, y, IRON, 0.5, 1.2) for x in (8, 72) for y in (26, 64)]; write(e, 40, 19.4, 'DỄ VỠ', 6.4, '#5a2a1c', 0.9)
    else:                           # suitcases nobody collected
        _case(e, 8, 40, 62, 28, WINE, 0.46, seed=3, handle=False); _case(e, 14, 20, 52, 21, TEAL, 0.46, seed=4, handle=False); _case(e, 22, 6, 36, 15, OCHRE, 0.46, LEATH, 5, handle=False)
    return e


def cockpit(_=0):
    """The nose from inside: panes with the evening in them, two chairs, one wheel; and a desk where every dial has
    its own business but the clock, which stays at six minutes past six."""
    e = Easel(120, 350); X, Y = e.X, e.Y
    e.put(e.poly([(30, 6), (84, 30), (112, 90), (118, 175), (112, 260), (84, 322), (30, 346)]), HULL, 0.44, soft=3, form=0.3, edge=1, cast=0.4)
    for i, (y0, y1, x0, x1) in enumerate(((36, 92, 84, 100), (100, 170, 101, 107), (180, 250, 107, 101), (258, 314, 100, 84))):
        m = e.put(e.poly([(66, y0), (x0, y0), (x1, y1), (66, y1)], False), DUSK, 0.52, soft=1, form=0, tex=e.slope(30, 320, 0.30, -0.10), edge=1, cast=0.3); e.wash(e.ell(92, 190, 13, 13), '#fff8dc', 1, 2, m); e.line([(71, y0 + 8), (80, y0 + 30)], 2, '#ffffff', 0.4, m)
    e.put(e.poly([(34, 14), (62, 26), (70, 60), (72, 175), (70, 292), (62, 326), (34, 338)]), STEEL, 0.30, soft=3, form=0.4, tex=0.04 * e.at(FINE, X, Y, 5), edge=1, cast=0.6)
    e.put(e.poly([(36, 20), (43, 22), (46, 60), (46, 292), (43, 328), (36, 332)]), LEATH, 0.42, soft=2, form=0.4, edge=1, cast=0.4)
    def dial(x, y, r, a, face=CREAM, lum=0.80, hand='#c83a2e'):
        e.put(e.ell(x, y, r + 1.4, r + 1.4), IRON, 0.36, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.ell(x, y, r, r), face, lum, soft=1.4, form=0.3, edge=0.8, cast=0)
        for k in range(8):
            t = k / 8 * 2 * pi; e.line([(x + cos(t) * r * 0.74, y + sin(t) * r * 0.74), (x + cos(t) * r * 0.92, y + sin(t) * r * 0.92)], 0.9, '#5a4650', 0.8)
        if a is not None:
            e.line([(x, y), (x + cos(radians(a)) * r * 0.7, y + sin(radians(a)) * r * 0.7)], 1.6, hand)
    dial(57, 48, 6, 200); dial(56, 70, 8, -60); dial(58, 92, 5, 30, MINT)
    # the horizon that is not level
    e.put(e.ell(57, 122, 13, 14), IRON, 0.36, soft=1.4, form=0.5, edge=1, cast=0.4); m = e.put(e.ell(57, 122, 10.6, 11.6), SEA, 0.66, soft=1, form=0.1, edge=0.8, cast=0); e.wash(e.poly([(40, 124), (74, 116), (74, 140), (40, 140)], False), '#83603e', 1, 0.2, m); e.line([(44, 122), (52, 122), (57, 126), (62, 122), (70, 122)], 1.8, '#ffcf40')
    # the clock
    e.put(e.ell(57, 162, 15, 15.6), GOLD, 0.5, soft=1.6, form=0.6, edge=1, cast=0.5); e.put(e.ell(57, 162, 12, 12.6), CREAM, 0.90, soft=1.4, form=0.2, edge=0.9, cast=0)
    for k in range(12):
        t = k / 12 * 2 * pi; e.line([(57 + cos(t) * 9.4, 162 + sin(t) * 9.8), (57 + cos(t) * 11, 162 + sin(t) * 11.4)], 1.3, '#1c1216')
    e.line([(57, 162), (56.6, 169.4)], 2.4, '#1c1216'); e.line([(57, 162), (62.4, 153.6)], 1.7, '#c83a2e'); e.put(e.ell(57, 162, 1.6, 1.6), SOOT, 0.3, soft=0.4, edge=0.6)
    for i, y in enumerate((186, 196, 206, 216)):           # lamps: three sleep, one does not
        e.put(e.ell(52, y, 3, 3), IRON, 0.4, soft=0.8, form=0.4, edge=0.9); e.wash(e.ell(52, y, 2, 2), ('#4c7d3e', '#7a2a34', '#ff6a4a', '#4c7d3e')[i], 1, 0.3); e.put(e.rect(58, y - 2.4, 8, 4.8), LINEN, 0.6, soft=0.8, form=0.4, edge=0.9, cast=0.3)
    e.put(e.rect(48, 228, 21, 30), IRON, 0.30, soft=1.4, form=0.3, edge=1, cast=0.4)      # the radio, and its three knobs
    for j in range(4):
        e.line([(51, 232 + j * 3.4), (66, 232 + j * 3.4)], 1.1, '#72767c')
    for q in (52, 59, 66):
        e.put(e.ell(q - 0.5, 251, 2.6, 2.6), GOLD, 0.6, soft=0.7, form=0.5, edge=0.9, cast=0.3)
    dial(58, 274, 7, 120); dial(55, 294, 5, -20, MINT); dial(56, 310, 5, 80)
    for q, (y, L) in enumerate(((140, 12), (178, 16), (222, 9))):          # throttles
        e.put(e.limb([(42, y, 1.8), (42 - L, y - 1, 1.8)]), STEEL, 0.7, soft=0.8, form=0.5, edge=1, cast=0.4); e.put(e.ell(42 - L, y - 1, 4, 3.6), (REDP, SOOT, SEA)[q], 0.6, soft=1, form=0.6, edge=1, cast=0.4)
    for y0, gone in ((84, 0), (264, 1)):                    # the wheels; the second chair has none, a cable with nothing on it
        if gone:
            e.line([(42, y0), (34, y0 + 4), (30, y0 + 12)], 1.6, '#ff6a4a'); e.line([(42, y0 + 3), (36, y0 + 9), (36, y0 + 16)], 1.6, '#63b4e4'); continue
        e.put(e.limb([(42, y0, 3), (28, y0, 3)]), IRON, 0.44, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.limb([(30, y0 - 17, 3.4), (24, y0 - 12, 3.4), (24, y0 + 12, 3.4), (30, y0 + 17, 3.4)]), LEATH, 0.5, soft=1.4, form=0.6, edge=1, cast=0.5)
    return e


# ==== Đảo ====================================================================================================
def wreck(_=0):
    """Flight 07, seven years after: the nose in the sand, a tree through the cabin, the number on the tail."""
    e = Easel(330, 210); X, Y = e.X, e.Y
    e.lies([(14, 176), (90, 160), (200, 156), (300, 164), (322, 178), (280, 196), (150, 204), (40, 198)])
    G = Ramp('10302a 1e5238 347c46 58a852 92d068 d2f08e')
    t = alu(e, e.poly([(214, 96, 1), (246, 18, 1), (284, 12, 1), (290, 24), (282, 104, 1)]), 0.52, 3, 23, HULL, more=0.10 * np.clip((60 - Y) / 50, -1, 1)); e.line([(270, 16), (266, 92)], 1.6, '#4c5a72'); e.line([(271.6, 16), (267.6, 92)], 0.8, '#f0f6f2', 0.6)        # its rudder
    r = e.cut(e.poly([(222, 62), (232, 38), (292, 34), (288, 60)], False), t, True); e.put(r, REDP, 0.44, soft=0.7, form=0.06, tex=(0.06 * e.at(FINE, X * .4, Y, 3) + 0.06 * e.at(SOFT, X, Y, 8)).astype(np.float32), edge=0.4, cast=0); e.put(e.blot(r, 0.14, 5, 3), HULL, 0.46, soft=0.4, edge=0.2, cast=0); write(e, 259, 49, '07', 24, '#fff3dc', 0.95, 0, clip=e.mask(e.at(FINE, X, Y, 2.8) < 0.66))
    shape = e.poly([(16, 158), (22, 128), (52, 106), (110, 96), (200, 92), (276, 92), (308, 104), (314, 120), (300, 140), (220, 164), (120, 178), (48, 180)])
    c = np.interp(X, [16, 60, 120, 220, 312], [152, 142, 137, 127, 118]); h = np.interp(X, [16, 50, 120, 200, 276, 314], [16, 37, 42, 37, 29, 10]); v = np.clip((Y - c) / h, -1.1, 1.1)                 # a tube that lies a little askew: light on its back, its belly in the sand's shade
    body = alu(e, shape, 0.52, 5, 30, HULL, more=e.round_(v * .9 + .1, 0.46) + 0.10 * band(v, -0.52, 0.12) - 0.26 * (np.abs(v + 0.12) < 0.016) - 0.26 * (np.abs(v - 0.62) < 0.018))
    st = e.cut(e.mask(np.abs(v - 0.16) < 0.17), body, True); e.put(st, REDP, 0.42, soft=0.6, form=0.06, fall=0, tex=(e.round_(v, 0.22) + 0.06 * e.at(FINE, X * .4, Y, 3)).astype(np.float32), edge=0.35, cast=0); e.put(e.blot(st, 0.20, 6, 4), HULL, 0.44, soft=0.4, form=0, fall=0, tex=e.round_(v, 0.3), edge=0.2, cast=0)
    q = e.blot(body, 0.15, 7, 8); e.put(q, RUSTY, 0.40, soft=0.4, form=0.1, fall=0, tex=(e.round_(v, 0.3) + 0.08 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0.3, cast=0)
    for i, (x, y) in enumerate(((66, 121), (92, 116), (206, 104), (232, 102), (258, 102))):
        a = np.arctan2(Y - y, X - x); e.put(e.ell(x, y, 8, 8.6), HULL, 0.58, soft=0.7, form=0.1, tex=(0.24 * np.cos(a + 2.2)).astype(np.float32), edge=1, cast=0.45); g = e.ell(x, y, 5.2, 5.8); e.put(g, SOOT, 0.10, soft=1, edge=0.9, cast=0)
        if i % 2: e.line([(x - 4, y - 2), (x, y + 1), (x - 1, y + 5)], 0.8, '#8ab0c0', 0.8, g); e.line([(x, y + 1), (x + 4, y - 3)], 0.8, '#8ab0c0', 0.8, g)
        else: e.wash(e.poly([(x - 4, y + 4), (x + 1, y - 5), (x + 3, y - 5), (x - 2, y + 5)], False), '#7aa0b4', 0.7, 0.2, g)
        e.streak(x, y + 7, 22, 6, '#1a1218', 0.55, body, x)
    P = [(118, 98), (130, 90), (142, 98), (158, 88), (172, 94), (186, 90), (188, 112), (178, 122), (184, 140), (170, 150), (160, 162), (146, 152), (132, 168), (124, 148), (112, 138), (122, 122)]
    tear = e.poly(P, False); e.put(tear, SOOT, 0.07, soft=3, form=-0.2, edge=1, cast=0)
    for i in range(6): x = 122 + i * 11; e.put(e.limb([(x, 96 - (i % 2) * 3, 1.5), (x + 2, 152, 1.3)]), HULL, 0.26, soft=0.5, form=0.4, edge=0.8, cast=0.3, clip=tear)                     # ribs
    for y in (110, 128, 144): e.line([(114, y), (188, y - 5)], 1.4, '#3a4660', 0.8, tear)
    for (x0, y0), (x1, y1), s in zip(P[1:], P[2:] + P[:1], range(99)):                                                         # the skin is bent out along the tear, bare metal
        if s % 2 == 0: mx, my = (x0 + x1) / 2, (y0 + y1) / 2; ox, oy = (mx - 150) * .16, (my - 126) * .12; e.put(e.poly([(x0, y0), (x1, y1), (mx + ox, my + oy)], False), HULL, 0.66 if oy < 0 else 0.34, soft=0.5, form=0.2, edge=1, cast=0.5)
    e.wash(e.ell(150, 104, 54, 30), '#120c14', 0.45, 8, body); e.wash(e.cut(body, e.mask(v > .66), True), '#4a3a30', 0.4, 2)
    trunk(e, [(156, 34, 3), (148, 58, 4.6), (154, 96, 6), (147, 140, 7.4), (150, 178, 9.4)], 0.46, 3.6, 3)
    for p, s in (([(190, 54, 2), (174, 62, 3), (152, 82, 4)], 4), ([(112, 46, 2), (126, 50, 2.6), (149, 66, 3.6)], 5)): trunk(e, p, 0.44, 3, s)
    for q_ in (-1, 1): trunk(e, [(150 + q_ * 5, 168, 4.4), (150 + q_ * 14, 177, 3), (150 + q_ * 24, 181, 1.4)], 0.42, 3, 7 + q_, flat=True)
    e.crown([(112, 44, 28, 20), (192, 46, 28, 20), (152, 28, 42, 25), (134, 52, 24, 14), (176, 58, 22, 13)], G, size=4.4, clump=15, seed=4, lum=0.52)
    w = alu(e, e.poly([(96, 172), (150, 156), (190, 162), (214, 180), (170, 200), (110, 198)]), 0.38, 9, 27, HULL, more=0.18 * np.clip((176 - Y) / 18, -1, 1)); e.put(e.blot(w, 0.20, 7, 3), RUSTY, 0.38, soft=0.4, form=0.1, tex=(0.08 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0.3, cast=0); k = e.limb([(110, 176, 2.4), (198, 180, 2.4)]); e.put(k, REDP, 0.40, soft=0.5, form=0.1, edge=0.4, cast=0, clip=w); e.moss(w, 0.18, 5)
    SAND = Ramp('4a3428 7a5a3a b08a52 d8b87a f0daa4 faf0cc'); g = rnd(np.floor(X / 1.3), np.floor(Y / 1.3), 3); e.put(e.poly([(4, 178), (20, 160), (52, 168), (96, 180), (88, 196), (30, 198)]), SAND, 0.56, soft=2.4, form=0.2, tex=(0.07 * np.sin(Y * 1.1 + 2.4 * np.sin(X * .09)) + 0.08 * (g > .88) - 0.10 * (g < .10)).astype(np.float32), edge=0.8, cast=0.4)
    e.line([(84, 122), (74, 142), (80, 160)], 2.4, '#3a3444'); e.put(e.poly([(74, 156), (88, 157), (90, 162), (82, 164.6), (74, 162)]), OCHRE, 0.5, soft=0.8, form=0.4, edge=1, cast=0.4)       # the mask, hanging by its band
    for x0, x1, y, sd, n in ((20, 110, 196, 1, 13), (190, 316, 176, 2, 15), (120, 200, 200, 3, 9)):
        e.tufts(x0, x1, y, sd, n, 9)
    e.moss(e.cut(body, e.mask(Y > 140 + 16 * e.at(SOFT, X, Y * .3, 9)), True), 0.2, 6)
    return e


def camp(_=0):
    """Where seat 12 lived: a parachute for a roof, seven years scratched into a door, a fire that is still warm."""
    e = Easel(230, 150); X, Y = e.X, e.Y
    e.lies([(8, 126), (80, 116), (190, 118), (224, 128), (200, 142), (90, 147), (14, 140)])
    for p, s in (([(40, 28, 2.4), (34, 129, 3.2)], 2), ([(142, 22, 2.4), (150, 127, 3.2)], 3)): trunk(e, p, 0.46, 3, s)
    e.put(e.poly([(42, 50), (142, 46), (148, 122), (36, 124)], False), SOOT, 0.16, soft=8, edge=0.9, cast=0)
    m = alu(e, e.rect(56, 62, 32, 56), 0.46, 3, 400, HULL); flaked(e, m, 0.16, 3, RUSTY, 0.4, 4, 3); [rivet(e, x, y, r=0.9) for x in (58.4, 85.6) for y in range(66, 118, 10)]               # the cabin door, with tally marks
    for j in range(5):
        for i in range(4):
            e.line([(62 + i * 5, 68 + j * 9), (61.4 + i * 5, 74 + j * 9)], 1.1, '#1c2434', 0.95)
        e.line([(60, 73 + j * 9), (80, 69 + j * 9)], 1.1, '#1c2434', 0.95)
    cloth(e, e.poly([(97, 100, 1), (112, 96), (128, 95), (139, 97), (143, 108), (142, 117, 1), (96, 119, 1)]), MINT, 0.42, 4, 0.08, folds=((104, 98, 100, 118, 3, 0.2), (117, 96, 118, 118, 4, 0.2), (132, 96, 134, 117, 3, 0.2)), cast=0.5); _pillow(e, 98, 116, 90, 11, 3)
    P = [CREAM, REDP]
    for i in range(6):                                                                   # striped silk
        u0, u1 = i / 6, (i + 1) / 6; c = 92 + ((u0 + u1) / 2 - .5) * np.interp(Y, [12, 62], [40, 178]); w = np.interp(Y, [12, 62], [3.4, 15]); d = (X - c) / w
        e.put(e.poly([(92 + (u0 - .5) * 40, 12, 1), (92 + (u1 - .5) * 40, 12, 1), (92 + (u1 - .5) * 178, 58 + 8 * abs(u1 - .5), 1), (92 + ((u0 + u1) / 2 - .5) * 178, 66 + 8 * abs((u0 + u1) / 2 - .5)), (92 + (u0 - .5) * 178, 58 + 8 * abs(u0 - .5), 1)]), P[i % 2], 0.58 - 0.045 * i, soft=1.4, form=0.16, tex=(0.05 * np.sin(X * 2.9) * np.sin(Y * 2.9) - 0.13 * d * np.sin(np.clip((Y - 10) / 54, 0, 1) * 2.6) + 0.12 * np.exp(-((d + .3) / .22) ** 2) - 0.10 * step(50, 66, Y) + 0.05 * e.at(SOFT, X, Y, 8)).astype(np.float32), edge=1, cast=0.4)
    for x, y in ((92 - 30, 40), (92 + 44, 42)): q = [(x - 6, y - 5), (x + 6, y - 6), (x + 7, y + 5), (x - 5, y + 6)]; cloth(e, e.poly(q, False), TEAL, 0.46, int(x), 0.08); [e.line([(a * 1.0, b - 1.4), (a, b + 1.4)], 0.9, '#f0e4c0', 0.9) for a, b in ((x - 4, y - 5.4), (x + 1, y - 5.6), (x + 5, y - 5.8), (x - 3, y + 5.6), (x + 2, y + 5.4))]
    for p in ([(5, 60), (0, 126)], [(180, 60), (188, 124)]): e.put(e.limb([(x, y, 1.0) for x, y in p]), STRAW, 0.52, soft=0.4, form=0.4, tex=(0.2 * np.sign(np.sin((X + Y) * 2))).astype(np.float32), edge=1, cast=0)
    for a in range(9): t = (a + 5) % 9 / 9 * 2 * pi; rock(e, 202 + 18 * cos(t), 124 + 9 * sin(t), 6, 4.8, 0.44 + 0.06 * (a % 3), a + 2)                                          # a ring of stones, embers
    e.put(e.ell(202, 123, 12, 5), SOOT, 0.2, soft=1, form=-0.3, tex=(0.1 * e.at(FINE, X, Y, 3)).astype(np.float32), edge=0.6, cast=0); e.wash(e.cut(e.ell(202, 124, 9, 3.6), e.mask(e.at(FINE, X, Y, 2.6) > .46), True), '#ff8a3a', 0.9, 0.3)
    for q in (-1, 1): e.put(e.limb([(202 - q * 11, 126, 2.6), (202 + q * 8, 116, 2.2)]), CHAR, 0.44, soft=0.7, form=0.3, tex=(0.16 * np.sign(np.sin((X - q * Y) * 1.3))).astype(np.float32), edge=1, cast=0.4)
    hide(e, e.poly([(20, 128), (46, 126), (48, 138), (18, 140)], False), WINE, 0.44, 3); e.put(e.poly([(23, 128), (44, 126.6), (45, 135), (22, 137)], False), PAPER, 0.8, soft=0.6, form=0.1, edge=0.9, cast=0.3); scrawl(e, 26, 130, 17, 2, '#3a4a78', 0.8, 3.4)
    e.tufts(150, 186, 136, 2, 7, 6); e.tufts(60, 110, 142, 3, 9, 6)
    return e


def pole(_=0):
    """A pole of the island: three horns looking three ways, a box, a wire that goes to the tower."""
    e = Easel(96, 200); X, Y = e.X, e.Y
    e.lies([(28, 188), (50, 184), (84, 188), (86, 194), (50, 198), (30, 195)])
    e.put(e.limb([(48, 192, 5), (48, 18, 3.8)]), WOOD, 0.46, soft=1.8, form=0.44, tex='up', grain=0.14, edge=1, cast=0.3); e.put(e.limb([(22, 74, 2.6), (74, 70, 2.6)]), WOOD, 0.52, soft=1, form=0.4, edge=1, cast=0.4)
    _horn(e, 52, 52, 1, 0.92, seed=2); _horn(e, 44, 58, -1, 0.92, seed=4); _face(e, 48, 26, 13.6, 6)
    e.put(e.rect(37, 104, 22, 28), STEEL, 0.44, soft=1.4, form=0.4, edge=1, cast=0.5); e.wash(e.ell(43, 110, 2, 2), '#ff5a3a', 1, 0.3); e.line([(42, 118), (54, 118)], 1.2, '#1c1216'); e.line([(42, 122), (54, 122)], 1.2, '#1c1216'); e.line([(42, 126), (50, 126)], 1.2, '#1c1216')
    e.line([(48, 40), (40, 80), (44, 104)], 1.4, '#17111f'); e.put(e.poly([(36, 140), (60, 138), (60, 158), (37, 160)], False), PAPER, 0.7, soft=0.8, form=0.1, edge=0.9, cast=0.4); e.wash(e.ell(48, 149, 4, 4), '#17111f', 0.9, 0.2)
    e.tufts(34, 64, 193, 5, 8, 7)
    return e


# ==== Tháp Loa ===============================================================================================
def tower(lit):
    """A radio hut with a lattice mast that carries more horns than anybody needs. One window, and it is still lit."""
    e = Easel(272, 380); X, Y = e.X, e.Y
    e.lies([(4, 352), (130, 340), (262, 346), (270, 362), (140, 376), (8, 370)])
    M = Ramp('2a1220 5c2028 963a34 c25a42 e08a5a f4bc8a')
    cx = 136; half = lambda y: 10 + (y - 20) / 220 * 40
    for y0, y1 in ((30, 62), (62, 98), (98, 140), (140, 188), (188, 236)):                   # crossed iron, far side first
        for q in (-1, 1):
            e.put(e.limb([(cx - q * half(y0) * 0.9, y0, 1.7), (cx + q * half(y1) * 0.9, y1, 2.1)]), M, 0.40, soft=0.8, form=0.4, edge=1, cast=0)
        e.put(e.limb([(cx - half(y0), y0, 1.9), (cx + half(y0), y0, 1.9)]), M, 0.54, soft=0.8, form=0.4, edge=1, cast=0)
    for q in (-1, 1):
        e.put(e.limb([(cx + q * half(20), 20, 2.4), (cx + q * half(240), 240, 4.4)]), M, 0.60 if q < 0 else 0.46, soft=1.2, form=0.5, edge=1, cast=0)
    e.put(e.limb([(cx, 22, 2), (cx, 4, 1.4)]), IRON, 0.5, soft=0.6, form=0.5, edge=1); e.put(e.ell(cx, 5, 4.4, 4.4), GLOW if lit else REDP, 0.7 if lit else 0.3, soft=1.2, form=0.4, edge=1)
    for x, y, q, s in ((122, 52, -1, 0.9), (150, 58, 1, 0.9), (112, 96, -1, 1.15), (160, 104, 1, 1.15), (100, 152, -1, 1.4), (172, 160, 1, 1.4)):
        _horn(e, x, y, q, s, seed=int(x))
    _face(e, cx, 78, 12, 3); _face(e, cx, 126, 14.5, 5)
    # the hut
    e.put(e.rect(16, 246, 240, 112), LIME, 0.60, soft=2, form=0.14, fall=0.18, tex=0.07 * e.at(SOFT, X, Y, 16), edge=1, cast=0.4)
    wall = e.rect(16, 246, 240, 112); br = e.blot(wall, 0.16, 16, 4); e.put(br, TERRA, 0.44, soft=0.8, form=0.1, tex=e.stones(X, Y, 11, 6, 3, wob=0.4, vary=0.14), edge=0.5, cast=0.3)
    e.moss(e.cut(wall, e.mask(Y > 334 + 18 * e.at(SOFT, X, Y * .3, 9)), True), 0.3, 5)
    e.put(e.poly([(4, 256, 1), (22, 216, 1), (250, 216, 1), (268, 256, 1)]), SLATE, 0.50, soft=2, form=0.2, fall=0.1, tex=e.tiles(X, Y, 13, 10, 5), edge=1, cast=0.7); e.put(e.rect(3, 253, 266, 8), WOOD, 0.44, soft=1.4, form=0.4, edge=1, cast=0.6)
    e.put(e.rect(108, 278, 48, 80), WOOD, 0.34, soft=1.6, form=0.4, edge=1, cast=0.5); e.put(e.rect(113, 283, 38, 75), TEAL, 0.44, soft=1.4, form=0.2, tex=e.boards(X, Y, 9.5, 3, vary=0.07), edge=1, cast=0); e.put(e.ell(144, 322, 3, 3), GOLD, 0.6, soft=1, form=0.5, edge=1); e.put(e.ell(132, 300, 6, 6), SOOT, 0.1, soft=1, edge=1)
    for x in (34, 180):
        e.put(e.rect(x, 280, 56, 42), WOOD, 0.42, soft=1.6, form=0.4, edge=1, cast=0.5); m = e.put(e.rect(x + 5, 285, 46, 32), GLOW if lit else PANE, 0.62 if lit else 0.36, soft=6, form=-0.2 if lit else 0.1, edge=1, cast=0)
        e.line([(x + 28, 285), (x + 28, 317)], 2, '#3c271f'); e.line([(x + 5, 300), (x + 51, 300)], 2, '#3c271f')
        if lit and x > 100:
            e.wash(e.poly([(x + 12, 317), (x + 14, 306), (x + 20, 303), (x + 18, 297), (x + 23, 293), (x + 28, 297), (x + 26, 303), (x + 33, 307), (x + 34, 317)]), '#5a2a22', 0.8, 0.4, m)
    e.put(e.rect(84, 262, 100, 14), WOOD, 0.62, soft=1.2, form=0.3, edge=1, cast=0.5); write(e, 134, 269, 'ĐÀI MÂY LÀNH', 9.5, '#fff3dc')
    for x in (16, 256):
        e.line([(x + (14 if x < 100 else -14), 248), (cx + (-30 if x < 100 else 30), 188)], 1.4, '#17111f', 0.9)
    e.tufts(18, 104, 360, 2, 12, 8); e.tufts(160, 254, 360, 3, 12, 8)
    return e


def boat(cases=False):
    """The boat with four places: four boards, four numbers, seen from the shore. cases: a suitcase keeps every place. Whoever sits in it is drawn by the game (dist/flight-art.js: afloat)."""
    e = Easel(184, 92); X, Y = e.X, e.Y
    e.put(e.poly([(6, 34), (20, 30), (92, 40), (164, 30), (178, 34), (168, 62), (140, 78), (44, 78), (16, 62)]), WOOD, 0.30, soft=5, form=0.3, edge=1, cast=0.3)
    e.put(e.poly([(16, 36), (92, 46), (168, 36), (160, 54), (134, 64), (50, 64), (24, 54)]), WOOD, 0.44, soft=3, form=-0.3, tex=e.boards(Y, X, 5, 4, vary=0.08), edge=0.9, cast=0)
    for i in range(4):
        x = 42 + i * 33; e.put(e.poly([(x - 9, 40), (x + 9, 41), (x + 9, 62), (x - 9, 61)], False), WOOD, 0.66, soft=1.4, form=0.3, tex=e.boards(X, Y, 5, i, vary=0.05), edge=1, cast=0.4)
        if cases:
            C, y = (BRICK, NAVY, OCHRE, MINT)[i], 34 - (0, 4, 1, 3)[i]
            e.put(e.limb([(x - 5, y + 1, 1.8), (x - 4, y - 5, 1.8), (x + 4, y - 5, 1.8), (x + 5, y + 1, 1.8)]), LEATH, 0.34, soft=0.8, form=0.4, edge=1)
            e.put(e.poly([(x - 13, y + 3), (x - 10, y), (x + 10, y), (x + 13, y + 3), (x + 13, 60), (x - 13, 60)]), C, 0.52, soft=2.4, form=0.4, edge=1, cast=0.5)
            for q in (-8, 5):
                e.put(e.rect(x + q, y, 3.6, 60 - y), LEATH if C is OCHRE else GOLD, 0.44, soft=0.8, form=0.4, edge=0.8, cast=0.2)
            e.line([(x - 12, y + 11), (x + 12, y + 11)], 1.1, '#1c1216', 0.8)
            e.put(e.poly([(x - 4, y + 5), (x, y + 2), (x + 4, y + 5), (x + 4, y + 15), (x - 4, y + 15)], False), OCHRE, 0.80, soft=0.6, form=0.2, edge=1, cast=0.5)
        else:
            write(e, x, 51, str(i + 1), 12, '#3c271f', 0.9)
    e.put(e.poly([(6, 34), (20, 48), (52, 60), (92, 64), (132, 60), (164, 48), (178, 34), (170, 62), (142, 80), (42, 80), (14, 62)]), TEAL, 0.52, soft=4, form=0.4, fall=0.2, tex=e.boards(Y, X, 7, 6, vary=0.08), edge=1, cast=0.5)
    e.line([(8, 38), (22, 50), (54, 62), (92, 66), (130, 62), (162, 50), (176, 38)], 2.6, '#f6eedc', 0.95)
    e.put(e.limb([(118, 56, 2), (176, 82, 2.2)]), WOOD, 0.6, soft=1, form=0.4, edge=1, cast=0.4); e.put(e.poly([(170, 78), (184, 84), (180, 91), (166, 85)]), WOOD, 0.66, soft=1.2, form=0.3, edge=1, cast=0.3)
    return e


def pier(_=0):
    e = Easel(220, 116); X, Y = e.X, e.Y
    for x in (12, 106, 200):
        e.put(e.limb([(x, 4, 5), (x, 104, 5)]), WOOD, 0.36, soft=1.8, form=0.5, edge=1, cast=0.2)
    e.put(e.poly([(6, 14), (214, 14), (216, 82), (4, 82)], False), GREYW, 0.58, soft=1.6, form=0.1, tex=e.boards(X, Y, 13, 5, vary=0.10, nails=0), edge=1, cast=0.4); e.put(e.rect(4, 80, 212, 9), WOOD, 0.34, soft=1.4, form=0.3, edge=1, cast=0.5)
    for x in (12, 200):
        e.put(e.limb([(x, 16, 5.4), (x, -2, 5)]), WOOD, 0.56, soft=1.8, form=0.5, edge=1, cast=0.4); e.put(e.limb([(x - 5, 8, 1.6), (x + 5, 9, 1.6)]), STRAW, 0.6, soft=0.6, form=0.4, edge=0.9)
    return e


def lean(side):
    """A roof somebody made for a machine and not for herself: two posts, tin sheets, a rag against the rain. side: which way it leans."""
    e = Easel(140, 138); X, Y = e.X, e.Y; f = (lambda x: 140 - x) if side else (lambda x: x)
    e.put(e.poly([(f(12), 124, 1), (f(128), 124, 1), (f(134), 137, 1), (f(6), 137, 1)], False), GREYW, 0.50, soft=1.4, form=0.1, tex=e.boards(X, Y, 11, 3 + side, vary=0.12), edge=1, cast=0.4)
    e.put(e.poly([(f(20), 46, 1), (f(120), 36, 1), (f(120), 124, 1), (f(20), 124, 1)], False), GREYW, 0.28, soft=2, form=0.1, tex=e.boards(Y, X, 12, 8 + side, vary=0.14), edge=0.9, cast=0.3)      # the back wall
    e.put(e.poly([(f(84), 52, 1), (f(112), 50, 1), (f(112), 80, 1), (f(84), 82, 1)], False), CREAM, 0.66, soft=0.8, form=0.1, edge=0.9, cast=0.3)                       # a tide table, ticked off
    for j in range(4):
        for i in range(5):
            x, y = f(88 + i * 5), 58 + j * 6 - i * 0.3; e.line([(x - 1.4, y), (x, y + 1.6), (x + 1.8, y - 1.6)], 0.9, '#b4513e' if (i + j) % 6 else '#4c5a72')
    for x, y in ((18, 40), (122, 30)):
        e.put(e.limb([(f(x), 132, 4.2), (f(x), y, 3.8)]), WOOD, 0.54, soft=1.8, form=0.5, edge=1, cast=0.5)
    m = e.put(e.poly([(f(4), 34, 1), (f(134), 16, 1), (f(138), 30, 1), (f(6), 50, 1)], False), STEEL, 0.50, soft=2, form=0.3, tex=(0.16 * np.sin(X * 0.9)).astype(np.float32), edge=1, cast=0.7)
    e.blot(m, 0.52, 9, 4 + side); e.wash(e.poly([(f(30), 32), (f(56), 28), (f(58), 40), (f(34), 44)]), '#a65436', 0.45, 1.6, m)
    for x, y in ((40, 33), (88, 26)):
        e.put(e.ell(f(x), y, 4.4, 3.2), ROCK, 0.56, soft=1.2, form=0.5, edge=1, cast=0.5)
    e.put(e.poly([(f(6), 48), (f(26), 46), (f(24), 70), (f(18), 82), (f(12), 72), (f(8), 78)]), HONEY, 0.56, soft=2, form=0.4, edge=1, cast=0.4, folds=[([(f(13), 50), (f(14), 76)], 1.2, -0.16)])      # her other raincoat
    return e


def recorder(_=0):
    """The tape that has been asking the same thing for seven years. (Its reels turn: flight-art.js.)"""
    e = Easel(96, 84); X, Y = e.X, e.Y
    e.lies([(6, 72), (48, 68), (90, 72), (91, 78), (48, 82), (5, 78)])
    e.put(e.poly([(12, 50), (84, 50), (82, 76), (14, 76)], False), WOOD, 0.36, soft=1.6, form=0.3, tex=e.boards(X, Y, 12, 2, vary=0.05), edge=1, cast=0.4); e.put(e.poly([(6, 44), (90, 44), (92, 53), (4, 53)], False), WOOD, 0.62, soft=1.2, form=0.4, edge=1, cast=0.5)
    e.put(e.poly([(12, 4), (84, 4), (88, 46), (8, 46)], False), TEAL, 0.48, soft=2.4, form=0.3, edge=1, cast=0.5); e.put(e.poly([(16, 8), (80, 8), (82, 33), (14, 33)], False), CREAM, 0.72, soft=1.4, form=0.2, edge=0.9, cast=0)
    for i in range(5):
        e.put(e.rect(22 + i * 11, 37, 8, 6), REDP if i == 2 else LINEN, 0.6, soft=1, form=0.5, edge=0.9, cast=0.3)
    e.line([(32, 30), (48, 32), (64, 30)], 1.4, '#5a3622')
    return e


def reel(_=0):
    e = Easel(28, 28); X, Y = e.X, e.Y
    e.put(e.ell(14, 14, 11.6, 11.6), WOOD, 0.34, soft=1.4, form=0.3, tex=0.08 * np.sin(np.hypot(X - 14, Y - 14) * 3), edge=1); e.put(e.ell(14, 14, 7, 7), STEEL, 0.7, soft=1, form=0.4, edge=0.9)
    for a in (90, 210, 330):
        e.put(e.ell(14 + 4.2 * cos(radians(a)), 14 + 4.2 * sin(radians(a)), 2, 2), SOOT, 0.1, soft=0.6, edge=0.7)
    e.put(e.ell(14, 14, 1.8, 1.8), GOLD, 0.6, soft=0.6, form=0.4, edge=0.9)
    return e


def mike(_=0):
    e = Easel(36, 74)
    e.lies([(6, 64), (18, 61), (32, 64), (33, 69), (18, 72), (5, 69)])
    e.put(e.ell(18, 65, 10, 4), IRON, 0.44, soft=1.4, form=0.5, edge=1, cast=0.2); e.put(e.limb([(18, 65, 1.8), (18, 28, 1.6)]), STEEL, 0.6, soft=0.7, form=0.6, edge=1, cast=0.2)
    e.put(e.poly([(10, 5), (18, 1), (26, 5), (27, 19), (18, 27), (9, 19)]), STEEL, 0.60, soft=2.4, form=0.6, tex=(0.16 * (np.sin(e.Y * 2.1) > 0.2)).astype(np.float32), edge=1, cast=0.3); e.put(e.rect(8, 12, 20, 3.6), GOLD, 0.6, soft=0.8, form=0.5, edge=0.9, cast=0.2)
    return e


THINGS = {'tuongvai': wallpaper, 'cuaso': window, 'cua4': lambda: door4(0), 'cua4mo': lambda: door4(1), **{'cua%d' % k: (lambda k=k: door4(0, str(k))) for k in (1, 2, 3, 5)}, 'tuonghanh': corridor_wall, 'khungcua': doorway, 'cuave': painted_door, 'cuanv0': lambda: staff_door(0), 'cuanv1': lambda: staff_door(1), 'xeday0': lambda: trolley(0), 'xeday1': lambda: trolley(1), 'giuong': lambda: bed(0), 'chan': lambda: bed(1), 'giuongxep': lambda: cot(0), 'chanxep': lambda: cot(1), 'bantiep': guest_table, 'chaucay0': lambda: plant(0), 'chaucay1': lambda: plant(1), **{'vali%d' % k: (lambda k=k: luggage(k)) for k in range(4, 9)},
          'thanbay': lambda: cabin_wall(0), 'cuabay0': lambda: hatch(0), 'cuabay1': lambda: hatch(1), 'vach1': lambda: bulkhead(1), 'vach0': lambda: bulkhead(0), 'thungno0': lambda: bomb(0), 'thungno1': lambda: bomb(1), **{'kien%d' % k: (lambda k=k: cargo(k)) for k in range(3)}, 'mui07': cockpit,
          'xac07': wreck, 'trai12': camp, 'cotloa': pole, 'thaploa0': lambda: tower(0), 'thaploa1': lambda: tower(1), 'thuyen0': boat, 'thuyen5': lambda: boat(True), 'caubien': pier, 'mayghi': recorder, 'maiche0': lambda: lean(0), 'maiche1': lambda: lean(1)}
SMALL = {'loira0': lambda: exit_sign(0), 'loira1': lambda: exit_sign(1), 'coi0': lambda: beacon(0), 'coi1': lambda: beacon(1), 'khunganh0': lambda: frame(0), 'khunganh1': lambda: frame(1), 'loatuong': speaker, 'dentuong0': lambda: sconce(0), 'dentuong1': lambda: sconce(1), 'khaykhan': towels, **{'tra%d' % k: (lambda k=k: tea(k)) for k in range(4, 9)},
         **{'ghe07%d' % k: (lambda k=k: seat(k)) for k in (0, 6)}, **{'ghe07%d' % k: (lambda: seat(0)) for k in (1, 2, 3, 4, 5, 7, 8, 9, 10)}, 'ghelai': lambda: None, 'can0': lambda: lever(0), 'can1': lambda: lever(1), 'cuonbang': reel, 'micro': mike,
         **{n + str(k): (lambda f=f, k=k: f(k)) for n, f in (('tuao', wardrobe), ('tudau', nightstand), ('tulanh', fridge), ('giogiat', basket), ('thungrac', bin_)) for k in (0, 1)}, **{'tunuoc%d' % k: (lambda k=k: nightstand(k, False)) for k in (0, 1)}, 'tudau2': lambda: nightstand(2), 'gamgiuong': bed_low, 'thanhroi': bar_down}
