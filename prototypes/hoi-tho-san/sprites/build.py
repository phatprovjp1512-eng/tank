"""The people of the trips (Hội Thợ Săn): the woman at the desk, passengers, villagers, and the ones
who are up to no good. Writes chuyen-nguoi.png, chuyen-giac.png and chuyen-dau.png beside this file.
The game's own sheets are never touched; the manifest entry `chuyen` lives in ../game.patch.

    python3 -B prototypes/hoi-tho-san/sprites/build.py                   write the three sheets
    python3 -B prototypes/hoi-tho-san/sprites/build.py --look DIR        only big pictures to look at
    python3 -B prototypes/hoi-tho-san/sprites/build.py --manifest FILE   also put the entry into that manifest

nguoi (people), 56 x 62: idle0-1, walk0-3, work0-3, glad0-1, scared; three-quarter view, looking right.
giac (small foes) and dau (leaders): the twelve columns of the monsters.
Drawn from scratch for this game with the painter of the monsters (assets/art-src/quai/art.py).
"""
import importlib.util
import json
import os
import sys
from math import cos, pi, radians, sin

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
QUAI = os.path.abspath(os.path.join(HERE, '..', '..', '..', 'assets', 'art-src', 'quai'))
sys.path.insert(0, QUAI)
from PIL import Image  # noqa: E402
from art import Art as Painter, Ramp  # noqa: E402

spec = importlib.util.spec_from_file_location('quai_build', os.path.join(QUAI, 'build.py'))
Q = importlib.util.module_from_spec(spec)
spec.loader.exec_module(Q)
OUT = HERE
WOOD, GOLD, IRON, STEEL, STRAW, HIDE, BONE = Q.WOOD, Q.GOLD, Q.IRON, Q.STEEL, Q.STRAW, Q.HIDE, Q.BONE
DARK = '#17121f'
FACE = Ramp('4a2220 8f4a3c c97f5c e8a878 f8cda0 ffe6c8')
TAN = Ramp('3b1b18 7a3f30 a5623f c98656 e4aa78 f6cda0')
WHITE = Ramp('34344c 6a6c8e a2a8c0 ced2de eef0f4 ffffff')
BLUE = Ramp('101a38 1f3565 33589a 4f85c4 83b6e2 c2e2f6')
NAVY = Ramp('0c1024 1a2346 2b3a6a 44588e 6f86b8 a6b8da')
TEAL = Ramp('0c2230 174a55 2a7474 45a08d 7fcaa6 c8eec4')
ROSE = Ramp('2a0f24 5c1f3e 96345a c9587c ea90a4 ffd0d2')
WINE = Ramp('1d0a1c 4a1430 7c2038 b0384a d8685e f4a886')
BROWN = Ramp('1a100e 3a241a 5e3c28 86583a ad7c52 d6a878')
GREY = Ramp('1c1a26 3a3a4a 5c5e70 868a9a b2b6c2 dcdee4')
SNOW = Ramp('5c5a70 8f8fa4 bcbccc dcdce6 f2f2f6 ffffff')
YELL = Ramp('4a2410 8c5018 cc8a24 f0bc40 fbdc78 fff4c0')
RED = Ramp('2a0a14 5e1422 9a2630 d0443c ec7a54 ffb88a')
LEAF = Ramp('14261f 28483a 3f6e46 63985a 94c078 cde6a8')
INKH = Ramp('0d0a16 1c1628 2e2640 463a58 6a5a7c 9688a8')   # black hair
BRNH = Ramp('1e0f0c 3c1f16 5e3322 824c30 a86c44 cf9464')
OAK = Ramp('1c110e 3a2318 5a3823 7d5232 a27046 c9955f')
PAPER = Ramp('5a4630 94784e c9ab74 e4cd9a f6e6bf fffbe6')
CAP = Ramp('100c18 221a2c 382c42 54445c 7a677e a894a6')


class Art(Painter):
    def dot(self, x, y, colour, w=1, h=1, only=None):
        super().dot(x, y, colour, max(1, round(w)), max(1, round(h)), only)


def walk(act, k, a=4.0):
    return a * sin(k * 2 * pi) if act == 'walk' else 0.0


class Body:
    """A person of about 43 pixels, feet at (0, 0), a little turned to the right."""

    def __init__(self, a, act, k, skin=FACE, pants=NAVY, shoe=HIDE, top=BLUE, tall=0.0, wide=1.0, legs=True, coat=0.0, head=1.0, lean=0.0):
        self.a, self.act, self.k, self.skin, self.top = a, act, k, skin, top
        self.x, self.g, self.wide = 26, 54, wide
        beat = {'idle': 0.7 * sin(k * 2 * pi), 'walk': -abs(1.5 * sin(k * 2 * pi)), 'glad': -2.2 * abs(sin(k * 2 * pi)), 'scared': 1.0, 'work': 0.5 * sin(k * 2 * pi)}
        self.y = beat.get(act, 0)
        self.lean = lean + (0.8 if act == 'walk' else 0)
        self.s = walk(act, k)
        self.hip = self.g - 11.5 - tall * 0.45
        self.neck = self.g - 25 - tall
        self.hy = self.neck - 8.4 * head
        self.hx = self.x + 0.8 + self.lean
        self.head = head
        if legs:
            for q, s, z in ((-1, -self.s, -6), (1, self.s, -4)):
                lift = max(0, s) * 0.35
                top_ = (self.x + q * 2.8 * wide, self.hip + self.y * 0.4, 2.9)
                a.limb([top_, (self.x + q * 3.0 * wide + s * 0.55, self.g - 5 - lift, 2.5), (self.x + q * 3.0 * wide + s, self.g - 3 - lift, 2.3)], pants, z=z, bias=-0.1 if q < 0 else 0)
                a.ball(self.x + q * 3.0 * wide + s + 0.9, self.g - 1.8 - lift, 3.2, 2.0, shoe, z=z + 3)
        # the trunk, wider at the shoulders; a coat runs further down and swings
        w, y, n, h = 6.4 * wide, self.y, self.neck, self.hip
        self.sh = n + 3.2 + y
        sway = self.s * 0.4
        if coat:
            a.poly([(self.x - w * 0.9, n + 6 + y), (self.x + w * 0.95, n + 6 + y), (self.x + w * 1.2 + sway, h + coat), (self.x - w * 1.25 + sway, h + coat)], top, z=0, lum=0.52, slope=(-0.03, -0.012))
        a.ball(self.x + self.lean * 0.5, (n + h) / 2 + 1 + y, w, (h - n) / 2 + 2.6, top, z=2, depth=5, line=not coat)

    def arm(self, side, hand, ramp=None, bare=False, z=8, r=2.4, elbow=0.0, hold=True):
        """side: -1 the far (left) arm, 1 the near one. hand: (dx, dy) from the shoulders' middle."""
        a, x = self.a, self.x + self.lean * 0.5
        sx, sy = x + side * 6.0 * self.wide, self.sh + 0.6
        hx, hy = x + hand[0], self.sh + hand[1]
        mx, my = (sx + hx) / 2 + side * elbow, (sy + hy) / 2 + abs(elbow) * 0.4
        a.limb([(sx, sy, r), (mx, my, r * 0.92), (hx, hy, r * 0.84)], ramp or self.top, z=z, bias=0.03 if side > 0 else -0.05)
        a.ball(hx, hy, 2.2, 2.1, self.skin, z=z + 3)
        return hx, hy

    def arms(self, ramp=None, z=8):
        """Where the arms go when they have nothing to do."""
        if self.act == 'glad':
            u = 1.5 * sin(self.k * 4 * pi)
            return self.arm(-1, (-11, -9 + u), ramp, z=z), self.arm(1, (11.5, -9 - u), ramp, z=z)
        if self.act == 'scared':
            return self.arm(-1, (-7.4, -6), ramp, z=26, elbow=2), self.arm(1, (9, -6), ramp, z=26, elbow=2)
        s = self.s * 0.9
        return self.arm(-1, (-8.6 + s * 0.6, 10), ramp, z=-1, elbow=1), self.arm(1, (8.6 - s * 0.6, 10), ramp, z=z, elbow=1)

    def face(self, brow=None, eye='#231a2c', cheek='#f09a86', beard=None, mouth=True, closed=False):
        a, x, y, act = self.a, self.hx, self.hy + self.y, self.act
        a.ball(x - 0.4, y, 8.4 * self.head, 7.8 * self.head, self.skin, z=16, depth=7)
        a.ball(x - 7.2 * self.head, y + 1.6, 1.7, 2.2, self.skin, z=22, bias=-0.08)
        ex, ey = (x - 2.0, x + 4.0), y + 0.8
        self.eyes = ex, ey
        blink = closed or act == 'idle' and self.k > 0.7
        for i, e in enumerate(ex):
            if act == 'glad':
                a.rows(e - 1, ey, ['.#.', '#.#'], {'#': eye})
            elif act == 'scared':
                a.dot(e - 1, ey - 2, '#ffffff', 3, 4); a.dot(e + (0 if i else 0), ey - 1, eye, 1, 2)
            elif blink:
                a.dot(e - 1, ey + 1, eye, 3, 1)
            else:
                a.dot(e - (1 if i == 0 else 0), ey - 1, eye, 2, 4); a.dot(e - (1 if i == 0 else 0), ey - 1, '#ffffff', 1, 1)
            if brow:
                a.dot(e - 1, ey - 4 - (1 if act in ('glad', 'scared') else 0), brow, 3, 1)
        if cheek:
            a.dot(x - 4, y + 4, cheek, 2, 1); a.dot(x + 5.6, y + 4, cheek, 1.6, 1)
        if mouth:
            if act == 'glad':
                a.rows(x + 0.6, y + 4, ['####', '.rr.'], {'#': DARK, 'r': '#d8605a'})
            elif act == 'scared':
                a.dot(x + 1.4, y + 4, DARK, 2, 3)
            else:
                a.dot(x + 1.2, y + 5, '#7a3a34', 2, 1)
        return x, y


