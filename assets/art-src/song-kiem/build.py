"""Song Kiếm (female dual-blade assassin) sprite builder for Tank Rush.

Deterministic, pure Pillow. Each cell is painted at 4x and box-filtered down to the 56x48 body
cell (binary alpha), which gives the soft, painterly tones of the other heroes; a selective dark
outline and a light speckle are added after, then crisp details (eyes, slash arcs).
Proportions follow Nam/Nu/Lao Thu/Ky Su (hair top y~5, head ~19 wide, chin y~23, torso y 24..35,
legs y 35..46). Look: messy black hair in a high ponytail, a steel-blue cloth mask over the mouth
whose tails stream behind her, slate-navy wrap top and split skirt, bandaged forearms, two short
straight blades.

    python3 assets/art-src/song-kiem/build.py                    # sheets + manifest entry
    python3 assets/art-src/song-kiem/build.py --concept out.png  # preview board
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


# muted, slightly purple-leaning tones like the rest of the cast
HAIR = ramp("#16151f", "#232234", "#302f47", "#40405c", "#575978", "#7c7f9f")
SKIN = ramp("#6e4652", "#c98f86", "#ebc1ac", "#fbe6d6")
OUT = ramp("#191d2e", "#262d45", "#35405f", "#475679", "#61729b")
ACC = ramp("#1f3550", "#2d4f72", "#3e6d95", "#5a8fb8", "#8fb7d5")   # mask, scarf, sash
WRAP = ramp("#474c63", "#7c829b", "#b4b9cb")                         # bandages
LEATHER = ramp("#2a1c1d", "#47302b", "#684738")
BOOT = ramp("#141019", "#241e2c", "#373043")
STEEL = ramp("#2a2c3c", "#535a73", "#959db6", "#d3d9e7", "#f6f8fc")
LASH = hx("#18121f")
IRIS = hx("#3f5d8a")
IRIS_L = hx("#7d9cc4")
INK = hx("#100c18")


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
        for i, (hx_, ph) in enumerate(((25.6, 1), (30.6, -1))):
            lift = max(0, s * ph) * 2.2 if walk is not None else 0
            foot = 46.6 - lift
            c.line(hx_, 34.5, hx_ + (-.3 if i == 0 else .3), foot - 3, OUT[1], 3.1, 2.6)
            c.line(hx_ + (.4 if i == 0 else -.4), 35, hx_ + (.1 if i == 0 else -.1), foot - 4, OUT[2], 1.0)
            for yy in (39.2,):                                          # shin wrap
                c.line(hx_ - 1.2, yy - lift * .5, hx_ + 1.2, yy + .5 - lift * .5, WRAP[1], .9)
            c.poly([(hx_ - 1.7, foot - 3.4), (hx_ + 1.7, foot - 3.4), (hx_ + 1.9, foot), (hx_ - 1.9, foot)], BOOT[1])
            c.line(hx_ - 1.4, foot - 3.2, hx_ + 1.4, foot - 3.2, BOOT[2], .8)
        return
    # side and three-quarter views: a real stride, the far leg darker
    amp = 4.6 if view == "E" else 3.4
    fwd = 1 if view in ("E", "SE") else -1
    for far, ph in ((True, -1), (False, 1)):
        sx = amp * s * ph
        lift = max(0, 1.9 * cs * ph) if walk is not None else 0
        hip = (27.6 + (-.8 if far else .8) * (1 if view != "NE" else -1), 34.4)
        foot = (hip[0] + sx, 46.6 - lift)
        knee = ((hip[0] + foot[0]) / 2 + fwd * (1.0 + lift * .5), (hip[1] + foot[1]) / 2 - lift * .3)
        col, hi = (OUT[0], OUT[1]) if far else (OUT[1], OUT[2])
        c.line(*hip, *knee, col, 3.2, 3.0)
        c.line(*knee, foot[0], foot[1] - 3, col, 3.0, 2.6)
        c.line(knee[0] + .3 * fwd, knee[1] + 1, foot[0] + .2 * fwd, foot[1] - 4, hi, .9)
        c.line(foot[0] - 1.2, foot[1] - 5.6, foot[0] + 1.2, foot[1] - 5.1, WRAP[0] if far else WRAP[1], .9)
        toe = 1.6 * fwd if view != "NE" else -1.2
        c.poly([(foot[0] - 1.6, foot[1] - 3.3), (foot[0] + 1.6, foot[1] - 3.3), (foot[0] + 1.8 + max(0, toe), foot[1]),
                (foot[0] - 1.8 + min(0, toe), foot[1])], BOOT[0] if far else BOOT[1])


def torso(c, view, bob, flutter=0):
    y = bob
    if view in ("S", "N"):
        l, r = 22.6, 34.4
    elif view == "E":
        l, r = 23.8, 32.4
    else:
        l, r = 23.0, 33.6
    m = (l + r) / 2
    # split skirt / tabard: front and back flaps, flaring and swaying with the run
    sway = flutter * .6
    c.poly([(l + 1.6, 31 + y), (r - 1.6, 31 + y), (r + .8 - sway, 37.2 + y), (m + .9, 36.4 + y),
            (m, 35.2 + y), (m - .9, 36.4 + y), (l - .8 - sway, 37.2 + y)], OUT[1])
    c.poly([(l + 2.2, 31.5 + y), (m - .6, 31.5 + y), (m - 1, 35.6 + y), (l + .2 - sway, 36.4 + y)], OUT[2])
    if view in ("S", "N"):
        c.line(m, 33 + y, m, 36 + y, OUT[0], .8)
    # wrap top: rounded shoulders, narrower waist
    c.poly([(l, 25.8 + y), (l + 1.4, 24.0 + y), (r - 1.4, 24.0 + y), (r, 25.8 + y), (r - 1.6, 31.4 + y), (l + 1.6, 31.4 + y)], OUT[2])
    c.poly([(r - 2.8, 24.2 + y), (r - 1.2, 24.2 + y), (r, 25.8 + y), (r - 1.6, 31.4 + y), (r - 3.2, 31.4 + y)], OUT[1])
    c.poly([(l + 1.2, 24.6 + y), (l + 3.2, 24.6 + y), (l + 3, 28 + y), (l + 1.2, 28.5 + y)], OUT[3])
    if view == "S":
        # crossed collar of the wrap top
        c.line(25.4, 24.4 + y, 29.4, 29.6 + y, ACC[3], 1.0)
        c.line(31.6, 24.4 + y, 28.4, 28.8 + y, OUT[4], .9)
    elif view in ("SE", "E"):
        c.line(m + 2, 24.4 + y, m - .5, 29.4 + y, ACC[3], 1.0)
    # sash with a knot on the hip, tails hanging
    c.poly([(l + 1.4, 30.4 + y), (r - 1.4, 30.4 + y), (r - 1.2, 32.4 + y), (l + 1.2, 32.4 + y)], ACC[1])
    c.line(l + 1.8, 30.9 + y, r - 1.8, 30.9 + y, ACC[2], .9)
    if view in ("S", "SE", "E"):
        kx = r - 2.4 if view != "E" else l + 1.6
        c.ell(kx, 31.4 + y, 1.4, 1.2, ACC[2])
        c.path([(kx, 32 + y), (kx + .6, 34 + y), (kx + .2 - sway, 36 + y)], ACC[1], 1.3, .8)
        # leather pouch on the other hip
        px_ = l + 2.2 if view != "E" else r - 2.4
        c.poly([(px_ - 1.2, 32.2 + y), (px_ + 1.2, 32.2 + y), (px_ + 1.1, 34.4 + y), (px_ - 1.1, 34.4 + y)], LEATHER[1])
        c.line(px_ - 1, 32.6 + y, px_ + 1, 32.6 + y, LEATHER[2], .7)


def scarf(c, view, bob):
    """The neck wrap the mask is part of."""
    y = bob
    if view in ("S", "N"):
        c.poly([(24.6, 22.4 + y), (32.4, 22.4 + y), (33.2, 25.2 + y), (23.8, 25.2 + y)], ACC[2])
        c.line(25, 24.4 + y, 32, 24.6 + y, ACC[1], .8)
        if view == "S":
            c.line(25.6, 23.2 + y, 30, 23.4 + y, ACC[3], .7)
    else:
        x = 25.2 if view == "E" else 24.4
        c.poly([(x, 22.4 + y), (x + 7.4, 22.4 + y), (x + 7.8, 25.2 + y), (x - .4, 25.2 + y)], ACC[2])
        c.line(x + .4, 24.4 + y, x + 7, 24.6 + y, ACC[1], .8)


def ribbon(c, pts, y, w=2.7):
    """One mask tail: a cloth ribbon with a lit top edge and a dark underside, notched end."""
    P = [(x, yy + y) for x, yy in pts]
    c.path(P, ACC[1], w, w * .8)
    c.path([(x, yy - w * .18) for x, yy in P], ACC[2], w * .62, w * .5)
    c.path([(x, yy - w * .34) for x, yy in P[:-1]], ACC[3], .7, .5)
    ex, ey = P[-1]
    c.ell(ex, ey, w * .5, w * .5, ACC[1])


def tails(c, view, bob, f, front):
    """Mask tails, tied behind the head at mouth level. `front`: drawn over the head."""
    y = bob
    if not front:
        if view == "S":
            ribbon(c, [(35.5, 20.5), (38.6, 22.2 + f * .6), (41.2, 25 + f), (42.4, 28.8 + f * 1.4)], y)
            ribbon(c, [(35.8, 21.4), (37.4, 25), (38.2, 29 + f), (37.4, 32.6 + f)], y, 2.0)
        elif view == "SE":
            ribbon(c, [(21.6, 20.6), (18.4, 21.6 - f * .6), (15.2, 23.4 - f), (12.2, 25.8 - f * .4)], y)
            ribbon(c, [(21.8, 21.6), (19.6, 25.2), (18.2, 29 + f), (18.4, 32.6 + f)], y, 2.0)
        return
    if view == "E":
        c.ell(26.6, 20.6 + y, 1.5, 1.4, ACC[2])
        ribbon(c, [(25.4, 20.2), (21.8, 19.4 - f * .6), (17.8, 20 - f), (13.4, 18.8 - f * 1.6)], y)
        ribbon(c, [(25.4, 21.4), (21.8, 23.2), (18.2, 25 + f * .6), (14.4, 25.6 + f * 1.4)], y, 2.0)
    elif view == "NE":
        c.ell(25.4, 20.4 + y, 1.6, 1.4, ACC[2])
        ribbon(c, [(25, 21), (23.2, 24.6), (20.8, 28.4 + f), (18.8, 31.4 + f)], y)
        ribbon(c, [(26, 21.2), (26.8, 25.4), (27, 29.4 + f), (28.6, 32.8 + f)], y, 2.0)
    elif view == "N":
        c.line(20.2, 20.2 + y, 36.6, 20.2 + y, ACC[1], 1.1)
        c.ell(28.4, 20.4 + y, 1.7, 1.5, ACC[2])
        ribbon(c, [(27.8, 21.2), (25.4, 24.4), (22.6, 27.6 + f), (20.4, 31 + f)], y)
        ribbon(c, [(28.8, 21.4), (27.8, 25.4), (26, 29.4 + f), (25, 33 + f)], y, 2.0)


def blade(c, hx_, hy, tx, ty, near=True):
    """Short straight blade from the hand to the tip: wrapped grip behind the hand, dark guard,
    steel with a bright edge."""
    L = math.hypot(tx - hx_, ty - hy) or 1
    ux, uy = (tx - hx_) / L, (ty - hy) / L
    nx, ny = -uy, ux
    c.line(hx_ - ux * 2.2, hy - uy * 2.2, hx_, hy, LEATHER[1], 1.6)
    b0 = (hx_ + ux * 1.2, hy + uy * 1.2)
    c.poly([(b0[0] + nx * 1.1, b0[1] + ny * 1.1), (tx - ux * 1.6 + nx * .9, ty - uy * 1.6 + ny * .9), (tx, ty),
            (tx - ux * 1.6 - nx * .7, ty - uy * 1.6 - ny * .7), (b0[0] - nx * .9, b0[1] - ny * .9)],
           STEEL[1] if near else STEEL[0])
    c.line(b0[0] + nx * .35, b0[1] + ny * .35, tx - ux * 1.4 + nx * .3, ty - uy * 1.4 + ny * .3,
           STEEL[3] if near else STEEL[2], .7)
    if near:
        c.line(b0[0] + ux * .8 + nx * .35, b0[1] + uy * .8 + ny * .35, b0[0] + ux * (L * .5) + nx * .3,
               b0[1] + uy * (L * .5) + ny * .3, STEEL[4], .55)
    c.line(hx_ + ux * .9 - nx * 1.6, hy + uy * .9 - ny * 1.6, hx_ + ux * .9 + nx * 1.6, hy + uy * .9 + ny * 1.6, INK, .9)


def arm(c, sx, sy, hx_, hy, near=True):
    """Sleeve to the elbow, bandaged forearm, bare hand."""
    ex = (sx + hx_) / 2 + (1.0 if hx_ > 28 else -1.0) * .9
    ey = (sy + hy) / 2
    c.line(sx, sy, ex, ey, OUT[2] if near else OUT[1], 3.2, 2.8)
    c.line(ex, ey, hx_, hy, WRAP[1] if near else WRAP[0], 2.5, 2.2)
    c.line(ex + (hx_ - ex) * .3 - .9, ey + (hy - ey) * .3, ex + (hx_ - ex) * .3 + .9, ey + (hy - ey) * .3 + .3,
           WRAP[2] if near else WRAP[1], .6)
    c.ell(hx_ + .5, hy + .5, 1.5, 1.4, SKIN[2] if near else SKIN[1])


def spikes(c, cx, cy, rx, ry, angles, y, length=1.9, base=3.6, col=None):
    """Messy tufts poking out of the hair outline (angles in degrees, 0 = right, -90 = up)."""
    col = col or HAIR[2]
    for a in angles:
        t = math.radians(a)
        bx, by = cx + rx * .92 * math.cos(t), cy + y + ry * .92 * math.sin(t)
        tx, ty = cx + (rx + length) * math.cos(t), cy + y + (ry + length) * math.sin(t)
        nx, ny = -math.sin(t), math.cos(t)
        bend = .9 if int(a) % 2 else -.9
        mx, my = (bx + tx) / 2 + nx * bend * .5, (by + ty) / 2 + ny * bend * .5
        c.path([(bx, by), (mx, my), (tx + nx * bend, ty + ny * bend)], col, base, .7)


def hair_mass(c, cx, cy, y, rx=9.6, ry=8.4, lit=-1):
    c.ell(cx, cy + y, rx, ry, HAIR[2])
    c.ell(cx + 2.4 * -lit, cy + 2.2 + y, rx - 2.2, ry - 2.6, HAIR[1], only="opaque")
    c.ell(cx + 1.2 * lit, cy - 1.4 + y, rx - 2.4, ry - 3.2, HAIR[2], only="opaque")
    # glossy ring
    for k in range(-3, 4):
        a = math.radians(-125 + k * 9 + (10 if lit > 0 else 0))
        x0, y0 = cx + (rx - 3.2) * math.cos(a), cy + y + (ry - 3.4) * math.sin(a)
        c.line(x0, y0, x0 + .9 * math.cos(a + 1.4), y0 + 1.6, HAIR[4] if abs(k) < 2 else HAIR[3], .9, .5)


def bangs(c, x0, x1, top, tips, y):
    """Pointed fringe strands across the forehead: tips = (x, bottom y) list."""
    c.poly([(x0, top + y), (x1, top + y), (x1, top + 2.6 + y), (x0, top + 2.6 + y)], HAIR[2])
    for i, (tx, ty) in enumerate(tips):
        w = 2.1
        c.poly([(tx - w - .4, top + 1 + y), (tx + w, top + 1 + y), (tx + (.6 if i % 2 else -.6), ty + y)], HAIR[2])
        c.line(tx - .8, top + 1.4 + y, tx - .2 + (.4 if i % 2 else -.4), ty - 1.6 + y, HAIR[3], .7, .4)


def lock(c, pts, y, w=2.4):
    """A side lock / strand framing the face."""
    P = [(x, yy + y) for x, yy in pts]
    c.path(P, HAIR[2], w, .6)
    c.path(P[:-1], HAIR[3], .7, .4)


def pony(c, root, pts, y, w=4.6):
    """High ponytail: one full tapered lock from the tie, a darker underside, light strands,
    and a split, jagged tip."""
    P = [(root[0], root[1] + y)] + [(x, yy + y) for x, yy in pts]
    n = len(P) - 1
    left, right = [], []
    for i, (x, yy) in enumerate(P):
        ax, ay = P[max(0, i - 1)]; bx, by = P[min(n, i + 1)]
        L = math.hypot(bx - ax, by - ay) or 1
        nx, ny = -(by - ay) / L, (bx - ax) / L
        t = i / n
        ww = w * (1 - t) ** .7 * (.75 + .25 * math.sin(t * 3.1)) / 2 + .35
        left.append((x + nx * ww, yy + ny * ww)); right.append((x - nx * ww, yy - ny * ww))
    c.poly(left + right[::-1], HAIR[2])
    c.poly(left[1:] + [((l[0] + r[0]) / 2, (l[1] + r[1]) / 2) for l, r in zip(left, right)][::-1][:-1], HAIR[1])
    for k, col in ((.25, HAIR[3]), (-.2, HAIR[3]), (.05, HAIR[4])):
        Q = [((l[0] + r[0]) / 2 + (r[0] - l[0]) * k, (l[1] + r[1]) / 2 + (r[1] - l[1]) * k) for l, r in zip(left, right)]
        c.path(Q[:n - (1 if col == HAIR[4] else 0)], col, .8 if col == HAIR[4] else .7, .4)
    tx, ty = P[-1]; px_, py_ = P[-2]
    c.line(tx, ty, tx + (tx - px_) * .25 + 1.2, ty + (ty - py_) * .25, HAIR[2], 1.0, .4)
    c.line(tx, ty, tx + (tx - px_) * .3 - 1.2, ty + (ty - py_) * .3 + .6, HAIR[1], 1.0, .4)


def tie(c, x, y, horizontal=True):
    c.ell(x, y, 1.6, 1.1, ACC[2])
    c.ell(x - .4, y - .3, .8, .5, ACC[3])


def head(c, view, bob):
    y = bob
    if view == "S":
        pony(c, (27.6, 5.6), [(23.6, 6.6), (20.6, 10.6), (19.6, 16.6), (20.2, 22.6), (19, 27.8)], y, 6.0)
        hair_mass(c, 28.5, 13.4, y)
        spikes(c, 28.5, 13.4, 9.6, 8.4, (-150, -120, -96, -70, -40, -15, 165), y)
        tie(c, 28.8, 5.2 + y)
        c.ell(28.5, 18.2 + y, 5.7, 5.4, SKIN[2])
        c.poly([(24, 20.6 + y), (33, 20.6 + y), (28.5, 24.2 + y)], SKIN[2])
        c.ell(27.6, 17.4 + y, 4.2, 3.8, SKIN[3], only="opaque")
        mask_front(c, view, y)
        bangs(c, 21.2, 35.8, 10.2, [(22.6, 17.6), (25.2, 15.2), (27.8, 14.4), (30.6, 15.6), (33.4, 15), (35, 18)], y)
        lock(c, [(21.4, 12), (20.6, 17), (21.2, 21.4), (20.8, 24.4)], y)
        lock(c, [(35.6, 12), (36.4, 17), (35.8, 21.4), (36.2, 24.4)], y)
        eyes(c, view, y)
    elif view == "SE":
        pony(c, (25.8, 5.6), [(22, 6.6), (18.6, 9.8), (17.2, 15.2), (17.4, 21.4), (16, 26.8)], y, 6.0)
        hair_mass(c, 28.8, 13.4, y)
        spikes(c, 28.8, 13.4, 9.6, 8.4, (-140, -112, -86, -60, -32, -8, 170), y)
        tie(c, 26.6, 5.2 + y)
        c.ell(30.2, 18.2 + y, 5.4, 5.4, SKIN[2])
        c.poly([(25.6, 20.6 + y), (34.8, 20.6 + y), (31, 24.2 + y)], SKIN[2])
        c.ell(30.8, 17.4 + y, 3.8, 3.8, SKIN[3], only="opaque")
        mask_front(c, view, y)
        bangs(c, 22.6, 37.4, 10.2, [(24.2, 16.6), (27, 15), (29.6, 14.4), (32.4, 15.4), (35, 14.8), (36.8, 17.4)], y)
        lock(c, [(23, 12), (22.2, 17), (22.6, 21.6), (22.2, 24)], y)
        lock(c, [(37, 12), (37.8, 16.6), (37.4, 20.6)], y, 2.0)
        eyes(c, view, y)
    elif view == "E":
        pony(c, (23.6, 6.4), [(19.8, 6.6), (16.4, 8.8), (14.4, 12.8), (13.8, 17.6), (12.4, 22.4)], y, 6.4)
        hair_mass(c, 27.8, 13.4, y, rx=9.4)
        spikes(c, 27.8, 13.4, 9.4, 8.4, (-150, -118, -90, -62, -34, 175, 150), y)
        tie(c, 23.4, 6.2 + y)
        c.ell(32.6, 18.2 + y, 4.4, 5.4, SKIN[2])
        c.poly([(29, 20.4 + y), (36.8, 19.6 + y), (36.6, 21.6 + y), (32.4, 24.2 + y)], SKIN[2])
        c.ell(33.4, 17.4 + y, 3, 3.8, SKIN[3], only="opaque")
        c.poly([(36.4, 17 + y), (37.8, 18.8 + y), (36.4, 19.4 + y)], SKIN[2])              # nose
        mask_front(c, view, y)
        bangs(c, 28.4, 37, 10.2, [(30, 15), (32.6, 14.4), (35, 15.2), (36.8, 16.6)], y)
        lock(c, [(29.6, 12.4), (29, 17.4), (29.6, 22), (29, 24.6)], y, 2.6)
        eyes(c, view, y)
    elif view == "NE":
        c.ell(35.2, 18.4 + y, 2.4, 4.6, SKIN[2])
        c.poly([(33.4, 19.6 + y), (37.6, 19.6 + y), (37.2, 22.6 + y), (33.8, 23.2 + y)], ACC[2])
        hair_mass(c, 28.4, 13.6, y, lit=1)
        spikes(c, 28.4, 13.6, 9.6, 8.4, (-150, -124, -98, -72, -46, -20, 160, 15), y)
        lock(c, [(34.6, 13), (35.6, 17.4), (35, 21)], y, 2.2)
        pony(c, (27.4, 5.8), [(26, 9), (25, 14), (24.8, 20), (23.4, 25.6), (22.6, 29.4)], y, 4.6)
        tie(c, 27.4, 5.6 + y)
    elif view == "N":
        hair_mass(c, 28.5, 13.6, y, lit=1)
        spikes(c, 28.5, 13.6, 9.6, 8.4, (-160, -132, -106, -80, -54, -26, 170, 12), y)
        lock(c, [(20.6, 13), (19.8, 18), (20.4, 22.6)], y, 2.4)
        lock(c, [(36.4, 13), (37.2, 18), (36.6, 22.6)], y, 2.4)
        pony(c, (28.6, 5.6), [(28.8, 9.4), (29.4, 14.6), (29.2, 20.4), (28.2, 26), (28.6, 30.4)], y, 4.8)
        tie(c, 28.6, 5.4 + y)


def mask_front(c, view, y):
    """Cloth over the lower face, from just under the eyes to the neck, with soft folds."""
    if view == "S":
        c.ell(28.5, 21.4 + y, 6.4, 3.8, ACC[2], ymin=19.6 + y)
        c.poly([(22.4, 19.8 + y), (34.6, 19.8 + y), (33.2, 23.4 + y), (23.8, 23.4 + y)], ACC[2])
        c.line(23.2, 20.2 + y, 33.8, 20.2 + y, ACC[3], .8)
        c.line(26.4, 21.6 + y, 28.4, 23 + y, ACC[1], .6)
        c.line(31, 21.4 + y, 29.6, 23 + y, ACC[1], .6)
    elif view == "SE":
        c.poly([(24.2, 19.8 + y), (36.2, 19.8 + y), (35.4, 22.6 + y), (31.6, 24.4 + y), (25.6, 23.4 + y)], ACC[2])
        c.line(25, 20.2 + y, 35.4, 20.2 + y, ACC[3], .8)
        c.line(29, 21.6 + y, 30.6, 23.2 + y, ACC[1], .6)
    elif view == "E":
        c.poly([(29.4, 19.8 + y), (36.6, 19.4 + y), (38, 19.8 + y), (37.2, 22 + y), (33, 24.4 + y), (29.6, 23.4 + y)], ACC[2])
        c.line(30, 20.2 + y, 37.2, 19.9 + y, ACC[3], .8)
        c.line(33.6, 21.4 + y, 34.4, 23.4 + y, ACC[1], .6)


def eyes(c, view, y):
    """Small anime eyes like the rest of the cast: dark lash line, muted blue iris, a glint."""
    def eye(x, yy, flick):
        c.dpx(x, yy + y, LASH); c.dpx(x + 1, yy + y, LASH); c.dpx(x + flick, yy - 1 + y, LASH)
        c.dpx(x, yy + 1 + y, IRIS); c.dpx(x + 1, yy + 1 + y, IRIS)
        c.dpx(x + (1 if flick < 0 else 0), yy + 1 + y, IRIS_L)
    if view == "S":
        eye(24, 17, -1); eye(31, 17, 2)
        c.dpx(24, 15 + y, HAIR[1]); c.dpx(25, 15 + y, HAIR[1]); c.dpx(31, 15 + y, HAIR[1]); c.dpx(32, 15 + y, HAIR[1])
    elif view == "SE":
        eye(26, 17, -1); eye(32, 17, 2)
        c.dpx(26, 15 + y, HAIR[1]); c.dpx(27, 15 + y, HAIR[1]); c.dpx(32, 15 + y, HAIR[1]); c.dpx(33, 15 + y, HAIR[1])
    elif view == "E":
        c.dpx(34, 17 + y, LASH); c.dpx(35, 17 + y, LASH); c.dpx(36, 16 + y, LASH)
        c.dpx(34, 18 + y, IRIS); c.dpx(35, 18 + y, IRIS_L)
        c.dpx(34, 15 + y, HAIR[1]); c.dpx(35, 15 + y, HAIR[1])


# arms: (shoulder, hand) for back and front arm; blades: tip offsets from the hand
POSES = {
    "S": dict(back=((33.4, 25.6), (35.2, 31.4)), front=((23.6, 25.6), (21.8, 31.4)), bt=(6, 8), ft=(-6, 8)),
    "SE": dict(back=((32.4, 25.6), (34.4, 31)), front=((24.4, 25.6), (22.6, 31.4)), bt=(7, 7), ft=(-4, 9)),
    "E": dict(back=((26.2, 26), (24.4, 31.2)), front=((29.4, 25.6), (31.6, 31.2)), bt=(-6, 7), ft=(9, 5)),
    "NE": dict(back=((32.4, 25.6), (34.4, 30.6)), front=((24.4, 25.6), (22.6, 30.6)), bt=(6, 7), ft=(-6, 7)),
    "N": dict(back=((23.6, 25.6), (21.8, 31.4)), front=((33.4, 25.6), (35.2, 31.4)), bt=(-6, 8), ft=(6, 8)),
}
FACING = {"E": 0, "SE": 45, "S": 90, "NE": -45, "N": -90}


def ray(o, a, r, sq=.8):
    """Point at distance r from o along screen angle a (radians), y squashed for the top-down view."""
    return (o[0] + r * math.cos(a), o[1] + r * sq * math.sin(a))


def trail(c, o, r, a0, a1, sq=.8):
    """Slash arc (crisp): bright leading edge, thinner tail end."""
    n = max(8, int(abs(a1 - a0) * r * 1.4))
    for i in range(n + 1):
        t = i / n
        a = a0 + (a1 - a0) * t
        for rr, col in ((r + 1, ACC[4]), (r, STEEL[4]), (r - 1, ACC[3])):
            if t < .45 and rr != r:
                continue
            x, y = ray(o, a, rr, sq)
            c.dpx(round(x), round(y), col)


def figure(view, walk=None, act=None, cell=(56, 48, 0, 0)):
    """act: None (idle/run), ('slash', hand, k) with hand 'front'/'back' and k in 0..1,
    'spin' (both blades out), or 'dash' (blades trailing)."""
    bob = 0
    if walk is not None:
        bob = 1 if round(abs(math.sin(walk)) * 2) == 0 else 0
    c = Cel(*cell, bob=bob)
    s = math.sin(walk) if walk is not None else 0.0
    sw = 2 * s
    P = POSES[view]
    (bs, bh), (fs, fh) = P["back"], P["front"]
    bh = (bh[0], bh[1] - sw + bob); fh = (fh[0], fh[1] + sw + bob)
    bs = (bs[0], bs[1] + bob); fs = (fs[0], fs[1] + bob)
    bt, ft = P["bt"], P["ft"]
    flutter = 0 if walk is None else (1 if s > 0 else -1)
    face = math.radians(FACING[view])
    strike = None      # (shoulder, hand, tip, arc) drawn apart from the body
    if act and act[0] == "slash":
        _, hand, k = act
        sh = fs if hand == "front" else bs
        sign = 1 if hand == "front" else -1
        if view in ("N", "NE"):
            sign = -sign
        a0, a1 = face - sign * math.radians(95), face + sign * math.radians(65)
        a = a0 + (a1 - a0) * k
        hp = ray(sh, a, 6); tp = ray(hp, a, 11)
        arc = (sh, 16, a0 + sign * .35, a) if k > .3 else None
        strike = (sh, hp, tp, arc)
        flutter = 2
    if act == "spin":
        out = {"S": (1, 0), "N": (1, 0), "SE": (1, -.2), "NE": (1, .2), "E": (.35, .5)}[view]
        fh = (fs[0] + (-5 if fs[0] < 28 else 5), fs[1] + 2); bh = (bs[0] + (-5 if bs[0] < 28 else 5), bs[1] + 2)
        ft = ((-10 if fs[0] < 28 else 10) * out[0], 10 * out[1]); bt = ((-10 if bs[0] < 28 else 10) * out[0], -10 * out[1])
        flutter = 2
    if act == "dash":
        trailing = face + math.pi
        lo = {"S": 30, "SE": 30, "E": 18, "NE": 30, "N": 30}[view]
        fh = (fh[0], fh[1] - 1); bh = (bh[0], bh[1] - 1)
        ft = ray((0, 0), trailing - math.radians(lo), 9, 1)
        bt = ray((0, 0), trailing + math.radians(lo), 9, 1)
        if view == "E":
            bh = (22, 30); bt = (-9, 2); fh = (31, 30); ft = (-8, 3)
        flutter = 2

    def draw_strike():
        sh, hp, tp, arc = strike
        arm(c, *sh, *hp, near=True)
        blade(c, *hp, *tp, near=True)

    behind = strike and view in ("N", "NE")
    in_front = strike and not behind
    striking_front = strike and act[1] == "front"
    striking_back = strike and act[1] == "back"
    if behind:
        draw_strike()
    tails(c, view, bob, flutter, front=False)
    if view in ("N", "NE"):
        legs(c, view, walk)
        if not striking_front:
            blade(c, *fh, fh[0] + ft[0], fh[1] + ft[1], near=False)
        torso(c, view, bob, flutter)
        scarf(c, view, bob)
        if not striking_back:
            arm(c, *bs, *bh, near=True); blade(c, *bh, bh[0] + bt[0], bh[1] + bt[1], near=True)
        head(c, view, bob)
        tails(c, view, bob, flutter, front=True)
        if not striking_front:
            arm(c, *fs, *fh, near=True)
    else:
        if view == "E" and not striking_back:
            blade(c, *bh, bh[0] + bt[0], bh[1] + bt[1], near=False)
            arm(c, *bs, *bh, near=False)
        legs(c, view, walk)
        torso(c, view, bob, flutter)
        if view != "E" and not striking_back:
            arm(c, *bs, *bh, near=view == "S")
            blade(c, *bh, bh[0] + bt[0], bh[1] + bt[1], near=view == "S")
        scarf(c, view, bob)
        head(c, view, bob)
        tails(c, view, bob, flutter, front=True)
        if not striking_front:
            arm(c, *fs, *fh, near=True)
            blade(c, *fh, fh[0] + ft[0], fh[1] + ft[1], near=True)
    if in_front:
        draw_strike()
    if strike and strike[3]:
        trail(c, *strike[3])
    return c


def concept(path):
    """Concept board at 6x: S, SE, E, NE, N idle, a run frame, E slash and E dash."""
    k = 6
    cells = [figure(v).image() for v in ("S", "SE", "E", "NE", "N")]
    cells.append(figure("E", walk=1.2).image())
    cells.append(figure("E", act=("slash", "front", .7)).image())
    cells.append(figure("E", walk=1.2, act="dash").image())
    board = Image.new("RGBA", (56 * k * len(cells), 48 * k), (70, 74, 84, 255))
    for i, im in enumerate(cells):
        board.alpha_composite(im.resize((56 * k, 48 * k), Image.NEAREST), (i * 56 * k, 0))
    board.save(path)


VIEW_OF = {"N": ("N", False), "NE": ("NE", False), "E": ("E", False), "SE": ("SE", False),
           "S": ("S", False), "SW": ("SE", True), "W": ("E", True), "NW": ("NE", True)}
ROWS8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
BIG = (64, 60, 4, 11)          # action cell: anchor (32,57) = body anchor (28,46) + (4,11)
SLASH_K = (0.0, 0.6, 1.0)      # wind, strike, follow-through


def cell_for(direction, **kw):
    view, mirror = VIEW_OF[direction]
    im = figure(view, **kw).image()
    if mirror:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
        shifted = Image.new("RGBA", im.size, (0, 0, 0, 0))
        shifted.paste(im, (1, 0))
        im = shifted
    return im


def sheet(cells, cols, rows, cw, ch):
    out = Image.new("RGBA", (cols * cw, rows * ch), (0, 0, 0, 0))
    for (r, col), im in cells.items():
        out.paste(im, (col * cw, r * ch), im)
    return out


def build(prefix="song-kiem"):
    files = {}
    cells = {(r, f): cell_for(d, walk=f / 6 * math.tau) for r, d in enumerate(ROWS8) for f in range(6)}
    files[f"{prefix}-move-8dir.png"] = sheet(cells, 6, 8, 56, 48)
    files[f"{prefix}-idle-8dir.png"] = sheet({(0, i): cell_for(d) for i, d in enumerate(ROWS8)}, 8, 1, 56, 48)
    # slash: cols 0-2 front hand (wind, strike, follow), cols 3-5 back hand
    cells = {}
    for r, d in enumerate(ROWS8):
        for h, hand in enumerate(("front", "back")):
            for f, k in enumerate(SLASH_K):
                cells[(r, h * 3 + f)] = cell_for(d, act=("slash", hand, k), cell=BIG)
    files[f"{prefix}-slash-8dir.png"] = sheet(cells, 6, 8, 64, 60)
    # spin: one cell per direction, blades thrown out; the game cycles them for the 360 cut
    files[f"{prefix}-spin-8dir.png"] = sheet({(0, i): cell_for(d, act="spin", cell=BIG) for i, d in enumerate(ROWS8)}, 8, 1, 64, 60)
    # dash: one cell per direction, blades trailing; afterimages reuse it
    files[f"{prefix}-dash-8dir.png"] = sheet({(0, i): cell_for(d, act="dash", walk=1.2) for i, d in enumerate(ROWS8)}, 8, 1, 56, 48)
    poses = [cell_for("S"), cell_for("SE"), cell_for("SW"), cell_for("N"),
             cell_for("E", act=("slash", "front", .6)), cell_for("E", act="dash", walk=1.2)]
    files[f"{prefix}-poses.png"] = sheet({(0, i): im for i, im in enumerate(poses)}, 6, 1, 56, 48)
    return files


def manifest_entry(prefix="song-kiem"):
    def grid(file, cols, rows, cw, ch, anchor, **extra):
        d = dict(file=file, w=cols * cw, h=rows * ch, cols=cols, rows=rows, cellW=cw, cellH=ch, anchor=anchor)
        d.update(extra)
        return d
    return {
        "id": "blade",
        "name": "Song Kiếm",
        "rim": [92, 182, 255],
        "move8dir": grid(f"{prefix}-move-8dir.png", 6, 8, 56, 48, [28, 46], rowOrder=ROWS8),
        "idle8dir": grid(f"{prefix}-idle-8dir.png", 8, 1, 56, 48, [28, 46], colOrder=ROWS8),
        "poses": grid(f"{prefix}-poses.png", 6, 1, 56, 48, [28, 46],
                      colOrder=["idle_S", "idle_SE", "idle_SW", "idle_N", "slash_E", "dash_E"]),
        "slash8dir": grid(f"{prefix}-slash-8dir.png", 6, 8, 64, 60, [32, 57], rowOrder=ROWS8,
                          frontCols=[0, 1, 2], backCols=[3, 4, 5], strikeCol=1, frames=48),
        "spin8dir": grid(f"{prefix}-spin-8dir.png", 8, 1, 64, 60, [32, 57], colOrder=ROWS8),
        "dash8dir": grid(f"{prefix}-dash-8dir.png", 8, 1, 56, 48, [28, 46], colOrder=ROWS8),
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
        m["characters"]["song-kiem"] = manifest_entry()
        mp.write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n")
        print("manifest: song-kiem")
