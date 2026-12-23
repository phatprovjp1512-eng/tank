"""The two captains of the pirate ship, drawn 1.72 times as large as the others, so with more to look at."""
from math import cos, pi, radians, sin

from foes import COLUMNS, Foe, blade, stripes  # noqa: F401
from rig import *  # noqa: F401,F403
from rig import lerp

K = 1.72


def face(r, iris='#5a6a7a', brow='#35201e', patch=False, mouth=True, brows=1.0):
    """A face large enough to paint: lids, irises, a nose with a shadow, a mouth that shouts."""
    b, x, y = r.b, r.hx, r.hy
    if r.pose == 'stun':
        for e in (-2.0, 3.0):
            b.line([(x + e - 1, y - 0.6), (x + e + 1, y + 1.4)], 0.7, DARK); b.line([(x + e + 1, y - 0.6), (x + e - 1, y + 1.4)], 0.7, DARK)
        for i in range(3):
            t = i / 3 * 2 * pi + 0.5
            sx, sy = x + 10 * cos(t), y - 14.5 + 2.4 * sin(t)
            b.rows(sx - 1, sy - 1, ['..#..', '.#o#.', '#ooo#', '.#o#.', '..#..'], {'#': '#d8b04e', 'o': '#f6e9b8'}, only=False)
    else:
        for i, e in enumerate((-2.0, 3.0)):
            if patch and i:
                continue
            b.put(b.poly([(x + e - 1.2, y + 0.1), (x + e, y - 0.5), (x + e + 1.2, y + 0.1), (x + e + 0.9, y + 1.3), (x + e - 0.9, y + 1.3)]), LINEN, 0.72, soft=0.6, form=0.1, edge=0.3, cast=0)
            b.put(b.ell(x + e + 0.35, y + 0.5, 0.62, 0.85), Ramp('140e18 1c1622 2a2230 %s %s %s' % (iris[1:], iris[1:], iris[1:])), 0.34, soft=0.4, edge=0, cast=0)
            b.line([(x + e - 1.4, y + 0.1), (x + e, y - 0.65), (x + e + 1.4, y + 0.1)], 0.6, DARK)
        s = 1 if r.pose in ('strike', 'wind') else 0.5
        b.line([(x - 4.0, y - 1.9 - 0.4 * s, 0.7), (x - 2.0, y - 1.9, 1), (x - 0.5, y - 1.2 + 0.4 * s, 0.9)], 0.95 * brows, brow)
        b.line([(x + 1.5, y - 1.2 + 0.4 * s, 0.9), (x + 3.2, y - 1.9, 1), (x + 5.0, y - 1.9 - 0.4 * s, 0.7)], 0.95 * brows, brow)
    b.line([(x + 1.0, y + 0.6, 0.5), (x + 1.6, y + 2.0, 1), (x + 0.4, y + 2.2, 0.6)], 0.5, '#a8604e', a=0.9)
    if mouth:
        if r.pose in ('strike', 'stun'):
            b.put(b.ell(x + 0.8, y + 3.6, 1.5, 0.9), WINE, 0.12, soft=0.5, edge=0.4, cast=0); b.line([(x - 0.2, y + 3.1), (x + 1.8, y + 3.1)], 0.5, '#e6dccb')
        else:
            b.line([(x - 0.6, y + 3.6), (x + 0.8, y + 3.3), (x + 2.2, y + 3.7)], 0.5, '#6a2f32')


