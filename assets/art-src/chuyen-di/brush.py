"""The brush of the trips: paint every part large, with cloth folds, hair locks, grain and wear, then
bring the picture down to real pixels. A sprite drawn at its final size from balls and bands looks like
plastic; a painted one keeps the small unevenness of a hand.

Units are pixels of the finished sprite. (0, 0) is the point between the feet, y grows downwards.
Light comes from the upper left. Nothing here reads or writes the sheets of the game itself.
"""
from math import cos, hypot, pi, radians, sin

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = 8                      # how many times larger the painting is
INK = np.array([22, 16, 30], np.float32)


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


class Ramp:
    """Six colours from the deepest shadow to the light. tone 0..1 runs through them."""

    def __init__(self, text):
        self.c = ['#' + h for h in text.split()]
        self.v = np.array([rgb(h) for h in self.c], np.float32)

    def at(self, tone):
        t = np.clip(tone, 0, 1) * (len(self.v) - 1)
        i = np.minimum(t.astype(np.int32), len(self.v) - 2)
        f = (t - i)[..., None]
        return self.v[i] * (1 - f) + self.v[i + 1] * f


def _noise(seed, size, cells):
    r = np.random.default_rng(seed)
    out = np.zeros((size, size), np.float32)
    amp = 1.0
    for c in cells:
        g = Image.fromarray((r.random((c, c)) * 255).astype(np.uint8)).resize((size, size), Image.BICUBIC)
        out += amp * (np.asarray(g, np.float32) / 127.5 - 1)
        amp *= 0.6
    return out / np.abs(out).max()


FIELD = 1024
SOFT = _noise(3, FIELD, (24, 60, 120))       # blotches: cloth, plaster, skin
FINE = _noise(5, FIELD, (120, 260))          # specks: stone, felt
_g = np.random.default_rng(7).random((FIELD, 26)) * 255
WOODN = np.asarray(Image.fromarray(_g.astype(np.uint8)).resize((FIELD, FIELD), Image.BICUBIC), np.float32) / 127.5 - 1   # streaks along y after turning
_g = np.random.default_rng(11).random((22, 150)) * 255
GRAIN_X = np.asarray(Image.fromarray(_g.astype(np.uint8)).resize((FIELD, FIELD), Image.BICUBIC), np.float32) / 127.5 - 1  # changes quickly along x: upright fibres
GRAIN_Y = GRAIN_X.T.copy()                                                                                          # changes quickly along y: lying fibres


def spline(pts, closed=False, n=8):
    """Catmull-Rom through the points; a point with a third value 1 stays a corner."""
    P = [tuple(p) for p in pts]
    m = len(P)
    if m < 3:
        return [p[:2] for p in P]
    out = []
    for i in range(m if closed else m - 1):
        p1, p2 = P[i], P[(i + 1) % m]
        p0 = P[(i - 1) % m] if closed or i else p1
        p3 = P[(i + 2) % m] if closed or i < m - 2 else p2
        c1 = len(p1) > 2 and p1[2] == 1
        c2 = len(p2) > 2 and p2[2] == 1
        t1 = (0, 0) if c1 else ((p2[0] - p0[0]) / 2, (p2[1] - p0[1]) / 2)
        t2 = (0, 0) if c2 else ((p3[0] - p1[0]) / 2, (p3[1] - p1[1]) / 2)
        for j in range(n):
            t = j / n
            a, b, c, d = 2 * t ** 3 - 3 * t ** 2 + 1, t ** 3 - 2 * t ** 2 + t, -2 * t ** 3 + 3 * t ** 2, t ** 3 - t ** 2
            out.append((a * p1[0] + b * t1[0] + c * p2[0] + d * t2[0], a * p1[1] + b * t1[1] + c * p2[1] + d * t2[1]))
    if not closed:
        out.append(P[-1][:2])
    return out


