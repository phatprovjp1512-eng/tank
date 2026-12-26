"""Nét: pictures the way somebody draws them with a brush pen and a few pots of paint.

Flat colours, one shadow shape with a hard edge, a line that is thick below and thin towards the light and never quite
straight. No blur anywhere: blurred light on everything is what made the first set look machine-made.

A Page is W x H finished pixels, painted S times larger. Shapes are plain lists of points; `loop` bends them.
Light from the upper left. Letters are drawn too (chu.py), hands are built in tay.py."""
from math import atan2, ceil, cos, hypot, pi, radians, sin

import numpy as np
from PIL import Image, ImageChops, ImageDraw

S = 5
INK = '#1d1420'


def rgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    a, b = rgb(a), rgb(b); return '#%02x%02x%02x' % tuple(round(p + (q - p) * t) for p, q in zip(a, b))


# ---- points
def loop(pts, closed=True, n=9):
    """A bent line through the points; a point with a third value 1 stays a corner."""
    m = len(pts)
    if m < 3:
        return [p[:2] for p in pts]
    out = []
    for i in range(m if closed else m - 1):
        a, b = pts[i], pts[(i + 1) % m]
        z = pts[(i - 1) % m] if closed or i else a
        c = pts[(i + 2) % m] if closed or i < m - 2 else b
        ka, kb = len(a) > 2 and a[2], len(b) > 2 and b[2]
        ta = (0, 0) if ka else ((b[0] - z[0]) / 2, (b[1] - z[1]) / 2)
        tb = (0, 0) if kb else ((c[0] - a[0]) / 2, (c[1] - a[1]) / 2)
        if ka and kb:
            out.append(a[:2]); continue
        for j in range(n):
            t = j / n; p, q, r, s = 2 * t ** 3 - 3 * t * t + 1, t ** 3 - 2 * t * t + t, 3 * t * t - 2 * t ** 3, t ** 3 - t * t
            out.append((p * a[0] + q * ta[0] + r * b[0] + s * tb[0], p * a[1] + q * ta[1] + r * b[1] + s * tb[1]))
    if not closed:
        out.append(pts[-1][:2])
    return out


def spin(pts, cx, cy, deg):
    c, s = cos(radians(deg)), sin(radians(deg))
    return [(cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c, *p[2:]) for p in pts]


def move(pts, dx, dy, k=1.0, flip=False):
    return [((-p[0] if flip else p[0]) * k + dx, p[1] * k + dy, *p[2:]) for p in pts]


def box(x, y, w, h):
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]


def oval(x, y, rx, ry, rot=0, n=44, a0=0, a1=360):
    c, s = cos(radians(rot)), sin(radians(rot)); out = []
    for i in range(n if a1 - a0 >= 360 else n + 1):
        t = radians(a0 + (a1 - a0) * i / n); u, v = rx * cos(t), ry * sin(t); out.append((x + u * c - v * s, y + u * s + v * c))
    return out


def even(pts, closed=True, gap=2.0):
    """The same line in even steps, so that a wobble has something to hold on to."""
    P = [p[:2] for p in pts] + ([pts[0][:2]] if closed else []); out = [P[0]]; carry = 0.0
    for a, b in zip(P, P[1:]):
        L = hypot(b[0] - a[0], b[1] - a[1])
        if L < 1e-6:
            continue
        n = max(1, ceil(L / gap))
        out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    return out[:-1] if closed else out


