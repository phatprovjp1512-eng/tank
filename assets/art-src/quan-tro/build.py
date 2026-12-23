"""The inn at the mouth of the dungeon (Quán Trọ Miệng Hầm): its people, pets, furniture and the
little statues of the bosses. Writes assets/sprites/quan-tro-*.png and their manifest entry.

    python3 -B assets/art-src/quan-tro/build.py             write the sheets and the manifest
    python3 -B assets/art-src/quan-tro/build.py --look DIR  only big pictures to look at

People: 0-5 at work, 6-7 glad, 8 scared, seen from the front. Pets: 0-1 standing, 2-5 running,
6 sitting, 7 glad, seen from the side and looking right. Furniture: one picture each, packed into
one sheet; `rects` in the manifest says where: x, y, w, h and the point that stands on the ground.
All drawn from scratch for this game, with the painter of the monsters (../quai/art.py).
"""
import json
import os
import random
import sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'quai'))
import importlib.util  # noqa: E402
from PIL import Image  # noqa: E402
from art import Art, Ramp, arc  # noqa: E402

spec = importlib.util.spec_from_file_location('quai_build', os.path.join(HERE, '..', 'quai', 'build.py'))
Q = importlib.util.module_from_spec(spec)
spec.loader.exec_module(Q)
from math import cos, pi, sin  # noqa: E402

OUT = Q.OUT
WOOD, STONE, GOLD, IRON, STEEL, RED, STRAW, SKIN, LEAF, BONE, CLAY, HOT, COAL, JADE, SILK, PORC, HAIR, PURP, HIDE, CRYS, BOMB, SLIME, NAVY, WINE = (
    Q.WOOD, Q.STONE, Q.GOLD, Q.IRON, Q.STEEL, Q.RED, Q.STRAW, Q.SKIN, Q.LEAF, Q.BONE, Q.CLAY, Q.HOT, Q.COAL, Q.JADE, Q.SILK, Q.PORC, Q.HAIR, Q.PURP, Q.HIDE, Q.CRYS, Q.BOMB, Q.SLIME, Q.NAVY, Q.WINE)
DARK = Q.DARK
FACE = Ramp('4a2220 8f4a3c c97f5c e8a878 f8cda0 ffe6c8')
TAN = Ramp('3b1b18 7a3f30 b06b4a d08e62 ecb585 fbd6ac')
CLOTH = Ramp('2a2a3e 555a78 8e95b0 bfc4d4 e6e8ee ffffff')
BLUE = Ramp('101a38 1f3565 33589a 4f85c4 83b6e2 c2e2f6')
TEAL = Ramp('0c2230 174a55 2a7474 45a08d 7fcaa6 c8eec4')
PLUM = Ramp('1c1024 402044 6a3463 96527f c07c9d e6b4c0')
BROWN = Ramp('1a100e 3a241a 5e3c28 86583a ad7c52 d6a878')
GREY = Ramp('26222e 54505e 8a8692 b8b4bc dedade ffffff')
PAPER = Ramp('5a4630 94784e c9ab74 e4cd9a f6e6bf fffbe6')
FISH = Ramp('4a1408 9a3010 e0601c ff9a34 ffc86a fff0c0')
OAK = Ramp('1c110e 3a2318 5a3823 7d5232 a27046 c9955f')
CAT = Ramp('3a2418 744626 b87434 e2a04c f6cb80 fff0cc')


class Small(Art):
    """The same painter on a finer sheet of paper: shapes shrink, pixels do not. People are drawn a
    little larger than a hero, then brought down to a hero's height."""
    K = 0.86

    def __init__(self, w, h, ox=0, oy=0):
        super().__init__(w, h, ox, oy)
        self.X, self.Y = self.X / self.K, self.Y / self.K

    def dot(self, x, y, colour, w=1, h=1, only=None):
        super().dot(x * self.K, y * self.K, colour, w, h, only)

    def rows(self, x, y, rows, key, flip=False):
        x, y = round(x * self.K), round(y * self.K)
        for j, row in enumerate(rows):
            for i, ch in enumerate(row[::-1] if flip else row):
                if ch in key:
                    super().dot(x + i, y + j, key[ch])


# ---- People ----------------------------------------------------------------------------------------
def face(a, x, y, mood, k, brow=None, skin=FACE, wide=5):
    """Two eyes and a mouth for a head whose middle is (x, y)."""
    for s in (-1, 1):
        ex = x + s * wide - 1
        if mood == 'vui':
            a.rows(ex - 1, y, ['.##.', '#..#'], {'#': DARK})
        elif mood == 'so':
            a.dot(ex - 1, y - 2, '#ffffff', 4, 5)
            a.dot(ex, y, DARK, 2, 2)
        elif 0.3 < k < 0.45:
            a.dot(ex - 1, y + 1, DARK, 4, 1)
        else:
            a.dot(ex, y - 2, DARK, 3, 5)
            a.dot(ex, y - 2, '#ffffff', 1, 2)
        if brow:
            a.dot(ex - 1, y - 5 - (1 if mood else 0), brow, 4, 1)
        a.dot(ex - (1 if s < 0 else -1), y + 4, skin.c[2] if skin is TAN else '#f2a184', 3, 1)
    if mood == 'vui':
        a.rows(x - 3, y + 5, ['######', '#rrrr#', '.####.'], {'#': DARK, 'r': '#e0605a'})
    elif mood == 'so':
        a.rows(x - 2, y + 5, ['.##.', '#rr#', '#rr#', '.##.'], {'#': DARK, 'r': '#8a3038'})
    else:
        a.dot(x - 1, y + 6, DARK, 3, 1)


def legs(a, x, g, ramp, shoe, gap=5, w=3.4, y=0):
    for s in (-1, 1):
        a.limb([(x + s * gap, g - 11 + y, w), (x + s * gap, g - 3, w - 0.4)], ramp, z=-4)
        a.ball(x + s * (gap + 0.8), g - 2, 4, 2.6, shoe, z=-3)


def bep(a, mood, k):
    """Bác Bếp Mập: a round cook who stirs even when there is nothing in the pot."""
    x, g, y = 28, 58, 0.8 * sin(k * 2 * pi)
    legs(a, x, g, NAVY, HIDE, gap=6, w=4)
    a.ball(x, 41 + y, 16, 13, BLUE, z=0, depth=8)
    a.ball(x, 43 + y, 13, 12.5, CLOTH, z=3, depth=8, bias=0.04)
    a.limb([(x - 13, 34 + y, 1.3), (x - 6, 33 + y, 1.3), (x + 6, 33 + y, 1.3), (x + 13, 34 + y, 1.3)], CLOTH, z=11)
    for px, py, w, h in ((-7, 45, 3, 2), (3, 48, 4, 2), (6, 41, 2, 2)):
        a.dot(x + px, py + y, '#d99a62', w, h)
    a.dot(x - 6, 50 + y, CLOTH.c[2], 13, 1)
    up = -10 if mood else 0
    a.limb([(x - 14, 36 + y, 4), (x - 18, 43 + y + up, 3.6), (x - 15, 47 + y + up * 1.7, 3.2)], BLUE, z=9)
    a.ball(x - 14, 48 + y + up * 1.8, 3.4, 3.2, FACE, z=14)
    stir = 3 * cos(k * 2 * pi)
    if mood:
        a.limb([(x + 14, 36 + y, 4), (x + 18, 30 + y, 3.6), (x + 17, 23 + y, 3.2)], BLUE, z=9)
        hx, hy = x + 17, 21 + y
    else:
        a.limb([(x + 14, 36 + y, 4), (x + 17, 42 + y, 3.6), (x + 14 + stir, 43 + y, 3.2)], BLUE, z=9)
        hx, hy = x + 14 + stir, 43 + y
    a.limb([(hx + 1, hy + 6, 1.4), (hx + 2, hy - 14, 1.4)], OAK, z=16)
    a.ball(hx + 2, hy - 17, 4.4, 3.6, STEEL, z=17, gloss=0.4)
    a.ball(hx, hy, 3.4, 3.2, FACE, z=19)
    a.ball(x, 21 + y, 13, 12, FACE, z=20, depth=9)
    for s in (-1, 1):
        a.ball(x + s * 12.6, 22 + y, 2.6, 3.4, FACE, z=18)
    # the checked scarf, tied round the head
    a.ball(x, 14.5 + y, 13.6, 7.6, CLOTH, z=30, bottom=17 + y)
    for i in range(-12, 13, 4):
        a.dot(x + i, 12 + y + abs(i) * 0.12, DARK, 2, 2)
        a.dot(x + i + 2, 15 + y, DARK, 2, 1)
    a.dot(x - 13, 16 + y, DARK, 27, 1)
    a.limb([(x + 12, 15 + y, 2.4), (x + 18, 12 + y + 1.5 * sin(k * 2 * pi), 1.6)], CLOTH, z=28)
    face(a, x, 22 + y, mood, k, brow=HAIR.c[1])
    a.ball(x, 25 + y, 2.4, 2, FACE, z=40, bias=0.1)
    for s in (-1, 1):
        a.limb([(x + s * 1, 27.5 + y, 1.7), (x + s * 5, 28 + y, 1.5), (x + s * 8, 26 + y, 0.9)], HAIR, z=42)


