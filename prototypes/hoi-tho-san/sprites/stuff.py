"""What things are made of: stone in courses, boards, tiles, thatch, plaster that has come off, bark, leaves.
Each is a field of light and dark (added to the tone of a part), so a wall has stones in it and not a pattern on it.

An Easel is a Brush for things: (0, 0) is the top left corner of the picture, one unit is one finished pixel.
Painted 4 times larger than it ends up. Light from the upper left, as everywhere in the game."""
from math import cos, pi, radians, sin

import numpy as np
from PIL import Image, ImageFilter

import brush
from brush import FIELD, FINE, GRAIN_X, GRAIN_Y, SOFT, Brush, Ramp, rgb

SHADOW = (8, 6, 16, 98)


def rnd(i, j=0, s=0):
    """A number 0..1 that belongs to the cell (i, j)."""
    i, j = np.atleast_1d(np.asarray(i, np.int64)), np.atleast_1d(np.asarray(j, np.int64))
    one = i.size == 1 and j.size == 1
    h = (i * 374761393 + j * 668265263 + s * 1274126177) & 0xffffffff
    h = ((h ^ (h >> 15)) * 2246822519) & 0xffffffff
    h = ((h ^ (h >> 13)) * 3266489917) & 0xffffffff
    h = ((h ^ (h >> 16)) / 4294967296).astype(np.float32)
    return h.item() if one else h


