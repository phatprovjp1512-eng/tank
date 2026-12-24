"""The people of the trips, one function each. Poses: idle, walk, work, glad, scared."""
from math import cos, pi, radians, sin

from brush import Ramp  # noqa: F401
from rig import *  # noqa: F401,F403
from rig import Rig, lerp


def man(b, act, k):
    """Cô Mận at the desk of the guild: a loose bun with a pencil in it, round glasses, a list for everything."""
    r = Rig(b, act, k)
    hx, hy = r.hx, r.hy
    r.mop(INKH, 6.4, -9.0, 1.2, 0.3)
    r.legs(PLUM, LEATH, r=1.7)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    sw = r.sway
    b.put(b.poly([(x - 4.2, h - 1.6), (x + 4.4, h - 1.6), (x + 6.4 + sw, h + 8.4, 1), (x + 2.2 + sw, h + 9.0), (x - 6.0 + sw, h + 8.4, 1)]), PLUM, 0.5, soft=2.0, form=0.3, fall=0.18,
          folds=[([(x - 1.6, h), (x - 2.4 + sw, h + 9, 1.4)], 0.9, -0.2), ([(x + 2.0, h), (x + 3.4 + sw, h + 9, 1.4)], 0.9, -0.18), ([(x - 3.4, h + 2), (x - 4.4 + sw, h + 9, 1.2)], 0.7, -0.12), ([(x + 0.4, h + 3), (x + 0.6 + sw, h + 9, 1.2)], 0.7, 0.1)])
    r.torso(LINEN, 0.62, w=0.9, hem=-1.2)
    # a waistcoat, open at the neck
    b.put(b.poly([(x - 4.4, n + 1.8), (x - 1.8, n + 0.4), (x + 0.4, n + 5.4), (x + 2.6, n + 0.4), (x + 4.6, n + 2), (x + 4.4, h - 0.6), (x + 0.6, h + 0.6), (x - 4.2, h - 0.6)], True), TEAL, 0.46, soft=1.8, form=0.28, fall=0.16, edge=0.65, cast=0.25, clip=r.body,
          folds=[([(x + 0.5, n + 5), (x + 0.6, h + 0.6)], 0.6, -0.26), ([(x - 3.2, n + 4), (x - 2.0, h - 2, 0.4)], 0.8, -0.14)])
    b.put(b.ell(x + 0.4, n + 1.2, 1.4, 0.9), BRICK, 0.6, soft=0.7, edge=0.5, cast=0.2)
    if act in ('work', 'idle'):
        w = (1.0 if 0.2 < k < 0.6 else -0.6) if act == 'work' else 0
        r.arm(-1, (-2.4, 7.4), LINEN, bend=2.0, lum=0.58, short=0.45, r=1.55)
        bx, by = x + 1.8, r.sh + 5.0
        b.put(b.poly([(bx - 4.4, by + 0.4, 1), (bx + 3.8, by - 1.2, 1), (bx + 4.8, by + 5.2, 1), (bx - 3.4, by + 7.0, 1)], False), WOOD, 0.44, soft=0.8, tex='lie', edge=0.7, cast=0.4)
        b.put(b.poly([(bx - 3.6, by + 0.9, 1), (bx + 3.2, by - 0.4, 1), (bx + 4.0, by + 4.6, 1), (bx - 2.8, by + 6.0, 1)], False), PAPER, 0.72, soft=0.8, form=0.1, edge=0.3, cast=0.1)
        for i in range(3):
            b.line([(bx - 2.4 + i * 0.2, by + 2.0 + i * 1.3), (bx + 1.8 - i * 0.6, by + 1.2 + i * 1.3)], 0.5, '#6d5a58')
        a = r.arm(1, (6.2 + w, 6.4 + abs(w) * 0.3), LINEN, bend=2.2, lum=0.6, short=0.45, r=1.55)
        b.line([(a[0] - 1.6, a[1] + 1.8, 1), (a[0] + 2.4, a[1] - 3.6, 1)], 1.0, '#cf9f3e')
    else:
        r.arms(LINEN, short=0.45, lum=0.6, r=1.55)
    r.skull(lum=0.78)
    # hair: parted on the side, swept back into a loose bun, a lock escaping before each ear
    r.lock([(hx - 4.6, hy - 5, 1.3), (hx - 5.7, hy - 0.6, 1.1), (hx - 4.7, hy + 3.4, 0.3)], INKH, 0.42)
    r.lock([(hx + 4.8, hy - 5, 1.0), (hx + 5.7, hy - 1.4, 0.9), (hx + 5.3, hy + 2.0, 0.2)], INKH, 0.38)
    b.put(b.poly([(hx - 5.6, hy - 2.0), (hx - 6.1, hy - 5.6), (hx - 3.6, hy - 9.0), (hx + 0.8, hy - 9.8), (hx + 4.6, hy - 8.0), (hx + 6.0, hy - 4.2), (hx + 5.4, hy - 1.8), (hx + 4.2, hy - 3.0), (hx + 1.6, hy - 3.6), (hx - 0.8, hy - 2.0), (hx - 4.0, hy - 1.2)]),
          INKH, 0.46, soft=2.0, form=0.3, fall=0.2, grain=0.08, tex='up', edge=0.6, cast=0.4,
          folds=[([(hx + 1.0, hy - 5.6), (hx - 1.6, hy - 7.8), (hx - 5.0, hy - 6.4, 0.5)], 0.7, -0.2), ([(hx + 1.0, hy - 5.8), (hx + 2.6, hy - 8.2), (hx + 5.0, hy - 6.6, 0.5)], 0.7, -0.18), ([(hx - 0.6, hy - 5.4), (hx - 3.0, hy - 5.6), (hx - 5.2, hy - 3.6, 0.5)], 0.7, -0.14),
                 ([(hx - 1.4, hy - 8.8), (hx - 4.4, hy - 6.8, 0.4)], 1.0, 0.24), ([(hx + 2.8, hy - 7.6), (hx + 4.8, hy - 5.2, 0.4)], 0.8, 0.18)])
    b.line([(hx - 10.4, hy - 6.4, 1), (hx - 0.6, hy - 12.6, 1)], 1.0, '#c99a3e'); b.px(hx - 0.6, hy - 12.6, '#d8806a', only=False)
    b.put(b.ell(hx - 5.4, hy - 9.0, 3.4, 3.1, -28), INKH, 0.46, soft=1.4, grain=0.08, tex='up', edge=0.7, cast=0.3, folds=[([(hx - 7.6, hy - 9.0), (hx - 5.0, hy - 8.4), (hx - 3.0, hy - 10.4, 0.5)], 0.7, -0.24), ([(hx - 6.8, hy - 10.6), (hx - 5.2, hy - 10.8, 0.5)], 0.8, 0.2)])
    r.lock([(hx - 7.0, hy - 10.6, 0.8), (hx - 9.0, hy - 11.4, 0.2)], INKH, 0.42, part=False)
    r.lock([(hx - 6.6, hy - 7.6, 0.8), (hx - 8.6, hy - 5.6, 0.2)], INKH, 0.42, part=False)
    e0, e1, y = r.eyes(iris='#7a5a5e', blush='#e0957c')
    if act != 'scared':
        g = '#a8763c'
        for e in (e0, e1):
            b.rows(e - 2, y - 1, ['.##.', '#..#', '#..#', '.##.'] if False else ['....', '#..#', '#..#', '.##.'], {'#': g})
        b.px(e0 + 2, y, g, 1, 1)