def tho(a, mood, k):
    """Cô Thợ Rèn: goggles, a leather apron, a hammer that never rests."""
    x, g = 28, 58
    hit = max(0.0, sin(k * 2 * pi)) if not mood else 0
    y = 1.2 * (1 - hit) if not mood else 0
    legs(a, x, g, BROWN, HIDE, gap=4.6, w=3.4)
    a.poly([(x - 8, 32 + y), (x + 8, 32 + y), (x + 10, 48 + y), (x - 10, 48 + y)], TEAL, z=0, lum=0.55, slope=(-0.02, -0.01))
    a.ball(x, 37 + y, 9, 8, TEAL, z=0, depth=6)
    a.poly([(x - 6, 35 + y), (x + 6, 35 + y), (x + 9, 51 + y), (x - 9, 51 + y)], BROWN, z=9, lum=0.66, slope=(-0.02, -0.012), bevel=0.1)
    a.dot(x - 5, 43 + y, BROWN.c[2], 11, 1)
    a.dot(x + 2, 45 + y, BROWN.c[2], 5, 4)
    for s in (-1, 1):
        a.limb([(x + s * 6, 30 + y, 1.3), (x + s * 5, 36 + y, 1.3)], BROWN, z=12)
    # left hand on the hip, right hand with the hammer
    if mood == 'so':
        a.limb([(x - 9, 34 + y, 3), (x - 13, 30 + y, 2.8), (x - 9, 26 + y, 2.6)], FACE, z=30)
        a.limb([(x + 9, 34 + y, 3), (x + 13, 30 + y, 2.8), (x + 9, 26 + y, 2.6)], FACE, z=30)
    else:
        a.limb([(x - 9, 33 + y, 3.2), (x - 15, 39 + y, 2.9), (x - 9, 43 + y, 2.6)], FACE, z=11)
        ty = 14 if mood else 40 - 22 * hit
        a.limb([(x + 9, 33 + y, 3.3), (x + 16, 34 + y - 4 * hit, 3), (x + 16, ty + 2, 2.8)], FACE, z=13)
        a.limb([(x + 16, ty + 8, 1.5), (x + 16, ty - 8, 1.5)], OAK, z=16)
        a.poly([(x + 9, ty - 13), (x + 23, ty - 13), (x + 23, ty - 5), (x + 9, ty - 5)], STEEL, z=22, lum=0.62, slope=(-0.015, -0.03), bevel=0.16)
        a.ball(x + 16, ty + 2, 3.2, 3, FACE, z=21)
    # hair bun, head, headband, goggles
    a.ball(x + 1, 5 + y, 6, 5, WINE, z=12)
    a.ball(x, 19 + y, 12.4, 12, WINE, z=16, depth=6)
    a.ball(x, 21 + y, 11.2, 10.4, FACE, z=20, depth=8)
    a.ball(x, 13 + y, 12.4, 7, WINE, z=30, bottom=15 + y)
    a.limb([(x - 10, 14 + y, 2.2), (x - 12, 22 + y, 1.8), (x - 10.6, 28 + y, 1.2)], WINE, z=30)
    a.limb([(x + 10, 14 + y, 2.2), (x + 12, 22 + y, 1.8), (x + 10.6, 28 + y, 1.2)], WINE, z=30)
    a.limb([(x - 12, 14.5 + y, 1.8), (x, 13 + y, 1.8), (x + 12, 14.5 + y, 1.8)], RED, z=42)
    for s in (-1, 1):
        a.ball(x + s * 4.8, 9.5 + y, 4.4, 3.8, IRON, z=44, bias=-0.1)
        a.ball(x + s * 4.8, 9.5 + y, 2.8, 2.2, CRYS, z=50, gloss=0.5)
    face(a, x, 22 + y, mood, k)
    a.dot(x + 5, 25 + y, '#8d6a62', 4, 1)
    a.dot(x + 6, 26 + y, '#8d6a62', 2, 1)


def thu(a, mood, k):
    """Thằng Bé Chăn Thú: a hat on his back and a chick on his head."""
    x, g, y = 28, 58, 0.7 * sin(k * 2 * pi)
    a.ball(x, 37 + y, 15, 13, STRAW, z=-20, depth=4)
    for r in (5, 9, 12):
        for q in range(0, 360, 24):
            a.dot(x + r * 1.1 * cos(q * pi / 180), 37 + y + r * sin(q * pi / 180), STRAW.c[2])
    legs(a, x, g, TAN, TAN, gap=4, w=2.6)
    a.poly([(x - 7, 46 + y), (x + 7, 46 + y), (x + 8, 53), (x + 1, 53), (x, 50), (x - 1, 53), (x - 8, 53)], NAVY, z=0, lum=0.6, slope=(-0.02, -0.02))
    a.ball(x, 42 + y, 8, 7.4, LEAF, z=2, depth=6)
    a.dot(x - 1, 37 + y, LEAF.c[1], 1, 11)
    a.dot(x + 1, 40 + y, GOLD.c[4])
    a.dot(x + 1, 44 + y, GOLD.c[4])
    up = -13 if mood else 0
    a.limb([(x - 7, 38 + y, 2.6), (x - 12, 42 + y + up * 0.6, 2.4), (x - 12, 45 + y + up, 2.2)], TAN, z=8)
    a.limb([(x + 7, 38 + y, 2.6), (x + 13, 41 + y, 2.4), (x + 15, 38 + y, 2.2)], TAN, z=8)
    a.limb([(x + 15, 20 + y, 1.3), (x + 15, g - 1, 1.3)], WOOD, z=6)
    a.ball(x + 15, 21 + y, 3, 3.2, GOLD, z=12, gloss=0.5)
    a.dot(x + 14, 23 + y, DARK, 3, 1)
    a.ball(x, 25 + y, 11.6, 10.8, TAN, z=14, depth=8)
    for s in (-1, 1):
        a.ball(x + s * 11.4, 26 + y, 2.4, 3, TAN, z=12)
    a.ball(x, 18.5 + y, 11.8, 7, HAIR, z=26, bottom=20 + y)
    for px, h in ((-8, 4), (-3, 5), (3, 4), (8, 5)):
        a.poly([(x + px - 3, 19 + y), (x + px + 3, 19 + y), (x + px, 19 + h + y)], HAIR, z=30, lum=0.45)
    face(a, x, 27 + y, mood, k, skin=TAN, wide=5)
    # the chick
    j = abs(sin(k * 2 * pi)) * (3 if mood else 1.2)
    a.ball(x + 1, 9 + y - j, 5.6, 4.8, GOLD, z=40, bias=0.16)
    a.ball(x + 4.5, 5 + y - j, 3.6, 3.4, GOLD, z=44, bias=0.18)
    a.dot(x + 5, 4 + y - j, DARK, 1, 2)
    a.dot(x + 8, 5 + y - j, '#f08a2a', 2, 1)
    a.ball(x - 2, 9 + y - j, 2.6, 2, GOLD, z=48)


def khach(a, mood, k):
    """Người Lạc Đường: a traveller with too much luggage and the wrong map."""
    x, g, y = 28, 58, 0.8 * sin(k * 2 * pi)
    a.ball(x - 1, 33 + y, 15, 15, HIDE, z=-20, depth=6)
    a.limb([(x - 13, 20 + y, 4.2), (x + 12, 20 + y, 4.2)], RED, z=-10)
    a.ball(x + 13, 20 + y, 2.4, 4.2, RED, z=-4, bias=0.12)
    a.ball(x - 15, 36 + y, 4, 5, STEEL, z=-6, gloss=0.4)
    legs(a, x, g, BROWN, HIDE, gap=4.4, w=3.2)
    a.poly([(x - 9, 34 + y), (x + 9, 34 + y), (x + 11, 51 + y), (x - 11, 51 + y)], PLUM, z=0, lum=0.55, slope=(-0.022, -0.008))
    a.ball(x, 38 + y, 9.6, 7, PLUM, z=1, depth=6)
    for s in (-1, 1):
        a.limb([(x + s * 6, 32 + y, 1.6), (x + s * 7, 44 + y, 1.6)], HIDE, z=10)
    if mood == 'vui':
        for s in (-1, 1):
            a.limb([(x + s * 9, 36 + y, 3), (x + s * 15, 31 + y, 2.8), (x + s * 16, 24 + y, 2.6)], PLUM, z=9)
            a.ball(x + s * 16, 22 + y, 2.8, 2.8, FACE, z=12)
    else:
        a.poly([(x - 10, 39 + y), (x - 1, 41 + y), (x + 9, 38 + y), (x + 9, 50 + y), (x - 1, 53 + y), (x - 10, 50 + y)], PAPER, z=18, lum=0.78, slope=(-0.012, -0.012), bevel=0.08)
        for q in ((-7, 43, 4), (-3, 46, 3), (2, 44, 4), (4, 47, 2)):
            a.dot(x + q[0], q[1] + y, RED.c[3], q[2], 1)
        a.rows(x + 3, 46 + y, ['#.#', '.#.', '#.#'], {'#': RED.c[2]})
        for s in (-1, 1):
            a.limb([(x + s * 9, 36 + y, 3), (x + s * 14, 41 + y, 2.8), (x + s * 10, 45 + y, 2.6)], PLUM, z=14)
            a.ball(x + s * 9.6, 46 + y, 2.8, 2.6, FACE, z=22)
    a.ball(x, 32 + y, 9, 3.6, GOLD, z=18, bias=-0.05)
    a.ball(x, 21 + y, 11, 10.4, FACE, z=20, depth=8)
    a.ball(x, 16 + y, 11.4, 7, BROWN, z=26, bottom=18 + y)
    face(a, x, 22 + y, mood, k, brow=BROWN.c[1])
    a.poly([(x - 18, 15 + y), (x, 0 + y), (x + 18, 15 + y), (x + 9, 17.4 + y), (x, 18 + y), (x - 9, 17.4 + y)], STRAW, z=40, lum=0.7, slope=(-0.018, 0.01))
    for i, w in enumerate((13, 9, 5)):
        for px in range(-w, w + 1):
            if px % 3:
                a.dot(x + px, 13 + y - i * 4, STRAW.c[2] if px > 0 else STRAW.c[3])


def chu(a, mood, k):
    """Bà Hai, who owns the inn: a turban, a fan, and an eye on everybody."""
    x, g, y = 28, 58, 0.6 * sin(k * 2 * pi)
    legs(a, x, g, HAIR, HIDE, gap=4, w=3.4)
    a.poly([(x - 9, 34 + y), (x + 9, 34 + y), (x + 11, 53), (x - 11, 53)], PLUM, z=0, lum=0.56, slope=(-0.022, -0.008))
    a.ball(x, 39 + y, 10, 8, PLUM, z=1, depth=6)
    a.dot(x, 35 + y, PLUM.c[1], 1, 17)
    for i in (38, 43, 48):
        a.dot(x + 2, i + y, GOLD.c[4], 1, 1)
    # a string of jade
    for q in range(20, 161, 20):
        a.dot(x + 7 * cos(q * pi / 180), 33 + y + 4.4 * sin(q * pi / 180), JADE.c[4], 2, 2)
    a.limb([(x - 9, 36 + y, 3), (x - 14, 41 + y, 2.8), (x - 8, 45 + y, 2.6)], PLUM, z=12)
    a.ball(x - 7, 45.5 + y, 2.8, 2.6, FACE, z=16)
    wave = 4 * sin(k * 2 * pi) if mood != 'so' else 0
    a.limb([(x + 9, 36 + y, 3), (x + 15, 40 + y, 2.8), (x + 14, 34 + y, 2.6)], PLUM, z=12)
    a.poly([(x + 14, 34 + y)] + [(x + 14 + 13 * cos(t * pi / 180), 33 + y + 13 * sin(t * pi / 180)) for t in range(int(-150 + wave * 3), int(-20 + wave * 3), 13)], PAPER, z=20, lum=0.76, slope=(-0.012, -0.012), bevel=0.06)
    for t in range(-140, -30, 22):
        for r in range(4, 12, 2):
            a.dot(x + 14 + r * cos((t + wave * 3) * pi / 180), 33 + y + r * sin((t + wave * 3) * pi / 180), PAPER.c[2])
    a.ball(x + 14, 34 + y, 2.8, 2.8, FACE, z=24)
    a.ball(x, 21 + y, 11.6, 10.8, FACE, z=20, depth=8)
    a.ball(x, 15.4 + y, 11.8, 6, GREY, z=26, bottom=17 + y)
    for q, z in ((14, 34), (10, 36)):
        a.limb([(x - 12 + (14 - q), q + y, 2.7), (x, q - 2.4 + y, 2.9), (x + 12 - (14 - q), q + y, 2.7)], WINE, z=z)
    face(a, x, 22 + y, mood, k, brow=GREY.c[2])
    a.dot(x - 8, 26 + y, '#dd9a80', 2, 1)
    a.dot(x + 7, 26 + y, '#dd9a80', 2, 1)
    for s in (-1, 1):
        a.dot(x + s * 11, 27 + y, JADE.c[4], 2, 3)