# ---- People -----------------------------------------------------------------------------------------
def man(a, act, k):
    """Cô Mận at the desk of the guild: round glasses, a pencil in her bun, a list for everything."""
    b = Body(a, act, k, pants=ROSE, shoe=BROWN, top=WHITE, coat=4)
    x, y = b.x + b.lean * 0.5, b.y
    h = b.hip
    a.poly([(x - 6.4, h - 2 + y * 0.5), (x + 6.6, h - 2 + y * 0.5), (x + 9 + b.s * 0.4, h + 7), (x - 8.8 + b.s * 0.4, h + 7)], ROSE, z=5, lum=0.6, slope=(-0.03, -0.02))
    a.poly([(x - 6, b.sh), (x - 1.6, b.sh), (x - 0.2, h - 1 + y), (x - 6.4, h - 1 + y)], TEAL, z=9, lum=0.6, slope=(-0.03, -0.02))
    a.poly([(x + 2.6, b.sh), (x + 6.4, b.sh), (x + 6.8, h - 1 + y), (x + 0.8, h - 1 + y)], TEAL, z=9, lum=0.5, slope=(-0.03, -0.02))
    a.dot(x + 0, b.sh + 1, ROSE.c[3], 2, 2); a.dot(x - 2, b.sh, ROSE.c[4], 2, 2); a.dot(x + 2, b.sh, ROSE.c[2], 2, 2)
    if act in ('work', 'idle'):
        w = 1.6 * sin(k * 2 * pi) if act == 'work' else 0
        bx, by = x + 2, b.sh + 5.5
        a.poly([(bx - 5, by), (bx + 6, by - 1.4), (bx + 7, by + 6.4), (bx - 4, by + 8)], OAK, z=16, lum=0.55)
        a.poly([(bx - 4, by + 1), (bx + 5, by - 0.4), (bx + 5.8, by + 5.4), (bx - 3.2, by + 6.8)], PAPER, z=18, lum=0.86, line=False)
        for i in range(3):
            a.dot(bx - 2.4, by + 2 + i * 1.7, '#7a6a72', 5 - i, 1)
        b.arm(-1, (-4, 10), WHITE, z=14, elbow=3)
        hx, hy = b.arm(1, (7 + w, 7.4 + abs(w) * 0.4), WHITE, z=20, elbow=3)
        a.limb([(hx - 2, hy + 1.6, 0.7), (hx + 3, hy - 4.6, 0.7)], YELL, z=30); a.dot(hx + 3, hy - 5, ROSE.c[4], 1, 1)
    else:
        b.arms(WHITE)
    # hair: a soft fringe, a bun with a plum blossom, a pencil through it
    hx, hy = b.hx, b.hy + y
    a.ball(hx - 5.6, hy - 9.4, 5, 4.4, INKH, z=10, gloss=0.2)
    a.limb([(hx - 11, hy - 12.6, 0.8), (hx - 1, hy - 7.6, 0.8)], YELL, z=22)
    a.ball(hx - 1.2, hy - 0.8, 9.8, 9.2, INKH, z=8, depth=5)
    b.face(brow=INKH.c[1])
    a.ball(hx - 0.6, hy - 4.4, 9.4, 6.0, INKH, z=24, bottom=hy - 2.6, gloss=0.2)
    a.poly([(hx - 9.4, hy - 4), (hx - 5, hy - 4), (hx - 6.2, hy + 4), (hx - 8.8, hy + 6)], INKH, z=26, lum=0.36)
    a.poly([(hx + 1, hy - 4.6), (hx + 8.6, hy - 4), (hx + 7, hy - 0.8)], INKH, z=26, lum=0.5)
    a.dot(hx - 3, hy - 8, INKH.c[4], 4, 1)
    for dx, dy in ((0, -1), (1, 0), (0, 1), (-1, 0)):
        a.dot(hx - 9 + dx * 1.6, hy - 6 + dy * 1.6, '#ff9ab0', 2, 2)
    a.dot(hx - 9, hy - 6, '#ffe27a', 2, 2)
    if act != 'scared':
        (e0, e1), ey = b.eyes
        for e in (e0 - 1, e1 - 0):
            a.rows(e - 1, ey - 2, ['.###.', '#...#', '#...#', '#...#', '.###.'], {'#': '#c98a3a'})
        a.dot(e0 + 3, ey, '#c98a3a', 1, 1)


def chutu(a, act, k):
    """Chú Tư, who drives the cart: a checked scarf, bare arms, a moustache."""
    b = Body(a, act, k, skin=TAN, pants=BROWN, shoe=TAN, top=OAK, wide=1.08)
    x, y = b.x + b.lean * 0.5, b.y
    a.poly([(x - 1.6, b.sh), (x + 2.8, b.sh), (x + 1.6, b.hip + y), (x - 0.4, b.hip + y)], TAN, z=9, lum=0.66)
    a.dot(x - 6, b.hip - 1 + y, RED.c[3], 13, 2)
    if act == 'work':
        u = max(0, sin(k * 2 * pi))
        b.arm(-1, (-2, 9), TAN, z=14, elbow=2)
        hx, hy = b.arm(1, (11, 7 - 13 * u), TAN, z=20, elbow=1.5)
        a.limb([(hx, hy + 3, 0.9), (hx + 1, hy - 7, 0.9)], WOOD, z=26)
        a.poly([(hx - 3, hy - 10), (hx + 5.4, hy - 10), (hx + 5.4, hy - 5.6), (hx - 3, hy - 5.6)], IRON, z=30, lum=0.6, bevel=0.14)
    else:
        b.arms(TAN)
    hx, hy = b.hx, b.hy + y
    a.ball(hx - 1, hy - 0.6, 9.2, 8.6, INKH, z=8, depth=5)
    b.face(brow=INKH.c[1], cheek=TAN.c[2], mouth=act in ('glad', 'scared'))
    if act != 'scared':
        a.limb([(hx - 2, hy + 4.4, 1.1), (hx + 1.8, hy + 3.4, 1.4), (hx + 6, hy + 4.4, 1.0)], INKH, z=34)
    # the checked scarf round his head
    a.ball(hx - 0.6, hy - 4.6, 9.6, 5.8, WHITE, z=26, bottom=hy - 3.2)
    for i in range(-9, 9, 3):
        a.dot(hx + i, hy - 6, DARK, 1, 3); a.dot(hx + i + 1, hy - 8, DARK, 2, 1); a.dot(hx + i, hy - 4, DARK, 2, 1)
    a.limb([(hx - 8.4, hy - 4.4, 1.9), (hx - 13, hy - 1.6 + walk(act, k, 1), 1.4)], WHITE, z=20); a.dot(hx - 12, hy - 2, DARK, 2, 1)