def chutu(b, act, k):
    """Chú Tư, who drives the cart: wiry bare arms, a checked scarf, trousers rolled to the knee."""
    r = Rig(b, act, k, tall=0.6)
    hx, hy = r.hx, r.hy
    r.legs(EARTH, TAN, r=1.75, bare=TAN)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    r.torso(TAN, 0.56, folds=False, w=0.94)
    r.torso(OCHRE, 0.4, folds=True)
    b.put(b.poly([(x - 1.0, n - 0.2), (x + 2.6, n - 0.2), (x + 1.9, h + 0.4), (x + 0.2, h + 0.4)]), TAN, 0.6, soft=1.2, edge=0.7, cast=0.35, folds=[([(x + 1.0, n + 3), (x + 1.0, h)], 0.6, -0.14)])
    r.belt(WINE, knot=-1.6, y=-0.2)
    if act == 'work':
        u = {0.0: 0.0, 0.25: 1.0, 0.5: 0.7, 0.75: 0.0}[k]
        r.arm(-1, (-0.6, 7.6), OCHRE, skin=TAN, short=1, bend=2)
        a = r.arm(1, (9.2, 5.4 - 11 * u), OCHRE, skin=TAN, short=1, bend=1.6)
        b.put(b.limb([(a[0] - 0.4, a[1] + 3, 0.8), (a[0] + 0.8, a[1] - 6, 0.8)]), WOOD, 0.5, soft=0.7, tex='up', edge=0.5)
        b.put(b.poly([(a[0] - 2.2, a[1] - 8.6, 1), (a[0] + 4.4, a[1] - 7.6, 1), (a[0] + 4.0, a[1] - 4.8, 1), (a[0] - 2.6, a[1] - 5.8, 1)], False), IRON, 0.6, soft=0.7, form=0.4, edge=0.7)
    else:
        r.arms(OCHRE, skin=TAN, short=1)
    r.mop(INKH, 6.6, -8, 1.6)
    r.skull(TAN, lum=0.68, jaw=1.12)
    b.wash(b.ell(hx + 0.6, hy + 4.0, 3.6, 1.6), '#5a3a34', 0.4, 0.6, clip=r.facem)
    e0, e1, y = r.eyes(iris='#4a3028', brow='#241722', mouth=None, age='#98583f')
    if act != 'scared':
        b.rows(e0 + 0, y + 3, ['.####.', '##..##'] if act != 'glad' else ['.####.', '#....#'], {'#': '#2a2438'})
    # the checked scarf: wound twice round the forehead, knotted at the side, hair standing up out of it
    f = r.sway * 0.8
    for px, py, L in ((-3.4, -6.4, 0), (-0.6, -7.2, 0), (2.4, -7.0, 0), (4.6, -5.8, 0)):
        r.lock([(hx + px, hy + py + 2, 1.8), (hx + px * 1.15 - 0.4, hy + py - 1.2, 1.5), (hx + px * 1.3 - 0.9, hy + py - 3.2, 0.3)], INKH, 0.46)
    b.put(b.limb([(hx - 5.4, hy - 2.6, 1.2), (hx - 8.0, hy - 0.2, 1.3), (hx - 8.6 - f, hy + 4.0, 0.9)]), LINEN, 0.5, soft=1.0, edge=0.7, folds=[([(hx - 6.4, hy - 1.4), (hx - 8.0 - f, hy + 3)], 0.6, -0.26)])
    b.put(b.limb([(hx - 5.6, hy - 2.8, 1.0), (hx - 9.0, hy - 2.4, 1.1), (hx - 10.4 - f, hy - 0.2, 0.7)]), LINEN, 0.58, soft=1.0, edge=0.7)
    m = b.join(b.limb([(hx - 5.6, hy - 2.4, 1.5), (hx, hy - 4.0, 1.7), (hx + 5.6, hy - 2.6, 1.5)]), b.limb([(hx - 5.4, hy - 4.6, 1.4), (hx, hy - 6.0, 1.6), (hx + 5.4, hy - 4.8, 1.4)]))
    b.put(m, LINEN, 0.62, soft=1.4, form=0.34, fall=0.16, edge=0.7, cast=0.45, folds=[([(hx - 6, hy - 3.6), (hx, hy - 5.1), (hx + 6, hy - 3.8)], 0.8, -0.3)])
    for i in range(-3, 4):
        b.line([(hx + i * 2.0 - 0.8, hy - 8), (hx + i * 2.0 + 0.4, hy - 1)], 0.8, '#5a3a48', a=0.75, clip=m)
    b.line([(hx - 6, hy - 2.6), (hx, hy - 4.2), (hx + 6, hy - 2.8)], 0.5, '#5a3a48', a=0.6, clip=m)