PEOPLE = [bep, tho, thu, khach, chu]
MOODS = [('', i / 6) for i in range(6)] + [('vui', 0.1), ('vui', 0.6), ('so', 0.0)]


# ---- Pets --------------------------------------------------------------------------------------------
def four(a, pose, k, ramp, x, g, back=9, front=9, r=2.1, z=0, paw=None):
    """Four short legs: running pairs, or standing."""
    s = 4 * sin(k * 2 * pi) if pose == 'run' else 0
    for dx, sway, zz in ((-back + 1.5, -s, -8), (front - 1.5, s, -8), (-back, s, 6), (front, -s, 6)):
        up = max(0, -sway) * 0.35 if pose == 'run' else 0
        a.limb([(x + dx, g - 7, r + 0.4), (x + dx + sway, g - 1.6 - up, r)], paw or ramp, z=z + zz, bias=-0.12 if zz < 0 else 0)


def meo(a, pose, k):
    x, g, y = 19, 31, (-abs(1.4 * sin(k * 2 * pi)) if pose == 'run' else 0)
    if pose == 'sit':
        a.limb([(x - 8, g - 3, 1.7), (x - 13, g - 3, 1.6), (x - 14, g - 7, 1.4)], CAT, z=-4)
        a.ball(x - 2, g - 6, 7.6, 6.4, CAT, z=0)
        a.limb([(x + 3, g - 8, 2.4), (x + 4, g - 2, 2)], CAT, z=6)
        hx, hy = x + 4, g - 15
    else:
        t = 2 * cos(k * 2 * pi)
        a.limb([(x - 9, g - 10 + y, 1.8), (x - 14, g - 14 + y + t, 1.6), (x - 13, g - 20 + y + t, 1.3)], CAT, z=-4)
        four(a, pose, k, CAT, x, g, back=7, front=6, r=1.8)
        a.ball(x - 1, g - 9 + y, 9.4, 5.2, CAT, z=0)
        a.ball(x - 2, g - 6 + y, 6, 2.4, CLOTH, z=5, line=False)
        hx, hy = x + 8, g - 15 + y
    for px, py, w in ((-7, -13, 3), (-3, -14, 3), (1, -13, 3)):
        a.dot(x + px, g + py + y + (3 if pose == 'sit' else 0), CAT.c[1], w - 1, 3)
    a.poly([(hx - 7, hy - 3), (hx - 6, hy - 10), (hx - 1, hy - 5)], CAT, z=8, lum=0.6)
    a.poly([(hx + 1, hy - 5), (hx + 6, hy - 10), (hx + 7, hy - 3)], CAT, z=8, lum=0.7)
    a.ball(hx, hy, 7.4, 6, CAT, z=10)
    a.ball(hx + 1.5, hy + 2.4, 4, 2.6, CLOTH, z=17, line=False)
    for i in (-2, 0, 2):
        a.dot(hx + i, hy - 5, CAT.c[1], 1, 2)
    if pose == 'vui':
        for i in (-3, 3):
            a.rows(hx + i - 1, hy - 1, ['.#.', '#.#'], {'#': DARK})
    else:
        a.dot(hx - 3, hy - 1, DARK, 2, 3)
        a.dot(hx + 3, hy - 1, DARK, 2, 3)
        a.dot(hx - 3, hy - 1, '#ffffff')
        a.dot(hx + 3, hy - 1, '#ffffff')
    a.dot(hx + 1, hy + 1, '#e0787a', 1, 1)


def vit(a, pose, k):
    x, g, y = 18, 31, (-abs(2 * sin(k * 2 * pi)) if pose == 'run' else 0)
    tilt = 2 * sin(k * 2 * pi) if pose == 'run' else 0
    for s, dx in ((-1, -2), (1, 3)):
        off = s * 3 * sin(k * 2 * pi) if pose == 'run' else 0
        a.limb([(x + dx, g - 5, 1.2), (x + dx + off, g - 1.4, 1.2)], FISH, z=-3)
        a.ball(x + dx + off + 1, g - 1, 2.8, 1.2, FISH, z=-2)
    if pose == 'sit':
        y = 3
    a.poly([(x - 14, g - 15 + y), (x - 6, g - 11 + y), (x - 8, g - 6 + y)], CLOTH, z=-2, lum=0.66)
    a.ball(x - 1, g - 9 + y, 9, 6.4, CLOTH, z=0, bias=0.02)
    lift = -5 if pose == 'vui' else 0
    a.ball(x - 3, g - 10 + y + lift, 5.4, 3.4, CLOTH, z=9, rot=-14 + lift * 4, bias=-0.08)
    a.limb([(x + 5, g - 12 + y, 3), (x + 7 + tilt * 0.4, g - 19 + y, 2.7)], CLOTH, z=2)
    a.ball(x + 8 + tilt * 0.4, g - 21 + y, 4.8, 4.4, CLOTH, z=6)
    a.ball(x + 14 + tilt * 0.4, g - 20 + y, 3.6, 1.5, FISH, z=9)
    a.dot(x + 9 + tilt * 0.4, g - 21 + y, DARK, 2, 2)
    # nón lá
    hx, hy = x + 7 + tilt * 0.4, g - 24 + y
    a.poly([(hx - 9, hy + 1), (hx, hy - 7), (hx + 9, hy + 1), (hx, hy + 2.4)], STRAW, z=20, lum=0.72, slope=(-0.03, 0.01))
    a.dot(hx - 5, hy - 1, STRAW.c[2], 10, 1)


def coc(a, pose, k):
    x, g = 20, 31
    hop = 7 * sin(k * pi) if pose == 'run' else 0
    y = -hop
    long = 1 + 0.12 * (hop / 7)
    skin = CLAY
    a.ball(x - 7, g - 5 + y, 5.4, 4.6, skin, z=6)
    a.limb([(x - 8, g - 3 + y, 2), (x - 4 - hop * 0.8, g - 1.5 + y * 0.5, 1.9)], skin, z=10)
    a.limb([(x + 6, g - 6 + y, 2), (x + 8, g - 1.4 + y * 0.5, 1.7)], skin, z=8)
    a.ball(x, g - 8 + y, 11 * long, 7.6 / long, skin, z=0)
    a.ball(x + 4, g - 4.6 + y, 7, 3.6, PAPER, z=5, line=False)
    a.ball(x + 7, g - 14 + y, 3.4, 3.4, skin, z=9)
    a.ball(x + 1, g - 14 + y, 3.2, 3.2, skin, z=5)
    if pose == 'sit' or pose == 'vui':
        a.dot(x + 6, g - 14 + y, DARK, 4, 1)
    else:
        a.dot(x + 6, g - 15 + y, GOLD.c[4], 4, 3)
        a.dot(x + 7, g - 14 + y, DARK, 2, 1)
    a.dot(x + 2, g - 9 + y, skin.c[1], 10, 1)
    if pose == 'vui':
        a.ball(x + 10, g - 7 + y, 4.4, 4, PAPER, z=20)
    for px, py in ((-6, -11), (-2, -13), (-9, -7), (-3, -9), (1, -10)):
        a.dot(x + px, g + py + y, skin.c[5], 2, 1)
        a.dot(x + px, g + py + 1 + y, skin.c[2], 2, 1)


def nhotcon(a, pose, k):
    act = {'run': 'move', 'sit': 'stun', 'vui': 'strike'}.get(pose, 'move')
    hop = abs(4 * sin(k * pi)) if pose in ('run', 'vui') else 0
    cx, cy, rx, ry = Q.blob(a, 'move' if pose != 'sit' else 'wind', k if pose != 'sit' else 0.8, 20, 31 - hop, 10, 9, SLIME)
    if pose == 'sit':
        a.dot(cx - 2, cy, DARK, 3, 1)
        a.dot(cx + 4, cy, DARK, 3, 1)
    elif pose == 'vui':
        for i in (-3, 3):
            a.rows(cx + i, cy - 1, ['.#.', '#.#'], {'#': DARK})
    else:
        Q.eyes(a, cx - 1, cy - 2, gap=5, w=2, h=4)
    # a paper crown, a size too large
    ty = cy - ry - 1
    a.poly([(cx - 6, ty + 3), (cx - 7, ty - 3), (cx - 3, ty - 0.5), (cx, ty - 5), (cx + 3, ty - 0.5), (cx + 7, ty - 3), (cx + 6, ty + 3)], GOLD, z=60, lum=0.76, slope=(-0.03, -0.01))
    a.dot(cx - 1, ty, RED.c[4], 2, 2)


def nghecon(a, pose, k):
    x, g, y = 19, 31, (-abs(1.6 * sin(k * 2 * pi)) if pose == 'run' else 0)
    t = 1.6 * cos(k * 2 * pi)
    if pose == 'sit':
        a.ball(x - 3, g - 6, 7.4, 6.2, JADE, z=0)
        a.limb([(x + 2, g - 8, 2.4), (x + 3, g - 1.8, 2.2)], JADE, z=5)
        hx, hy = x + 4, g - 15
    else:
        four(a, pose, k, JADE, x, g, back=7, front=6, r=2.2)
        a.ball(x - 1, g - 9 + y, 9, 5.8, JADE, z=0)
        hx, hy = x + 7, g - 15 + y
    for i, r in ((0, 3.4), (1, 2.8), (2, 2)):
        a.ball(x - 11 - i * 1.4, g - 10 + y - i * 3.6 + t * 0.5, r, r, GOLD, z=-4 - i)
    for q in range(6):   # curls round the head
        w = (150 + q * 42) * pi / 180
        a.ball(hx + 7.4 * cos(w), hy + 6.6 * sin(w), 3, 3, GOLD, z=8)
    a.ball(hx, hy, 7, 6.2, JADE, z=12)
    a.ball(hx + 3.4, hy + 2.6, 4.6, 3, JADE, z=17, bias=0.1)
    a.dot(hx + 6, hy + 1, DARK, 2, 1)
    a.poly([(hx + 1, hy - 5), (hx + 2.6, hy - 11), (hx + 4, hy - 5)], BONE, z=24, lum=0.8)
    if pose == 'vui':
        for i in (-3, 2):
            a.rows(hx + i, hy - 2, ['.#.', '#.#'], {'#': DARK})
        a.dot(hx + 2, hy + 5, '#ff8a9a', 3, 2)
    else:
        for i in (-3, 2):
            a.dot(hx + i, hy - 2, '#ffe27a', 3, 3)
            a.dot(hx + i + 1, hy - 1, DARK, 2, 2)
    a.dot(hx + 1, hy + 4, JADE.c[1], 6, 1)