def aoxam(a, act, k):
    """The gentleman in grey: you see a hat, a collar, and that he is in a hurry."""
    b = Body(a, act, k, pants=CAP, shoe=CAP, top=GREY, tall=3, coat=9)
    x, y = b.x + b.lean * 0.5, b.y
    a.dot(x + 1, b.sh + 1, GREY.c[1], 1, 20)
    for i in (4, 9, 14):
        a.dot(x + 3, b.sh + i, GOLD.c[4], 1, 1)
    if act == 'work':
        b.arm(-1, (-8, 10), z=-1, elbow=1)
        hx, hy = b.arm(1, (9, 1 + sin(k * 2 * pi)), z=14, elbow=3)
        a.ball(hx + 1, hy - 1, 2.8, 2.8, GOLD, z=22, gloss=0.6); a.dot(hx + 1, hy - 2, '#ffffff', 1, 2)
    else:
        b.arms()
    hx, hy = b.hx, b.hy + y
    b.face(cheek=None, mouth=False)
    # his face in the shade, the collar up to the nose
    a.poly([(hx - 9, hy + 2), (hx + 8.6, hy + 2.6), (hx + 7.6, hy + 9), (hx - 8.4, hy + 9)], GREY, z=30, lum=0.42, slope=(-0.02, 0), bevel=0.1)
    a.ball(hx - 0.4, hy - 5.6, 8.0, 7.2, CAP, z=32, bottom=hy - 4)
    a.ball(hx - 0.2, hy - 3.8, 13.4, 3.0, CAP, z=40, depth=2)
    a.dot(hx - 7, hy - 6, WINE.c[3], 15, 2)


def bacu(a, act, k):
    """The old lady with the knitting: small, round, and never in a panic."""
    b = Body(a, act, k, pants=NAVY, shoe=BROWN, top=ROSE, tall=-4, wide=1.12, coat=6)
    x, y = b.x + b.lean * 0.5, b.y
    a.poly([(x - 7.6, b.sh - 1), (x + 8, b.sh - 1), (x + 9.4, b.sh + 6), (x + 1, b.sh + 9), (x - 9, b.sh + 6)], SNOW, z=8, lum=0.6, slope=(-0.02, -0.02))
    for i in range(-6, 8, 3):
        a.dot(x + i, b.sh + 4 - abs(i) * 0.2, ROSE.c[4], 1, 1)
    if act in ('work', 'idle', 'walk'):
        u = 1.6 * sin(k * 2 * pi) if act == 'work' else 0
        a.ball(x + 1, b.sh + 11, 5.4, 4.6, YELL, z=14, bias=0.02)
        for i in range(-3, 5, 2):
            a.dot(x + i, b.sh + 9, YELL.c[2], 1, 5)
        l = b.arm(-1, (-3.4, 8 + u * 0.5), z=16, elbow=2.4); r = b.arm(1, (6, 8 - u * 0.5), z=18, elbow=2.4)
        a.limb([(l[0] - 1, l[1] + 1, 0.6), (l[0] + 8, l[1] - 5 + u, 0.6)], STEEL, z=30); a.limb([(r[0] + 1, r[1] + 1, 0.6), (r[0] - 8, r[1] - 5 - u, 0.6)], STEEL, z=31)
    else:
        b.arms()
    hx, hy = b.hx, b.hy + y
    a.ball(hx - 2, hy - 10, 4.6, 4, SNOW, z=12)
    a.ball(hx - 1, hy - 1, 9.4, 8.6, SNOW, z=8, depth=5)
    b.face(brow=SNOW.c[1], closed=act == 'work')
    a.ball(hx - 0.6, hy - 4.8, 9.2, 5.4, SNOW, z=24, bottom=hy - 3.2)
    (e0, e1), ey = b.eyes
    if act != 'scared':
        for e in (e0 - 1, e1):
            a.rows(e - 1, ey - 1, ['####', '#..#', '####'], {'#': '#8a6a9a'})


def cauam(a, act, k):
    """The rich boy: silk, a cap with a bead, his nose in the air."""
    b = Body(a, act, k, pants=NAVY, shoe=CAP, top=YELL, tall=-2.4, coat=5)
    x, y = b.x + b.lean * 0.5, b.y
    a.dot(x + 1, b.sh, YELL.c[1], 1, 14)
    for px, py in ((-4, 4), (4, 7), (-3, 11), (5, 2)):
        a.rows(x + px - 1, b.sh + py, ['.#.', '###', '.#.'], {'#': RED.c[3]})
    a.dot(x - 6, b.sh - 1, GOLD.c[5], 13, 1)
    if act == 'work':
        b.arm(-1, (-7, 9), z=10, elbow=3); hx, hy = b.arm(1, (11, 0 + 2 * sin(k * 2 * pi)), z=14, elbow=1)
        a.ball(hx + 1, hy - 3, 2, 2, GOLD, z=20, gloss=0.6)
    else:
        b.arms()
    hx, hy = b.hx, b.hy + y
    a.ball(hx - 1, hy - 0.6, 9, 8.6, INKH, z=8, depth=5)
    b.face(brow=INKH.c[1])
    a.ball(hx - 0.6, hy - 3.8, 9.2, 4.6, INKH, z=24, bottom=hy - 3)
    a.ball(hx - 0.8, hy - 6.4, 8.6, 5.8, NAVY, z=28, bottom=hy - 4.4, gloss=0.2)
    a.dot(hx - 9, hy - 5, GOLD.c[4], 17, 1); a.ball(hx - 0.6, hy - 12.6, 1.8, 1.8, RED, z=34, gloss=0.5)
    a.dot(hx + 3, hy - 8, JADEC, 2, 2)


JADEC = '#6cbf98'


def nhaccong(a, act, k):
    """The musician with the moon lute."""
    b = Body(a, act, k, pants=CAP, shoe=BROWN, top=BLUE, tall=1, coat=5)
    x, y = b.x + b.lean * 0.5, b.y
    a.dot(x + 1, b.sh, WHITE.c[4], 2, 5); a.dot(x - 6, b.hip - 1 + y, WINE.c[3], 13, 2)
    if act in ('work', 'idle', 'walk'):
        u = 2.4 * sin(k * 4 * pi) if act == 'work' else 0
        a.limb([(x + 6, b.sh + 5, 1.1), (x + 16, b.sh - 4, 1.0)], OAK, z=16)
        a.dot(x + 15, b.sh - 7, GOLD.c[4], 3, 2)
        a.ball(x + 1.4, b.sh + 8.4, 6.6, 6.4, YELL, z=16, depth=2.5, bias=-0.08)
        a.ball(x + 1.4, b.sh + 8.4, 1.8, 1.8, OAK, z=22, bias=-0.2)
        for i in (-1, 1):
            a.dot(x + 1 + i, b.sh + 4, DARK, 1, 9)
        b.arm(-1, (-3 + u * 0.4, 9 + u * 0.7), z=22, elbow=3.4); b.arm(1, (12, 0), z=22, elbow=2)
    else:
        b.arms()
    hx, hy = b.hx, b.hy + y
    a.ball(hx - 1.4, hy + 0.6, 9.8, 9.6, BRNH, z=8, depth=5)
    b.face(brow=BRNH.c[1], closed=act == 'work')
    a.ball(hx - 0.6, hy - 4.4, 9.4, 6, BRNH, z=24, bottom=hy - 2.6, gloss=0.15)
    a.poly([(hx - 1, hy - 5), (hx + 8.8, hy - 4), (hx + 6, hy + 0.6)], BRNH, z=26, lum=0.6)
    a.ball(hx - 3, hy - 8.6, 8.4, 3.4, WINE, z=30, rot=-10); a.limb([(hx - 9, hy - 9, 0.9), (hx - 14, hy - 13, 0.6)], TEAL, z=34)