def gacden(b, act, k):
    """The keeper of the light: oilskin gone stiff with salt, a sou'wester, a grey beard, a lantern."""
    r = Rig(b, act, k, tall=0.8, wide=1.06)
    hx, hy = r.hx, r.hy
    r.legs(NAVY, SOOT, r=1.95)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    if act not in ('glad', 'scared'):
        r.arm(-1, (-6.6 + r.s * 2, 8.8), OIL, skin=TAN, lum=0.44, r=2.0)
    r.torso(OIL, 0.46, w=1.04, hem=4.2, flare=0.9, form=0.36, extra=[([(x + 1.0, n + 2.4), (x + 1.2, h + 5)], 0.7, -0.3)])
    b.wash(b.poly([(x - 7, h + 2), (x + 7, h + 2), (x + 7, h + 7), (x - 7, h + 7)]), '#4a3a34', 0.35, 1.6, clip=r.body)
    for i in (3.4, 7.0, 10.6):
        b.px(x + 2.0, n + i, '#4a2f1c')
    b.put(b.poly([(x - 3.6, n + 0.4), (x + 0.8, n + 3.4), (x + 4.4, n + 0.4), (x + 3.4, n + 3.2), (x + 0.8, n + 4.6), (x - 3.0, n + 3.4)]), OIL, 0.38, soft=0.9, edge=0.6, cast=0.2)
    if act in ('glad', 'scared'):
        r.arms(OIL, skin=TAN, lum=0.48, r=2.0)
    else:
        q = {0.0: -0.6, 0.25: 0.8, 0.5: 0.8, 0.75: -0.6}.get(k, 0) if act == 'work' else r.s * 0.8
        lx, ly = r.arm(1, (8.4, -4.4 if act == 'work' else 4.8), OIL, skin=TAN, lum=0.5, bend=1.4, r=2.0)
        lx += q
        b.line([(lx - 1.6, ly + 2.8), (lx - 1.2, ly + 0.6), (lx + 1.4, ly + 0.6), (lx + 1.8, ly + 2.8)], 0.6, '#31343f')
        b.put(b.poly([(lx - 2.2, ly + 4.0, 1), (lx, ly + 2.0, 1), (lx + 2.4, ly + 4.0, 1)], False), IRON, 0.5, soft=0.6, edge=0.4)
        b.put(b.poly([(lx - 1.8, ly + 4.0, 1), (lx + 2.0, ly + 4.0, 1), (lx + 2.0, ly + 8.0, 1), (lx - 1.8, ly + 8.0, 1)], False), GOLD, 0.86, soft=1.2, form=-0.2, edge=0.3, cast=0)
        b.px(lx, ly + 5.4, '#fff3c4', 1, 2)
        b.put(b.poly([(lx - 2.4, ly + 8.0, 1), (lx + 2.6, ly + 8.0, 1), (lx + 2.6, ly + 9.4, 1), (lx - 2.4, ly + 9.4, 1)], False), IRON, 0.44, soft=0.6, edge=0.4)
    r.skull(TAN, lum=0.66, jaw=1.1)
    r.eyes(iris='#5c7a88', brow='#bfbcc0', mouth=None, age='#98583f')
    # beard: locks that part, longer at the chin
    for i, (dx, L, w0) in enumerate(((-3.6, 4.6, 1.5), (4.0, 4.2, 1.4), (-1.8, 7.0, 1.7), (2.6, 6.6, 1.6), (0.4, 8.4, 1.8))):
        r.lock([(hx + dx, hy + 2.6, w0), (hx + dx * 1.05 + 0.1, hy + 2.6 + L * 0.55, w0 * 0.9), (hx + dx * 0.8 + 0.5, hy + 2.4 + L, 0.4)], SNOWH, 0.5 + 0.05 * (i % 2), edge=0.45)
    b.put(b.limb([(hx - 2.8, hy + 3.2, 0.8), (hx + 0.6, hy + 2.2, 1.0), (hx + 4.4, hy + 3.2, 0.7)]), SNOWH, 0.66, soft=0.8, edge=0.5, cast=0.3)
    # the sou'wester: brim short in front, long behind
    b.put(b.poly([(hx - 10.4, hy + 1.6), (hx - 7.4, hy - 3.4), (hx - 1, hy - 5.6), (hx + 5.6, hy - 4.8), (hx + 8.6, hy - 2.4), (hx + 5.2, hy - 2.0), (hx, hy - 3.0), (hx - 5.6, hy - 1.0)]), OIL, 0.4, soft=1.2, form=0.3, edge=0.75, cast=0.5)
    b.put(b.poly([(hx - 6.6, hy - 3.0), (hx - 5.8, hy - 7.4), (hx - 1.6, hy - 10.6), (hx + 3.0, hy - 10.0), (hx + 5.8, hy - 6.4), (hx + 6.2, hy - 3.6), (hx, hy - 4.6)]), OIL, 0.52, soft=2.0, form=0.36, fall=0.16, edge=0.6, cast=0.25,
          folds=[([(hx + 0.6, hy - 10), (hx + 0.2, hy - 5)], 0.6, -0.2), ([(hx - 3.4, hy - 8.6), (hx - 4.4, hy - 4.6, 0.5)], 0.7, -0.16), ([(hx + 3.8, hy - 8.0), (hx + 4.6, hy - 4.6, 0.5)], 0.7, -0.16)])


def aoxam(b, act, k):
    """The gentleman in grey: a hat, a collar, and somewhere he has to be."""
    r = Rig(b, act, k, tall=3.0)
    hx, hy = r.hx, r.hy
    r.legs(SOOT, SOOT, r=1.7)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    if act != 'glad' and act != 'scared':
        r.arm(-1, (-6.0 + r.s * 2, 9.4), STONEG, lum=0.36, glove=SOOT)
    r.torso(STONEG, 0.4, w=0.98, hem=6.4, flare=0.8, form=0.3, extra=[([(x + 1.2, n + 3), (x + 1.8 + r.sway, h + 8)], 0.8, -0.3)])
    b.wash(b.poly([(x - 7, h + 4), (x + 7, h + 4), (x + 7, h + 9), (x - 7, h + 9)]), '#3a2c30', 0.4, 1.4, clip=r.body)
    for i in (5.0, 8.6, 12.2):
        b.px(x + 2.6, n + i, '#a68a5a')
    if act == 'work':
        a = r.arm(1, (6.8, 1.6 + (0 if k < 0.5 else 1)), STONEG, lum=0.42, bend=2.8, glove=SOOT)
        b.put(b.ell(a[0] + 0.6, a[1] - 2.0, 2.0, 2.0), GOLD, 0.56, soft=0.8, form=0.5, edge=0.6)
        b.px(a[0] + 0.2, a[1] - 2.8, '#ece2c0', 2, 2); b.px(a[0] + 0.9, a[1] - 2.2, '#4a3a30')
    elif act in ('glad', 'scared'):
        r.arms(STONEG, lum=0.4, glove=SOOT)
    else:
        r.arm(1, (6.2 - r.s * 2, 9.4), STONEG, lum=0.44, glove=SOOT)
    r.skull(SKIN, lum=0.5)
    r.eyes(iris='#8a94a8', mouth=None)
    # the collar turned up to the nose, a scarf inside it
    b.put(b.poly([(hx - 5.4, hy + 1.6), (hx - 1.0, hy + 3.2), (hx + 5.6, hy + 2.0), (hx + 6.0, hy + 6.8), (hx + 0.4, hy + 8.6), (hx - 6.0, hy + 7.0)]), STONEG, 0.38, soft=1.4, form=0.34, edge=0.75, cast=0.35, folds=[([(hx + 1.2, hy + 3.4), (hx + 1.2, hy + 8.2)], 0.8, -0.24), ([(hx - 3.8, hy + 3.2), (hx - 3.4, hy + 7.0, 0.5)], 0.7, -0.14)])
    # hat: brim bent down at the front, a dent in the crown, a dull red band
    b.put(b.poly([(hx - 9.4, hy - 1.6), (hx - 6.0, hy - 4.0), (hx + 0.4, hy - 4.8), (hx + 6.6, hy - 3.6), (hx + 9.2, hy - 0.8), (hx + 4.4, hy - 1.0), (hx - 0.4, hy - 2.2), (hx - 5.0, hy - 1.2)]), SOOT, 0.42, soft=1.0, form=0.3, edge=0.8, cast=0.6)
    b.put(b.poly([(hx - 5.6, hy - 3.4), (hx - 5.6, hy - 8.0), (hx - 3.0, hy - 10.8), (hx + 0.2, hy - 9.6), (hx + 3.4, hy - 10.8), (hx + 5.6, hy - 8.0), (hx + 5.8, hy - 3.2), (hx, hy - 4.4)]), SOOT, 0.5, soft=1.8, form=0.34, fall=0.2, edge=0.6, cast=0.25, folds=[([(hx + 0.2, hy - 9.4), (hx + 0.4, hy - 6.4, 0.4)], 1.1, -0.24)])
    b.line([(hx - 5.4, hy - 4.2), (hx, hy - 5.4), (hx + 5.6, hy - 4.0)], 1.1, '#6a2c34')


