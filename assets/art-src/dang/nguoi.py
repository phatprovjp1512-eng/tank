"""One picture of one person: legs, clothes, arms, head, in this order; then the outline. See dang.py, dau.py."""
import math
from dang import AX, H, W, Sheet, limb, mix, rgb, shift, stamp
from dau import HAIR

STEP = 8                                              # pictures in one round of the walk


def gait(u):
    """One foot at u (0..1) of a step: how far forward (-1..1), how far off the ground (0..1), how it stands (0 flat, 1 heel up, 2 toe up).
    Half of the time it stands and goes back under the body, half of the time it swings through."""
    u %= 1
    if u < 0.5:
        return 1 - 4 * u, 0.0, 2 if u < 0.06 else 0
    v = (u - 0.5) * 2
    return -math.cos(math.pi * v), math.sin(math.pi * v), 1 if v < 0.6 else 2 if v > 0.9 else 0


class Person:
    ONE = False                                           # without the arm that holds something: the game draws that one (trek-art.js: armOf)

    def __init__(self, spec, view='truoc', act='dung', k=0):
        self.o, self.view, self.act, self.k = spec, view, act, k % STEP if act == 'di' else k
        self.s, self.tall, self.leg = Sheet(), spec.get('than', 11), spec.get('chan', 12)
        self.wide = spec.get('rong', 6)                                  # half the width of the chest
        self.c = AX - 0.5                                                 # the middle, between two points
        k = self.k
        self.dy = (1 if k % 4 < 2 else 0) if act == 'di' else (k % 2 if act in ('dung', 'lam') else 0)      # lowest as the foot comes down
        if act == 'vui':
            self.dy = -2 if k else 0
        if act == 'cui':                                                  # down on one knee: the hips come down over the heel
            self.dy = max(3, self.leg - 6)
        self.up = 2 if act == 'vui' and k else 0                          # off the ground
        self.g = 57 - self.up                                             # the lowest row of the feet
        self.h = 57 - self.leg + 1 + self.dy                              # the hip
        self.n = self.h - self.tall                                       # the neck
        self.lean, self.late, self.note = spec.get('cui', 0) + (2 if act == 'cui' else 0), None, None

    # ---- pieces -----------------------------------------------------------------------------------------
    def lay(self, cells, seam=True):
        self.s.lay(cells, seam)

    def put(self, rows, x, y, flip=False, seam=False):
        self.s.lay(stamp(rows, round(x), round(y), flip), seam)

    def dots(self, pts, m):
        for x, y in pts:
            q = (round(x), round(y))
            if q in self.s.p:
                self.s.p[q] = m

    def cloth(self, m, y0, rows, wide, x=None, folds=(), seam=True, hem=True, top=True):
        """A hanging piece: rows of half widths (left, right), lit from the left, with folds [(dx, from, to, tone)]."""
        x = self.c if x is None else x
        out = {}
        for j in range(rows):
            a, b = wide(j) if callable(wide) else wide[min(j, len(wide) - 1)]
            x0, x1 = round(x - a + 0.5), round(x + b - 0.5)
            for i in range(x0, x1 + 1):
                u = (i - x0 + 0.5) / (x1 - x0 + 1)
                n = 3 if u < 0.24 else 2 if u < 0.68 else 1
                if top and j == 0 and u < 0.5:
                    n = 4
                if hem and j >= rows - 1:
                    n = max(0, n - 1)
                out[i, round(y0) + j] = (m, n)
        for dx, a, b, n in folds:
            for j in range(a, min(b, rows)):
                q = (math.floor(x + dx + 0.5), round(y0) + j)
                if q in out:
                    out[q] = (m, n)
        self.lay(out, seam)
        return out

    # ---- legs --------------------------------------------------------------------------------------------
    def legs(self, m, shoe, bare=None, r=5, short=None):
        """m trousers (or skin, bare from `short` rows down), shoe a cloth."""
        if self.act in ('ngoi', 'ngu'):
            return self.sit(m, shoe, bare)
        if self.act == 'cui':
            return self.kneel(m, shoe, bare)
        if self.view == 'ben':
            return self.stride(m, shoe, bare, r - 1)
        for side in (0, 1):
            lift, back, drop = 0, 0, 0
            if self.act == 'di':                                          # the foot in front is nearer to us, so it stands lower in the picture
                f, up, _ = gait(self.k / STEP + side * 0.5)
                f = -f if self.view == 'sau' else f
                lift, drop, back = round(up * min(3.4, self.leg * 0.32)), (1 if f > 0.6 else -1 if f < -0.6 else 0), 1 if f < -0.3 else 0
            if self.act == 'vui' and self.k:
                lift = side
            foot = self.g - lift + drop
            x0 = round(self.c + (-r + 0.5 if side == 0 else 0.5) + (-0 if side else 0))
            top = self.h - 1
            out = {}
            for y in range(top, foot - 2):
                skin = bare is not None and y > top + bare
                for i in range(r):
                    if skin and i in (0, r - 1) and r > 4 and side == (0 if i == 0 else 1):
                        continue
                    n = (3, 2, 2, 1, 1)[i] if side == 0 else (2, 2, 2, 1, 1)[i]
                    if back:
                        n = max(0, n - 1)
                    if y == top + (bare if bare is not None else 99):
                        n = max(0, n - 1)
                    out[x0 + i, y] = ('skin' if skin else m, n)
            if self.act == 'di' and lift >= 3 and self.view != 'sau':                         # the knee that comes forward catches the light
                for i in range(1, r - 1):
                    if (x0 + i, foot - 6) in out:
                        out[x0 + i, foot - 6] = (out[x0 + i, foot - 6][0], 3)
            self.lay(out, True)
            ax = x0 - (1 if side == 0 else 0)
            shoes = [' yuu  ', 'yuuui ', 'yyyyyy'] if side == 0 else ['  uu  ', ' uuiiy', 'yyyyyy']
            tone = {'y': 0, 'u': 2, 'i': 3}
            cells = {}
            for j, row in enumerate(shoes):
                for i, ch in enumerate(row):
                    if ch != ' ':
                        cells[ax + i, foot - 2 + j] = (shoe, max(0, tone[ch] - (1 if back else 0)))
            if lift >= 2:                                                # seen from the toe: only two rows
                cells = {q: v for q, v in cells.items() if q[1] != foot}
                cells = shift(cells, 0, 1)
            self.lay(cells, True)

    def stride(self, m, shoe, bare, r):
        for far in (1, 0):
            if self.act == 'di':
                f, up, how = gait(self.k / STEP + far * 0.5)
                fx, up = f * min(5.6, self.leg * 0.5), up * min(4.0, self.leg * 0.34)
            else:
                fx, up, how = (1.4 if far else -1.4), 0, 0
            self.leg_to(m, shoe, bare, r, fx, up, how, far)

    def leg_to(self, m, shoe, bare, r, fx, up, how, far):
        hx, hy = self.c + (0.8 if far else -0.6), self.h + 0.5
        ax, ay = self.c + fx, self.g - 3 - up
        dx, dy = ax - hx, ay - hy
        L = max(2.0, (57 - (self.h - self.dy) - 2) / 2 + 0.6) if self.act == 'di' else math.hypot(dx, dy) / 2 + 0.02
        d = min(math.hypot(dx, dy), 2 * L - 0.01)
        q = math.sqrt(max(0.0, L * L - d * d / 4))
        dd = math.hypot(dx, dy) or 1
        kx, ky = hx + dx / 2 + q * dy / dd, hy + dy / 2 - q * dx / dd
        base = 1 if far else 2
        thigh, shin = limb([(hx, hy), (kx, ky)], r, m, base), limb([(kx, ky), (ax, ay)], r - (1 if bare is not None else 0), 'skin' if bare is not None else m, base)
        self.lay(shin | thigh if not bare else thigh | shin, True)
        rows = {0: ['iuu   ', 'uuuuu ', 'yyyyyy'], 1: ['  uu  ', ' uuuu ', ' yuuuy', '   yy '], 2: ['  uu i', ' uuuuu', 'uuuyy ', 'yyy   ']}[how]
        tone = {'y': 0, 'u': 2, 'i': 3}
        x0, y0 = round(ax - 2.0), round(ay) + (1 if how == 0 else 0)
        self.lay({(x0 + i, y0 + j): (shoe, max(0, tone[ch] - far)) for j, row in enumerate(rows) for i, ch in enumerate(row) if ch != ' '}, True)

    def kneel(self, m, shoe, bare):
        """From the side, down on the knee that is nearer to us, the other foot flat in front."""
        low = 'skin' if bare is not None else m
        kx = self.c + 6.5
        self.lay(limb([(kx, self.h + 1), (kx - 0.5, 54)], 3, low, 1), True)
        self.lay(limb([(self.c + 0.5, self.h), (kx, self.h)], 4, m, 1), True)
        self.lay({(round(kx) - 2 + i, 55 + j): (shoe, 0 if j else 1) for i in range(6) for j in range(2)}, True)
        self.lay(limb([(self.c + 2, 55), (self.c - 5, 55)], 3, low, 2), True)
        self.lay({(round(self.c) - 8 + i, 54 + j): (shoe, 2 if j < 2 and i else 0) for i in range(3) for j in range(3)}, True)
        self.lay(limb([(self.c - 1, self.h), (self.c + 2, 54)], 4, m, 2), True)

    def sit(self, m, shoe, bare):
        """On a seat, seen from the front or the side: two knees, two shins."""
        if self.view == 'ben':
            for far in (1, 0):
                b = 1 if far else 2
                kx = self.c + 6 + far
                self.lay(limb([(kx, self.h + 1), (kx, 54)], 3, 'skin' if bare is not None else m, b), True)
                self.lay(limb([(self.c - 1, self.h), (kx, self.h)], 4, m, b), True)
                self.lay({(round(kx) - 1 + i, 55 + j): (shoe, 0 if j else b) for i in range(5) for j in range(2)}, True)
            return
        if self.view == 'sau':                                            # the hips on the seat; the rest is in front of them
            for side in (0, 1):
                x0 = round(self.c + (-4.5 if side == 0 else 0.5))
                self.lay({(x0 + i, y): ('skin' if bare is not None else m, 1 if i < 2 else 0) for i in range(4) for y in range(self.h + 3, 56)}, True)
                self.lay({(x0 + i, 56 + j): (shoe, 1 - j) for i in range(4) for j in range(2)}, True)
            self.cloth(m, self.h - 1, 5, [(self.wide - 0.4, self.wide - 0.4)])
            return
        for side in (0, 1):
            x0 = round(self.c + (-5.5 if side == 0 else 0.5))
            self.lay({(x0 + i, y): ('skin' if bare is not None else m, 2 if i < 3 else 1) for i in range(1, 5 - (0 if side == 0 else 0)) for y in range(self.h + 3, 55)}, True)
            self.lay({(x0 + i, self.h - 1 + j): (m, 4 if j == 0 and i < 3 else 3 if j < 2 else 2 if j < 3 else 1) for i in range(5) for j in range(5) if not (i in (0, 4) and j == 0)}, True)
            self.lay({(x0 + i, 55 + j): (shoe, 0 if j == 2 else 2) for i in range(5) for j in range(3) if not (j == 0 and i in (0, 4))}, True)

    # ---- arms --------------------------------------------------------------------------------------------
    def arm(self, side, to=None, m='a', short=False, bend=1.4, w=4, glove=None, hold=None, dark=None, up=1, hand=True):
        """side -1 left of the picture, 1 right; to = the hand, from the middle of the neck."""
        c, n = self.c, self.n
        s, given = 0, to is not None
        if self.act == 'di':                                              # it swings against the leg on its side; forward is positive
            s = side * math.cos(2 * math.pi * self.k / STEP)
            if self.view == 'sau':
                s = -s
        if self.view == 'ben':
            sx, sy = c - 0.5, n + 3
            if to is None:
                to = (4.8, self.tall - 1.4) if self.act in ('ngoi', 'ngu') else (7.4 - 1.4 * (side > 0), self.tall - 0.8) if self.act == 'cui' else (0.4, self.tall + 0.6)
                bend = -1.5 if self.act in ('ngoi', 'ngu') else -0.8 if self.act == 'cui' else 1.2
        else:
            sx, sy = c + side * (self.wide + 0.2), n + 3
            if to is None:
                to = (side * (self.wide + 1.8 - max(0, s) * 1.7), self.tall + 0.4 - (1.8 * s if s > 0 else -s * 0.9))
        hx, hy = c + to[0], n + to[1]
        mx, my = (sx + hx) / 2, (sy + hy) / 2
        dx, dy = hx - sx, hy - sy
        d = math.hypot(dx, dy) or 1
        out = -side if self.view != 'ben' else 1
        ex, ey = mx + out * bend * dy / d * up, my - out * bend * dx / d * up
        if self.view == 'ben' and self.act == 'di' and not given:         # from the side: one length all the way round, the elbow gives more in front than behind
            half, a = (self.tall - 2.2) / 2, math.radians(27 * s - 4)
            b = a + math.radians(14 + 20 * (s + 1) / 2)
            ex, ey = sx + half * math.sin(a), sy + half * math.cos(a)
            hx, hy = ex + half * math.sin(b), ey + half * math.cos(b)
        if side == (-1 if self.view == 'ben' else 1):
            self.note = self.note or (sx, sy, m, short, w, glove)
            if Person.ONE and self.act not in ('vui', 'so', 'lam'):
                return hx, hy + 0.5
        base = 2 if dark is None else dark
        far = self.view == 'ben' and side > 0
        if far:
            base = 1
        skin = glove or 'skin'
        cut = (sx + (ex - sx) * 0.9, sy + (ey - sy) * 0.9)
        if short:
            self.lay(limb([(ex, ey), (hx, hy)], w - 1, 'skin', base), True)
            self.lay(limb([(sx, sy), cut], w, m, base), True)
        else:
            self.lay(limb([(sx, sy), (ex, ey), (hx, hy)], w, m, base), True)
        if not hand:                                                      # in front of them: not to be seen from behind
            return hx, hy + 0.5
        hand = {}
        for i, j, q in ((0, -1, 3), (1, -1, 2), (-1, 0, 3), (0, 0, 3), (1, 0, 2), (0, 1, 2), (1, 1, 1), (-1, 1, 2)):
            hand[math.floor(hx + i + 0.5), math.floor(hy + j + 1.0)] = (skin, max(0, q - (1 if far else 0)))
        self.lay(hand, True)
        return hx, hy + 0.5

    def arms(self, **kw):
        if self.act in ('vui', 'so') and self.view != 'ben':              # they lie over the head: head() puts them there
            self.late = kw
            return []
        if self.act in ('ngoi', 'ngu') and self.view == 'sau':
            return [self.arm(q, (q * (self.wide + 0.7), self.tall - 2.6), bend=0.8, hand=False, **kw) for q in (-1, 1)]
        if self.act in ('ngoi', 'ngu') and self.view != 'ben':
            return [self.arm(q, (q * 3.4, self.tall - 1.0), bend=1.8, **kw) for q in (-1, 1)]
        return [self.arm(q, **kw) for q in (-1, 1)]

    # ---- the head ---------------------------------------------------------------------------------------
    def spot(self):
        """Where the upper left letter of a head goes."""
        rows = 18 + (1 if self.o['toc'] in ('bui', 'bun') else 0)
        x = round(self.c - 11.5) + (1 if self.view == 'ben' else 0) + (self.lean if self.view == 'ben' else 0)
        return x, self.n + 1 - rows + (1 if self.act == 'lam' and self.o.get('nhin') == 'xuong' else 0) + self.o.get('co', 0)

    def head(self, eyes=None):
        st = HAIR[self.o['toc']][self.view]
        x, y = self.spot()
        self.lay(stamp(st, x, y), True)
        eyes = eyes or ('cuoi' if self.act == 'vui' else 'to' if self.act == 'so' else 'nham' if self.act == 'ngu' else None)
        r = 12 if self.o['toc'] in ('bui', 'bun') else 11
        if self.view == 'truoc':
            for x0 in (6, 15):
                self.eye(x + (x0 if self.o['toc'] != 'bun' else 7 if x0 == 6 else 14), y + r, eyes, x0 == 15)
            if eyes == 'cuoi':
                self.put(['---', '.-.'], x + 10, y + r + 4)
            if eyes == 'to':
                self.put(['--', '--'], x + 11, y + r + 4)
        elif self.view == 'ben' and eyes:
            self.eye(x + 15 + (1 if self.o['toc'] == 'bob' else 1 if self.o['toc'] != 'dai' else 2), y + r, eyes, True)
        self.late_at = x, y
        return x, y

    def shave(self, x, y, low):
        """What is under a hat does not stand out above it."""
        for q in [q for q, m in self.s.p.items() if m[0] == 'hair' and q[1] < y + low]:
            del self.s.p[q]

    def raise_arms(self):
        """After the hat: arms thrown up, or both hands on the cheeks."""
        kw = self.late
        if kw is None:
            return
        u = 0 if self.k else 1
        for q in (-1, 1):
            if self.act == 'vui':
                self.arm(q, (q * (self.wide + 6.4), -6.0 + u), bend=-1.2, **kw)
            else:
                self.arm(q, (q * (self.wide + 0.6), -3.0), bend=-3.6, **kw)

    def eye(self, x, y, how, right):
        if not how:
            return
        self.put(['SSS', 'SSS', 'SSS'], x, y)
        self.put({'cuoi': ['.#.', '#.#'], 'nham': ['...', '#.#', '.#.'], 'to': ['###', '@##', '@@#'], 'cup': ['...', '###', '%%#']}[how], x, y)

    def image(self):
        self.raise_arms()
        if self.act == 'cui':                                             # a long skirt lies on the floor, it does not go through it
            for q in [q for q in self.s.p if q[1] > 57]:
                del self.s.p[q]
        return self.s.image(self.o['paint'])