def thuypho(a, act, k):
    """The first mate: a white jacket, a cap with an anchor, a telescope."""
    b = Body(a, act, k, pants=NAVY, shoe=CAP, top=WHITE, tall=2)
    x, y = b.x + b.lean * 0.5, b.y
    a.dot(x + 1, b.sh, NAVY.c[2], 1, 14)
    for i in (3, 7, 11):
        a.dot(x - 2, b.sh + i, GOLD.c[4], 1, 1); a.dot(x + 4, b.sh + i, GOLD.c[4], 1, 1)
    a.dot(x - 8, b.sh - 1, GOLD.c[4], 4, 1); a.dot(x + 5, b.sh - 1, GOLD.c[4], 4, 1); a.dot(x - 6, b.hip - 1 + y, NAVY.c[2], 13, 2)
    hx, hy = b.hx, b.hy + y
    if act == 'work':
        b.arm(-1, (-8, 10), z=-1, elbow=1)
        px, py = b.arm(1, (12, -8), z=30, elbow=1)
        a.limb([(hx + 5, hy + 1, 1.3), (px + 1, py - 1, 1.6), (px + 8, py - 2.4 + sin(k * 2 * pi), 2.1)], GOLD, z=40)
    else:
        b.arms()
    a.ball(hx - 1, hy - 0.4, 9, 8.4, BRNH, z=8, depth=5)
    b.face(brow=BRNH.c[1])
    a.ball(hx - 0.6, hy - 4, 9, 4, BRNH, z=22, bottom=hy - 3)
    a.ball(hx - 0.8, hy - 7.6, 9.8, 4.8, WHITE, z=28, gloss=0.1)
    a.poly([(hx - 9.4, hy - 6.4), (hx + 8.6, hy - 6.4), (hx + 8.6, hy - 3.8), (hx - 9.4, hy - 3.8)], NAVY, z=34, lum=0.5)
    a.poly([(hx + 1, hy - 4), (hx + 11, hy - 3.6), (hx + 9.6, hy - 2)], CAP, z=36, lum=0.4)
    a.rows(hx + 2, hy - 10, ['.#.', '###', '.#.', '###'], {'#': GOLD.c[3]})


def truonglang(a, act, k):
    """The village elder: a turban, a beard down to his belt, a crooked stick."""
    b = Body(a, act, k, skin=TAN, pants=WHITE, shoe=OAK, top=BROWN, tall=-1, coat=7)
    x, y = b.x + b.lean * 0.5, b.y
    a.dot(x + 1, b.sh + 2, BROWN.c[1], 1, 15)
    b.arm(-1, (-8, 10), z=-1, elbow=1) if act not in ('glad', 'scared') else b.arm(-1, (-11, -8) if act == 'glad' else (-7, -5), z=24)
    up = {'glad': -9, 'work': -2 + 2 * sin(k * 2 * pi)}.get(act, 0)
    hx1, hy1 = b.arm(1, (10.6, 6 + up), z=14, elbow=1.6)
    a.limb([(hx1 + 1, min(b.g - 1, hy1 + 22), 1.0), (hx1 + 1, hy1 - 10, 1.0), (hx1 + 4, hy1 - 14, 1.1), (hx1 + 6, hy1 - 11, 0.9)], WOOD, z=13)
    hx, hy = b.hx, b.hy + y
    b.face(brow=SNOW.c[4], cheek=TAN.c[2], mouth=False)
    a.poly([(hx - 5.6, hy + 3.4), (hx + 7, hy + 3.4), (hx + 6, hy + 10), (hx + 2, hy + 17 + walk(act, k, 1)), (hx - 2.4, hy + 11)], SNOW, z=30, lum=0.76, slope=(-0.02, -0.02))
    a.limb([(hx - 3, hy + 3.6, 1.2), (hx + 1.6, hy + 2.8, 1.2), (hx + 6.4, hy + 4, 1.0)], SNOW, z=36)
    for i in (-2, 1, 4):
        a.dot(hx + i, hy + 7, SNOW.c[2], 1, 5)
    for i, w in ((0, 9.2), (1, 8.6)):
        a.limb([(hx - w, hy - 3.6 - i * 3, 2.2), (hx - 0.4, hy - 5 - i * 3, 2.4), (hx + w - 0.8, hy - 3.6 - i * 3, 2.2)], WINE, z=26 + i * 2)
    a.ball(hx - 0.6, hy - 8.8, 6.8, 2.6, WINE, z=24)


def beti(a, act, k):
    """Bé Tí: seven years old, two tufts of hair, and a kite."""
    b = Body(a, act, k, pants=NAVY, shoe=FACE, top=YELL, tall=-8, wide=0.86, head=0.98)
    x, y = b.x + b.lean * 0.5, b.y
    a.dot(x - 4, b.sh + 2, RED.c[3], 9, 1); a.dot(x - 4, b.sh + 5, RED.c[3], 9, 1)
    if act in ('work',):
        b.arm(-1, (-7, -6 + 2 * sin(k * 2 * pi)), z=10); b.arm(1, (9, -7 - 2 * sin(k * 2 * pi)), z=10)
    else:
        if act in ('glad', 'scared'):
            b.arms()
        else:
            s = b.s * 0.7
            b.arm(-1, (-7 + s, 6), z=-1); b.arm(1, (7.4 - s, 6), z=10)
    hx, hy = b.hx, b.hy + y
    for q in (-1, 1):
        a.ball(hx - 0.6 + q * 6.4, hy - 9.4, 3.2, 3.0, INKH, z=14, gloss=0.2); a.dot(hx - 1 + q * 5.4, hy - 7, RED.c[4], 2, 2)
    a.ball(hx - 0.8, hy - 0.8, 8.8, 8.2, INKH, z=8, depth=5)
    b.face()
    a.ball(hx - 0.6, hy - 4.6, 8.8, 5, INKH, z=24, bottom=hy - 3.4, gloss=0.2)
    a.poly([(hx - 2, hy - 4), (hx + 4, hy - 4), (hx + 1, hy - 1.6)], INKH, z=26, lum=0.5)


def baho(a, act, k):
    """The richest man of the district: a belly in brocade, a very small moustache."""
    b = Body(a, act, k, pants=CAP, shoe=CAP, top=WINE, tall=0, wide=1.5, coat=7)
    x, y = b.x + b.lean * 0.5, b.y
    a.ball(x + 1.5, b.sh + 9, 10.6, 8.6, WINE, z=6, depth=6, bias=0.05)
    for px, py in ((-6, 4), (1, 6), (7, 5), (-3, 11), (5, 12), (-8, 13)):
        a.rows(x + px - 1, b.sh + py, ['.##.', '#..#', '.##.'], {'#': GOLD.c[3]})
    for q in range(20, 161, 20):
        a.dot(x + 1 + 6 * cos(radians(q)), b.sh + 0.5 + 4.4 * sin(radians(q)), GOLD.c[4], 2, 2)
    if act in ('glad', 'scared'):
        b.arms()
    else:
        u = sin(k * 2 * pi) if act == 'work' else 0
        b.arm(-1, (-12, 9), z=-1, elbow=2); hx1, hy1 = b.arm(1, (13, 7 + 2 * u), z=16, elbow=2)
        a.ball(hx1 + 1, hy1 + 3, 4, 4.2, YELL, z=22); a.dot(hx1 - 1, hy1 + 0, RED.c[2], 5, 1); a.dot(hx1, hy1 + 3, GOLD.c[1], 3, 3)
    hx, hy = b.hx, b.hy + y
    b.face(brow=INKH.c[1], mouth=act in ('glad', 'scared'))
    a.ball(hx + 1, hy + 6, 6.4, 3.4, FACE, z=20, bias=0.02)
    if act not in ('glad', 'scared'):
        a.dot(hx - 2, hy + 3, INKH.c[1], 3, 1); a.dot(hx + 4, hy + 3, INKH.c[1], 3, 1); a.dot(hx - 3, hy + 4, INKH.c[1], 1, 2); a.dot(hx + 7, hy + 4, INKH.c[1], 1, 2); a.dot(hx + 1, hy + 5, '#7a3a34', 2, 1)
    for i, w in ((0, 9), (1, 9), (2, 8)):
        a.limb([(hx - w, hy - 3.8 - i * 2.6, 1.9), (hx - 0.4, hy - 4.8 - i * 2.6, 2.0), (hx + w - 0.8, hy - 3.8 - i * 2.6, 1.9)], NAVY, z=26 + i * 2)
    a.dot(hx, hy - 7, GOLD.c[4], 3, 3); a.dot(hx + 1, hy - 6, RED.c[3], 1, 1)


