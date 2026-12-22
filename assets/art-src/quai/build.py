"""Monsters of Hầm Ngục: draws every sheet in assets/sprites/quai-*.png and their manifest entry.

    python3 assets/art-src/quai/build.py            write the sheets and the manifest
    python3 assets/art-src/quai/build.py --look DIR [kind ...]   only a big picture to look at

One row a monster, seen from the side and looking right (the game mirrors it). Columns:
0-5 walking, 6-8 winding up, 9-10 striking (or in the air: rising, falling), 11 stunned.
All drawn from scratch for this game.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
from PIL import Image  # noqa: E402
from art import Art, Ramp, arc  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'sprites')
sin, cos, pi = math.sin, math.cos, math.pi

SLIME = Ramp('0f2f35 1a4f4c 2a7658 479f5b 7fc75c c0e97c f2ffc8')
SLIMEK = Ramp('141d45 23306e 344b9c 4a72bf 6fa3d8 a6d3ee e6f8ff')
BONE = Ramp('2b2130 5d4c58 937f7e c2b09c e5d8bc fcf6e0')
STRAW = Ramp('38231a 6a4427 9b6d35 c6984c e4c176 f8e5aa')
WOOD = Ramp('22140f 45291b 6b4428 916339 b7874f dcb277')
CHITIN = Ramp('1c0e18 401b22 712b24 a8452b d46f39 f3a85c')
HORN = Ramp('251b22 523c3d 8a6c5c bb9c7d e7d1a7 fff4d4')
BAT = Ramp('150f22 2c2142 483366 694c8b 906fb1 bd9fd3')
BATIN = Ramp('2a0f24 571f3c 8a3850 b85a62 dd8a7c')
CAP = Ramp('1a1440 34246d 573697 7f4eba ab77d8 dcb4f2')
STEM = Ramp('34262d 6d5553 a28a79 cfb99b eddebe fff7e0')
SPID = Ramp('150f1b 2d2333 4a3949 6d5564 947680 c2a2a0')
STEEL = Ramp('111725 253149 3e5172 5e789a 88a4bf c6dae6')
BOMB = Ramp('330f0c 6d2012 ab3e17 dc6d20 f6a53c ffdf80')
WRAP = Ramp('2c2430 5b4c51 8c7a69 b9a586 decda8 f8edce')
CLAY = Ramp('2a1520 582a2c 86452f b06840 d2905e efbf8d')
RED = Ramp('250a18 501325 841e2d b93636 df5e45 f79f70')
SCAR = Ramp('0c1e22 14413f 206d57 419c67 8fca6f e9f19e')
STONE = Ramp('1b1a28 36374b 575a6e 7d8192 a7abb2 d6d9d8')
GOLD = Ramp('3a1f12 77451c af7625 dda83b f7d76d fff4b8')
IRON = Ramp('14141f 2b2d3d 474c5e 6a7184 98a0b2 d0d8e2')
SKIN = Ramp('3b1b1d 7c3e36 af674b d39069 eebc90')
HIDE = Ramp('1e1218 412729 674138 8c5e49 b18464')
CRYS = Ramp('0e2342 184b7d 2784b7 52c2e2 a1f0f7 eeffff')
CRAB = Ramp('2a0e29 591d3b 8f3045 c5524a ec8d57 ffcd8f')
NAVY = Ramp('10111f 1f2338 323a58 4a567c 6f7fa6')
PURP = Ramp('1c1024 3a1c40 5f2e58 8a4a70 b87588')
SHINE = Ramp('ffffff ffffff ffffff')
SHELL = Ramp('24140f 4b2a1a 77462a a06a3a c89455 e9c586')
LEAF = Ramp('16291f 2a4a30 477443 6c9c55 9ac471 cfe89c')
BELLY = Ramp('4a3524 7f6240 b0915d d6bd84 f0e0b0')
MUD = Ramp('1d1217 3c2624 603f31 84593e a87a52 cfa577')

JADE = Ramp('0b2026 143f44 1f6a63 379480 6cbf98 b4e6bb ecfbdc')
HOT = Ramp('3a0b14 7a1717 bf2f16 ee6a1c ffae34 ffe27a fffbd8')
COAL = Ramp('120c14 241a26 3b2d38 57444c 7a6365 a58d85')
SILK = Ramp('4a4460 7d7896 aeaac2 d3d0de eeecf2 ffffff')
PORC = Ramp('5a3d4a 9a7480 d0b0ac ecdacb faf0e2 ffffff')
HAIR = Ramp('0d0a16 1a1528 2b2440 43395c 63577e 8a7ea4')
WINE = Ramp('1d0a1c 3e1233 69204a 97345c c4566a ec8f80')

DARK = '#17121f'


def bob(k, a=1.0, n=1):
    return a * sin(k * 2 * pi * n)


def eyes(a, x, y, gap=6, w=2, h=4, white='#fffbe6', dark=DARK):
    for i in (0, 1):
        a.dot(x + i * gap, y, dark, w, h)
        a.dot(x + i * gap + w - 1, y, white, 1, max(1, h // 3))


def stars(a, x, y, k=0):
    """Little stars round the head of a stunned one."""
    for i in range(3):
        q = i / 3 * 2 * pi + 0.5
        sx, sy = x + cos(q) * 11, y + sin(q) * 4
        a.dot(sx, sy - 1, '#fff2a0', 1, 3)
        a.dot(sx - 1, sy, '#ffd34d', 3, 1)


# ---- Floor 1 ---------------------------------------------------------------------------------------
def blob(a, act, k, cx, base, rx, ry, ramp, inside=None):
    sx = sy = 1.0
    lift = 0
    if act == 'move':
        sx, sy = 1 + 0.07 * sin(k * 2 * pi), 1 - 0.07 * sin(k * 2 * pi)
    if act == 'wind':
        sx, sy = 1 + 0.24 * k, 1 - 0.27 * k
    if act == 'strike':
        sx, sy = (0.84, 1.17) if k < 0.5 else (0.94, 1.08)
    if act == 'stun':
        sx, sy = 1.22, 0.7
    rx, ry = rx * sx, ry * sy
    cy = base - ry * 0.86
    if act != 'strike':
        a.ball(cx, base - ry * 0.2, rx * 1.1, ry * 0.3, ramp, z=-6, bias=-0.1, line=False)
        a.ball(cx - rx * 0.7, base - ry * 0.16, rx * 0.34, ry * 0.2, ramp, z=4, depth=2, line=False)
        a.ball(cx + rx * 0.62, base - ry * 0.12, rx * 0.4, ry * 0.18, ramp, z=4, depth=2, line=False)
    else:
        a.ball(cx - rx * 0.4, base - ry * 0.05, rx * 0.3, ry * 0.22, ramp, z=-6, line=False)
        a.ball(cx + rx * 0.35, base - ry * 0.02, rx * 0.26, ry * 0.18, ramp, z=-6, line=False)
    a.ball(cx, cy, rx, ry, ramp, z=0, depth=rx, line=False, bottom=base, gloss=0.35)
    # The light that comes through the jelly from below right.
    a.ball(cx + rx * 0.3, cy + ry * 0.42, rx * 0.52, ry * 0.36, ramp, z=rx * 0.75, depth=1, flat=0.2, bias=0.02, line=False)
    if inside:
        inside(cx, cy, rx, ry)
    # Shine
    gx, gy = cx - rx * 0.46, cy - ry * 0.5
    big = max(2, round(rx * 0.24))
    if rx > 30:
        a.ball(gx - 2, gy, 10, 4.6, SHINE, z=400, rot=-34, line=False)
        a.ball(gx - 14, gy + 13, 2.6, 4, SHINE, z=400, rot=24, line=False)
    else:
        a.dot(gx, gy, '#ffffff', big, max(1, big // 2))
        a.dot(gx - 1, gy + max(1, big // 2), '#ffffff', max(1, big // 2), max(1, big // 3))
        a.dot(gx + big + 1, gy - 1, ramp.c[-1])
    return cx, cy, rx, ry


def nhot(a, act, k):
    def inside(cx, cy, rx, ry):
        # A swallowed bone.
        tint = SLIME.c[5]
        bx, by = cx - rx * 0.5, cy + ry * 0.3
        for i in range(6):
            a.dot(bx + i, by + i * 0.35, tint)
        for x, y in ((-1, -1), (-1, 1), (6, 1), (6, 3)):
            a.dot(bx + x, by + y, tint)
    cx, cy, rx, ry = blob(a, act, k, 28, 50, 15.5, 13.5, SLIME, inside)
    ex, ey = cx + rx * 0.08, cy - ry * 0.12
    if act == 'stun':
        for i in (0, 7):
            a.rows(ex + i - 1, ey, ['#.#', '.#.', '#.#'], {'#': DARK})
        stars(a, cx, cy - ry - 4)
    else:
        eyes(a, ex, ey - 1, gap=7, w=3, h=5 if act != 'wind' else 3)
        a.dot(ex + 4, ey + 6, SLIME.c[0], 3, 1 if act != 'strike' else 3)


def nhotcon(a, act, k):
    cx, cy, rx, ry = blob(a, act, k, 28, 50, 9.5, 8, SLIME)
    ex, ey = cx, cy - 1
    eyes(a, ex, ey, gap=4, w=2, h=3 if act != 'wind' else 2)
    if act == 'stun':
        stars(a, cx, cy - ry - 4)


def cung(a, act, k):
    y = -abs(bob(k, 1.6)) if act == 'move' else (1 if act == 'stun' else 0)
    g = 50
    s = bob(k, 4.5) if act == 'move' else 2.5
    # legs
    a.limb([(26, 38 + y, 1.7), (25 - s, 44, 1.4), (24 - s, g - 1.5, 1.5)], BONE, z=-3, bias=-0.15)
    a.limb([(24 - s, g - 1.2, 1.6), (27 - s, g - 1, 1.3)], BONE, z=-3, bias=-0.15)
    a.limb([(30, 38 + y, 1.8), (30 + s, 44, 1.5), (29 + s, g - 1.5, 1.5)], BONE, z=0)
    a.limb([(29 + s, g - 1.2, 1.7), (33 + s, g - 1, 1.3)], BONE, z=0)
    # rag round the hips, ribs
    a.poly([(23, 35 + y), (34, 35 + y), (35, 41 + y), (32, 39.6 + y), (30, 42 + y), (27, 40 + y), (24, 42 + y)], RED, z=3, lum=0.42, slope=(-0.02, -0.03))
    a.ball(28.5, 31.5 + y, 5.6, 5.4, BONE, z=0, bias=0.02)
    for j in (30, 32, 34):
        a.dot(26, j + y, BONE.c[1], 6, 1)
    a.dot(28, 29 + y, BONE.c[1], 1, 6)
    # quiver on the back
    a.limb([(20, 26 + y, 2.4), (23.5, 35 + y, 2.2)], HIDE, z=-6)
    for i in (0, 2):
        a.dot(18 + i, 21 + y, '#d8d2c0', 1, 3)
        a.dot(18 + i, 20 + y, '#c8433a', 1, 2)
    # head
    hx, hy = 29.5, 21.5 + y
    a.ball(hx, hy, 8, 7.4, BONE, z=6, gloss=0.15, bias=0.2)
    a.ball(hx + 1.5, hy + 5.6, 5.2, 3, BONE, z=5, bias=0.12)
    a.dot(hx + 0, hy - 0.5, DARK, 3, 4)
    a.dot(hx + 5, hy - 0.5, DARK, 2, 4)
    a.dot(hx + 1, hy + 1, '#ff7a4a' if act != 'stun' else DARK, 1, 1)
    a.dot(hx + 5, hy + 1, '#ff7a4a' if act != 'stun' else DARK, 1, 1)
    a.dot(hx + 3, hy + 4, BONE.c[1], 1, 1)
    for i in range(3):
        a.dot(hx + i * 2, hy + 7, BONE.c[1], 1, 2)
    # leaf hat with a torn brim
    a.poly([(hx - 14, hy - 2), (hx - 0.5, hy - 14), (hx + 13.5, hy - 2.5), (hx + 7, hy - 0.5), (hx - 1, hy + 0.4), (hx - 9, hy - 0.2)], STRAW, z=20, lum=0.66, slope=(-0.026, 0.012))
    for i, (x0, x1) in enumerate(((-9.5, 9), (-6.5, 6), (-3.5, 3))):
        yy = hy - 4.4 - i * 3
        for x in range(round(hx + x0), round(hx + x1)):
            if x % 3:
                a.dot(x, yy, STRAW.c[2] if x > hx else STRAW.c[3])
    a.dot(hx - 9, hy - 2, DARK, 2, 2)
    if act == 'stun':
        stars(a, hx, hy - 16)
    # bow and arms
    pull = {'wind': 4 + 8 * k, 'strike': 0, 'move': 3, 'stun': 0}[act]
    bx, by = (45, 31 + y) if act in ('wind', 'strike') else (42, 34 + y)
    a.limb([(31, 29 + y, 1.6), (37, 32 + y, 1.4), (bx - 1, by, 1.4)], BONE, z=9)
    a.limb([(x, yy, 1.35) for x, yy in arc(bx - 5, by, 6.5, 12.5, -78, 78, 9)], WOOD, z=12)
    sx = bx - 3 - pull
    for i in range(24):
        t = i / 23
        yy = by - 12 + 24 * t
        x = bx - 3.4 - pull * (1 - abs(t * 2 - 1))
        a.dot(x, yy, '#e9e2cf')
    if act in ('wind',):
        a.limb([(25, 30 + y, 1.6), (22 + 6 * (1 - k), 34 + y, 1.4), (sx, by, 1.4)], BONE, z=16)
        for i in range(round(sx), round(bx + 6)):
            a.dot(i, by, '#c79a5a')
        a.dot(bx + 5, by - 1, '#dfe6ee', 2, 3)
        a.dot(bx + 7, by, '#ffffff')
    else:
        a.limb([(26, 30 + y, 1.6), (24, 36 + y, 1.4), (29, 38 + y, 1.3)], BONE, z=9)


def huc(a, act, k):
    g = 50
    y = -abs(bob(k, 1.2, 2)) if act == 'move' else 0
    low = 3 * k if act == 'wind' else (2 if act == 'strike' else 0)
    lean = -3 * k if act == 'wind' else (4 if act == 'strike' else 0)
    cx, cy = 25 + lean, 36 + y + low * 0.4
    for i, x in enumerate((15, 24, 33)):
        s = bob(k + i / 3, 3) if act == 'move' else (-2 if act == 'wind' else 3 if act == 'strike' else 0)
        a.limb([(x + lean, cy + 5, 2), (x + 1 + s * 0.6 + lean, g - 5, 1.8), (x + 3 + s + lean, g - 1.2, 1.4)], CHITIN, z=(-8 if i == 1 else 2), bias=-0.22)
    # wing cases, a seam down the side, a lighter rim
    a.ball(cx - 2, cy, 17, 13, CHITIN, z=0, depth=14, gloss=0.4, bottom=cy + 9)
    for j in range(12):
        a.dot(cx - 5 + j * 0.25 + 5 * (j / 12) ** 2, cy - 12 + j * 1.7, CHITIN.c[1])
    a.speckle([(cx - 12, cy - 2), (cx - 11, cy - 2), (cx - 9, cy + 3), (cx - 8, cy + 3), (cx + 2, cy - 4), (cx + 3, cy - 4), (cx + 1, cy + 3), (cx - 13, cy + 4)], CHITIN, 2)
    a.poly([(cx - 17, cy + 5), (cx + 13, cy + 5), (cx + 11, cy + 9), (cx - 14, cy + 9)], HORN, z=8, lum=0.5, slope=(-0.008, -0.05))
    # head and horn
    hx, hy = cx + 15, cy + 2 + low
    a.ball(hx, hy, 8.5, 8, CHITIN, z=9, bias=-0.03, gloss=0.2)
    a.limb([(hx + 3, hy - 3, 3.6), (hx + 9, hy - 6 + low * 0.7, 2.8), (hx + 13, hy - 13 + low * 1.8, 1.0)], HORN, z=16)
    a.limb([(hx + 4, hy + 4, 1.8), (hx + 9, hy + 3, 0.9)], HORN, z=12)
    if act == 'stun':
        a.rows(hx - 1, hy - 1, ['#.#', '.#.', '#.#'], {'#': '#fff2c8'})
        stars(a, hx - 2, hy - 13)
    else:
        a.dot(hx + 1, hy - 1, '#ffd84a', 3, 3)
        a.dot(hx + 2, hy - 0, DARK, 2, 2)
        a.dot(hx, hy - 3, CHITIN.c[0], 4, 1)
    if act == 'wind':
        for i in range(2):
            a.dot(8 - i * 3, g - 3 - i * 2, '#a89a90', 2, 2)


def doi(a, act, k):
    y = -10 + (bob(k, 2) if act == 'move' else -3 * k if act == 'wind' else 2 if act == 'strike' else 8)
    cx, cy = 28, 34 + y
    flap = sin(k * 2 * pi) if act == 'move' else (1 if act == 'wind' else -0.5 if act == 'strike' else -1)
    for side, z in ((-1, -5), (1, -2)):
        w = 21 if side < 0 else 18
        tipx, tipy = cx + side * w, cy - 9 * flap
        a.poly([(cx + side * 4, cy - 4), (cx + side * w * 0.55, cy - 7 - 5 * flap), (tipx, tipy), (cx + side * w * 0.86, tipy + 9), (cx + side * w * 0.62, cy + 4 - 2 * flap),
                (cx + side * w * 0.42, cy + 8 - flap), (cx + side * 5, cy + 5)], BATIN, z=z, lum=0.5 if side > 0 else 0.36, slope=(0, -0.012))
        a.limb([(cx + side * 4, cy - 3, 1.5), (cx + side * w * 0.55, cy - 7 - 5 * flap, 1.4), (tipx, tipy, 0.9)], BAT, z=z + 3)
        a.limb([(cx + side * w * 0.55, cy - 7 - 5 * flap, 0.9), (cx + side * w * 0.62, cy + 4 - 2 * flap, 0.7)], BAT, z=z + 2)
    a.poly([(cx - 8, cy - 5), (cx - 8, cy - 15), (cx - 1, cy - 8)], BAT, z=4, lum=0.5)
    a.poly([(cx + 2, cy - 8), (cx + 8, cy - 16), (cx + 9, cy - 5)], BAT, z=4, lum=0.62)
    a.dot(cx + 6, cy - 11, BATIN.c[3], 1, 4)
    a.ball(cx, cy, 9.5, 9, BAT, z=6, gloss=0.2)
    a.ball(cx + 1.5, cy + 3, 5.5, 4.5, BAT, z=12, depth=3, bias=0.16)
    if act == 'stun':
        a.rows(cx - 1, cy - 3, ['#.#..#.#', '.#....#.', '#.#..#.#'], {'#': '#fff2c8'})
    else:
        a.dot(cx, cy - 3, '#ffe25a', 3, 3)
        a.dot(cx + 6, cy - 3, '#ffe25a', 3, 3)
        a.dot(cx + 2, cy - 2, DARK, 1, 2)
        a.dot(cx + 8, cy - 2, DARK, 1, 2)
    m = 3 if act in ('wind', 'strike') else 1
    a.dot(cx + 2, cy + 3, BAT.c[0], 5, m)
    a.dot(cx + 2, cy + 4, '#ffffff', 1, 2)
    a.dot(cx + 6, cy + 4, '#ffffff', 1, 2)


# ---- Floor 2 ---------------------------------------------------------------------------------------
def nam(a, act, k):
    g = 50
    y = -abs(bob(k, 1.5)) if act == 'move' else 0
    s = bob(k, 3) if act == 'move' else 0
    puff = 0.16 * k if act == 'wind' else (-0.12 if act == 'strike' else 0)
    a.ball(23 - s, g - 2.2, 4, 2.6, STEM, z=-2, bias=-0.15)
    a.ball(32 + s, g - 2.2, 4.4, 2.6, STEM, z=2, bias=-0.05)
    a.limb([(28, 34 + y, 6.4), (28, 43 + y, 7.6)], STEM, z=0)
    a.ball(28, 32.5 + y, 9.5, 2.6, STEM, z=9, bias=-0.24)  # skirt
    cy = 29 + y - puff * 14
    rx, ry = 18.5 * (1 + puff), 15 * (1 + puff * 1.2)
    a.ball(28, cy, rx, ry, CAP, z=10, depth=16, bottom=cy + 3.5, gloss=0.25)
    a.ball(28, cy + 3.2, rx * 0.97, 3.6, CAP, z=8, bias=-0.34)
    for x, yy, r in ((-9, -4, 3.1), (3, -9, 2.8), (10, -2, 2.4), (-3, 0.2, 1.8), (-14, 1, 1.5)):
        a.ball(28 + x * (1 + puff), cy + yy * (1 + puff), r, r * 0.8, CRYS, z=30, depth=1, flat=0.5, bias=0.12)
    ex, ey = 28, 37 + y
    if act == 'stun':
        a.rows(ex - 1, ey, ['#.#..#.#', '.#....#.', '#.#..#.#'], {'#': DARK})
        stars(a, 28, cy - ry - 3)
    else:
        eyes(a, ex, ey, gap=6, w=2, h=4 if act == 'move' else 2)
        a.dot(ex + 2, ey + 6, STEM.c[0], 3, 3 if act == 'strike' else 1)
    if act == 'wind' or act == 'strike':
        for i, (x, yy) in enumerate(((-17, -14), (15, -15), (0, -21), (-9, -19), (10, -20))):
            if i <= k * 5 or act == 'strike':
                a.dot(28 + x, cy + yy, '#c9a4ff', 2, 2)


def nhen(a, act, k):
    g = 50
    y = -abs(bob(k, 1, 2)) if act == 'move' else (3 * k if act == 'wind' else -3 if act == 'strike' else 3)
    cx, cy = 27, 37 + y
    for i in range(4):
        base = -9 + i * 6
        s = bob(k + i * 0.25, 3) if act == 'move' else (i - 1.5) * (2 if act == 'strike' else 0.6)
        for z, dx, b in ((-8, 3, -0.2), (6, 0, 0.0)):
            fx = cx + base * 2.1 + dx + (s if z > 0 else -s)
            a.limb([(cx + base * 0.5 + dx, cy, 1.5), (cx + base * 1.4 + dx, cy - 9 - abs(1.5 - i), 1.3), (fx, g - 1, 0.8)], SPID, z=z, bias=b)
    a.ball(cx - 8, cy - 5, 12.5, 10.5, SPID, z=8, gloss=0.25)
    for x, yy, w in ((-14, -9, 3), (-9, -12, 4), (-13, -4, 5), (-6, -7, 3), (-10, 0, 3)):
        a.dot(cx + x, cy + yy, '#f2c14e', w, 2)
        a.dot(cx + x, cy + yy + 1, '#c07f2c', w, 1)
    a.ball(cx + 8, cy, 7.8, 6.8, SPID, z=16, gloss=0.2, bias=0.04)
    if act == 'stun':
        a.rows(cx + 8, cy - 3, ['#.#', '.#.', '#.#'], {'#': '#fff2c8'})
        stars(a, cx + 4, cy - 15)
    else:
        for x, yy, w in ((6, -3, 2), (10, -4, 3), (13, -1, 2), (8, 1, 2)):
            a.dot(cx + x, cy + yy, '#ff5a4a', w, w if w < 3 else 3)
        a.dot(cx + 11, cy - 4, '#ffd0c0', 1, 1)
    m = 2 if act == 'wind' else 0
    a.limb([(cx + 12, cy + 4, 1.4), (cx + 14 + m, cy + 8, 0.9)], HORN, z=22)
    a.limb([(cx + 9, cy + 5, 1.4), (cx + 10 + m, cy + 9, 0.9)], HORN, z=22)


def giap(a, act, k):
    g = 50
    y = -abs(bob(k, 1, 2)) if act == 'move' else 0
    push = -4 * k if act == 'wind' else (6 if act == 'strike' else 0)
    cx, cy = 24 + push * 0.5, 36 + y
    for i, x in enumerate((13, 21, 30)):
        s = bob(k + i / 3, 2.6) if act == 'move' else 0
        a.limb([(x + push * 0.5, cy + 6, 2.2), (x + 1 + s, g - 1.5, 1.6)], NAVY, z=(-8 if i == 1 else 2), bias=-0.1)
    # a rolled body in bands
    a.ball(cx - 1, cy, 16, 13, NAVY, z=0, depth=14, bottom=cy + 9, bias=0.06, gloss=0.2)
    for i in range(4):
        for j in range(18):
            t = j / 17
            x = cx - 13 + i * 6 + 2.4 * sin(t * pi)
            yy = cy - 12 + t * 20
            a.dot(x, yy, NAVY.c[1])
            a.dot(x + 1, yy, NAVY.c[4] if t < 0.4 else NAVY.c[3])
    # the shield it carries on its face
    fx = 40 + push
    a.ball(fx - 3, cy + 1, 7, 15, STEEL, z=18, depth=9, gloss=0.5, bias=0.04)
    a.ball(fx - 1.5, cy + 1, 3, 9.5, GOLD, z=24, depth=5, gloss=0.4)
    a.ball(fx - 1, cy + 1, 1.8, 4, RED, z=30, depth=2)
    for yy in (-10, 11):
        a.dot(fx - 4, cy + yy, STEEL.c[5], 2, 2)
        a.dot(fx - 3, cy + yy + 1, STEEL.c[1], 1, 1)
    a.limb([(fx - 6, cy - 12, 1.1), (fx - 2, cy - 19, 0.7)], NAVY, z=16, bias=0.2)
    a.limb([(fx - 8, cy - 12, 1.1), (fx - 7, cy - 19, 0.7)], NAVY, z=16, bias=0.2)
    if act == 'stun':
        stars(a, cx + 6, cy - 19)
    else:
        a.dot(fx - 11, cy - 5, '#ffd84a', 3, 3)
        a.dot(fx - 10, cy - 4, DARK, 2, 2)


def no(a, act, k):
    g = 50
    y = -abs(bob(k, 2, 2)) if act == 'move' else 0
    swell = 1 + (0.2 * k if act == 'wind' else 0.26 if act == 'strike' else 0)
    cx, cy = 26, 38 + y
    for i, x in enumerate((19, 26, 33)):
        s = bob(k + i / 3, 3.4) if act == 'move' else 0
        a.limb([(x, cy + 6, 1.7), (x + 1 + s, g - 1.2, 1.3)], HIDE, z=(-6 if i == 1 else 2), bias=-0.15)
    a.ball(cx - 2, cy - 1, 12.5 * swell, 11.5 * swell, BOMB, z=0, gloss=0.45, bias=0.1 * (swell - 1) * 5)
    for q in (-8, -2, 4):
        for j in range(5):
            a.dot(cx + q + j * 0.4, cy - 9 * swell + j, BOMB.c[1], 2, 1)
    # glowing cracks
    for x, yy in ((-9, 2), (-8, 3), (-7, 3), (-6, 5), (-1, 6), (0, 5), (1, 5), (2, 3), (-10, -3), (-11, -2)):
        a.dot(cx + x, cy + yy, '#fff3b0' if act == 'wind' else '#ffd26a')
    a.ball(cx + 10, cy + 1, 7, 6.5, HIDE, z=12, bias=0.05, gloss=0.15)
    if act == 'stun':
        a.rows(cx + 10, cy - 2, ['#.#', '.#.', '#.#'], {'#': '#fff2c8'})
    else:
        a.dot(cx + 9, cy - 2, '#ffffff', 3, 4)
        a.dot(cx + 14, cy - 2, '#ffffff', 2, 4)
        a.dot(cx + 11, cy - 1, DARK, 1, 2)
        a.dot(cx + 15, cy - 1, DARK, 1, 2)
        a.dot(cx + 9, cy + 4, DARK, 6, 1)
        a.dot(cx + 10, cy + 5, '#ffffff', 1, 1)
        a.dot(cx + 13, cy + 5, '#ffffff', 1, 1)
    # a tail like a burning fuse
    a.limb([(cx - 12 * swell, cy - 6, 1.6), (cx - 17, cy - 13, 1.4), (cx - 13, cy - 18, 1.2)], HIDE, z=-4)
    f = '#ffffff' if act != 'move' or int(k * 6) % 2 else '#ffe27a'
    a.dot(cx - 14, cy - 21, f, 3, 3)
    a.dot(cx - 13, cy - 23, '#ffb03a', 1, 7)
    a.dot(cx - 16, cy - 20, '#ffb03a', 7, 1)


# ---- Floor 3 ---------------------------------------------------------------------------------------
def uop(a, act, k):
    g = 50
    y = -abs(bob(k, 1.2)) if act == 'move' else 0
    s = bob(k, 4) if act == 'move' else 2
    lean = {'wind': -2 * k, 'strike': 4}.get(act, 0)
    a.limb([(25, 39 + y, 3.2), (24 - s, g - 2.5, 2.8)], WRAP, z=-4, bias=-0.18)
    a.limb([(31, 39 + y, 3.4), (31 + s, g - 2.5, 3)], WRAP, z=0, bias=-0.02)
    a.limb([(28 + lean * 0.4, 31 + y, 7), (28, 39 + y, 6)], WRAP, z=2)
    hx, hy = 29 + lean, 21 + y
    a.ball(hx, hy, 9, 8.6, WRAP, z=9, gloss=0.1)
    # bandages: slanting bands, one loose end
    for j, (x0, x1, yy, d) in enumerate(((-8, 8, -5, 0.25), (-9, 9, 5, -0.2), (-6, 7, 11, 0.3), (-7, 6, 15, -0.25), (-6, 6, 19, 0.2))):
        for x in range(x0, x1):
            a.dot(hx + x - (lean * 0.5 if yy > 8 else 0), hy + yy + x * d, WRAP.c[2])
    a.dot(hx - 1, hy - 2, DARK, 10, 4)
    if act == 'stun':
        a.dot(hx + 3, hy - 1, '#8a6a4a', 2, 2)
        stars(a, hx, hy - 12)
    else:
        a.dot(hx + 3, hy - 2, '#ffd34d', 3, 3)
        a.dot(hx + 4, hy - 1, '#fffbe0', 1, 1)
    a.limb([(20 + lean * 0.4, 34 + y, 1.2), (15, 40 + y + bob(k, 1), 1), (13, 45 + y + bob(k, 1.5), 0.8)], WRAP, z=-6, bias=0.05)
    # the urn: on the shoulder, over the head, gone
    if act == 'strike':
        a.limb([(31, 30 + y, 2.6), (39, 27 + y, 2.4), (44, 29 + y, 2.4)], WRAP, z=16)
        return
    ux, uy = (39, 32 + y) if act in ('move', 'stun') else (39 - 9 * k, 32 - 24 * k + y)
    a.limb([(31, 31 + y, 2.6), ((31 + ux) / 2 + 3, (31 + uy) / 2 + y, 2.4), (ux - 1, uy + 4, 2.4)], WRAP, z=26)
    a.ball(ux, uy, 6.8, 6.4, CLAY, z=18, gloss=0.35)
    a.limb([(ux - 2.6, uy - 6.6, 1.8), (ux + 2.6, uy - 6.6, 1.8)], CLAY, z=22, bias=0.1)
    for i in range(-5, 6):
        a.dot(ux + i, uy - 1 + (i % 2), '#3a4d78')


def soldier(a, act, k, big=0):
    """A clay soldier with a spear; the captain is broader, with a shield and a red crest."""
    g, w = (50, 28) if not big else (90, 48)
    m = 1.0 if not big else 1.75
    y = (-abs(bob(k, 1.4)) if act == 'move' else 0) * m
    s = (bob(k, 4.2) if act == 'move' else 3) * m
    lean = {'wind': -3 * k, 'strike': 5}.get(act, 0) * m

    def P(x, yy):
        return w + (x - 28) * m, g + (yy - 50) * m
    L = lambda pts, ramp, **o: a.limb([(*P(x, yy), r * m) for x, yy, r in pts], ramp, **o)  # noqa: E731
    B = lambda x, yy, rx, ry, ramp, **o: a.ball(*P(x, yy), rx * m, ry * m, ramp, **o)  # noqa: E731
    s /= m; lean /= m; y /= m
    L([(25, 39 + y, 3), (24 - s, 45, 2.6), (24 - s, 48, 2.6)], CLAY, z=-4, bias=-0.2)
    L([(31, 39 + y, 3.2), (32 + s, 45, 2.8), (32 + s, 48, 2.8)], CLAY, z=0, bias=-0.05)
    L([(23 - s, 48.6, 1.8), (27 - s, 48.6, 1.6)], NAVY, z=-3)
    L([(31 + s, 48.6, 1.9), (36 + s, 48.6, 1.6)], NAVY, z=1)
    # armour of small plates over a skirt
    a.poly([P(21 + lean * 0.3, 36 + y), P(35 + lean * 0.3, 36 + y), P(37, 43 + y), P(20, 43 + y)], RED if big else NAVY, z=4 * m, lum=0.5, slope=(-0.012 / m, -0.02 / m))
    B(28 + lean * 0.5, 32.5 + y, 8.2, 7.4, CLAY, z=3 * m, depth=7 * m)
    x0, y0 = P(20 + lean * 0.5, 27.5 + y)
    row, wide = (3, 4) if not big else (4, 5)
    body = a.mat == a._ramp(CLAY)
    for j in range(round(13 * m / row)):
        for i in range(round(17 * m / wide)):
            px, py = x0 + i * wide + (j % 2) * wide // 2, y0 + j * row
            a.dot(px, py, CLAY.c[1], wide - 1, 1, only=body)
            a.dot(px + wide - 1, py - 1, CLAY.c[1], 1, 1, only=body)
            a.dot(px, py + 1, CLAY.c[5 if big else 4], 1, 1, only=body)
    L([(21 + lean * 0.5, 29.5 + y, 3), (23 + lean * 0.5, 31 + y, 2.4)], CLAY, z=9 * m, bias=0.04)
    hx, hy = 29 + lean, 20.5 + y
    B(hx, hy, 7.6, 7.6, CLAY, z=8 * m, gloss=0.1, bias=0.03)
    # hair in a knot, or a helmet with a crest
    if big:
        B(hx - 0.6, hy - 2, 8.6, 7.4, IRON, z=11 * m, bottom=P(0, hy - 0.5)[1], gloss=0.4)
        a.poly([P(hx - 9, hy - 1), P(hx + 8.6, hy - 1), P(hx + 9.6, hy + 1), P(hx - 10, hy + 1)], GOLD, z=20 * m, lum=0.62)
        a.poly([P(hx - 10, hy + 0.8), P(hx - 4, hy + 0.8), P(hx - 5, hy + 8), P(hx - 11, hy + 7)], IRON, z=18 * m, lum=0.5, slope=(-0.01, 0))
        L([(hx - 1, hy - 9, 1.4), (hx - 1, hy - 13, 1.1)], GOLD, z=20 * m)
        L([(hx - 1, hy - 13, 2.4), (hx - 8, hy - 15 + bob(k, 0.8), 2.6), (hx - 15, hy - 9 + bob(k, 1.5), 1.2)], RED, z=17 * m)
    else:
        B(hx - 1.4, hy - 3, 8, 5.6, NAVY, z=11, bottom=hy - 0.5, bias=-0.04)
        B(hx - 5, hy - 8.6, 3.2, 3.2, NAVY, z=14)
        L([(hx - 7, hy - 6.4, 1), (hx - 3, hy - 6.2, 1)], RED, z=18)
    fx, fy = P(hx, hy)
    e = 2 if not big else 3
    if act == 'stun':
        a.rows(fx + 1 * m, fy + 1, ['#.#', '.#.', '#.#'], {'#': '#fff2c8'})
        stars(a, fx, fy - 13 * m)
    else:
        fy += 2 * m if big else 0
        a.dot(fx + 0.6 * m, fy + 0.8 * m, DARK, e + 1, e + 1)
        a.dot(fx + 5 * m, fy + 0.8 * m, DARK, e, e + 1)
        a.dot(fx + 1.6 * m, fy + 1.2 * m, '#ffcf5a', e - 1, e - 1)
        a.dot(fx + 5 * m, fy + 1.2 * m, '#ffcf5a', e - 1, e - 1)
        if not big:
            a.dot(fx, fy - 0.4, CLAY.c[1], 4, 1)
    a.dot(fx + 2 * m, fy + 5 * m, CLAY.c[1], round(3 * m), 1)
    # the spear
    reach = {'move': 0, 'wind': -9 * k, 'strike': 13 if not big else 11, 'stun': -2}[act]
    hy2 = 33.5 + y
    if act in ('wind', 'strike'):
        a.limb([(*P(8 + reach, hy2 + 1), 0.95 * m), (*P(41 + reach, hy2), 0.95 * m)], WOOD, z=22 * m)
        tx, ty = P(41 + reach, hy2)
        a.poly([(tx, ty - 2.6 * m), (tx + 9 * m, ty + 0.4), (tx, ty + 3 * m)], STEEL, z=26 * m, lum=0.78, slope=(0, -0.07 / m))
        a.dot(tx - 3 * m, ty - 1 * m, '#d8433a', round(2 * m), round(3 * m))
        L([(24 + lean * 0.5, 31 + y, 2.3), (24 + reach * 0.6, 36 + y, 2), (22 + reach, hy2 + 1, 2.2)], CLAY, z=28 * m)
    else:
        top, bot = P(39, 9 + y), P(37, 47 + y)
        a.limb([(*bot, 0.95 * m), (*top, 0.95 * m)], WOOD, z=22 * m)
        tx, ty = top
        a.poly([(tx - 2.6 * m, ty), (tx + 0.4, ty - 8 * m), (tx + 3 * m, ty)], STEEL, z=26 * m, lum=0.75, slope=(-0.07 / m, 0))
        a.dot(tx - 1 * m, ty + 1 * m, '#d8433a', round(3 * m), round(3 * m))
        L([(33 + lean * 0.5, 31 + y, 2.4), (37, 34 + y, 2), (38, 31 + y, 2.2)], CLAY, z=28 * m)
    if big:
        push = {'wind': -2 * k, 'strike': -3}.get(act, 0)
        sx, sy = 36 + push, 37 + y
        B(sx, sy, 5.4, 9.6, RED, z=34 * m, gloss=0.2, depth=5)
        a.limb([(*P(sx + 5.2 * cos(t), sy + 9.4 * sin(t)), 0.8 * m) for t in [i / 16 * 2 * pi for i in range(17)]], GOLD, z=36 * m)
        B(sx + 0.8, sy, 2, 3.2, GOLD, z=42 * m, gloss=0.5, depth=3)


def giao(a, act, k):
    soldier(a, act, k)


def hung(a, act, k):
    g = 50
    cx, cy = 28, 43.5
    if act == 'wind':
        cx -= 2 * k
    for i, x in enumerate((21, 27, 33)):
        s = bob(k + i / 3, 2.6) if act == 'move' else 0
        a.limb([(x, cy + 2, 1.3), (x + s, g - 0.8, 1)], SCAR, z=(-6 if i == 1 else 2), bias=-0.3)
    a.ball(cx - 1, cy, 10, 6.8, SCAR, z=0, gloss=0.6, bottom=cy + 4.6)
    for j in range(8):
        a.dot(cx - 1 + j * 0.3, cy - 6 + j * 1.3, SCAR.c[0])
    a.dot(cx - 7, cy + 3, '#f7d76d', 14, 1)
    a.ball(cx + 9, cy + 0.6, 4.6, 4.2, SCAR, z=8, bias=-0.06)
    a.dot(cx + 10, cy - 1, '#ff6a4a' if act != 'stun' else '#fff2c8', 2, 2)
    a.limb([(cx + 11, cy + 2, 1.2), (cx + 15, cy - 1, 0.8)], GOLD, z=12)


def tuong(a, act, k):
    """A stone guardian dog, the kind that sits by a gate."""
    g = 51
    y = -abs(bob(k, 1.2)) if act == 'move' else (-5 * k if act == 'wind' else 2 if act == 'strike' else 0)
    s = bob(k, 2.6) if act == 'move' else 0
    cx = 27
    a.limb([(16, 38 + y * 0.4, 5.4), (15 - s, g - 4, 4)], STONE, z=-2, bias=-0.14)
    a.ball(15 - s, g - 3, 5, 3, STONE, z=0, bias=-0.08)
    a.limb([(14, 34 + y * 0.5, 2.6), (8, 27 + y * 0.5, 3), (11, 20 + y * 0.5, 2.2)], STONE, z=-8, bias=0.02)
    a.ball(8, 25 + y * 0.5, 3.4, 3.4, STONE, z=-6)
    a.ball(cx - 3, 35 + y * 0.6, 13, 11, STONE, z=2)
    a.limb([(33, 36 + y, 5), (34 + s, g - 4 + (y if act == 'wind' else 0), 4.4)], STONE, z=8)
    a.ball(36 + s, g - 3 + (y if act == 'wind' else 0), 5.6, 3.2, STONE, z=12, bias=0.05)
    for i in range(3):
        a.dot(34 + s + i * 2.4, g - 2 + (y if act == 'wind' else 0), STONE.c[1], 1, 2)
    hx, hy = 33, 22 + y
    a.ball(hx, hy, 12, 11, STONE, z=14, gloss=0.1)
    # curls of the mane
    for x, yy, r in ((-9, -5, 3.6), (-11, 1, 3.6), (-9, 7, 3.6), (-4, -9.5, 3.4), (2, -11, 3), (-5, 11, 3.2)):
        a.ball(hx + x, hy + yy, r, r, STONE, z=22, depth=3, bias=0.03)
        a.dot(hx + x, hy + yy, STONE.c[1])
        a.dot(hx + x + 1, hy + yy - 1, STONE.c[2])
    a.ball(hx + 9, hy + 4, 6.4, 5, STONE, z=22, bias=0.05)  # muzzle
    a.ball(hx + 13, hy + 0.6, 2.6, 2, STONE, z=30, bias=-0.1)
    a.poly([(hx - 1, hy - 9), (hx + 3, hy - 15), (hx + 5, hy - 8)], STONE, z=26, lum=0.6)
    jaw = 3 if act in ('wind', 'strike') else 1
    a.dot(hx + 6, hy + 6, STONE.c[0], 8, jaw)
    a.dot(hx + 7, hy + 6, '#f0ead6', 1, 2)
    a.dot(hx + 12, hy + 6, '#f0ead6', 1, 2)
    if act == 'stun':
        a.rows(hx + 3, hy - 3, ['#.#', '.#.', '#.#'], {'#': '#fff2c8'})
        stars(a, hx, hy - 14)
    else:
        a.dot(hx + 2, hy - 4, STONE.c[0], 6, 5)
        a.dot(hx + 3, hy - 3, '#ffb03a', 4, 3)
        a.dot(hx + 5, hy - 2, '#fff3b0', 1, 1)
    for x, yy in ((19, 32), (20, 33), (21, 33), (22, 35), (28, 40), (27, 41), (15, 40)):
        a.dot(x, yy + y * 0.6, STONE.c[1])
    for x, yy in ((13, 30), (14, 29), (15, 29), (16, 28), (22, 27)):
        a.dot(x, yy + y * 0.6, '#5b8a5a')


def o(a, act, k):
    """A den of boulders with a hole that things crawl out of."""
    g = 51
    beat = 0.05 * sin(k * 2 * pi) if act == 'move' else 0.1 * k if act == 'wind' else -0.04
    w = 1 + beat
    a.ball(28, 41, 16, 14, NAVY, z=-20, bias=-0.5, bottom=g)
    for x, yy, r, z in ((8.5, 44, 7.6, 6), (10, 33, 7.4, 3), (17, 23.5, 7.8, 1), (28, 19.5, 8.4, 0), (39, 23.5, 7.6, 1), (46.5, 33, 7.4, 3), (47.5, 44, 7.8, 6)):
        a.ball(28 + (x - 28) * w, yy - (g - yy) * beat * 0.5, r, r * 0.92, STONE, z=z, gloss=0.12, bias=0.02, bottom=g + 0.5)
    for x, yy, r in ((17, 48.4, 3.6), (40, 48.6, 3.4), (25, 49.4, 2.4), (33, 49.6, 2.2)):
        a.ball(x, yy, r, r * 0.8, STONE, z=20, bottom=g + 0.5)
    # the hole breathes light
    glow = {'move': 0.5 + 0.5 * sin(k * 2 * pi), 'wind': 1, 'strike': 1, 'stun': 0}[act]
    a.ball(28, 40, 9.5 * w, 9 * w, PURP, z=-3, depth=1, flat=0.3, bias=-0.34 + 0.2 * glow)
    a.ball(28, 41, 6 * w, 6 * w, PURP, z=0, depth=1, flat=0.3, bias=-0.5)
    if act != 'stun':
        for x, yy in ((23, 38), (30, 38)):
            a.dot(x, yy, '#ffcf5a' if glow > 0.4 else '#d8843a', 3, 2)
            a.dot(x + 1, yy, '#fff6c8' if glow > 0.7 else '#ffcf5a', 1, 1)
    for x, yy, n in ((22, 12, 4), (23, 13, 6), (36, 17, 4), (37, 18, 5), (6, 27, 3), (6, 28, 5), (45, 28, 4)):
        a.dot(28 + (x - 28) * w, yy, '#5b8a5a', n, 1)
    for x, yy in ((14, 45), (15, 46), (44, 37), (43, 38), (31, 22), (32, 23), (32, 24)):
        a.dot(28 + (x - 28) * w, yy, STONE.c[1])
    # what is left of a visitor
    a.limb([(20, 49.6, 0.9), (26, 50.4, 0.9)], BONE, z=60)
    a.dot(19, 48, BONE.c[4], 2, 1)


# ---- Guard captains (cells of 96) --------------------------------------------------------------------
def moc(a, act, k):
    """The peg one of the Lady's threads is tied to: a wound knot of silk with a bone in it."""
    g = 50
    s = bob(k, 1.4) if act == 'move' else 0
    for x, yy in ((-15, 0), (-9, 3), (13, 1), (17, -2), (3, 4)):
        a.limb([(28, 36, 1.6), (28 + x, g - 2 + yy * 0.4, 1)], SILK, z=2, bias=-0.1)
    a.ball(28, 42, 11, 8, SILK, z=8, gloss=0.1)
    a.ball(28 + s * 0.3, 32, 7.5, 8, SILK, z=12)
    a.limb([(28 + s * 0.4, 27, 4.4), (28 + s, 16, 2.4), (29 + s * 1.6, 2, 1.5)], SILK, z=14, bias=0.05)
    for yy, w in ((36, 14), (40, 18), (44, 19), (31, 11), (27, 7)):   # windings
        for i in range(w):
            a.dot(28 - w / 2 + i, yy + (i * 0.22 - w * 0.11), SILK.c[1] if i % 3 else SILK.c[2])
    a.limb([(20, 40, 1.8), (36, 33, 1.8)], BONE, z=24)
    for x, yy in ((19, 39), (19, 42), (37, 31), (38, 34)):
        a.ball(x, yy, 2, 2, BONE, z=25)
    a.dot(26 + s * 0.5, 22, '#ffffff', 1, 5)


