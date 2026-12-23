"""A body for the people of the trips: small face under real hair, thin arms, cloth that hangs.
Three-quarter view, a little turned to the right; feet at (0, 0), about 43 pixels tall like the heroes."""
from math import cos, pi, radians, sin

from brush import Ramp

# Muted, hue-shifted: shadows go to violet, lights go to straw. No white ends except bone, paper and steel.
SKIN = Ramp('4a2430 7d463f b9775c dda47d f3c79b fbdcb4')
TAN = Ramp('38191f 663431 98583f c08056 daa373 ecc090')
OLD = Ramp('4a2a30 7a4a42 ad7860 cfa07e e4bf9b f1d8b8')
INKH = Ramp('120e1c 1f1b30 302c47 45415f 5f5c7c 8583a0')      # black hair
BRNH = Ramp('1c0f12 35201e 54342a 744c38 95694c b58a66')
SNOWH = Ramp('4b4556 746e7e 9c98a3 bfbcc0 d9d6d4 ebe8e2')
LINEN = Ramp('453a4a 6f6470 9c9294 c2b9b0 ddd5c6 efe8d8')      # unbleached cotton, the white of clothes
MOSS = Ramp('17201f 28372f 40553e 5e764f 82975f a7b67c')
TEAL = Ramp('131e28 1f3640 2f535a 437475 629590 8cb5a6')
NAVY = Ramp('10131f 1b2236 2b3650 3f4f6d 5c6f8c 8295aa')
SKY = Ramp('1c2438 304058 4b6480 6c8aa2 95aebb bccbcb')
PLUM = Ramp('1e1220 3a2034 5a324a 7e4c60 a26f7a c29a98')
WINE = Ramp('200d17 421724 662330 8a3a3c ab5c4c c7866a')
BRICK = Ramp('26101a 511c24 80302b a94c38 c8744e dda075')
OCHRE = Ramp('2e1a18 5a3622 875a2c b2823c d1a856 e6ca82')
OIL = Ramp('33210f 6a4418 a07024 cb9a34 e2bb58 efd68c')         # an oilskin
EARTH = Ramp('1c1214 38241f 583c2d 7b5a40 9c7a57 bb9c76')
SOOT = Ramp('0f0c14 1c1822 2d2833 413b47 5a535e 7b737a')
STONEG = Ramp('1e1c28 34333f 50505b 717279 95958f b7b5a8')
LEATH = Ramp('1a0f12 351d18 563322 7c5030 a27445 c29b68')
WOOD = Ramp('1f1416 3c271f 5f402c 83603e a58257 c4a678')
STRAW = Ramp('33231f 624631 957245 bf9a5a d8ba7a ead7a4')
GOLD = Ramp('3a2016 70421c a67028 cf9f3e e8c868 f8eaa8')
STEEL = Ramp('14161f 2c3240 505a68 8691a0 bcc5c9 eef0ea')
IRON = Ramp('0f0f16 1d1f29 31343f 4c505a 72767c a0a29e')
PAPER = Ramp('5a4638 8c7252 b99f74 d8c39a ebdcb8 f6eed6')
BONE = Ramp('4a3a3c 7a6658 a8947a cbb99a e0d3b6 f0e8d2')
SLIME = Ramp('16301f 27562c 3f8138 66ab4a 9acb66 d0e89c')
DARK = '#1a1220'


def lerp(a, b, t):
    return a + (b - a) * t


