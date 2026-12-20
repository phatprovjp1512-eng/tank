"""Hiệp Sĩ Khiên (male shield knight) sprite builder for Tank Rush.

Deterministic, pure Pillow, painted like Song Kiếm and Rối Sư: each cell is drawn at 4x and
box-filtered down (binary alpha), then a selective dark outline, a light speckle and crisp details.
Proportions follow the cast (helmet top y~5, head ~19 wide, chin y~23, torso y 24..35, legs 35..46).
Look: an original heavy knight: open-faced steel helmet with a short gold crest and cheek guards,
broad round pauldrons, steel breastplate over a cream tabard with a gold sun-wheel, a deep wine
cape, armoured legs; a tall rounded tower shield on the left arm and a longsword in the right.

    python3 assets/art-src/hiep-si/build.py --concept out.png  # preview board
"""
import math
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SPRITES = ROOT / "assets" / "sprites"
SS = 4  # supersampling factor


def hx(s):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)


def ramp(*cs):
    return [hx(c) for c in cs]


STEEL = ramp("#25283a", "#3c4259", "#5c6580", "#8590ab", "#b7c0d6", "#e8edf7")
GOLD = ramp("#4f3514", "#85601f", "#b98d34", "#e0bb5c", "#f7e39e")
TABARD = ramp("#6d6553", "#a99e84", "#d9cfb6", "#f3ecda")
CAPE = ramp("#2a0f19", "#43172a", "#62203a", "#82304d")
LEATHER = ramp("#24181a", "#3d2a26", "#5b4134")
SKIN = ramp("#6e4652", "#c98f86", "#ebc1ac", "#fbe6d6")
HAIR = ramp("#33201b", "#5f3f2c", "#87603f")
LASH = hx("#1c1420")
IRIS = hx("#3d5a7a")
IRIS_L = hx("#86a7c9")
INK = hx("#100c14")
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





# ---------------------------------------------------------------- parts

def legs(c, view, walk):
    s = math.sin(walk) if walk is not None else 0.0
    cs = math.cos(walk) if walk is not None else 0.0
    if view in ("S", "N"):
        for i, (hx_, ph) in enumerate(((25.4, 1), (31.0, -1))):
            lift = max(0, s * ph) * 2.0 if walk is not None else 0
            foot = 46.6 - lift
            c.line(hx_, 34.5, hx_ + (-.3 if i == 0 else .3), foot - 3, STEEL[2], 3.8, 3.3)
            c.line(hx_ + (.6 if i == 0 else -.6), 35.5, hx_ + (.3 if i == 0 else -.3), foot - 4, STEEL[3], 1.0)
            c.ell(hx_, 40 - lift * .5, 1.9, 1.4, STEEL[3])                          # knee cop
            c.px(hx_ - .6, 39.4 - lift * .5, STEEL[4])
            c.poly([(hx_ - 2.1, foot - 3.6), (hx_ + 2.1, foot - 3.6), (hx_ + 2.3, foot), (hx_ - 2.3, foot)], STEEL[1])
            c.line(hx_ - 1.8, foot - 3.4, hx_ + 1.8, foot - 3.4, STEEL[3], .8)
        return
    amp = 4.0 if view == "E" else 3.0
    fwd = 1 if view in ("E", "SE") else -1
    for far, ph in ((True, -1), (False, 1)):
        sx = amp * s * ph
        lift = max(0, 1.8 * cs * ph) if walk is not None else 0
        hip = (27.8 + (-.9 if far else .9) * (1 if view != "NE" else -1), 34.4)
        foot = (hip[0] + sx, 46.6 - lift)
        knee = ((hip[0] + foot[0]) / 2 + fwd * (1.0 + lift * .5), (hip[1] + foot[1]) / 2 - lift * .3)
        col, hi = (STEEL[1], STEEL[2]) if far else (STEEL[2], STEEL[3])
        c.line(*hip, *knee, col, 3.9, 3.5)
        c.line(*knee, foot[0], foot[1] - 3, col, 3.5, 3.1)
        c.line(knee[0] + .3 * fwd, knee[1] + 1, foot[0] + .2 * fwd, foot[1] - 4, hi, .9)
        c.ell(knee[0] + .5 * fwd, knee[1], 1.7, 1.4, hi)
        toe = 2.0 * fwd if view != "NE" else -1.2
        c.poly([(foot[0] - 1.9, foot[1] - 3.6), (foot[0] + 1.9, foot[1] - 3.6), (foot[0] + 2.1 + max(0, toe), foot[1]),
                (foot[0] - 2.1 + min(0, toe), foot[1])], STEEL[0] if far else STEEL[1])