def step(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Easel(Brush):
    def __init__(self, w, h):
        super().__init__(w, h, 0, 0)
        n = brush.S
        self.X, self.Y = np.meshgrid((np.arange(w * n, dtype=np.float32) + 0.5) / n, (np.arange(h * n, dtype=np.float32) + 0.5) / n)
        self.dark = np.zeros((h, w), bool)
        self.blades = []

    # ---- fields
    def at(self, field, U, V, size=6.0):
        """Noise by place: `size` pixels to one of its larger blotches."""
        q = 17 / size                       # SOFT: about 17 px of field to one of the small cells
        return field[(np.asarray(V * q, np.int64) % FIELD), (np.asarray(U * q, np.int64) % FIELD)]

    def warp(self, U, V, by, size=20.0):
        return U + by * self.at(SOFT, U + 31, V + 7, size), V + by * self.at(SOFT, V + 90, U + 55, size)

    def stones(self, U, V, w, h, seed=0, wob=0.7, joint=0.55, deep=0.42, vary=0.2, face=0.1):
        U, V = self.warp(U, V, wob, 9)
        r = np.floor(V / h)
        u = U + (r % 2) * w * 0.5 + (rnd(r, 3, seed) - 0.5) * w * 0.5
        c = np.floor(u / w)
        # neighbours do not meet at even distances
        e0, e1 = (rnd(c, r, seed + 1) - 0.5) * w * 0.34, (rnd(c + 1, r, seed + 1) - 0.5) * w * 0.34
        fu = u - c * w - e0
        c = np.where(fu < 0, c - 1, np.where(u - c * w > w + e1, c + 1, c))
        e0, e1 = (rnd(c, r, seed + 1) - 0.5) * w * 0.34, (rnd(c + 1, r, seed + 1) - 0.5) * w * 0.34
        l, q = u - c * w - e0, w + e1 - (u - c * w)
        t, b = V - r * h, h - (V - r * h)
        d = np.minimum(np.minimum(l, q), np.minimum(t, b))
        tone = (rnd(c, r, seed + 2) - 0.5) * 2 * vary
        tone += face * (step(2.4, 0.6, np.minimum(l, t)) - 1.2 * step(2.6, 0.5, np.minimum(q, b)))
        tone += 0.07 * self.at(FINE, U, V, 5)
        return np.where(d < joint, -deep, tone).astype(np.float32)

    def cobble(self, U, V, size, seed=0, gap=0.9, deep=0.45, vary=0.18):
        """Field stones: each a small round thing of its own."""
        d1, d2, cid, dx, dy = self.cells(U, V, size, seed)
        edge = d2 - d1
        tone = (rnd(cid, 5, seed) - 0.5) * 2 * vary - 0.16 * (dx * 0.6 + dy * 0.8) / size * 2.4 + 0.05 * self.at(FINE, U, V, 5)
        return np.where(edge < gap, -deep, tone).astype(np.float32)

    def cells(self, U, V, size, seed=0):
        gx, gy = np.floor(U / size).astype(np.int64), np.floor(V / size).astype(np.int64)
        best = np.full(U.shape, 1e9, np.float32); second = best.copy()
        cid = np.zeros(U.shape, np.int64); bx = np.zeros(U.shape, np.float32); by = bx.copy()
        for j in (-1, 0, 1):
            for i in (-1, 0, 1):
                px = (gx + i + 0.15 + 0.7 * rnd(gx + i, gy + j, seed)) * size; py = (gy + j + 0.15 + 0.7 * rnd(gx + i, gy + j, seed + 1)) * size
                dx, dy = U - px, V - py
                d = np.sqrt(dx * dx + dy * dy)
                near = d < best
                second = np.where(near, best, np.minimum(second, d))
                best = np.where(near, d, best); cid = np.where(near, (gx + i) * 7919 + (gy + j), cid); bx = np.where(near, dx, bx); by = np.where(near, dy, by)
        return best, second, cid, bx, by

    def boards(self, U, V, w, seed=0, gap=0.5, deep=0.42, vary=0.12, grain=0.13, long=0, bevel=0.13, nails=0):
        """Boards side by side in U, running along V. long: where one ends and the next begins."""
        b = np.floor(U / w); l = U - b * w
        tone = (rnd(b, 1, seed) - 0.5) * 2 * vary
        off = rnd(b, 2, seed) * 300
        k = brush.S * 0.9
        g = GRAIN_X[(np.asarray(V * 1.6 + off, np.int64)) % FIELD, np.asarray(l * k + off * 3 + 0.8 * np.sin(V * 0.09 + off), np.int64) % FIELD]
        tone = tone + grain * g + bevel * step(1.4, 0.3, l - gap) - bevel * step(1.6, 0.4, w - l)
        out = np.where(l < gap, -deep, tone)
        if long:
            v = V + rnd(b, 4, seed) * long; e = v - np.floor(v / long) * long
            tone2 = (rnd(b, np.floor(v / long), seed + 6) - 0.5) * vary
            out = np.where((e < 0.6) & (l >= gap), -deep * 0.9, out + tone2)
            if nails:
                out = np.where((np.abs(e - 2.6) < 0.55) & ((np.abs(l - w * 0.3) < 0.55) | (np.abs(l - w * 0.75) < 0.55)), -0.36, out)
        # a knot here and there
        kn = rnd(b, np.floor(V / 34), seed + 9)
        ky = (np.floor(V / 34) + 0.3 + 0.4 * rnd(b, np.floor(V / 34), seed + 8)) * 34
        d = np.sqrt((l - w * 0.5) ** 2 + ((V - ky) * 0.62) ** 2)
        out = np.where((kn > 0.7) & (l >= gap), out - 0.26 * step(1.7, 0.7, d) - 0.12 * (np.abs(d - 2.3) < 0.4), out)
        return out.astype(np.float32)

    def tiles(self, U, V, w=9.0, h=7.0, seed=0, over=3.4, vary=0.15):
        """Rounded tiles, each row lying over the one below. V runs down the roof."""
        U, V = self.warp(U, V, 0.5, 26)
        r = np.floor(V / h); fv = V - r * h
        def tile(row):
            u = U + (row % 2) * w * 0.5
            c = np.floor(u / w)
            return c, (u - c * w) / w * 2 - 1
        cu, au = tile(r - 1); cl, al = tile(r)
        tip = over * np.sqrt(np.clip(1 - au * au, 0, 1)) + (rnd(cu, r - 1, seed + 3) - 0.5) * 0.9
        upper = fv < tip
        c, a, row, low = np.where(upper, cu, cl), np.where(upper, au, al), np.where(upper, r - 1, r), np.where(upper, tip - fv, h)
        tone = (rnd(c, row, seed) - 0.5) * 2 * vary - 0.10 * a - 0.12 * a * a + 0.06 * self.at(FINE, U, V, 5)
        tone += np.where(upper, 0.14 * step(2.2, 0.6, low), 0) - np.where(~upper, 0.42 * step(2.4, 0.2, fv - tip), 0)
        tone -= 0.3 * step(0.88, 1.0, np.abs(a)) * np.where(upper, 0.5, 1)
        return np.where(upper & (low < 0.5), -0.34, tone).astype(np.float32)

    def thatch(self, U, V, lay=17.0, seed=0, strand=1.3, rag=6.0, vary=0.2, deep=0.4):
        """Straw in layers: the ends are ragged, and dark lies under each layer."""
        U = U + 1.2 * self.at(SOFT, U, V, 14)
        s = np.floor(U / strand); s2 = np.floor(U / (strand * 3.1) + 0.3)
        v = V + rnd(s, 1, seed) * rag * 0.6 + rnd(s2, 2, seed) * rag * 0.6 + 1.5 * self.at(SOFT, U, 0 * V, 30)
        r = np.floor(v / lay); f = v - r * lay
        tone = (rnd(s, r, seed + 4) - 0.5) * 2 * vary + (rnd(s2, r, seed + 5) - 0.5) * vary * 1.1 + 0.10 * (f / lay - 0.5)
        tone -= deep * step(5.5, 0.4, f)
        tone += 0.14 * step(lay - 4, lay - 0.5, f) * (rnd(s, r, seed + 6) > 0.45)
        tone -= 0.24 * (rnd(s, r, seed + 7) > 0.93)
        return tone.astype(np.float32)

    def bark(self, U, V, w=3.6, seed=0, deep=0.3, twist=0.5):
        u = U + twist * w * self.at(SOFT, U * 0.4, V, 16) * 2 + 0.8 * self.at(SOFT, U + 77, V + 5, 7)
        c = np.floor(u / w); l = (u - c * w) / w
        v = V + rnd(c, 1, seed) * 40
        broken = rnd(c, np.floor(v / 13), seed + 2)
        tone = (broken - 0.5) * 0.18 + 0.16 * (0.5 - l) + 0.07 * self.at(FINE, U, V, 5)
        return np.where((l < 0.2 + 0.14 * broken) & (broken > 0.16), -deep, tone).astype(np.float32)

    def crown(self, heaps, ramp, size=3.0, clump=12.0, seed=0, lum=0.5, lean=(0.55, 0.85), round_=0.24, vary=0.13, fade=0.0, mid=None):
        """Heaps of leaves [(x, y, rx, ry)], back ones first. A leaf is wholly in or out, so the edge is made of leaves;
        leaves sit in clumps, each with its own light side and a dark gap below it."""
        n = brush.S
        for k, (x, y, rx, ry) in enumerate(heaps):
            win = np.s_[max(0, int((y - ry * 1.4 - 6) * n)):max(0, int((y + ry * 1.4 + 6) * n)), max(0, int((x - rx * 1.4 - 6) * n)):max(0, int((x + rx * 1.4 + 6) * n))]
            X, Y = self.X[win], self.Y[win]
            if not X.size:
                continue
            d1, d2, cid, dx, dy = self.cells(X + 0.35 * Y, Y * 1.25, size, seed)
            lx, ly = X - dx + 0.35 * dy, Y - dy / 1.25               # roughly the middle of the leaf
            r = rnd(cid, 3, seed); gap = d2 - d1
            a = np.arctan2(ly - y, lx - x)
            wob = 1 + 0.09 * np.sin(a * 3 + k * 1.7) + 0.07 * np.sin(a * 5 + k * 2.9) + 0.05 * np.sin(a * 9 + k)
            q = np.hypot((lx - x) / rx, (ly - y) / ry) / wob
            on = (q < 1) | ((q < 1.1) & (r > 0.7))
            c1, c2, ck, cx, cy = self.cells(lx + k * 53, ly * 1.2 + k * 31, clump, seed + 5)
            up = -((lx - x) / rx * lean[0] + (ly - y) / ry * lean[1])
            own = -(cx * lean[0] + cy * lean[1]) / clump
            tone = lum + round_ * up + 0.27 * own + (rnd(ck, 1, seed) - 0.5) * 0.10 + (r - 0.5) * 2 * vary
            tone = tone - 0.16 * step(2.6, 0.4, c2 - c1) * (own < 0.05)
            tone = tone - 0.17 * step(0.75, 0.1, gap) * (rnd(cid, 8, seed) > 0.35)
            if fade:
                tone = tone - fade * np.clip((y - mid[1]) / mid[2], -1, 1) - fade * 0.5 * np.clip((x - mid[0]) / mid[2] / 2, -1, 1)
            M = np.zeros(self.X.shape, bool); M[win] = on
            F = np.zeros(self.X.shape, np.float32); F[win] = tone
            self.put(self.mask(M), ramp, 0, soft=1, form=0, fall=0, tex=F, edge=0.62, cast=0.55)

    def fur(self, U, V, w=1.2, long=9, seed=0, vary=0.12):
        s = np.floor(U / w); v = V + rnd(s, 1, seed) * long
        return ((rnd(s, np.floor(v / long), seed) - 0.5) * 2 * vary).astype(np.float32)

    # ---- light on whole shapes
    def round_(self, u, amp=0.34):
        """Across an upright cylinder: u from -1 (left) to 1. Light from the left, a little light back on the right."""
        u = np.clip(u, -1, 1)
        n = -0.62 * u + 0.78 * np.sqrt(1 - u * u)
        return (amp * (n - 0.62) * 1.5 + 0.1 * step(0.86, 1.0, u)).astype(np.float32)

    def slope(self, y0, y1, a, b):
        return (a + (b - a) * np.clip((self.Y - y0) / (y1 - y0), 0, 1)).astype(np.float32)

    # ---- shapes and dirt
    def mask(self, on):
        return Image.fromarray((np.asarray(on) * 255).astype(np.uint8))

    def rect(self, x, y, w, h):
        return self.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], False)

    def blot(self, clip, level, size, seed=0, field=None):
        """Patches with torn edges inside `clip`: where plaster fell, where moss sits. level 0..1: how much of it."""
        f = self.at(SOFT if field is None else field, self.X + seed * 37, self.Y + seed * 91, size) + 0.35 * self.at(SOFT, self.X + seed * 11, self.Y - seed * 23, size * 0.3)
        a = np.asarray(clip) > 127
        lim = np.quantile(f[a], 1 - level) if a.any() else 9
        return self.mask(a & (f > lim))

    def moss(self, clip, level, seed=0, size=7, light=0):
        """Moss: most of it only a stain, a little of it thick enough to have a top."""
        self.wash(self.blot(clip, min(0.9, level * 2.2), size, seed), '#4d5f3c', 0.42, 0.8, clip)
        self.put(self.blot(clip, level, size, seed), MOSSR, 0.46, soft=0.7, form=0.16, tex=(0.2 * self.at(FINE, self.X, self.Y, 3) + light).astype(np.float32), edge=0.12, cast=0.18)

    def under(self, m, dx=0, dy=0):
        """m moved."""
        a = np.asarray(m); n = brush.S
        return Image.fromarray(np.roll(np.roll(a, int(dy * n), 0), int(dx * n), 1))

    def streak(self, x, y, long, w, colour, a=0.4, clip=None, seed=0):
        """What rain takes down a wall: rust, soot, damp. Strong at the top, thin at the end."""
        n = 6
        for i in range(n):
            u0, u1 = i / n, (i + 1.2) / n
            wob = (float(rnd(int(x), i, seed)) - 0.5) * 0.8
            m = self.limb([(x + wob, y + long * u0, w / 2 * (1 - u0 * 0.55)), (x + wob * 0.6, y + long * u1, w / 2 * (1 - u1 * 0.55))])
            self.wash(m, colour, a * (1 - u0) ** 1.2, 0.35, clip)

    def crack(self, pts, clip=None, w=0.7, a=0.75, dark='#2a2230'):
        self.line([(x, y, 1 - 0.5 * i / len(pts)) for i, (x, y) in enumerate(pts)], w, dark, a, clip)
        self.line([(x + 0.7, y + 0.5, 1 - 0.5 * i / len(pts)) for i, (x, y) in enumerate(pts)], w * 0.7, '#f4ead2', a * 0.35, clip)

    def lies(self, pts, smooth=True):
        """Its shadow on the ground, flat, one tone."""
        m = self.poly(pts, smooth)
        n = brush.S
        self.dark |= np.asarray(m, np.float32).reshape(self.h, n, self.w, n).mean((1, 3)) > 127

    def pool(self, x, y, rx, ry):
        self.lies([(x + rx * cos(t), y + ry * sin(t)) for t in (i / 30 * 2 * pi for i in range(30))], False)

    def tufts(self, x0, x1, y, seed=0, n=8, tall=5, ramp=None, spread=2):
        """Grass grown up against the foot of it, drawn last: single pixels, over the outline."""
        tones = ramp or ('#2c4a30', '#44703a', '#6d9a4c', '#96bd62')
        for i in range(n):
            x = x0 + (x1 - x0) * float(rnd(i, 1, seed)); yy = y + (float(rnd(i, 2, seed)) - 0.5) * 2 * spread
            for b in range(3):
                L = 2 + int(tall * float(rnd(i, b + 3, seed))); lean = (b - 1) * 0.45 + (float(rnd(i, b + 8, seed)) - 0.5) * 0.3
                for k in range(L):
                    self.blades.append((int(round(x + (b - 1) * 1.6 + lean * k * k / max(3, L))), int(round(yy - k)), rgb(tones[min(3, int(k / L * 3.2) + (1 if b == 1 else 0))])))

    def finish(self, outline=0.34, sharp=0.5, cover=0.5, gamma=0.94):
        """The picture: hard edges, a dark tinted rim, the shadow underneath."""
        a = np.asarray(self.image(outline, sharp, cover, gamma)).copy()
        for x, y, c in self.blades:
            if 0 <= x < self.w and 0 <= y < self.h:
                a[y, x] = (*c, 255)
        low = self.dark & (a[..., 3] == 0)
        a[low] = SHADOW
        return Image.fromarray(a, 'RGBA')


