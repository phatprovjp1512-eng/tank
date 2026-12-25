"""What lives in the fog of the opening (prototypes/hoi-tho-san/truyen/chuyen-xe-trong-suong.md). Neither has eyes: they
hear. A Tieng Vong is a scrap of fog that has caught one sentence; Ke Nhai is every telephone nobody came back to."""
from math import cos, pi, sin

from brush import Brush, Ramp, spline
from foes import COLUMNS
from ks_quai import stars
from rig import *  # noqa: F401,F403
from rig import DARK, GOLD, SOOT, STEEL

FOG = Ramp('3c4a6a 6a86a8 98b8cc c4dee2 e6f4ee ffffff')
REDP = Ramp('3a0c18 7c1a26 b82c30 e24c3c fa8058 ffc09a')
CREAMP = Ramp('5a4238 94765a ccae82 ecd6a8 fbeecb ffffff')
TEALP = Ramp('123038 1f5a60 348a86 58b8a4 9adcc0 d8f8e0')
MUST = Ramp('4a2a14 8a5418 c88a28 eab646 fbdc7c fff4c0')
CORD = Ramp('1a1626 322c42 544c64 7c7488 aaa4b0 d8d4d8')
MOUTH = Ramp('1c0a18 38142a 5a2038 84304a b04a5e dc7c80')


def handset(b, x, y, rot=0, s=1.0, ramp=REDP):
    """A telephone's handset, lying: two cups and the grip between them."""
    b.spin(x, y, rot)
    b.put(b.limb([(x - 9 * s, y + 0.6 * s, 2.6 * s), (x, y - 2.6 * s, 2.3 * s), (x + 9 * s, y + 0.6 * s, 2.6 * s)]), ramp, 0.62, soft=1.4 * s, form=0.4, edge=1, cast=0.35)
    for q in (-1, 1):
        b.put(b.poly([(x + q * 12.6 * s, y - 0.6 * s), (x + q * 11.4 * s, y - 3.2 * s), (x + q * 7.4 * s, y - 2.8 * s), (x + q * 6.4 * s, y + 2 * s), (x + q * 6.8 * s, y + 4.6 * s), (x + q * 12.8 * s, y + 4.6 * s)]), ramp, 0.56, soft=1.4 * s, form=0.42, edge=1, cast=0.3)
        b.line([(x + q * 7.2 * s, y + 4.0 * s), (x + q * 12.2 * s, y + 4.0 * s)], 1.5 * s, '#2a0a14')
    b.line([(x - 5 * s, y - 3.4 * s), (x + 3 * s, y - 4.2 * s)], 1.0 * s, '#ffd8b8')
    b.spin()


def curl(b, a, z, n=6, r=2.4, w=1.7, colour='#2e283c', light='#8c849a'):
    """A coiled cord from a to z."""
    (x0, y0), (x1, y1) = a, z
    pts = []
    for i in range(n * 8 + 1):
        t = i / (n * 8)
        q = t * n * 2 * pi
        pts.append((x0 + (x1 - x0) * t + r * cos(q) * 0.8 * min(1, 6 * t, 6 * (1 - t)), y0 + (y1 - y0) * t + r * sin(q) * min(1, 6 * t, 6 * (1 - t))))
    b.line(pts, w + 1.2, '#14101e')
    b.line(pts, w, colour)
    b.line(pts, 0.5, light, a=0.6)