def phicong(a, act, k):
    """The pilot: a leather cap, goggles, a scarf that is always in the wind."""
    b = Body(a, act, k, pants=NAVY, shoe=HIDE, top=BROWN, tall=1.6)
    x, y = b.x + b.lean * 0.5, b.y
    a.dot(x + 1, b.sh + 2, GOLD.c[3], 1, 12); a.ball(x, b.sh + 0.4, 7.4, 2.8, PAPER, z=12)
    f = 2 * sin(k * 2 * pi)
    a.limb([(x - 5, b.sh, 2.2), (x - 11, b.sh + 1 + f, 1.9), (x - 16, b.sh - 1 - f, 1.4)], RED, z=11)
    if act == 'work':
        b.arm(-1, (-8, 10), z=-1, elbow=1); b.arm(1, (9.4, -8 + sin(k * 2 * pi)), z=30, elbow=4)
    else:
        b.arms()
    hx, hy = b.hx, b.hy + y
    a.ball(hx - 1, hy - 0.6, 9.6, 9, HIDE, z=8, depth=5)
    b.face(brow=BRNH.c[1])
    a.ball(hx - 0.8, hy - 4.6, 9.4, 6.4, HIDE, z=24, bottom=hy - 3, gloss=0.2)
    a.poly([(hx - 9.6, hy - 4), (hx - 5, hy - 4), (hx - 5.6, hy + 5), (hx - 8.6, hy + 7)], HIDE, z=26, lum=0.45)
    a.dot(hx - 9, hy - 5, DARK, 18, 1)
    for q in (-2.4, 4.6):
        a.ball(hx + q, hy - 6.4, 3.4, 3, GOLD, z=34, bias=-0.1); a.ball(hx + q, hy - 6.4, 2.2, 1.8, Q.CRYS, z=40, gloss=0.5)


PEOPLE = [man, chutu, aoxam, bacu, cauam, nhaccong, thuypho, truonglang, beti, baho, phicong]
POSES = [('idle', 0.0), ('idle', 0.5), ('walk', 0.0), ('walk', 0.25), ('walk', 0.5), ('walk', 0.75), ('work', 0.0), ('work', 0.25), ('work', 0.5), ('work', 0.75), ('glad', 0.12), ('glad', 0.3), ('scared', 0.0)]


# ---- The ones who are up to no good ------------------------------------------------------------------
class Foe(Body):
    """The same body with the poses of a monster: move, wind (k: how far drawn back), strike, stun."""

    def __init__(self, a, act, k, **o):
        self.pose, self.q = act, k
        lean = {'wind': -2.4 * k, 'strike': 3.4 if k else 2.6, 'stun': -1}.get(act, 0)
        super().__init__(a, 'walk' if act == 'move' else 'idle', k if act == 'move' else 0.0, lean=lean, **o)
        if act == 'wind':
            self.y += 1.4 * k
        if act == 'stun':
            self.y += 1.6

    def face(self, **o):
        a = self.a
        if self.pose != 'stun':
            x, y = super().face(**{'mouth': False, 'cheek': None, **o})
            (e0, e1), ey = self.eyes
            # a frown, and teeth when the blow falls
            brow = o.get('brow') or DARK
            a.dot(e0 - 2, ey - 3, brow, 2, 1); a.dot(e0, ey - 2, brow, 2, 1); a.dot(e1 - 1, ey - 2, brow, 2, 1); a.dot(e1 + 1, ey - 3, brow, 2, 1)
            if o.get('mouth', True):
                if self.pose == 'strike':
                    a.rows(x - 0.4, y + 4, ['####', 'wwww', '####'], {'#': DARK, 'w': '#ffffff'})
                else:
                    a.dot(x + 0.6, y + 5, DARK, 3, 1)
            return x, y
        self.act = 'none'
        x, y = super().face(**{'mouth': False, 'cheek': None, **o, 'eye': self.skin.c[4]})
        (e0, e1), ey = self.eyes
        for e in (e0, e1):
            a.rows(e - 1, ey - 1, ['#.#', '.#.', '#.#'], {'#': DARK})
        a.dot(x + 1, y + 4, DARK, 2, 2)
        for i in range(3):
            t = i / 3 * 2 * pi + 0.4
            sx, sy = x + 10 * cos(t), y - 15 + 3 * sin(t)
            a.rows(sx - 1, sy - 1, ['.#.', '#o#', '.#.'], {'#': '#f7d76d', 'o': '#ffffff'})
        return x, y

    def swing(self, far=(-8.6, 10), up=(-4, -11), out=(13, 3)):
        """Where the weapon hand is: hanging, drawn back over the shoulder, thrown forward."""
        if self.pose == 'wind':
            q = self.q
            return 9 + (up[0] - 9) * q, 5 + (up[1] - 5) * q
        if self.pose == 'strike':
            return out if self.q else (out[0] - 3, out[1] - 6)
        if self.pose == 'stun':
            return 9, 9
        s = self.s * 0.7
        return 9 - s * 0.5, 6 + abs(s) * 0.2


def blade(a, x, y, ang, n, ramp=STEEL, wide=2.2, curve=0.0, z=30, guard=GOLD):
    """A sword from the hand at (x, y); ang in degrees, 0 = right, -90 = up."""
    pts = []
    for i in range(7):
        u = i / 6
        t = radians(ang + curve * u)
        r = 3 + n * u
        pts.append((x + r * cos(t), y + r * sin(t), wide * (1 - 0.62 * u ** 2)))
    a.limb(pts, ramp, z=z, gloss=0.5)
    t = radians(ang)
    a.limb([(x + 2.4 * cos(t) - 2.6 * sin(t), y + 2.4 * sin(t) + 2.6 * cos(t), 0.9), (x + 2.4 * cos(t) + 2.6 * sin(t), y + 2.4 * sin(t) - 2.6 * cos(t), 0.9)], guard, z=z + 4)


def sword_angle(b, rest=-62, up=-150, out=18):
    if b.pose == 'wind':
        return rest + (up - rest) * b.q
    if b.pose == 'strike':
        return out if b.q else out - 50
    return rest if b.pose == 'move' else 38


def shirt(a, b, light, dark, step=3):
    """Stripes on the shirt."""
    body = a.mat == a._ramp(light)
    for j in range(0, 18, step):
        a.dot(b.x - 10, b.sh - 2 + j, dark, 22, 1, only=body)


def bandana(a, b, ramp, spots=None):
    hx, hy = b.hx, b.hy + b.y
    a.ball(hx - 0.6, hy - 4.2, 9.2, 6.0, ramp, z=26, bottom=hy - 2.6, gloss=0.2)
    a.limb([(hx - 8, hy - 3.6, 2.0), (hx - 12.6, hy - 1 + 0.4 * b.s, 1.6), (hx - 14, hy + 3 + 0.5 * b.s, 1.0)], ramp, z=20)
    if spots:
        for i, j in ((-5, -8), (-1, -9), (3, -8), (-3, -5), (1, -5), (6, -5)):
            a.dot(hx + i, hy + j, spots, 1, 1)


def haitac(a, act, k):
    """A pirate with a cutlass."""
    b = Foe(a, act, k, skin=TAN, pants=BROWN, shoe=CAP, top=WHITE)
    shirt(a, b, WHITE, NAVY.c[3])
    a.dot(b.x - 6, b.hip - 1 + b.y, RED.c[3], 13, 3)
    b.arm(-1, (-9, 7) if act != 'strike' else (-10, 3), z=-1, elbow=1)
    hx, hy = b.arm(1, b.swing(), z=16, elbow=1.4)
    blade(a, hx, hy, sword_angle(b), 14, curve=22 if act != 'wind' else -18, wide=2.5)
    b.face(brow=INKH.c[1])
    a.dot(b.hx + 5, b.hy + b.y + 5, INKH.c[2], 2, 1)
    bandana(a, b, RED, '#ffd9b0')