# ---- colours of things: shadows to violet or blue, light to straw; nothing pure
LIME = Ramp('3e3850 6a6276 9a9198 c6bcb2 e2d8c6 f3ecd8')          # lime wash, white paint outdoors
REDP = Ramp('2a1220 55202c 8a3432 b4513e cc7452 e0a078')          # red lead paint
ROCK = Ramp('1d1b28 353442 53535f 767680 999a98 bcbbab')
WARMR = Ramp('261c22 453539 685452 8d776c b09c88 cfc0a4')         # warm stone, brick dust
TERRA = Ramp('27121a 4d2023 7b3529 a65436 c67a4c dfa671')         # baked clay
SLATE = Ramp('15151f 272a39 3d4355 5a6274 7d8792 a5aeb0')
TIMB = Ramp('1c1216 38231d 5b3c2b 80583c a57d55 c7a578')
GREYW = Ramp('1f1b22 3b343a 5e5450 837668 a69882 c6baa0')         # wood left out in the weather
THAT = Ramp('241812 4a3220 77532d a37b40 c5a159 e2c780')
OLDT = Ramp('221a18 443629 6d583c 947b52 b39c6c d0be90')          # thatch gone grey
MUDW = Ramp('33212a 5d4038 8c6550 b28a6a cfac86 e6caa2')          # mud plaster
BARKR = Ramp('17111a 2f2228 4c3a37 6d5649 8f7760 b09b7e')
LEAFR = Ramp('10231f 1d3b2a 305a34 4c7d3e 77a24e a9c768')
LEAFD = Ramp('0e1f22 19352d 2a5036 42703e 66914a 93b45e')
MOSSR = Ramp('1f2622 33402c 4c5b36 687844 87965a a9b478')
COPPER = Ramp('14232a 24434a 3b6a68 5c9486 88b9a0 b8d8b8')
GLOW = Ramp('4a1f1a 9a4a22 d98a34 f4bf5a fce39a fff8dc')
PANE = Ramp('10141f 1c2638 2f4256 4c6678 7a96a0 b2c8c6')
RUST = '#7a3c22'
MOSSC = '#55703a'
