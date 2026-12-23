"""Chuyến Bay 07: the room without a window, the plane, the wreck on the island, the tower of loudspeakers.
Things as in things.py (one function, one Easel). The people are in bay_nguoi.py, the exhibits in bay_anh.py."""
from math import cos, pi, radians, sin

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from brush import FINE, SOFT, Ramp
from rig import (BONE, BRICK, EARTH, GOLD, IRON, LEATH, LINEN, NAVY, OCHRE, PAPER, PLUM, SKIN, SKY, SOOT, STEEL, STONEG, STRAW, TEAL, WINE, WOOD, INKH, BRNH)
from stuff import *  # noqa: F401,F403
from stuff import Easel, rnd, step
import brush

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
        e.wash(e.rect(5, 6, 36, 28), '#fff2c4', 0.9, 0.4); e.al[:] = np.maximum(e.al, np.asarray(e.rect(5, 6, 36, 28), np.float32) / 255); e.put(e.ell(23, 5, 1.6, 1.6), IRON, 0.6, soft=0.5, form=0.5, edge=0.9); return e
    e.line([(11, 8), (23, 1), (35, 8)], 1, '#4a3428')
    e.put(e.rect(3, 6, 40, 30), WOOD, 0.36, soft=1.2, form=0.5, edge=1, cast=0.6); e.put(e.rect(7, 10, 32, 22), CREAM, 0.62, soft=1, form=0.1, edge=0.8, cast=0)
    e.wash(e.rect(7, 10, 32, 9), '#9ab0b8', 0.7, 0.4); e.put(e.poly([(9, 17), (33, 13), (37, 15), (35, 18), (12, 20)]), HULL, 0.7, soft=1, form=0.3, edge=0.7)
    for i in range(8):
        x = 10 + i * 3.7; e.put(e.ell(x, 23.4 - (i % 2), 1.6, 1.7), CREAM if i not in (0,) else SKIN, 0.95 if i else 0.7, soft=0.5, form=0.1, edge=0.9); e.put(e.rect(x - 1.8, 25.4, 3.6, 6), [WINE, TEAL, NAVY, OCHRE][i % 4], 0.5, soft=0.5, edge=0.6)
    return e


def door4(open_):
    """A room door with a 4 on it, and a hole as round as a punched ticket."""
    e = Easel(76, 116); X, Y = e.X, e.Y
    e.put(e.rect(4, 6, 68, 110), WOOD, 0.34, soft=1.6, form=0.4, tex=0.05 * e.at(FINE, X, Y, 5), edge=1, cast=0.6)
    inner = e.rect(11, 13, 54, 103); e.put(inner, SOOT, 0.10, soft=4, form=0, fall=0, edge=0.8, cast=0)
    if open_:
        for i in range(5):                             # a corridor: boards going away, a lamp far off
            e.wash(e.poly([(11, 116 - i * 5), (65, 116 - i * 5), (58, 111 - i * 5), (18, 111 - i * 5)], False), '#5a4048', 0.34 - i * 0.06, 0.8, inner)
        e.wash(e.ell(38, 52, 13, 17), '#8a7ac0', 0.35, 5, inner); e.wash(e.ell(38, 50, 3, 4), '#ffe9a8', 1, 1, inner)
        e.put(e.poly([(11, 13), (20, 19), (20, 110), (11, 116)], False), TEAL, 0.30, soft=1, form=0.3, edge=1, cast=0.3)
        return e
    e.put(e.rect(12, 14, 52, 102), TEAL, 0.50, soft=1.4, form=0.2, fall=0.1, tex=0.05 * e.at(SOFT, X, Y, 9), edge=1, cast=0.3)
    for y, h in ((66, 20), (90, 20)):
        e.put(e.rect(18, y, 40, h), TEAL, 0.42, soft=1.2, form=-0.34, edge=0.9, cast=0)
    e.put(e.poly([(24, 20), (52, 20), (52, 38), (24, 38)], False), GOLD, 0.52, soft=1, form=0.4, edge=1, cast=0.5); write(e, 38, 29, '4', 17, '#3a2016')
    e.put(e.ell(38, 51, 8.6, 8.6), GOLD, 0.44, soft=1.2, form=0.5, edge=1, cast=0.5); e.put(e.ell(38, 51, 5.8, 5.8), SOOT, 0.02, soft=1, form=0, edge=0.9, cast=0)
    e.put(e.ell(56, 63, 3.4, 3.4), GOLD, 0.62, soft=1, form=0.6, edge=1, cast=0.5); e.put(e.rect(54.4, 67, 3.2, 6), GOLD, 0.4, soft=0.6, form=0.4, edge=0.9, cast=0.3)
    e.wash(e.rect(12, 108, 52, 8), '#0c0812', 0.6, 1.4)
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
        q = e.poly([(3, 9), (37, 3), (71, 9), (72, 66, 1), (2, 66, 1)])
        patch = (((np.floor(X / 12) + np.floor(Y / 12)) % 2) * 0.10 - 0.05 + 0.07 * e.at(SOFT, X, Y, 9)).astype(np.float32)
        e.put(q, MINT, 0.56, soft=5, form=0.34, fall=0.10, tex=patch, edge=1, cast=0.4, folds=[([(18, 16), (14, 40), (18, 62)], 2.2, -0.14), ([(54, 14), (59, 38), (54, 62)], 2.2, -0.14), ([(37, 18), (36, 58)], 2, 0.10)])
        e.put(e.poly([(2, 8), (37, 1.6), (72, 8), (71, 18), (37, 12), (3, 18)]), CREAM, 0.80, soft=2, form=0.3, edge=1, cast=0.5)
        for x in range(8, 70, 12):
            for y in range(26, 62, 12):
                e.wash(e.ell(x + 4, y + 2, 1.8, 1.8), '#f6fff0', 0.7, 0.2, q)
        e.put(e.rect(1, 63, 72, 9), WOOD, 0.46, soft=1.4, form=0.4, tex=e.boards(Y, X, 9, 3, vary=0.04), edge=1, cast=0.5)
        return e
    e.lies([(2, 98), (72, 98), (74, 106), (4, 110)])
    e.put(e.poly([(4, 40, 1), (4, 14), (12, 6), (28, 6), (37, 2), (46, 6), (62, 6), (70, 14), (70, 40, 1)]), WOOD, 0.44, soft=2.2, form=0.4, tex=e.boards(X, Y, 11, 7, vary=0.06), edge=1, cast=0.5)
    e.put(e.poly([(12, 34, 1), (12, 17), (20, 12), (54, 12), (62, 17), (62, 34, 1)]), WOOD, 0.34, soft=1.4, form=-0.3, edge=0.9, cast=0)
    for dx, r in ((-6, 3.2), (0, 4.8), (6, 3.4)):
        e.wash(e.ell(37 + dx, 20 - r * 0.3, r, r * 0.9), '#e8c884', 0.8, 0.3)
    e.put(e.rect(4, 34, 66, 68), CREAM, 0.70, soft=3, form=0.24, tex=0.05 * e.at(SOFT, X, Y, 8), edge=1, cast=0.4)
    e.put(e.poly([(12, 32), (37, 29), (62, 32), (65, 42), (60, 50), (37, 52), (14, 50), (9, 42)]), CREAM, 0.88, soft=4, form=0.4, edge=1, cast=0.5, folds=[([(20, 38), (26, 42)], 1.6, -0.16), ([(54, 38), (48, 42)], 1.6, -0.16)])
    e.put(e.rect(1, 98, 72, 9), WOOD, 0.46, soft=1.4, form=0.4, tex=e.boards(Y, X, 9, 3, vary=0.04), edge=1, cast=0.4)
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
    e = Easel(80, 104); X, Y = e.X, e.Y
    e.lies([(16, 92), (42, 88), (68, 92), (68, 99), (40, 102), (14, 98)])
    e.put(e.poly([(18, 66, 1), (62, 66, 1), (60, 82), (54, 97), (26, 97), (20, 82)]), TEAL if not dead else TEAL, 0.52, soft=4, form=0.44, tex=0.05 * e.at(SOFT, X, Y, 6), edge=1, cast=0.4); e.put(e.rect(15, 61, 50, 8), TEAL, 0.62, soft=1.6, form=0.4, edge=1, cast=0.5); e.line([(22, 80), (40, 84), (58, 80)], 2, '#e8c884', 0.9)
    e.put(e.ell(40, 62, 21, 3.6), EARTH, 0.24, soft=1.4, edge=0.9, cast=0)
    G = Ramp('16302c 245a3c 3c8a48 6cb85a a6dc7a e0f6b0') if not dead else Ramp('2a2420 4c4030 746240 988252 b8a470 d6c89a')
    e.put(e.limb([(40, 62, 2.6), (38, 44, 2.2), (41, 26, 1.6)]), WOOD, 0.44, soft=1, form=0.4, edge=1)
    L = ((40, 24, 40, 2), (39, 34, 12, 16), (41, 32, 68, 14), (38, 44, 6, 34), (41, 42, 74, 32), (39, 52, 12, 52), (41, 52, 70, 52)) if not dead else ((40, 28, 52, 40), (39, 34, 20, 54), (41, 36, 62, 58), (38, 44, 12, 68), (41, 46, 70, 72), (39, 54, 26, 80), (41, 54, 58, 82))
    for i, (x0, y0, x1, y1) in enumerate(L):
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2 - (5 if not dead else -1); w = 7.4 if not dead else 5
        e.put(e.limb([(x0, y0, 1.2), (mx, my, w), (x1, y1, 0.8)]), G, 0.56 - 0.02 * i, soft=2.6, form=0.46, edge=1, cast=0.5); e.line([(x0, y0), (mx, my), (x1, y1)], 1.0, '#d8f0a0' if not dead else '#d6c89a', 0.6)
    return e


