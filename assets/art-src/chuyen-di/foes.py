"""The ones who are up to no good. The twelve columns of the monsters: move0-5, wind0-2, strike0-1, stun."""
from math import cos, pi, radians, sin

from rig import *  # noqa: F401,F403
from rig import Rig, lerp

COLUMNS = [('move', i / 6) for i in range(6)] + [('wind', 0.35), ('wind', 0.7), ('wind', 1.0), ('strike', 0), ('strike', 1), ('stun', 0)]


class Foe(Rig):
    def __init__(self, b, act, k, **o):
        self.pose, self.q = act, k
        lean = {'wind': -2.0 * k, 'strike': 3.0 if k else 2.2, 'stun': -0.8}.get(act, 0)
        super().__init__(b, 'walk' if act == 'move' else 'stand', k if act == 'move' else 0.0, lean=lean, **o)
        if act == 'wind' and k > 0.6 or act in ('strike', 'stun'):
            self.y += 1; self.sh += 1; self.hy += 1

    def leg(self, side, *a, **o):
        """Feet apart when a blow is coming or falling."""
        dx = {'wind': (-1.6 if side < 0 else 0.6) * self.q, 'strike': -3.4 if side < 0 else 2.6, 'stun': -0.8 if side < 0 else 0.8}.get(self.pose, 0)
        if not dx:
            return super().leg(side, *a, **o)
        # the walking leg already knows how to stride: borrow it
        act, s, c, st = self.act, self.s, self.c, self.stride
        self.act, self.s, self.c, self.stride = 'walk', side, 0.0, dx
        out = super().leg(side, *a, **o)
        self.act, self.s, self.c, self.stride = act, s, c, st
        return out

    def eyes(self, **o):
        if self.pose != 'stun':
            m = o.pop('mouth', '#5a2a2e')
            x0, x1, y = super().eyes(**{'angry': True, 'mouth': None, 'iris': '#5a4a54', **o})
            if m:
                if self.pose == 'strike':
                    self.b.rows(x0 + 1, y + 3, ['###', '#r#'], {'#': '#4a1c28', 'r': '#8a3a3c'})
                else:
                    self.b.px(x0 + 1, y + 4, m, 3, 1)
            return x0, x1, y
        X0 = round(self.hx) - 2; X1 = X0 + 5; Y = round(self.hy)
        for e in (X0, X1):
            self.b.rows(e - 1, Y - 1, ['#.#', '.#.', '#.#'], {'#': DARK})
        self.b.px(X0 + 2, Y + 3, '#5a2230', 2, 2)
        for i in range(3):
            t = i / 3 * 2 * pi + 0.5
            self.b.rows(self.hx + 9.4 * cos(t) - 1, self.hy - 13 + 2.6 * sin(t) - 1, ['.#.', '#o#', '.#.'], {'#': '#d8b04e', 'o': '#f6e9b8'}, only=False)
        self.e = X0, X1, Y
        return X0, X1, Y

    def swing(self, up=(-3.4, -9.4), out=(11, 2.4), rest=(7.4, 6.0)):
        """Where the weapon hand is: carried, drawn back over the shoulder, thrown forward."""
        if self.pose == 'wind':
            return lerp(rest[0], up[0], self.q), lerp(rest[1], up[1], self.q)
        if self.pose == 'strike':
            return out if self.q else (out[0] - 2.4, out[1] - 5)
        if self.pose == 'stun':
            return rest[0], rest[1] + 2.4
        return rest[0] - self.s * 0.8, rest[1] + abs(self.s) * 0.3

    def angle(self, rest=-60, up=-150, out=16):
        if self.pose == 'wind':
            return rest + (up - rest) * self.q
        if self.pose == 'strike':
            return out if self.q else out - 48
        return rest if self.pose == 'move' else 40


def blade(b, x, y, ang, n, wide=1.7, curve=0.0, ramp=STEEL, guard=GOLD, basket=False):
    """A sword from the hand: a dark back, a bright edge, a hard border between them."""
    pts, back = [], []
    for i in range(7):
        u = i / 6
        t = radians(ang + curve * u); r = 1.6 + n * u
        pts.append((x + r * cos(t), y + r * sin(t), wide * (1 - 0.72 * u ** 2.4)))
    e = 1 if curve >= 0 else -1
    b.put(b.limb(pts), ramp, 0.4, soft=0.7, form=0.2, fall=0, grain=0.03, edge=0.8, cast=0.3)
    for (px, py, pr), j in zip(pts[:-1], range(6)):
        t = radians(ang + curve * j / 6)
        back.append((px - sin(t) * pr * 0.45 * e, py + cos(t) * pr * 0.45 * e, 1))
    b.line(back + [(pts[-1][0], pts[-1][1], 0.4)], wide * 0.8, '#dfe6e4')
    t = radians(ang)
    b.put(b.limb([(x + 1.6 * cos(t) - 2.0 * sin(t), y + 1.6 * sin(t) + 2.0 * cos(t), 0.8), (x + 1.6 * cos(t) + 2.0 * sin(t), y + 1.6 * sin(t) - 2.0 * cos(t), 0.8)]), guard, 0.5, soft=0.6, form=0.5, edge=0.6)
    b.put(b.ell(x, y, 1.5, 1.4), SKIN if not basket else guard, 0.6, soft=0.8, edge=0.5, cast=0) if basket else None