def cape(c, view, bob, flutter=0, front=False):
    """Deep wine cape from the shoulders. Back views draw it over the body (front=True)."""
    y = bob
    f = flutter * .9
    if view == "S" and not front:
        c.poly([(22.6, 24.4 + y), (34.4, 24.4 + y), (37.4 - f, 42.4 + y), (19.6 - f, 42.4 + y)], CAPE[1])
        c.poly([(33, 25 + y), (34.4, 24.4 + y), (37.4 - f, 42.4 + y), (35.2 - f, 42.4 + y)], CAPE[2])
    elif view == "SE" and not front:
        c.poly([(23.4, 24.4 + y), (33, 24.4 + y), (31 - f, 42.4 + y), (17.8 - f * 1.4, 41.6 + y)], CAPE[1])
        c.poly([(23.4, 24.4 + y), (25.6, 24.4 + y), (20.4 - f * 1.4, 41.8 + y), (17.8 - f * 1.4, 41.6 + y)], CAPE[2])
    elif view == "E" and not front:
        c.poly([(24.6, 24.2 + y), (29, 24.2 + y), (24.6 - f, 42 + y), (16.6 - f * 1.6, 40.6 + y)], CAPE[1])
        c.poly([(24.6, 24.2 + y), (26, 24.2 + y), (19.4 - f * 1.6, 41 + y), (16.6 - f * 1.6, 40.6 + y)], CAPE[2])
    elif view in ("N", "NE") and front:
        dx = 0 if view == "N" else 1.2
        c.poly([(22.4 + dx, 23.6 + y), (34.6 + dx, 23.6 + y), (36.8 + dx - f, 42.6 + y), (20.2 + dx - f, 42.6 + y)], CAPE[2])
        for k in (-3.6, 0, 3.6):
            c.line(28.5 + dx + k * .6, 26 + y, 28.5 + dx + k - f, 42 + y, CAPE[1], .9)
        c.line(25 + dx, 25 + y, 23 + dx - f, 41.6 + y, CAPE[3], .7)
        c.line(20.4 + dx - f, 42.3 + y, 36.6 + dx - f, 42.3 + y, CAPE[0], .8)


def sunwheel(c, x, y, r=1.6, col=None):
    col = col or GOLD
    c.ell(x, y, r, r, col[2])
    c.ell(x - .3, y - .3, r * .5, r * .5, col[4])
    for k in range(6):
        a = k * math.pi / 3
        c.line(x + math.cos(a) * r, y + math.sin(a) * r, x + math.cos(a) * (r + 1), y + math.sin(a) * (r + 1), col[2], .6)


def torso(c, view, bob, flutter=0):
    y = bob
    if view in ("S", "N"):
        l, r = 22.4, 34.6
    elif view == "E":
        l, r = 23.4, 32.8
    else:
        l, r = 22.8, 34.0
    m = (l + r) / 2
    sway = flutter * .5
    # faulds: steel skirt plates over the hips
    c.poly([(l + 1, 31 + y), (r - 1, 31 + y), (r + .6, 36.4 + y), (l - .6, 36.4 + y)], STEEL[2])
    for k in (33.2, 35.2):
        c.line(l - .2, k + y, r + .2, k + y, STEEL[1], .7)
    # breastplate
    c.poly([(l, 25.6 + y), (l + 1.4, 23.8 + y), (r - 1.4, 23.8 + y), (r, 25.6 + y), (r - 1, 31.6 + y), (l + 1, 31.6 + y)], STEEL[3])
    c.poly([(r - 3, 24 + y), (r - 1.4, 24 + y), (r, 25.6 + y), (r - 1, 31.6 + y), (r - 3.2, 31.6 + y)], STEEL[2])
    c.poly([(l + 1.2, 24.4 + y), (l + 3.4, 24.4 + y), (l + 3.2, 28.6 + y), (l + 1.2, 29 + y)], STEEL[4])
    if view in ("S", "SE", "E"):
        # cream tabard down the front with a gold sun-wheel
        tx = m if view == "S" else m + (1.6 if view == "SE" else 2.6)
        tw = 3.0 if view != "E" else 1.8
        c.poly([(tx - tw, 24.4 + y), (tx + tw, 24.4 + y), (tx + tw + .4 - sway, 41 + y), (tx - tw - .4 - sway, 41 + y)], TABARD[2])
        c.poly([(tx - tw, 24.4 + y), (tx - tw + 1.2, 24.4 + y), (tx - tw + .8 - sway, 41 + y), (tx - tw - .4 - sway, 41 + y)], TABARD[3])
        c.poly([(tx + tw - 1, 24.4 + y), (tx + tw, 24.4 + y), (tx + tw + .4 - sway, 41 + y), (tx + tw - 1.2 - sway, 41 + y)], TABARD[1])
        c.line(tx - tw - .3 - sway, 40.8 + y, tx + tw + .3 - sway, 40.8 + y, GOLD[2], .8)
        if view != "E":
            sunwheel(c, tx, 28.4 + y)
    # belt and buckle
    c.poly([(l + .9, 30.6 + y), (r - .9, 30.6 + y), (r - .8, 32.2 + y), (l + .8, 32.2 + y)], LEATHER[1])
    if view in ("S", "SE"):
        bx = m if view == "S" else m + 1.6
        c.rect(bx - .8, 30.8 + y, bx + .8, 31.8 + y, GOLD[3])