def luggage(_=0):
    """Four strange cases with four well-known names on the tags."""
    e = Easel(200, 84); X, Y = e.X, e.Y
    e.lies([(4, 72), (100, 68), (196, 72), (197, 79), (100, 82), (3, 79)])
    def case(x, y, w, h, R, l, band=GOLD):
        e.put(e.limb([(x + w / 2 - 9, y + 1, 2), (x + w / 2 - 7, y - 6, 2), (x + w / 2 + 7, y - 6, 2), (x + w / 2 + 9, y + 1, 2)]), LEATH, 0.34, soft=0.8, form=0.4, edge=1)
        e.put(e.poly([(x, y + 4), (x + 4, y), (x + w - 4, y), (x + w, y + 4), (x + w, y + h - 3), (x + w - 3, y + h), (x + 3, y + h), (x, y + h - 3)]), R, l, soft=2.4, form=0.4, tex=0.06 * e.at(SOFT, X, Y, 7), edge=1, cast=0.5)
        for q in (0.2, 0.74):
            e.put(e.rect(x + w * q, y, 5, h), band, 0.44, soft=0.8, form=0.4, edge=0.8, cast=0.2)
        e.line([(x + 2, y + h * 0.42), (x + w - 2, y + h * 0.42)], 1.2, '#1c1216', 0.8)
    def tag(x, y, r):
        e.line([(x, y - 8), (x + 1, y)], 1, '#e8dcc0'); e.spin(x, y, r); e.put(e.poly([(x - 5, y + 2), (x, y - 1), (x + 5, y + 2), (x + 5, y + 15), (x - 5, y + 15)], False), OCHRE, 0.80, soft=0.6, form=0.2, edge=1, cast=0.5); e.line([(x - 3, y + 6), (x + 3, y + 6)], 1, '#5a3622'); e.line([(x - 3, y + 9), (x + 2, y + 9)], 1, '#5a3622'); e.spin()
    case(8, 34, 58, 42, BRICK, 0.5); case(74, 28, 50, 48, NAVY, 0.6); case(132, 38, 60, 38, OCHRE, 0.5, LEATH); case(84, 6, 44, 24, MINT, 0.5, LEATH)
    tag(42, 36, 8); tag(104, 34, -8); tag(164, 42, 6); tag(112, 10, -6)
    return e