def stripes(b, m, x, y0, colour, n=6, step=2.4, w=0.95, bend=0.8, wide=8):
    for j in range(n):
        y = y0 + j * step
        b.line([(x - wide, y - bend), (x, y + bend * 0.6), (x + wide, y - bend)], w, colour, a=0.85, clip=m)


def kerchief(r, ramp, spots=None, lum=0.5):
    b, hx, hy = r.b, r.hx, r.hy
    f = r.s * 0.8
    b.put(b.limb([(hx - 5.4, hy - 2.6, 1.0), (hx - 8.4, hy - 0.6, 1.2), (hx - 9.4 - f, hy + 3.2, 0.5)]), ramp, lum - 0.06, soft=0.9, edge=0.7)
    b.put(b.limb([(hx - 5.4, hy - 3.0, 1.0), (hx - 9.2, hy - 3.0, 1.1), (hx - 11.4 - f, hy - 1.0, 0.4)]), ramp, lum, soft=0.9, edge=0.7)
    m = b.put(b.poly([(hx - 5.8, hy - 1.8), (hx - 6.2, hy - 5.0), (hx - 3.4, hy - 8.6), (hx + 1.0, hy - 9.4), (hx + 4.8, hy - 7.4), (hx + 6.0, hy - 3.6), (hx + 5.6, hy - 1.8), (hx, hy - 3.4)]), ramp, lum, soft=1.9, form=0.34, fall=0.2, edge=0.7, cast=0.45,
              folds=[([(hx - 5.4, hy - 3.6), (hx - 1.0, hy - 6.0), (hx + 2.8, hy - 8.4, 0.5)], 0.7, -0.2), ([(hx - 5.6, hy - 2.8), (hx + 0.4, hy - 4.6), (hx + 5.4, hy - 3.8, 0.6)], 0.7, -0.22)])
    if spots:
        for i, j in ((-3.6, -5.0), (-0.6, -7.4), (2.6, -5.6), (4.2, -3.6), (0.0, -4.4)):
            b.px(hx + i, hy + j, spots)
    return m


def haitac(b, act, k):
    """A pirate with a cutlass: striped shirt, one sleeve torn off, a sash, bare feet that know a deck."""
    r = Foe(b, act, k, tall=0.4)
    hx, hy = r.hx, r.hy
    r.legs(EARTH, TAN, bare=TAN)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    r.arm(-1, (-6.4 + r.s, 7.4) if act != 'strike' else (-8.6, 2.4), LINEN, skin=TAN, short=0.6, lum=0.5, bend=1.4)
    m = r.torso(LINEN, 0.58, hem=0.6)
    stripes(b, m, x, n + 3.4, '#3a4a68')
    b.put(b.poly([(x - 1.0, n - 0.2), (x + 2.4, n - 0.2), (x + 1.0, n + 3.6)]), TAN, 0.56, soft=0.8, edge=0.5, cast=0.2)
    r.belt(BRICK, knot=-2.6, h=1.3, y=-0.6)
    a = r.arm(1, r.swing(), LINEN, skin=TAN, short=0.55, lum=0.6, bend=1.4)
    blade(b, a[0], a[1], r.angle(), 12.5, wide=1.9, curve=24 if act != 'wind' else -20)
    r.skull(TAN, lum=0.68, jaw=1.12)
    b.wash(b.ell(hx + 0.4, hy + 3.8, 3.6, 1.6), '#4a3034', 0.45, 0.6, clip=r.facem)
    r.eyes(lash='#1c1420')
    kerchief(r, BRICK, '#dca888')
    b.px(hx - 5.2, hy + 2.4, '#d8b04e')