def bacu(b, act, k):
    """The old lady with the knitting: bent, wrapped in a shawl, never in a hurry."""
    r = Rig(b, act, k, tall=-3.6, wide=1.04, lean=1.2, stride=2.6)
    hx, hy = r.hx, r.hy
    r.legs(SOOT, EARTH, r=1.6)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    r.torso(PLUM, 0.44, hem=5.4, flare=1.0)
    if act in ('glad', 'scared'):
        r.arms(PLUM, skin=OLD, lum=0.48)
    b.put(b.poly([(x - 5.6, n + 1.6), (x + 0.6, n - 0.6), (x + 6.2, n + 1.8), (x + 7.0, n + 6.4), (x + 3.0, n + 8.6), (x + 0.8, n + 12.2), (x - 1.4, n + 8.4), (x - 6.4, n + 6.6)]), SKY, 0.5, soft=1.8, form=0.32, fall=0.18, edge=0.75, cast=0.4,
          folds=[([(x + 0.8, n + 1), (x + 0.8, n + 11)], 0.8, -0.24), ([(x - 4.4, n + 2.4), (x - 0.4, n + 8, 0.5)], 0.8, -0.18), ([(x + 5.2, n + 2.6), (x + 2.0, n + 8, 0.5)], 0.8, -0.18), ([(x - 5.8, n + 5.4), (x - 1.6, n + 7.6), (x + 0.8, n + 11.0)], 0.6, 0.2), ([(x + 6.4, n + 5.4), (x + 2.8, n + 7.6), (x + 0.8, n + 11.0)], 0.6, 0.16)])
    if act in ('work', 'idle', 'walk'):
        u = (1 if k in (0.25, 0.5) else -1) * 0.6 if act == 'work' else 0
        w = b.put(b.poly([(x - 2.2, n + 9.4), (x + 4.6, n + 8.8), (x + 5.0, n + 15.2), (x + 1.4, n + 16.6), (x - 2.6, n + 15.0)]), OCHRE, 0.54, soft=1.2, form=0.24, edge=0.7, cast=0.35)
        for i in range(4):
            b.line([(x - 2.4, n + 10.6 + i * 1.5), (x + 1, n + 11.2 + i * 1.5), (x + 4.8, n + 10.4 + i * 1.5)], 0.45, '#7a4a24', a=0.7, clip=w)
        b.line([(x - 3.2, n + 7.0 - u), (x + 4.4, n + 10.4)], 0.6, '#bcc5c9'); b.line([(x + 6.0, n + 6.8 + u), (x - 1.6, n + 10.4)], 0.6, '#bcc5c9')
        r.arm(-1, (-2.6, 7.6 + u), PLUM, skin=OLD, bend=1.8, lum=0.46); r.arm(1, (5.0, 7.4 - u), PLUM, skin=OLD, bend=1.8, lum=0.5)
    r.mop(SNOWH, 6.2, -8.4, 1.0, 0.36)
    r.skull(OLD, lum=0.7, jaw=1.06)
    b.put(b.poly([(hx - 5.6, hy - 1.0), (hx - 6.0, hy - 5.4), (hx - 3.0, hy - 8.8), (hx + 1.6, hy - 9.2), (hx + 5.2, hy - 6.8), (hx + 6.0, hy - 2.2), (hx + 4.4, hy - 3.0), (hx + 1.0, hy - 5.0), (hx - 2.2, hy - 3.6)]), SNOWH, 0.6, soft=1.9, form=0.3, fall=0.22, grain=0.08, tex='up', edge=0.55, cast=0.35,
          folds=[([(hx + 1.0, hy - 5.0), (hx - 1.6, hy - 7.6), (hx - 5.0, hy - 5.4, 0.5)], 0.7, -0.24), ([(hx + 1.0, hy - 5.0), (hx + 3.0, hy - 7.6), (hx + 5.2, hy - 4.8, 0.5)], 0.7, -0.22), ([(hx - 0.8, hy - 5.0), (hx - 3.4, hy - 4.4), (hx - 5.2, hy - 2.4, 0.5)], 0.6, -0.16)])
    b.put(b.ell(hx - 4.0, hy - 9.2, 2.6, 2.3, -20), SNOWH, 0.56, soft=1.2, grain=0.08, edge=0.7, cast=0.3, folds=[([(hx - 6, hy - 9), (hx - 4, hy - 8.4), (hx - 2.2, hy - 9.8)], 0.6, -0.24)])
    e0, e1, y = r.eyes(iris='#6a6474', closed=act == 'work', mouth='#a3604e', age='#bd8a6a')
    if act not in ('scared',):
        for e in (e0, e1):
            b.rows(e - 2, y, ['#..#', '.##.'], {'#': '#7b737a'})