def pauldron(c, x, y, near=True, big=1.0):
    c.ell(x, y, 3.9 * big, 3.1 * big, STEEL[3] if near else STEEL[2])
    c.ell(x - .8, y - .9, 2.2 * big, 1.5 * big, STEEL[4] if near else STEEL[3], only="opaque")
    c.ell(x, y + 1.6 * big, 3.7 * big, 1.2 * big, GOLD[2] if near else GOLD[1], only="opaque")
    c.px(x - 1.4, y - 1.4, STEEL[5] if near else STEEL[4])


def arm(c, sx, sy, hx_, hy, near=True):
    """Steel arm, gold elbow cop, gauntlet."""
    ex = (sx + hx_) / 2 + (1.0 if hx_ > 28 else -1.0) * .9
    ey = (sy + hy) / 2
    c.line(sx, sy, ex, ey, STEEL[2] if near else STEEL[1], 3.2, 3.0)
    c.line(ex, ey, hx_, hy, STEEL[3] if near else STEEL[2], 3.0, 2.8)
    c.ell(ex, ey, 1.3, 1.2, GOLD[2] if near else GOLD[1])
    c.ell(hx_ + .4, hy + .5, 1.8, 1.7, STEEL[2] if near else STEEL[1])


def sword(c, hx_, hy, tx, ty, near=True):
    """Longsword from the hand to the tip: leather grip, gold crossguard and pommel, bright steel blade."""
    L = math.hypot(tx - hx_, ty - hy) or 1
    ux, uy = (tx - hx_) / L, (ty - hy) / L
    nx, ny = -uy, ux
    c.line(hx_ - ux * 2.6, hy - uy * 2.6, hx_ + ux * .6, hy + uy * .6, LEATHER[1], 1.6)
    c.ell(hx_ - ux * 3.2, hy - uy * 3.2, 1.0, 1.0, GOLD[3])
    b0 = (hx_ + ux * 1.6, hy + uy * 1.6)
    w = 1.5
    c.poly([(b0[0] + nx * w, b0[1] + ny * w), (tx - ux * 2.4 + nx * w * .9, ty - uy * 2.4 + ny * w * .9), (tx, ty),
            (tx - ux * 2.4 - nx * w * .9, ty - uy * 2.4 - ny * w * .9), (b0[0] - nx * w, b0[1] - ny * w)],
           STEEL[1])
    c.poly([(b0[0] + nx * w * .55, b0[1] + ny * w * .55), (tx - ux * 2.4 + nx * w * .5, ty - uy * 2.4 + ny * w * .5),
            (tx - ux * .6, ty - uy * .6), (tx - ux * 2.4 - nx * w * .4, ty - uy * 2.4 - ny * w * .4),
            (b0[0] - nx * w * .45, b0[1] - ny * w * .45)], STEEL[4] if near else STEEL[3])
    c.line(b0[0] + nx * .2, b0[1] + ny * .2, tx - ux * 2 + nx * .2, ty - uy * 2 + ny * .2, STEEL[5], .6)
    c.line(hx_ + ux * 1.2 - nx * 2.8, hy + uy * 1.2 - ny * 2.8, hx_ + ux * 1.2 + nx * 2.8, hy + uy * 1.2 + ny * 2.8,
           GOLD[3] if near else GOLD[2], 1.3)