def haisung(b, act, k):
    """A pirate with a long musket: a captain's old coat, a three-cornered hat bitten by rats."""
    r = Foe(b, act, k, tall=0.8)
    hx, hy = r.hx, r.hy
    r.legs(LINEN, SOOT, lum=0.4)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    r.torso(NAVY, 0.46, hem=4.6, flare=0.9, extra=[([(x + 1.0, n + 2), (x + 1.4, h + 5)], 0.8, -0.3)])
    b.put(b.poly([(x - 1.6, n), (x + 2.6, n), (x + 1.6, n + 5), (x + 1.2, h - 1), (x + 0.2, n + 5)]), LINEN, 0.56, soft=0.9, edge=0.6, cast=0.3)
    b.put(b.limb([(x - 4.6, n + 1.8, 0.8), (x + 0.2, n + 6, 0.8), (x + 4.6, h - 0.6, 0.8)]), LEATH, 0.5, soft=0.7, edge=0.6, cast=0.3)
    for i in (3.0, 6.0, 9.0):
        b.px(x - 1.4, n + i, '#b8893e')
    if act in ('move', 'stun'):
        L = (x - 2.4, r.sh + 7.4); R = (x + 6.4, r.sh + 3.6); ang = -36 if act == 'move' else 22
    else:
        kick = -2.0 if act == 'strike' and k else 0
        L = (x + 1.0 + kick, r.sh + 2.6); R = (x + 9.8 + kick, r.sh + 1.4); ang = -4
    c, s = cos(radians(ang)), sin(radians(ang))
    mx, my = (L[0] + R[0]) / 2, (L[1] + R[1]) / 2 - 0.4
    b.put(b.poly([(mx - 11.6 * c + 1.4 * s, my - 11.6 * s + 3.4 * c), (mx - 11.6 * c - 1.2 * s, my - 11.6 * s - 0.6 * c), (mx - 4 * c, my - 4 * s - 1.0), (mx + 8 * c, my + 8 * s - 0.8), (mx + 8 * c, my + 8 * s + 0.9), (mx - 4 * c, my - 4 * s + 1.4)]), WOOD, 0.42, soft=0.8, tex='lie', grain=0.1, edge=0.8, cast=0.4)
    b.put(b.limb([(mx - 4 * c, my - 4 * s - 1.1, 0.7), (mx + 15 * c, my + 15 * s - 1.1, 0.65)]), IRON, 0.6, soft=0.5, form=0.5, edge=0.7, cast=0.2)
    for q in (0, 6):
        b.line([(mx + q * c - 0.2, my + q * s - 1.8), (mx + q * c + 0.2, my + q * s + 1.0)], 0.8, '#b8893e')
    b.put(b.limb([(mx - 2.4 * c, my - 2.4 * s - 2.0, 0.6), (mx - 1.0 * c, my - 1.0 * s - 3.4, 0.7)]), IRON, 0.5, soft=0.5, edge=0.5)
    if act in ('move', 'stun'):
        r.arm(-1, (L[0] - x, L[1] - r.sh), NAVY, lum=0.42, bend=2.0, cuff=OCHRE); r.arm(1, (R[0] - x, R[1] - r.sh), NAVY, lum=0.5, bend=2.0, cuff=OCHRE)
    else:
        r.arm(-1, (L[0] - x, L[1] - r.sh), NAVY, lum=0.42, bend=2.4, cuff=OCHRE); r.arm(1, (R[0] - x, R[1] - r.sh), NAVY, lum=0.5, bend=1.6, cuff=OCHRE)
    if act == 'strike' and k == 0:
        fx, fy = mx + 18.5 * c, my - 1.6
        hot = Ramp('7a2c1c c25a24 ec9438 fac858 fdeaa0 fffbe4')
        b.put(b.poly([(fx - 3, fy), (fx - 0.6, fy - 2.0), (fx + 0.6, fy - 5.0), (fx + 1.8, fy - 1.8), (fx + 7.4, fy - 1.2), (fx + 3.0, fy + 0.8), (fx + 2.8, fy + 4.0), (fx + 0.2, fy + 1.8)], False), hot, 0.6, soft=1.6, form=-0.4, fall=0, edge=0, cast=0)
        b.px(fx - 0.4, fy - 1.2, '#fffbe4', 3, 2)
    r.mop(BRNH, 6.0, -6, 3.0, 0.34)
    r.skull(SKIN, lum=0.7, jaw=0.96)
    r.lock([(hx - 4.6, hy - 4, 1.3), (hx - 5.8, hy + 0.6, 1.1), (hx - 5.2, hy + 4.6, 0.3)], BRNH, 0.42)
    r.lock([(hx + 1.6, hy - 5, 1.4), (hx - 0.6, hy - 2.8, 1.0), (hx - 3.0, hy - 1.6, 0.2)], BRNH, 0.46)
    r.eyes(brow='#35201e')
    b.put(b.poly([(hx - 10.4, hy - 4.4), (hx - 6.6, hy - 8.2), (hx - 1.4, hy - 10.4), (hx + 3.0, hy - 10.2), (hx + 7.4, hy - 8.0), (hx + 10.6, hy - 3.4), (hx + 5.8, hy - 3.2), (hx + 0.6, hy - 4.8), (hx - 5.0, hy - 3.2)]), SOOT, 0.44, soft=1.7, form=0.34, fall=0.1, edge=0.8, cast=0.5, folds=[([(hx - 6.4, hy - 7.4), (hx - 1.0, hy - 6.6), (hx + 6.6, hy - 7.2)], 0.8, -0.2)])
    b.line([(hx - 9.8, hy - 4.6), (hx - 5.0, hy - 4.0), (hx + 0.6, hy - 5.6), (hx + 5.8, hy - 4.0), (hx + 10.0, hy - 4.0)], 0.7, '#a07c40')
    b.rows(hx - 0.6, hy - 8.6, ['##', '##'], {'#': '#d9cfbe'})