def cauam(b, act, k):
    """The rich boy: silk, a cap with a bead, his nose in the air."""
    r = Rig(b, act, k, tall=-2.6, wide=1.02)
    hx, hy = r.hx, r.hy
    r.legs(NAVY, SOOT, r=1.6)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    r.torso(OCHRE, 0.52, hem=5.0, flare=0.7, extra=[([(x + 2.6, n + 1.4), (x + 3.4, n + 5), (x + 3.0, h + 5)], 0.6, -0.24)])
    for px, py in ((-3.0, 5.0), (0.4, 8.4), (-2.6, 12.0), (2.6, 13.0)):
        b.rows(x + px, n + py, ['.#', '#.'], {'#': '#a04a38'})
    b.put(b.limb([(x - 2.2, n + 0.4, 0.8), (x + 0.6, n + 1.0, 0.8), (x + 3.0, n + 0.2, 0.8)]), NAVY, 0.5, soft=0.7, edge=0.4)
    if act == 'work':
        r.arm(-1, (-4.0, 7.6), OCHRE, bend=2.2, lum=0.48, cuff=NAVY)
        a = r.arm(1, (8.4, 0.6 + (0 if k < 0.5 else 1)), OCHRE, bend=1.2, lum=0.56, cuff=NAVY)
        b.line([(a[0] + 0.6, a[1] - 0.8), (a[0] + 2.8, a[1] - 1.8)], 0.9, '#f3c79b')
    else:
        r.arms(OCHRE, lum=0.54, cuff=NAVY)
    r.mop(INKH, 5.8, -7, 1.0, 0.34)
    r.skull(SKIN, lum=0.8)
    r.lock([(hx - 4.7, hy - 3, 1.1), (hx - 5.4, hy + 0.6, 0.9), (hx - 4.8, hy + 2.8, 0.3)], INKH, 0.4)
    b.put(b.poly([(hx - 5.6, hy - 2.2), (hx - 5.4, hy - 5), (hx + 5.4, hy - 5), (hx + 5.6, hy - 2.0), (hx + 3.4, hy - 3.4), (hx + 1.0, hy - 2.2), (hx - 1.4, hy - 3.4), (hx - 3.6, hy - 1.8)]), INKH, 0.42, soft=1.2, tex='up', grain=0.08, edge=0.6, cast=0.4)
    b.put(b.poly([(hx - 5.8, hy - 4.2), (hx - 4.8, hy - 8.0), (hx - 1.0, hy - 10.4), (hx + 2.4, hy - 10.0), (hx + 5.4, hy - 7.4), (hx + 6.0, hy - 4.0), (hx, hy - 5.2)]), NAVY, 0.5, soft=2.0, form=0.34, edge=0.7, cast=0.35, folds=[([(hx + 0.4, hy - 10), (hx + 0.2, hy - 5.4)], 0.6, -0.24), ([(hx - 2.4, hy - 9.2), (hx - 3.4, hy - 5, 0.6)], 0.6, -0.18), ([(hx + 3.4, hy - 8.8), (hx + 3.8, hy - 5, 0.6)], 0.6, -0.18)])
    b.line([(hx - 5.8, hy - 4.2), (hx, hy - 5.2), (hx + 6.0, hy - 4.0)], 0.9, '#b8893e')
    b.put(b.ell(hx + 0.4, hy - 10.8, 1.2, 1.1), BRICK, 0.6, soft=0.7, form=0.5, edge=0.4); b.px(hx + 1.4, hy - 6.6, '#7fb59a', 1, 1)
    r.eyes(iris='#6a5a5a', brow='#2a2438', blush='#e09a80', mouth='#a8604e')


def nhaccong(b, act, k):
    """The musician with the moon lute: loose hair to the shoulders, a feather in the cap."""
    r = Rig(b, act, k, tall=1.4)
    hx, hy = r.hx, r.hy
    r.mop(BRNH, 7.0, -8.6, 5.2, 0.34)
    r.legs(SOOT, LEATH, r=1.65)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    r.torso(TEAL, 0.46, hem=3.0, flare=0.6)
    b.put(b.poly([(x - 1.4, n + 0.2), (x + 2.6, n + 0.2), (x + 1.2, n + 5.2)]), LINEN, 0.6, soft=0.8, edge=0.6, cast=0.2)
    r.belt(BRICK, knot=-2.4, y=-0.4)
    if act in ('work', 'idle', 'walk'):
        u = (1.4 if k in (0.25, 0.75) else -1.0) if act == 'work' else 0
        lx, ly = x + 0.4, n + 8.4
        b.put(b.limb([(lx + 3.6, ly - 2.4, 0.9), (lx + 12.4, ly - 8.6, 0.75)]), WOOD, 0.4, soft=0.6, tex='lie', edge=0.7)
        b.put(b.poly([(lx + 11.2, ly - 9.6), (lx + 13.6, ly - 10.8), (lx + 14.2, ly - 8.8), (lx + 12.2, ly - 7.8)]), WOOD, 0.34, soft=0.6, edge=0.6)
        for q in (0.35, 0.6, 0.85):
            b.line([(lx + 4 + 8.4 * q - 0.5, ly - 2.6 - 6.2 * q - 0.9), (lx + 4 + 8.4 * q + 0.5, ly - 2.6 - 6.2 * q + 0.7)], 0.45, '#d8c39a')
        m = b.put(b.ell(lx, ly, 5.0, 4.8), WOOD, 0.66, soft=1.6, form=0.2, fall=0.14, tex='up', grain=0.12, edge=0.8, cast=0.45)
        b.wash(b.ell(lx + 1.6, ly + 1.8, 4, 3.6), '#5f402c', 0.3, 1.0, clip=m)
        b.put(b.ell(lx + 0.4, ly - 0.4, 1.3, 1.2), EARTH, 0.14, soft=0.6, edge=0.2, cast=0)
        b.line([(lx - 2.6, ly + 1.6), (lx + 5.0, ly - 3.6)], 0.35, '#efe8d8', a=0.9); b.line([(lx - 2.0, ly + 2.4), (lx + 5.4, ly - 2.8)], 0.35, '#efe8d8', a=0.7)
        r.arm(-1, (-1.6 + u * 0.4, 8.0 + u * 0.7), TEAL, bend=2.6, lum=0.44, cuff=LINEN); r.arm(1, (8.2, 2.4), TEAL, bend=1.8, lum=0.5, cuff=LINEN)
    else:
        r.arms(TEAL, cuff=LINEN)
    r.skull(SKIN, lum=0.76)
    r.lock([(hx - 4.4, hy - 6, 2.0), (hx - 6.4, hy - 0.6, 1.9), (hx - 6.2, hy + 4.4, 1.5), (hx - 4.6 - r.sway * 0.4, hy + 7.6, 0.3)], BRNH, 0.44)
    r.lock([(hx + 4.8, hy - 5, 1.4), (hx + 6.0, hy - 0.6, 1.3), (hx + 6.0, hy + 4.0, 0.3)], BRNH, 0.4)
    r.lock([(hx + 2.6, hy - 7, 1.7), (hx + 0.6, hy - 4.0, 1.5), (hx - 2.8, hy - 1.8, 0.3)], BRNH, 0.5)
    r.lock([(hx + 2.4, hy - 7, 1.6), (hx + 4.2, hy - 4.0, 1.3), (hx + 5.2, hy - 1.6, 0.3)], BRNH, 0.46)
    b.put(b.poly([(hx - 7.0, hy - 4.8), (hx - 6.0, hy - 8.6), (hx - 1.0, hy - 10.6), (hx + 5.0, hy - 9.4), (hx + 7.2, hy - 6.4), (hx + 3.0, hy - 6.0), (hx - 2.4, hy - 5.4)]), WINE, 0.5, soft=1.8, form=0.34, fall=0.18, edge=0.75, cast=0.5, folds=[([(hx - 1.4, hy - 10.4), (hx - 2.6, hy - 6), ], 0.7, -0.2), ([(hx + 3.0, hy - 9.6), (hx + 3.6, hy - 6.4, 0.5)], 0.7, -0.16)])
    r.lock([(hx - 5.4, hy - 7.4, 0.7), (hx - 9.0, hy - 10.4, 1.0), (hx - 12.4, hy - 10.2, 0.2)], OCHRE, 0.74, edge=0.4)
    r.eyes(iris='#5c7a6a', closed=act == 'work', mouth='#a8604e', brow='#35201e')