def haisung(a, act, k):
    """A pirate with a long musket and a three-cornered hat."""
    b = Foe(a, act, k, skin=FACE, pants=WHITE, shoe=CAP, top=NAVY, coat=6)
    a.dot(b.x + 1, b.sh, GOLD.c[4], 1, 13); a.poly([(b.x - 6, b.sh), (b.x - 3, b.sh - 1), (b.x + 6, b.hip + b.y - 2), (b.x + 3, b.hip + b.y)], BROWN, z=9, lum=0.6)
    if act == 'move' or act == 'stun':
        l = b.arm(-1, (-3, 8), z=18, elbow=2); r = b.arm(1, (8, 4), z=20, elbow=2)
        ang = -38 if act == 'move' else 20
    else:
        kick = -2.4 if act == 'strike' and k else 0
        l = b.arm(1, (12 + kick, 1.6), z=22, elbow=1); r = b.arm(-1, (0 + kick, 3), z=18, elbow=2)
        ang = -3
    mx, my = (l[0] + r[0]) / 2, (l[1] + r[1]) / 2 - 0.6
    c, s = cos(radians(ang)), sin(radians(ang))
    a.limb([(mx - 13 * c, my - 13 * s + 2.4, 2.3), (mx - 5 * c, my - 5 * s, 1.6), (mx + 9 * c, my + 9 * s, 1.3)], OAK, z=26)
    a.limb([(mx - 4 * c, my - 4 * s - 1.2, 0.9), (mx + 17 * c, my + 17 * s - 1.2, 0.9)], STEEL, z=30, gloss=0.4)
    if act == 'strike' and k == 0:
        fx, fy = mx + 21 * c, my - 1.2
        a.ball(fx, fy, 4.4, 3.4, Q.HOT, z=40, bias=0.4); a.ball(fx + 1, fy, 2, 1.6, Q.SHINE, z=46, line=False)
    b.face(brow=BRNH.c[1])
    hx, hy = b.hx, b.hy + b.y
    a.ball(hx - 1, hy - 0.4, 9.2, 8.6, BRNH, z=8, depth=5)
    a.poly([(hx - 13, hy - 7), (hx - 7, hy - 11.6), (hx + 1, hy - 13.4), (hx + 8, hy - 11), (hx + 13, hy - 6), (hx + 5, hy - 3.4), (hx - 6, hy - 3.4)], CAP, z=32, lum=0.62, slope=(-0.012, -0.03), bevel=0.12)
    a.limb([(hx - 12, hy - 6.6, 0.7), (hx - 5, hy - 4, 0.7), (hx + 5, hy - 4, 0.7), (hx + 12, hy - 6, 0.7)], GOLD, z=38)
    a.rows(hx - 1, hy - 10, ['.##.', '####', '.##.', '#..#'], {'#': '#eeeef4'})


def haipao(a, act, k):
    """A stout pirate with an armful of powder kegs."""
    b = Foe(a, act, k, skin=TAN, pants=NAVY, shoe=CAP, top=TAN, wide=1.34)
    x, y = b.x + b.lean * 0.5, b.y
    a.poly([(x - 9, b.sh - 1), (x - 3, b.sh - 1), (x - 2, b.hip + y), (x - 9, b.hip + y)], RED, z=9, lum=0.55); a.poly([(x + 4, b.sh - 1), (x + 9, b.sh - 1), (x + 9.6, b.hip + y), (x + 4, b.hip + y)], RED, z=9, lum=0.5)
    a.dot(x - 9, b.hip - 1 + y, OAK.c[1], 19, 3); a.dot(x + 1, b.hip - 1 + y, GOLD.c[4], 3, 3)
    if act == 'wind':
        p = b.arm(1, (6 - 7 * k, 3 - 15 * k), TAN, z=22, r=2.9); b.arm(-1, (-5, 3 - 14 * k), TAN, z=-1, r=2.9); keg = (p[0] - 3, p[1] - 4)
    elif act == 'strike':
        b.arm(1, (14, -1), TAN, z=22, r=2.9); b.arm(-1, (-10, 4), TAN, z=-1, r=2.9); keg = None
    else:
        b.arm(1, (7, 11), TAN, z=26, elbow=2.8, r=2.9); b.arm(-1, (-3, 11.4), TAN, z=26, elbow=2.8, r=2.9); keg = (x + 2, b.sh + 5)
    if keg:
        kx, ky = keg
        a.ball(kx, ky, 6.8, 5.6, WOOD, z=30, depth=3, bias=0.1); a.dot(kx - 5, ky - 2.6, IRON.c[4], 11, 1); a.dot(kx - 5, ky + 2.6, IRON.c[3], 11, 1)
        a.rows(kx - 1, ky - 1, ['.#.', '###'], {'#': '#ffcf5a'}); a.limb([(kx + 2, ky - 5, 0.6), (kx + 5, ky - 9, 0.6)], PAPER, z=30); a.dot(kx + 5, ky - 11, '#ff8a2a', 2, 2); a.dot(kx + 5, ky - 11, '#fff2b0', 1, 1)
    b.face(brow=INKH.c[1], mouth=False)
    hx, hy = b.hx, b.hy + y
    a.poly([(hx - 6, hy + 2.6), (hx + 7.6, hy + 2.6), (hx + 6, hy + 9), (hx + 1, hy + 11), (hx - 4, hy + 8)], INKH, z=30, lum=0.5, slope=(-0.02, -0.02))
    if act == 'strike':
        a.dot(hx, hy + 5, '#ffffff', 4, 1)
    bandana(a, b, NAVY)
    a.dot(hx - 8, hy + 3, GOLD.c[4], 2, 2)


def cuop(a, act, k):
    """A highwayman: a scarf over his nose and a club."""
    b = Foe(a, act, k, skin=FACE, pants=CAP, shoe=BROWN, top=LEAF, coat=3)
    x, y = b.x + b.lean * 0.5, b.y
    a.poly([(x - 6.4, b.sh + 2), (x - 3.6, b.sh), (x + 6.8, b.hip + y - 3), (x + 5, b.hip + y)], HIDE, z=9, lum=0.55)
    b.arm(-1, (-9, 7), z=-1, elbow=1)
    hx1, hy1 = b.arm(1, b.swing(up=(-3, -10), out=(14, 0)), z=16, elbow=1.4)
    t = radians(sword_angle(b, -58, -140, 4))
    a.limb([(hx1 - 3 * cos(t), hy1 - 3 * sin(t), 1.3), (hx1 + 8 * cos(t), hy1 + 8 * sin(t), 2.0), (hx1 + 15 * cos(t), hy1 + 15 * sin(t), 3.3)], WOOD, z=14 if act == 'wind' else 30)
    for r, o in ((10, 2.6), (14, -2.8), (16, 2.4)):
        a.dot(hx1 + r * cos(t) - o * sin(t), hy1 + r * sin(t) + o * cos(t), STEEL.c[5], 2, 2)
    b.face(brow=INKH.c[1], mouth=False)
    hx, hy = b.hx, b.hy + y
    a.ball(hx - 1, hy - 0.6, 9, 8.6, INKH, z=8, depth=5)
    a.poly([(hx - 8.4, hy + 2), (hx + 8, hy + 2), (hx + 5.6, hy + 9), (hx + 1, hy + 11), (hx - 5, hy + 8)], RED, z=30, lum=0.56, slope=(-0.02, -0.015), bevel=0.08)
    a.limb([(hx - 8, hy + 3, 1.6), (hx - 13, hy + 5 + 0.5 * b.s, 1.2)], RED, z=20)
    a.ball(hx - 0.6, hy - 4.6, 9, 5.4, INKH, z=24, bottom=hy - 3.2)
    # a conical hat that has seen better days
    a.poly([(hx - 14, hy - 4), (hx - 0.4, hy - 13), (hx + 13, hy - 4), (hx + 7, hy - 2.6), (hx + 4, hy - 4), (hx, hy - 2.4), (hx - 8, hy - 2.6)], STRAW, z=36, lum=0.62, slope=(-0.018, -0.01))
    for i, w in enumerate((10, 6, 3)):
        for px in range(-w, w + 1, 3):
            a.dot(hx - 0.4 + px, hy - 5 - i * 2.6, STRAW.c[2], 2, 1)


def cuopna(a, act, k):
    """A highwayman with a slingshot: thin, a hood, a bag of stones."""
    b = Foe(a, act, k, skin=FACE, pants=BROWN, shoe=HIDE, top=OAK, wide=0.92, tall=1)
    x, y = b.x + b.lean * 0.5, b.y
    a.ball(x - 6, b.hip - 1 + y, 3.6, 3.8, HIDE, z=12); a.dot(x - 6, b.hip - 4 + y, STRAW.c[4], 13, 1)
    pull = k * 9 if act == 'wind' else 0
    front = b.arm(1, (12, -1) if act in ('wind', 'strike') else (9, 5), z=18, elbow=1)
    back = b.arm(-1, (9 - pull, 0) if act in ('wind', 'strike') else (-8, 9), z=20 if act in ('wind', 'strike') else -1, elbow=2)
    fx, fy = front
    a.limb([(fx, fy + 4, 1.1), (fx, fy - 2, 1.1)], WOOD, z=28); a.limb([(fx, fy - 2, 1.0), (fx - 2.6, fy - 6, 0.9)], WOOD, z=28); a.limb([(fx, fy - 2, 1.0), (fx + 2.6, fy - 6, 0.9)], WOOD, z=28)
    if act == 'wind':
        a.limb([(fx - 2.4, fy - 6, 0.5), (back[0] + 1, back[1], 0.5)], RED, z=32); a.limb([(fx + 2.4, fy - 6, 0.5), (back[0] + 1, back[1], 0.5)], RED, z=32); a.ball(back[0] + 1, back[1] - 0.6, 1.9, 1.8, Q.STONE, z=40)
    else:
        a.limb([(fx - 2.4, fy - 6, 0.5), (fx, fy - 4, 0.5), (fx + 2.4, fy - 6, 0.5)], RED, z=32)
    b.face(brow=INKH.c[1], mouth=False)
    hx, hy = b.hx, b.hy + y
    a.poly([(hx - 8, hy + 2.4), (hx + 7.8, hy + 2.4), (hx + 5, hy + 8.4), (hx - 4, hy + 8.4)], CAP, z=30, lum=0.6, slope=(-0.02, 0))
    a.ball(hx - 1.4, hy - 1, 10, 9.8, LEAF, z=8, depth=5)
    a.ball(hx - 1, hy - 5, 9.4, 6, LEAF, z=26, bottom=hy - 3)
    a.limb([(hx - 6, hy - 8, 2.4), (hx - 12, hy - 7 + 0.4 * b.s, 1.2)], LEAF, z=22)