def haipao(b, act, k):
    """A stout pirate with a powder keg: a bare chest, a waistcoat that has never closed."""
    r = Foe(b, act, k, tall=0.2, wide=1.3, stride=3.2)
    hx, hy = r.hx, r.hy
    r.legs(NAVY, SOOT, r=2.0)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    if act == 'wind':
        r.arm(-1, (lerp(-3.0, -5.0, k), lerp(6, -11, k)), TAN, skin=TAN, short=1, r=2.3, lum=0.5)
    elif act == 'strike':
        r.arm(-1, (-9.4, 3.6), TAN, skin=TAN, short=1, r=2.3)
    m = b.put(b.poly([(x - 2.4, n - 0.2), (x + 3.2, n - 0.2), (x + 6.6, n + 2.0), (x + 8.2, n + 8.0), (x + 6.8, h + 1.4), (x - 5.8, h + 1.4), (x - 6.6, n + 7), (x - 6.0, n + 2.2)]), TAN, 0.56, soft=2.6, form=0.34, fall=0.18, edge=0.7,
              folds=[([(x + 0.8, n + 3), (x + 1.2, n + 9, 0.6)], 0.8, -0.14), ([(x - 1.6, n + 4.6), (x + 0.8, n + 5.4), (x + 4.0, n + 4.4)], 0.8, -0.16)])
    b.px(x + 1.4, h - 3.0, '#7a4630')
    for q, pts in ((-1, [(x - 6.2, n + 1.4), (x - 2.0, n - 0.2), (x - 2.4, n + 6), (x - 3.0, h + 1.2), (x - 6.6, h + 1.0), (x - 7.4, n + 6)]), (1, [(x + 3.4, n - 0.2), (x + 6.8, n + 1.6), (x + 9.0, n + 7), (x + 7.6, h + 1.0), (x + 5.0, h + 1.2), (x + 4.8, n + 6)])):
        b.put(b.poly(pts), WINE, 0.46 if q < 0 else 0.4, soft=1.4, form=0.3, fall=0.16, edge=0.7, cast=0.35, folds=[([(pts[2][0] - q * 1.6, n + 3), (pts[2][0] - q * 1.0, h)], 0.8, -0.18)])
    b.put(b.limb([(x - 6.0, h + 0.4, 1.3), (x + 1.0, h + 1.8, 1.4), (x + 7.0, h + 0.2, 1.3)]), LEATH, 0.4, soft=0.9, edge=0.7, cast=0.4)
    b.put(b.ell(x + 1.2, h + 1.6, 1.7, 1.5), GOLD, 0.5, soft=0.7, form=0.5, edge=0.6)

    def keg(kx, ky):
        g = b.put(b.poly([(kx - 4.6, ky - 4.0), (kx, ky - 4.6), (kx + 4.6, ky - 4.0), (kx + 5.6, ky), (kx + 4.6, ky + 4.2), (kx, ky + 4.8), (kx - 4.6, ky + 4.2), (kx - 5.6, ky)]), WOOD, 0.46, soft=1.8, form=0.36, fall=0.1, tex='up', grain=0.14, edge=0.85, cast=0.45)
        for q in (-3.0, -1.0, 1.2, 3.2):
            b.line([(kx + q * 0.9, ky - 4.6), (kx + q * 1.1, ky), (kx + q * 0.9, ky + 4.8)], 0.4, '#2c1b1a', a=0.7, clip=g)
        for q in (-2.6, 2.6):
            b.line([(kx - 6, ky + q - 0.4), (kx, ky + q + 0.5), (kx + 6, ky + q - 0.4)], 1.0, '#3c404c', clip=g); b.line([(kx - 5, ky + q - 0.7), (kx - 1, ky + q + 0.0)], 0.4, '#8a8f98', a=0.8, clip=g)
        b.line([(kx + 1.4, ky - 4.4), (kx + 2.6, ky - 6.6), (kx + 4.6, ky - 7.4)], 0.6, '#d8c39a')
        b.rows(kx + 4.0, ky - 9.0, ['.o', 'ow', 'oo'], {'o': '#e8883a', 'w': '#fff0b4'}, only=False)
    if act == 'wind':
        a = r.arm(1, (lerp(6.4, -0.6, k), lerp(5, -12.4, k)), TAN, skin=TAN, short=1, r=2.3, lum=0.56); hand = (a[0] - 2.4, a[1] - 3.4)
    elif act == 'strike':
        r.arm(1, (11.4, -0.4), TAN, skin=TAN, short=1, r=2.3); hand = None
    else:
        hand = None
        keg(x + 2.0, r.sh + 5.4)
        r.arm(-1, (-2.0, 10.2), TAN, skin=TAN, short=1, bend=2.6, r=2.2, lum=0.5); r.arm(1, (6.4, 10.0), TAN, skin=TAN, short=1, bend=2.4, r=2.2)
    r.skull(TAN, lum=0.66, jaw=1.24)
    r.eyes(mouth=None, lash='#1c1420')
    for i, (dx, L, w0) in enumerate(((-3.6, 3.6, 1.5), (4.0, 3.4, 1.4), (-1.6, 5.8, 1.6), (2.6, 5.6, 1.6), (0.5, 7.0, 1.7))):
        r.lock([(hx + dx, hy + 3.4, w0), (hx + dx * 1.15, hy + 3.2 + L * 0.55, w0 * 0.85), (hx + dx * 1.0 + 0.4, hy + 3.4 + L, 0.2)], BRNH, 0.4 + 0.1 * (i % 2), edge=0.5)
    b.px(hx - 0.6, hy + 3.4, '#5a2230' if act != 'strike' else '#4a1c28', 3, 1 if act != 'strike' else 2)
    kerchief(r, NAVY, lum=0.52)
    b.px(hx - 5.4, hy + 2.4, '#d8b04e', 1, 2)
    if hand:
        keg(*hand)