class Rig:
    def __init__(self, b, act, k, tall=0.0, wide=1.0, head=1.0, lean=0.0, stride=4.2):
        self.b, self.act, self.k, self.wide, self.H = b, act, k, wide, head
        self.s = sin(k * 2 * pi) if act == 'walk' else 0.0
        c = cos(k * 2 * pi) if act == 'walk' else 0.0
        self.c = c
        self.stride = stride
        # whole pixels only: a body that moves by half a pixel flickers
        self.y = {'idle': 1 if k > 0.4 else 0, 'walk': 1 if abs(self.s) > 0.7 else 0, 'glad': -1 if k > 0.2 else 0, 'scared': 1, 'work': 1 if 0.4 < k < 0.8 else 0}.get(act, 0)
        self.lean = lean + (0.6 if act == 'walk' else 0) + (-0.8 if act == 'scared' else 0)
        self.hip = -11.6 - tall * 0.5
        self.neck = -21.6 - tall
        self.sh = self.neck + 2.0 + self.y
        self.x = self.lean * 0.5
        self.hx, self.hy = 0.7 + self.lean, self.neck - 4.6 * head + self.y
        self.sway = self.s * 1.0

    # ---- legs and feet
    def leg(self, side, ramp, shoe=LEATH, r=1.75, lum=0.46, cuff=None, bare=None, foot=True, up=None):
        """side -1: the far leg (left in the picture), 1: the near one."""
        b, w = self.b, self.wide
        dx = lift = 0.0
        if self.act == 'walk':
            dx = side * self.s * self.stride
            passing = max(0.0, side * self.c)
            lift = 2.6 * passing + (0.9 if dx < -2 else 0)
        elif self.act == 'glad' and self.k > 0.2:
            lift = 1.0 if side > 0 else 0
        if up is not None:
            lift = up
        hx, hy = self.x + side * 2.3 * w, self.hip + self.y * 0.6
        ax, ay = side * 3.1 * w + dx, -2.0 - lift
        kx, ky = (hx + ax) / 2 + 0.5 + (1.2 if lift > 1.5 else 0), (hy + ay) / 2 - lift * 0.2
        d = -0.12 if side < 0 else 0
        m = b.limb([(hx, hy, r * 1.12), (kx, ky, r * 0.94), (ax, ay, r * 0.78)])
        lit = [([(kx + r * 0.2, ky - 1.2), (kx + r, ky + 0.6)], 0.8, -0.18), ([(hx + side * 0.6, hy + 0.6), (kx - 0.4, ky - 0.6)], 0.8, -0.12)]
        if foot:
            tilt = 1.0 if dx < -2 else 0
            o = -0.9 if side < 0 and self.act != 'walk' else 0.0
            f = b.poly([(ax - 1.6 + o, ay - 0.7), (ax + 1.2 + o, ay - 0.9), (ax + 2.4 + o, ay + 0.8 + tilt * 0.6), (ax + 2.7 + o, ay + 2.0, 1), (ax - 1.5 + o, ay + 2.0 - tilt, 1)])
            b.put(f, shoe, 0.44 + d, soft=1.2, form=0.3, edge=0.6, cast=0.2)
        if bare:                                                  # rolled-up trousers: shin first, cloth above
            b.put(b.limb([(kx, ky, r * 0.72), (ax, ay + 0.2, r * 0.66)]), bare, 0.6 + d, soft=1.4, edge=0.5, cast=0.2)
            m = b.limb([(hx, hy, r * 1.15), (kx, ky, r * 1.1), (lerp(kx, ax, 0.35), lerp(ky, ay, 0.35), r * 1.05)])
        b.put(m, ramp, lum + d, soft=1.5, form=0.3, fall=0.16, folds=lit, edge=0.7, cast=0.3)
        if cuff:
            b.put(b.limb([(lerp(kx, ax, 0.55) - 1.4, lerp(ky, ay, 0.62), 0.9), (lerp(kx, ax, 0.55) + 1.6, lerp(ky, ay, 0.62) - 0.1, 0.9)]), cuff, 0.5 + d, edge=0.4, cast=0.1)
        return ax, ay

    def legs(self, *a, **o):
        self.leg(-1, *a, **o)
        self.leg(1, *a, **o)

    # ---- the trunk
    def torso(self, ramp, lum=0.5, w=1.0, hem=0.0, folds=True, flare=0.0, tex=None, soft=2.2, form=0.3, extra=()):
        b, x, n, h = self.b, self.x, self.neck + self.y, self.hip + self.y * 0.6
        q, sw = self.wide * w, self.sway * (0.25 + hem * 0.05)
        m = b.poly([(x - 2.0, n - 0.4), (x + 2.6, n - 0.4), (x + 4.9 * q, n + 1.5), (x + 5.3 * q, n + 4.4), (x + 4.6 * q, h - 2.6),
                    (x + (4.9 + flare) * q + sw, h + 1.2 + hem, 1), (x - (4.7 + flare) * q + sw, h + 1.2 + hem, 1), (x - 4.4 * q, h - 2.6), (x - 5.1 * q, n + 4.4), (x - 4.6 * q, n + 1.5)])
        f = []
        if folds:
            f = [([(x - 3.6 * q, n + 4), (x - 2.2 * q, n + 7), (x - 2.6 * q, h, 0.4)], 0.9, -0.16),
                 ([(x + 4.2 * q, n + 4.2), (x + 2.4 * q, n + 7.4, 0.5)], 0.9, -0.15),
                 ([(x + 3.0 * q, h - 3), (x + 1.4 * q, h - 0.4), (x + 1.8 * q + sw, h + 1 + hem, 0.5)], 0.9, -0.14)]
            if hem > 2 or flare:
                f += [([(x - 0.6, h - 1), (x - 1.2 + sw, h + 1 + hem, 1.3)], 0.9, -0.17), ([(x + 3.2 * q, h - 1), (x + 4 * q + sw, h + 1 + hem, 1.3)], 0.9, -0.15), ([(x - 3 * q, h), (x - 3.6 * q + sw, h + 1 + hem, 1.2)], 0.9, -0.12)]
        self.body = b.put(m, ramp, lum, soft=soft, form=form, fall=0.14, tex=tex, folds=f + list(extra))
        return self.body

    def belt(self, ramp, y=0.0, w=1.0, h=0.9, knot=0, lum=0.5):
        b, x, y0 = self.b, self.x, self.hip + self.y * 0.6 + y
        q = self.wide * w
        m = b.put(b.limb([(x - 4.9 * q, y0 + 0.2, h), (x, y0 + 0.7, h), (x + 5.0 * q, y0 + 0.1, h)]), ramp, lum, soft=1.0, edge=0.5, cast=0.3, clip=getattr(self, 'body', None))
        if knot:
            t = self.sway * 0.5
            for dx, L in ((0.0, 5.0), (1.6, 4.0)):
                b.put(b.limb([(x + knot + dx * 0.5, y0 + 0.4, 0.8), (x + knot + dx + t, y0 + L * 0.6, 0.9), (x + knot + dx * 1.3 + t * 1.6, y0 + L, 0.7)]), ramp, lum - 0.04, soft=0.9, edge=0.6, cast=0.3)
            b.put(b.ell(x + knot, y0 + 0.4, 1.2, 1.1), ramp, lum + 0.08, soft=0.8, edge=0.6, cast=0.2)
        return m

    # ---- arms. hand: where it is, from the middle of the shoulders
    def arm(self, side, hand, ramp, skin=SKIN, r=1.75, bend=1.0, lum=0.5, short=0, cuff=None, glove=None, grip=0.0, wide=1.0):
        """short: how much of the arm is bare (0 none, 0.6 a rolled sleeve, 1 all). bend: which way the elbow goes, in pixels."""
        b, w = self.b, self.wide * wide
        sx, sy = self.x + side * 4.7 * w + (0.4 if side > 0 else 0), self.sh + 0.6
        hx, hy = self.x + hand[0], self.sh + hand[1]
        ex, ey = (sx + hx) / 2 + side * bend, (sy + hy) / 2 + abs(bend) * 0.35
        lum += -0.08 if side < 0 else 0.0
        end = (lerp(ex, hx, 0.75), lerp(ey, hy, 0.75))
        if short:
            b.put(b.limb([(sx, sy, r * 0.86), (ex, ey, r * 0.82), (end[0], end[1], r * 0.62)]), skin, 0.62 + (-0.08 if side < 0 else 0), soft=1.4, form=0.28, edge=0.65, cast=0.3)
        h = b.poly([(hx - 1.35, hy - 1.1), (hx + 0.4, hy - 1.5), (hx + 1.5, hy - 0.2), (hx + 1.0, hy + 1.4), (hx - 0.7, hy + 1.5), (hx - 1.6, hy + 0.3)])
        b.put(h, glove or skin, (0.5 if glove else 0.68) + (-0.06 if side < 0 else 0), soft=1.0, form=0.25, edge=0.65, cast=0.25)
        if short < 1:
            if short:
                u = 1 - short
                m = b.limb([(sx, sy, r * 1.02), (lerp(sx, ex, 0.9 * u + 0.35), lerp(sy, ey, 0.9 * u + 0.35), r * 1.12)])
                f = [([(sx - 0.6, sy + 1), (sx + 0.8, sy + 2)], 0.7, -0.14)]
            else:
                m = b.limb([(sx, sy, r), (ex, ey, r * 0.98), (end[0], end[1], r * 0.9)])
                f = [([(ex - side * r, ey - 0.5), (ex + side * 0.4, ey + 0.3, 0.6)], 0.8, -0.2), ([(sx + side * 0.2, sy + 1.6), (lerp(sx, ex, 0.8), lerp(sy, ey, 0.8), 0.5)], 0.7, -0.12), ([(lerp(ex, hx, 0.4) - 0.9, lerp(ey, hy, 0.4)), (lerp(ex, hx, 0.4) + 0.8, lerp(ey, hy, 0.4) + 0.5, 0.6)], 0.6, -0.12)]
            b.put(m, ramp, lum, soft=1.5, form=0.32, fall=0.1, folds=f, edge=0.8, cast=0.35)
            if cuff:
                c = (lerp(sx, ex, 1.0), lerp(sy, ey, 1.0)) if short else end
                b.put(b.ell(c[0], c[1], r * 0.98, r * 0.62, 20 * side), cuff, 0.52 + (-0.06 if side < 0 else 0), soft=0.8, edge=0.5, cast=0.1)
        return hx, hy

    def arms(self, ramp, **o):
        """Where arms go when they have nothing to do."""
        w = 1 + (self.wide - 1) * 0.9
        if self.act == 'glad':
            u = 1.5 if self.k > 0.2 else 0
            return self.arm(-1, (-8.6 * w, -7.4 - u), ramp, **{'bend': 1.6, **o}), self.arm(1, (9.4 * w, -7.4 - u), ramp, **{'bend': 1.6, **o})
        if self.act == 'scared':
            return self.arm(-1, (-4.6 * w, -3.4), ramp, **{'bend': 2.6, **o}), self.arm(1, (6.4 * w, -3.4), ramp, **{'bend': 2.6, **o})
        s = self.s * 2.6
        return self.arm(-1, (-6.4 * w + s, 9.0 - abs(s) * 0.3), ramp, **o), self.arm(1, (6.6 * w - s, 9.0 - abs(s) * 0.3), ramp, **o)

    # ---- the head
    def skull(self, skin=SKIN, lum=0.74, jaw=1.0, ear=True, neck=True):
        b, x, y, H = self.b, self.hx, self.hy, self.H
        if neck:
            b.put(b.limb([(self.x + 0.5, self.neck + 1.6 + self.y, 1.7), (x + 0.3, y + 3, 1.6)]), skin, lum - 0.3, soft=1, edge=0.4, cast=0.2)
        if ear:
            b.put(b.ell(x - 4.9 * H, y + 0.6, 1.1, 1.7), skin, lum - 0.16, soft=0.8, edge=0.5, cast=0.2)
        self.facem = b.put(b.poly([(x - 4.7 * H, y - 4.6), (x - 4.6 * H, y + 0.6), (x - 3.3 * H * jaw, y + 3.4 * H), (x + 0.2, y + 5.0 * H), (x + 3.2 * H * jaw, y + 4.1 * H), (x + 4.9 * H, y + 0.9), (x + 4.9 * H, y - 4.6)]),
                           skin, lum, soft=1.6, form=0.16, fall=0.08, grain=0.02, edge=0.7, cast=0.45)
        return x, y

    def eyes(self, iris='#6b6f8a', lash=DARK, brow=None, blush=None, mouth='#a8604e', y=0, gap=5, big=2, wide=True, closed=False, angry=False, age=None):
        b, x = self.b, self.hx
        X0 = round(x) - 2; X1 = X0 + gap; Y = round(self.hy) + y
        act, k = self.act, self.k
        if angry and brow is None:
            brow = lash
        if act == 'glad':
            for e in (X0, X1):
                b.rows(e - 1, Y, ['.#.', '#.#'], {'#': lash})
        elif act == 'scared':
            for e in (X0, X1):
                b.rows(e - 1, Y - 1, ['ww', 'w#', 'ww'], {'#': lash, 'w': '#efe6dc'})
        elif closed or (act == 'idle' and k > 0.4 and False):
            for e in (X0, X1):
                b.px(e - 1, Y + 1, lash, 2 if wide else 1, 1)
        else:
            if wide:
                b.rows(X0 - 1, Y, ['##', 'i#'] if big == 2 else ['##', 'i#', 'i#'], {'#': lash, 'i': iris})
                b.rows(X1 - 1, Y, ['##', '#i'] if big == 2 else ['##', '#i', '#i'], {'#': lash, 'i': iris})
            else:
                b.px(X0, Y, lash, 1, 2); b.px(X1, Y, lash, 1, 2)
        if brow:
            u = 1 if act in ('glad', 'scared') else 0
            if angry:
                b.px(X0 - 2, Y - 2, brow, 2, 1); b.px(X0, Y - 1, brow, 1, 1); b.px(X1 - 1, Y - 1, brow, 1, 1); b.px(X1, Y - 2, brow, 2, 1)
            else:
                b.px(X0 - 1, Y - 2 - u, brow, 2, 1); b.px(X1 - 1, Y - 2 - u, brow, 2, 1)
        if blush:
            b.px(X0 - 1, Y + 2, blush, 2, 1); b.px(X1 + (0 if wide else 0), Y + 2, blush, 1, 1)
        if age:
            b.px(X0 - 1, Y + 2, age, 2, 1); b.px(X1 - 1, Y + 2, age, 2, 1)
        if mouth:
            if act == 'glad':
                b.rows(X0 + 1, Y + 3, ['###', '.#.'], {'#': '#7c3434'})
            elif act == 'scared':
                b.px(X0 + 2, Y + 3, '#5a2630', 1, 2)
            else:
                b.px(X0 + 2, Y + 4, mouth, 2, 1)
        self.e = X0, X1, Y
        return X0, X1, Y

    def lock(self, pts, ramp, lum=0.42, edge=0.55, cast=0.25, part=True, **o):
        """One lock of hair: a tapering limb with a dark parting and a lit strand."""
        b = self.b
        f = []
        if part and len(pts) > 2:
            f = [([(p[0] + 0.5, p[1] + 0.2, 1) for p in pts], 0.6, -0.14), ([(p[0] - 0.6, p[1] - 0.2, 1) for p in pts[:-1]], 0.6, 0.12)]
        return b.put(b.limb(pts), ramp, lum, soft=1.3, form=0.24, fall=0.12, grain=0.06, tex='up', folds=f, edge=edge, cast=cast, **o)

    def mop(self, ramp, w=8.0, top=-11.5, low=1.0, lum=0.4):
        """The hair behind the head."""
        b, x, y, H = self.b, self.hx, self.hy, self.H
        return b.put(b.poly([(x - w * 0.55, y + top * 0.9), (x + w * 0.35, y + top), (x + w * 0.88, y + top * 0.55), (x + w * 0.92, y - 1), (x + w * 0.7, y + low), (x - w * 0.8, y + low + 0.6), (x - w * 1.02, y - 1.4), (x - w * 0.96, y + top * 0.5)]),
                     ramp, lum, soft=2.6, form=0.26, fall=0.2, grain=0.07, tex='up', edge=0.4, cast=0.3)