def ruong(a, act, k):
    """A chest that was hungry."""
    g = 50
    y = -abs(bob(k, 3, 2)) if act == 'move' else (3 * k if act == 'wind' else -2)
    jaw = {'move': 3 + abs(bob(k, 3, 2)), 'wind': 5 + 7 * k, 'strike': 3 if k < 0.5 else 13, 'stun': 2}[act]
    if act == 'stun':
        y = 2
    cx, by = 28, 41 + y
    s = bob(k, 3) if act == 'move' else 0
    for x, z, q in ((-9, -4, s), (9, -4, -s), (-5, 5, -s), (12, 5, s)):   # stumpy feet
        a.limb([(cx + x, by, 3), (cx + x + q, g - 2, 2.4)], HIDE, z=z)
        a.dot(cx + x + q + 1, g - 2, BONE.c[4], 3, 2)
    # box
    a.poly([(cx - 17, by - 11), (cx + 17, by - 11), (cx + 16, by + 3), (cx - 16, by + 3)], WOOD, z=10, lum=0.55, slope=(-0.006, -0.012), bevel=0.12)
    for x in (-17, -2, 13):
        a.poly([(cx + x, by - 11), (cx + x + 4, by - 11), (cx + x + 4, by + 3), (cx + x, by + 3)], GOLD, z=12, lum=0.55, slope=(0, -0.02), bevel=0.14)
    # inside: dark, a tongue, teeth
    a.poly([(cx - 16, by - 11 - jaw), (cx + 17, by - 11 - jaw * 1.25), (cx + 17, by - 10), (cx - 16, by - 10)], WINE, z=6, lum=0.12)
    if act != 'stun':
        a.limb([(cx - 4, by - 11, 3.4), (cx + 8, by - 12 - jaw * 0.2, 3.6), (cx + 17 + (5 if act == 'strike' and k > 0.5 else 0), by - 6 + (3 if act == 'strike' else 0), 2.6)], RED, z=14, bias=0.12)
    for i in range(6):
        x = cx - 14 + i * 5.6
        a.poly([(x, by - 11), (x + 4, by - 11), (x + 2, by - 15 - (jaw > 6))], BONE, z=16, lum=0.86)
        a.poly([(x + 1, by - 11 - jaw * (1 + i * 0.04)), (x + 5, by - 11 - jaw * (1 + i * 0.04)), (x + 3, by - 7 - jaw * (1 + i * 0.04) + (jaw < 5) * -1)], BONE, z=17, lum=0.76)
    # lid, eyes on it
    top = by - 11 - jaw
    a.poly([(cx - 17, top), (cx + 18, top - jaw * 0.25), (cx + 17, top - 7 - jaw * 0.25), (cx + 11, top - 11 - jaw * 0.2), (cx - 11, top - 10), (cx - 17, top - 6)], WOOD, z=20, lum=0.66, slope=(-0.004, -0.02), bevel=0.12)
    for x in (-15, 12):
        a.poly([(cx + x, top - 8), (cx + x + 4, top - 10), (cx + x + 4, top - 0.5), (cx + x, top)], GOLD, z=22, lum=0.62, slope=(0, -0.03), bevel=0.12)
    if act == 'stun':
        for i in (0, 9):
            a.rows(cx + i - 3, top - 7, ['#.#', '.#.', '#.#'], {'#': '#fff2c8'})
        stars(a, cx, top - 15)
    else:
        for i in (0, 9):
            a.dot(cx + i - 4, top - 8, '#ffcf40', 5, 4)
            a.dot(cx + i - 2, top - 8, DARK, 2, 4)
            a.dot(cx + i - 5, top - 9 + (0 if i else 0), DARK, 6, 1)
    a.ball(cx + 1, by - 9, 3, 3.4, GOLD, z=26, gloss=0.4)
    a.dot(cx, by - 9, DARK, 2, 3)