def cuop(b, act, k):
    """A highwayman: a patched coat of leaves and mud, a scarf over the nose, a club with nails in it."""
    r = Foe(b, act, k, tall=0.4)
    hx, hy = r.hx, r.hy
    r.legs(SOOT, LEATH)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    r.arm(-1, (-6.4 + r.s, 7.4), MOSS, lum=0.4, cuff=LEATH)
    a = (x + r.swing(up=(-2.4, -9.0), out=(11.4, 0.6))[0], r.sh + r.swing(up=(-2.4, -9.0), out=(11.4, 0.6))[1])
    t = radians(r.angle(-58, -138, 4))

    def club():
        c, s = cos(t), sin(t)
        b.put(b.limb([(a[0] - 2.6 * c, a[1] - 2.6 * s, 0.9), (a[0] + 6 * c, a[1] + 6 * s, 1.4), (a[0] + 12.6 * c, a[1] + 12.6 * s, 2.5)]), WOOD, 0.42, soft=1.0, form=0.34, tex='up', grain=0.14, edge=0.85, cast=0.35)
        for q, o in ((7.6, 1.9), (10.4, -2.4), (12.6, 2.6), (13.6, -1.6)):
            b.px(a[0] + q * c - o * s, a[1] + q * s + o * c, '#c8cfce', only=False)
    if act == 'wind':
        club()
    r.torso(MOSS, 0.44, hem=2.6, flare=0.6)
    b.put(b.poly([(x + 1.8, h - 3.4, 1), (x + 4.4, h - 3.8, 1), (x + 4.6, h - 0.8, 1), (x + 2.2, h - 0.6, 1)], False), EARTH, 0.5, soft=0.5, edge=0.4, cast=0.1, clip=r.body)
    b.put(b.limb([(x - 4.4, n + 2.0, 0.9), (x + 0.4, n + 6.4, 0.9), (x + 4.6, h - 1.0, 0.9)]), LEATH, 0.46, soft=0.7, edge=0.6, cast=0.3)
    r.belt(LEATH, h=1.0)
    if act != 'wind':
        club()
    r.arm(1, (a[0] - x, a[1] - r.sh), MOSS, lum=0.48, bend=1.4, cuff=LEATH)
    r.mop(INKH, 5.6, -6, 2.6, 0.34)
    r.skull(SKIN, lum=0.66)
    r.eyes(mouth=None)
    f = r.s * 0.8
    b.put(b.limb([(hx - 4.8, hy + 2.6, 1.0), (hx - 8.4, hy + 4.0, 1.1), (hx - 10.6 - f, hy + 6.6, 0.4)]), WINE, 0.48, soft=0.9, edge=0.7)
    b.put(b.poly([(hx - 5.2, hy + 1.6), (hx - 0.6, hy + 2.8), (hx + 5.2, hy + 1.8), (hx + 4.4, hy + 5.4), (hx + 1.0, hy + 8.2), (hx - 3.4, hy + 5.8)]), WINE, 0.5, soft=1.2, form=0.32, fall=0.18, edge=0.7, cast=0.35, folds=[([(hx - 4.4, hy + 3.0), (hx + 0.4, hy + 5.0), (hx + 4.4, hy + 3.2)], 0.7, -0.22), ([(hx + 0.8, hy + 4.6), (hx + 1.0, hy + 7.6)], 0.7, -0.18)])
    # a conical hat with a broken rim
    m = b.put(b.poly([(hx - 11.6, hy - 1.6), (hx - 6.0, hy - 5.8), (hx + 0.2, hy - 10.6), (hx + 6.4, hy - 6.2), (hx + 11.4, hy - 1.8), (hx + 7.8, hy - 1.0), (hx + 6.6, hy - 2.2), (hx + 4.8, hy - 1.0), (hx - 0.4, hy - 2.6), (hx - 6.4, hy - 1.0)]), STRAW, 0.5, soft=2.0, form=0.3, fall=0.14, grain=0.08, tex='lie', edge=0.8, cast=0.6)
    hatweave(b, hx, hy, m)