def thuypho(b, act, k):
    """The first mate: a white jacket gone cream, a peaked cap, a telescope."""
    r = Rig(b, act, k, tall=2.0)
    hx, hy = r.hx, r.hy
    r.legs(NAVY, SOOT, r=1.75)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    if act == 'work':
        r.arm(-1, (-6.2, 9.0), LINEN, lum=0.56, cuff=NAVY)
    r.torso(LINEN, 0.6, hem=0.6, extra=[([(x + 1.2, n + 3), (x + 1.2, h + 1)], 0.6, -0.24)])
    b.put(b.poly([(x - 2.6, n + 0.2), (x + 0.8, n + 3.8), (x + 3.4, n + 0.2), (x + 2.8, n + 3.0), (x + 0.8, n + 6.0), (x - 2.0, n + 3.0)]), NAVY, 0.46, soft=0.8, edge=0.6, cast=0.25)
    for i in (6.4, 9.2):
        b.px(x - 1.4, n + i, '#b8893e'); b.px(x + 3.0, n + i, '#b8893e')
    r.belt(LEATH, y=-0.4)
    if act == 'work':
        a = r.arm(1, (8.0, -5.4), LINEN, lum=0.62, bend=2.0, cuff=NAVY)
    else:
        r.arms(LINEN, lum=0.6, cuff=NAVY)
        a = None
    for q in (-1, 1):
        b.put(b.limb([(x + q * 3.0, n + 1.4, 0.8), (x + q * 5.2, n + 2.0, 0.8)]), GOLD, 0.52, soft=0.6, edge=0.5, cast=0.2)
    r.mop(BRNH, 5.8, -6, 1.4, 0.34)
    r.skull(SKIN, lum=0.74, jaw=1.1)
    r.lock([(hx - 4.8, hy - 4, 1.2), (hx - 5.4, hy + 0.4, 0.9), (hx - 4.4, hy + 3.0, 0.3)], BRNH, 0.42)
    r.lock([(hx + 2.6, hy - 5, 1.4), (hx + 0.4, hy - 2.8, 1.0), (hx - 2.2, hy - 1.8, 0.2)], BRNH, 0.46)
    b.put(b.poly([(hx - 6.8, hy - 5.2), (hx - 6.6, hy - 8.2), (hx - 2.0, hy - 10.4), (hx + 3.8, hy - 10.0), (hx + 7.0, hy - 7.6), (hx + 6.4, hy - 5.0), (hx, hy - 6.0)]), LINEN, 0.62, soft=1.7, form=0.34, fall=0.16, edge=0.7, cast=0.3, folds=[([(hx - 5.4, hy - 6.6), (hx, hy - 7.6), (hx + 5.6, hy - 6.4)], 0.8, -0.16)])
    b.put(b.limb([(hx - 5.6, hy - 4.2, 1.2), (hx, hy - 5.2, 1.3), (hx + 5.8, hy - 4.0, 1.2)]), NAVY, 0.42, soft=0.9, edge=0.6, cast=0.4)
    b.put(b.poly([(hx + 0.6, hy - 4.0), (hx + 6.4, hy - 3.6), (hx + 8.6, hy - 1.8), (hx + 4.4, hy - 2.2)]), SOOT, 0.44, soft=0.7, form=0.5, edge=0.6, cast=0.5)
    b.rows(hx + 1.4, hy - 7.4, ['##', '.#'], {'#': '#cf9f3e'})
    r.eyes(iris='#5c7090', brow='#35201e', mouth='#a8604e')
    if a:
        q = 0.6 if k in (0.25, 0.5) else 0
        ex, ey = hx + 4.8, hy + 0.6
        b.put(b.limb([(ex, ey, 0.9), (a[0] + 0.6, a[1] - 1.0, 1.1)]), LEATH, 0.5, soft=0.7, edge=0.6)
        b.put(b.limb([(a[0] + 0.4, a[1] - 1.0, 1.4), (a[0] + 7.4, a[1] - 2.6 + q, 1.8)]), GOLD, 0.46, soft=0.8, form=0.5, edge=0.6)
        b.line([(a[0] + 3.6, a[1] - 3.0), (a[0] + 4.0, a[1] - 0.6)], 0.5, '#70421c')


def truonglang(b, act, k):
    """The village elder: a wound turban, a beard to the belt, a crooked stick he does not need."""
    r = Rig(b, act, k, tall=-1.0, lean=0.4, stride=3.2)
    hx, hy = r.hx, r.hy
    r.legs(LINEN, LEATH, r=1.6, lum=0.4)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    if act not in ('glad', 'scared'):
        r.arm(-1, (-5.6, 8.6), EARTH, skin=TAN, lum=0.4)
    r.torso(EARTH, 0.46, hem=6.0, flare=0.8, extra=[([(x + 2.8, n + 2), (x + 3.6, n + 6), (x + 3.4, h + 6)], 0.6, -0.26)])
    b.wash(b.poly([(x - 7, h + 4), (x + 7, h + 4), (x + 7, h + 8), (x - 7, h + 8)]), '#2c1a18', 0.35, 1.2, clip=r.body)
    if act in ('glad', 'scared'):
        r.arms(EARTH, skin=TAN, lum=0.48)
        a = (x + 9.4, r.sh - 7)
    else:
        a = (x + 7.4, r.sh + (4.4 if act != 'work' else (1.4 if k in (0.25, 0.5) else 3.4)))
    if act != 'scared':
        b.put(b.limb([(a[0] + 0.6, min(-0.6, a[1] + 17), 0.75), (a[0] + 0.2, a[1] + 6, 0.85), (a[0] + 0.8, a[1] - 5, 0.95), (a[0] + 0.0, a[1] - 9, 1.1), (a[0] + 2.6, a[1] - 11.4, 1.0), (a[0] + 4.0, a[1] - 9.4, 0.7)]), WOOD, 0.46, soft=0.8, tex='up', grain=0.1, edge=0.6)
    if act not in ('glad', 'scared'):
        r.arm(1, (a[0] - x, a[1] - r.sh), EARTH, skin=TAN, lum=0.5, bend=1.6)
    r.skull(TAN, lum=0.64)
    r.eyes(iris='#5a4038', brow='#d9d6d4', mouth=None, age='#98583f')
    f = r.sway * 0.5
    for i, (dx, L, w0) in enumerate(((-3.0, 5.6, 1.3), (3.8, 5.2, 1.2), (-1.4, 9.4, 1.5), (2.2, 9.0, 1.4), (0.5, 13.0, 1.7))):
        r.lock([(hx + dx, hy + 2.8, w0), (hx + dx * 0.95 + 0.2 + f * 0.5, hy + 2.8 + L * 0.55, w0 * 0.9), (hx + dx * 0.6 + 0.6 + f, hy + 2.6 + L, 0.3)], SNOWH, 0.52 + 0.05 * (i % 2), edge=0.45)
    b.put(b.limb([(hx - 3.0, hy + 3.4, 0.6), (hx + 0.6, hy + 2.3, 0.9), (hx + 4.4, hy + 3.4, 0.5)]), SNOWH, 0.68, soft=0.7, edge=0.5, cast=0.3)
    # the turban: three turns of cloth, each lying on the one below
    b.put(b.ell(hx + 0.2, hy - 7.6, 4.4, 2.8), SOOT, 0.36, soft=1.4, edge=0.5)
    for i, (yy, w0, rr) in enumerate(((-3.4, 6.2, 1.7), (-5.6, 6.0, 1.7), (-7.6, 5.0, 1.5))):
        s = 1 if i % 2 else -1
        b.put(b.limb([(hx - w0, hy + yy + 0.4 * s, rr * 0.9), (hx, hy + yy - 1.2, rr), (hx + w0, hy + yy - 0.4 * s, rr * 0.9)]), PLUM, 0.46 + i * 0.05, soft=1.1, form=0.36, edge=0.7, cast=0.4, folds=[([(hx - w0 + 1, hy + yy + 0.3), (hx, hy + yy - 0.8), (hx + w0 - 1, hy + yy)], 0.5, -0.14)])