def cai(a, act, k):
    """The jailer: a big man in an iron mask, keys on his belt, a ball on a chain."""
    g = 90
    y = -abs(bob(k, 2)) if act == 'move' else 0
    s = bob(k, 6) if act == 'move' else 4
    lean = {'wind': -5 * k, 'strike': 7}.get(act, 0)
    cx = 44
    a.limb([(38, 72 + y, 7), (36 - s, 82, 6)], NAVY, z=-6, bias=-0.1)
    a.limb([(50, 72 + y, 7.4), (51 + s, 82, 6.4)], NAVY, z=0)
    a.limb([(34 - s, 86, 4.4), (40 - s, 87, 3.4)], HIDE, z=-5)
    a.limb([(50 + s, 86, 4.8), (58 + s, 87, 3.6)], HIDE, z=2)
    a.ball(cx + lean * 0.4, 59 + y, 18.5, 17, SKIN, z=0, depth=16, bias=-0.02)
    # leather apron, belt, keys
    a.poly([(33 + lean * 0.4, 50 + y), (58 + lean * 0.5, 47 + y), (62, 70 + y), (57, 80 + y), (38, 80 + y), (30, 70 + y)], HIDE, z=18, lum=0.55, slope=(-0.008, -0.006))
    a.limb([(26 + lean * 0.3, 67 + y, 2.6), (44, 71 + y, 2.6), (62, 67 + y, 2.6)], IRON, z=20)
    a.ball(47, 71 + y, 4, 3.6, GOLD, z=26, gloss=0.4, depth=2)
    a.limb([(x, yy, 0.9) for x, yy in arc(34, 74 + y, 3.6, 3.6, 0, 360, 10)], GOLD, z=28)
    for i in range(3):
        a.dot(32 + i * 3, 78 + y, GOLD.c[3], 1, 5)
        a.dot(32 + i * 3, 82 + y, GOLD.c[4], 2, 1)
    for x, yy in ((36, 50), (40, 49), (55, 47)):
        a.dot(x + lean * 0.4, yy + y, HIDE.c[4], 2, 1)
    # shoulders and the arm behind
    a.ball(29 + lean * 0.6, 48 + y, 8.5, 7.6, IRON, z=16, gloss=0.35)
    for q in (0, 6):
        a.dot(26 + q + lean * 0.6, 46 + y, IRON.c[5], 2, 2)
    # head: an iron mask with a slit and rivets
    hx, hy = 49 + lean, 34 + y
    a.ball(hx, hy, 13, 13.5, IRON, z=22, gloss=0.35)
    a.poly([(hx - 12, hy - 5), (hx + 13, hy - 5), (hx + 13, hy - 2), (hx - 12, hy - 2)], IRON, z=36, lum=0.32)
    a.poly([(hx + 1, hy - 2), (hx + 6, hy - 2), (hx + 5, hy + 12), (hx + 2, hy + 12)], IRON, z=36, lum=0.7, slope=(-0.05, 0))
    a.dot(hx - 3, hy - 1, DARK, 6, 4)
    a.dot(hx + 7, hy - 1, DARK, 5, 4)
    if act != 'stun':
        a.dot(hx - 0, hy, '#ff6a3a', 2, 2)
        a.dot(hx + 8, hy, '#ff6a3a', 2, 2)
    else:
        stars(a, hx, hy - 18)
    for i in range(3):
        a.dot(hx - 5 + 0 * i, hy + 6 + i * 2, IRON.c[1], 4, 1)
        a.dot(hx + 7, hy + 6 + i * 2, IRON.c[1], 4, 1)
    for x in (-8, -1, 6):
        a.dot(hx + x, hy - 4, IRON.c[5])
    # chain and ball
    if act == 'move' or act == 'stun':
        bx, by = 73, 80
        hand = (61, 62 + y)
    elif act == 'wind':
        bx, by = 26 - 14 * k, 60 - 40 * k
        hand = (42 - 14 * k, 48 - 18 * k)
    else:
        bx, by = 82, 66
        hand = (66, 52)
    a.limb([(56 + lean * 0.6, 50 + y, 6), ((57 + hand[0]) / 2 + 3, (52 + hand[1]) / 2 + 4, 5.2), (*hand, 5)], SKIN, z=-8 if act == 'wind' else 34)
    a.limb([(hand[0] - 2, hand[1] - 2, 4.4), (hand[0] + 1, hand[1] + 1, 4.4)], IRON, z=2 if act == 'wind' else 40, bias=-0.05)
    n = 7
    for i in range(1, n):
        t = i / n
        x, yy = hand[0] + (bx - hand[0]) * t, hand[1] + (by - hand[1]) * t + sin(t * pi) * 5
        a.dot(x, yy, IRON.c[4] if i % 2 else IRON.c[2], 3, 2)
        a.dot(x, yy + 2, IRON.c[1], 3, 1)
    a.ball(bx, by, 9, 9, IRON, z=44, gloss=0.6, bias=-0.06)
    for x, yy in ((-10, 0), (9, -1), (-1, -11), (0, 9), (-7, -8), (6, -8)):
        a.dot(bx + x, by + yy, IRON.c[4], 2, 2)