def hatweave(b, hx, hy, m, top=-10.6, colour='#6a4a34'):
    for i in range(-5, 6):
        b.line([(hx + 0.2, hy + top), (hx + i * 2.3, hy - 1)], 0.4, colour, a=0.6, clip=m)
    for q in (0.4, 0.7):
        b.line([(hx - 12 * q, hy + top * (1 - q) - 1.2 * q), (hx, hy + top * (1 - q) + 0.2), (hx + 12 * q, hy + top * (1 - q) - 1.2 * q)], 0.45, colour, a=0.55, clip=m)


def cuopna(b, act, k):
    """A highwayman with a slingshot: thin as a rake, a hood too large, a bag of river stones."""
    r = Foe(b, act, k, tall=1.6, wide=0.88)
    hx, hy = r.hx, r.hy
    r.legs(EARTH, SOOT, r=1.5)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    aim = act in ('wind', 'strike')
    if not aim:
        r.arm(-1, (-5.6 + r.s, 8.0), EARTH, lum=0.42, r=1.5)
    r.torso(EARTH, 0.48, hem=1.6, flare=0.4)
    r.belt(LEATH, h=0.9)
    b.put(b.poly([(x - 5.6, h - 1.0), (x - 2.8, h - 1.2), (x - 2.0, h + 3.4), (x - 4.2, h + 4.8), (x - 6.6, h + 3.4)]), LEATH, 0.5, soft=1.1, form=0.36, edge=0.75, cast=0.35, folds=[([(x - 4.2, h - 0.4), (x - 4.4, h + 2.4)], 0.6, -0.24)])
    b.px(x - 5, h - 0.6, '#d8c39a', 2, 1)
    pull = k * 7.6 if act == 'wind' else 0
    fx, fy = r.arm(1, (10.0, -0.6) if aim else (7.4, 4.6), EARTH, lum=0.52, bend=1.0, r=1.5)
    b.put(b.limb([(fx, fy + 2.6, 0.8), (fx + 0.2, fy - 2, 0.9)]), WOOD, 0.72, soft=0.6, edge=0.7)
    for q in (-1, 1):
        b.put(b.limb([(fx + 0.2, fy - 1.8, 0.8), (fx + q * 2.6, fy - 5.2, 0.7)]), WOOD, 0.78, soft=0.6, edge=0.6)
    if aim:
        bx, by = r.arm(-1, (7.4 - pull, -0.8), EARTH, lum=0.44, bend=2.2, r=1.5)
    if act == 'wind':
        for q in (-1, 1):
            b.line([(fx + q * 2.2, fy - 4.8), (bx + 0.8, by - 0.6)], 0.5, '#80302b')
        b.put(b.ell(bx + 0.8, by - 0.8, 1.4, 1.3), STONEG, 0.62, soft=0.7, form=0.4, edge=0.6)
    else:
        b.line([(fx - 2.2, fy - 4.8), (fx + 0.2, fy - 3.0), (fx + 2.4, fy - 4.8)], 0.5, '#80302b')
    r.skull(SKIN, lum=0.6, ear=False)
    r.eyes(mouth=None)
    b.put(b.poly([(hx - 5.2, hy + 1.8), (hx, hy + 2.8), (hx + 5.0, hy + 1.8), (hx + 4.0, hy + 5.8), (hx, hy + 6.8), (hx - 4.2, hy + 5.6)]), SOOT, 0.46, soft=1.0, form=0.3, edge=0.7, cast=0.3, folds=[([(hx - 4, hy + 3.4), (hx + 0.4, hy + 4.8), (hx + 4, hy + 3.4)], 0.6, -0.2)])
    f = r.s * 0.8
    b.put(b.cut(b.poly([(hx - 5.4, hy + 6.4), (hx - 7.0, hy + 1.0), (hx - 6.8, hy - 4.8), (hx - 9.6, hy - 6.2 + f), (hx - 4.0, hy - 9.4), (hx + 1.6, hy - 10.0), (hx + 5.6, hy - 7.4), (hx + 6.8, hy - 2.6), (hx + 6.0, hy + 3.4), (hx + 4.6, hy + 6.4), (hx, hy + 8.4)]),
                b.poly([(hx - 4.4, hy + 1.6), (hx - 4.6, hy - 1.8), (hx - 2.2, hy - 4.6), (hx + 1.6, hy - 5.0), (hx + 4.8, hy - 3.0), (hx + 5.2, hy + 1.6), (hx + 3.8, hy + 5.0), (hx, hy + 6.2), (hx - 3.4, hy + 5.0)])),
          MOSS, 0.46, soft=1.8, form=0.36, fall=0.12, edge=0.75, cast=0.4, folds=[([(hx - 1.6, hy - 9.4), (hx - 4.4, hy - 5), (hx - 5.8, hy + 2, 0.6)], 0.7, -0.24), ([(hx + 4.0, hy - 7.6), (hx + 5.8, hy - 2.4), (hx + 5.4, hy + 3, 0.6)], 0.6, -0.18), ([(hx - 8.4, hy - 6.4 + f), (hx - 4.6, hy - 7.2, 0.6)], 0.7, -0.2)])