def tea(_=0):
    e = Easel(62, 36); X, Y = e.X, e.Y
    e.lies([(4, 26), (31, 23), (58, 26), (59, 31), (30, 34), (3, 31)])
    e.put(e.ell(31, 23, 27, 8.6), WOOD, 0.36, soft=1.6, form=0.3, edge=1, cast=0.3); e.put(e.ell(31, 21, 24, 6.6), WOOD, 0.60, soft=1, form=-0.2, tex=e.boards(Y, X, 4, 2, vary=0.05), edge=0.9, cast=0)
    for i, (x, y) in enumerate(((16, 17), (27, 20), (38, 20), (48, 17))):
        e.put(e.poly([(x - 5, y - 6, 1), (x + 5, y - 6, 1), (x + 3.6, y + 2), (x, y + 3.4), (x - 3.6, y + 2)]), CREAM, 0.78, soft=1.6, form=0.5, edge=1, cast=0.4); e.put(e.ell(x, y - 6, 4.6, 1.7), Ramp('3a2016 70421c a86a28 cf9a3e e8c868 f8eaa8'), 0.5, soft=0.6, edge=0.9, cast=0); e.line([(x - 3, y - 1), (x + 3, y - 1)], 1, '#63b4e4', 0.9)
    return e


# ==== Chuyến 07 ==============================================================================================
DUSK = Ramp('2a1c50 5a3a80 a8567c ea8a5a ffc46a fff0b0')         # the sky at six in the evening, always
SEAT = Ramp('1c1e44 2e3a78 4a62aa 7290cc a4c0e4 dcecf6')


def cabin_wall(k):
    """One seat row of the plane's side: a round window with the same sunset in it, a locker above, a strip of light."""
    e = Easel(192, 112); X, Y = e.X, e.Y
    e.put(e.rect(0, 0, 192, 112), HULL, 0.70, soft=1, form=0, fall=0.12, tex=0.04 * e.at(SOFT, X, Y, 30), edge=0, cast=0)
    e.put(e.rect(0, 0, 192, 28), HULL, 0.56, soft=3, form=0.3, edge=1, cast=0.6)                 # lockers
    for x in (4, 100):
        e.put(e.poly([(x, 4), (x + 88, 4), (x + 88, 20), (x + 84, 24), (x + 4, 24), (x, 20)], False), HULL, 0.76, soft=1.6, form=0.4, edge=0.9, cast=0.3); e.put(e.rect(x + 36, 18, 16, 4), STEEL, 0.4, soft=0.8, form=0.5, edge=0.9)
    e.wash(e.rect(0, 28, 192, 5), '#fff3c0', 0.85, 0.8); e.wash(e.rect(0, 33, 192, 8), '#2a3044', 0.14, 3)
    for x in (0, 96, 191):                                                                      # frames of the hull, rivets
        e.line([(x, 28), (x, 112)], 2, '#7c8ea2'); e.line([(x + 1.6, 28), (x + 1.6, 112)], 1, '#fafdf8', 0.8)
        for y in range(36, 110, 9):
            e.wash(e.ell(x + 5, y, 1, 1), '#7c8ea2', 0.9, 0.2)
    for x in (48, 144):
        e.put(e.ell(x, 60, 21, 23), HULL, 0.80, soft=2, form=0.44, edge=1, cast=0.4); m = e.put(e.ell(x, 60, 15, 17), DUSK, 0.52, soft=1, form=0, tex=e.slope(42, 78, -0.40, 0.42), edge=1, cast=0)
        e.wash(e.rect(x - 15, 68, 30, 12), '#5a3a80', 0.6, 0.4, m); e.wash(e.ell(x + 3, 67, 5, 5), '#fff6cc', 1, 0.6, m); e.wash(e.rect(x - 15, 68.4, 30, 12), '#6a4488', 0.75, 0.2, m)
        for i in range(3):
            e.line([(x - 4 + i * 2, 71 + i * 2.6), (x + 9 - i * 2, 71 + i * 2.6)], 1.1, '#ffc46a', 0.9, m)
        e.put(e.poly([(x - 15, 43), (x + 15, 43), (x + 14, 50 + (k * 5)), (x - 14, 50 + (k * 5))], False), CREAM, 0.74, soft=1, form=0.3, edge=0.8, cast=0.4, clip=m)
        e.line([(x - 9, 52 + k * 5), (x - 11, 64)], 1.3, '#ffffff', 0.6, m)
    e.put(e.rect(0, 92, 192, 20), HULL, 0.42, soft=1.6, form=0.3, edge=1, cast=0.4); e.line([(0, 97), (192, 97)], 1.6, '#c25a6c')
    return e