PETS = [meo, vit, coc, nhotcon, nghecon]
POSES = [('idle', 0.0), ('idle', 0.5), ('run', 0.0), ('run', 0.25), ('run', 0.5), ('run', 0.75), ('sit', 0.0), ('vui', 0.5)]


# ---- Furniture ------------------------------------------------------------------------------------------
def slab(a, x, y, w, h, ramp, z=0, lum=0.62, slope=(-0.002, -0.004), bevel=0.12, line=True):
    a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], ramp, z=z, lum=lum, slope=slope, bevel=bevel, line=line)


def grain(a, x, y, w, h, ramp, seed=1, dark=1, n=None):
    """Lines along a plank and a knot or two."""
    r = random.Random(seed)
    for _ in range(n or max(2, w * h // 90)):
        q, l = r.randrange(x + 1, max(x + 2, x + w - 6)), r.randrange(3, max(4, min(16, w // 2 + 3)))
        a.dot(q, r.randrange(y + 1, max(y + 2, y + h - 1)), ramp.c[dark], min(l, x + w - 1 - q), 1)


def planks(a, x, y, w, h, ramp, row=8, z=0, lum=0.6, seed=3):
    r = random.Random(seed)
    k = 0
    while k < h:
        d = min(row, h - k)
        slab(a, x, y + k, w, d, ramp, z=z, lum=lum + r.uniform(-0.07, 0.07), bevel=0.1, line=False)
        a.dot(x, y + k + d - 1, ramp.c[0], w, 1)
        grain(a, x, y + k, w, d - 1, ramp, seed=seed * 31 + k, dark=2)
        k += row


def nails(a, pts):
    for x, y in pts:
        a.dot(x, y, IRON.c[4], 2, 2)
        a.dot(x + 1, y + 1, IRON.c[1], 1, 1)


def bricks(a, x, y, w, h, ramp, z=0, seed=2, bw=12, bh=7, lum=0.55):
    r = random.Random(seed)
    slab(a, x, y, w, h, ramp, z=z, lum=0.2, bevel=0)
    j = 0
    while j * bh < h:
        off = -(j % 2) * bw // 2
        i = off
        while i < w:
            x0, x1 = max(0, i), min(w, i + bw - 1)
            y0, y1 = j * bh, min(h, j * bh + bh - 1)
            if x1 - x0 > 1 and y1 > y0:
                slab(a, x + x0, y + y0, x1 - x0, y1 - y0, ramp, z=z + 0.4, lum=lum + r.uniform(-0.12, 0.12) - j * 0.012, bevel=0.14, line=False)
            i += bw
        j += 1


def poster(a, x, y, w, h, seed, ink=None, tone=0.8):
    slab(a, x, y, w, h, PAPER, z=12, lum=tone, bevel=0.06)
    r = random.Random(seed)
    if ink:
        a.rows(x + (w - len(ink[0])) // 2, y + 5, ink, {'#': '#5a3a30', 'r': '#b93636', 'o': '#8a6a4a'})
        a.dot(x + 3, y + 2, '#8a3038', w - 6, 2)
        for i in range(2):
            a.dot(x + 3, y + h - 5 + i * 2, '#94784e', w - 7 - r.randrange(4), 1)
    else:
        for i in range(3, h - 3, 3):
            a.dot(x + 3, y + i, '#94784e', w - 6 - r.randrange(5), 1)
    a.dot(x + w // 2 - 1, y - 1, '#e0605a', 3, 3)
    a.dot(x + w // 2 - 1, y - 1, '#ffb0a0', 1, 1)


SKULL = ['..#####..', '.#######.', '#########', '#..###..#', '#..###..#', '###.#.###', '.#######.', '..#.#.#..']


def bang(a):
    """The wanted board."""
    for x in (8, 100):
        slab(a, x, 12, 6, 82, OAK, z=0)
    planks(a, 4, 14, 106, 62, OAK, row=10, z=4, lum=0.52, seed=5)
    for q in ((2, 10, 110, 6), (2, 74, 110, 6)):
        slab(a, *q, WOOD, z=8, lum=0.7)
    slab(a, 22, 2, 70, 14, WOOD, z=10, lum=0.72)
    a.dot(25, 5, '#3a2318', 64, 8)
    for i, (x, y) in enumerate(((12, 21), (43, 19), (74, 22), (13, 48), (44, 47), (76, 48))):
        poster(a, x, y, 25, 25, i, [r.replace('#', '#') for r in SKULL], 0.74 + 0.03 * (i % 3))
    nails(a, [(5, 12), (106, 12), (5, 75), (106, 75)])


def viec(a):
    """The board of small jobs."""
    for x in (6, 72):
        slab(a, x, 12, 5, 80, OAK, z=0)
    planks(a, 3, 14, 78, 56, OAK, row=9, z=4, lum=0.5, seed=8)
    for q in ((1, 10, 82, 6), (1, 68, 82, 6)):
        slab(a, *q, WOOD, z=8, lum=0.7)
    for i, (x, y, w, h) in enumerate(((8, 22, 20, 30), (32, 20, 20, 32), (56, 23, 20, 29))):
        poster(a, x, y, w, h, 20 + i)
    a.rows(37, 58, ['.#######.', '#.......#', '.#######.'], {'#': GOLD.c[4]})


def bepnau(a):
    """The stove of the kitchen: a great pot over an open fire, things hanging above it."""
    slab(a, 30, 0, 74, 40, STONE, z=-6, lum=0.4)
    bricks(a, 30, 0, 74, 44, STONE, z=-5, seed=4, lum=0.42)
    bricks(a, 4, 52, 126, 46, CLAY, z=4, seed=6, lum=0.5)
    slab(a, 0, 46, 134, 9, STONE, z=10, lum=0.72)
    a.ball(67, 92, 24, 20, COAL, z=8, depth=2, bottom=98, bias=-0.34)
    a.ball(67, 94, 17, 10, HOT, z=16, bottom=98, bias=0.1, line=False)
    for s in (52, 60, 68, 76):
        a.limb([(s, 96, 2.6), (s + 8, 93, 2.4)], COAL, z=26)
    a.ball(67, 34, 29, 18, IRON, z=20, depth=10, gloss=0.3, top=24)
    a.ball(67, 24, 29, 6, IRON, z=30, bias=0.05)
    a.ball(67, 24, 25, 4.4, FISH, z=34, flat=0.3, bias=0.06)
    for x, y, c in ((52, 23, '#8fca6f'), (60, 25, '#ffffff'), (74, 22, '#8fca6f'), (82, 25, '#e0605a'), (68, 26, '#ffe98f')):
        a.dot(x, y, c, 3, 1)
    for s in (-1, 1):
        a.limb([(67 + s * 29, 28, 2.2), (67 + s * 34, 30, 2), (67 + s * 30, 36, 2)], IRON, z=22)
    # shelf and hanging things
    slab(a, 106, 24, 30, 4, OAK, z=8, lum=0.7)
    for x, r in ((112, CLAY), (122, JADE), (131, BLUE)):
        a.ball(x, 18, 4, 6, r, z=9, gloss=0.4, bottom=24)
    slab(a, 0, 6, 28, 3, OAK, z=8, lum=0.7)
    for i, x in enumerate((4, 12, 21)):
        a.dot(x, 8, '#d3d0de', 1, 6)
        if i == 0:
            for j in range(4):
                a.ball(x, 16 + j * 4, 2.8, 2.6, CLOTH, z=10)
        elif i == 1:
            for j in range(4):
                a.limb([(x, 14 + j * 3, 1.2), (x + (3 if j % 2 else -3), 18 + j * 3, 0.8)], RED, z=10 + j, bias=0.2)
        else:
            a.ball(x, 20, 3, 7, STEEL, z=10, gloss=0.3)
            a.poly([(x - 3, 30), (x, 26), (x + 3, 30)], STEEL, z=10)
            a.dot(x, 15, DARK)


def quay(a):
    """The kitchen counter, set with bowls."""
    slab(a, 2, 20, 216, 30, OAK, z=0, lum=0.46)
    for i in range(9):
        slab(a, 4 + i * 24, 23, 21, 25, OAK, z=1, lum=0.55 - 0.03 * (i % 2), bevel=0.14)
        a.dot(7 + i * 24, 26, OAK.c[2], 15, 1)
        a.dot(7 + i * 24, 44, OAK.c[1], 15, 1)
    slab(a, 0, 10, 220, 13, WOOD, z=6, lum=0.74, slope=(-0.0006, -0.012))
    grain(a, 2, 11, 214, 10, WOOD, seed=9, dark=3, n=22)
    for x, r in ((22, BLUE), (46, BLUE), (150, JADE)):
        a.ball(x, 11, 8.4, 5.6, r, z=14, top=8, bottom=16, bias=0.2)
        a.ball(x, 8.5, 8.4, 2.4, CLOTH, z=20)
        a.ball(x, 8.6, 6.4, 1.6, FISH, z=24, line=False)
        a.dot(x - 3, 8, '#8fca6f', 3, 1)
    a.ball(84, 8, 9, 7, CLAY, z=14, gloss=0.3)
    a.limb([(92, 7, 1.8), (98, 3, 1.4)], CLAY, z=13)
    a.ball(84, 1.6, 3, 2, CLAY, z=20)
    for i, x in enumerate((108, 114)):
        a.ball(x, 11, 3.2, 3.4, PORC, z=14)
    for x, y in ((180, 12), (190, 12), (185, 7)):   # steamed buns
        a.ball(x, y, 6, 4.4, PORC, z=14 + (12 - y), bottom=16)
        a.dot(x, y - 3, '#e8a0a0', 1, 1)
    a.ball(206, 9, 4.4, 6.4, LEAF, z=14, bottom=16, gloss=0.4)
    a.dot(205, 1, LEAF.c[4], 3, 3)


def loren(a):
    """The forge."""
    bricks(a, 24, 0, 62, 44, STONE, z=-4, seed=11, lum=0.42)
    bricks(a, 2, 40, 108, 62, STONE, z=2, seed=12, bw=14, bh=8, lum=0.5)
    slab(a, 0, 36, 112, 8, STONE, z=8, lum=0.76)
    a.ball(55, 86, 30, 32, COAL, z=6, depth=2, bottom=96, bias=-0.36)
    a.ball(55, 92, 24, 12, HOT, z=16, bottom=96, bias=0.12, line=False)
    r = random.Random(3)
    for _ in range(15):
        a.ball(33 + r.random() * 44, 88 + r.random() * 6, 3.4, 2.6, COAL if r.random() < 0.6 else HOT, z=24 + r.random() * 3)
    slab(a, 14, 96, 84, 6, IRON, z=30, lum=0.55)
    a.limb([(96, 60, 2.6), (120, 54, 2.2), (126, 60, 2)], HIDE, z=14)
    a.ball(122, 74, 12, 15, HIDE, z=10)
    for y in (66, 72, 78):
        a.dot(111, y, HIDE.c[1], 22, 1)
    slab(a, 112, 86, 22, 16, OAK, z=8, lum=0.5)
    for x in (12, 94):
        slab(a, x, 48, 3, 18, IRON, z=12, lum=0.6)
        a.ball(x + 1, 68, 4, 4, IRON, z=12)


def de(a):
    """The anvil on its stump, a red blade on it."""
    a.ball(30, 48, 18, 6, OAK, z=0)
    slab(a, 13, 32, 34, 16, OAK, z=2, lum=0.5)
    a.ball(30, 32, 17, 5, WOOD, z=6, bias=0.1)
    for r in (4, 8, 12):
        for q in range(0, 360, 30):
            a.dot(30 + r * cos(q * pi / 180), 32 + r * 0.3 * sin(q * pi / 180), WOOD.c[2])
    slab(a, 20, 22, 20, 9, IRON, z=20, lum=0.45)
    slab(a, 24, 17, 12, 7, IRON, z=19, lum=0.4)
    a.poly([(2, 8), (14, 7), (48, 7), (48, 17), (16, 17)], IRON, z=24, lum=0.62, slope=(-0.004, -0.03), bevel=0.2)
    slab(a, 18, 3, 40, 4, HOT, z=30, lum=0.86)
    slab(a, 54, 3, 10, 4, IRON, z=31, lum=0.5)


def giavk(a):
    """A rack with things somebody still wants to sharpen."""
    for x in (3, 82):
        slab(a, x, 6, 6, 72, OAK, z=0)
    for y in (18, 56):
        slab(a, 0, y, 92, 6, WOOD, z=8, lum=0.7)
    # spear, sword, axe, shield, ring
    a.limb([(18, 6, 1.6), (18, 76, 1.6)], WOOD, z=14)
    a.poly([(14, 8), (18, -3), (22, 8), (18, 12)], STEEL, z=16, lum=0.75, slope=(-0.05, 0))
    a.poly([(33, 60), (33, 14), (36, 6), (39, 14), (39, 60)], STEEL, z=14, lum=0.72, slope=(-0.05, 0))
    slab(a, 29, 58, 14, 4, GOLD, z=18, lum=0.7)
    a.limb([(36, 62, 1.8), (36, 72, 1.8)], RED, z=16)
    a.limb([(52, 8, 1.8), (52, 76, 1.8)], WOOD, z=14)
    a.poly([(52, 10), (64, 6), (67, 17), (64, 28), (52, 24)], STEEL, z=18, lum=0.7, slope=(-0.02, -0.01), bevel=0.12)
    a.ball(76, 44, 13, 15, RED, z=20, depth=6)
    a.ball(76, 44, 5, 5.6, GOLD, z=30, gloss=0.4)
    for q in range(0, 360, 60):
        a.dot(75 + 10 * cos(q * pi / 180), 43 + 11 * sin(q * pi / 180), GOLD.c[4], 2, 2)


def rao(a):
    """One length of low fence (64 px, joins itself)."""
    for x in (4, 36):
        slab(a, x, 2, 8, 32, OAK, z=8, lum=0.62)
        a.poly([(x - 1, 4), (x + 4, -2), (x + 9, 4)], WOOD, z=9, lum=0.75)
    for y in (9, 21):
        slab(a, 0, y, 64, 6, WOOD, z=4, lum=0.66)
        grain(a, 0, y, 64, 5, WOOD, seed=y, dark=2, n=5)


def chuong(a):
    """The pets' house."""
    planks(a, 8, 28, 60, 34, WOOD, row=9, z=0, lum=0.62, seed=14)
    a.poly([(0, 32), (38, 0), (76, 32), (70, 36), (38, 9), (6, 36)], RED, z=10, lum=0.62, slope=(-0.006, -0.004), bevel=0.12)
    a.poly([(14, 30), (38, 10), (62, 30)], WOOD, z=2, lum=0.55)
    a.ball(38, 50, 13, 15, COAL, z=6, bottom=62, bias=-0.4)
    a.rows(33, 21, ['.##.##.', '###.###', '..###..', '.#####.', '.#####.'], {'#': PAPER.c[4]})


def rom(a):
    """Straw to lie on."""
    r = random.Random(21)
    a.ball(44, 24, 42, 12, STRAW, z=0, bias=-0.08)
    a.ball(36, 17, 26, 11, STRAW, z=6)
    for _ in range(90):
        q, d = r.random() * 2 * pi, r.random()
        x, y = 44 + 40 * d * cos(q), 22 + 12 * d * sin(q)
        a.dot(x, y, STRAW.c[r.choice((2, 3, 5, 5))], r.randrange(2, 6), 1)


def ghe(a):
    """A stump to sit on."""
    slab(a, 4, 9, 28, 14, OAK, z=0, lum=0.5)
    a.ball(18, 22, 14, 4, OAK, z=1, bias=-0.1)
    a.ball(18, 9, 14.4, 5.6, WOOD, z=6, bias=0.1)
    for r in (3, 7, 10):
        for q in range(0, 360, 24):
            a.dot(18 + r * cos(q * pi / 180), 9 + r * 0.38 * sin(q * pi / 180), WOOD.c[2])


def lua(a):
    """The fire in the middle of the room: a ring of stones and three logs. The flames are drawn by the game."""
    for i in range(13):
        q = i / 13 * 2 * pi
        a.ball(46 + 38 * cos(q), 28 + 17 * sin(q), 7.4, 5.4, STONE, z=10 * sin(q), bias=0.05)
    a.ball(46, 28, 30, 12, COAL, z=-12, bias=-0.3, line=False)
    for x0, y0, x1, y1 in ((22, 32, 58, 22), (70, 33, 34, 22), (46, 38, 46, 18)):
        a.limb([(x0, y0, 4.4), (x1, y1, 4)], OAK, z=12)
        a.ball(x0, y0, 3.6, 3.8, WOOD, z=18, bias=0.12)
    a.ball(46, 27, 13, 6, HOT, z=20, bias=0.1, line=False)


def cua(a):
    """The way down: a stone arch, steps into the dark, two stone lions' paws of moss."""
    w = 236
    for s in (0, 1):
        x = 6 if not s else w - 50
        bricks(a, x, 34, 44, 142, STONE, z=6, seed=31 + s, bw=22, bh=14, lum=0.56)
        slab(a, x - 4, 164, 52, 14, STONE, z=14, lum=0.72)
        slab(a, x - 4, 30, 52, 10, STONE, z=14, lum=0.78)
        for y in (62, 104):
            slab(a, x + 12, y, 20, 24, STONE, z=12, lum=0.44)
            a.rows(x + 17, y + 6, ['##....##', '.##..##.', '..####..', '.##..##.', '##....##', '#......#'], {'#': GOLD.c[3]})
    # the hole, its steps
    a.poly([(50, 178), (50, 70)] + arc(118, 72, 68, 52, 180, 360, 12) + [(186, 70), (186, 178)], COAL, z=0, lum=0.04)
    for i, (y, h) in enumerate(((166, 12), (154, 12), (143, 11), (133, 10), (124, 9), (116, 8), (109, 7))):
        inset = i * 4
        slab(a, 50 + inset, y, 136 - 2 * inset, h, STONE, z=2 + (7 - i) * 0.3, lum=0.58 - 0.075 * i, bevel=0.1)
        a.dot(50 + inset, y + h - 2, STONE.c[0], 136 - 2 * inset, 2)
    # the arch of wedge stones
    for i in range(9):
        a0, a1 = 180 + i * 20 + 1, 180 + i * 20 + 19
        pts = arc(118, 74, 88, 72, a0, a1, 4) + arc(118, 74, 66, 50, a1, a0, 4)
        a.poly(pts, STONE, z=20 if i != 4 else 24, lum=0.62 - 0.012 * i + (0.08 if i == 4 else 0), slope=(-0.004, -0.008), bevel=0.12)
    a.ball(118, 14, 17, 16, GOLD, z=40, gloss=0.2, bias=-0.1)
    a.rows(109, 6, ['...####...', '..######..', '.##.##.##.', '.##.##.##.', '..######..', '...####...', '...#..#...'], {'#': '#3a1f12'})
    for x, y, n in ((8, 170, 16), (24, 58, 9), (196, 172, 18), (206, 98, 9), (60, 40, 10), (172, 42, 8), (12, 40, 8)):
        a.dot(x, y, LEAF.c[3], n, 3)
        a.dot(x + 2, y + 3, LEAF.c[2], n - 4, 2)
        a.dot(x + 1, y - 1, LEAF.c[4], n // 2, 1)


def cumrua(a):
    """Cụ Rùa's stand: a striped roof over a table of lanterns and jars."""
    for x in (6, 138):
        slab(a, x, 24, 6, 88, OAK, z=0, lum=0.6)
    planks(a, 4, 72, 142, 36, OAK, row=12, z=4, lum=0.54, seed=41)
    slab(a, 0, 66, 150, 9, WOOD, z=12, lum=0.74)
    for i in range(10):
        ramp = RED if i % 2 == 0 else CLOTH
        x = -3 + i * 15.6
        a.poly([(x + (78 - x) * 0.1, 4), (x + 15.6 + (78 - x - 15.6) * 0.1, 4), (x + 15.6, 30), (x, 30)], ramp, z=20, lum=0.66 - i * 0.012, slope=(0, -0.008))
        a.ball(x + 7.8, 30, 7.8, 7, ramp, z=19, top=29, bias=-0.06)
    slab(a, 4, 0, 142, 6, WOOD, z=26, lum=0.72)
    for x, r in ((24, RED), (50, GOLD), (76, JADE)):
        a.ball(x, 56, 8, 10, r, z=16, gloss=0.5, bias=0.08)
        a.dot(x - 4, 45, IRON.c[1], 9, 2)
        a.dot(x - 4, 65, IRON.c[1], 9, 2)
        a.dot(x - 3, 52, '#ffffff', 2, 4)
    a.ball(106, 58, 9, 9, CLAY, z=16, gloss=0.3)
    a.ball(106, 49, 5, 2, CLAY, z=24, bias=-0.3)
    a.ball(128, 60, 7, 7, CRYS, z=16, gloss=0.6)


def dautruong(a):
    """The gate to the other games: two poles, a banner with crossed blades, flags."""
    for x in (6, 134):
        slab(a, x, 16, 9, 108, OAK, z=0, lum=0.62)
        for y in (40, 80, 116):
            slab(a, x - 1, y, 11, 4, IRON, z=2, lum=0.6)
        a.ball(x + 4.5, 12, 7, 7, GOLD, z=6, gloss=0.5)
    slab(a, 0, 22, 149, 9, WOOD, z=6, lum=0.72)
    a.poly([(24, 30), (125, 30), (125, 74), (110, 66), (92, 76), (75, 68), (57, 76), (40, 66), (24, 74)], RED, z=10, lum=0.62, slope=(-0.002, -0.006))
    for y in (33,):
        a.dot(26, y, GOLD.c[4], 98, 2)
    for s in (-1, 1):
        for i in range(26):
            a.dot(75 + s * (i - 13) - 1, 39 + i, CLOTH.c[4], 3, 2)
        a.dot(75 + s * 9 - 3, 58, GOLD.c[4], 6, 2)
    for x in (16, 124):
        a.poly([(x, 34), (x + 10, 34), (x + 10, 62), (x + 5, 56), (x, 62)], BLUE, z=14, lum=0.6)


def bunhin(a, hurt=False):
    """Straw man to hit."""
    x, lean = 28, 5 if hurt else 0
    a.limb([(x, 32, 2.6), (x, 66, 2.6)], OAK, z=-4)
    a.ball(x, 66, 11, 3.6, OAK, z=-3)
    a.limb([(4 + lean, 30, 3.4), (x + lean * 0.7, 32, 3.8), (52 + lean, 30, 3.4)], STRAW, z=0, bias=-0.05)
    for s in (0, 1):
        for i in range(4):
            a.dot((0 if not s else 52) + lean + i, 27 + (i * 5) % 7, STRAW.c[4], 3, 1)
    a.ball(x + lean * 0.6, 42, 12, 14, STRAW, z=4)
    a.ball(x + lean * 0.6, 42, 7, 7.4, CLOTH, z=16, flat=0.4)
    a.ball(x + lean * 0.6, 42, 4.6, 5, RED, z=20, flat=0.4)
    a.ball(x + lean * 0.6, 42, 2, 2.2, CLOTH, z=24, flat=0.4)
    a.limb([(x - 11 + lean * 0.6, 54, 1.6), (x + 11 + lean * 0.6, 54, 1.6)], RED, z=18)
    hx = x + lean
    a.ball(hx, 18, 11, 10.4, PAPER, z=22, bias=-0.04)
    a.limb([(hx - 8, 27, 1.8), (hx + 8, 27, 1.8)], RED, z=34)
    if hurt:
        for i in (-6, 3):
            a.rows(hx + i, 15, ['#.#', '.#.', '#.#'], {'#': DARK})
    else:
        for i in (-6, 3):
            a.dot(hx + i, 15, DARK, 3, 4)
    a.rows(hx - 4, 22, ['#.#.#.#.', '.#.#.#.#'], {'#': DARK})
    a.poly([(hx - 15, 11), (hx, -2), (hx + 15, 11), (hx, 14)], STRAW, z=40, lum=0.68, slope=(-0.02, 0.01))


def bunhindau(a):
    bunhin(a, True)


def duoc(a):
    """A brazier on three legs; the game draws the flame."""
    for x0, x1 in ((10, 4), (26, 32), (18, 18)):
        a.limb([(x0, 26, 1.8), (x1, 58, 1.8)], IRON, z=0)
    a.ball(18, 18, 16, 12, IRON, z=6, top=14, gloss=0.2)
    a.ball(18, 14, 16, 4.4, IRON, z=14, bias=0.1)
    a.ball(18, 14, 12.4, 3, HOT, z=20, bias=0.1, line=False)


def ban(a):
    """A table with benches, a pot of tea and two cups."""
    for x in (12, 100):
        slab(a, x, 30, 7, 26, OAK, z=0, lum=0.5)
    slab(a, 2, 14, 116, 17, WOOD, z=6, lum=0.74, slope=(-0.001, -0.012))
    slab(a, 2, 30, 116, 6, OAK, z=5, lum=0.5)
    grain(a, 4, 15, 112, 14, WOOD, seed=51, dark=3, n=16)
    a.ball(58, 11, 9, 7.6, BLUE, z=14, gloss=0.4)
    a.limb([(66, 10, 1.8), (72, 5, 1.4)], BLUE, z=13)
    a.ball(58, 3.6, 3, 2, BLUE, z=20)
    for x in (32, 84):
        a.ball(x, 17, 4, 4, PORC, z=14)
        a.ball(x, 14.6, 3.2, 1.2, LEAF, z=20, line=False)


def thung(a):
    """Barrels and a crate."""
    for x, y in ((18, 40), (46, 44)):
        a.ball(x, y - 10, 14, 19, OAK, z=0, depth=6, bottom=y + 8, top=y - 26)
        a.ball(x, y - 26, 11.6, 4, WOOD, z=10, bias=0.08)
        for q in (-18, -2):
            a.dot(x - 13, y + q, IRON.c[3], 27, 3)
            a.dot(x - 13, y + q + 2, IRON.c[1], 27, 1)
    slab(a, 62, 24, 32, 30, WOOD, z=6, lum=0.6)
    for q in ((62, 24, 32, 5), (62, 49, 32, 5), (62, 24, 5, 30), (89, 24, 5, 30)):
        slab(a, *q, WOOD, z=10, lum=0.72)
    a.limb([(68, 30, 1.8), (88, 48, 1.8)], WOOD, z=9)


def sach(a):
    """A shelf of books and jars."""
    slab(a, 0, 0, 80, 92, OAK, z=0, lum=0.42)
    r = random.Random(61)
    for j, y in enumerate((8, 36, 64)):
        slab(a, 4, y - 2, 72, 24, OAK, z=3, lum=0.1, bevel=0)
        x = 6
        while x < 70:
            w, h = r.choice((4, 5, 6)), r.randrange(14, 21)
            if r.random() < 0.18:
                a.ball(x + 5, y + 15, 5, 6, r.choice((JADE, CLAY, CRYS)), z=8, gloss=0.4)
                x += 12
                continue
            slab(a, x, y + 22 - h, w, h, r.choice((RED, BLUE, LEAF, PURP, GOLD, BROWN)), z=6, lum=0.6, bevel=0.16)
            a.dot(x + 1, y + 26 - h, PAPER.c[3], w - 2, 1)
            x += w + (r.random() < 0.15) * 3
        slab(a, 0, y + 22, 80, 5, WOOD, z=10, lum=0.7)
    for x in (0, 75):
        slab(a, x, 0, 5, 92, WOOD, z=12, lum=0.66)
    slab(a, -2, -4, 84, 6, WOOD, z=14, lum=0.76)


def den(a):
    """One paper lantern."""
    a.dot(11, 0, OAK.c[1], 1, 5)
    slab(a, 7, 4, 9, 3, OAK, z=8, lum=0.6)
    a.ball(11.5, 16, 10, 10, RED, z=0, bias=0.24, gloss=0.2)
    for x in (-6, 0, 6):
        for y in range(8, 25):
            if abs(x) < 10 * (1 - ((y - 16) / 10) ** 2) ** 0.5:
                a.dot(11 + x * (1 - ((y - 16) / 10) ** 2) ** 0.5, y, RED.c[3])
    a.dot(9, 12, '#fff0c0', 5, 8)
    a.dot(10, 10, '#fff0c0', 3, 12)
    slab(a, 7, 25, 9, 3, OAK, z=8, lum=0.6)
    a.dot(11, 28, GOLD.c[4], 1, 8)
    a.dot(10, 33, GOLD.c[3], 3, 4)


def hoa(a):
    """A pot of paper flowers."""
    a.poly([(12, 42), (36, 42), (32, 60), (16, 60)], CLAY, z=4, lum=0.6, slope=(-0.02, -0.006))
    slab(a, 10, 38, 28, 6, CLAY, z=8, lum=0.74)
    r = random.Random(71)
    a.limb([(24, 40, 2), (22, 26, 1.6), (26, 14, 1.4)], OAK, z=0)
    for _ in range(16):
        q, d = r.random() * 2 * pi, r.random() ** 0.6
        a.ball(24 + 17 * d * cos(q), 20 + 15 * d * sin(q), 5, 3.6, LEAF, z=2 + r.random() * 4, rot=r.random() * 90)
    for _ in range(17):
        q, d = r.random() * 2 * pi, r.random() ** 0.6
        a.ball(24 + 18 * d * cos(q), 18 + 15 * d * sin(q), 3.4, 3, WINE, z=9 + r.random() * 4, bias=0.2)


def tranh(a):
    """A folk print: a hen and her chicks."""
    slab(a, 0, 0, 62, 52, OAK, z=0, lum=0.6, bevel=0.16)
    slab(a, 4, 4, 54, 44, PAPER, z=4, lum=0.84, bevel=0)
    a.ball(28, 24, 13, 9, RED, z=8, flat=0.5)
    a.poly([(12, 26), (6, 12), (20, 20)], LEAF, z=9, lum=0.55)
    a.ball(42, 14, 5.4, 5.4, RED, z=12, flat=0.5)
    a.limb([(36, 22, 4), (41, 16, 3.6)], RED, z=10)
    a.dot(46, 14, GOLD.c[3], 4, 2)
    a.dot(42, 12, DARK, 2, 2)
    a.dot(40, 7, RED.c[4], 5, 3)
    a.ball(26, 24, 7, 4, LEAF, z=20, flat=0.5)
    for x in (13, 28, 44):
        a.ball(x, 40, 4, 3.4, GOLD, z=12, flat=0.6)
        a.dot(x + 2, 38, DARK)
        a.dot(x + 4, 39, '#e07030', 2, 1)
    for x in (24, 32):
        a.dot(x, 32, GOLD.c[2], 1, 5)


def trong(a):
    """A drum on a stand."""
    for x0, x1 in ((14, 6), (46, 54)):
        a.limb([(x0, 30, 2.2), (x1, 56, 2.2)], OAK, z=0)
    a.ball(30, 28, 24, 18, RED, z=4, depth=8, gloss=0.2)
    a.ball(30, 26, 17, 17, PAPER, z=16, flat=0.35, bias=0.1)
    a.ball(30, 26, 10, 10, PAPER, z=20, flat=0.3, bias=-0.06, line=False)
    for q in range(0, 360, 24):
        a.dot(29 + 19 * cos(q * pi / 180), 25 + 18 * sin(q * pi / 180), GOLD.c[4], 2, 2)
    a.rows(25, 21, ['...##...', '.######.', '##.##.##', '##.##.##', '.######.', '...##...'], {'#': RED.c[2]})


def ca(a):
    """A tank with three goldfish; the bubbles are drawn by the game."""
    slab(a, 6, 48, 64, 16, OAK, z=0, lum=0.55)
    slab(a, 2, 44, 72, 6, WOOD, z=6, lum=0.72)
    slab(a, 4, 4, 68, 40, CRYS, z=4, lum=0.42, slope=(0, -0.006), bevel=0)
    slab(a, 4, 36, 68, 8, STRAW, z=6, lum=0.6, bevel=0, line=False)
    a.dot(4, 6, CRYS.c[5], 68, 1)
    for x, h in ((12, 18), (17, 12), (60, 20), (65, 13)):
        a.limb([(x, 38, 1.4), (x + 2, 38 - h * 0.6, 1.4), (x - 1, 38 - h, 1)], LEAF, z=10)
    for x, y, s in ((28, 16, 1), (46, 26, -1), (38, 31, 1)):
        a.ball(x, y, 6, 4, FISH, z=12)
        a.poly([(x - s * 5, y), (x - s * 11, y - 5), (x - s * 10, y + 5)], FISH, z=11, lum=0.8)
        a.dot(x + s * 3, y - 1, DARK, 1, 2)
    slab(a, 2, 0, 72, 5, IRON, z=14, lum=0.6)
    for x in (2, 70):
        slab(a, x, 2, 3, 44, IRON, z=14, lum=0.6)
    a.dot(9, 9, '#ffffff', 2, 12)


def cau(a, left=True):
    """One half of a red couplet: strokes of ink, no real words."""
    slab(a, 0, 0, 24, 88, RED, z=0, lum=0.66, slope=(-0.004, -0.001))
    for q in ((0, 0, 24, 4), (0, 84, 24, 4)):
        slab(a, *q, OAK, z=6, lum=0.6)
    r = random.Random(81 if left else 82)
    for j in range(5):
        y = 9 + j * 15
        for _ in range(3):
            a.dot(6 + r.randrange(3), y + r.randrange(10), GOLD.c[4], r.randrange(7, 12), 2)
        for _ in range(2):
            a.dot(8 + r.randrange(8), y, GOLD.c[4], 2, r.randrange(7, 12))


def cauphai(a):
    cau(a, False)


def lan(a):
    """The head of a lion for the lion dance."""
    a.ball(42, 34, 34, 28, RED, z=0, depth=14, gloss=0.15)
    a.ball(42, 48, 30, 14, GOLD, z=12, bias=0.05)
    a.ball(42, 50, 24, 9, COAL, z=22, bias=-0.3)
    for x in range(22, 62, 6):
        slab(a, x, 43, 5, 5, CLOTH, z=34, lum=0.85)
    a.ball(42, 38, 9, 7, GOLD, z=30, gloss=0.4)
    for s in (-1, 1):
        a.ball(42 + s * 17, 28, 11, 10, CLOTH, z=20)
        a.ball(42 + s * 17, 29, 6.4, 6.4, COAL, z=30, gloss=0.8)
        a.dot(42 + s * 17 - 3, 25, '#ffffff', 3, 3)
        a.limb([(42 + s * 6, 17, 3), (42 + s * 18, 13, 3), (42 + s * 30, 19, 2)], CLOTH, z=34)
        a.ball(42 + s * 35, 28, 6, 9, GOLD, z=8, rot=s * 24)
        a.ball(42 + s * 35, 40, 3.6, 3.6, LEAF, z=10, bias=0.2)
    a.poly([(38, 12), (42, -2), (46, 12)], GOLD, z=34, lum=0.76)
    a.ball(42, 13, 6, 5, JADE, z=36, gloss=0.5)
    for i in range(12):
        q = (200 + i * 13) * pi / 180
        a.ball(42 + 34 * cos(q), 34 + 28 * sin(q), 4, 3.4, CLOTH, z=2)
    a.limb([(20, 60, 3), (42, 66, 3.4), (64, 60, 3)], CLOTH, z=30)


def cot(a):
    """A post that holds the roof."""
    slab(a, 6, 0, 28, 150, OAK, z=0, lum=0.52, slope=(-0.016, 0))
    grain(a, 7, 2, 26, 146, OAK, seed=91, dark=1, n=26)
    slab(a, 0, 0, 40, 12, WOOD, z=6, lum=0.7)
    slab(a, 1, 140, 38, 14, STONE, z=6, lum=0.66)
    slab(a, 4, 40, 32, 5, IRON, z=8, lum=0.56)
    nails(a, [(8, 41), (30, 41)])


def cuaso(a):
    """A window with the moon in it."""
    slab(a, 0, 0, 74, 70, OAK, z=0, lum=0.6, bevel=0.16)
    slab(a, 6, 6, 62, 58, NAVY, z=4, lum=0.42, slope=(0, -0.004), bevel=0)
    a.ball(48, 22, 9, 9, PAPER, z=10, flat=0.3, bias=0.2, line=False)
    r = random.Random(5)
    for _ in range(16):
        a.dot(8 + r.randrange(58), 8 + r.randrange(36), '#c2e2f6')
    a.ball(20, 66, 22, 14, TEAL, z=8, bottom=64, bias=-0.24, line=False)
    a.ball(56, 68, 20, 12, TEAL, z=7, bottom=64, bias=-0.3, line=False)
    slab(a, 34, 4, 5, 62, WOOD, z=20, lum=0.7)
    slab(a, 4, 34, 66, 5, WOOD, z=20, lum=0.7)
    slab(a, -4, 66, 82, 7, WOOD, z=22, lum=0.76)


def ghedai(a):
    """A settle seen from behind: whoever sits on it looks at the fire. A blanket hangs over the back."""
    for x in (0, 124):
        slab(a, x, 4, 9, 36, OAK, z=10, lum=0.62)
        a.ball(x + 4.5, 4, 6, 5, WOOD, z=16, bias=0.1)
    planks(a, 8, 9, 117, 22, WOOD, row=11, z=2, lum=0.5, seed=23)
    slab(a, 6, 4, 121, 7, WOOD, z=12, lum=0.78)
    slab(a, 8, 28, 117, 5, OAK, z=8, lum=0.5)
    for x in (34, 66, 98):
        slab(a, x, 11, 5, 18, OAK, z=6, lum=0.56, line=False)
    a.poly([(82, 1), (112, 1), (114, 23), (106, 26), (96, 23), (84, 27)], RED, z=16, lum=0.6, slope=(-0.004, -0.008), bevel=0.1)
    for y, c in ((7, GOLD.c[4]), (10, NAVY.c[2]), (17, GOLD.c[4]), (20, NAVY.c[2])):
        a.dot(84, y, c, 28, 2)
    for x in range(85, 113, 4):
        a.dot(x, 25 + x % 3, GOLD.c[3], 1, 4)


def banmay(a):
    """The workbench of the engineer: a drone with its lid off, a vice, a drawing, a lamp."""
    for x in (6, 104):
        slab(a, x, 38, 9, 26, OAK, z=0, lum=0.5)
    slab(a, 18, 42, 84, 18, OAK, z=-2, lum=0.4)
    for x in (22, 62):
        slab(a, x, 44, 36, 12, WOOD, z=3, lum=0.56)
        a.dot(x + 15, 49, IRON.c[4], 6, 2)
    slab(a, 0, 22, 120, 15, WOOD, z=6, lum=0.76, slope=(-0.001, -0.012))
    slab(a, 0, 36, 120, 6, OAK, z=5, lum=0.5)
    grain(a, 2, 23, 116, 12, WOOD, seed=77, dark=3, n=14)
    # drawing
    a.poly([(6, 24), (34, 23), (36, 34), (5, 35)], BLUE, z=10, lum=0.6, bevel=0.04)
    a.rows(11, 26, ['.#####.....#..', '#.....#...###.', '#..#..#....#..', '.#####........'], {'#': '#c2e2f6'})
    # the drone, four arms and an open belly
    a.limb([(46, 22, 2.2), (78, 22, 2.2)], IRON, z=12)
    a.ball(62, 20, 12, 8, STEEL, z=18, gloss=0.4)
    a.ball(62, 22, 6, 4, COAL, z=28, line=False)
    a.dot(59, 21, '#64f4ff', 3, 2)
    a.dot(63, 22, '#ffcf40', 3, 2)
    for x in (45, 79):
        a.ball(x, 18, 3, 3, IRON, z=20)
        a.dot(x - 8, 14, STEEL.c[4], 17, 2)
    # vice, gears, screwdriver
    slab(a, 100, 12, 12, 12, IRON, z=14, lum=0.55)
    slab(a, 96, 9, 7, 9, STEEL, z=18, lum=0.66)
    a.limb([(104, 24, 1.4), (104, 34, 1.4)], IRON, z=16)
    a.ball(90, 30, 4.4, 3.2, GOLD, z=12)
    a.dot(89, 29, OAK.c[1], 2, 2)
    a.limb([(44, 32, 1.2), (54, 30, 1.2)], STEEL, z=12)
    a.limb([(38, 33, 1.9), (44, 32, 1.9)], RED, z=13)
    # lamp on a bent arm
    a.limb([(116, 24, 1.6), (118, 4, 1.4), (106, -6, 1.4)], IRON, z=10)
    a.poly([(98, 2), (103, -8), (111, -5), (110, 5)], GOLD, z=16, lum=0.62)
    a.dot(100, 2, '#fff3c0', 8, 2)


def cocgo(a):
    """A wooden man to practise on: a trunk with arms, bound with rope, cut all over."""
    a.ball(24, 80, 21, 7, OAK, z=-4, bias=-0.1)
    a.limb([(24, 6, 9), (24, 78, 9.6)], WOOD, z=6)
    a.ball(24, 6, 9, 3.6, WOOD, z=18, bias=0.16)
    for r in (3, 6):
        for q in range(0, 360, 30):
            a.dot(24 + r * cos(q * pi / 180), 6 + r * 0.4 * sin(q * pi / 180), WOOD.c[2])
    for y, x0, x1 in ((22, 15, -2), (30, 33, 49), (48, 15, 1)):
        a.limb([(x0, y, 3.4), (x1, y - 3, 2.6)], OAK, z=12)
    for y in (13, 60, 64, 68):
        a.dot(15, y, STRAW.c[4], 19, 2)
        a.dot(15, y + 2, STRAW.c[1], 19, 1)
    r = random.Random(12)
    for _ in range(9):
        x, y = r.randrange(16, 27), r.randrange(24, 56)
        for i in range(r.randrange(4, 8)):
            a.dot(x + i, y + i // 2, OAK.c[1], 1, 1)
            a.dot(x + i, y + i // 2 + 1, WOOD.c[5], 1, 1)


def sankhau(a):
    """The little theatre of the puppeteer: two posts, a curtain, a low stage with footlights."""
    w = 108
    slab(a, 8, 12, w - 16, 62, NAVY, z=-10, lum=0.44, bevel=0)
    for y in range(18, 66, 9):
        for x in range(14 + y % 2 * 6, w - 14, 17):
            a.dot(x, y, NAVY.c[4], 2, 1)
    a.poly([(16, 66), (30, 52), (44, 60), (60, 48), (76, 60), (92, 54), (96, 72), (12, 72)], TEAL, z=-6, lum=0.4)
    for x in (2, w - 9):
        slab(a, x, 6, 8, 76, WOOD, z=6, lum=0.66)
        a.ball(x + 4, 4, 5, 5, GOLD, z=12, gloss=0.4)
    for s in (0, 1):
        for i in range(3):
            x = 10 + i * 6 if s == 0 else w - 16 - i * 6
            a.poly([(x, 14), (x + 6, 14), (x + (5 if s == 0 else 7) - i, 70 - i * 9), (x + (0 if s == 0 else 1), 70 - i * 9)], RED, z=4 - i, lum=0.66 - i * 0.1, slope=(-0.03, 0), bevel=0.1)
    slab(a, 4, 6, w - 8, 9, RED, z=14, lum=0.62)
    for i in range(6):
        a.ball(13 + i * 16.4, 15, 8.2, 7, RED, z=12, bias=0.02)
        a.dot(9 + i * 16.4, 20, GOLD.c[4], 8, 1)
    a.dot(6, 8, GOLD.c[4], w - 12, 1)
    planks(a, 0, 70, w, 8, WOOD, row=8, z=16, lum=0.76, seed=31)
    slab(a, 2, 78, w - 4, 16, OAK, z=12, lum=0.52)
    for x in range(12, w - 10, 14):
        a.poly([(x, 80), (x + 5, 86), (x, 92), (x - 5, 86)], GOLD, z=18, lum=0.6, bevel=0.2)


def golao(a):
    """A tub of javelins and the block they are whittled on, shavings all round."""
    r = random.Random(4)
    for _ in range(46):
        a.dot(r.randrange(-2, 60), r.randrange(66, 76), STRAW.c[r.choice((3, 4, 5))], r.randrange(2, 5), 1)
    for i, (x, top) in enumerate(((10, 8), (17, 0), (24, 5), (30, 12))):
        a.limb([(x, top + 10, 1.4), (17 + (x - 18) * 0.4, 60, 1.4)], WOOD, z=2 + i)
        a.poly([(x - 3.4, top + 10), (x, top - 3), (x + 3.4, top + 10)], STEEL, z=8 + i, lum=0.74, slope=(-0.05, 0))
        a.dot(x - 2, top + 11, RED.c[3], 4, 4)
    a.ball(18, 58, 13, 16, OAK, z=12, depth=6, top=46, bottom=72)
    a.ball(18, 46, 11, 3.4, COAL, z=9, line=False)
    for y in (50, 65):
        a.dot(6, y, IRON.c[3], 25, 3)
        a.dot(6, y + 2, IRON.c[1], 25, 1)
    slab(a, 36, 58, 22, 14, OAK, z=8, lum=0.5)
    a.ball(47, 58, 11.4, 4.6, WOOD, z=14, bias=0.12)
    a.limb([(40, 57, 1.5), (56, 52, 1.5)], WOOD, z=22)


def be(a):
    """The pillar a statue stands on."""
    slab(a, 6, 14, 52, 22, STONE, z=0, lum=0.5)
    slab(a, 2, 32, 60, 10, STONE, z=6, lum=0.6)
    a.poly([(2, 8), (8, 0), (56, 0), (62, 8)], STONE, z=8, lum=0.82)
    slab(a, 2, 8, 60, 8, STONE, z=8, lum=0.66)
    slab(a, 20, 19, 24, 10, GOLD, z=10, lum=0.6)


# name: (painter, w, h, the point on the ground, whether it stands (False: hangs on a wall))
THINGS = [
    ('cua', cua, 236, 182, (118, 178)), ('bepnau', bepnau, 138, 102, (69, 98)), ('loren', loren, 138, 106, (60, 102)), ('quay', quay, 220, 52, (110, 50)),
    ('cumrua', cumrua, 152, 114, (76, 110)), ('dautruong', dautruong, 150, 126, (75, 124)), ('bang', bang, 114, 96, (57, 94)), ('viec', viec, 86, 94, (42, 92)),
    ('giavk', giavk, 94, 82, (46, 78)), ('sach', sach, 84, 96, (41, 92)), ('ban', ban, 122, 58, (60, 56)), ('thung', thung, 98, 58, (48, 54)),
    ('cot', cot, 42, 156, (20, 152)), ('cuaso', cuaso, 80, 76, (37, 70)), ('chuong', chuong, 78, 64, (38, 62)), ('rom', rom, 90, 40, (44, 30)),
    ('lua', lua, 94, 54, (46, 32)), ('de', de, 66, 56, (30, 50)), ('rao', rao, 64, 36, (32, 34)), ('ghe', ghe, 38, 28, (18, 22)), ('duoc', duoc, 38, 62, (18, 58)),
    ('bunhin', bunhin, 62, 72, (28, 67)), ('bunhindau', bunhindau, 62, 72, (28, 67)), ('be', be, 66, 44, (32, 40)),
    ('den', den, 24, 38, (11, 0)), ('hoa', hoa, 50, 64, (24, 60)), ('tranh', tranh, 64, 54, (31, 52)), ('trong', trong, 62, 60, (30, 56)),
    ('ca', ca, 78, 66, (38, 64)), ('cau', cau, 26, 90, (12, 88)), ('cauphai', cauphai, 26, 90, (12, 88)), ('lan', lan, 88, 74, (42, 68)),
    ('ghedai', ghedai, 134, 42, (66, 39)), ('banmay', banmay, 124, 66, (60, 62)), ('cocgo', cocgo, 52, 90, (24, 82)), ('sankhau', sankhau, 108, 96, (54, 92)), ('golao', golao, 62, 78, (30, 71)),
]
BOSSES = [('vua', Q.vua), ('lo', Q.lo), ('cua', Q.cua), ('nhenchua', Q.nhenchua), ('tuongquan', Q.tuongquan), ('nghe', Q.nghe)]


def sheet(rows, cols, w, h, ox, oy, paint=Art):
    out = Image.new('RGBA', (w * len(cols), h * len(rows)))
    for r, fn in enumerate(rows):
        for c, (mood, k) in enumerate(cols):
            a = paint(w, h, ox, oy)
            fn(a, mood, k)
            out.paste(a.image(), (c * w, r * h))
    return out


def small(im, n=2):
    """Half as large, still hard-edged."""
    w, h = im.width // n, im.height // n
    a = im.split()[3].resize((w, h), Image.BOX)
    pre = Image.new('RGBA', im.size, (23, 18, 31, 255))
    pre.alpha_composite(im)
    out = pre.convert('RGB').resize((w, h), Image.BOX).quantize(28, Image.MEDIANCUT, dither=Image.NONE).convert('RGB').convert('RGBA')
    out.putalpha(a.point(lambda v: 255 if v > 96 else 0))
    return out


def main():
    look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else ''
    people = sheet(PEOPLE, MOODS, 52, 58, 2, 4, Small)
    pets = sheet(PETS, POSES, 42, 38, 1, 4)
    things, rects = [], {}
    for name, fn, w, h, (ax, ay) in THINGS:
        a = Art(w + 12, h + 12, 6, 6)
        fn(a)
        im = a.image()
        box = im.getbbox()
        things.append((name, im.crop(box), ax + 6 - box[0], ay + 6 - box[1]))
    # rows of about the same height
    things.sort(key=lambda t: -t[1].height)
    x = y = tall = 0
    wide = 512
    for name, im, ax, ay in things:
        if x + im.width > wide:
            x, y, tall = 0, y + tall + 1, 0
        rects[name] = [x, y, im.width, im.height, ax, ay]
        x, tall = x + im.width + 1, max(tall, im.height)
    atlas = Image.new('RGBA', (wide, y + tall))
    for name, im, _, _ in things:
        atlas.paste(im, tuple(rects[name][:2]))
    statues = Image.new('RGBA', (97 * len(BOSSES), 78))
    for i, (_, fn) in enumerate(BOSSES):
        statues.paste(small(Q.draw(fn, 194, 156, (10, 12), 'move', 0.0)), (i * 97, 0))
    if look:
        for name, im, z in (('nguoi', people, 3), ('thu', pets, 4), ('do', atlas, 2), ('tuong', statues, 3)):
            big = Image.new('RGBA', (im.width * z, im.height * z), (74, 62, 72, 255))
            big.alpha_composite(im.resize(big.size, Image.NEAREST))
            big.convert('RGB').save(os.path.join(look, 'quan_' + name + '.png'))
        return
    entry = {'id': 'inn', 'name': 'Quán Trọ Miệng Hầm'}
    for key, im, w, h, anchor, extra in (
            ('nguoi', people, 52, 58, [26, 54], {'rowOrder': [f.__name__ for f in PEOPLE], 'colOrder': ['work0', 'work1', 'work2', 'work3', 'work4', 'work5', 'glad0', 'glad1', 'scared']}),
            ('thu', pets, 42, 38, [21, 35], {'rowOrder': [f.__name__ for f in PETS], 'colOrder': ['idle0', 'idle1', 'run0', 'run1', 'run2', 'run3', 'sit', 'glad']}),
            ('tuong', statues, 97, 78, [44, 73], {'rowOrder': ['tuong'], 'colOrder': [n for n, _ in BOSSES]}),
            ('do', atlas, atlas.width, atlas.height, [0, 0], {'rowOrder': ['do'], 'rects': rects})):
        file = 'quan-tro-' + key + '.png'
        im.save(os.path.join(OUT, file), optimize=True)
        entry[key] = {'file': file, 'w': im.width, 'h': im.height, 'cols': im.width // w, 'rows': im.height // h, 'cellW': w, 'cellH': h, 'anchor': anchor, **extra}
        print(file, im.size, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB')
    path = os.path.join(OUT, 'manifest.json')
    with open(path, encoding='utf8') as f:
        text = f.read()
    data = json.loads(text)
    data['characters']['quantro'] = entry
    with open(path, 'w', encoding='utf8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        if text.endswith('\n'):
            f.write('\n')


if __name__ == '__main__':
    main()