def shield(c, cx, cy, w, h, side="front", glow=False):
    """Tall rounded tower shield. side: 'front' (face), 'back' (straps), 'edge' (seen side-on)."""
    if side == "edge":
        pts = [(cx - w * .2, cy - h / 2), (cx + w * .5, cy - h * .42), (cx + w * .62, cy), (cx + w * .5, cy + h * .4),
               (cx - w * .1, cy + h / 2 + 1), (cx - w * .5, cy + h * .4), (cx - w * .5, cy - h * .42)]
        c.poly(pts, GOLD[1])
        c.poly([(cx, cy - h / 2 + .6), (cx + w * .42, cy - h * .38), (cx + w * .52, cy), (cx + w * .42, cy + h * .36),
                (cx + w * .05, cy + h / 2 - .2), (cx - w * .08, cy)], STEEL[3])
        c.line(cx + w * .3, cy - h * .3, cx + w * .38, cy + h * .25, STEEL[5], .7)
        c.line(cx + w * .55, cy - h * .2, cx + w * .55, cy + h * .2, GOLD[3], .6)
        if glow:
            c.path([(cx + w * .3, cy - h / 2 - .6), (cx + w * .72, cy - h * .3), (cx + w * .8, cy),
                    (cx + w * .72, cy + h * .3), (cx + w * .2, cy + h / 2 + 1)], GOLD[4], 1.0, .8)
        return
    top = cy - h / 2
    bot = cy + h / 2
    r = w / 2
    outline = []
    for k in range(9):
        a = math.pi + k * math.pi / 8
        outline.append((cx + r * math.cos(a), top + r * .9 + r * .9 * math.sin(a)))
    outline += [(cx + r, bot - r * 1.1), (cx, bot + .6), (cx - r, bot - r * 1.1)]
    c.poly(outline, GOLD[2] if side == "front" else GOLD[1])
    inner = [((x - cx) * .8 + cx, (y - cy) * .86 + cy) for x, y in outline]
    if side == "front":
        c.poly(inner, STEEL[3])
        c.poly([((x - cx) * .8 + cx, (y - cy) * .86 + cy) for x, y in outline[:5]] + [(cx, cy + 1), (cx - r * .8, cy + 1)], STEEL[4])
        c.line(cx - r * .45, top + 2, cx - r * .5, bot - r * 1.4, STEEL[5], .7)
        c.line(cx, top + 1.4, cx, bot - .6, GOLD[1], .7)
        sunwheel(c, cx, cy - .4, r=min(2.2, w * .16))
    else:
        c.poly(inner, LEATHER[1])
        c.line(cx - r * .6, cy - 2, cx + r * .6, cy - 2, LEATHER[0], 1.2)
        c.line(cx - r * .6, cy + 2.4, cx + r * .6, cy + 2.4, LEATHER[0], 1.2)
        c.ell(cx, cy, 1.2, 1.2, STEEL[2])
    if glow:
        for x, y in outline[::1]:
            c.dpx(round(x + (1 if x > cx else -1)), round(y), GOLD[4])


