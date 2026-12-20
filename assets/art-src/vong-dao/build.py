"""Chiến Binh Vòng Đao (chakram warrior, Lục Bảo – Đồng look) sprite builder for Tank Rush.

Deterministic, pure Pillow, in the chibi proportions of the current cast: head y~5..24 with big
eyes, torso y 24..33, skirt to y~39, legs to y 46. Each cell is painted at 4x and box-filtered down
(binary alpha), then a selective dark outline and crisp detail pixels (eyes, highlights).
Look: an original young warrior in a teal-emerald wrap top and skirt with a bronze sash, a high dark
ponytail with a bronze ring and a teal headband, bronze bracers, and two bronze chakrams.
The running and idle sheets come in three blocks for 2, 1 or 0 chakrams in hand.

    python3 assets/art-src/vong-dao/build.py                    # write sheets + manifest entry
    python3 assets/art-src/vong-dao/build.py --concept out.png  # preview board
"""
import math
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SPRITES = ROOT / "assets" / "sprites"
SS = 4  # supersampling factor
INK = (16, 12, 20, 255)


def hx(s):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)


def ramp(*cs):
    return [hx(c) for c in cs]




class Cel:
    """Paint grid at SS x the body cell. Drawing coordinates are body coordinates (56x48 cell,
    feet at 28,46) as floats; (ox, oy) shifts them into a bigger action cell. `detail` pixels are
    placed after the downscale, crisp."""

    def __init__(self, w, h, ox=0, oy=0, bob=0):
        self.w, self.h, self.ox, self.oy, self.bob = w, h, ox, oy, bob
        self.W, self.H = w * SS, h * SS
        self.p = [[None] * self.W for _ in range(self.H)]
        self.details = []

    # --- hi-res helpers (X, Y in paint pixels)
    def _set(self, X, Y, c):
        if 0 <= X < self.W and 0 <= Y < self.H:
            self.p[Y][X] = c

    def _P(self, x, y):
        return (x + self.ox) * SS, (y + self.oy) * SS

    def px(self, x, y, c):
        X, Y = self._P(math.floor(x), math.floor(y))
        for yy in range(int(Y), int(Y) + SS):
            for xx in range(int(X), int(X) + SS):
                self._set(xx, yy, c)

    def rect(self, x0, y0, x1, y1, c):
        """Low-res pixels x0..x1, y0..y1 inclusive."""
        for y in range(math.floor(y0), math.floor(y1) + 1):
            for x in range(math.floor(x0), math.floor(x1) + 1):
                self.px(x, y, c)

    def ell(self, cx, cy, rx, ry, c, only=None, ymin=None, ymax=None):
        CX, CY = self._P(cx, cy)
        RX, RY = rx * SS, ry * SS
        for Y in range(int(CY - RY) - 1, int(CY + RY) + 2):
            if ymin is not None and Y < self._P(0, ymin)[1]:
                continue
            if ymax is not None and Y >= self._P(0, ymax)[1]:
                continue
            for X in range(int(CX - RX) - 1, int(CX + RX) + 2):
                if ((X + .5 - CX) / RX) ** 2 + ((Y + .5 - CY) / RY) ** 2 <= 1:
                    if only == "opaque" and not (0 <= X < self.W and 0 <= Y < self.H and self.p[Y][X]):
                        continue
                    self._set(X, Y, c)

    def poly(self, pts, c, only=None):
        P = [self._P(x, y) for x, y in pts]
        ys = [p[1] for p in P]
        for Y in range(int(min(ys)), int(max(ys)) + 1):
            yc = Y + .5
            xs = []
            for i in range(len(P)):
                (x0, y0), (x1, y1) = P[i], P[(i + 1) % len(P)]
                if (y0 <= yc < y1) or (y1 <= yc < y0):
                    xs.append(x0 + (yc - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for X in range(int(math.floor(a + .5)), int(math.floor(b + .5))):
                    if only == "opaque" and not (0 <= X < self.W and 0 <= Y < self.H and self.p[Y][X]):
                        continue
                    self._set(X, Y, c)

    def line(self, x0, y0, x1, y1, c, w=1.0, w1=None):
        """Capsule stroke of width w (tapering to w1) in low-res units."""
        w1 = w if w1 is None else w1
        A, B = self._P(x0, y0), self._P(x1, y1)
        r0, r1 = w * SS / 2, w1 * SS / 2
        rm = max(r0, r1)
        dx, dy = B[0] - A[0], B[1] - A[1]
        L2 = dx * dx + dy * dy or 1
        for Y in range(int(min(A[1], B[1]) - rm) - 1, int(max(A[1], B[1]) + rm) + 2):
            for X in range(int(min(A[0], B[0]) - rm) - 1, int(max(A[0], B[0]) + rm) + 2):
                t = max(0, min(1, ((X + .5 - A[0]) * dx + (Y + .5 - A[1]) * dy) / L2))
                qx, qy = A[0] + dx * t, A[1] + dy * t
                r = r0 + (r1 - r0) * t
                if (X + .5 - qx) ** 2 + (Y + .5 - qy) ** 2 <= r * r:
                    self._set(X, Y, c)

    def path(self, pts, c, w0, w1):
        """Tapered stroke along a polyline."""
        n = len(pts) - 1
        for i in range(n):
            a = w0 + (w1 - w0) * i / n
            b = w0 + (w1 - w0) * (i + 1) / n
            self.line(*pts[i], *pts[i + 1], c, a, b)

    def dpx(self, x, y, c):
        self.details.append((math.floor(x) + self.ox, math.floor(y) + self.oy, c))

    # --- low-res result
    def image(self):
        im = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        low = [[None] * self.w for _ in range(self.h)]
        n2 = SS * SS
        for y in range(self.h):
            for x in range(self.w):
                rs = gs = bs = k = 0
                for Y in range(y * SS, y * SS + SS):
                    row = self.p[Y]
                    for X in range(x * SS, x * SS + SS):
                        c = row[X]
                        if c:
                            rs += c[0]; gs += c[1]; bs += c[2]; k += 1
                if k * 8 >= n2 * 3:   # >= 3/8 covered
                    low[y][x] = (rs // k, gs // k, bs // k)
        # selective outline: edge pixels take a dark tone of their own colour
        out = [row[:] for row in low]
        for y in range(self.h):
            for x in range(self.w):
                c = low[y][x]
                if not c:
                    continue
                edge = any(not (0 <= x + dx < self.w and 0 <= y + dy < self.h) or not low[y + dy][x + dx]
                           for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                if edge:
                    out[y][x] = tuple(int(v * .42 + i * .58) for v, i in zip(c, INK[:3]))
                else:
                    lum = (c[0] * 3 + c[1] * 6 + c[2]) / 2550
                    h = (((x - self.ox) * 73856093) ^ ((y - self.oy - self.bob) * 19349663)) & 1023
                    if lum < .42 and h < 90:
                        out[y][x] = tuple(int(v * .86) for v in c)
                    elif lum < .42 and h > 975:
                        out[y][x] = tuple(min(255, int(v * 1.16)) for v in c)
        for y in range(self.h):
            for x in range(self.w):
                if out[y][x]:
                    im.putpixel((x, y), out[y][x] + (255,))
        for x, y, c in self.details:
            if 0 <= x < self.w and 0 <= y < self.h:
                im.putpixel((x, y), c)
        return im






# ---------------------------------------------------------------- palette (Lục Bảo – Đồng)
HAIR = ramp("#101422", "#1f2638", "#353f5c", "#56617f")
CLOTH = ramp("#0f3a33", "#16614f", "#21957a", "#55cfae")
BRONZE = ramp("#4a2a14", "#8a5124", "#c77d3a", "#f0b46e", "#ffe2b8")
LEGS = ramp("#1c1a24", "#2e2a3a", "#464058")
BOOT = ramp("#2a1a16", "#4a2e22", "#74503a")
SKIN = ramp("#6e4652", "#d79a8c", "#f2c9b2", "#fde9da")
LASH = hx("#1c1420")
IRIS = hx("#2a9a7c")
IRIS_D = hx("#0f4a3c")
IRIS_L = hx("#9cf0d4")
WHITE = hx("#ffffff")
MOUTH = hx("#a8505a")
BLUSH = hx("#f4a0a0")


# ---------------------------------------------------------------- parts
def chakram(c, x, y, r, flat=1.0, spin=0.0):
    """Bronze ring with four small points; flat<1 squashes it (held upright, seen at an angle)."""
    T = BRONZE
    for k in range(4):
        a = spin + k * math.pi / 2
        c.line(x + math.cos(a) * r, y + math.sin(a) * r * flat,
               x + math.cos(a) * (r + 1.6), y + math.sin(a) * (r + 1.6) * flat, T[3], 1.0, .4)
    c.ell(x, y, r, r * flat, T[2])
    c.ell(x - .4, y - .4 * flat, r - .6, (r - .6) * flat, T[3], only="opaque")
    hr = (r - 2.0) * SS
    CX, CY = c._P(x, y)
    for Y in range(int(CY - hr) - 1, int(CY + hr) + 2):
        for X in range(int(CX - hr) - 1, int(CX + hr) + 2):
            if hr > 0 and ((X + .5 - CX) / hr) ** 2 + ((Y + .5 - CY) / (hr * flat)) ** 2 <= 1 and 0 <= X < c.W and 0 <= Y < c.H:
                c.p[Y][X] = None
    for a in (3.6, 4.0, 4.4):
        c.dpx(x + math.cos(a) * (r - 1), y + math.sin(a) * (r - 1) * flat, T[4])


def legs(c, view, walk):
    s = math.sin(walk) if walk is not None else 0.0
    cs = math.cos(walk) if walk is not None else 0.0
    if view in ("S", "N"):
        for i, (hx_, ph) in enumerate(((25.6, 1), (31.4, -1))):
            lift = max(0, s * ph) * 2.0 if walk is not None else 0
            foot = 46.6 - lift
            c.line(hx_, 35, hx_ + (-.2 if i == 0 else .2), foot - 3, LEGS[1], 3.5, 3.1)
            c.line(hx_ - .8, 35.5, hx_ - .8, foot - 4, LEGS[2], .8)
            c.poly([(hx_ - 2.1, foot - 4), (hx_ + 2.1, foot - 4), (hx_ + 2.3, foot), (hx_ - 2.3, foot)], BOOT[1])
            c.line(hx_ - 1.7, foot - 3.6, hx_ + 1.4, foot - 3.6, BOOT[2], .7)
        return
    amp = 4.0 if view == "E" else 3.0
    fwd = 1 if view in ("E", "SE") else -1
    for far, ph in ((True, -1), (False, 1)):
        sx = amp * s * ph
        lift = max(0, 1.8 * cs * ph) if walk is not None else 0
        hip = (27.8 + (-.9 if far else .9) * (1 if view != "NE" else -1), 35)
        foot = (hip[0] + sx, 46.6 - lift)
        knee = ((hip[0] + foot[0]) / 2 + fwd * (.8 + lift * .5), (hip[1] + foot[1]) / 2 - lift * .3)
        col = LEGS[0] if far else LEGS[1]
        c.line(*hip, *knee, col, 3.6, 3.3)
        c.line(*knee, foot[0], foot[1] - 3, col, 3.3, 3.0)
        toe = 2.0 * fwd if view != "NE" else -1.2
        c.poly([(foot[0] - 1.9, foot[1] - 4), (foot[0] + 1.9, foot[1] - 4), (foot[0] + 2.1 + max(0, toe), foot[1]),
                (foot[0] - 2.1 + min(0, toe), foot[1])], BOOT[0] if far else BOOT[1])
        c.line(foot[0] - 1.6, foot[1] - 3.6, foot[0] + 1.6, foot[1] - 3.6, BOOT[2], .6)


def body(c, view, bob, sway=0.0):
    """Wrap skirt, wrap top, bronze sash; sway moves the sash tail."""
    y = bob
    if view in ("S", "N"):
        l, r = 22.2, 34.8
    elif view == "E":
        l, r = 23.4, 33.2
    else:
        l, r = 22.8, 34.2
    m = (l + r) / 2
    # skirt panels
    c.poly([(l - .2, 32 + y), (r + .2, 32 + y), (r + 2, 38.8 + y), (l - 2, 38.8 + y)], CLOTH[1])
    if view in ("S", "SE"):
        tx = m if view == "S" else m + 1.4
        c.poly([(tx - 1.8, 32 + y), (tx + 1.6, 32 + y), (tx + 2.2, 39.6 + y), (tx - 2.4, 39.6 + y)], CLOTH[2])
        c.line(tx - 2.2, 39.2 + y, tx + 2, 39.2 + y, BRONZE[2], .7)
    elif view == "E":
        c.poly([(m + 1, 32 + y), (r + .2, 32 + y), (r + 2, 38.8 + y), (m + 1.6, 39.4 + y)], CLOTH[2])
    else:
        c.line(l - 1.6, 38.4 + y, r + 1.6, 38.4 + y, CLOTH[0], .8)
    # wrap top
    c.poly([(l, 25 + y), (l + 1.2, 24 + y), (r - 1.2, 24 + y), (r, 25 + y), (r - .4, 32.4 + y), (l + .4, 32.4 + y)], CLOTH[2])
    if view == "S":
        c.poly([(l + .4, 24.4 + y), (m, 24.4 + y), (r - .6, 31 + y), (r - .4, 32.2 + y), (r - 3, 32.2 + y), (l + .2, 26.6 + y)], CLOTH[3])
        c.poly([(m - 1.4, 24 + y), (m + 1.4, 24 + y), (m, 26.4 + y)], SKIN[2])          # neckline
    elif view == "SE":
        c.poly([(l + 1.6, 24.4 + y), (m + 1.6, 24.4 + y), (r - .4, 30.6 + y), (r - .4, 32.2 + y), (r - 2.4, 32.2 + y), (l + 1.4, 26.4 + y)], CLOTH[3])
        c.poly([(m + .2, 24 + y), (m + 2.8, 24 + y), (m + 1.6, 26.2 + y)], SKIN[2])
    elif view == "E":
        c.poly([(m + .6, 24.4 + y), (r - .6, 24.4 + y), (r - .4, 30 + y), (m + 2, 32.2 + y)], CLOTH[3])
    else:
        c.poly([(r - 3, 24.2 + y), (r - 1, 24.2 + y), (r - .4, 32 + y), (r - 3.2, 32 + y)], CLOTH[1])
    # bronze sash and buckle
    c.poly([(l + .2, 30.8 + y), (r - .2, 30.8 + y), (r - .1, 32.6 + y), (l + .1, 32.6 + y)], BRONZE[2])
    c.line(l + .4, 31.1 + y, r - .4, 31.1 + y, BRONZE[3], .5)
    if view == "S":
        c.rect(m - .8, 31 + y, m + .8, 32.2 + y, BRONZE[4])
        c.path([(r - 1, 32.4 + y), (r + 1.2 - sway, 35.6 + y), (r + 1.6 - sway * 1.4, 39 + y)], CLOTH[2], 1.4, .8)
    elif view == "SE":
        c.path([(r - .6, 32.4 + y), (r + 1.4 - sway, 35.4 + y), (r + 1.8 - sway * 1.4, 38.6 + y)], CLOTH[2], 1.4, .8)
    elif view == "E":
        c.path([(l + .6, 32.2 + y), (l - 2.6 - sway, 34.6 + y), (l - 4 - sway * 1.4, 38 + y)], CLOTH[2], 1.4, .8)
    else:
        c.path([(m, 32.4 + y), (m - 1 - sway, 35.6 + y), (m - 1.4 - sway * 1.4, 39.2 + y)], CLOTH[2], 1.4, .8)


def arm(c, sx, sy, hx_, hy, near=True):
    """Teal sleeve to the elbow, bare forearm with a bronze bracer, hand."""
    ex = (sx + hx_) / 2 + (1 if hx_ > 28 else -1) * .5
    ey = (sy + hy) / 2
    c.line(sx, sy, ex, ey, CLOTH[2] if near else CLOTH[1], 3.0, 2.7)
    c.line(ex, ey, hx_, hy, SKIN[2] if near else SKIN[1], 2.3, 2.2)
    bx, by = ex + (hx_ - ex) * .45, ey + (hy - ey) * .45
    c.line(bx - (hx_ - ex) * .18, by - (hy - ey) * .18, bx + (hx_ - ex) * .22, by + (hy - ey) * .22,
           BRONZE[2] if near else BRONZE[1], 2.7)
    c.ell(hx_, hy + .3, 1.5, 1.4, SKIN[2] if near else SKIN[1])


def face(c, view, y):
    if view == "S":
        c.ell(28.5, 15.4 + y, 8.4, 7.9, SKIN[2])
        c.poly([(21, 17 + y), (36, 17 + y), (33, 22.6 + y), (28.5, 24 + y), (24, 22.6 + y)], SKIN[2])
        c.ell(31.5, 18 + y, 4, 4.5, SKIN[1], only="opaque")
        c.ell(27, 18 + y, 5, 5, SKIN[2], only="opaque")
        c.ell(26, 16 + y, 3, 3, SKIN[3], only="opaque")
    elif view == "SE":
        c.ell(29.2, 15.4 + y, 8.4, 7.9, SKIN[2])
        c.poly([(22.6, 17 + y), (37.4, 17 + y), (34.6, 22.6 + y), (30.6, 24 + y), (26, 22.4 + y)], SKIN[2])
        c.ell(24.6, 18 + y, 3.4, 4.5, SKIN[1], only="opaque")
        c.ell(30.6, 18 + y, 4.6, 4.6, SKIN[2], only="opaque")
        c.ell(29.6, 16 + y, 3, 3, SKIN[3], only="opaque")
    elif view == "E":
        c.ell(28.6, 15.4 + y, 8.2, 7.9, SKIN[2])
        c.poly([(29, 17 + y), (37.4, 16 + y), (37, 21 + y), (33.4, 24 + y), (29, 22 + y)], SKIN[2])
        c.ell(34, 16.6 + y, 2.4, 2.6, SKIN[3], only="opaque")
    else:   # NE / N: only the back of the head and a sliver of cheek (NE)
        c.ell(28.5, 15.4 + y, 8.4, 7.9, SKIN[1])


def eyes(c, view, y):
    def eye(x, yy, narrow=False):
        for k in range(2 if narrow else 3):
            c.dpx(x + k, yy + y, LASH)
        if narrow:
            c.dpx(x, yy + 1 + y, WHITE); c.dpx(x + 1, yy + 1 + y, IRIS_D)
            c.dpx(x, yy + 2 + y, IRIS_L); c.dpx(x + 1, yy + 2 + y, IRIS)
            return
        c.dpx(x, yy + 1 + y, IRIS_D); c.dpx(x + 1, yy + 1 + y, WHITE); c.dpx(x + 2, yy + 1 + y, IRIS_D)
        c.dpx(x, yy + 2 + y, IRIS); c.dpx(x + 1, yy + 2 + y, IRIS_L); c.dpx(x + 2, yy + 2 + y, IRIS)
    if view == "S":
        eye(23, 16); eye(31, 16)
        c.dpx(28, 21 + y, MOUTH)
        c.dpx(23, 20 + y, BLUSH); c.dpx(33, 20 + y, BLUSH)
    elif view == "SE":
        eye(25, 16, narrow=True); eye(32, 16)
        c.dpx(31, 21 + y, MOUTH)
        c.dpx(26, 20 + y, BLUSH); c.dpx(34, 20 + y, BLUSH)
    elif view == "E":
        eye(33, 16)
        c.dpx(36, 21 + y, MOUTH)
        c.dpx(33, 20 + y, BLUSH)


def ponytail(c, view, y, sway=0.0):
    """High ponytail: behind the head in front views, over it in back views."""
    if view == "S":
        c.path([(31, 5.6 + y), (36, 2.6 + y), (40.6 - sway * .4, 5 + y), (41.6 - sway, 11 + y), (40.4 - sway, 17 + y)], HAIR[1], 3.8, 1.4)
        c.path([(31.6, 5.4 + y), (36, 3.2 + y), (39.6, 5.4 + y)], HAIR[2], 1.2, .6)
    elif view == "SE":
        c.path([(29, 5 + y), (24, 2.6 + y), (19.6 + sway * .4, 5.4 + y), (18.4 + sway, 11.6 + y), (19.6 + sway, 17.6 + y)], HAIR[1], 3.8, 1.4)
    elif view == "E":
        c.path([(23, 5 + y), (17.6, 3.6 + y), (13.8 + sway * .5, 7.4 + y), (13 + sway, 14 + y), (14.6 + sway, 20 + y)], HAIR[1], 3.8, 1.4)
        c.path([(22.6, 5 + y), (18, 4.2 + y), (15, 7 + y)], HAIR[2], 1.2, .6)
    elif view == "NE":
        c.path([(27.6, 6 + y), (27 + sway * .3, 12 + y), (26.6 + sway, 18 + y), (27.4 + sway, 23 + y)], HAIR[1], 4.2, 1.6)
        c.path([(27, 7 + y), (26.6 + sway * .3, 13 + y)], HAIR[3], .9, .5)
    else:
        c.path([(28.5, 6 + y), (28.5 + sway * .3, 12 + y), (28.2 + sway, 18 + y), (28.8 + sway, 23 + y)], HAIR[1], 4.4, 1.6)
        c.path([(28, 7 + y), (27.8 + sway * .3, 13 + y)], HAIR[3], .9, .5)


def hair(c, view, y, sway=0.0):
    if view == "S":
        c.ell(28.5, 11.4 + y, 9.8, 6.8, HAIR[2], ymax=14.2 + y)
        c.poly([(19, 12.6 + y), (27.6, 12.6 + y), (27, 15.6 + y), (25, 14.6 + y), (23.6, 17 + y), (22, 15 + y), (20.4, 18.6 + y), (19.2, 18.6 + y)], HAIR[2])
        c.poly([(29.4, 12.6 + y), (38, 12.6 + y), (37.8, 18.6 + y), (36.4, 15 + y), (34.6, 17 + y), (33, 14.6 + y), (31, 16.4 + y)], HAIR[2])
        c.line(28.5, 9 + y, 28.5, 13.6 + y, HAIR[1], .7)
        c.path([(20, 15 + y), (19.4, 20 + y), (20.6, 24.6 + y)], HAIR[1], 1.8, 1.0)
        c.path([(37, 15 + y), (37.6, 20 + y), (36.4, 24.6 + y)], HAIR[1], 1.8, 1.0)
        c.ell(25.4, 9.4 + y, 3.6, 2.2, HAIR[3], only="opaque")
        c.ell(31.6, 9.6 + y, 2.4, 1.4, HAIR[3], only="opaque")
        for x0, x1 in ((24, 21.6), (26.6, 25.4), (31, 32.6), (33.6, 36)):           # strands
            c.line(x0, 6.4 + y, x1, 10.6 + y, HAIR[1], .6)
        c.line(19.6, 11 + y, 37.4, 11 + y, CLOTH[2], 1.2)                           # headband
        c.path([(37.4, 11 + y), (40 - sway * .4, 13 + y), (41 - sway, 17 + y)], CLOTH[3], 1.2, .6)
        c.ell(32.4, 5.6 + y, 1.8, 1.6, BRONZE[2])                                   # hair ring
    elif view == "SE":
        c.poly([(19.6, 10 + y), (26, 8 + y), (26.4, 18 + y), (25, 24 + y), (20.4, 22.6 + y)], HAIR[1])
        c.ell(29.2, 11.4 + y, 9.8, 6.8, HAIR[2], ymax=14.2 + y)
        c.poly([(21.6, 12.6 + y), (29.6, 12.6 + y), (29, 15.8 + y), (27.4, 14.6 + y), (25.8, 16.8 + y), (24.4, 14.8 + y), (22.6, 18 + y)], HAIR[2])
        c.poly([(31, 12.6 + y), (38.6, 12.6 + y), (38.4, 18 + y), (37, 14.8 + y), (35.2, 16.8 + y), (33.4, 14.6 + y)], HAIR[2])
        c.path([(38, 15 + y), (38.4, 20 + y), (37.4, 24 + y)], HAIR[1], 1.6, .9)
        c.ell(26.8, 9.4 + y, 3.6, 2.2, HAIR[3], only="opaque")
        for x0, x1 in ((25.6, 23.4), (28.4, 27.6), (32.4, 34), (35, 37.2)):
            c.line(x0, 6.4 + y, x1, 10.6 + y, HAIR[1], .6)
        c.line(19.8, 11 + y, 38.2, 11 + y, CLOTH[2], 1.2)
        c.path([(20, 11 + y), (17.6 + sway * .4, 12.6 + y), (16.6 + sway, 16.4 + y)], CLOTH[3], 1.2, .6)
        c.ell(26.4, 5.4 + y, 1.8, 1.6, BRONZE[2])
    elif view == "E":
        c.poly([(18.6, 9 + y), (30, 6.4 + y), (31, 13 + y), (30.4, 18 + y), (30, 24 + y), (23, 24.6 + y), (19, 22 + y)], HAIR[1])
        c.poly([(21, 10 + y), (28, 9 + y), (28.6, 18 + y), (27.4, 23 + y), (22, 22 + y)], HAIR[2], only="opaque")
        c.ell(27.6, 11 + y, 9.8, 6.4, HAIR[2], ymax=14.2 + y)
        c.poly([(28, 10 + y), (37.8, 12.4 + y), (37.4, 17 + y), (34.6, 14.4 + y), (32.4, 16.6 + y), (30, 14 + y)], HAIR[2])
        c.ell(26, 9.4 + y, 4, 2.4, HAIR[3], only="opaque")
        for x0, x1 in ((24, 21.4), (28.6, 28.4), (32.4, 34.6)):
            c.line(x0, 6 + y, x1, 10.6 + y, HAIR[1], .6)
        c.line(19, 11.2 + y, 37.6, 11.6 + y, CLOTH[2], 1.2)
        c.path([(19, 11.2 + y), (16 + sway * .4, 12.6 + y), (14.6 + sway, 16 + y)], CLOTH[3], 1.2, .6)
        c.ell(22.6, 5.6 + y, 1.6, 2.0, BRONZE[2])
    else:  # NE / N: back of the head
        dx = 0 if view == "N" else .8
        c.ell(28.5 + dx, 13.2 + y, 9.8, 9.2, HAIR[2])
        c.poly([(19 + dx, 14 + y), (38 + dx, 14 + y), (37.4 + dx, 21 + y), (34 + dx, 24 + y), (23 + dx, 24 + y), (19.6 + dx, 21 + y)], HAIR[1])
        c.ell(31 + dx, 9.6 + y, 4, 2.6, HAIR[3], only="opaque")
        for k in (-5, -1.6, 2, 5.4):
            c.line(28.5 + dx + k * .6, 12 + y, 28.5 + dx + k, 23 + y, HAIR[0], .6)
        c.line(18.8 + dx, 11.4 + y, 38.2 + dx, 11.4 + y, CLOTH[2], 1.2)
        c.ell(28.5 + dx, 11.6 + y, 1.4, 1.2, CLOTH[3])                            # knot
        c.path([(28.5 + dx, 12 + y), (26.8 + dx - sway, 15 + y), (26 + dx - sway * 1.4, 18.6 + y)], CLOTH[3], 1.2, .6)
        c.path([(28.5 + dx, 12 + y), (30.2 + dx - sway, 15 + y), (30.6 + dx - sway * 1.4, 18.4 + y)], CLOTH[2], 1.2, .6)
        c.ell(28 + dx, 5.8 + y, 1.8, 1.6, BRONZE[2])
        if view == "NE":
            c.poly([(36.4, 16 + y), (37.8, 15 + y), (38, 21 + y), (36.6, 22 + y)], SKIN[1])   # sliver of cheek
            c.line(37.6, 11.4 + y, 38.6, 11.6 + y, CLOTH[2], 1.0)


# shoulders, right (throwing) hand and left hand per view, standing
POSES = {
    "S": dict(r=((22.6, 25.8), (20.6, 33.4)), l=((34.4, 25.8), (36.4, 33.4))),
    "SE": dict(r=((23.4, 25.8), (21.8, 33.2)), l=((33.6, 25.8), (35.4, 33))),
    "E": dict(r=((29.4, 26.2), (31.6, 33.2)), l=((26.2, 26), (24.6, 32.6))),
    "NE": dict(r=((33.6, 25.8), (35.4, 33)), l=((23.4, 25.8), (21.8, 33.2))),
    "N": dict(r=((34.4, 25.8), (36.4, 33.4)), l=((22.6, 25.8), (20.6, 33.4))),
}
FACING = {"E": 0, "SE": 45, "S": 90, "NE": -45, "N": -90}
HELD_FLAT = {"S": .8, "SE": .7, "E": .55, "NE": .7, "N": .8}


def ray(o, a, r, sq=.85):
    return (o[0] + math.cos(a) * r, o[1] + math.sin(a) * r * sq)


def figure(view, walk=None, held=2, act=None, cell=(56, 48, 0, 0)):
    """held: chakrams in hand (2, 1 or 0). act: None, ('throw', k) k in 0..1 (wind-up, release,
    follow-through; the throwing hand's chakram leaves at k >= .5), 'cast' (both arms flung out)."""
    bob = 0
    if walk is not None:
        bob = 1 if round(abs(math.sin(walk)) * 2) == 0 else 0
    c = Cel(*cell, bob=bob)
    s = math.sin(walk) if walk is not None else 0.0
    sway = 0 if walk is None else (1 if s > 0 else -1)
    sw = 1.4 * s
    P = POSES[view]
    (rs, rh), (ls, lh) = P["r"], P["l"]
    rs = (rs[0], rs[1] + bob); ls = (ls[0], ls[1] + bob)
    rh = (rh[0], rh[1] - sw + bob); lh = (lh[0], lh[1] + sw + bob)
    face_a = math.radians(FACING[view])
    flat = HELD_FLAT[view]
    r_ring = held >= 1          # the right (throwing) hand holds one when any are left
    l_ring = held >= 2
    flying = None
    if act and act[0] == "throw":
        k = act[1]
        sway = 2
        if k < .3:      # wind-up: hand pulled back across the body, ring cocked by the far shoulder
            rh = ray(ls, face_a + math.pi * .78, 3.2)
        elif k < .8:    # release: arm out toward the aim, ring just leaving the fingers
            rh = ray(rs, face_a, 8.6)
            flying = ray(rh, face_a, 7.4)
            r_ring = False
        else:           # follow-through: arm swept past, hand empty
            rh = ray(rs, face_a + .45 * (1 if view in ("S", "SE", "E") else -1), 8.2)
            r_ring = False
    elif act == "cast":
        sway = 2
        rh = ray(rs, face_a - .55, 8.4)
        lh = ray(ls, face_a + .55, 8.4)
        r_ring = l_ring = False
    back_view = view in ("N", "NE")
    y = bob

    def right_arm():
        arm(c, *rs, *rh, near=True)
        if r_ring:
            if act and act[0] == "throw":
                chakram(c, rh[0], rh[1] - 1.4, 3.6, .9, .3)
            else:
                chakram(c, rh[0] + (-1 if rh[0] < 28 else 1), rh[1] + 1.4, 3.6, flat, .3)

    def left_arm(near=True):
        arm(c, *ls, *lh, near=near)
        if l_ring:
            chakram(c, lh[0] + (-1 if lh[0] < 28 else 1), lh[1] + 1.4, 3.6, flat if near else flat * .8, .6)

    if back_view:
        legs(c, view, walk)
        body(c, view, bob, sway)
        face(c, view, y)
        hair(c, view, y, sway)
        ponytail(c, view, y, sway)
        right_arm(); left_arm()
    else:
        ponytail(c, view, y, sway)
        if view == "E":
            left_arm(near=False)
        legs(c, view, walk)
        body(c, view, bob, sway)
        face(c, view, y)
        hair(c, view, y, sway)
        eyes(c, view, y)
        if view != "E":
            left_arm()
        right_arm()
    if flying:
        chakram(c, flying[0], flying[1], 4.2, 1.0, .4)
        a = face_a
        nx, ny = -math.sin(a), math.cos(a)
        for side in (-1, 1):
            p0 = ray(flying, a + math.pi, 5.2)
            c.line(p0[0] + nx * 3.6 * side, p0[1] + ny * 3.6 * side,
                   p0[0] + nx * 3.6 * side - math.cos(a) * 3, p0[1] + ny * 3.6 * side - math.sin(a) * 3, BRONZE[3], .5)
    return c


def ring_cell(spin):
    """Top-down chakram in flight, 14x14, for the ring sheet."""
    c = Cel(14, 14, -21, -17)        # body coords (28, 24) land at the cell centre
    chakram(c, 28, 24, 4.4, 1.0, spin)
    return c.image()


def concept(path):
    k = 5
    cells = [figure(v).image() for v in ("S", "SE", "E", "NE", "N")]
    cells.append(figure("E", walk=1.2).image())
    cells.append(figure("S", held=1).image())
    cells.append(figure("S", held=0).image())
    cells += [figure("E", act=("throw", t), cell=BIG).image() for t in THROW_K]
    cells += [figure("S", act=("throw", t), cell=BIG).image() for t in THROW_K]
    cells.append(figure("E", act="cast", cell=BIG).image())
    W = sum(im.width for im in cells) * k
    board = Image.new("RGBA", (W, 60 * k), (62, 58, 72, 255))
    x = 0
    for im in cells:
        board.alpha_composite(im.resize((im.width * k, im.height * k), Image.NEAREST), (x, (60 - im.height) * k))
        x += im.width * k
    board.save(path)


VIEW_OF = {"N": ("N", False), "NE": ("NE", False), "E": ("E", False), "SE": ("SE", False),
           "S": ("S", False), "SW": ("SE", True), "W": ("E", True), "NW": ("NE", True)}
ROWS8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
BIG = (64, 60, 4, 11)          # action cell: anchor (32,57) = body anchor (28,46) + (4,11)
THROW_K = (0.0, 0.55, 1.0)     # wind-up, release, follow-through
SPINS = (0.0, math.pi / 8, math.pi / 4, 3 * math.pi / 8)


def mirrored(im):
    im = im.transpose(Image.FLIP_LEFT_RIGHT)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (1, 0))
    return out


def cell_for(direction, **kw):
    view, mirror = VIEW_OF[direction]
    im = figure(view, **kw).image()
    return mirrored(im) if mirror else im


def sheet(cells, cols, rows, cw, ch):
    out = Image.new("RGBA", (cols * cw, rows * ch), (0, 0, 0, 0))
    for (r, col), im in cells.items():
        out.paste(im, (col * cw, r * ch), im)
    return out


def build(prefix="vong-dao"):
    files = {}
    # running: 6 frames x 8 rows, one block of 6 columns per number of chakrams in hand (2, 1, 0)
    cells = {}
    for b, held in enumerate((2, 1, 0)):
        for r, d in enumerate(ROWS8):
            for f in range(6):
                cells[(r, b * 6 + f)] = cell_for(d, walk=f / 6 * math.tau, held=held)
    files[f"{prefix}-move-8dir.png"] = sheet(cells, 18, 8, 56, 48)
    files[f"{prefix}-idle-8dir.png"] = sheet({(b, i): cell_for(d, held=held) for b, held in enumerate((2, 1, 0))
                                             for i, d in enumerate(ROWS8)}, 8, 3, 56, 48)
    # throw: cols 0-2 with a spare chakram in the other hand, cols 3-5 throwing the last one
    cells = {}
    for r, d in enumerate(ROWS8):
        for f, k in enumerate(THROW_K):
            cells[(r, f)] = cell_for(d, act=("throw", k), held=2, cell=BIG)
            cells[(r, 3 + f)] = cell_for(d, act=("throw", k), held=1, cell=BIG)
    files[f"{prefix}-throw-8dir.png"] = sheet(cells, 6, 8, 64, 60)
    files[f"{prefix}-cast-8dir.png"] = sheet({(r, 0): cell_for(d, act="cast", cell=BIG) for r, d in enumerate(ROWS8)}, 1, 8, 64, 60)
    poses = [cell_for("S"), cell_for("SE"), cell_for("SW"), cell_for("N"),
             figure("E", act=("throw", .55)).image(), cell_for("S", act="cast")]
    files[f"{prefix}-poses.png"] = sheet({(0, i): im for i, im in enumerate(poses)}, 6, 1, 56, 48)
    files[f"{prefix}-ring.png"] = sheet({(0, i): ring_cell(sp) for i, sp in enumerate(SPINS)}, 4, 1, 14, 14)
    return files


def manifest_entry(prefix="vong-dao"):
    def grid(file, cols, rows, cw, ch, anchor, **extra):
        d = dict(file=file, w=cols * cw, h=rows * ch, cols=cols, rows=rows, cellW=cw, cellH=ch, anchor=anchor)
        d.update(extra)
        return d
    return {
        "id": "chakram",
        "name": "Chiến Binh Vòng Đao",
        "rim": [150, 230, 205],
        "move8dir": grid(f"{prefix}-move-8dir.png", 18, 8, 56, 48, [28, 46], rowOrder=ROWS8,
                         frames=6, heldBlocks=[2, 1, 0]),
        "idle8dir": grid(f"{prefix}-idle-8dir.png", 8, 3, 56, 48, [28, 46], colOrder=ROWS8, heldRows=[2, 1, 0]),
        "poses": grid(f"{prefix}-poses.png", 6, 1, 56, 48, [28, 46],
                      colOrder=["idle_S", "idle_SE", "idle_SW", "idle_N", "throw_E", "cast_S"]),
        "throw8dir": grid(f"{prefix}-throw-8dir.png", 6, 8, 64, 60, [32, 57], rowOrder=ROWS8,
                          windCol=0, releaseCol=1, followCol=2, lastOffset=3),
        "cast8dir": grid(f"{prefix}-cast-8dir.png", 1, 8, 64, 60, [32, 57], rowOrder=ROWS8),
        "ring": grid(f"{prefix}-ring.png", 4, 1, 14, 14, [7, 7], colOrder=["spin0", "spin1", "spin2", "spin3"]),
    }


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--concept":
        concept(sys.argv[2])
        print("wrote", sys.argv[2])
    else:
        import json
        for name, im in build().items():
            im.save(SPRITES / name)
            print("wrote", name)
        mp = SPRITES / "manifest.json"
        m = json.loads(mp.read_text())
        m["characters"]["vong-dao"] = manifest_entry()
        mp.write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n")
        print("manifest: vong-dao")