def thobat(a, act, k):
    """The slime catcher: a big net, thick gloves, jars on his back."""
    b = Foe(a, act, k, skin=FACE, pants=OAK, shoe=CAP, top=YELL, wide=1.1)
    x, y = b.x + b.lean * 0.5, b.y
    a.poly([(x - 5.4, b.sh + 1), (x + 6, b.sh + 1), (x + 7.6, b.hip + 5 + y), (x - 7, b.hip + 5 + y)], HIDE, z=9, lum=0.6, slope=(-0.02, -0.02), bevel=0.08)
    a.ball(x - 9, b.sh + 4, 4.4, 5.6, Q.SLIME, z=-8, gloss=0.6); a.dot(x - 12, b.sh - 2, OAK.c[4], 6, 2)
    b.skin = OAK
    b.arm(-1, (-2, 6) if act in ('move', 'stun') else (4, -1), z=20, elbow=2, r=2.6)
    hx1, hy1 = b.arm(1, b.swing(up=(-1, -10), out=(7, 2)), z=22, elbow=1.4, r=2.6)
    b.skin = FACE
    t = radians(sword_angle(b, -66, -128, 14) if act != 'stun' else 28)
    a.limb([(hx1 - 7 * cos(t), hy1 - 7 * sin(t), 1.1), (hx1 + 13 * cos(t), hy1 + 13 * sin(t), 1.1)], WOOD, z=18)
    nx, ny = hx1 + 17 * cos(t), hy1 + 17 * sin(t)
    a.limb([(nx + 6 * cos(radians(q)), ny + 5 * sin(radians(q)), 1.0) for q in range(0, 361, 30)], IRON, z=32)
    for i in range(-4, 5, 2):
        for j in range(-4, 5, 2):
            if i * i / 25 + j * j / 17 < 1:
                a.dot(nx + i, ny + j, '#e8e8f0', 1, 1)
    b.face(brow=BRNH.c[1])
    hx, hy = b.hx, b.hy + y
    a.ball(hx - 1, hy - 0.4, 9, 8.6, BRNH, z=8, depth=5)
    a.ball(hx - 0.6, hy - 6, 8.2, 6.4, HIDE, z=28, bottom=hy - 4); a.ball(hx, hy - 3.8, 11.6, 2.4, HIDE, z=36, depth=2, bias=0.05)
    a.dot(hx - 8, hy - 6, Q.SLIME.c[4], 16, 1)


def linh(a, act, k):
    """A house guard: a small hat with a red tassel, a stave, a lantern at his belt."""
    b = Foe(a, act, k, skin=FACE, pants=WHITE, shoe=CAP, top=BLUE, coat=4)
    x, y = b.x + b.lean * 0.5, b.y
    a.ball(x + 1, b.sh + 6, 4.6, 4.8, SNOW, z=8, depth=3); a.rows(x - 1, b.sh + 4, ['#.#.#', '#####', '..#..', '#####'], {'#': RED.c[2]})
    a.dot(x - 6, b.hip - 1 + y, RED.c[3], 13, 2)
    reach = {'wind': -9 * k, 'strike': 5.5 if k else 2}.get(act, 0)
    if act in ('wind', 'strike'):
        b.arm(-1, (-3 + reach * 0.6, 5), z=24, elbow=2); b.arm(1, (8 + reach * 0.5, 4), z=26, elbow=1)
        py = b.sh + 4.4
        a.limb([(x - 13 + reach, py + 1, 1.2), (x + 24 + reach, py - 0.6, 1.2)], WOOD, z=22); a.limb([(x + 20 + reach, py - 0.6, 1.8), (x + 25 + reach, py - 0.8, 1.8)], IRON, z=26)
    else:
        b.arm(-1, (-8.6 + b.s * 0.5, 9), z=-1, elbow=1); hx1, hy1 = b.arm(1, (10, 5), z=24, elbow=1.4)
        tilt = 0 if act == 'move' else 6
        a.limb([(hx1 - tilt, b.g - 1, 1.2), (hx1 + tilt * 0.6, hy1 - 22, 1.2)], WOOD, z=20); a.limb([(hx1 + tilt * 0.5, hy1 - 19, 1.8), (hx1 + tilt * 0.6, hy1 - 23, 1.8)], IRON, z=24)
    a.ball(x - 7.4, b.hip + 4 + y, 2.8, 3.4, YELL, z=14, bias=0.25); a.dot(x - 9, b.hip + y, DARK, 4, 1); a.dot(x - 9, b.hip + 7 + y, DARK, 4, 1)
    b.face(brow=INKH.c[1])
    hx, hy = b.hx, b.hy + y
    a.ball(hx - 1, hy - 0.4, 9, 8.6, INKH, z=8, depth=5)
    a.poly([(hx - 11.4, hy - 3.4), (hx - 0.4, hy - 11), (hx + 11, hy - 3.4), (hx - 0.4, hy - 2)], STRAW, z=32, lum=0.68, slope=(-0.02, 0))
    a.dot(hx - 10, hy - 4, GOLD.c[2], 20, 1); a.ball(hx - 0.4, hy - 11.6, 1.8, 1.6, GOLD, z=38, gloss=0.5)
    a.limb([(hx - 0.4, hy - 12, 1.2), (hx - 4, hy - 13.6, 1.4), (hx - 8, hy - 9 + 0.4 * b.s, 1.0)], RED, z=36)


FOES = [haitac, haisung, haipao, cuop, cuopna, thobat, linh]


class Big(Art):
    """The same painter, larger: shapes grow, the outline stays one pixel."""
    K = 1.72

    def __init__(self, w, h, ox=0, oy=0):
        super().__init__(w, h, ox, oy)
        self.X, self.Y = self.X / self.K, self.Y / self.K

    def dot(self, x, y, colour, w=1, h=1, only=None):
        k = self.K
        super().dot(x * k, y * k, colour, max(1, round(w * k)), max(1, round(h * k)), only)

    def rows(self, x, y, rows, key, flip=False):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in key:
                    x0, x1 = round((x + i) * self.K), round((x + i + 1) * self.K)
                    y0, y1 = round((y + j) * self.K), round((y + j + 1) * self.K)
                    Art.dot(self, x0, y0, key[ch], x1 - x0, y1 - y0)