def helmet(c, view, bob):
    y = bob
    if view == "S":
        c.ell(28.5, 13.6 + y, 9.8, 8.9, STEEL[3])
        c.ell(26.6, 11.2 + y, 5.6, 4.6, STEEL[4], only="opaque")
        c.ell(31.6, 16 + y, 5, 5, STEEL[2], only="opaque")
        c.px(25, 8.6 + y, STEEL[5]); c.px(26, 8.2 + y, STEEL[5])
        c.line(19.2, 12.4 + y, 37.8, 12.4 + y, GOLD[2], 1.2)                       # brow band
        c.line(19.6, 11.9 + y, 37.4, 11.9 + y, GOLD[3], .5)
        c.poly([(27.4, 4.2 + y), (29.6, 4.2 + y), (30, 9 + y), (27, 9 + y)], GOLD[2])  # crest
        c.line(28.2, 4.6 + y, 28, 8.6 + y, GOLD[4], .6)
        # face opening, cheek guards, nasal
        c.poly([(23.6, 13.4 + y), (33.4, 13.4 + y), (33.2, 20 + y), (28.5, 23.4 + y), (23.8, 20 + y)], SKIN[2])
        c.ell(27.6, 17 + y, 3.6, 3.4, SKIN[3], only="opaque")
        c.line(23.8, 13.4 + y, 33.2, 13.4 + y, HAIR[1], 1.0)
        c.poly([(19.4, 14 + y), (23.8, 14 + y), (24, 21.4 + y), (21.2, 22.6 + y)], STEEL[3])
        c.poly([(37.6, 14 + y), (33.2, 14 + y), (33, 21.4 + y), (35.8, 22.6 + y)], STEEL[2])
        c.line(28.5, 12.4 + y, 28.5, 18.4 + y, STEEL[3], 1.2)
        c.line(28.2, 12.6 + y, 28.2, 17.8 + y, STEEL[5], .4)
        eyes(c, view, y)
    elif view == "SE":
        c.ell(28.8, 13.6 + y, 9.8, 8.9, STEEL[3])
        c.ell(26.6, 11.2 + y, 5.4, 4.6, STEEL[4], only="opaque")
        c.ell(25, 16 + y, 4, 5, STEEL[2], only="opaque")
        c.line(19.4, 12.4 + y, 38.2, 12.4 + y, GOLD[2], 1.2)
        c.poly([(28.8, 4.2 + y), (31, 4.4 + y), (31, 9 + y), (28.2, 9 + y)], GOLD[2])
        c.poly([(25.8, 13.4 + y), (35.6, 13.4 + y), (35.2, 20 + y), (31, 23.4 + y), (26, 20 + y)], SKIN[2])
        c.ell(30.6, 17 + y, 3.4, 3.4, SKIN[3], only="opaque")
        c.line(26, 13.4 + y, 35.4, 13.4 + y, HAIR[1], 1.0)
        c.poly([(20.2, 14 + y), (26, 14 + y), (26.2, 21.6 + y), (23, 22.6 + y)], STEEL[2])
        c.poly([(38.4, 14 + y), (35.4, 14 + y), (35.2, 21 + y), (37.2, 21.8 + y)], STEEL[3])
        c.line(31, 12.4 + y, 31, 18.4 + y, STEEL[3], 1.2)
        eyes(c, view, y)
    elif view == "E":
        c.ell(27.8, 13.6 + y, 9.6, 8.9, STEEL[3])
        c.ell(26.4, 11.2 + y, 5.4, 4.4, STEEL[4], only="opaque")
        c.ell(23.4, 16 + y, 4, 5, STEEL[2], only="opaque")
        c.line(18.4, 12.6 + y, 37.2, 12.2 + y, GOLD[2], 1.2)
        c.path([(35, 6.4 + y), (30, 4 + y), (24, 4.4 + y), (20.6, 7.6 + y)], GOLD[2], 1.8, 1.2)   # crest arc
        c.path([(34, 6 + y), (29.6, 4.2 + y), (24.6, 4.6 + y)], GOLD[4], .5, .4)
        c.poly([(31.2, 13.2 + y), (37, 13 + y), (37.6, 18.8 + y), (36.6, 21.6 + y), (32.6, 23.4 + y), (31.2, 20 + y)], SKIN[2])
        c.ell(34, 17 + y, 2.4, 3.4, SKIN[3], only="opaque")
        c.line(31.2, 13.2 + y, 37, 13 + y, HAIR[1], 1.0)
        c.poly([(28, 13.6 + y), (31.6, 13.6 + y), (31.8, 21.8 + y), (28.6, 22.6 + y)], STEEL[3])   # cheek guard
        c.line(37, 12.4 + y, 37.6, 17.8 + y, STEEL[3], 1.2)                                         # nasal
        c.dpx(37, 18 + y, SKIN[1])
        # neck guard flaring at the back
        c.poly([(19.6, 18 + y), (22.4, 18 + y), (22.8, 22.4 + y), (19.8, 21.6 + y)], STEEL[2])
        eyes(c, view, y)
    elif view == "NE":
        c.ell(28.4, 13.8 + y, 9.8, 8.9, STEEL[3])
        c.ell(30.4, 11.2 + y, 5.4, 4.4, STEEL[4], only="opaque")
        c.ell(25.6, 16.4 + y, 5, 5, STEEL[2], only="opaque")
        c.line(18.8, 12.6 + y, 38.2, 12.6 + y, GOLD[2], 1.2)
        c.poly([(28.6, 4.2 + y), (30.6, 4.2 + y), (31.2, 9 + y), (28.2, 9 + y)], GOLD[2])
        c.ell(36.6, 18.6 + y, 1.6, 3.4, SKIN[2])
        c.poly([(20.4, 18 + y), (36, 18 + y), (36.6, 23.4 + y), (20, 23.4 + y)], STEEL[2])          # neck guard
        c.line(20.6, 20.6 + y, 36, 20.6 + y, STEEL[1], .7)
    elif view == "N":
        c.ell(28.5, 13.8 + y, 9.8, 8.9, STEEL[3])
        c.ell(30.4, 11.2 + y, 5.4, 4.4, STEEL[4], only="opaque")
        c.ell(26, 16.4 + y, 5.6, 5, STEEL[2], only="opaque")
        c.line(18.8, 12.6 + y, 38.2, 12.6 + y, GOLD[2], 1.2)
        c.poly([(27.4, 4.2 + y), (29.6, 4.2 + y), (30, 10 + y), (27, 10 + y)], GOLD[2])
        c.poly([(20, 18 + y), (37, 18 + y), (37.8, 23.6 + y), (19.2, 23.6 + y)], STEEL[2])
        c.line(20, 20.8 + y, 37, 20.8 + y, STEEL[1], .7)