def beti(b, act, k):
    """Bé Tí: seven years old, two tufts of hair, somebody else's shirt."""
    r = Rig(b, act, k, tall=-7.4, wide=0.86, head=0.96, stride=3.2)
    hx, hy = r.hx, r.hy
    r.legs(NAVY, TAN, r=1.4, bare=SKIN)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    r.torso(BRICK, 0.52, w=0.98, hem=1.8, flare=0.5)
    b.put(b.poly([(x - 4.6, h - 0.8, 1), (x - 2.0, h - 1.0, 1), (x - 1.8, h + 1.8, 1), (x - 4.4, h + 2.0, 1)], False), OCHRE, 0.5, soft=0.5, edge=0.4, cast=0.1, clip=r.body)
    if act == 'work':
        u = 1.2 if k in (0.25, 0.75) else -0.8
        r.arm(-1, (-6.0, -4.4 + u), BRICK, bend=1.0, lum=0.5, short=0.5, r=1.4); r.arm(1, (6.8, -5.0 - u), BRICK, bend=1.0, lum=0.56, short=0.5, r=1.4)
    elif act in ('glad', 'scared'):
        r.arms(BRICK, short=0.5, lum=0.54, r=1.4)
    else:
        s = r.s * 2
        r.arm(-1, (-5.0 + s, 5.6), BRICK, lum=0.5, short=0.5, r=1.4); r.arm(1, (5.4 - s, 5.6), BRICK, lum=0.56, short=0.5, r=1.4)
    for q in (-1, 1):
        r.lock([(hx + q * 4.4, hy - 6.6, 1.5), (hx + q * 7.0, hy - 9.0, 1.7), (hx + q * 9.0 - 0.4, hy - 7.0 + r.y * 0, 0.3)], INKH, 0.44)
        r.lock([(hx + q * 5.0, hy - 7.0, 1.2), (hx + q * 6.8, hy - 10.4, 0.9), (hx + q * 7.8, hy - 11.6, 0.2)], INKH, 0.5, part=False)
    r.mop(INKH, 5.6, -7.6, 0.8, 0.36)
    r.skull(SKIN, lum=0.8)
    b.put(b.poly([(hx - 5.4, hy - 1.4), (hx - 5.6, hy - 5.0), (hx - 2.6, hy - 8.2), (hx + 1.6, hy - 8.4), (hx + 5.0, hy - 6.2), (hx + 5.6, hy - 1.8), (hx + 4.2, hy - 3.2), (hx + 2.8, hy - 1.8), (hx + 1.2, hy - 3.2), (hx - 0.6, hy - 1.4), (hx - 2.4, hy - 3.0)]), INKH, 0.48, soft=1.8, form=0.3, fall=0.2, grain=0.08, tex='up', edge=0.6, cast=0.4,
          folds=[([(hx, hy - 8.2), (hx + 0.2, hy - 4)], 0.6, -0.2), ([(hx - 1.6, hy - 7.6), (hx - 3.8, hy - 5.4, 0.4)], 0.9, 0.2)])
    for q in (-1, 1):
        b.px(hx + q * 4.8 - 0.4, hy - 6.8, '#c8544a', 2, 1)
    r.eyes(iris='#6a5a5a', blush='#e6917a', mouth='#a8604e')