def noc(a, act, k):
    """Thuyền Trưởng Cá Nóc: a captain as round as a barrel, spikes on his coat, a silver hook."""
    b = Foe(a, act, k, skin=FACE, pants=CAP, shoe=CAP, top=WINE, wide=1.75, tall=-1, coat=5)
    x, y = b.x + b.lean * 0.5, b.y
    puff = {'wind': 1 + 0.12 * k, 'strike': 0.96}.get(act, 1)
    a.ball(x + 1, b.sh + 6.6, 11.4 * puff, 9.2 * puff, WHITE, z=6, depth=7)
    body = a.mat == a._ramp(WHITE)
    for j in range(0, 20, 4):
        a.dot(x - 14, b.sh - 2 + j, NAVY.c[3], 30, 1.2, only=body)
    for q in (-1, 1):
        a.poly([(x + 1 + q * 7, b.sh - 3), (x + 1 + q * 12 * puff, b.sh + 2), (x + 1 + q * 13 * puff, b.hip + 7 + y), (x + 1 + q * 6, b.hip + 7 + y), (x + 1 + q * 9, b.sh + 6)], WINE, z=16, lum=0.56 if q < 0 else 0.46, slope=(-0.02, -0.01), bevel=0.06)
        for i in range(3):
            a.dot(x + 1 + q * 8.4 - 0.5, b.sh + 1 + i * 4.6, GOLD.c[4], 1.4, 1.4)
        # the spikes that gave him his name
        for i in range(3):
            px, py = x + 1 + q * (11.4 + i * 0.5) * puff, b.sh - 1 + i * 5
            a.poly([(px, py - 1.4), (px + q * 4.2, py - 1.4 - (1 - i) * 1.6), (px, py + 1.6)], BONE, z=22, lum=0.8)
    a.dot(x - 10, b.hip - 1 + y, OAK.c[1], 23, 2.4); a.rows(x - 1, b.hip - 2 + y, ['####', '#..#', '####'], {'#': GOLD.c[4]})
    # the hook, and the sword
    lx, ly = b.arm(-1, (-14, 7) if act != 'strike' else (-15, 1), WINE, z=18, elbow=2, r=3.2)
    a.limb([(lx, ly + 1, 1.0), (lx - 1.6, ly + 4, 0.9), (lx - 4, ly + 4.4, 0.8), (lx - 5, ly + 2, 0.7)], STEEL, z=30, gloss=0.5)
    hx1, hy1 = b.arm(1, tuple(v * 1.15 for v in b.swing(out=(13, 2))), WINE, z=26 if act != 'wind' else 8, elbow=2, r=3.2)
    a.dot(hx1 - 3, hy1 - 1.6, WHITE.c[4], 3, 2)
    blade(a, hx1, hy1, sword_angle(b, -64, -146, 14), 17, curve=24 if act != 'wind' else -16, wide=2.8, z=34)
    fx, fy = b.face(brow=BRNH.c[2])
    a.ball(fx - 1, fy + 0.4, 10, 9.6, BRNH, z=8, depth=5)
    a.ball(fx - 3, fy + 5.6, 3.4, 2.8, FACE, z=24, bias=0.06); a.ball(fx + 6, fy + 5.6, 3, 2.8, FACE, z=24, bias=0.06)
    # a moustache you could moor a boat to
    if act != 'stun':
        a.limb([(fx + 1.6, fy + 4, 1.5), (fx - 4, fy + 5, 1.7), (fx - 9, fy + 2, 0.8)], BRNH, z=36); a.limb([(fx + 1.6, fy + 4, 1.5), (fx + 7, fy + 5, 1.6), (fx + 11, fy + 1.6, 0.8)], BRNH, z=36)
    a.poly([(fx - 16, fy - 6), (fx - 9, fy - 13), (fx + 1, fy - 16), (fx + 10, fy - 12.6), (fx + 16, fy - 5), (fx + 6, fy - 3), (fx - 7, fy - 3)], CAP, z=40, lum=0.64, slope=(-0.012, -0.03), bevel=0.12)
    a.limb([(fx - 15, fy - 5.6, 0.8), (fx - 6, fy - 3.4, 0.8), (fx + 6, fy - 3.4, 0.8), (fx + 15, fy - 5, 0.8)], GOLD, z=46)
    a.rows(fx - 2, fy - 12, ['.####.', '##..##', '######', '.#..#.'], {'#': '#f4f0e4'})
    a.limb([(fx - 10, fy - 11, 1.6), (fx - 16, fy - 16, 1.8), (fx - 20, fy - 13 + 0.5 * b.s, 1.0)], RED, z=38)


def phonhi(a, act, k):
    """Phó Nhì Mắt Chột: long, lean and patient. One eye, two pistols in the sash, a straight sword."""
    b = Foe(a, act, k, skin=TAN, pants=GREY, shoe=CAP, top=NAVY, tall=5, wide=1.05, coat=9)
    x, y = b.x + b.lean * 0.5, b.y
    a.poly([(x - 2, b.sh), (x + 4, b.sh), (x + 2.6, b.hip + y), (x, b.hip + y)], WHITE, z=9, lum=0.7)
    a.dot(x - 6, b.hip - 3 + y, RED.c[3], 13, 3)
    for i in (-3, 3):
        a.limb([(x + i, b.hip - 1 + y, 1.1), (x + i + 2, b.hip - 5 + y, 1.0)], OAK, z=22); a.dot(x + i + 1, b.hip - 2 + y, GOLD.c[4], 1, 1)
    for i in range(4):
        a.dot(x - 5, b.sh + 2 + i * 3, GOLD.c[3], 1, 1); a.dot(x + 6, b.sh + 2 + i * 3, GOLD.c[3], 1, 1)
    b.arm(-1, (-10, 8) if act != 'strike' else (-12, 2), z=-1, elbow=1.6)
    hx1, hy1 = b.arm(1, b.swing(up=(-5, -10), out=(12, 0)), z=20, elbow=1.6)
    blade(a, hx1, hy1, sword_angle(b, -60, -150, 6), 19, wide=1.8, z=30)
    fx, fy = b.face(brow=INKH.c[1])
    a.ball(fx - 1.4, fy + 1, 9.8, 10, INKH, z=8, depth=5)
    if act != 'stun':
        a.rows(fx + 3, fy - 2, ['.###', '####', '###.'], {'#': DARK})
    a.limb([(fx - 8, fy - 5, 0.6), (fx + 5, fy - 0.6, 0.6)], CAP, z=34); a.dot(fx - 3, fy + 3, '#d8806a', 1, 3)
    a.poly([(fx + 0, fy + 6.4), (fx + 5, fy + 6.4), (fx + 3, fy + 11)], INKH, z=32, lum=0.5)
    a.ball(fx - 0.6, fy - 4.6, 9.4, 5.8, INKH, z=24, bottom=fy - 3); a.ball(fx - 0.4, fy - 7, 8, 6, NAVY, z=30, bottom=fy - 5)
    a.ball(fx, fy - 4.8, 13, 2.8, NAVY, z=40, depth=2, bias=0.03); a.dot(fx - 8, fy - 7, RED.c[3], 16, 1.6)
    a.limb([(fx - 6, fy - 8, 1.2), (fx - 12, fy - 14, 1.6), (fx - 16, fy - 11 + 0.5 * b.s, 0.8)], WHITE, z=38)


LEADERS = [noc, phonhi]
SHEETS = [
    ('nguoi', Art, 56, 62, (2, 4), PEOPLE, POSES, [n + str(i) for n, c in (('idle', 2), ('walk', 4), ('work', 4), ('glad', 2)) for i in range(c)] + ['scared']),
    ('giac', Art, 72, 64, (10, 4), FOES, Q.COLUMNS, None),
    ('dau', Big, 120, 108, (11, 7), LEADERS, Q.COLUMNS, None),
]
FOE_COLS = ['move0', 'move1', 'move2', 'move3', 'move4', 'move5', 'wind0', 'wind1', 'wind2', 'strike0', 'strike1', 'stun']


def main():
    look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else ''
    entry = {'id': 'trip', 'name': 'Người Trên Đường'}
    for key, paint, w, h, pad, kinds, cols, names in SHEETS:
        sheet = Image.new('RGBA', (w * len(cols), h * len(kinds)))
        for r, fn in enumerate(kinds):
            for c, (act, k) in enumerate(cols):
                a = paint(w, h, *pad)
                fn(a, act, k)
                sheet.paste(a.image(), (c * w, r * h))
        if look:
            z = 2 if key != 'dau' else 1
            big = Image.new('RGBA', (sheet.width * z, sheet.height * z), (74, 62, 72, 255))
            big.alpha_composite(sheet.resize(big.size, Image.NEAREST))
            big.convert('RGB').save(os.path.join(look, 'chuyen_' + key + '.png'))
            continue
        file = 'chuyen-' + key + '.png'
        sheet.save(os.path.join(OUT, file), optimize=True)
        k = getattr(paint, 'K', 1)
        entry[key] = {'file': file, 'w': sheet.width, 'h': sheet.height, 'cols': len(cols), 'rows': len(kinds), 'cellW': w, 'cellH': h,
                      'anchor': [round(26 * k) + pad[0], round(54 * k) + pad[1]], 'rowOrder': [f.__name__ for f in kinds], 'colOrder': names or FOE_COLS}
        print(file, sheet.size, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB', entry[key]['anchor'])
    if '--manifest' not in sys.argv:
        return
    path = sys.argv[sys.argv.index('--manifest') + 1]
    with open(path, encoding='utf8') as f:
        text = f.read()
    data = json.loads(text)
    data['characters']['chuyen'] = entry
    with open(path, 'w', encoding='utf8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        if text.endswith('\n'):
            f.write('\n')


if __name__ == '__main__':
    main()