def seat(who):
    """0 empty. 1-4 somebody asleep under a blanket with a mask over the eyes; 5 a small girl. 6: only the near edge, laid over whoever sits."""
    e = Easel(60, 76); X, Y = e.X, e.Y
    if who == 6:
        for x in (4, 47):
            e.put(e.poly([(x, 42), (x + 9, 42), (x + 9, 66), (x, 66)]), SEAT, 0.40, soft=2, form=0.44, edge=1, cast=0.4); e.put(e.poly([(x - 1, 39), (x + 10, 39), (x + 10, 45), (x - 1, 45)]), STEEL, 0.6, soft=1.2, form=0.5, edge=1, cast=0.4)
        e.put(e.poly([(12, 50), (30, 53), (48, 50), (48, 68), (12, 68)]), SEAT, 0.54, soft=4, form=0.4, edge=1, cast=0.4)
        e.put(e.limb([(12, 52, 1.8), (30, 55, 1.8), (48, 52, 1.8)]), LINEN, 0.6, soft=0.8, form=0.4, edge=1, cast=0.4); e.put(e.rect(26, 51.6, 9, 6.4), STEEL, 0.66, soft=1, form=0.5, edge=1, cast=0.4)
        return e
    e.lies([(4, 66), (30, 63), (56, 66), (58, 72), (30, 75), (2, 72)])
    e.put(e.poly([(9, 50, 1), (9, 14), (13, 5), (30, 2), (47, 5), (51, 14), (51, 50, 1)]), SEAT, 0.50, soft=5, form=0.42, tex=0.05 * e.at(FINE, X, Y, 4), edge=1, cast=0.4)
    e.put(e.poly([(15, 18), (15, 8), (30, 5.4), (45, 8), (45, 18), (30, 20)]), CREAM, 0.80, soft=2, form=0.3, edge=0.9, cast=0.3)
    e.put(e.poly([(10, 46), (30, 43), (50, 46), (52, 62), (48, 69), (12, 69), (8, 62)]), SEAT, 0.62, soft=4, form=0.4, edge=1, cast=0.5)
    if who:
        small_ = who == 5; cy = 25 if not small_ else 33; skin = SKIN; hair = [INKH, BRNH, INKH, STONEG, INKH][who - 1]; top = [WINE, OCHRE, MINT, PLUM, ROSE][who - 1]; tilt = [3, -4, 2, -3, 5][who - 1]; hx = 30 + tilt * 0.5; r = 9.4 if not small_ else 8.6
        e.put(e.poly([(16 + 3 * small_, cy + 12), (30, cy + 8), (44 - 3 * small_, cy + 12), (47 - 3 * small_, 60), (13 + 3 * small_, 60)]), top, 0.52, soft=3, form=0.4, edge=1, cast=0.4)
        e.put(e.poly([(hx - r - 2, cy + 3), (hx - r - 1, cy - 6), (hx - 4, cy - r - 3), (hx + 5, cy - r - 3), (hx + r + 1, cy - 5), (hx + r + 2, cy + 3), (hx + r - 2, cy + 6), (hx - r + 2, cy + 6)]), hair, 0.40, soft=3, form=0.4, edge=1, cast=0.4)
        e.put(e.ell(hx, cy + 1, r - 0.6, r - 0.8), skin, 0.72, soft=3, form=0.24, edge=0.9, cast=0.3)
        e.put(e.poly([(hx - r, cy - 2), (hx - r + 2, cy - 7), (hx - 2, cy - r - 1), (hx + 5, cy - r), (hx + r, cy - 4), (hx + 3, cy - 5), (hx - 3, cy - 3)]), hair, 0.52, soft=2, form=0.4, edge=0.9, cast=0.3)
        e.put(e.poly([(hx - r - 0.4, cy - 1.6), (hx, cy - 2.6), (hx + r + 0.4, cy - 1.6), (hx + r - 0.6, cy + 3.4), (hx + 2.4, cy + 4), (hx, cy + 2), (hx - 2.4, cy + 4), (hx - r + 0.6, cy + 3.4)]), LILAC, 0.62, soft=1.8, form=0.4, edge=1, cast=0.4)
        e.line([(hx - 5, cy + 0.2), (hx - 3, cy + 1.6), (hx - 1.4, cy + 0.2)], 1.1, '#3a2458'); e.line([(hx + 1.6, cy + 0.2), (hx + 3.4, cy + 1.6), (hx + 5, cy + 0.2)], 1.1, '#3a2458')
        e.put(e.ell(hx + 0.4, cy + 6.4, 1.5, 1.1), WINE, 0.2, soft=0.5, edge=0.4)
        if small_:
            for q in (-1, 1):
                e.put(e.ell(hx + q * 10.6, cy - 5, 3.6, 3.2), hair, 0.5, soft=1.2, form=0.4, edge=1, cast=0.3); e.put(e.ell(hx + q * 8.4, cy - 5.6, 1.6, 1.6), ROSE, 0.6, soft=0.6, edge=0.8)
        B = [TEAL, MINT, SEAT, OCHRE, CREAM][who - 1]
        e.put(e.poly([(12, 48), (30, 44), (48, 48), (51, 62), (48, 70), (12, 70), (9, 62)]), B, 0.56, soft=4, form=0.4, edge=1, cast=0.5, folds=[([(20, 50), (18, 66)], 1.8, -0.16), ([(38, 50), (42, 66)], 1.8, -0.16)])
        if small_:            # the drawing she fell asleep over
            e.spin(30, 56, -7); e.put(e.rect(20, 49, 20, 14), CREAM, 0.86, soft=0.6, form=0.1, edge=1, cast=0.5); e.wash(e.rect(21, 56, 18, 6), '#3a86cc', 0.95, 0.2); e.wash(e.ell(36, 52.4, 2, 2), '#ffb02e', 1, 0.1); e.spin()
    for x in (3, 48):
        e.put(e.poly([(x, 42), (x + 9, 42), (x + 9, 66), (x, 66)]), SEAT, 0.38, soft=2, form=0.44, edge=1, cast=0.4); e.put(e.poly([(x - 1, 39), (x + 10, 39), (x + 10, 45), (x - 1, 45)]), STEEL, 0.6, soft=1.2, form=0.5, edge=1, cast=0.4)
    return e


def hatch(open_):
    """The back door of the plane: a wheel and a sign nobody follows, or the evening itself and a great deal of wind."""
    e = Easel(96, 116); X, Y = e.X, e.Y
    e.put(e.poly([(6, 116, 1), (6, 22), (14, 8), (30, 3), (66, 3), (82, 8), (90, 22), (90, 116, 1)]), OCHRE, 0.60, soft=2.4, form=0.4, tex=(0.30 * (np.sin((X + Y) * 0.42) > 0) - 0.15).astype(np.float32), edge=1, cast=0.6)
    m = e.poly([(14, 116, 1), (14, 26), (21, 14), (33, 10), (63, 10), (75, 14), (82, 26), (82, 116, 1)])
    if open_:
        e.put(m, DUSK, 0.5, soft=1, form=0, tex=e.slope(10, 116, -0.44, 0.46), edge=1, cast=0)
        for x, y, r in ((30, 84, 11), (46, 90, 13), (66, 82, 10), (22, 98, 12), (76, 100, 12), (50, 106, 15)):
            e.wash(e.ell(x, y, r * 1.5, r * 0.7), '#fff0d0', 0.85, 0.5, m)
        e.wash(e.ell(60, 58, 9, 9), '#fff8dc', 1, 0.8, m)
        e.wash(e.poly([(28, 112), (40, 104), (58, 105), (70, 113), (60, 118), (34, 118)]), '#2a6a4a', 0.95, 0.4, m); e.wash(e.poly([(28, 112), (40, 108), (58, 109), (70, 113)]), '#f0d890', 0.7, 0.4, m)
        return e
    e.put(m, HULL, 0.60, soft=2.4, form=0.3, edge=1, cast=0.4); e.put(e.ell(48, 40, 13, 14), HULL, 0.76, soft=1.6, form=0.5, edge=1, cast=0.4); q = e.put(e.ell(48, 40, 9, 10), DUSK, 0.5, soft=1, form=0, tex=e.slope(30, 50, -0.3, 0.4), edge=1, cast=0)
    e.put(e.rect(22, 62, 52, 14), REDP, 0.56, soft=1, form=0.3, edge=1, cast=0.4); write(e, 48, 69, 'CỬA SAU', 10, '#fff3dc')
    e.put(e.limb([(48 + 13 * cos(a), 94 + 11 * sin(a), 2.4) for a in (i / 20 * 2 * pi for i in range(21))]), REDP, 0.6, soft=1.2, form=0.5, edge=1, cast=0.5)
    for a in (0, 60, 120):
        e.put(e.limb([(48 - 12 * cos(radians(a)), 94 - 10 * sin(radians(a)), 1.6), (48 + 12 * cos(radians(a)), 94 + 10 * sin(radians(a)), 1.6)]), REDP, 0.5, soft=0.8, form=0.4, edge=0.9, cast=0.2)
    return e