def eyes(c, view, y):
    def eye(x, yy):
        c.dpx(x, yy + y, LASH); c.dpx(x + 1, yy + y, LASH)
        c.dpx(x, yy + 1 + y, IRIS); c.dpx(x + 1, yy + 1 + y, IRIS_L)
    def brow(x, yy, inner):          # inner: +1 when the inner end is to the right
        c.dpx(x, yy + y + (1 if inner < 0 else 0), HAIR[0]); c.dpx(x + 1, yy + y, HAIR[0])
        c.dpx(x + 2, yy + y + (1 if inner > 0 else 0), HAIR[0])
    def beard(l, r, m):
        c.dpx(m - 1, 19 + y, HAIR[0]); c.dpx(m, 19 + y, HAIR[0]); c.dpx(m + 1, 19 + y, HAIR[0])   # moustache
        for x in range(l, r + 1):
            c.dpx(x, 20 + y, HAIR[1] if x not in (m, m + 1) else HAIR[0])
        for x in range(l + 1, r):
            c.dpx(x, 21 + y, HAIR[1])
        for x in range(m - 1, m + 2):
            c.dpx(x, 22 + y, HAIR[1])
        c.dpx(l + 1, 21 + y, HAIR[2]); c.dpx(m - 1, 22 + y, HAIR[2])
    if view == "S":
        eye(25, 16); eye(30, 16)
        brow(24, 14, 1); brow(30, 14, -1)
        beard(24, 32, 28)
    elif view == "SE":
        eye(27, 16); eye(32, 16)
        brow(26, 14, 1); brow(32, 14, -1)
        beard(27, 34, 31)
    elif view == "E":
        brow(34, 14, -1)
        c.dpx(34, 16 + y, LASH); c.dpx(35, 16 + y, LASH)
        c.dpx(34, 17 + y, IRIS); c.dpx(35, 17 + y, IRIS_L)
        c.dpx(36, 19 + y, HAIR[0]); c.dpx(35, 19 + y, HAIR[0])
        for x in range(32, 37):
            c.dpx(x, 20 + y, HAIR[1])
        for x in range(32, 36):
            c.dpx(x, 21 + y, HAIR[1])
        c.dpx(33, 22 + y, HAIR[1]); c.dpx(34, 22 + y, HAIR[1]); c.dpx(33, 21 + y, HAIR[2])


# shoulders, right (sword) hand and left (shield) hand per view
POSES = {
    "S": dict(sword=((23.2, 25.6), (21.4, 31.6)), shield=((33.8, 25.6), (35.2, 30.4))),
    "SE": dict(sword=((24, 25.6), (22.2, 31.4)), shield=((33, 25.6), (34.8, 30))),
    "E": dict(sword=((28.6, 25.6), (31, 31.2)), shield=((26.4, 25.6), (33.6, 29.6))),
    "NE": dict(sword=((33, 25.6), (34.8, 30.8)), shield=((24, 25.6), (22.2, 30))),
    "N": dict(sword=((33.8, 25.6), (35.6, 31.6)), shield=((23.2, 25.6), (21.8, 30.4))),
}
FACING = {"E": 0, "SE": 45, "S": 90, "NE": -45, "N": -90}
SWORD_TIP = {"S": (-5, 12), "SE": (-6, 11), "E": (-4, 12), "NE": (5, 11), "N": (5, 11)}
SHIELD_AT = {"S": (34.8, 31, 11, 16, "front"), "SE": (35.4, 30.6, 10, 16, "front"), "E": (36.6, 30.4, 6, 17, "edge"),
             "NE": (21.8, 30.6, 10, 16, "back"), "N": (21.2, 31, 11, 16, "back")}
GUARD_AT = {"S": (28.5, 29, 15, 19, "front"), "SE": (31.6, 29, 14, 19, "front"), "E": (37.6, 29.4, 7, 20, "edge"),
            "NE": (30.4, 29, 21, 18, "back"), "N": (28.5, 29, 24, 18, "back")}


def ray(o, a, r, sq=.8):
    return (o[0] + r * math.cos(a), o[1] + r * sq * math.sin(a))


def trail(c, o, r, a0, a1, sq=.8):
    """Filled crescent behind the blade: thin at the tail, thick at the leading edge."""
    n = max(10, int(abs(a1 - a0) * 12))
    outer, inner = [], []
    for i in range(n + 1):
        t = i / n
        a = a0 + (a1 - a0) * t
        outer.append(ray(o, a, r + 1.2, sq))
        inner.append(ray(o, a, r - 1 - 4.2 * t, sq))
    c.poly(outer + inner[::-1], GOLD[3])
    outer2 = [ray(o, a0 + (a1 - a0) * (i / n), r + .4, sq) for i in range(n + 1)]
    inner2 = [ray(o, a0 + (a1 - a0) * (i / n), r - .6 - 3 * (i / n), sq) for i in range(n + 1)]
    c.poly(outer2 + inner2[::-1], STEEL[5])