def thobat(b, act, k):
    """The slime catcher: a leather apron, gauntlets to the elbow, a net, and a jar on the back that moves."""
    r = Foe(b, act, k, tall=0.2, wide=1.06)
    hx, hy = r.hx, r.hy
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    j = b.put(b.poly([(x - 11.0, n + 1.0), (x - 6.0, n + 0.6), (x - 4.6, n + 5), (x - 5.4, n + 11), (x - 9.4, n + 11.6), (x - 12.4, n + 9.4), (x - 12.6, n + 4)]), SLIME, 0.46, soft=2.0, form=0.4, fall=-0.2, edge=0.7)
    b.px(x - 11.4, n + 3.0, '#e8f2c0', 1, 3); b.px(x - 9.2, n + 6.4, '#1c2a20', 1, 2); b.px(x - 6.8, n + 6.4, '#1c2a20', 1, 2)
    b.put(b.limb([(x - 11.0, n + 0.8, 1.1), (x - 5.6, n + 0.4, 1.1)]), LEATH, 0.5, soft=0.7, edge=0.7)
    r.legs(EARTH, SOOT)
    r.torso(OCHRE, 0.46, hem=0.6)
    b.put(b.poly([(x - 2.8, n + 2.0), (x + 3.8, n + 2.0), (x + 5.0, n + 7), (x + 5.8, h + 5.0, 1), (x - 4.6, h + 5.4, 1), (x - 4.0, n + 7)]), LEATH, 0.48, soft=1.6, form=0.3, fall=0.2, edge=0.7, cast=0.4, folds=[([(x + 0.4, h), (x + 0.2, h + 5)], 0.8, -0.2), ([(x - 3.4, h - 1.6), (x + 4.8, h - 1.8)], 0.6, -0.24)])
    b.wash(b.ell(x + 2.4, h + 2.2, 2.0, 2.4), '#5a8a42', 0.5, 0.6, clip=r.body)
    b.wash(b.ell(x - 1.8, n + 6, 1.0, 1.4), '#66ab4a', 0.5, 0.4)
    r.arm(-1, (-1.4, 5.4) if act in ('move', 'stun') else (3.4, -0.4), OCHRE, lum=0.42, bend=2.0, glove=LEATH, cuff=LEATH)
    hand = r.swing(up=(0.0, -9.0), out=(7.0, 1.6))
    ax, ay = x + hand[0], r.sh + hand[1]
    t = radians(r.angle(-64, -126, 12) if act != 'stun' else 30); c, s = cos(t), sin(t)
    b.put(b.limb([(ax - 6 * c, ay - 6 * s, 0.75), (ax + 11 * c, ay + 11 * s, 0.75)]), WOOD, 0.5, soft=0.6, tex='up', edge=0.7, cast=0.3)
    nx, ny = ax + 15.4 * c, ay + 15.4 * s
    ring = [(nx + 5.0 * cos(radians(q)), ny + 4.6 * sin(radians(q))) for q in range(0, 361, 24)]
    b.put(b.limb([(p[0], p[1], 0.62) for p in ring]), WOOD, 0.72, soft=0.5, form=0.4, edge=0.4)
    X, Y = round(nx), round(ny)
    for i in range(-4, 5):
        for j in range(-4, 5):
            if (i * i / 17 + j * j / 14) < 1:
                if (i + j) % 2 == 0:
                    b.thread(X + i, Y + j, '#cbbfa8' if (i - j) % 4 else '#a4988a')
    r.arm(1, hand, OCHRE, lum=0.52, bend=1.4, glove=LEATH, cuff=LEATH)
    r.skull(SKIN, lum=0.72)
    r.lock([(hx - 4.8, hy - 4, 1.2), (hx - 5.6, hy + 0.4, 1.0), (hx - 4.8, hy + 3.4, 0.3)], BRNH, 0.42)
    r.lock([(hx + 1.6, hy - 4.4, 1.3), (hx - 0.4, hy - 2.4, 0.9), (hx - 2.8, hy - 1.6, 0.2)], BRNH, 0.46)
    r.eyes(brow='#35201e')
    b.put(b.poly([(hx - 9.0, hy - 2.6), (hx - 5.0, hy - 5.0), (hx + 5.4, hy - 5.0), (hx + 9.0, hy - 2.4), (hx + 4.4, hy - 2.6), (hx, hy - 3.6), (hx - 4.6, hy - 2.4)]), LEATH, 0.42, soft=0.9, form=0.34, edge=0.8, cast=0.55)
    b.put(b.poly([(hx - 5.4, hy - 4.4), (hx - 5.0, hy - 8.6), (hx - 1.6, hy - 10.2), (hx + 2.4, hy - 10.2), (hx + 5.4, hy - 8.4), (hx + 5.8, hy - 4.4), (hx, hy - 5.4)]), LEATH, 0.5, soft=1.7, form=0.36, edge=0.6, cast=0.2, folds=[([(hx - 1, hy - 9.8), (hx - 1.4, hy - 6)], 0.7, -0.2)])
    b.line([(hx - 5.4, hy - 5.0), (hx, hy - 6.0), (hx + 5.8, hy - 5.0)], 0.9, '#5e8f44')