def baho(b, act, k):
    """The richest man of the district: a belly in brocade, two chins, a very small moustache."""
    r = Rig(b, act, k, tall=0.4, wide=1.34, stride=3.0)
    hx, hy = r.hx, r.hy
    r.legs(SOOT, SOOT, r=1.9)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    if act not in ('glad', 'scared'):
        r.arm(-1, (-8.8, 8.4), WINE, lum=0.4, bend=1.6, r=2.1, cuff=GOLD)
    m = b.put(b.poly([(x - 2.6, n - 0.2), (x + 3.4, n - 0.2), (x + 7.2, n + 2.4), (x + 9.2, n + 8.4), (x + 8.6, h - 0.4), (x + 7.4 + r.sway, h + 6.6, 1), (x - 6.6 + r.sway, h + 6.6, 1), (x - 7.4, h), (x - 7.2, n + 6.4), (x - 6.0, n + 2.2)]), WINE, 0.48, soft=2.8, form=0.36, fall=0.16, edge=0.7,
              folds=[([(x + 3.6, n + 1.2), (x + 5.8, n + 7), (x + 5.0, h + 6.4)], 0.7, -0.26), ([(x - 5.8, n + 5), (x - 3.6, n + 8.4, 0.5)], 0.9, -0.2), ([(x - 4.2, h + 1), (x - 4.8, h + 6.4)], 0.9, -0.18), ([(x + 0.6, h + 1.6), (x + 0.4, h + 6.4)], 0.9, -0.16)])
    for px, py in ((-4.0, 5.4), (0.4, 4.0), (3.0, 8.6), (-1.6, 10.0), (-4.6, 13.8), (2.0, 14.6), (6.0, 12.6), (6.8, 6.0)):
        b.rows(x + px, n + py, ['.#.', '#.#', '.#.'], {'#': '#a4703a'})
    b.put(b.limb([(x - 7.2, h - 0.6, 1.1), (x + 0.6, h + 0.9, 1.2), (x + 8.8, h - 1.0, 1.1)]), OCHRE, 0.5, soft=0.8, edge=0.6, cast=0.3, clip=m)
    b.put(b.ell(x + 1.4, h + 0.8, 1.5, 1.4), Ramp('16302a 2c5a48 4c8a6c 7cb894 aad8b4 dcf0d4'), 0.5, soft=0.8, form=0.4, edge=0.6)
    if act in ('glad', 'scared'):
        r.arms(WINE, lum=0.48, r=2.1, cuff=GOLD)
    else:
        u = (0 if k in (0.0, 0.5) else -1.4) if act == 'work' else 0
        a = r.arm(1, (10.4, 6.6 + u), WINE, lum=0.52, bend=2.0, r=2.1, cuff=GOLD)
        b.put(b.poly([(a[0] - 0.6, a[1] + 0.6), (a[0] + 1.8, a[1] + 0.6), (a[0] + 3.4, a[1] + 4.6), (a[0] + 0.6, a[1] + 6.4), (a[0] - 2.4, a[1] + 4.8)]), LEATH, 0.54, soft=1.2, form=0.36, edge=0.7, cast=0.3, folds=[([(a[0] + 0.4, a[1] + 1.4), (a[0] - 0.4, a[1] + 4)], 0.6, -0.24)])
        b.px(a[0] - 0.6, a[1] + 0.8, '#cf9f3e', 3, 1)
    b.put(b.ell(hx + 0.6, hy + 5.0, 4.8, 2.4), SKIN, 0.62, soft=1.4, form=0.3, edge=0.6, cast=0.4)
    r.skull(SKIN, lum=0.76, jaw=1.34)
    e0, e1, y = r.eyes(iris='#5a4a4a', brow='#2a2438', blush='#e09a80', mouth=None, wide=False)
    if act == 'glad':
        b.rows(e0 + 1, y + 4, ['###', '.#.'], {'#': '#7c3434'})
    b.rows(e0 - 1, y + 3, ['.##.##.', '#.....#'] if act != 'scared' else ['.##.##.', '.......'], {'#': '#2a2438'})
    for i, (yy, w0, rr) in enumerate(((-3.2, 6.0, 1.6), (-5.2, 5.8, 1.6), (-7.2, 4.8, 1.5))):
        b.put(b.limb([(hx - w0, hy + yy + 0.3, rr * 0.9), (hx, hy + yy - 1.1, rr), (hx + w0, hy + yy + 0.3, rr * 0.9)]), NAVY, 0.46 + i * 0.05, soft=1.1, form=0.36, edge=0.7, cast=0.4)
    b.put(b.ell(hx + 0.6, hy - 5.2, 1.6, 1.8), GOLD, 0.54, soft=0.7, form=0.4, edge=0.6); b.px(hx + 0.6, hy - 5.2, '#a94c38', 1, 1)


def phicong(b, act, k):
    """The pilot: a cracked leather jacket, a cap with ear flaps, goggles pushed up, a white scarf that lifts behind."""
    r = Rig(b, act, k, tall=1.6)
    hx, hy = r.hx, r.hy
    r.legs(MOSS, LEATH, r=1.8)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    f = 1.4 * sin(k * 2 * pi)
    tail = [(x - 2.6, n + 1.8, 1.2), (x - 6.6, n + 3.4 + f * 0.6, 1.7), (x - 9.0, n + 8.0 + f, 1.9), (x - 11.6, n + 11.4 - f * 0.6, 1.5)]
    b.put(b.limb(tail), PAPER, 0.52, soft=1.1, form=0.4, edge=0.8, cast=0.2, folds=[([(p[0] + 0.3, p[1] + 0.5) for p in tail], 0.7, -0.22)])
    if act == 'work':
        r.arm(-1, (-6.0, 9.0), LEATH, lum=0.4, glove=SOOT)
    r.torso(LEATH, 0.44, w=1.04, hem=0.4, form=0.38, extra=[([(x + 1.0, n + 3), (x + 1.0, h + 1)], 0.7, -0.3), ([(x - 4.6, h - 1.2), (x + 4.8, h - 1.4)], 0.6, 0.18)])
    b.put(b.limb([(x - 3.2, n + 0.8, 1.4), (x + 0.6, n + 2.0, 1.5), (x + 4.0, n + 0.8, 1.4)]), PAPER, 0.62, soft=1.0, tex='fine', grain=0.16, edge=0.6, cast=0.3)
    if act == 'work':
        r.arm(1, (6.4, -6.8 + (0 if k < 0.5 else 1)), LEATH, lum=0.52, bend=3.2, glove=SOOT)
    else:
        r.arms(LEATH, lum=0.48, glove=SOOT)
    r.skull(SKIN, lum=0.74)
    r.lock([(hx + 3.0, hy - 5, 1.2), (hx + 1.4, hy - 2.6, 0.8), (hx - 0.8, hy - 1.8, 0.2)], BRNH, 0.5)
    b.put(b.poly([(hx - 5.6, hy + 4.4), (hx - 6.4, hy - 0.6), (hx - 6.2, hy - 5.6), (hx - 3.0, hy - 9.4), (hx + 1.8, hy - 9.8), (hx + 5.6, hy - 7.0), (hx + 6.4, hy - 2.6), (hx + 5.6, hy + 2.4), (hx + 4.8, hy - 1.6), (hx + 3.4, hy - 3.8), (hx - 1.0, hy - 4.2), (hx - 3.6, hy - 2.2), (hx - 3.8, hy + 2.6)]), LEATH, 0.42, soft=1.9, form=0.38, fall=0.12, edge=0.7, cast=0.45,
          folds=[([(hx - 0.6, hy - 9.6), (hx - 1.0, hy - 4.4)], 0.6, -0.24), ([(hx - 5.6, hy - 1.6), (hx - 4.0, hy - 1.4)], 0.7, -0.2), ([(hx - 3.4, hy - 8.2), (hx - 5.0, hy - 5.2, 0.4)], 0.9, 0.16)])
    b.line([(hx - 6.2, hy - 5.0), (hx, hy - 6.2), (hx + 6.0, hy - 4.8)], 0.9, '#2d2833')
    for q in (-2.0, 3.2):
        b.put(b.ell(hx + q, hy - 5.8, 2.4, 2.1), GOLD, 0.4, soft=0.8, form=0.4, edge=0.7, cast=0.3); b.put(b.ell(hx + q, hy - 5.8, 1.6, 1.3), SKY, 0.5, soft=0.8, form=-0.3, edge=0.3, cast=0)
        b.px(hx + q - 0.8, hy - 6.4, '#c8d8d4')
    r.eyes(iris='#5c7a6a', brow='#35201e', mouth='#a8604e')


PEOPLE = [man, chutu, aoxam, bacu, cauam, nhaccong, thuypho, truonglang, beti, baho, phicong, gacden]
POSES = [('idle', 0.0), ('idle', 0.5), ('walk', 0.0), ('walk', 0.25), ('walk', 0.5), ('walk', 0.75), ('work', 0.0), ('work', 0.25), ('work', 0.5), ('work', 0.75), ('glad', 0.12), ('glad', 0.3), ('scared', 0.0)]