def figure(view, walk=None, act=None, cell=(56, 48, 0, 0)):
    """act: None, ('slash', k) 0..1, 'guard' (shield raised in front), 'guard_full' (charged rim)."""
    bob = 0
    if walk is not None:
        bob = 1 if round(abs(math.sin(walk)) * 2) == 0 else 0
    c = Cel(*cell, bob=bob)
    s = math.sin(walk) if walk is not None else 0.0
    sw = 1.6 * s
    P = POSES[view]
    (ws, wh), (ds, dh) = P["sword"], P["shield"]
    wh = (wh[0], wh[1] - sw + bob); dh = (dh[0], dh[1] + sw + bob)
    ws = (ws[0], ws[1] + bob); ds = (ds[0], ds[1] + bob)
    flutter = 0 if walk is None else (1 if s > 0 else -1)
    face = math.radians(FACING[view])
    tip = SWORD_TIP[view]
    sh = SHIELD_AT[view]
    strike = None
    guard = act in ("guard", "guard_full", "bash")
    if guard:
        sh = GUARD_AT[view]
        if act == "bash":   # shield shoved out toward the aim
            push = 4.5
            sh = (sh[0] + math.cos(face) * push, sh[1] + math.sin(face) * push * .8) + sh[2:]
        dh = (sh[0] + (-2 if view in ("S", "SE") else 0), sh[1] + 1)
        flutter = 1
    if act and act[0] == "slash":
        k = act[1]
        sign = -1 if view in ("N", "NE") else 1
        a0, a1 = face - sign * math.radians(100), face + sign * math.radians(70)
        a = a0 + (a1 - a0) * k
        hp = ray(ws, a, 6.4); tp = ray(hp, a, 13)
        strike = (ws, hp, tp, (ws, 17.5, a0 + sign * .5, a - sign * .12) if k > .3 else None)
        flutter = 2
    back_view = view in ("N", "NE")
    sx, sy = sh[0], sh[1] + bob

    def draw_sword_arm():
        if strike:
            arm(c, *strike[0], *strike[1], near=True); sword(c, *strike[1], *strike[2], near=True)
        else:
            arm(c, *ws, *wh, near=not back_view or True)
            sword(c, *wh, wh[0] + tip[0], wh[1] + tip[1], near=not back_view)

    if back_view:
        if strike and view in ("N", "NE"):
            draw_sword_arm()
        if strike and strike[3]:
            trail(c, *strike[3])
        if guard:
            shield(c, sx, sy, sh[2], sh[3], "back")  # seen from behind: its face is away
        legs(c, view, walk)
        torso(c, view, bob, flutter)
        if not strike:
            sword(c, *wh, wh[0] + tip[0], wh[1] + tip[1], near=False)
        cape(c, view, bob, flutter, front=True)
        pauldron(c, 22.8, 25.2 + bob); pauldron(c, 34.2, 25.2 + bob)
        helmet(c, view, bob)
        if not strike:
            arm(c, *ws, *wh, near=True)
        if not guard:
            arm(c, *ds, *dh, near=True)
            shield(c, sx, sy, sh[2], sh[3], "back")
        else:
            arm(c, *ds, ds[0] + (sx - ds[0]) * .6, ds[1] + 2, near=True)
    else:
        cape(c, view, bob, flutter)
        if view == "E":
            arm(c, *ds, *dh, near=False)
        legs(c, view, walk)
        torso(c, view, bob, flutter)
        if view == "E":
            pauldron(c, 26.6, 25 + bob, near=False, big=.85)
        else:
            pauldron(c, 22.8 if view == "S" else 23.6, 25.2 + bob)
            pauldron(c, 34.2 if view == "S" else 33.6, 25.2 + bob, near=view == "S")
        helmet(c, view, bob)
        if view == "E":
            pauldron(c, 29.2, 25.2 + bob, big=1.05)
        if not strike:
            draw_sword_arm()
        if view != "E":
            arm(c, *ds, *dh, near=True)
        shield(c, sx, sy, sh[2], sh[3], sh[4], glow=act in ("guard_full", "bash"))
        if strike:
            if strike[3]:
                trail(c, *strike[3])
            draw_sword_arm()
    return c