class Brush:
    def __init__(self, w, h, ax, ay, k=1.0):
        """w, h: the cell. (ax, ay): where the feet stand in it. k: everything drawn this much larger."""
        self.w, self.h, self.ax, self.ay, self.k = w, h, ax, ay, k
        self.col = np.zeros((h * S, w * S, 3), np.float32)
        self.al = np.zeros((h * S, w * S), np.float32)
        self.last, self.late = [], []
        self.dx = self.dy = 0.0
        self.turn = None

    # ---- where things are
    def P(self, x, y):
        if self.turn:
            cx, cy, c, s = self.turn
            x, y = cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c
        return ((x + self.dx) * self.k + self.ax) * S, ((y + self.dy) * self.k + self.ay) * S

    def spin(self, cx=0, cy=0, deg=0):
        """Everything after this is turned about (cx, cy); spin() stops it."""
        self.turn = (cx, cy, cos(radians(deg)), sin(radians(deg))) if deg else None

    # ---- shapes: a mask the size of the painting
    def _new(self):
        m = Image.new('L', (self.w * S, self.h * S), 0)
        return m, ImageDraw.Draw(m)

    def poly(self, pts, smooth=True):
        m, d = self._new()
        q = spline(pts, True) if smooth else [p[:2] for p in pts]
        d.polygon([self.P(*p) for p in q], fill=255)
        return m

    def limb(self, pts):
        """A bent, tapering thing: points (x, y, radius)."""
        m, d = self._new()
        line = spline([p[:2] for p in pts], False, 14) if len(pts) > 2 else [(pts[0][0] + (pts[1][0] - pts[0][0]) * t / 14, pts[0][1] + (pts[1][1] - pts[0][1]) * t / 14) for t in range(15)]
        n = len(line) - 1
        seg = len(pts) - 1
        prev = None
        for i, (x, y) in enumerate(line):
            u = i / n * seg
            j = min(int(u), seg - 1)
            r = (pts[j][2] + (pts[j + 1][2] - pts[j][2]) * (u - j)) * self.k * S
            X, Y = self.P(x, y)
            d.ellipse((X - r, Y - r, X + r, Y + r), fill=255)
            if prev:
                x0, y0, r0 = prev
                L = hypot(X - x0, Y - y0) or 1
                nx, ny = -(Y - y0) / L, (X - x0) / L
                d.polygon([(x0 + nx * r0, y0 + ny * r0), (X + nx * r, Y + ny * r), (X - nx * r, Y - ny * r), (x0 - nx * r0, y0 - ny * r0)], fill=255)
            prev = (X, Y, r)
        return m

    def ell(self, x, y, rx, ry, rot=0):
        c, s = cos(radians(rot)), sin(radians(rot))
        return self.poly([(x + rx * cos(t) * c - ry * sin(t) * s, y + rx * cos(t) * s + ry * sin(t) * c) for t in (i / 36 * 2 * pi for i in range(36))], False)

    def join(self, *ms):
        a = np.maximum.reduce([np.asarray(m) for m in ms])
        return Image.fromarray(a)

    def cut(self, m, by, keep=False):
        """m without `by`, or with keep only what lies inside `by`."""
        a, b = np.asarray(m), np.asarray(by)
        return Image.fromarray(np.minimum(a, b if keep else 255 - b))

    # ---- paint
    def put(self, mask, ramp, lum=0.5, soft=2.0, form=0.3, fall=0.1, grain=0.05, tex=None, folds=(), edge=0.7, cast=0.4, clip=None, tint=None):
        """Lay one part over what is there.
        soft: how round it is, in pixels. form: how strongly light and shade part. fall: darker towards the foot.
        tex: None (cloth) | 'fine' | 'up' (upright fibres) | 'lie' (lying fibres) | array.  folds: [(points, width, strength), ...], strength < 0 dark.
        edge: the dark line where it lies on something. cast: its shadow on what is below."""
        if clip is not None:
            mask = self.cut(mask, clip, True)
        box = mask.getbbox()
        if not box:
            return mask
        pad = int(3.5 * S * max(1, self.k))
        x0, y0, x1, y1 = max(0, box[0] - pad), max(0, box[1] - pad), min(self.w * S, box[2] + pad), min(self.h * S, box[3] + pad)
        m = mask.crop((x0, y0, x1, y1))
        M = np.asarray(m, np.float32) / 255
        r = soft * S * self.k
        H = np.asarray(m.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
        gy, gx = np.gradient(H)
        lit = (0.6 * gx + 0.8 * gy) * r * 2.6
        lit = np.where(lit > 0, lit * 0.75, lit)
        v = (np.arange(y0, y1) - box[1]) / max(1, box[3] - box[1])
        tone = lum + form * lit + fall * (0.45 - v)[:, None]
        bx, by = box[0] % 97, box[1] % 97
        ny, nx = M.shape
        field = {None: SOFT, 'fine': FINE, 'up': GRAIN_X, 'lie': GRAIN_Y}.get(tex, SOFT) if not isinstance(tex, np.ndarray) else None
        if field is not None and grain:
            oy, ox = y0 - box[1] + 200, x0 - box[0] + 200     # fixed to the part, so it moves with it
            yy, xx = np.arange(oy, oy + ny) % FIELD, np.arange(ox, ox + nx) % FIELD
            tone = tone + grain * field[np.ix_(yy, xx)]
        elif field is None:
            tone = tone + tex[y0:y1, x0:x1]
        for f in folds:
            pts, wd, st = f[:3]
            fm = self.limb([(p[0], p[1], (p[2] if len(p) > 2 else 1) * wd / 2) for p in pts]).crop((x0, y0, x1, y1)).filter(ImageFilter.GaussianBlur(0.22 * S * self.k))
            F = np.asarray(fm, np.float32) / 255
            tone = tone + st * F
            if st < 0:                                          # the lit lip beside a fold
                q = int(0.8 * S * self.k)
                tone = tone - st * 0.35 * np.roll(np.roll(F, -q, 1), -q // 2, 0) * (1 - F)
        C = ramp.at(tone)
        if tint is not None:
            C = C * (1 - tint[1]) + np.array(rgb(tint[0]), np.float32) * tint[1]
        col, al = self.col[y0:y1, x0:x1], self.al[y0:y1, x0:x1]
        if cast:
            q = np.asarray(m.filter(ImageFilter.GaussianBlur(1.1 * S * self.k)), np.float32) / 255
            dy, dx = int(1.3 * S * self.k), int(0.6 * S * self.k)
            q = np.roll(np.roll(q, dy, 0), dx, 1); q[:dy] = 0; q[:, :dx] = 0        # nothing comes back in at the other side
            col *= (1 - cast * np.clip(q * 1.5, 0, 1))[..., None]
        if edge:
            e = np.clip(np.asarray(m.filter(ImageFilter.GaussianBlur(0.42 * S)), np.float32) / 255 * 2.4, 0, 1) * edge
            dark = ramp.v[0] * 0.75 + INK * 0.25
            col[:] = col * (1 - e[..., None]) + dark * e[..., None]
        col[:] = col * (1 - M[..., None]) + C * M[..., None]
        al[:] = np.maximum(al, M)
        return mask

    def line(self, pts, w, colour, a=1.0, clip=None):
        """A plain stroke of one colour over what is painted (no new silhouette unless it is thick)."""
        m = self.limb([(p[0], p[1], (p[2] if len(p) > 2 else 1) * w / 2) for p in pts])
        if clip is not None:
            m = self.cut(m, clip, True)
        box = m.getbbox()
        if not box:
            return m
        x0, y0, x1, y1 = box
        M = np.asarray(m.crop(box), np.float32)[..., None] / 255 * a
        col = self.col[y0:y1, x0:x1]
        col[:] = col * (1 - M) + np.array(rgb(colour), np.float32) * M
        if a >= 1:
            self.al[y0:y1, x0:x1] = np.maximum(self.al[y0:y1, x0:x1], M[..., 0])
        return m

    def wash(self, mask, colour, a, blur=1.0, clip=None, mode='mix'):
        """Tint what is already painted: dirt, blush, damp, a stain."""
        box = mask.getbbox()
        if not box:
            return
        q = int(3 * blur * S * self.k) + 1
        box = x0, y0, x1, y1 = max(0, box[0] - q), max(0, box[1] - q), min(self.w * S, box[2] + q), min(self.h * S, box[3] + q)
        m = mask.crop(box)
        M = np.asarray(m.filter(ImageFilter.GaussianBlur(blur * S * self.k)) if blur else m, np.float32) / 255 * a
        if clip is not None:
            M = M * np.asarray(clip.crop(box), np.float32) / 255
        c = np.array(rgb(colour), np.float32)
        col = self.col[y0:y1, x0:x1]
        col[:] = col * (1 - M[..., None]) + (c if mode == 'mix' else col * c / 255) * M[..., None]

    def px(self, x, y, colour, w=1, h=1, only=True):
        """Finished pixels: eyes, a button, a glint. Laid on after the picture has been brought down."""
        X, Y = self.P(x, y)
        self.last.append((int(X // S), int(Y // S), rgb(colour), w, h, only))

    def thread(self, x, y, colour):
        """A single pixel laid on after the outline: a net, a spark, a thread that must not grow a rim."""
        X, Y = self.P(x, y)
        self.late.append((int(X // S), int(Y // S), rgb(colour)))

    def rows(self, x, y, rows, key, only=True):
        X, Y = self.P(x, y)
        X, Y = int(X // S), int(Y // S)
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in key:
                    self.last.append((X + i, Y + j, rgb(key[ch]), 1, 1, only))

    # ---- down to pixels
    def image(self, outline=0.3, sharp=0.55, cover=0.46, gamma=0.88):
        h, w = self.h, self.w
        a = self.al.reshape(h, S, w, S).mean((1, 3))
        c = (self.col * self.al[..., None]).reshape(h, S, w, S, 3).mean((1, 3)) / np.maximum(a, 1e-4)[..., None]
        on = a > cover
        c = 255 * (np.clip(c, 0, 255) / 255) ** gamma
        # a little crisper than an average is, only from neighbours that exist
        n = np.zeros_like(c); t = np.zeros((h, w), np.float32)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                g = np.roll(np.roll(on, dy, 0), dx, 1).astype(np.float32) * (2 if dx == 0 or dy == 0 else 1)
                n += np.roll(np.roll(c, dy, 0), dx, 1) * g[..., None]; t += g
        c = np.where(on[..., None], np.clip(c + sharp * (c - n / np.maximum(t, 1)[..., None]), 0, 255), 0)
        for x, y, colour, pw, ph, only in self.last:
            for yy in range(y, y + ph):
                for xx in range(x, x + pw):
                    if 0 <= xx < w and 0 <= yy < h and (on[yy, xx] or not only):
                        c[yy, xx] = colour; on[yy, xx] = True
        if outline is not None:
            s = np.zeros_like(c); t = np.zeros((h, w), np.float32)
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                g = np.roll(np.roll(on, dy, 0), dx, 1).astype(np.float32)
                if dy == 1: g[0] = 0
                if dy == -1: g[-1] = 0
                if dx == 1: g[:, 0] = 0
                if dx == -1: g[:, -1] = 0
                s += np.roll(np.roll(c, dy, 0), dx, 1) * g[..., None]; t += g
            rim = (t > 0) & ~on
            c = np.where(rim[..., None], INK * (1 - outline) + s / np.maximum(t, 1)[..., None] * outline, c)
            on = on | rim
        for x, y, colour in self.late:
            if 0 <= xx_ok(x, w) and 0 <= xx_ok(y, h):
                c[y, x] = colour; on[y, x] = True
        out = np.dstack([np.clip(c, 0, 255), on * 255.0]).round().astype(np.uint8)
        return Image.fromarray(out, 'RGBA')


def xx_ok(v, n):
    return v if v < n else -1


def limit(sheet, colours=48):
    """One small palette for a whole strip, so frames share their colours and nothing shimmers."""
    a = np.asarray(sheet).copy()
    on = a[..., 3] > 0
    flat = Image.fromarray(a[on][:, :3].reshape(1, -1, 3), 'RGB')
    q = flat.quantize(colours, Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE).convert('RGB')
    a[on, :3] = np.asarray(q).reshape(-1, 3)
    return Image.fromarray(a, 'RGBA')