def me(a, act, k):
    """A huge old mushroom with young ones on her hat."""
    g = 91
    y = -abs(bob(k, 2)) if act == 'move' else 0
    s = bob(k, 4) if act == 'move' else 0
    puff = 0.1 * k if act == 'wind' else (-0.08 if act == 'strike' else 0)
    a.ball(38 - s, g - 4, 8, 4.6, STEM, z=-2, bias=-0.12)
    a.ball(56 + s, g - 4, 8.6, 4.6, STEM, z=3, bias=-0.02)
    a.limb([(48, 58 + y, 14), (48, 77 + y, 17)], STEM, z=0)
    # a ragged skirt
    a.poly([(28, 55 + y), (68, 55 + y), (72, 63 + y), (66, 61 + y), (62, 67 + y), (56, 62 + y), (50, 69 + y), (44, 63 + y), (37, 68 + y), (33, 62 + y), (25, 64 + y)], STEM, z=20, lum=0.66, slope=(-0.006, -0.02))
    cy = 48 + y - puff * 24
    rx, ry = 40 * (1 + puff), 31 * (1 + puff * 1.3)
    a.ball(48, cy, rx, ry, CAP, z=20, depth=32, bottom=cy + 7, gloss=0.22)
    a.ball(48, cy + 6.4, rx * 0.97, 6.4, CAP, z=18, bias=-0.34)
    for i in range(-9, 10):
        a.dot(48 + i * 4 * (1 + puff), cy + 8, CAP.c[1], 1, 4 - abs(i) // 4)
    for x, yy, r in ((-24, -5, 6), (-4, -17, 5.4), (15, -11, 6.6), (30, 0, 3.8), (-12, 0, 3.4), (4, -1, 2.6), (-33, 3, 2.4), (22, -22, 2.8)):
        a.ball(48 + x * (1 + puff), cy + yy * (1 + puff), r, r * 0.8, CRYS, z=60, depth=1, flat=0.5, bias=0.12)
    for x, yy, q in ((-16, -27, 1), (7, -31, 1.25), (28, -20, 0.9)):   # the young ones
        px, py = 48 + x * (1 + puff), cy + yy * (1 + puff * 1.2)
        a.limb([(px, py + 6 * q, 2.4 * q), (px, py, 2.2 * q)], STEM, z=10)
        a.ball(px, py - 1 * q, 6.4 * q, 5.2 * q, CAP, z=14, bottom=py + 1.4 * q, bias=0.08, gloss=0.2)
        a.dot(px - 3 * q, py - 3 * q, CRYS.c[4], 2, 2)
        a.dot(px + 2 * q, py - 2 * q, CRYS.c[3], 1, 1)
    ex, ey = 49, 66 + y
    if act == 'stun':
        for i in (0, 13):
            a.rows(ex + i - 3, ey, ['##..##', '.####.', '..##..', '.####.', '##..##'], {'#': DARK})
        stars(a, 48, cy - ry - 5)
    else:
        for i in (0, 13):
            a.dot(ex + i - 2, ey, DARK, 5, 7 if act == 'move' else 4)
            a.dot(ex + i, ey + 1, '#8ef6ff', 2, 2)
            a.dot(ex + i - 3, ey - 2 + (0 if i else 1), STEM.c[1], 7, 1)
        m = 6 if act == 'strike' else 3 if act == 'wind' else 2
        a.dot(ex + 3, ey + 11, STEM.c[0], 9, m)
        a.dot(ex + 4, ey + 11, '#fff7e0', 2, min(2, m))
        a.dot(ex + 9, ey + 11, '#fff7e0', 2, min(2, m))


def truong(a, act, k):
    soldier(a, act, k, big=1)


def rua(a, act, k):
    """Cụ Rùa, who keeps the shop: an old tortoise with his wares on his shell. Not a monster."""
    g = 91
    y = bob(k, 0.9)
    # the shell, seen from the side: he carries it like a pack
    a.ball(35, 60 + y * 0.5, 21, 25, SHELL, z=0, depth=14, rot=-10, gloss=0.12)
    for x, yy, r in ((-12, -13, 6), (1, -14, 6.4), (-16, 0, 5.8), (-3, 0, 7.4), (10, -3, 6), (-11, 13, 6), (3, 14, 6.4)):
        q = 0.8 + 0.2 * (1 - abs(x) / 20)
        a.poly([(35 + x + r * q * cos(i * pi / 3), 60 + yy + y * 0.5 + r * sin(i * pi / 3)) for i in range(6)], SHELL, z=16, lum=0.6 - yy * 0.012 - x * 0.006, slope=(-0.012, -0.018), bevel=0.14)
    a.limb([(47, 38 + y * 0.5, 2.4), (54, 58 + y * 0.5, 2.6)], RED, z=16, bias=-0.1)
    # a rolled rug and a pot on top
    a.limb([(20, 34 + y * 0.5, 5.5), (44, 30 + y * 0.5, 5.5)], RED, z=8)
    a.ball(45, 30 + y * 0.5, 2.6, 5, RED, z=13, bias=0.12)
    a.dot(44, 29 + y * 0.5, GOLD.c[4], 2, 3)
    for x in (26, 36):
        a.limb([(x, 27 + y * 0.5, 1.4), (x + 1, 39 + y * 0.5, 1.4)], GOLD, z=14)
    a.ball(27, 23 + y * 0.5, 7, 6, STEEL, z=4, gloss=0.3)
    a.ball(27, 18 + y * 0.5, 5.2, 2, STEEL, z=9, bias=-0.3)
    # legs, belly, arms
    a.ball(43, g - 5, 6.4, 5.2, LEAF, z=-3, bias=-0.14)
    a.ball(58, g - 5, 7, 5.2, LEAF, z=10)
    a.ball(54, 70 + y * 0.6, 13, 17, BELLY, z=8, depth=10)
    a.dot(50, 77 + y * 0.6, BELLY.c[2], 14, 1)
    a.limb([(52, 60 + y * 0.6, 4), (62, 68 + y * 0.6, 4), (70, 66 + y, 3.8)], LEAF, z=22)
    # the cane with a lantern
    a.limb([(72, 40 + y, 1.8), (71, 66 + y, 1.8), (70, g - 1, 1.8)], WOOD, z=18)
    a.limb([(72, 40 + y, 1.6), (78, 38 + y, 1.6), (80, 42 + y, 1.4)], WOOD, z=18)
    a.ball(80, 50 + y, 4.8, 5.8, GOLD, z=20, gloss=0.4, bias=0.22)
    a.dot(78, 48 + y, '#fffbe0', 3, 4)
    a.limb([(76, 44 + y, 1.2), (84, 44 + y, 1.2)], IRON, z=26)
    a.limb([(77, 56 + y, 1.2), (83, 56 + y, 1.2)], IRON, z=26)
    # neck and head
    a.limb([(52, 55 + y * 0.6, 7), (60, 43 + y, 6)], LEAF, z=12, bias=-0.06)
    a.ball(64, 38 + y, 13, 10.5, LEAF, z=20, gloss=0.1)
    a.ball(72, 41 + y, 7, 6, LEAF, z=24, bias=0.06)
    # straw hat
    a.ball(62, 30.5 + y, 18, 4.4, STRAW, z=34, bias=0.02)
    a.ball(61, 27 + y, 10, 7.5, STRAW, z=36, bottom=30 + y, gloss=0.1)
    a.dot(52, 28 + y, RED.c[3], 19, 2)
    # round glasses, brows, a white beard
    for x in (62, 71):
        a.dot(x - 3, 35 + y, GOLD.c[3], 6, 6)
        a.dot(x - 2, 36 + y, '#eaffff', 4, 4)
        a.dot(x, 37 + y, DARK, 2, 2 if k != 0 or act != 'move' else 1)
    a.dot(65, 37 + y, GOLD.c[3], 3, 1)
    a.ball(70, 49.5 + y, 6.5, 6.5, BONE, z=30, bias=0.2, top=45 + y)
    a.limb([(70, 50 + y, 3.6), (69, 59 + y, 1)], BONE, z=31, bias=0.18)
    a.dot(69, 44 + y, LEAF.c[1], 7, 1)
    a.dot(75, 43 + y, LEAF.c[1], 1, 1)


# ---- Bosses (cells of 160 x 144) ---------------------------------------------------------------------
def vua(a, act, k, wide=False):
    """King slime of the storeroom: everything it ate still floats inside."""
    def inside(cx, cy, rx, ry):
        t = [SLIME.c[1], SLIME.c[2], SLIME.c[5]]
        # a barrel
        bx, by = cx - rx * 0.55, cy + ry * 0.2
        for j in range(-9, 10):
            w = 8 - abs(j) // 4
            for i in range(-w, w + 1):
                edge = abs(i) == w or abs(j) == 9 or j in (-5, 5) or i in (-3, 3)
                a.dot(bx + i, by + j, t[0] if edge else t[1])
        # a fish bone
        fx, fy = cx + rx * 0.3, cy + ry * 0.52
        for i in range(17):
            a.dot(fx + i, fy - i * 0.2, t[2])
        for i in (3, 6, 9, 12):
            a.dot(fx + i, fy - i * 0.2 - 3, t[2], 1, 7)
        a.dot(fx + 16, fy - 7, t[2], 4, 6)
        a.dot(fx + 18, fy - 5, t[0], 1, 1)
        a.dot(fx - 2, fy - 3, t[2], 2, 2)
        a.dot(fx - 2, fy + 2, t[2], 2, 2)
        # a sword
        for i in range(16):
            a.dot(cx - rx * 0.1 + i * 0.5, cy + ry * 0.62 - i, t[2], 2, 1)
        a.dot(cx - rx * 0.1 - 3, cy + ry * 0.6, t[0], 8, 2)
        for x, yy, w in ((-0.75, -0.2, 3), (0.62, 0.1, 4), (-0.2, 0.2, 2), (0.1, 0.36, 3), (0.72, 0.4, 2)):
            a.dot(cx + rx * x, cy + ry * yy, t[2], w, 1)
            a.dot(cx + rx * x - 1, cy + ry * yy + 1, t[2], 1, w - 1)
    cx, cy, rx, ry = blob(a, act, k, 80, 134, 56, 44, SLIME, inside)
    # a cooking pot for a hat
    px, py = cx - 6, cy - ry * 0.93
    a.ball(px, py - 5, 21, 17, IRON, z=70, gloss=0.4, top=py - 23, bottom=py + 5, bias=-0.04)
    a.limb([(px - 22, py + 4, 3.2), (px + 22, py + 4, 3.2)], IRON, z=84, bias=0.08)
    a.limb([(x, yy, 1.8) for x, yy in arc(px - 24, py - 2, 4, 5, 80, 280, 7)], IRON, z=66)
    a.limb([(x, yy, 1.8) for x, yy in arc(px + 24, py - 2, 4, 5, -100, 100, 7)], IRON, z=66)
    a.limb([(px + 6, py - 20, 1.8), (px + 20, py - 34, 1.6)], WOOD, z=60)
    a.ball(px + 22, py - 36, 5, 4, WOOD, z=62)
    for x, yy in ((-12, -8), (-11, -7), (-10, -7), (5, -14), (6, -13), (12, -4)):
        a.dot(px + x, py + yy, IRON.c[1], 2, 1)
    # face
    ex, ey = cx + rx * 0.05, cy - ry * 0.18
    if act == 'stun':
        for i in (0, 24):
            a.rows(ex + i - 4, ey - 2, ['##.....##', '.##...##.', '..##.##..', '...###...', '..##.##..', '.##...##.', '##.....##'], {'#': DARK})
        stars(a, px, py - 26)
        a.dot(ex + 4, ey + 16, DARK, 16, 3)
        return
    for i in (0, 24):
        h = 13 if act != 'wind' else 8
        a.dot(ex + i - 3, ey - 5, DARK, 8, h)
        a.dot(ex + i - 4, ey - 3, DARK, 10, h - 4)
        a.dot(ex + i, ey - 3, '#fffbe6', 4, 4)
        a.dot(ex + i - 2, ey + 3, SLIME.c[4], 2, 2)
        for j in range(9):   # angry brows
            a.dot(ex + i - 5 + j * 1.3, ey - (11 - j * 0.6 if not i else 6 + j * 0.6), SLIME.c[0], 2, 3)
    if wide:   # the big breath: a mouth to look down
        q = 1 if act != 'strike' else 0.9 + 0.14 * k
        rw, rh = 24 * q, 19 * q
        mx, my = ex + 15, min(ey + 24, 130 - rh)
        a.ball(mx, my, rw + 3, rh + 3, SLIME, z=90, depth=2, bias=-0.32)
        a.ball(mx + 1, my, rw, rh, WINE, z=94, depth=1, flat=0.3, bias=-0.42)
        a.ball(mx + 2, my + 2, rw * 0.66, rh * 0.66, WINE, z=97, depth=1, flat=0.2, bias=-0.6)
        a.ball(mx - 2, my + rh * 0.66, rw * 0.6, rh * 0.36, RED, z=100, depth=2, bias=0.16)
        for i in range(7):
            u = (i - 3) / 3.4
            r = (1 - u * u) ** 0.5
            x0 = mx + u * rw
            a.poly([(x0 - 3.4, my - rh * r - 1), (x0 + 3.4, my - rh * r - 1), (x0, my - rh * r + 9)], BONE, z=110, lum=0.9)
            if i % 2:
                a.poly([(x0 - 3, my + rh * r + 1), (x0 + 3, my + rh * r + 1), (x0, my + rh * r - 6)], BONE, z=111, lum=0.74)
        return
    m = {'move': 5, 'wind': 4, 'strike': 13}[act]
    a.dot(ex + 1, ey + 13, DARK, 24, m)
    a.dot(ex + 3, ey + 12, DARK, 20, m + 2)
    for i in range(4):
        a.dot(ex + 4 + i * 5, ey + 12, '#fcf6e0', 3, 3)
        a.dot(ex + 5 + i * 5, ey + 15, '#fcf6e0', 1, 1)
    if m > 6:
        a.dot(ex + 7, ey + 19, '#c8485a', 12, 5)


def vuaha(a, act, k):
    vua(a, act, k, wide=True)


def cuatran(a, act, k):
    cua(a, act, k, bare=True)


def tuongthu(a, act, k):
    tuongquan(a, act, k, guard=True)


def cua(a, act, k, bare=False):
    """A crab that wears a cave's worth of crystals."""
    g = 134
    y = -abs(bob(k, 2.4, 2)) if act == 'move' else (4 * k if act == 'wind' else 0)
    lean = {'wind': -6 * k, 'strike': 9}.get(act, 0)
    cx, cy = 76 + lean, 96 + y
    for z, off, b in ((-20, 10, -0.2), (6, 0, 0)):
        for i in range(4):
            q = -33 + i * 19 + off
            s = bob(k + i * 0.25 + (0.5 if z < 0 else 0), 5) if act == 'move' else 0
            out = -1 if i < 2 else 1
            a.limb([(cx + q * 0.8, cy + 10, 4), (cx + q * 1.05 + out * 9, cy + 2 + 4 * (z < 0), 3.8), (cx + q * 1.1 + out * 15 + s, g - 2, 1.6)], CRAB, z=z, bias=b - 0.08)
    # crystals first: they grow out of the back
    for x, yy, h, w, tilt, z in ((-34, -8, 26, 7, -14, 2), (-20, -18, 42, 9, -8, 4), (-2, -24, 54, 11, 1, 6), (16, -20, 40, 9, 9, 4), (32, -10, 27, 7, 15, 2), (-10, -16, 27, 7, -4, 14), (8, -17, 30, 8, 5, 14)):
        bx, by = cx + x, cy + yy + 8
        if bare:   # broken off: jagged stumps
            h, tilt = 7 + h * 0.16, tilt * 0.2
        tx, ty = bx + tilt, by - h
        a.poly([(bx - w, by), (bx - w * 0.9 + tilt * 0.7, by - h * 0.72), (tx, ty), (bx + tilt * 0.75, by - h * 0.6), (bx, by)], CRYS, z=z + 1, lum=0.92, slope=(-0.004, 0.012), line=True)
        a.poly([(bx, by), (bx + tilt * 0.75, by - h * 0.6), (tx, ty), (bx + w * 0.9 + tilt * 0.7, by - h * 0.7), (bx + w, by)], CRYS, z=z, lum=0.5, slope=(-0.004, 0.008), line=True)
        if not bare:
            a.dot(bx - w * 0.5 + tilt * 0.5, by - h * 0.55, '#ffffff', 1, max(3, h // 6))
    a.ball(cx, cy, 45, 25, CRAB, z=20, depth=30, gloss=0.3)
    a.ball(cx + 2, cy + 13, 34, 11, CRAB, z=44, depth=6, bias=0.2)     # paler belly
    for x, yy, r in ((-28, -8, 3), (-18, -14, 2.4), (20, -13, 2.6), (30, -5, 3), (2, -17, 2), (-36, 2, 2)):
        a.ball(cx + x, cy + yy, r, r * 0.8, CRAB, z=62, depth=1, bias=0.2)
    if bare:   # cracks, soft flesh in them
        for pts in (((-30, -6), (-22, -2), (-24, 4), (-14, 2)), ((-2, -20), (2, -12), (-4, -8), (4, -2)), ((22, -14), (18, -7), (25, -3))):
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                for i in range(9):
                    q = i / 8
                    a.dot(cx + x0 + (x1 - x0) * q, cy + y0 + (y1 - y0) * q, CRAB.c[0], 3, 2)
                    a.dot(cx + x0 + (x1 - x0) * q + 1, cy + y0 + (y1 - y0) * q, '#ffb9a0')
    for i in range(-5, 6):
        a.dot(cx + i * 7, cy + 5 + abs(i) * -0.4, CRAB.c[1], 4, 1)
    # claws
    for side in (0, 1):
        lift = {'move': bob(k + side * 0.5, 2), 'wind': -22 * k, 'strike': 8, 'stun': 12}[act]
        if side:
            px, py = cx + 58 + (4 if act == 'strike' else 0), cy + 2 + lift
            a.limb([(cx + 36, cy + 6, 6), (cx + 50, cy + 10 + lift * 0.4, 6), (px - 4, py + 4, 6)], CRAB, z=40)
        else:
            px, py = cx - 46, cy + 8 + lift * 0.8
            a.limb([(cx - 34, cy + 6, 6), (cx - 44, cy + 12 + lift * 0.4, 6), (px + 2, py + 6, 6)], CRAB, z=34, bias=-0.08)
        z = 60 if side else 50
        d = 1 if side else -1
        size = 1.0 if side else 0.78
        a.ball(px + d * 4, py - 4 * size, 17 * size, 14 * size, CRAB, z=z, rot=-28 * d, gloss=0.35, bias=0.03 if side else -0.05)
        op = 11 if act in ('wind',) else 3 if act == 'strike' else 7
        a.limb([(px + d * 6, py - 12 * size, 7 * size), (px + d * 20 * size, py - (16 + op) * size, 5 * size), (px + d * 31 * size, py - (9 + op * 0.4) * size, 1.6)], CRAB, z=z + 8, gloss=0.2, bias=0.04)
        a.limb([(px + d * 10, py + 1, 6.4 * size), (px + d * 22 * size, py + 1, 4.6 * size), (px + d * 31 * size, py - 4 * size, 1.5)], CRAB, z=z + 6, bias=-0.06)
        for i in range(3):
            a.dot(px + d * (15 + i * 5) * size, py - 5 * size, '#ffe9c8', 2, 2)
    # eyes on stalks, a small cross mouth
    for x in (10, 25):
        a.limb([(cx + x, cy - 12, 3), (cx + x + 2, cy - 27 + (4 if act == 'stun' else 0), 2.6)], CRAB, z=70)
        a.ball(cx + x + 2, cy - 30 + (4 if act == 'stun' else 0), 6, 6, BONE, z=74, bias=0.12)
        if act == 'stun':
            a.rows(cx + x, cy - 28, ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], {'#': DARK})
        else:
            a.dot(cx + x + 3, cy - 32, DARK, 4, 5)
            a.dot(cx + x + 5, cy - 31, '#8ef6ff', 1, 2)
            a.dot(cx + x - 3, cy - 36, CRAB.c[1], 10, 2)
    a.dot(cx + 10, cy + 6, DARK, 16, 4)
    a.dot(cx + 8, cy + 5, CRAB.c[1], 20, 1)
    for i in range(4):
        a.dot(cx + 11 + i * 4, cy + 6, '#ffe9c8', 2, 2)
    if act == 'stun':
        stars(a, cx + 16, cy - 44)


def tuongquan(a, act, k, guard=False):
    """The general of the tomb: bones in red lacquer, a long spear, a cape gone to rags."""
    g = 134
    y = -abs(bob(k, 2.4)) if act == 'move' else (3 * k if act == 'wind' else 0)
    s = bob(k, 9) if act == 'move' else 8
    lean = {'wind': -9 * k, 'strike': 13}.get(act, 0)
    cx = 74
    f = bob(k, 3) if act == 'move' else {'wind': 4 * k, 'strike': -10}.get(act, 0)
    # cape
    a.poly([(cx - 12 + lean, 66 + y), (cx + 8 + lean, 66 + y), (cx + 2, 100 + y), (cx - 8 + f, 124 + y * 0.5), (cx - 15 + f, 116), (cx - 21 + f, 127), (cx - 27 + f * 1.4, 115), (cx - 35 + f * 1.6, 121), (cx - 28 + f, 92 + y)], PURP, z=-14, lum=0.5, slope=(0.012, -0.006))
    for i in range(4):
        for j in range(22):
            a.dot(cx - 26 + i * 7 + f * j / 22 - j * 0.12, 92 + j + y, PURP.c[1])
    # legs
    a.limb([(cx - 5, 101 + y, 6.4), (cx - 7 - s, 116, 5), (cx - 9 - s, 128, 4.4)], NAVY, z=-6, bias=-0.06)
    a.limb([(cx + 7, 101 + y, 7), (cx + 9 + s, 116, 5.6), (cx + 8 + s, 128, 4.8)], NAVY, z=0, bias=0.05)
    for x, z in ((cx - 9 - s, -5), (cx + 8 + s, 2)):
        a.limb([(x - 1, 131, 3.6), (x + 8, 131.6, 2.8)], IRON, z=z)
        a.ball(x, 121, 6, 6.4, RED, z=z + 2, bias=-0.02)
    # skirt of plates
    for i, (x0, x1) in enumerate(((-17, -8), (-8, 1), (1, 10), (10, 19))):
        a.poly([(cx + x0 + 1, 91 + y), (cx + x1, 91 + y), (cx + x1 + 2 + i, 109 + y), (cx + x0 - 2 + i, 109 + y)], RED, z=14 + i, lum=0.6 - i * 0.05, slope=(-0.01, -0.006), bevel=0.12)
        for j in (97, 103):
            a.dot(cx + x0 + 1 + i * 0.5, j + y, GOLD.c[3], 8, 1)
    # breastplate
    a.ball(cx + 1 + lean * 0.6, 78 + y, 17, 16, RED, z=6, depth=14, gloss=0.3)
    a.poly([(cx - 9 + lean * 0.6, 75 + y), (cx + 13 + lean * 0.6, 75 + y), (cx + 10 + lean * 0.6, 79 + y), (cx - 6 + lean * 0.6, 79 + y)], GOLD, z=26, lum=0.6, bevel=0.15)
    a.ball(cx + 4 + lean * 0.6, 77 + y, 4.4, 4.4, GOLD, z=30, depth=3, gloss=0.5)
    a.ball(cx + 4 + lean * 0.6, 77 + y, 2, 2, CRYS, z=36, depth=1)
    a.limb([(cx - 15, 91 + y, 2.6), (cx + 18, 91 + y, 2.6)], GOLD, z=26, bias=-0.06)
    # shoulder guards
    for x, z in ((-15, 10), (17, 30)):
        for j in range(3):
            a.ball(cx + x + lean * 0.7 + (j * 1.4 if x > 0 else -j * 1.4), 67 + j * 5 + y, 10 - j, 6, RED, z=z - j * 2, depth=6, gloss=0.25)
        a.limb([(cx + x - 8 + lean * 0.7, 64 + y, 1.4), (cx + x + 8 + lean * 0.7, 64 + y, 1.4)], GOLD, z=z + 8)
    # skull
    hx, hy = cx + 5 + lean, 49 + y
    a.ball(hx, hy, 12.5, 12, BONE, z=26, gloss=0.15, bias=0.26)
    a.ball(hx + 3, hy + 9, 8, 5, BONE, z=24, bias=0.16)
    glow = '#ff5a3c' if guard else '#8ef6ff' if act != 'stun' else '#4a5a6a'
    for x, w in ((-2, 6), (7, 5)):
        a.dot(hx + x, hy - 1, DARK, w, 6)
        a.dot(hx + x + 1, hy + 1, glow, 3, 3)
        a.dot(hx + x + 2, hy + 2, '#ffffff', 1, 1)
    a.dot(hx + 4, hy + 6, DARK, 2, 2)
    for i in range(6):
        a.dot(hx - 3 + i * 2, hy + 10, BONE.c[1], 1, 4)
    # helmet: iron bowl, gold brow, horns of a crescent, a plume
    a.ball(hx - 1, hy - 4, 14.5, 13, IRON, z=34, bottom=hy - 2, gloss=0.45)
    a.poly([(hx - 15, hy - 5), (hx + 14, hy - 5), (hx + 16, hy - 1), (hx - 16, hy - 1)], GOLD, z=52, lum=0.62, bevel=0.14)
    a.poly([(hx - 17, hy - 2), (hx - 7, hy - 2), (hx - 9, hy + 14), (hx - 20, hy + 11)], RED, z=44, lum=0.52, slope=(-0.012, -0.004), bevel=0.1)
    for j in (2, 6, 10):
        a.dot(hx - 17, hy + j, GOLD.c[2], 9, 1)
    a.limb([(x, yy, 1.9 - abs(i - 5) * 0.18) for i, (x, yy) in enumerate(arc(hx + 5, hy - 17, 11, 11, -10, 190, 11))], GOLD, z=56, bias=0.06)
    a.limb([(hx - 2, hy - 15, 2.2), (hx - 3, hy - 23, 1.8)], GOLD, z=40)
    w = bob(k, 2)
    a.limb([(hx - 3, hy - 23, 3.4), (hx - 12, hy - 29 + w * 0.4, 5), (hx - 26, hy - 22 + w, 4.4), (hx - 35, hy - 9 + w * 1.6, 1.6)], RED, z=30, bias=0.04)
    if act == 'stun':
        stars(a, hx, hy - 34)
    if guard:   # the spear slanted across him, both hands on it
        x0, y0, x1, y1 = cx + 42, 128, cx + 6, 26 + y
        a.limb([(x0, y0, 2.4), (x1, y1, 2.4)], WOOD, z=80)
        ux, uy = (x1 - x0) / 108, (y1 - y0) / 108
        a.poly([(x1 - 5, y1 + 3), (x1 - 8 + ux * 8, y1 - 6), (x1 + ux * 28, y1 + uy * 28), (x1 + 6, y1 - 9), (x1 + 5, y1 + 1)], STEEL, z=88, lum=0.8, slope=(-0.03, 0.002), bevel=0.1)
        a.ball(x1, y1 + 4, 4, 4, GOLD, z=90, gloss=0.4)
        a.limb([(x1 + 1, y1 + 6, 3), (x1 - 8, y1 + 13, 2.6), (x1 - 11, y1 + 21, 1)], RED, z=86)
        for hx1, hy1, sx in ((cx + 18, 60 + y, 16), (cx + 30, 94 + y, -8)):
            a.limb([(cx + sx, 74 + y, 5), ((cx + sx + hx1) / 2 + 5, (74 + hy1) / 2 + 9 + y * 0.5, 4.4), (hx1, hy1, 4)], BONE, z=84)
            a.ball(hx1, hy1, 5.4, 5, IRON, z=92, gloss=0.3)
        return
    # the spear
    if act in ('wind', 'strike'):
        r = -20 * k if act == 'wind' else 20
        yy = 82 + y + (0 if act == 'strike' else 2)
        a.limb([(24 + r * 0.9, yy + 3, 2), (112 + r, yy, 2)], WOOD, z=60)
        tx, ty = 112 + r, yy
        hand0, hand1 = (cx - 14 + r, yy + 2), (cx + 28 + r * 0.6, yy)
    else:
        a.limb([(103, 130, 2), (108, 38 + y, 2)], WOOD, z=60)
        tx, ty = 108, 38 + y
        hand0, hand1 = None, (105, 84 + y)
    if act in ('wind', 'strike'):
        a.poly([(tx - 2, ty - 5), (tx + 6, ty - 7), (tx + 26, ty), (tx + 6, ty + 7), (tx - 2, ty + 5)], STEEL, z=70, lum=0.72, slope=(0.002, -0.045), bevel=0.1)
        a.dot(tx + 2, ty - 1, STEEL.c[5], 20, 1)
        a.ball(tx - 4, ty, 4, 4, GOLD, z=74, gloss=0.4)
        a.limb([(tx - 6, ty + 2, 3), (tx - 11, ty + 11, 2.6), (tx - 10, ty + 17, 1)], RED, z=66)
        a.limb([(cx - 12 + lean * 0.7, 73 + y, 5), (cx - 19 + r * 0.4, 84 + y, 4.2), (*hand0, 4)], BONE, z=62)
    else:
        a.poly([(tx - 5, ty + 2), (tx - 7, ty - 6), (tx, ty - 26), (tx + 7, ty - 6), (tx + 5, ty + 2)], STEEL, z=70, lum=0.72, slope=(-0.045, 0.002), bevel=0.1)
        a.dot(tx, ty - 22, STEEL.c[5], 1, 20)
        a.ball(tx, ty + 4, 4, 4, GOLD, z=74, gloss=0.4)
        a.limb([(tx, ty + 6, 3), (tx - 5 + w, ty + 14, 2.8), (tx - 3 + w, ty + 21, 1)], RED, z=66)
        a.limb([(cx - 12, 73 + y, 5), (cx - 17, 86 + y, 4.2), (cx - 11, 95 + y, 4)], BONE, z=46)
    a.limb([(cx + 17 + lean * 0.7, 74 + y, 5), ((cx + 20 + hand1[0]) / 2, (78 + hand1[1]) / 2 + 5 + y * 0.5, 4.4), (*hand1, 4)], BONE, z=72)
    a.ball(hand1[0], hand1[1], 5, 4.6, IRON, z=78, gloss=0.3)


def lo(a, act, k, hot=False):
    """The old smith: a furnace that grew a beard. Hot, his iron glows."""
    g = 134
    iron, belly = (HOT, HOT) if hot else (IRON, IRON)
    y = -abs(bob(k, 2.6)) if act == 'move' else (5 * k if act == 'wind' else 3 if act == 'strike' else 6)
    s = bob(k, 8) if act == 'move' else 6
    lean = {'wind': -7 * k, 'strike': 10}.get(act, 0)
    cx = 72
    dim = -0.16 if hot else 0
    # boots and short legs
    for x, z, q in ((-13, -10, -s), (15, 4, s)):
        a.limb([(cx + x, 112 + y * 0.6, 9), (cx + x + q * 0.6, 124, 8)], HIDE, z=z, bias=-0.04)
        a.limb([(cx + x + q * 0.6 - 3, 129, 6), (cx + x + q * 0.6 + 9, 130, 5)], COAL, z=z + 2)
        a.limb([(cx + x + q * 0.6 - 6, 123, 2.6), (cx + x + q * 0.6 + 7, 123, 2.6)], GOLD, z=z + 12, bias=-0.1)
    # the chimney on his back, with what comes out of it
    a.limb([(cx - 26 + lean * 0.4, 84 + y, 9), (cx - 36 + lean * 0.8, 58 + y, 8)], iron, z=-6, bias=-0.1 + dim)
    a.limb([(cx - 45 + lean * 0.8, 56 + y, 3), (cx - 27 + lean * 0.8, 50 + y, 3)], iron, z=4, bias=0.06 + dim)
    fx, fy = cx - 37 + lean * 0.8, 50 + y
    fl = bob(k + 0.2, 3)
    if hot or act == 'strike':
        n = 1.35 if hot else 0.8
        a.poly([(fx - 9, fy + 2), (fx - 12 + fl, fy - 14 * n), (fx - 5, fy - 9 * n), (fx - 1 + fl, fy - 27 * n), (fx + 5, fy - 11 * n), (fx + 10 + fl, fy - 17 * n), (fx + 8, fy + 1)], HOT, z=-8, lum=0.62, slope=(0, 0.012))
        a.poly([(fx - 4, fy + 2), (fx - 4 + fl, fy - 9 * n), (fx + 1 + fl, fy - 15 * n), (fx + 5, fy - 4), (fx + 4, fy + 1)], HOT, z=-7, lum=0.95, line=False)
    else:
        a.ball(fx - 1, fy - 5, 6, 4.6, COAL, z=-9, bias=0.18)
        a.ball(fx - 6 + fl * 0.6, fy - 13, 4.6, 3.8, COAL, z=-9, bias=0.28)
    # back arm
    bx = {'wind': -10 * k, 'strike': 6}.get(act, bob(k, 4) if act == 'move' else 0)
    a.limb([(cx - 18 + lean, 74 + y, 10), (cx - 35 + bx, 90 + y, 9), (cx - 30 + bx * 1.4, 107 + y, 7.5)], SKIN, z=-2, bias=-0.1)
    a.ball(cx - 29 + bx * 1.4, 110 + y, 8, 7.4, HIDE, z=2, bias=0.02)
    # the body: an iron barrel of a belly
    a.ball(cx + lean * 0.5, 90 + y, 35, 32, belly, z=0, depth=28, gloss=0.4, bias=dim)
    for j, r in ((-19, 28), (17, 29)):   # hoops
        a.limb([(cx - r + lean * 0.5, 90 + j + y, 2.6), (cx + lean * 0.5, 93 + j + y, 2.6), (cx + r + lean * 0.5, 90 + j + y, 2.6)], iron, z=25, bias=-0.06 + dim)
        for i in range(-3, 4):
            a.dot(cx + i * r / 3.6 + lean * 0.5, 90 + j + y + 2 - abs(i) * 0.7, (HOT.c[6] if hot else IRON.c[5]), 2, 2)
    # the furnace door
    dx, dy = cx + 13 + lean * 0.5, 91 + y
    a.ball(dx, dy, 17, 15, COAL, z=30, depth=3, flat=0.5, bias=0.08)
    a.ball(dx + 0.5, dy + 0.5, 13, 11.5, HOT, z=36, depth=2, flat=0.35, bias=0.34 if hot else 0.12 if act != 'stun' else -0.22)
    if act != 'stun':
        a.ball(dx + 1, dy + 4, 8, 6.5, HOT, z=40, depth=1, flat=0.2, bias=0.5 if hot else 0.32, line=False)
    for i in range(-2, 3):
        a.dot(dx + i * 5 - 1, dy - 11 + abs(i) * 2, COAL.c[1], 2, 23 - abs(i) * 4)
    a.dot(dx - 12, dy + 1, COAL.c[1], 25, 2)
    a.ball(dx - 17, dy, 3, 5, GOLD, z=44, gloss=0.4)
    # leather apron strap, belt
    a.limb([(cx - 20 + lean, 68 + y, 3), (cx - 27 + lean * 0.6, 92 + y, 3)], HIDE, z=30, bias=0.08)
    a.limb([(cx - 27, 113 + y, 3.6), (cx, 118 + y, 3.6), (cx + 27, 113 + y, 3.6)], HIDE, z=30, bias=0.06)
    a.ball(cx + 7, 117 + y, 6, 5, GOLD, z=36, gloss=0.4)
    # head
    hx, hy = cx + 11 + lean * 1.3, 53 + y
    a.ball(hx, hy, 16, 14, SKIN, z=34, gloss=0.12, bias=0.04)
    a.ball(hx - 13, hy + 1, 4, 5, SKIN, z=42, bias=0.02)
    a.ball(hx + 12, hy + 2, 6, 5, SKIN, z=52, bias=0.1, gloss=0.2)     # nose
    # cap and goggles
    a.ball(hx - 2, hy - 5, 17.5, 14, HIDE, z=44, bottom=hy - 4, bias=0.08, gloss=0.1)
    a.limb([(hx - 18, hy - 5, 3), (hx + 15, hy - 6, 3)], HIDE, z=58, bias=-0.08)
    for x in (0, 13):
        a.ball(hx + x, hy - 9, 6.6, 6.4, GOLD, z=62, gloss=0.4)
        a.ball(hx + x + 0.5, hy - 9, 4.2, 4, HOT if hot else CRYS, z=70, depth=1, gloss=0.6, bias=0.1)
    # eyes under heavy brows
    if act == 'stun':
        for i in (0, 11):
            a.rows(hx + i - 2, hy, ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], {'#': DARK})
        stars(a, hx, hy - 27)
    else:
        for i in (0, 11):
            a.dot(hx + i - 1, hy + 1, DARK, 4, 5)
            a.dot(hx + i, hy + 2, '#fff3a8' if hot else '#ff9a3c', 2, 2)
            for j in range(7):
                a.dot(hx + i - 4 + j, hy - 3 + (j * 0.45 if not i else 2.6 - j * 0.3), BONE.c[4], 2, 3)
    # the beard: a big white one with soot, burning at the tips when he is hot
    w = bob(k, 1.6)
    a.poly([(hx - 14, hy + 5), (hx - 6, hy + 8), (hx + 6, hy + 8), (hx + 17, hy + 6), (hx + 20 + w, hy + 18), (hx + 14 + w, hy + 24), (hx + 13 + w, hy + 33), (hx + 6 + w, hy + 28), (hx + 1 + w, hy + 40), (hx - 5 + w, hy + 29), (hx - 11 + w, hy + 32), (hx - 12, hy + 20), (hx - 18, hy + 16)], BONE, z=64, lum=0.86, slope=(-0.006, -0.014))
    for i in range(6):
        for j in range(12 - abs(i - 2) * 2):
            a.dot(hx - 10 + i * 5 + w * j / 12, hy + 15 + j, BONE.c[3])
    a.limb([(hx - 2, hy + 9, 4), (hx + 9, hy + 7, 5), (hx + 21, hy + 11, 2)], BONE, z=72, bias=0.24)
    a.dot(hx + 5, hy + 14, DARK, 9, 3 if act != 'strike' else 6)
    if hot:
        for x, yy in ((1, 38), (-10, 30), (13, 31), (19, 20)):
            a.dot(hx + x + w, hy + yy - 3, HOT.c[3], 3, 3)
            a.dot(hx + x + w, hy + yy, HOT.c[5], 2, 3)
    # front arm and the hammer
    sx, sy = cx + 29 + lean, 80 + y
    az = 84
    if act == 'wind':
        az, sx, sy = 12, sx - 4, sy - 6   # raised: behind his head
        q = k
        ax, ay = sx + 14 - 4 * q, sy - 2 - 22 * q
        ex, ey = sx + 16 - 14 * q, sy - 14 - 36 * q
        tx, ty = ex - 24 * q + 14 * (1 - q), ey - 22 + 6 * (1 - q)
    elif act == 'strike':
        ax, ay, ex, ey = sx + 12, sy + 7, sx + 22, sy + 20
        tx, ty = sx + 36, sy + 36
    else:
        q = bob(k, 2) if act == 'move' else 6
        ax, ay, ex, ey = sx + 10, sy + 11, sx + 15, sy + 22 + q
        tx, ty = sx + 25, sy - 17 + q
    vx, vy = tx - ex, ty - ey
    n = max(1, (vx * vx + vy * vy) ** 0.5)
    vx, vy = vx / n, vy / n
    a.limb([(ex - vx * 15, ey - vy * 15, 2.8), (tx, ty, 2.8)], WOOD, z=az)
    px, py = -vy, vx
    hw, hl = 11, 20
    pts = [(tx + px * hl * u + vx * hw * v, ty + py * hl * u + vy * hw * v) for u, v in ((-1, -0.8), (-0.8, -1), (0.8, -1), (1, -0.8), (1, 0.8), (0.8, 1), (-0.8, 1), (-1, 0.8))]
    a.poly(pts, iron if hot else STEEL, z=az + 8, lum=0.62, slope=(-0.008, -0.012), bevel=0.16)
    for u in (-0.72, 0.72):
        q = [(tx + px * hl * (u + e) + vx * hw * v, ty + py * hl * (u + e) + vy * hw * v) for e, v in ((-0.12, -1.06), (0.12, -1.06), (0.12, 1.06), (-0.12, 1.06))]
        a.poly(q, GOLD if not hot else HOT, z=az + 10, lum=0.66 if not hot else 0.9, slope=(-0.01, -0.02), bevel=0.1)
    a.limb([(sx, sy, 10), (ax, ay, 9.4), (ex, ey, 7.6)], SKIN, z=az + 4 if act == 'wind' else 40, gloss=0.1, bias=0.02)
    a.ball(sx + 1, sy - 3, 10.5, 9, iron, z=46, gloss=0.4, bias=dim)     # shoulder plate, under the beard
    a.ball(ex, ey, 8.6, 7.6, HIDE, z=az + 14, bias=0.06)


def lonong(a, act, k):
    lo(a, act, k, hot=True)


def nhenchua(a, act, k, hang=False):
    """The Lady of the threads: a porcelain mask, pins in her hair, eight legs under a silk collar."""
    g = 134
    y = -abs(bob(k, 2.4, 2)) if act == 'move' else (7 * k if act == 'wind' else -7 if act == 'strike' else 9)
    if hang:
        y = 3 * bob(k, 1)
    cx, cy = 74, 90 + y
    # legs: long, jointed, banded
    for z, dx, b in ((-22, 5, -0.2), (12, 0, 0.0)):
        for i in range(4):
            q = i - 1.5
            s = bob(k + i * 0.25 + (0.5 if z < 0 else 0), 8) if act == 'move' else (q * 4 if act == 'strike' else 0)
            if hang:   # pulled in, holding the thread above her
                knee = (cx + q * 26 + dx, cy - 26 - abs(q) * 5)
                foot = (cx + q * 7 + dx, cy - 66 + abs(q) * 9 + i * 2)
            else:
                far = abs(q) > 1
                knee = (cx + q * (35 if far else 44) + dx * 1.4 + s * 0.4, cy - (31 if far else 42) - (12 * k if act == 'wind' and i > 1 else 0) - (4 if z < 0 else 0))
                foot = (cx + q * (47 if far else 66) + dx + s + (8 if act == 'strike' and i > 1 else 0), g - 2 - (5 if z < 0 else 0) - (20 * k if act == 'wind' and i == 3 else 0))
            a.limb([(cx + q * 8 + dx, cy + 2, 4.4), (*knee, 3.6)], SPID, z=z, bias=b)
            mid = ((knee[0] + foot[0]) / 2 + q * 4, (knee[1] + foot[1]) / 2 - 3)
            a.limb([(*knee, 3.8), (*mid, 2.8), (*foot, 1.1)], SPID, z=z + 1, bias=b + 0.03)
            a.ball(*knee, 4.4, 4.2, GOLD, z=z + 3, bias=b - 0.02, gloss=0.3)
            a.limb([(mid[0] - 2.4, mid[1], 1.4), (mid[0] + 2.4, mid[1], 1.4)], WINE, z=z + 8, bias=b + 0.1)
    # the great abdomen: wine red, a gold flower on it
    if hang:
        bx, by, rx, ry = cx - 4, cy + 20, 27, 26
    else:
        bx, by, rx, ry = cx - 27, cy - 15, 31, 25
    a.ball(bx, by, rx, ry, WINE, z=4, depth=22, rot=0 if hang else -14, gloss=0.34)
    for i in range(7):
        q = i / 7 * 2 * pi + 0.3
        a.ball(bx - 2 + cos(q) * rx * 0.42, by - 2 + sin(q) * ry * 0.4, 5.4, 4.4, GOLD, z=27, depth=1, rot=math.degrees(q), bias=0.02, gloss=0.2)
    a.ball(bx - 2, by - 2, 5.4, 4.8, RED, z=32, depth=2, gloss=0.4)
    for i in range(9):
        q = i / 9 * 2 * pi
        a.dot(bx - 2 + cos(q) * rx * 0.72, by - 2 + sin(q) * ry * 0.7, GOLD.c[3], 2, 2)
    # chest, collar of silk
    a.ball(cx + 8, cy + 1, 17, 14, SPID, z=24, gloss=0.2)
    hx, hy = cx + 23, cy - 10 + (3 if act == 'stun' else 0)
    n = 9
    pts = []
    for i in range(n * 2 + 1):
        q = pi * (0.02 + i / (n * 2) * 0.98)
        r = 19 if i % 2 == 0 else 14
        pts.append((hx - 6 + cos(q) * r, hy + 7 + sin(q) * r * 0.72))
    a.poly(pts, SILK, z=42, lum=0.82, slope=(-0.008, -0.02))
    for i in range(1, n):
        q = pi * (0.02 + i / n * 0.98)
        for j in range(5, 14, 2):
            a.dot(hx - 6 + cos(q) * j, hy + 7 + sin(q) * j * 0.72, SILK.c[2])
    # hair, buns, pins
    a.ball(hx - 3, hy - 5, 17, 16, HAIR, z=40, gloss=0.3)
    a.ball(hx - 12, hy - 20, 9, 8, HAIR, z=38, gloss=0.4)
    a.ball(hx + 4, hy - 23, 9.6, 8.4, HAIR, z=39, gloss=0.4)
    for x0, y0, x1, y1 in ((-24, -26, -3, -17), (-9, -36, 8, -19), (17, -34, 1, -20)):
        a.limb([(hx + x0, hy + y0, 1.5), (hx + x1, hy + y1, 1.3)], GOLD, z=56, bias=0.06)
        a.ball(hx + x0, hy + y0, 3.4, 3.4, RED if x0 != -9 else JADE, z=60, gloss=0.6)
    a.limb([(hx + 17, hy - 32, 0.9), (hx + 19 + bob(k, 1.4), hy - 23, 0.9)], GOLD, z=58)
    a.ball(hx + 19 + bob(k, 1.4), hy - 21, 2, 2.4, RED, z=60)
    # the mask
    a.ball(hx + 4, hy + 1, 13.5, 14, PORC, z=50, depth=8, gloss=0.2, bias=0.2)
    a.poly([(hx - 10, hy - 6), (hx - 4, hy - 14), (hx + 4, hy - 10), (hx + 12, hy - 14), (hx + 18, hy - 5), (hx + 14, hy - 16), (hx + 4, hy - 20), (hx - 8, hy - 15)], HAIR, z=64, lum=0.4, slope=(-0.01, -0.02))
    if act == 'stun':
        for i in (0, 10):
            a.rows(hx + i - 2, hy - 2, ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], {'#': '#7a1f33'})
        a.dot(hx + 5, hy + 8, DARK, 4, 3)
        for i in range(7):
            a.dot(hx - 3 + i * 0.8, hy - 9 + i * 1.7, PORC.c[0], 1, 2)
        stars(a, hx, hy - 38)
    else:
        for i in (0, 10):
            for j in range(6):
                a.dot(hx + i - 2 + j, hy - 1 - (j * 0.35 if i else 2 - j * 0.35), '#7a1f33', 1, 4)
            a.dot(hx + i, hy, '#ff4a4a', 2, 2)
        for x, yy in ((1, -7), (7, -9), (13, -6)):
            a.dot(hx + x, hy + yy, '#d8344a', 2, 2)
            a.dot(hx + x, hy + yy, '#ff9a90')
        a.dot(hx - 3, hy + 5, '#f0a0a0', 3, 1)
        a.dot(hx + 12, hy + 5, '#f0a0a0', 3, 1)
        if act == 'strike' or hang:
            a.dot(hx + 3, hy + 7, '#7a1f33', 8, 6)
            a.dot(hx + 4, hy + 7, '#ffffff', 1, 4)
            a.dot(hx + 9, hy + 7, '#ffffff', 1, 4)
        else:
            a.dot(hx + 4, hy + 8, '#b82a44', 6, 2)
            a.dot(hx + 6, hy + 7, '#b82a44', 2, 1)
    if hang:
        a.limb([(cx + 2, cy - 58, 1.8), (cx + 1, -10, 1.8)], SILK, z=70)