def lever(down):
    e = Easel(34, 60)
    e.put(e.poly([(6, 34), (28, 34), (30, 57), (4, 57)], False), STEEL, 0.44, soft=1.4, form=0.4, edge=1, cast=0.4); e.put(e.rect(14.4, 36, 5, 17), SOOT, 0.1, soft=1, edge=0.9, cast=0)
    y = (12, 50)[down]
    e.put(e.limb([(17, 42, 2.6), (17, y, 2.2)]), STEEL, 0.66, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.ell(17, y, 5.6, 5.4), REDP, 0.62, soft=1.8, form=0.6, edge=1, cast=0.4); e.line([(14.6, y - 2.6), (16.6, y - 3.4)], 1.3, '#ffe0c8')
    return e


def bulkhead(shut):
    """The wall before the hold: a grey door, a warning, a lock with four wheels of numbers."""
    e = Easel(150, 122); X, Y = e.X, e.Y
    if not shut:
        for x in (0, 130):
            e.put(e.rect(x, 8, 20, 114), HULL, 0.5, soft=2.4, form=0.4, edge=1, cast=0.5)
        e.put(e.rect(0, 2, 150, 16), OCHRE, 0.6, soft=1.4, form=0.3, tex=(0.30 * (np.sin((X + Y) * 0.42) > 0) - 0.15).astype(np.float32), edge=1, cast=0.6); return e
    e.put(e.rect(0, 6, 150, 116), HULL, 0.46, soft=2.4, form=0.3, tex=0.05 * e.at(SOFT, X, Y, 14), edge=1, cast=0.5); e.put(e.rect(0, 2, 150, 10), OCHRE, 0.6, soft=1.4, form=0.3, tex=(0.30 * (np.sin((X + Y) * 0.42) > 0) - 0.15).astype(np.float32), edge=1, cast=0.6)
    e.put(e.poly([(12, 22), (138, 22), (138, 122), (12, 122)], False), HULL, 0.62, soft=2, form=0.4, edge=1, cast=0.5); e.line([(75, 24), (75, 122)], 2.2, '#2a3044')
    for x in (20, 130):
        for y in (32, 60, 88, 112):
            e.put(e.ell(x, y, 2, 2), STEEL, 0.6, soft=0.8, form=0.5, edge=0.9)
    write(e, 46, 40, 'KHOANG', 11, '#2a3044', 0.9); write(e, 105, 40, 'HÀNG', 11, '#2a3044', 0.9)
    e.put(e.rect(48, 58, 54, 26), STEEL, 0.34, soft=1.6, form=0.4, edge=1, cast=0.6)
    for i in range(4):
        e.put(e.rect(52 + i * 11.8, 62, 10, 17), CREAM, 0.84, soft=2, form=0.4, edge=1, cast=0); write(e, 57 + i * 11.8, 70.6, '0247'[i], 11, '#1c1216')
    e.put(e.limb([(66, 94, 3), (84, 94, 3)]), REDP, 0.6, soft=1.2, form=0.5, edge=1, cast=0.5)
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
    e = Easel(80, 78); X, Y = e.X, e.Y
    e.lies([(4, 66), (40, 62), (76, 66), (77, 72), (40, 76), (3, 72)])
    if k == 0:                      # sacks and a net
        for x, y, w, R, l in ((26, 46, 20, STRAW, .5), (54, 48, 20, LINEN, .5), (40, 28, 19, STRAW, .6)):
            e.put(e.poly([(x - w, y + 16), (x - w * .9, y - 2), (x - w * .3, y - 12), (x + w * .3, y - 12), (x + w * .9, y - 2), (x + w, y + 16), (x, y + 21)]), R, l, soft=5, form=0.44, tex=0.05 * np.sin(X * 2.4) + 0.05 * np.sin(Y * 2.4), edge=1, cast=0.5); e.put(e.limb([(x - 5, y - 11, 1.6), (x + 5, y - 11, 1.6)]), LEATH, 0.4, soft=0.6, form=0.4, edge=0.9)
    elif k == 1:                    # a crate with somebody's bicycle in it
        e.put(e.rect(6, 22, 68, 46), WOOD, 0.52, soft=1.6, form=0.3, tex=e.boards(Y, X, 11, 3, vary=0.08), edge=1, cast=0.4); e.put(e.poly([(4, 14), (76, 14), (74, 24), (6, 24)], False), WOOD, 0.68, soft=1.2, form=0.3, tex=e.boards(Y, X, 5, 2, vary=0.05), edge=1, cast=0.5)
        for a, b in (((8, 26), (72, 64)), ((72, 26), (8, 64))):
            e.put(e.limb([(*a, 3), (*b, 3)]), WOOD, 0.62, soft=1, form=0.4, edge=1, cast=0.5)
    else:                           # suitcases nobody collected
        for x, y, w, h, R in ((8, 40, 62, 28, WINE), (14, 20, 52, 21, TEAL), (22, 6, 36, 15, OCHRE)):
            e.put(e.poly([(x, y + 3), (x + 3, y), (x + w - 3, y), (x + w, y + 3), (x + w, y + h), (x, y + h)]), R, 0.5, soft=2.4, form=0.4, tex=0.05 * e.at(SOFT, X, Y, 6), edge=1, cast=0.5)
            for q in (.22, .68):
                e.put(e.rect(x + w * q, y, 4.6, h), GOLD, 0.44, soft=0.8, form=0.4, edge=0.8, cast=0.2)
    return e