def linh(b, act, k):
    """A house guard: a lacquered straw hat with a tassel, a stave shod with iron, a lantern at the belt."""
    r = Foe(b, act, k, tall=1.0)
    hx, hy = r.hx, r.hy
    r.legs(LINEN, SOOT, lum=0.4)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    reach = {'wind': -7.6 * k, 'strike': 4.8 if k else 1.6}.get(act, 0)
    fight = act in ('wind', 'strike')
    if not fight:
        r.arm(-1, (-6.0 + r.s, 8.2), NAVY, lum=0.42, cuff=BRICK)
    r.torso(NAVY, 0.48, hem=3.6, flare=0.6)
    b.put(b.ell(x + 0.6, n + 6.8, 3.4, 3.6), LINEN, 0.56, soft=1.2, form=0.16, edge=0.5, cast=0.15)
    b.rows(x - 0.8, n + 5.0, ['#.#', '###', '.#.', '#.#'], {'#': '#7a3030'})
    r.belt(BRICK, knot=2.6, y=0.0)
    b.put(b.poly([(x - 6.4, h + 1.4), (x - 3.6, h + 1.4), (x - 3.0, h + 4.0), (x - 4.0, h + 6.4), (x - 6.2, h + 6.4), (x - 7.0, h + 4.0)]), Ramp('3a1a16 7a3a22 b8682e dc9a44 efc56a fae6a6'), 0.6, soft=1.0, form=0.2, edge=0.75, cast=0.3); b.line([(x - 5.0, h + 1.8), (x - 5.2, h + 6)], 0.5, '#8a4a26'); b.px(x - 6, h + 1.0, '#31343f', 3, 1); b.px(x - 6, h + 6.0, '#31343f', 3, 1)
    if fight:
        py = r.sh + 4.0
        b.put(b.limb([(x - 11 + reach, py + 1.2, 0.85), (x + 20 + reach, py - 0.6, 0.85)]), WOOD, 0.52, soft=0.6, tex='lie', edge=0.8, cast=0.4)
        b.put(b.limb([(x + 17.6 + reach, py - 0.5, 1.3), (x + 22 + reach, py - 0.8, 1.1)]), IRON, 0.6, soft=0.6, form=0.5, edge=0.7)
        r.arm(-1, (-2.0 + reach * 0.6, 4.6), NAVY, lum=0.42, bend=2.2, cuff=BRICK); r.arm(1, (7.4 + reach * 0.5, 3.6), NAVY, lum=0.5, bend=1.4, cuff=BRICK)
    else:
        ax, ay = x + 7.8, r.sh + 4.6
        tilt = 0.6 if act == 'move' else 5
        b.put(b.limb([(ax - tilt, -0.9, 0.85), (ax + tilt * 0.6, ay - 19, 0.85)]), WOOD, 0.52, soft=0.6, tex='up', edge=0.8, cast=0.3)
        b.put(b.limb([(ax + tilt * 0.5, ay - 16.4, 1.3), (ax + tilt * 0.6, ay - 20.6, 1.0)]), IRON, 0.6, soft=0.6, form=0.5, edge=0.7)
        r.arm(1, (7.8, 4.6), NAVY, lum=0.5, bend=1.4, cuff=BRICK)
    r.mop(INKH, 5.6, -5, 1.8, 0.34)
    r.skull(SKIN, lum=0.7)
    r.lock([(hx - 4.8, hy - 4, 1.1), (hx - 5.4, hy + 0.2, 0.9), (hx - 4.8, hy + 2.8, 0.3)], INKH, 0.42)
    r.eyes(brow='#2a2438')
    f = r.s * 0.6
    m = b.put(b.poly([(hx - 9.4, hy - 2.4), (hx - 4.6, hy - 6.4), (hx + 0.4, hy - 9.6), (hx + 5.2, hy - 6.4), (hx + 9.8, hy - 2.4), (hx + 5, hy - 2.2), (hx, hy - 3.4), (hx - 5, hy - 2.0)]), OCHRE, 0.5, soft=1.8, form=0.34, fall=0.16, edge=0.8, cast=0.6)
    hatweave(b, hx, hy, m, -9.6, '#5a3622')
    b.put(b.ell(hx + 0.4, hy - 10.0, 1.3, 1.1), GOLD, 0.56, soft=0.6, form=0.5, edge=0.6)
    b.put(b.limb([(hx + 0.2, hy - 10.4, 0.8), (hx - 3.0, hy - 10.8, 1.0), (hx - 5.8, hy - 7.6 + f, 0.9)]), BRICK, 0.54, soft=0.7, edge=0.6)


FOES = [haitac, haisung, haipao, cuop, cuopna, thobat, linh]