def vong(b, act, k):
    """A scrap of fog with a handset for ears. It has a mouth, and says what it has heard."""
    u = sin(k * 2 * pi) if act == 'move' else 0
    lift = {'move': 5 + 1.6 * u, 'wind': 6 + 5 * k, 'strike': 3, 'stun': 0}[act]
    wide = {'move': 13 - 0.8 * u, 'wind': 13 - 2.6 * k, 'strike': 16 if k else 15, 'stun': 15}[act]
    tall = {'move': 21 + 1.6 * u, 'wind': 23 + 5 * k, 'strike': 18, 'stun': 14}[act]
    lean = {'wind': -4 * k, 'strike': 5}.get(act, 0)
    y = -lift
    # wisps behind it
    for i, (dx, r) in enumerate(((-wide * .8, 5), (-wide * 1.2, 3.6), (-wide * 1.5, 2.2))):
        b.put(b.ell(dx + (1.4 * u if i % 2 else -u), y - 3 + i * 1.6, r, r * .8), FOG, 0.4 - i * .04, soft=2, form=0.4, edge=0.9, cast=0.2)
    # the body: a drop with a ragged foot
    foot = [(wide * (0.95 - i * .38), y + (3.4 if i % 2 else -0.6) + (0.8 * u if i % 2 else 0)) for i in range(6)]
    m = b.put(b.poly([(lean - wide * .5, y - tall + 1), (lean, y - tall - 1.6), (lean + wide * .56, y - tall + 1), (lean * .6 + wide * 1.02, y - tall * .5)] + foot + [(lean * .5 - wide * 1.02, y - tall * .46)]), FOG, 0.72, soft=3.6, form=0.42, fall=0.24, edge=1, cast=0.3)
    b.wash(b.ell(lean + 3, y - 4, wide * .8, 4), '#5a7ca4', 0.34, blur=2, clip=m)
    # the mouth, open as wide as what it says
    mx, my = lean + 2.6, y - tall * .42
    o = {'move': 3.0 + 1.2 * (k * 6 % 2), 'wind': 2.0 + 3.4 * k, 'strike': 7.0, 'stun': 1.6}[act]
    if act == 'stun':
        b.line([(mx - 5, my), (mx - 2, my - 1.4), (mx + 1, my + .6), (mx + 5, my - 1)], 1.6, DARK)
    else:
        q = b.put(b.ell(mx, my, 6.6 if act != 'strike' else 8, o), MOUTH, 0.12, soft=1, form=0.3, edge=1, cast=0)
        b.put(b.ell(mx + 1, my + o * .7, 4.4, o * .5), MOUTH, 0.74, soft=0.8, form=0.3, edge=0.4, cast=0, clip=q)
    # the handset over its head, and its cord
    hy = y - tall + (1.6 if act != 'stun' else 5)
    curl(b, (lean - 11, hy + 5), (-wide * 1.05, y - 1), 4, 2.0, 1.3)
    handset(b, lean + 0.4, hy, {'move': 4 * u, 'wind': -10 * k, 'strike': 9, 'stun': 16}[act], 1.12)
    if act in ('wind', 'strike'):                                          # rings of sound out of the mouth
        for i in range(1 + (act == 'strike') * 2):
            r = 5 + i * 3.4
            b.line([(mx + 8 + i * 3.4 + r * .3 * cos(t) - r * .3, my + r * sin(t)) for t in (-0.9, -0.45, 0, 0.45, 0.9)], 1.4, '#ffffff')
    if act == 'stun':
        stars(b, 0, y - tall - 7)


def oldphone(b, x, y, s=1.0, ramp=CREAMP, rot=0, on=True):
    """A small desk telephone in the heap: a body, a dial, the handset on it or lost."""
    b.spin(x, y, rot)
    b.put(b.poly([(x - 9 * s, y), (x - 7 * s, y - 8 * s), (x - 3.6 * s, y - 10 * s), (x + 3.6 * s, y - 10 * s), (x + 7 * s, y - 8 * s), (x + 9 * s, y), (x, y + 1.4 * s)]), ramp, 0.56, soft=2 * s, form=0.42, edge=1, cast=0.45)
    b.put(b.ell(x, y - 4.6 * s, 3.6 * s, 3.4 * s), CREAMP if ramp is not CREAMP else CORD, 0.7, soft=1, form=0.3, edge=0.9, cast=0.2)
    b.put(b.ell(x, y - 4.6 * s, 1.4 * s, 1.3 * s), ramp, 0.4, soft=0.5, edge=0.7, cast=0)
    b.spin()
    if on:
        handset(b, x + 0.3, y - 11 * s, rot, 0.78 * s, ramp)


def fist(b, a, z, bend, open_=False, ramp=REDP, s=1.35):
    """An arm: one thick coiled cord, and a handset for a fist. a: the shoulder, z: the hand."""
    mx, my = (a[0] + z[0]) / 2 + bend[0], (a[1] + z[1]) / 2 + bend[1]
    pts = [(a[0], a[1], 5.0), (mx, my, 4.6), (z[0], z[1], 4.0)]
    m = b.put(b.limb(pts), CORD, 0.5, soft=2, form=0.42, edge=1, cast=0.4)
    line = spline([p[:2] for p in pts], False, 12)
    for i in range(1, len(line) - 1, 2):                                # the turns of the coil
        (x0, y0), (x1, y1) = line[i - 1], line[i + 1]
        L = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** .5 or 1
        nx, ny = -(y1 - y0) / L, (x1 - x0) / L
        tx, ty = (x1 - x0) / L, (y1 - y0) / L
        x, y = line[i]
        b.line([(x + nx * 5 - tx * 1.2, y + ny * 5 - ty * 1.2), (x + tx * .8, y + ty * .8), (x - nx * 5 - tx * 1.2, y - ny * 5 - ty * 1.2)], 1.5, '#14101e', clip=m)
    handset(b, z[0], z[1], 90 if open_ else 74, s, ramp)