def noc(b, act, k):
    """Thuyền Trưởng Cá Nóc: a captain as round as a barrel, spines sewn into the coat, a silver hook."""
    r = Foe(b, act, k, tall=-0.6, wide=1.62, stride=3.0)
    puff = {'wind': 1 + 0.10 * k, 'strike': 0.97}.get(act, 1)
    r.legs(LINEN, SOOT, r=2.1, lum=0.42)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    hx, hy = r.hx, r.hy
    if act == 'wind':
        hand = r.swing(up=(-5.0, -10.4)); a = (x + hand[0] * 1.25, r.sh + hand[1])
        r.arm(1, (a[0] - x, a[1] - r.sh), WINE, lum=0.44, bend=2.0, r=2.3, cuff=GOLD); blade(b, a[0], a[1], r.angle(-62, -146), 15, wide=2.0, curve=-16)
    # coat tails behind the belly
    for q in (-1, 1):
        b.put(b.poly([(x + q * 5, n + 2), (x + q * 9.4 * puff, n + 3.4), (x + q * 11.6 * puff, n + 9), (x + q * 11.4 + r.sway, h + 6.6, 1), (x + q * 4 + r.sway, h + 7.2, 1), (x + q * 5, h - 2)]), WINE, 0.42 if q < 0 else 0.34, soft=2.0, form=0.34, fall=0.18, edge=0.7,
              folds=[([(x + q * 8.4, n + 6), (x + q * 8.0, h + 6.4)], 0.8, -0.2), ([(x + q * 10.6, n + 8), (x + q * 10.0, h + 6)], 0.7, -0.14)])
    m = b.put(b.poly([(x - 3.4, n + 0.6), (x + 4.2, n + 0.6), (x + 8.8 * puff, n + 4.2), (x + 10.0 * puff, n + 9.4), (x + 7.6 * puff, h + 2.2), (x + 0.8, h + 4.0), (x - 6.4 * puff, h + 2.0), (x - 8.6 * puff, n + 8.8), (x - 7.4 * puff, n + 3.8)]), LINEN, 0.58, soft=3.2, form=0.42, fall=0.2, edge=0.7, cast=0.4,
              folds=[([(x + 1.0, n + 3), (x + 1.4, h + 3)], 0.5, -0.12)])
    stripes(b, m, x + 0.8, n + 3.4, '#3a4a68', n=6, step=2.5, w=1.05, bend=-1.4, wide=11)
    b.wash(b.ell(x + 4.4, n + 11, 1.6, 1.2), '#8a5a3a', 0.4, 0.6, clip=m)
    # the coat over it, open: lapels, brass, spines at the seams
    for q in (-1, 1):
        pts = [(x + q * 2.6, n + 0.2), (x + q * 7.6, n + 1.4), (x + q * 11.0 * puff, n + 5.4), (x + q * 11.8 * puff, n + 10.4), (x + q * 10.0 * puff, h + 2.6), (x + q * 7.0 * puff, h + 2.8), (x + q * 8.0 * puff, n + 10), (x + q * 6.0 * puff, n + 4.4)]
        b.put(b.poly(pts), WINE, 0.5 if q < 0 else 0.42, soft=1.8, form=0.36, fall=0.16, edge=0.75, cast=0.45, folds=[([(x + q * 7.4, n + 3), (x + q * 9.6 * puff, n + 9), (x + q * 8.6, h + 2)], 0.7, -0.22)])
        b.line([(x + q * 2.8, n + 0.6), (x + q * 6.2 * puff, n + 4.6), (x + q * 8.1 * puff, n + 10), (x + q * 7.2 * puff, h + 2.4)], 0.55, '#b8893e')
        for i in range(3):
            b.put(b.ell(x + q * (7.4 + i * 0.7) * puff, n + 5.4 + i * 3.4, 0.62, 0.62), GOLD, 0.6, soft=0.4, form=0.5, edge=0.4, cast=0.2)
        for i in range(4):
            px, py = x + q * (9.6 + (1.6, 2.2, 1.9, 0.8)[i]) * puff, n + 2.8 + i * 3.6
            L = 2.8 + 1.2 * (puff - 1) * 10
            b.put(b.poly([(px - q * 0.8, py - 1.0, 1), (px + q * L, py - 1.6 + i * 0.7, 1), (px - q * 0.8, py + 1.2, 1)], False), BONE, 0.62, soft=0.7, form=0.4, edge=0.6, cast=0.3)
    b.put(b.limb([(x - 7.8 * puff, h + 0.4, 1.3), (x + 0.8, h + 2.6, 1.5), (x + 9.0 * puff, h + 0.2, 1.3)]), LEATH, 0.42, soft=0.9, form=0.36, edge=0.75, cast=0.4)
    b.put(b.poly([(x - 1.2, h + 0.8, 1), (x + 3.0, h + 0.8, 1), (x + 3.0, h + 4.0, 1), (x - 1.2, h + 4.0, 1)], False), GOLD, 0.52, soft=0.7, form=0.5, edge=0.7)
    b.put(b.poly([(x - 0.1, h + 1.8, 1), (x + 1.9, h + 1.8, 1), (x + 1.9, h + 3.0, 1), (x - 0.1, h + 3.0, 1)], False), LEATH, 0.3, soft=0.4, edge=0.2, cast=0)
    # the hook
    lx, ly = r.arm(-1, (-12.0, 6.6) if act != 'strike' else (-13.0, 1.6), WINE, lum=0.44, bend=1.6, r=2.3, cuff=GOLD, glove=IRON)
    b.put(b.limb([(lx, ly + 0.6, 0.9), (lx - 0.4, ly + 3.0, 0.75), (lx - 2.2, ly + 4.6, 0.7), (lx - 4.0, ly + 3.4, 0.6), (lx - 4.0, ly + 1.6, 0.3)]), STEEL, 0.62, soft=0.5, form=0.6, edge=0.7)
    if act != 'wind':
        hand = r.swing(out=(11.4, 1.8)); a = r.arm(1, (hand[0] * 1.3, hand[1]), WINE, lum=0.5, bend=1.8, r=2.3, cuff=GOLD)
        blade(b, a[0], a[1], r.angle(-62, -146, 14), 15, wide=2.0, curve=22)
        b.put(b.ell(a[0], a[1], 1.7, 1.5), GOLD, 0.46, soft=0.7, form=0.5, edge=0.6)
    # head: side whiskers, a moustache to moor a boat to, a hat with a red plume
    r.mop(BRNH, 6.4, -6, 3.0, 0.34)
    r.skull(SKIN, lum=0.7, jaw=1.36, neck=False)
    b.put(b.ell(hx + 0.6, hy + 5.0, 4.4, 1.9), SKIN, 0.58, soft=1.0, form=0.3, edge=0.5, cast=0.3)
    b.wash(b.ell(hx - 2.8, hy + 2.4, 1.4, 1.0), '#c8644e', 0.4, 0.5); b.wash(b.ell(hx + 4.4, hy + 2.4, 1.2, 1.0), '#c8644e', 0.4, 0.5)
    face(r, brow='#4a2c22', brows=1.3)
    for q in (-1, 1):
        for i in range(2):
            r.lock([(hx + 0.4 + q * 4.6, hy - 2.4 + i * 2, 1.2), (hx + 0.4 + q * 5.8, hy + 1.6 + i * 1.6, 1.3), (hx + 0.4 + q * 6.6, hy + 4.6 + i * 1.2, 0.2)], BRNH, 0.46 + 0.06 * i)
    if act != 'stun':
        for q in (-1, 1):
            r.lock([(hx + 1.0, hy + 2.7, 1.0), (hx + 1.0 + q * 3.0, hy + 3.6, 1.3), (hx + 1.0 + q * 6.4, hy + 2.4, 0.9), (hx + 1.0 + q * 8.0, hy + 0.4, 0.2)], BRNH, 0.56, cast=0.4)
    f = r.s * 0.8
    for i, (dx, dy) in enumerate(((-15.4, -11.0), (-13.6, -14.0), (-10.0, -16.0))):
        r.lock([(hx - 4.6, hy - 8.6, 1.0), (hx - 9.0 + i, hy - 12.0 - i * 0.8, 1.7), (hx + dx, hy + dy + f, 0.3)], BRICK, 0.44 + 0.06 * i, edge=0.6)
    b.put(b.poly([(hx - 12.4, hy - 3.6), (hx - 9.0, hy - 8.0), (hx - 3.4, hy - 11.4), (hx + 1.4, hy - 12.4), (hx + 6.0, hy - 10.8), (hx + 10.6, hy - 7.2), (hx + 13.0, hy - 2.8), (hx + 7.0, hy - 2.6), (hx + 0.8, hy - 4.6), (hx - 6.0, hy - 2.8)]), SOOT, 0.44, soft=2.0, form=0.38, fall=0.12, edge=0.8, cast=0.55,
          folds=[([(hx - 8.4, hy - 6.6), (hx - 1.4, hy - 6.6), (hx + 3.6, hy - 6.8), (hx + 9.6, hy - 6.0)], 0.9, -0.2), ([(hx - 5.6, hy - 9.6), (hx - 6.4, hy - 6.6, 0.4)], 0.8, 0.14)])
    b.line([(hx - 11.8, hy - 3.9), (hx - 6.0, hy - 3.6), (hx + 0.8, hy - 5.4), (hx + 7.0, hy - 3.4), (hx + 12.4, hy - 3.2)], 0.9, '#b8893e'); b.line([(hx - 11.4, hy - 4.3), (hx - 6.0, hy - 4.0), (hx + 0.8, hy - 5.8)], 0.4, '#ecd38a', a=0.8)
    X, Y = hx + 0.9, hy - 8.4       # a fish bone instead of the usual skull
    b.line([(X - 2.6, Y), (X + 2.6, Y)], 0.55, '#ddd2bc'); b.put(b.ell(X + 3.0, Y, 1.1, 1.2), BONE, 0.72, soft=0.5, edge=0.4, cast=0)
    for i in (-1.8, -0.6, 0.8):
        b.line([(X + i - 0.5, Y - 1.2), (X + i, Y), (X + i - 0.5, Y + 1.2)], 0.45, '#ddd2bc')
    b.line([(X - 3.8, Y - 1.2), (X - 2.6, Y), (X - 3.8, Y + 1.2)], 0.5, '#ddd2bc')