def nhentreo(a, act, k):
    nhenchua(a, act, k, hang=True)


def nghe(a, act, k, stone=False):
    """A stone guardian from a temple gate, awake: jade body, a mane of gold curls."""
    g = 134
    body, mane, lip = (STONE, STONE, STONE) if stone else (JADE, GOLD, RED)
    low = 0
    if act == 'move':
        y = -abs(bob(k, 5))
    elif act == 'wind':
        y, low = 13 * k, k
    elif act == 'strike':
        y = -12
    else:
        y = 10
    if stone:
        y = 0
    s = bob(k, 13) if act == 'move' and not stone else 0
    if act == 'strike' and not stone:
        s = 20
    cx, cy = 70, 92 + y
    tilt = {'wind': 5 * low, 'strike': -7}.get(act, bob(k, 2) if act == 'move' else 0) * (not stone)
    # tail: a flame of curls
    w = bob(k, 3) * (not stone)
    tx, ty = cx - 37, cy - 12
    a.limb([(tx + 4, ty + 8, 6), (tx - 8, ty - 6, 7), (tx - 7 + w, ty - 24, 8), (tx + 3 + w, ty - 40, 2)], mane, z=-6, gloss=0.2, bias=-0.04)
    a.limb([(tx - 8, ty - 2, 5), (tx - 20 + w, ty - 14, 5), (tx - 19 + w, ty - 28, 1.6)], mane, z=-8, bias=-0.1)
    a.limb([(tx, ty - 10, 4.6), (tx + 9 + w, ty - 20, 4.6), (tx + 13 + w, ty - 32, 1.5)], mane, z=-4)
    # legs: thick, with a curl at the elbow and gold claws
    def leg(x, z, q, b, front):
        fx = cx + x + q
        top = cy + (4 if front else 6)
        a.limb([(cx + x, top, 12), (cx + x + (4 if front else -5) + q * 0.4, (top + g) / 2 - 2, 9), (fx, g - 9, 8)], body, z=z, bias=b)
        a.ball(fx + 4, g - 6, 12, 7, body, z=z + 6, bias=b + 0.04, gloss=0.1)
        for i in range(3):
            a.ball(fx + 5 + i * 5, g - 3, 2.6, 3, mane if not stone else STONE, z=z + 16, bias=b + 0.12)
        for r, zz in ((6, 10), (3.4, 14)):
            a.ball(cx + x + (-7 if front else 2) + q * 0.3, (top + g) / 2 - 6, r, r, mane, z=z + zz, bias=b + (0.1 if r < 5 else -0.06))
    leg(-20, -14, s * 0.8, -0.18, False)
    leg(27, -12, -s * 0.8 + (12 if act == 'strike' and not stone else 0), -0.18, True)
    # trunk
    a.limb([(cx - 24, cy + 2 + tilt, 21), (cx, cy + 1, 20), (cx + 20, cy - 4 - tilt, 23)], body, z=0, gloss=0.22)
    for i, x in enumerate((-32, -20, -8)):      # rolling clouds along the back
        yy = cy - 17 + tilt * (0.8 - i * 0.3)
        a.ball(cx + x, yy, 7.6, 6.4, mane, z=20, bias=-0.02, gloss=0.2)
        a.ball(cx + x + 1, yy + 1, 3.6, 3.2, mane, z=27, bias=-0.16)
        a.dot(cx + x, yy, mane.c[4], 2, 2)
    for x, yy in ((-25, 6), (-14, 10), (-3, 6), (-20, 15), (-8, 17)):   # scales
        for i in range(5):
            a.dot(cx + x + i, cy + yy + (1 if i in (0, 4) else 2), body.c[2])
    leg(-28, 16, -s, 0.02, False)
    leg(18, 18, s, 0.02, True)
    # head: broad, a curl for every thought it had in a thousand years
    hx, hy = cx + 43 + (5 if act == 'strike' and not stone else 0), cy - 27 - tilt * 1.3 + (8 * low)
    if act == 'stun':
        hy += 5
    for i, (x, yy, r) in enumerate(((-27, 14, 9), (-29, 1, 9.6), (-25, -13, 9.6), (-14, -23, 9), (-1, -26, 8), (-18, 25, 8.4), (-6, 31, 7.4))):
        a.ball(hx + x, hy + yy, r, r, mane, z=30 + i, gloss=0.25)
        a.ball(hx + x + 1.4, hy + yy + 1.4, r * 0.52, r * 0.52, mane, z=42 + i, bias=-0.18)
        a.dot(hx + x + 1, hy + yy + 1, mane.c[4], 2, 2)
    a.ball(hx - 14, hy - 2, 5, 9, body, z=52, rot=-24, bias=-0.04)      # ear
    a.ball(hx, hy, 23, 20, body, z=36, gloss=0.24)
    jaw = 0
    if act == 'strike' or act == 'wind':
        jaw = 11 if act == 'strike' else 5 * k
    if stone:
        jaw = 2
    # lower jaw, tongue, teeth
    a.ball(hx + 10, hy + 13 + jaw, 15, 8, body, z=44, bias=-0.06)
    a.poly([(hx - 2, hy + 6), (hx + 26, hy + 5), (hx + 24, hy + 12 + jaw), (hx, hy + 12 + jaw)], WINE if not stone else STONE, z=56, lum=0.1)
    if jaw > 4:
        a.ball(hx + 12, hy + 10 + jaw, 9, 4, lip, z=60, bias=0.12)
    for i in range(4):
        x = hx + 3 + i * 6.4
        a.poly([(x - 2.4, hy + 12 + jaw), (x + 2.4, hy + 12 + jaw), (x, hy + 7 + jaw)], BONE if not stone else STONE, z=66, lum=0.84)
    # muzzle, nose, moustache curls
    a.ball(hx + 14, hy + 3, 15, 8.6, body, z=58, bias=0.08, gloss=0.2)
    a.ball(hx + 24, hy - 3, 6, 4.6, lip if not stone else STONE, z=76, gloss=0.4)
    a.dot(hx + 23, hy - 1, DARK, 2, 2)
    a.dot(hx + 27, hy - 1, DARK, 1, 2)
    for i in range(3):
        x = hx + 4 + i * 9
        a.poly([(x - 3, hy + 8), (x + 3, hy + 8), (x + (1 if i < 2 else 0), hy + (17 if i != 1 else 13))], BONE if not stone else STONE, z=80, lum=0.92)
    a.ball(hx + 3, hy + 7, 4.6, 4, mane, z=82, gloss=0.3)
    a.ball(hx + 4, hy + 8, 2, 2, mane, z=88, bias=-0.2)
    # brow like a flame, eyes
    a.limb([(hx - 6, hy - 7, 3), (hx + 4, hy - 13, 5), (hx + 15, hy - 11, 4.6), (hx + 22, hy - 17, 1.4)], mane, z=66, gloss=0.3)
    if stone:
        for i in (0, 12):
            a.dot(hx + i, hy - 5, STONE.c[1], 8, 2)
        for pts in (((-30, -10), (-24, -2), (-27, 6), (-18, 12)), ((-4, -20), (2, -8), (-3, 2), (5, 12)), ((40, -38), (45, -30), (41, -24)), ((20, 2), (26, 10), (22, 18))):
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                for i in range(10):
                    q = i / 9
                    a.dot(cx + x0 + (x1 - x0) * q, cy + y0 + (y1 - y0) * q, STONE.c[1], 2, 1)
        for x, yy, n in ((-34, -20, 5), (-10, -21, 7), (24, -52, 6), (44, -47, 5)):
            a.dot(cx + x, cy + yy, LEAF.c[3], n, 2)
            a.dot(cx + x + 1, cy + yy + 2, LEAF.c[2], n - 3, 1)
    elif act == 'stun':
        for i in (0, 12):
            a.rows(hx + i, hy - 7, ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], {'#': DARK})
        stars(a, hx, hy - 38)
    else:
        for i in (0, 13):
            a.dot(hx + i - 1, hy - 6, DARK, 7, 6)
            a.dot(hx + i, hy - 5, '#ffe27a', 5, 4)
            a.dot(hx + i + 2, hy - 5, '#c22a1a', 2, 4)
    # a bell on a red cord
    if not stone:
        a.limb([(hx - 14, hy + 24, 2.6), (hx - 2, hy + 31, 2.6), (hx + 10, hy + 27, 2.4)], RED, z=74)
        a.ball(hx - 1, hy + 36, 5.4, 5.6, GOLD, z=80, gloss=0.6)
        a.dot(hx - 3, hy + 37, DARK, 5, 1)