def _nhai(b, act, k):
    """Ke Nhai: a heap of telephones that stands up. A red dial for a face, a brass horn for its one ear."""
    u = sin(k * 2 * pi) if act == 'move' else 0
    ear = {'wind': k, 'stun': 1}.get(act, 0.25 + 0.1 * abs(u))           # how far the horn is turned towards you
    y = {'move': -abs(u) * 1.6, 'wind': -1.5 * k, 'strike': 2 if k else 0, 'stun': 5}[act]
    lean = {'wind': -5 * k, 'strike': 8 if k else 5, 'stun': -3}.get(act, 1.4 * u)
    # far arm
    if act == 'strike':
        fist(b, (18 + lean, y - 40), (44 if k else 36, y - 18 if k else y - 34), (4, -8), ramp=TEALP)
    elif act == 'wind':
        fist(b, (18 + lean, y - 42), (30 - 4 * k, y - 60 - 10 * k), (12, 4), ramp=TEALP)
    elif act == 'stun':
        fist(b, (18, y - 34), (36, -11), (8, 2), True, ramp=TEALP)
    else:
        fist(b, (20 + lean, y - 40), (35 - 3 * u, y - 14 + 2 * u), (9, -2), ramp=TEALP)
    # the foot of the heap: cords and phones
    for i, (x, r) in enumerate(((-24, 5), (-13, 6), (1, 6), (14, 6), (25, 5))):
        s = 1.6 * sin(k * 2 * pi + i * 1.9) if act == 'move' else 0
        b.put(b.limb([(x * .7, -13, r), (x + s, -6, r * .9), (x * 1.16 + s * 1.6, -1.6, r * .6)]), CORD, 0.44, soft=2, form=0.4, edge=1, cast=0.4)
        b.line([(x * .7 - 3, -12), (x + s - 1, -5), (x * 1.16 + s * 1.6, -1)], 1.0, '#8c849a', a=0.6)
    # the body, one dark lump, and what sticks out of it
    b.put(b.poly([(-27, -9), (-29 + lean * .3, -26 + y), (-21 + lean * .7, -46 + y), (0 + lean, -52 + y), (21 + lean * .7, -46 + y), (29 + lean * .3, -26 + y), (27, -9), (0, -4)]), CORD, 0.26, soft=5, form=0.4, edge=1, cast=0.5)
    oldphone(b, -17 + lean * .3, -9 + y * .4, 1.12, TEALP, -8)
    oldphone(b, 17 + lean * .3, -9 + y * .4, 1.12, CREAMP, 9)
    oldphone(b, 0 + lean * .3, -6 + y * .3, 1.18, MUST, 0)
    oldphone(b, -21 + lean * .6, -27 + y, 1.0, CREAMP, -20)
    oldphone(b, 21 + lean * .6, -27 + y, 1.0, REDP, 20)
    # the head: a great red telephone
    hx, hy = lean * 1.15, y - 46
    h = b.put(b.poly([(hx - 25, hy + 14), (hx - 23, hy - 6), (hx - 17, hy - 20), (hx - 8, hy - 25), (hx + 8, hy - 25), (hx + 17, hy - 20), (hx + 23, hy - 6), (hx + 25, hy + 14), (hx + 14, hy + 19), (hx - 14, hy + 19)]), REDP, 0.56, soft=5, form=0.46, fall=0.2, edge=1, cast=0.55)
    b.line([(hx - 20, hy - 6), (hx - 15, hy - 18), (hx - 8, hy - 22.6)], 1.6, '#ffc4a0', clip=h)
    # dial: cream ring, ten dark holes, a brass heart
    dx, dy = hx + 1.6, hy - 7
    b.put(b.ell(dx, dy, 14, 13), STEEL, 0.7, soft=2, form=0.4, edge=1, cast=0.4)
    b.put(b.ell(dx, dy, 11.8, 10.9), CREAMP, 0.76, soft=2, form=0.24, edge=0.9, cast=0.1)
    turn = {'move': k * 0.6, 'wind': 2.4 * k, 'strike': 3.2, 'stun': 0.4}[act]
    for i in range(10):
        t = turn + i * 2 * pi / 11 - 1.2
        b.put(b.ell(dx + 8.4 * cos(t), dy + 7.7 * sin(t), 1.75, 1.7), SOOT, 0.06, soft=0.4, edge=0.7, cast=0)
    b.put(b.ell(dx, dy, 4.0, 3.8), GOLD, 0.66, soft=1.2, form=0.4, edge=1, cast=0.2)
    if act == 'stun':
        b.line([(dx - 1.6, dy - 1.6), (dx + 1.6, dy + 1.6)], 1.0, DARK); b.line([(dx + 1.6, dy - 1.6), (dx - 1.6, dy + 1.6)], 1.0, DARK)
    # the grin: a row of keys
    g = {'move': 4.0, 'wind': 2.6 + 2 * k, 'strike': 7.6, 'stun': 2.6}[act]
    mm = b.put(b.poly([(hx - 17, hy + 6.4), (hx, hy + 8.6), (hx + 18, hy + 5.6), (hx + 15, hy + 9 + g), (hx + 1, hy + 11 + g * 1.1), (hx - 14, hy + 9.6 + g)]), MOUTH, 0.10, soft=1.4, form=0.3, edge=1, cast=0)
    for i in range(7):
        x = hx - 13.6 + i * 4.6
        yy = hy + 7.6 + 1.6 * (1 - abs(i - 3) / 3)
        b.put(b.poly([(x - 1.9, yy - 1), (x + 1.9, yy - 1), (x + 1.8, yy + 2.8), (x - 1.8, yy + 2.8)], False), CREAMP, 0.82, soft=0.6, form=0.3, edge=0.8, cast=0, clip=mm)
        b.put(b.poly([(x - 1.8 + 1, yy + g + 1.0), (x + 2.8, yy + g + 1.0), (x + 2.8, yy + g + 4), (x - .8, yy + g + 4)], False), CREAMP, 0.66, soft=0.6, form=0.3, edge=0.8, cast=0, clip=mm)
    # the handset on top, its cradle under it
    for q in (-1, 1):
        b.put(b.poly([(hx + q * 13, hy - 22), (hx + q * 15, hy - 31), (hx + q * 10, hy - 31), (hx + q * 8, hy - 23)]), STEEL, 0.62, soft=1, form=0.4, edge=1, cast=0.3)
    hop = {'wind': -2 * k, 'strike': -6 if k else -3, 'stun': 2}.get(act, -abs(u))
    handset(b, hx, hy - 32 + hop, {'strike': 8, 'stun': -14}.get(act, 3 * u), 2.0)
    # the brass horn
    ex, ey = hx - 21, hy - 12
    r = 6 + 8.5 * ear
    b.put(b.limb([(ex + 4, ey + 4, 3), (ex - 3, ey + 1, 3.4), (ex - 6, ey - 5, 4.6)]), MUST, 0.5, soft=1.6, form=0.4, edge=1, cast=0.4)
    b.put(b.ell(ex - 8, ey - 9, r, r * .92, -24), MUST, 0.72, soft=2, form=0.42, edge=1, cast=0.5)
    b.put(b.ell(ex - 8.6, ey - 9.4, r * .72, r * .64, -24), MUST, 0.22, soft=1.6, form=-0.3, edge=0.8, cast=0)
    b.put(b.ell(ex - 8.8, ey - 9.6, r * .36, r * .32, -24), SOOT, 0.04, soft=0.6, edge=0.6, cast=0)
    # near arm
    if act == 'strike':
        fist(b, (-20 + lean, y - 36), (27 if k else 6, y - 17 if k else y - 26), (-8, 12), s=1.5)
    elif act == 'wind':
        fist(b, (-22 + lean, y - 36), (-37 - 5 * k, y - 34 - 8 * k), (-8, 9), s=1.5)
    elif act == 'stun':
        fist(b, (-22, y - 32), (-35, -13), (-7, 6), True, s=1.5)
    else:
        fist(b, (-22 + lean, y - 36), (-35 + 3 * u, y - 17 - 2 * u), (-9, 1), s=1.5)
    if act == 'stun':
        stars(b, hx, hy - 48)


def nhai(c):
    """One of the twelve pictures, already in the cell of the leaders (120 x 108, the feet at 56, 100)."""
    b = Brush(120, 108, 56, 100, 1.06)
    _nhai(b, *COLUMNS[c])
    return b.image()


GIAC, DAU = [vong], [nhai]