def phonhi(b, act, k):
    """Phó Nhì Mắt Chột: long, lean and patient. One eye, two pistols in the sash, a straight sword."""
    r = Foe(b, act, k, tall=5.4, wide=0.98, stride=4.6)
    hx, hy = r.hx, r.hy
    r.mop(INKH, 6.2, -6, 6.4, 0.34)
    r.legs(SOOT, LEATH, r=1.8)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    hand = r.swing(up=(-4.4, -9.6), out=(11.6, 0.4), rest=(7.8, 6.6))
    if act == 'wind':
        a = r.arm(1, hand, NAVY, lum=0.4, bend=1.6, cuff=WINE); blade(b, a[0], a[1], r.angle(-60, -150, 6), 17, wide=1.25)
    r.arm(-1, (-6.8 + r.s, 9.0) if act != 'strike' else (-9.4, 3.0), NAVY, lum=0.4, bend=1.4, cuff=WINE)
    m = r.torso(NAVY, 0.44, hem=9.0, flare=1.6, form=0.34, extra=[([(x + 0.8, n + 9), (x + 1.2 + r.sway, h + 10)], 1.0, -0.34)])
    b.wash(b.poly([(x - 9, h + 7), (x + 9, h + 7), (x + 9, h + 12), (x - 9, h + 12)]), '#2a2024', 0.4, 1.2, clip=m)
    b.put(b.poly([(x - 1.8, n), (x + 3.0, n), (x + 2.4, n + 6), (x + 1.8, h - 1.4), (x - 0.4, h - 1.4), (x - 1.0, n + 6)]), LINEN, 0.6, soft=1.0, form=0.24, edge=0.7, cast=0.4, folds=[([(x + 0.6, n + 2), (x + 0.6, h - 2)], 0.6, -0.2), ([(x - 0.8, n + 4), (x + 1.0, n + 7, 0.5)], 0.6, -0.14)])
    for q in (-1, 1):      # lapels and two rows of brass
        b.put(b.poly([(x + 0.6 + q * 1.8, n + 0.2), (x + 0.6 + q * 4.0, n + 1.6), (x + 0.6 + q * 3.4, n + 5.4), (x + 0.6 + q * 1.2, n + 8.6)]), NAVY, 0.58 if q < 0 else 0.5, soft=0.8, edge=0.7, cast=0.3)
        for i in range(4):
            b.put(b.ell(x + 0.6 + q * 3.2, n + 7.0 + i * 1.9, 0.45, 0.45), GOLD, 0.6, soft=0.3, form=0.5, edge=0.3, cast=0.1)
    r.belt(WINE, h=1.4, knot=-2.4, y=-0.6)
    for i in (-2.6, 2.4):  # pistols
        b.put(b.limb([(x + i, h + 1.6, 0.7), (x + i + 0.8, h - 1.4, 0.85), (x + i + 2.4, h - 3.2, 0.95)]), WOOD, 0.5, soft=0.6, form=0.4, edge=0.75, cast=0.3); b.line([(x + i - 0.4, h - 0.6), (x + i + 1.6, h - 0.2)], 0.5, '#b8893e')
    if act != 'wind':
        a = r.arm(1, hand, NAVY, lum=0.48, bend=1.6, cuff=WINE); blade(b, a[0], a[1], r.angle(-60, -150, 6), 17, wide=1.25)
    r.skull(TAN, lum=0.7, jaw=0.94)
    b.wash(b.poly([(hx + 3.2, hy + 0.6), (hx + 4.6, hy + 1.0), (hx + 3.0, hy + 3.4), (hx + 2.0, hy + 3.2)]), '#7a4632', 0.35, 0.3, clip=r.facem)
    face(r, iris='#8a9a9c', brow='#1c1622', patch=act != 'stun')
    b.line([(hx - 3.4, hy + 1.8), (hx - 2.2, hy + 4.0)], 0.4, '#e0b094')
    if act != 'stun':
        b.line([(hx - 4.6, hy - 4.4), (hx + 1.6, hy - 1.2), (hx + 5.0, hy + 0.2)], 0.5, '#1a1220')
        b.put(b.poly([(hx + 1.7, hy - 1.0), (hx + 4.4, hy - 0.8), (hx + 4.4, hy + 1.2), (hx + 3.0, hy + 2.0), (hx + 1.8, hy + 1.2)]), SOOT, 0.34, soft=0.6, form=0.4, edge=0.5, cast=0.2)
    r.lock([(hx + 0.8, hy + 4.4, 0.9), (hx + 1.0, hy + 6.0, 0.8), (hx + 0.8, hy + 7.8, 0.15)], INKH, 0.4)
    b.line([(hx - 0.8, hy + 2.9), (hx + 0.9, hy + 2.6), (hx + 2.6, hy + 2.9)], 0.55, '#241c30')
    r.lock([(hx - 4.4, hy - 4, 1.3), (hx - 5.8, hy + 1.2, 1.3), (hx - 6.0, hy + 5.8, 1.0), (hx - 5.0 - r.s * 0.4, hy + 9.4, 0.2)], INKH, 0.42)
    r.lock([(hx + 4.8, hy - 4, 1.0), (hx + 5.8, hy + 1.0, 1.0), (hx + 5.6, hy + 5.6, 0.2)], INKH, 0.38)
    r.lock([(hx + 0.6, hy - 5, 1.3), (hx - 1.6, hy - 2.8, 1.0), (hx - 3.8, hy - 1.4, 0.2)], INKH, 0.48)
    f = r.s * 0.8
    r.lock([(hx - 4.0, hy - 7.4, 0.9), (hx - 9.0, hy - 11.6, 1.4), (hx - 13.6, hy - 9.6 + f, 0.3)], SNOWH, 0.6, edge=0.6)
    b.put(b.poly([(hx - 11.6, hy - 2.8), (hx - 7.0, hy - 5.6), (hx + 0.4, hy - 6.4), (hx + 7.4, hy - 5.4), (hx + 12.0, hy - 3.4), (hx + 6.0, hy - 2.6), (hx + 0.4, hy - 3.8), (hx - 5.6, hy - 2.0)]), NAVY, 0.4, soft=1.0, form=0.36, edge=0.8, cast=0.55)
    b.put(b.poly([(hx - 5.6, hy - 5.0), (hx - 5.4, hy - 9.0), (hx - 2.4, hy - 11.0), (hx + 0.4, hy - 10.2), (hx + 3.4, hy - 11.0), (hx + 5.8, hy - 9.0), (hx + 6.2, hy - 5.0), (hx + 0.4, hy - 6.4)]), NAVY, 0.5, soft=1.7, form=0.36, fall=0.16, edge=0.65, cast=0.2, folds=[([(hx + 0.4, hy - 10), (hx + 0.4, hy - 7.6, 0.4)], 1.0, -0.22)])
    b.put(b.limb([(hx - 5.6, hy - 5.6, 0.8), (hx + 0.4, hy - 6.9, 0.8), (hx + 6.2, hy - 5.6, 0.8)]), WINE, 0.54, soft=0.6, edge=0.5, cast=0.2)


LEADERS = [noc, phonhi]