class Page:
    def __init__(self, w=264, h=168, ground='#f4e6c8', seed=1):
        self.w, self.h = w, h
        self.im = Image.new('RGB', (w * S, h * S), rgb(ground)); self.d = ImageDraw.Draw(self.im)
        self.r = np.random.default_rng(seed); self.clip = None

    # ---- a hand is never quite steady
    def shaky(self, pts, by=0.35, closed=True, gap=2.0):
        if not by:
            return [p[:2] for p in pts]
        P = even(pts, closed, gap); n = len(P)
        if n < 3:
            return P
        a = np.zeros((n, 2)); t = np.arange(n) / (n if closed else 1)
        L = sum(hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) for i in range(1, n)) or 1
        for wave, amp in ((46, 1.0), (19, 0.55), (8, 0.28)):
            k = max(1, round(L / wave)); ph = self.r.random(4) * 2 * pi
            u = np.arange(n) / n * 2 * pi * k
            a[:, 0] += amp * np.sin(u + ph[0]) * (0.7 + 0.3 * np.sin(u * .5 + ph[2])) if not closed else amp * np.sin(u + ph[0])
            a[:, 1] += amp * np.sin(u + ph[1])
        return [(p[0] + by * q[0], p[1] + by * q[1]) for p, q in zip(P, a)]

    # ---- masks
    def mask(self, *shapes):
        m = Image.new('L', self.im.size, 0); d = ImageDraw.Draw(m)
        for pts in shapes:
            if isinstance(pts, Image.Image):
                m = ImageChops.lighter(m, pts); d = ImageDraw.Draw(m)
            elif len(pts) > 2:
                d.polygon([(p[0] * S, p[1] * S) for p in pts], fill=255)
        return m

    def both(self, a, b):
        return ImageChops.multiply(a, b)

    def less(self, a, b):
        return ImageChops.subtract(a, b)

    def slid(self, m, dx, dy):
        """The mask moved. What comes in at the border of the page goes on as it was there: no false shadow along the edge."""
        dx, dy = round(dx * S), round(dy * S); w, h = m.size; out = ImageChops.offset(m, dx, dy)
        if dx: out.paste(m.crop((0, 0, dx, h)) if dx > 0 else m.crop((w + dx, 0, w, h)), (0 if dx > 0 else w + dx, 0))
        if dy: out.paste(m.crop((0, 0, w, dy)) if dy > 0 else m.crop((0, h + dy, w, h)), (0, 0 if dy > 0 else h + dy))
        return out

    # ---- paint
    def lay(self, m, colour, clip=None):
        if not isinstance(m, Image.Image):
            m = self.mask(m)
        for c in (clip, self.clip):
            if c is not None:
                m = self.both(m, c)
        self.im.paste(rgb(colour), (0, 0), m); self.d = ImageDraw.Draw(self.im); return m

    def _stroke(self, d, pts, wide, closed):
        """wide: list of widths, one a point."""
        n = len(pts)
        for i in range(n if closed else n - 1):
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]; r0, r1 = wide[i] * S / 2, wide[(i + 1) % n] * S / 2
            x0, y0, x1, y1 = x0 * S, y0 * S, x1 * S, y1 * S; L = hypot(x1 - x0, y1 - y0) or 1; nx, ny = -(y1 - y0) / L, (x1 - x0) / L
            d.polygon([(x0 + nx * r0, y0 + ny * r0), (x1 + nx * r1, y1 + ny * r1), (x1 - nx * r1, y1 - ny * r1), (x0 - nx * r0, y0 - ny * r0)], fill=255)
            if r1 > 0.7:
                d.ellipse((x1 - r1, y1 - r1, x1 + r1, y1 + r1), fill=255)

    def rim(self, pts, w=1.6, colour=INK, light=0.55, clip=None, by=0):
        """The outline of a thing: heavy on the side away from the light, `light` of that towards it."""
        P = self.shaky(pts, by) if by else even(pts, True, 1.6); n = len(P)
        area = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)); q = 1 if area > 0 else -1; wide = []
        for i in range(n):
            a, b = P[i - 2], P[(i + 2) % n]; dx, dy = b[0] - a[0], b[1] - a[1]; L = hypot(dx, dy) or 1; nx, ny = q * dy / L, -q * dx / L
            wide.append(w * (light + (1.22 - light) * max(0.0, min(1.0, 0.5 + 0.5 * (nx * .55 + ny * .84) * 1.3))))
        wide = list(np.convolve(wide[-3:] + wide + wide[:3], np.ones(7) / 7, 'valid'))
        m = Image.new('L', self.im.size, 0); self._stroke(ImageDraw.Draw(m), P, wide, True); return self.lay(m, colour, clip)

    def line(self, pts, w=1.3, colour=INK, ends=(0.2, 0.2), clip=None, by=0.25, bend=True):
        """One stroke: swells in the middle, `ends`: how much of its width is left at either end."""
        P = loop(pts, False) if bend and len(pts) > 2 else [p[:2] for p in pts]; P = self.shaky(P, by, False, 1.5) if by else even(P, False, 1.5); n = len(P)
        wide = []
        for i in range(n):
            t = i / max(1, n - 1); k = 1.0
            if t < 0.3: k = min(k, ends[0] + (1 - ends[0]) * (t / 0.3) ** 0.7)
            if t > 0.7: k = min(k, ends[1] + (1 - ends[1]) * ((1 - t) / 0.3) ** 0.7)
            wide.append(w * k)
        m = Image.new('L', self.im.size, 0); self._stroke(ImageDraw.Draw(m), P, wide, False); return self.lay(m, colour, clip)

    def thing(self, pts, colour, dark=None, by=0.3, w=1.7, cast=None, dx=3.0, dy=3.4, clip=None, ink=INK, light=0.55):
        """A flat shape, the shadow along its far side in one tone, its outline. Returns its mask.
        cast: (dx, dy, colour): the shadow it throws on what is painted already."""
        P = self.shaky(pts, by); m = self.mask(P)
        if clip is not None:
            m = self.both(m, clip)
        if cast:
            self.lay(self.less(self.slid(m, cast[0], cast[1]), m), cast[2], clip)
        self.lay(m, colour)
        if dark:
            self.lay(self.less(m, self.slid(m, -dx, -dy)), dark)
        if w:
            self.rim(P, w, ink, light, clip)
        return m

    def hatch(self, m, colour=INK, angle=-52, gap=3.2, w=0.9, long=(0.6, 1.0), start=0.0, clip=None):
        """Strokes inside a mask; one end sits on its edge, the other runs out where it likes."""
        if not isinstance(m, Image.Image):
            m = self.mask(m)
        b = m.getbbox()
        if not b:
            return
        a = np.asarray(m) > 128; c, s = cos(radians(angle)), sin(radians(angle)); cx, cy = (b[0] + b[2]) / 2 / S, (b[1] + b[3]) / 2 / S
        R = hypot(b[2] - b[0], b[3] - b[1]) / 2 / S + 2; out = Image.new('L', self.im.size, 0); d = ImageDraw.Draw(out); v = -R
        while v < R:
            run = None
            for i in range(int(2 * R) + 2):
                u = -R + i; x, y = cx + u * c - v * s, cy + u * s + v * c; X, Y = int(x * S), int(y * S)
                on = 0 <= X < a.shape[1] and 0 <= Y < a.shape[0] and a[Y, X]
                if on and run is None: run = (x, y, u)
                if run and (not on or i == int(2 * R) + 1):
                    L = (u - run[2]) * (long[0] + (long[1] - long[0]) * self.r.random())
                    if L > 1.6:
                        k = self.r.random() * .5 + .75; o = start * L; q = [(run[0] + (o + L * t) * c - .4 * sin(t * 3) * s, run[1] + (o + L * t) * s + .4 * sin(t * 3) * c) for t in (0, .25, .5, .75, 1)]
                        self._stroke(d, q, [w * k, w * k, w * k * .85, w * k * .55, .1], False)
                    run = None
            v += gap * (0.75 + 0.5 * self.r.random())
        self.lay(self.both(out, m), colour, clip)

    def specks(self, m, colour, n, size=(0.5, 1.4), clip=None):
        """A few flecks: paint that missed, dust, a rough wall."""
        if not isinstance(m, Image.Image):
            m = self.mask(m)
        b = m.getbbox()
        if not b:
            return
        out = Image.new('L', self.im.size, 0); d = ImageDraw.Draw(out)
        for _ in range(n):
            x, y = b[0] + self.r.random() * (b[2] - b[0]), b[1] + self.r.random() * (b[3] - b[1]); r = (size[0] + (size[1] - size[0]) * self.r.random() ** 2) * S / 2
            k = .5 + self.r.random(); d.polygon([(x - r * k, y), (x, y - r), (x + r, y + r * .3), (x + r * .2, y + r * k)], fill=255)
        self.lay(self.both(out, m), colour, clip)

    def wax(self, pts, w, colour, clip=None, dry=0.42, by=0.6):
        """Wax crayon: a wide stroke that skips the low places of the paper."""
        P = self.shaky(loop(pts, False) if len(pts) > 2 else pts, by, False, 2); n = len(P)
        m = Image.new('L', self.im.size, 0); self._stroke(ImageDraw.Draw(m), P, [w * (.82 + .3 * self.r.random()) for _ in range(n)], False)
        if not hasattr(self, 'tooth'):
            g = np.random.default_rng(9).random((self.h * 2 + 2, self.w * 2 + 2)); t = Image.fromarray((g * 255).astype(np.uint8)).resize(self.im.size, Image.BICUBIC); self.tooth = np.asarray(t, np.float32) / 255
        a = np.asarray(m, np.float32) / 255 * (self.tooth > dry * (0.72 + 0.5 * self.r.random())); return self.lay(Image.fromarray((a * 255).astype(np.uint8)), colour, clip)

    # ---- down to pixels
    def image(self, colours=44):
        """Averaged, then every pixel goes to one of a few colours: the line keeps a clean edge and nothing glows."""
        im = self.im.resize((self.w, self.h), Image.BOX)
        out = im.quantize(getattr(self, 'colours', colours), Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE).convert('RGB')
        for c in getattr(self, 'keep', ()):                                                                         # a colour that is on twenty pixels only would be given to its neighbour
            near = np.abs(np.asarray(im, np.int16) - rgb(c)).max(2) < 40; out.paste(rgb(c), None, Image.fromarray((near * 255).astype(np.uint8)))
        return out