def ngheda(a, act, k):
    nghe(a, act, k, stone=True)


# name, cell, where the feet stand in the figure's own numbers, air on the left and above, who
SHEETS = [
    ('nho', 72, 64, (28, 50), (8, 8), [nhot, nhotcon, cung, huc, doi, nam, nhen, giap, no, uop, giao, hung, tuong, o, moc, ruong]),
    ('lon', 120, 108, (46, 90), (10, 10), [cai, me, truong, rua]),
    ('trum', 194, 156, (78, 134), (10, 12), [vua, cua, tuongquan, vuaha, cuatran, tuongthu]),
    ('trumhai', 194, 156, (78, 134), (10, 12), [lo, nhenchua, nghe, lonong, nhentreo, ngheda]),
]
COLUMNS = [('move', i / 6) for i in range(6)] + [('wind', 0.25), ('wind', 0.65), ('wind', 1.0), ('strike', 0.0), ('strike', 1.0), ('stun', 0.0)]


def draw(fn, w, h, pad, act, k):
    a = Art(w, h, *pad)
    fn(a, act, k)
    return a.image()


def main():
    look = '--look' in sys.argv
    args = sys.argv[1:]
    only = []
    if look:
        i = args.index('--look')
        folder, only = args[i + 1], args[i + 2:]
    entry = {'id': 'mob', 'name': 'Quái Hầm Ngục'}
    for name, w, h, anchor, pad, kinds in SHEETS:
        if look:
            for fn in kinds:
                if only and fn.__name__ not in only:
                    continue
                z = 5 if w < 90 else 3
                pick = [0, 2, 4, 7, 8, 9, 10, 11] if w < 150 else [0, 2, 8, 9, 11]
                strip = Image.new('RGBA', (w * z * len(pick), h * z), (62, 66, 88, 255))
                for c, col in enumerate(pick):
                    im = draw(fn, w, h, pad, *COLUMNS[col])
                    strip.alpha_composite(im.resize((w * z, h * z), Image.NEAREST), (c * w * z, 0))
                strip.convert('RGB').save(os.path.join(folder, 'quai_' + fn.__name__ + '.png'))
            continue
        sheet = Image.new('RGBA', (w * len(COLUMNS), h * len(kinds)))
        for r, fn in enumerate(kinds):
            for c, (act, k) in enumerate(COLUMNS):
                sheet.paste(draw(fn, w, h, pad, act, k), (c * w, r * h))
        file = 'quai-' + name + '.png'
        sheet.save(os.path.join(OUT, file), optimize=True)
        entry[name] = {'file': file, 'w': sheet.width, 'h': sheet.height, 'cols': len(COLUMNS), 'rows': len(kinds), 'cellW': w, 'cellH': h,
                       'anchor': [anchor[0] + pad[0], anchor[1] + pad[1]], 'rowOrder': [fn.__name__ for fn in kinds],
                       'colOrder': ['move0', 'move1', 'move2', 'move3', 'move4', 'move5', 'wind0', 'wind1', 'wind2', 'strike0', 'strike1', 'stun']}
        print(file, sheet.size, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB')
    if not look:
        path = os.path.join(OUT, 'manifest.json')
        with open(path, encoding='utf8') as f:
            text = f.read()
        data = json.loads(text)
        data['characters']['quai'] = entry
        with open(path, 'w', encoding='utf8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            if text.endswith('\n'):
                f.write('\n')


if __name__ == '__main__':
    main()