def cockpit(_=0):
    """The nose from inside: panes with the evening in them, a desk full of dials that all say the same."""
    e = Easel(120, 350); X, Y = e.X, e.Y
    e.put(e.poly([(30, 6), (84, 30), (112, 90), (118, 175), (112, 260), (84, 322), (30, 346)]), HULL, 0.44, soft=3, form=0.3, edge=1, cast=0.4)
    for i, (y0, y1, x0, x1) in enumerate(((36, 92, 84, 100), (100, 170, 101, 107), (180, 250, 107, 101), (258, 314, 100, 84))):
        m = e.put(e.poly([(62, y0), (x0, y0), (x1, y1), (62, y1)], False), DUSK, 0.52, soft=1, form=0, tex=e.slope(30, 320, 0.30, -0.10), edge=1, cast=0.3); e.wash(e.ell(92, 190, 13, 13), '#fff8dc', 1, 2, m); e.line([(68, y0 + 8), (78, y0 + 30)], 2, '#ffffff', 0.4, m)
    e.put(e.poly([(14, 14), (60, 26), (66, 60), (66, 292), (60, 326), (14, 338)]), STEEL, 0.34, soft=3, form=0.4, tex=0.04 * e.at(FINE, X, Y, 5), edge=1, cast=0.6)
    for y in range(46, 320, 34):
        for x in (28, 50):
            e.put(e.ell(x, y, 9, 9), CREAM, 0.80, soft=1.4, form=0.4, edge=1, cast=0.4); e.line([(x, y), (x, y - 6)], 1.4, '#c83a2e'); e.line([(x, y), (x + 1.4, y + 4)], 1.8, '#1c1216')
    for y in range(62, 316, 34):
        for i in range(4):
            e.wash(e.ell(22 + i * 11, y, 2.2, 2.2), ('#6ad46a', '#ffcf40', '#ff6a4a', '#63b4e4')[(i + y // 34) % 4], 1, 0.3)
    e.put(e.limb([(10, 150, 3), (10, 200, 3)]), IRON, 0.4, soft=1, form=0.5, edge=1, cast=0.4); e.put(e.limb([(4, 158, 3.4), (4, 192, 3.4)]), LEATH, 0.5, soft=1.2, form=0.5, edge=1, cast=0.4)
    return e


# ==== Đảo ====================================================================================================
def wreck(_=0):
    """Flight 07, seven years after: the nose in the sand, a tree through the cabin, the number on the tail."""
    e = Easel(330, 210); X, Y = e.X, e.Y
    e.lies([(14, 176), (90, 160), (200, 156), (300, 164), (322, 178), (280, 196), (150, 204), (40, 198)])
    G = Ramp('10302a 1e5238 347c46 58a852 92d068 d2f08e')
    e.put(e.poly([(214, 96, 1), (246, 18, 1), (284, 12, 1), (290, 24), (282, 104, 1)]), HULL, 0.60, soft=4, form=0.4, tex=0.06 * e.at(SOFT, X, Y, 10), edge=1, cast=0.5)
    e.put(e.poly([(228, 62), (238, 38), (286, 34), (284, 60)], False), REDP, 0.52, soft=1.4, form=0.2, tex=0.08 * e.at(SOFT, X, Y, 5), edge=0.6, cast=0); write(e, 262, 49, '07', 24, '#fff3dc', 0.95, 0)
    body = e.put(e.poly([(16, 158), (22, 128), (52, 106), (110, 96), (200, 92), (276, 92), (308, 104), (314, 120), (300, 140), (220, 164), (120, 178), (48, 180)]), HULL, 0.60, soft=16, form=0.5, fall=0.2, tex=0.06 * e.at(SOFT, X, Y, 14), edge=1, cast=0.5)
    e.put(e.poly([(30, 142), (120, 130), (230, 118), (308, 110), (312, 122), (240, 134), (120, 148), (24, 158)]), REDP, 0.46, soft=1.4, form=0.1, tex=0.12 * e.at(SOFT, X, Y, 6), edge=0.4, cast=0, clip=body)
    for i, (x, y) in enumerate(((66, 121), (92, 116), (206, 104), (232, 102), (258, 102))):
        e.put(e.ell(x, y, 8, 8.6), HULL, 0.72, soft=1.2, form=0.5, edge=1, cast=0.4); e.put(e.ell(x, y, 5.2, 5.8), SOOT, 0.12, soft=1, edge=0.8, cast=0)
        e.streak(x, y + 7, 22, 6, '#1a1218', 0.7, body, x)
    tear = e.poly([(118, 98), (130, 90), (142, 98), (158, 88), (172, 94), (186, 90), (188, 112), (178, 122), (184, 140), (170, 150), (160, 162), (146, 152), (132, 168), (124, 148), (112, 138), (122, 122)], False)
    e.put(tear, SOOT, 0.08, soft=5, form=-0.2, edge=1, cast=0)
    for i in range(6):                     # ribs
        x = 122 + i * 11; e.line([(x, 96 - (i % 2) * 3), (x + 2, 152)], 2.4, '#8a5a3a', 0.9, tear)
    e.wash(e.ell(150, 100, 60, 34), '#120c14', 0.5, 9, body)
    e.put(e.limb([(150, 176, 9), (147, 140, 7.4), (154, 96, 6), (148, 58, 4.6), (156, 34, 3)]), Ramp('1c1216 3c271f 5f402c 83603e a58257 c4a678'), 0.5, soft=3, form=0.44, tex='up', grain=0.14, edge=1, cast=0.5)
    e.put(e.limb([(152, 82, 4), (174, 62, 3), (190, 54, 2)]), WOOD, 0.48, soft=2, form=0.4, edge=1, cast=0.3); e.put(e.limb([(149, 66, 3.6), (126, 50, 2.6), (112, 46, 2)]), WOOD, 0.48, soft=2, form=0.4, edge=1, cast=0.3)
    e.crown([(112, 44, 28, 20), (192, 46, 28, 20), (152, 28, 42, 25), (134, 52, 24, 14), (176, 58, 22, 13)], G, size=4.4, clump=15, seed=4, lum=0.52)
    e.put(e.poly([(96, 172), (150, 156), (190, 162), (214, 180), (170, 200), (110, 198)]), HULL, 0.40, soft=4, form=0.4, tex=0.08 * e.at(SOFT, X, Y, 8), edge=1, cast=0.6); e.put(e.limb([(110, 176, 2), (198, 180, 2)]), REDP, 0.44, soft=1, form=0.3, edge=0.6)
    e.put(e.poly([(4, 178), (20, 160), (52, 168), (96, 180), (88, 196), (30, 198)]), Ramp('4a3428 7a5a3a b08a52 d8b87a f0daa4 faf0cc'), 0.6, soft=5, form=0.3, tex=0.05 * e.at(FINE, X, Y, 4), edge=0.8, cast=0.4)
    e.line([(84, 122), (74, 142), (80, 160)], 2.4, '#3a3444'); e.put(e.poly([(74, 156), (88, 157), (90, 162), (82, 164.6), (74, 162)]), SOOT, 0.3, soft=1.4, form=0.4, edge=1, cast=0.4)       # the mask, hanging by its band
    for x0, x1, y, sd, n in ((20, 110, 196, 1, 13), (190, 316, 176, 2, 15), (120, 200, 200, 3, 9)):
        e.tufts(x0, x1, y, sd, n, 9)
    e.moss(e.cut(body, e.mask(Y > 138), True), 0.2, 6)
    return e


def camp(_=0):
    """Where seat 12 lived: a parachute for a roof, seven years scratched into a door, a fire that is still warm."""
    e = Easel(230, 150); X, Y = e.X, e.Y
    e.lies([(8, 126), (80, 116), (190, 118), (224, 128), (200, 142), (90, 147), (14, 140)])
    e.put(e.limb([(34, 128, 3), (40, 30, 2.6)]), WOOD, 0.44, soft=1.2, form=0.4, edge=1); e.put(e.limb([(150, 126, 3), (142, 24, 2.6)]), WOOD, 0.44, soft=1.2, form=0.4, edge=1)
    e.put(e.poly([(42, 50), (142, 46), (148, 122), (36, 124)], False), SOOT, 0.16, soft=8, edge=0.9, cast=0)
    e.put(e.rect(56, 62, 32, 56), HULL, 0.52, soft=1.6, form=0.3, edge=1, cast=0.4)                # the cabin door, with tally marks
    for j in range(5):
        for i in range(4):
            e.line([(61 + i * 5, 68 + j * 9), (61 + i * 5, 74 + j * 9)], 1.1, '#2a3044', 0.9)
        e.line([(59, 73 + j * 9), (79, 69 + j * 9)], 1.1, '#2a3044', 0.9)
    e.put(e.poly([(98, 98), (138, 96), (142, 116), (96, 118)]), MINT, 0.42, soft=3, form=0.4, edge=1, cast=0.5); e.put(e.poly([(98, 92), (114, 90), (116, 100), (98, 102)]), CREAM, 0.7, soft=2, form=0.4, edge=1, cast=0.4)
    P = [CREAM, REDP]
    for i in range(6):                                                                   # striped silk
        u0, u1 = i / 6, (i + 1) / 6
        e.put(e.poly([(92 + (u0 - .5) * 40, 12, 1), (92 + (u1 - .5) * 40, 12, 1), (92 + (u1 - .5) * 178, 58 + 8 * abs(u1 - .5), 1), (92 + ((u0 + u1) / 2 - .5) * 178, 66 + 8 * abs((u0 + u1) / 2 - .5)), (92 + (u0 - .5) * 178, 58 + 8 * abs(u0 - .5), 1)]), P[i % 2], 0.66 - 0.05 * i, soft=6, form=0.34, tex=0.05 * e.at(SOFT, X, Y, 10), edge=1, cast=0.4)
    e.line([(5, 60), (0, 126)], 1.4, '#c4a678'); e.line([(180, 60), (188, 124)], 1.4, '#c4a678')
    for a in range(9):                                                                   # a ring of stones, embers
        t = a / 9 * 2 * pi; e.put(e.ell(202 + 18 * cos(t), 124 + 9 * sin(t), 6, 4.6), STONEG, 0.5 + 0.1 * (a % 3), soft=1.8, form=0.5, edge=1, cast=0.4)
    e.put(e.ell(202, 123, 12, 5), GLOW, 0.4, soft=3, form=-0.4, edge=0.6, cast=0)
    for q in (-1, 1):
        e.put(e.limb([(202 - q * 11, 126, 2.6), (202 + q * 8, 116, 2.2)]), CHAR, 0.5, soft=1.2, form=0.4, edge=1, cast=0.3)
    e.put(e.poly([(20, 128), (46, 126), (48, 138), (18, 140)], False), WINE, 0.5, soft=1.4, form=0.3, edge=1, cast=0.5); e.put(e.poly([(23, 128), (44, 126.6), (45, 135), (22, 137)], False), PAPER, 0.8, soft=1, form=0.2, edge=0.8); scrawl(e, 26, 130, 17, 2, '#3a4a78', 0.8, 3.4)
    e.tufts(150, 186, 136, 2, 7, 6); e.tufts(60, 110, 142, 3, 9, 6)
    return e


def pole(_=0):
    """A pole of the island: three horns looking three ways, a box, a wire that goes to the tower."""
    e = Easel(96, 200); X, Y = e.X, e.Y
    e.lies([(28, 188), (50, 184), (84, 188), (86, 194), (50, 198), (30, 195)])
    e.put(e.limb([(48, 192, 5), (48, 18, 3.8)]), WOOD, 0.46, soft=1.8, form=0.44, tex='up', grain=0.14, edge=1, cast=0.3); e.put(e.limb([(22, 74, 2.6), (74, 70, 2.6)]), WOOD, 0.52, soft=1, form=0.4, edge=1, cast=0.4)
    def horn(x, y, q, s, R):
        e.put(e.poly([(x, y - 3 * s, 1), (x + q * 22 * s, y - 13 * s, 1), (x + q * 22 * s, y + 13 * s, 1), (x, y + 3 * s, 1)], False), R, 0.52, soft=3, form=0.5, edge=1, cast=0.5); e.put(e.ell(x + q * 22 * s, y, 5 * s, 13.6 * s), R, 0.70, soft=1.4, form=0.4, edge=1, cast=0.3); e.put(e.ell(x + q * 22 * s, y, 3.2 * s, 10 * s), SOOT, 0.16, soft=2, edge=0.8, cast=0); e.put(e.ell(x + q * 21 * s, y, 1.6 * s, 3 * s), GOLD, 0.6, soft=0.8, form=0.4, edge=0.7)
        e.put(e.ell(x - q * 2 * s, y, 4.6 * s, 5 * s), STEEL, 0.5, soft=1.4, form=0.5, edge=1, cast=0.3)
    horn(52, 52, 1, 1.0, OCHRE); horn(44, 58, -1, 1.0, OCHRE)
    e.put(e.ell(48, 26, 14, 13), OCHRE, 0.66, soft=2, form=0.4, edge=1, cast=0.5); e.put(e.ell(48, 26, 10.4, 9.8), SOOT, 0.18, soft=3, edge=0.9, cast=0); e.put(e.ell(48, 26, 3.6, 3.4), GOLD, 0.62, soft=1, form=0.5, edge=0.9)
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
    def horn(x, y, q, s, l=0.56):
        e.put(e.poly([(x, y - 3 * s, 1), (x + q * 26 * s, y - 15 * s, 1), (x + q * 26 * s, y + 15 * s, 1), (x, y + 3 * s, 1)], False), OCHRE, l, soft=3, form=0.5, edge=1, cast=0.5); e.put(e.ell(x + q * 26 * s, y, 6 * s, 15.6 * s), OCHRE, l + 0.16, soft=1.4, form=0.4, edge=1, cast=0.3); e.put(e.ell(x + q * 26 * s, y, 4 * s, 11.6 * s), SOOT, 0.14, soft=2, edge=0.8, cast=0); e.put(e.ell(x - q * 2 * s, y, 5 * s, 5.4 * s), STEEL, 0.5, soft=1.4, form=0.5, edge=1, cast=0.3)
    for x, y, q, s in ((122, 52, -1, 0.9), (150, 58, 1, 0.9), (112, 96, -1, 1.15), (160, 104, 1, 1.15), (100, 152, -1, 1.4), (172, 160, 1, 1.4)):
        horn(x, y, q, s)
    for y, r in ((78, 12), (126, 14.5)):
        e.put(e.ell(cx, y, r, r), OCHRE, 0.70, soft=2, form=0.4, edge=1, cast=0.5); e.put(e.ell(cx, y, r * 0.72, r * 0.72), SOOT, 0.16, soft=3, edge=0.9, cast=0); e.put(e.ell(cx, y, r * 0.24, r * 0.24), GOLD, 0.62, soft=1, form=0.5, edge=0.9)
    # the hut
    e.put(e.rect(16, 246, 240, 112), LIME, 0.60, soft=2, form=0.14, fall=0.18, tex=0.07 * e.at(SOFT, X, Y, 16), edge=1, cast=0.4)
    wall = e.rect(16, 246, 240, 112); br = e.blot(wall, 0.16, 16, 4); e.put(br, TERRA, 0.44, soft=0.8, form=0.1, tex=e.stones(X, Y, 11, 6, 3, wob=0.4, vary=0.14), edge=0.5, cast=0.3)
    e.moss(e.cut(wall, e.mask(Y > 330), True), 0.3, 5)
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


def boat(n):
    """The boat with four places: four boards, four numbers. n=4: four people in it, seen from the shore."""
    e = Easel(184, 92); X, Y = e.X, e.Y
    e.put(e.poly([(6, 34), (20, 30), (92, 40), (164, 30), (178, 34), (168, 62), (140, 78), (44, 78), (16, 62)]), WOOD, 0.30, soft=5, form=0.3, edge=1, cast=0.3)
    e.put(e.poly([(16, 36), (92, 46), (168, 36), (160, 54), (134, 64), (50, 64), (24, 54)]), WOOD, 0.44, soft=3, form=-0.3, tex=e.boards(Y, X, 5, 4, vary=0.08), edge=0.9, cast=0)
    for i in range(4):
        x = 42 + i * 33; e.put(e.poly([(x - 9, 40), (x + 9, 41), (x + 9, 62), (x - 9, 61)], False), WOOD, 0.66, soft=1.4, form=0.3, tex=e.boards(X, Y, 5, i, vary=0.05), edge=1, cast=0.4)
        if n:
            C = [WINE, TEAL, OCHRE, PLUM][i]; y = 33 - (i % 2) * 2
            e.put(e.poly([(x - 9, y + 26), (x - 9, y + 10), (x - 3, y + 5), (x + 3, y + 5), (x + 9, y + 10), (x + 9, y + 26)]), C, 0.52, soft=3, form=0.44, edge=1, cast=0.5); e.put(e.ell(x, y - 3, 9, 9), INKH if i % 2 else BRNH, 0.44, soft=3, form=0.4, edge=1, cast=0.4); e.put(e.ell(x - 1, y - 1, 6.6, 6.4), SKIN, 0.72, soft=2, form=0.24, edge=0.8, cast=0.2)
            for q in (-3.4, 1.6):
                e.line([(x + q - 1, y), (x + q + 0.6, y - 1.4), (x + q + 1.6, y)], 1.1, '#1a1220')
            e.line([(x - 2.4, y + 3), (x - 0.8, y + 4), (x + 1, y + 3)], 1, '#a8604e')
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


THINGS = {'tuongvai': wallpaper, 'cuaso': window, 'cua4': lambda: door4(0), 'cua4mo': lambda: door4(1), 'giuong': lambda: bed(0), 'chan': lambda: bed(1), 'bantiep': guest_table, 'chaucay0': lambda: plant(0), 'chaucay1': lambda: plant(1), 'vali4': luggage,
          'thanbay': lambda: cabin_wall(0), 'cuabay0': lambda: hatch(0), 'cuabay1': lambda: hatch(1), 'vach1': lambda: bulkhead(1), 'vach0': lambda: bulkhead(0), 'thungno0': lambda: bomb(0), 'thungno1': lambda: bomb(1), **{'kien%d' % k: (lambda k=k: cargo(k)) for k in range(3)}, 'mui07': cockpit,
          'xac07': wreck, 'trai12': camp, 'cotloa': pole, 'thaploa0': lambda: tower(0), 'thaploa1': lambda: tower(1), 'thuyen0': lambda: boat(0), 'thuyen4': lambda: boat(4), 'caubien': pier, 'mayghi': recorder}
SMALL = {'khunganh0': lambda: frame(0), 'khunganh1': lambda: frame(1), 'loatuong': speaker, 'dentuong0': lambda: sconce(0), 'dentuong1': lambda: sconce(1), 'khaykhan': towels, 'tra4': tea,
         **{'ghe07%d' % k: (lambda k=k: seat(k)) for k in range(7)}, 'can0': lambda: lever(0), 'can1': lambda: lever(1), 'cuonbang': reel, 'micro': mike}