def concept(path):
    k = 5
    cells = [figure(v).image() for v in ("S", "SE", "E", "NE", "N")]
    cells.append(figure("E", walk=1.2).image())
    cells.append(figure("E", act=("slash", .7)).image())
    cells.append(figure("S", act=("slash", .7)).image())
    cells.append(figure("S", act="guard").image())
    cells.append(figure("E", act="guard_full").image())
    board = Image.new("RGBA", (56 * k * len(cells), 48 * k), (62, 58, 72, 255))
    for i, im in enumerate(cells):
        board.alpha_composite(im.resize((56 * k, 48 * k), Image.NEAREST), (i * 56 * k, 0))
    board.save(path)


VIEW_OF = {"N": ("N", False), "NE": ("NE", False), "E": ("E", False), "SE": ("SE", False),
           "S": ("S", False), "SW": ("SE", True), "W": ("E", True), "NW": ("NE", True)}
ROWS8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
BIG = (64, 60, 4, 11)          # action cell: anchor (32,57) = body anchor (28,46) + (4,11)
SLASH_K = (0.0, 0.55, 1.0)     # wind-up (sword cocked back), the cut, follow-through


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


def build(prefix="hiep-si"):
    files = {}
    cells = {(r, f): cell_for(d, walk=f / 6 * math.tau) for r, d in enumerate(ROWS8) for f in range(6)}
    files[f"{prefix}-move-8dir.png"] = sheet(cells, 6, 8, 56, 48)
    files[f"{prefix}-idle-8dir.png"] = sheet({(0, i): cell_for(d) for i, d in enumerate(ROWS8)}, 8, 1, 56, 48)
    cells = {(r, f): cell_for(d, act=("slash", k), cell=BIG) for r, d in enumerate(ROWS8) for f, k in enumerate(SLASH_K)}
    files[f"{prefix}-slash-8dir.png"] = sheet(cells, 3, 8, 64, 60)
    # shield up: cols 0-5 walking behind it, col 6 standing, col 7 standing with the charged rim
    cells = {}
    for r, d in enumerate(ROWS8):
        for f in range(6):
            cells[(r, f)] = cell_for(d, walk=f / 6 * math.tau, act="guard")
        cells[(r, 6)] = cell_for(d, act="guard")
        cells[(r, 7)] = cell_for(d, act="guard_full")
    files[f"{prefix}-guard-8dir.png"] = sheet(cells, 8, 8, 56, 48)
    files[f"{prefix}-bash-8dir.png"] = sheet({(r, 0): cell_for(d, act="bash", cell=BIG) for r, d in enumerate(ROWS8)}, 1, 8, 64, 60)
    poses = [cell_for("S"), cell_for("SE"), cell_for("SW"), cell_for("N"),
             figure("E", act=("slash", .55)).image(), cell_for("S", act="guard")]
    files[f"{prefix}-poses.png"] = sheet({(0, i): im for i, im in enumerate(poses)}, 6, 1, 56, 48)
    return files


def manifest_entry(prefix="hiep-si"):
    def grid(file, cols, rows, cw, ch, anchor, **extra):
        d = dict(file=file, w=cols * cw, h=rows * ch, cols=cols, rows=rows, cellW=cw, cellH=ch, anchor=anchor)
        d.update(extra)
        return d
    return {
        "id": "knight",
        "name": "Hiệp Sĩ Khiên",
        "rim": [232, 204, 128],
        "move8dir": grid(f"{prefix}-move-8dir.png", 6, 8, 56, 48, [28, 46], rowOrder=ROWS8),
        "idle8dir": grid(f"{prefix}-idle-8dir.png", 8, 1, 56, 48, [28, 46], colOrder=ROWS8),
        "poses": grid(f"{prefix}-poses.png", 6, 1, 56, 48, [28, 46],
                      colOrder=["idle_S", "idle_SE", "idle_SW", "idle_N", "slash_E", "guard_S"]),
        "slash8dir": grid(f"{prefix}-slash-8dir.png", 3, 8, 64, 60, [32, 57], rowOrder=ROWS8,
                          windCol=0, strikeCol=1, followCol=2),
        "guard8dir": grid(f"{prefix}-guard-8dir.png", 8, 8, 56, 48, [28, 46], rowOrder=ROWS8,
                          runCols=[0, 1, 2, 3, 4, 5], idleCol=6, fullCol=7),
        "bash8dir": grid(f"{prefix}-bash-8dir.png", 1, 8, 64, 60, [32, 57], rowOrder=ROWS8),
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
        m["characters"]["hiep-si"] = manifest_entry()
        mp.write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n")
        print("manifest: hiep-si")
