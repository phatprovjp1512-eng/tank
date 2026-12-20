"""Rối Sư (male puppeteer) sprite builder for Tank Rush.

Deterministic, pure Pillow, painted the same way as Song Kiếm: each cell is drawn at 4x and
box-filtered down (binary alpha), then a selective dark outline, a light speckle and crisp details.
Proportions follow the cast (hair top y~5, head ~19 wide, chin y~23, torso y 24..35, legs 35..46).
Look: shaggy rose-red hair over sleepy amber eyes, a long umber coat with brass trim and a high
collar, cream shirt, dark trousers, brass rings on the fingers with fine wire running from them.
The puppet is a tall wooden marionette with a pale lacquer mask, a tattered slate shawl, long
jointed arms ending in three carved fingers, hovering on its strings.

    python3 assets/art-src/roi-su/build.py                    # sheets + manifest entry
    python3 assets/art-src/roi-su/build.py --concept out.png  # preview board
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


HAIR = ramp("#2c1220", "#4c1b2e", "#72273e", "#9a3852", "#c2586c", "#e08d99")
SKIN = ramp("#6e4652", "#c98f86", "#ebc1ac", "#fbe6d6")
COAT = ramp("#22191a", "#352722", "#4c3a2f", "#664e3d", "#866a52")
BRASS = ramp("#4f3718", "#7f5c25", "#b08638", "#dab563")
SHIRT = ramp("#5f574c", "#9d917c", "#d0c5ad")
PANTS = ramp("#18171e", "#24232c", "#35333f")
BOOT = ramp("#120e10", "#211a1c", "#33292a")
STEEL = ramp("#2a2c3c", "#535a73", "#959db6", "#d3d9e7", "#f6f8fc")
WOOD = ramp("#2e1c13", "#4f3221", "#7a5137", "#a37852", "#c9a077", "#e6c69e")
LACQ = ramp("#8d8371", "#c4b89f", "#e9dfc7", "#fbf5e6")
SHAWL = ramp("#20222c", "#323544", "#4a4e60", "#666b80")
WIRE = hx("#e2c27a")
WIRE_D = hx("#9c7c3c")
LASH = hx("#1f1218")
IRIS = hx("#8a5a2c")
IRIS_L = hx("#cf9c55")
MOUTH = hx("#9a2f3d")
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



# ---------------------------------------------------------------- hero parts

def legs(c, view, walk):
    s = math.sin(walk) if walk is not None else 0.0
    cs = math.cos(walk) if walk is not None else 0.0
    if view in ("S", "N"):
        for i, (hx_, ph) in enumerate(((25.6, 1), (30.8, -1))):
            lift = max(0, s * ph) * 2.2 if walk is not None else 0
            foot = 46.6 - lift
            c.line(hx_, 34.5, hx_ + (-.3 if i == 0 else .3), foot - 3, PANTS[1], 3.3, 2.8)
            c.line(hx_ + (.5 if i == 0 else -.5), 36, hx_ + (.2 if i == 0 else -.2), foot - 4, PANTS[2], .9)
            c.poly([(hx_ - 1.9, foot - 4.2), (hx_ + 1.9, foot - 4.2), (hx_ + 2.0, foot), (hx_ - 2.0, foot)], BOOT[1])
            c.line(hx_ - 1.6, foot - 4, hx_ + 1.6, foot - 4, BOOT[2], .8)
        return
    amp = 4.4 if view == "E" else 3.2
    fwd = 1 if view in ("E", "SE") else -1
    for far, ph in ((True, -1), (False, 1)):
        sx = amp * s * ph
        lift = max(0, 1.9 * cs * ph) if walk is not None else 0
        hip = (27.6 + (-.8 if far else .8) * (1 if view != "NE" else -1), 34.4)
        foot = (hip[0] + sx, 46.6 - lift)
        knee = ((hip[0] + foot[0]) / 2 + fwd * (1.0 + lift * .5), (hip[1] + foot[1]) / 2 - lift * .3)
        col, hi = (PANTS[0], PANTS[1]) if far else (PANTS[1], PANTS[2])
        c.line(*hip, *knee, col, 3.4, 3.1)
        c.line(*knee, foot[0], foot[1] - 3, col, 3.1, 2.7)
        c.line(knee[0] + .3 * fwd, knee[1] + 1, foot[0] + .2 * fwd, foot[1] - 4, hi, .8)
        toe = 1.8 * fwd if view != "NE" else -1.2
        c.poly([(foot[0] - 1.7, foot[1] - 4.2), (foot[0] + 1.7, foot[1] - 4.2), (foot[0] + 1.9 + max(0, toe), foot[1]),
                (foot[0] - 1.9 + min(0, toe), foot[1])], BOOT[0] if far else BOOT[1])


def coat(c, view, bob, flutter=0):
    """Long coat: shoulders to a hem just above the knees, open at the front, brass trim, belt."""
    y = bob
    if view in ("S", "N"):
        l, r = 22.4, 34.6
    elif view == "E":
        l, r = 23.6, 32.6
    else:
        l, r = 22.8, 33.8
    m = (l + r) / 2
    sway = flutter * .8
    hem = 40.6
    # skirt of the coat, flaring
    c.poly([(l + 1.2, 30 + y), (r - 1.2, 30 + y), (r + 1.6 - sway, hem + y), (l - 1.6 - sway, hem + y)], COAT[1])
    c.poly([(l + 1.6, 30.5 + y), (m - 1, 30.5 + y), (m - 1.6 - sway * .5, hem - .4 + y), (l - .9 - sway, hem - .4 + y)], COAT[2])
    if view == "S":
        # open front: trousers show between the flaps, brass edges
        c.poly([(m - 1.2, 32 + y), (m + 1.2, 32 + y), (m + 2.4 - sway, hem + y), (m - 2.4 - sway, hem + y)], PANTS[1])
        c.line(m - 1.3, 32 + y, m - 2.5 - sway, hem - .3 + y, BRASS[2], .7)
        c.line(m + 1.3, 32 + y, m + 2.5 - sway, hem - .3 + y, BRASS[1], .7)
    elif view == "N":
        c.line(m, 33 + y, m - sway * .5, hem + y, COAT[0], .8)                 # back vent
    elif view in ("SE", "E"):
        fx = r - 1.4 if view == "SE" else r - .6
        c.line(fx - .4, 31.5 + y, fx + 1.4 - sway, hem - .3 + y, BRASS[2], .7)
    c.line(l - 1.4 - sway, hem - .2 + y, r + 1.4 - sway, hem - .2 + y, BRASS[1], .8)    # hem trim
    # body
    c.poly([(l, 25.6 + y), (l + 1.4, 23.8 + y), (r - 1.4, 23.8 + y), (r, 25.6 + y), (r - 1.2, 31.4 + y), (l + 1.2, 31.4 + y)], COAT[2])
    c.poly([(r - 2.8, 24 + y), (r - 1.2, 24 + y), (r, 25.6 + y), (r - 1.2, 31.4 + y), (r - 3, 31.4 + y)], COAT[1])
    c.poly([(l + 1.1, 24.4 + y), (l + 3.2, 24.4 + y), (l + 3, 28 + y), (l + 1.1, 28.4 + y)], COAT[3])
    if view == "S":
        c.poly([(26.4, 23.8 + y), (30.6, 23.8 + y), (29.2, 30.6 + y), (27.8, 30.6 + y)], SHIRT[1])
        c.poly([(26.8, 23.8 + y), (28.4, 23.8 + y), (28.2, 29 + y), (27.8, 29 + y)], SHIRT[2])
        c.line(26.2, 24 + y, 27.8, 30.6 + y, BRASS[2], .7)
        c.line(30.8, 24 + y, 29.2, 30.6 + y, BRASS[1], .7)
    elif view == "SE":
        c.poly([(28.6, 23.8 + y), (32, 23.8 + y), (30.6, 30.6 + y), (29.4, 30.6 + y)], SHIRT[1])
        c.line(32.2, 24 + y, 30.6, 30.6 + y, BRASS[2], .7)
    elif view == "E":
        c.line(31.6, 24 + y, 31.2, 30.6 + y, BRASS[2], .7)
    # belt with a brass buckle
    c.poly([(l + 1.1, 30 + y), (r - 1.1, 30 + y), (r - 1, 31.8 + y), (l + 1, 31.8 + y)], COAT[0])
    if view in ("S", "SE"):
        bx = m if view == "S" else m + 2.2
        c.rect(bx - .8, 30.2 + y, bx + .8, 31.4 + y, BRASS[2])
        c.px(bx - .5, 30.4 + y, BRASS[3])
    if view in ("S", "SE", "E"):
        # knife holster on the hip: three brass-capped handles
        hx_ = (l + .6) if view != "E" else (m - 1)
        c.poly([(hx_ - 1.3, 31.6 + y), (hx_ + 1.3, 31.6 + y), (hx_ + 1.1, 35.6 + y), (hx_ - 1.1, 35.6 + y)], COAT[0])
        for k in (-.8, 0, .8):
            c.line(hx_ + k, 30.6 + y, hx_ + k, 32 + y, STEEL[2], .5)


def collar(c, view, bob):
    """High standing collar around the neck, brass-edged."""
    y = bob
    if view == "S":
        c.poly([(23.6, 20.2 + y), (25.4, 21.4 + y), (26.6, 24.6 + y), (23.2, 25 + y)], COAT[2])
        c.poly([(33.4, 20.2 + y), (31.6, 21.4 + y), (30.4, 24.6 + y), (33.8, 25 + y)], COAT[1])
        c.line(23.8, 20.4 + y, 26.4, 24.4 + y, BRASS[2], .6)
        c.line(33.2, 20.4 + y, 30.6, 24.4 + y, BRASS[1], .6)
    elif view == "SE":
        c.poly([(24.6, 20 + y), (27.4, 21.4 + y), (28.4, 24.6 + y), (24.2, 25 + y)], COAT[2])
        c.poly([(35.4, 20.6 + y), (33.6, 21.8 + y), (32.6, 24.6 + y), (35.6, 25 + y)], COAT[1])
        c.line(24.8, 20.2 + y, 28.2, 24.4 + y, BRASS[2], .6)
    elif view == "E":
        c.poly([(25.4, 19.8 + y), (29.8, 21 + y), (30.6, 24.6 + y), (25.6, 25 + y)], COAT[2])
        c.line(25.6, 20 + y, 29.8, 21.2 + y, BRASS[2], .6)
    elif view in ("N", "NE"):
        x0, x1 = (23.2, 33.8) if view == "N" else (23.8, 34.6)
        c.poly([(x0, 19.6 + y), (x1, 19.6 + y), (x1 + .4, 25 + y), (x0 - .4, 25 + y)], COAT[2])
        c.line(x0, 19.8 + y, x1, 19.8 + y, BRASS[2], .7)
        c.line(x0 + .6, 22.6 + y, x1 - .6, 22.6 + y, COAT[1], .7)


def arm(c, sx, sy, hx_, hy, near=True, ring=True):
    """Wide coat sleeve, brass cuff, bare hand with a ring."""
    c.line(sx, sy, hx_, hy, COAT[2] if near else COAT[1], 3.4, 3.0)
    cx_, cy_ = sx + (hx_ - sx) * .78, sy + (hy - sy) * .78
    L = math.hypot(hx_ - sx, hy - sy) or 1
    nx, ny = -(hy - sy) / L, (hx_ - sx) / L
    c.line(cx_ - nx * 1.6, cy_ - ny * 1.6, cx_ + nx * 1.6, cy_ + ny * 1.6, BRASS[2] if near else BRASS[1], .8)
    c.ell(hx_ + .4, hy + .6, 1.5, 1.4, SKIN[2] if near else SKIN[1])
    if ring and near:
        c.dpx(hx_ + .4, hy + 1, BRASS[3])


def knife(c, x, y, a, near=True, L=5.2):
    """A slim throwing knife held at (x, y) pointing along a."""
    ux, uy = math.cos(a), math.sin(a)
    c.line(x - ux * 1.2, y - uy * 1.2, x, y, COAT[0], 1.0)
    c.line(x, y, x + ux * L, y + uy * L, STEEL[2] if near else STEEL[1], 1.0, .35)
    c.dpx(round(x + ux * L * .5), round(y + uy * L * .5), STEEL[4] if near else STEEL[3])


def spikes(c, cx, cy, rx, ry, angles, y, length=1.3, base=4.4, col=None):
    col = col or HAIR[2]
    for a in angles:
        t = math.radians(a)
        bx, by = cx + rx * .92 * math.cos(t), cy + y + ry * .92 * math.sin(t)
        tx, ty = cx + (rx + length) * math.cos(t), cy + y + (ry + length) * math.sin(t)
        nx, ny = -math.sin(t), math.cos(t)
        bend = 1.0 if int(a) % 2 else -1.0
        mx, my = (bx + tx) / 2 + nx * bend * .5, (by + ty) / 2 + ny * bend * .5
        c.path([(bx, by), (mx, my), (tx + nx * bend, ty + ny * bend)], col, base, .7)


def hair_mass(c, cx, cy, y, rx=9.8, ry=8.4, lit=-1):
    c.ell(cx, cy + y, rx, ry, HAIR[2])
    c.ell(cx + 2.4 * -lit, cy + 2.2 + y, rx - 2.2, ry - 2.6, HAIR[1], only="opaque")
    c.ell(cx + 1.2 * lit, cy - 1.4 + y, rx - 2.4, ry - 3.2, HAIR[2], only="opaque")
    for k in range(-3, 4):
        a = math.radians(-125 + k * 9 + (10 if lit > 0 else 0))
        x0, y0 = cx + (rx - 3.2) * math.cos(a), cy + y + (ry - 3.4) * math.sin(a)
        c.line(x0, y0, x0 + .9 * math.cos(a + 1.4), y0 + 1.6, HAIR[4] if abs(k) < 2 else HAIR[3], .9, .5)


def bangs(c, x0, x1, top, tips, y):
    """Heavy shaggy fringe down to the eyes."""
    c.poly([(x0, top + y), (x1, top + y), (x1, top + 3 + y), (x0, top + 3 + y)], HAIR[2])
    for i, (tx, ty) in enumerate(tips):
        w = 2.3
        c.poly([(tx - w - .3, top + 1 + y), (tx + w, top + 1 + y), (tx + (.7 if i % 2 else -.7), ty + y)], HAIR[2])
        c.line(tx - .8, top + 1.4 + y, tx - .2 + (.4 if i % 2 else -.4), ty - 1.8 + y, HAIR[3], .7, .4)


def lock(c, pts, y, w=2.6):
    P = [(x, yy + y) for x, yy in pts]
    c.path(P, HAIR[2], w, .6)
    c.path(P[:-1], HAIR[3], .7, .4)


def head(c, view, bob):
    y = bob
    if view == "S":
        hair_mass(c, 28.5, 13.9, y)
        spikes(c, 28.5, 13.9, 9.8, 8.4, (-158, -128, -100, -72, -44, -16, 168), y)
        c.ell(28.5, 18.2 + y, 5.8, 5.4, SKIN[2])
        c.poly([(24, 20.4 + y), (33, 20.4 + y), (28.5, 23.8 + y)], SKIN[2])
        c.ell(27.6, 17.6 + y, 4.2, 3.8, SKIN[3], only="opaque")
        bangs(c, 20.6, 36.4, 9.6, [(22.2, 17.4), (24.6, 16.2), (27, 17), (29.6, 15.6), (32.2, 16.6), (34.8, 15.8), (35.8, 18.6)], y)
        lock(c, [(21, 12), (20.4, 17), (21.2, 21.6), (21.8, 23.4)], y)
        lock(c, [(36, 12), (36.6, 17), (35.8, 21.6), (35.2, 23.4)], y)
        eyes(c, view, y)
    elif view == "SE":
        hair_mass(c, 28.8, 13.9, y)
        spikes(c, 28.8, 13.9, 9.8, 8.4, (-164, -134, -104, -76, -46, -18, 160), y)
        c.ell(30.2, 18.2 + y, 5.4, 5.4, SKIN[2])
        c.poly([(25.6, 20.4 + y), (34.8, 20.4 + y), (31, 23.8 + y)], SKIN[2])
        c.ell(30.8, 17.6 + y, 3.8, 3.8, SKIN[3], only="opaque")
        bangs(c, 22.4, 37.8, 9.6, [(24, 16.8), (26.6, 15.8), (29, 16.8), (31.6, 15.4), (34.2, 16.4), (36.6, 17.8)], y)
        lock(c, [(22.6, 12), (21.8, 17), (22.4, 21.6), (23, 23.4)], y)
        lock(c, [(37.4, 12), (38, 16.6), (37.4, 20.4)], y, 2.2)
        eyes(c, view, y)
    elif view == "E":
        hair_mass(c, 27.6, 13.9, y, rx=9.6)
        spikes(c, 27.6, 13.9, 9.6, 8.4, (-150, -118, -86, -56, -26, 172, 140), y)
        c.ell(32.6, 18.2 + y, 4.4, 5.4, SKIN[2])
        c.poly([(29, 20.4 + y), (36.8, 19.6 + y), (36.6, 21.6 + y), (32.4, 23.8 + y)], SKIN[2])
        c.ell(33.4, 17.6 + y, 3, 3.8, SKIN[3], only="opaque")
        c.poly([(36.4, 17.2 + y), (37.8, 19 + y), (36.4, 19.6 + y)], SKIN[2])
        bangs(c, 28, 37.4, 9.6, [(29.6, 16.6), (32.2, 15.6), (34.6, 16.6), (36.8, 16.2)], y)
        lock(c, [(29.4, 12.4), (28.8, 17.4), (29.6, 22), (30.4, 23.4)], y, 2.8)
        eyes(c, view, y)
    elif view == "NE":
        c.ell(35.2, 18.4 + y, 2.4, 4.6, SKIN[2])
        hair_mass(c, 28.4, 13.9, y, lit=1)
        spikes(c, 28.4, 13.9, 9.8, 8.4, (-156, -124, -92, -60, -30, 158, 14), y)
        lock(c, [(34.6, 13), (35.6, 17.4), (35, 21)], y, 2.2)
        nape(c, 28.4, y)
    elif view == "N":
        hair_mass(c, 28.5, 13.9, y, lit=1)
        spikes(c, 28.5, 13.9, 9.8, 8.4, (-160, -128, -96, -64, -32, 166, 14), y)
        lock(c, [(20.4, 13), (19.8, 18), (20.6, 22)], y, 2.6)
        lock(c, [(36.6, 13), (37.2, 18), (36.4, 22)], y, 2.6)
        nape(c, 28.5, y)


def nape(c, cx, y):
    """Shaggy ends at the back of the neck."""
    for dx, ln in ((-4.2, 20.6), (-1.4, 21.8), (1.4, 21.4), (4.2, 20.4)):
        c.path([(cx + dx, 17 + y), (cx + dx * 1.05, 19 + y), (cx + dx * 1.1 + .4, ln + y)], HAIR[2], 3.0, .6)
        c.line(cx + dx - .2, 17.4 + y, cx + dx * 1.05, ln - 1.6 + y, HAIR[1], .7, .4)


def eyes(c, view, y):
    """Sleepy, half-lidded eyes: a flat lash line with a lid shadow, amber iris, no glint up top."""
    def eye(x, yy, flick):
        c.dpx(x - 1 if flick < 0 else x, yy - 1 + y, SKIN[1]); c.dpx(x + 1 if flick < 0 else x + 2, yy - 1 + y, SKIN[1])
        c.dpx(x, yy + y, LASH); c.dpx(x + 1, yy + y, LASH); c.dpx(x + flick, yy + y, LASH)
        c.dpx(x, yy + 1 + y, IRIS); c.dpx(x + 1, yy + 1 + y, IRIS_L if flick > 0 else IRIS)
        if flick < 0:
            c.dpx(x + 1, yy + 1 + y, IRIS_L)
    if view == "S":
        eye(24, 18, -1); eye(31, 18, 2)
        c.dpx(28, 21 + y, SKIN[1]); c.dpx(29, 21 + y, SKIN[1])
    elif view == "SE":
        eye(26, 18, -1); eye(32, 18, 2)
        c.dpx(31, 21 + y, SKIN[1]); c.dpx(32, 21 + y, SKIN[1])
    elif view == "E":
        c.dpx(34, 17 + y, SKIN[1]); c.dpx(35, 17 + y, SKIN[1])
        c.dpx(34, 18 + y, LASH); c.dpx(35, 18 + y, LASH); c.dpx(36, 18 + y, LASH)
        c.dpx(34, 19 + y, IRIS); c.dpx(35, 19 + y, IRIS_L)
        c.dpx(35, 21 + y, SKIN[1]); c.dpx(36, 21 + y, SKIN[1])


THROW_ARC = {"S": (-120, 95, 55), "SE": (-150, 55, 20), "E": (-150, 8, 35),
             "NE": (150, -60, -25), "N": (30, -100, -60)}
POSES = {
    "S": dict(back=((33.6, 25.4), (35.4, 31.6)), front=((23.4, 25.4), (21.6, 31.6))),
    "SE": dict(back=((32.6, 25.4), (34.6, 31.2)), front=((24.2, 25.4), (22.4, 31.6))),
    "E": dict(back=((26.2, 25.8), (24.2, 31.4)), front=((29.6, 25.4), (31.8, 31.4))),
    "NE": dict(back=((32.6, 25.4), (34.6, 30.8)), front=((24.2, 25.4), (22.4, 30.8))),
    "N": dict(back=((23.4, 25.4), (21.6, 31.6)), front=((33.6, 25.4), (35.4, 31.6))),
}
FACING = {"E": 0, "SE": 45, "S": 90, "NE": -45, "N": -90}


def ray(o, a, r, sq=.8):
    return (o[0] + r * math.cos(a), o[1] + r * sq * math.sin(a))


def figure(view, walk=None, act=None, cell=(56, 48, 0, 0)):
    """act: None, ('throw', k) with k 0 (wind) .. 1 (follow-through), or 'control' (hands up,
    fingers spread, wires rising from the rings)."""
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
    flutter = 0 if walk is None else (1 if s > 0 else -1)
    face = math.radians(FACING[view])
    throw = None
    held = []          # knives in hand: (x, y, angle, near)
    wires = []
    if act and act[0] == "throw":
        k = act[1]
        # the throwing arm swings from over the shoulder (wind) through the release to the follow;
        # angles in degrees on screen, per view
        a0, a1, a2 = THROW_ARC[view]
        if k <= .62:
            t = k / .62
            a = a0 + (a1 - a0) * t
            r = 6.2 + 2.6 * t
        else:
            t = (k - .62) / .38
            a = a1 + (a2 - a1) * t
            r = 8.8 - 1.6 * t
        sh = fs
        hp = ray(sh, math.radians(a), r, .85)
        throw = (sh, hp)
        if k < .4:
            for d in (-28, 0, 28):
                held.append((hp[0], hp[1], math.radians(a + d), True))
        flutter = 1
    if act == "control":
        out = {"S": (-2.6, 2.6), "SE": (-2, 3.4), "E": (5.6, 2.4), "NE": (-2, 2), "N": (-2.6, 2.6)}[view]
        fh = (fs[0] + out[0], fs[1] + 3.2)
        bh = (bs[0] + out[1], bs[1] + 3.2) if view != "E" else (bs[0] + 7, bs[1] + 2.8)
        for h in (fh, bh):
            wires.append((h[0] + .4, h[1] - .6))
        flutter = 1
    back_view = view in ("N", "NE")
    if view == "E":
        arm(c, *bs, *bh, near=False)
    legs(c, view, walk)
    coat(c, view, bob, flutter)
    if view not in ("E",) and not back_view:
        arm(c, *bs, *bh, near=view == "S")
    if back_view:
        if act == "control":
            wires = [(x, y - 3) for x, y in wires]
            for sh_, h_ in ((bs, bh), (fs, fh)):
                c.line(*sh_, sh_[0] + (h_[0] - sh_[0]) * .5, sh_[1] + 2.2, COAT[2], 3.4, 3.2)
        else:
            arm(c, *bs, *bh, near=True)
            if not throw:
                arm(c, *fs, *fh, near=True)
        if throw:
            arm(c, *throw[0], *throw[1], near=True)
            for k in held:
                knife(c, *k)
    collar(c, view, bob)
    head(c, view, bob)
    if not back_view and not throw:
        arm(c, *fs, *fh, near=True)
    if throw and not back_view:
        arm(c, *throw[0], *throw[1], near=True)
        for k in held:
            knife(c, *k)
    for x, y in wires:
        for t in range(1, 4):
            c.dpx(round(x), round(y - t), WIRE_D if t < 3 else WIRE)
    return c


# ---------------------------------------------------------------- the puppet

PUP = (64, 60)  # cell, anchor (32, 57): it hovers, its hem sits near y 50


def jarm(c, sh, el, wr, near=True, claw=None):
    """Jointed wooden arm: ball joints, carved segments, three long fingers."""
    w = WOOD if near else [WOOD[0], WOOD[0], WOOD[1], WOOD[2], WOOD[3], WOOD[4]]
    c.line(*sh, *el, w[2], 3.0, 2.6)
    c.line(sh[0] + .4, sh[1] - .4, el[0] + .4, el[1] - .4, w[3], .8)
    c.line(*el, *wr, w[2], 2.6, 2.2)
    c.line(el[0] + .4, el[1] - .3, wr[0] + .4, wr[1] - .3, w[3], .7)
    for j, r in ((sh, 2.3), (el, 1.7), (wr, 1.4)):
        c.ell(*j, r, r, w[1])
        c.ell(j[0] - .4, j[1] - .5, r * .5, r * .45, w[3])
    a = claw if claw is not None else math.atan2(wr[1] - el[1], wr[0] - el[0])
    for d in (-.42, 0, .42):
        tx, ty = wr[0] + math.cos(a + d) * 5.6, wr[1] + math.sin(a + d) * 5.6
        c.line(wr[0] + math.cos(a + d) * 1.2, wr[1] + math.sin(a + d) * 1.2, tx, ty, w[3], 1.2, .35)
        c.dpx(round(tx), round(ty), INK)
    c.dpx(round(wr[0]), round(wr[1] - 1), WIRE)


def shawl_skirt(c, cx, top, half, hem, flow=0):
    """Tattered cloth hanging from the waist, ragged points at the hem."""
    pts = [(cx - half + 1, top), (cx + half - 1, top)]
    n = 7
    for i in range(n + 1):
        t = i / n
        x = cx + half + 1.6 - (2 * half + 3.2) * t + flow * (1 - abs(t - .5) * 2)
        pts.append((x, hem + (2.6 if i % 2 else 0) - abs(t - .5) * 1.6))
    c.poly(pts, SHAWL[1])
    c.poly([(cx - half + 1.6, top + 1), (cx - 1, top + 1), (cx - 2 + flow * .5, hem - 1), (cx - half - .6 + flow, hem - 1)], SHAWL[2])
    for k in (-.5, 0, .5):
        c.line(cx + half * k, top + 2, cx + half * k * 1.15 + flow * .4, hem - .6, SHAWL[0], .6)


def mask(c, cx, cy, view):
    """Pale lacquer mask: slanted eye slits, a red line down the middle."""
    if view == "S":
        c.ell(cx, cy, 5.4, 6.2, LACQ[2])
        c.ell(cx - 1.2, cy - 1.4, 3.4, 3.8, LACQ[3], only="opaque")
        c.ell(cx + 2.2, cy + 1.6, 3, 4, LACQ[1], only="opaque")
        for sgn in (-1, 1):
            c.line(cx + sgn * 1.2, cy - .6, cx + sgn * 3.8, cy - 1.8, INK, 1.1, .6)
        c.line(cx, cy - 4.8, cx, cy - 2.2, MOUTH, .6)
        c.line(cx, cy + 2.2, cx, cy + 5, MOUTH, .7)
    elif view == "SE":
        c.ell(cx + .8, cy, 4.8, 6.2, LACQ[2])
        c.ell(cx - .2, cy - 1.4, 3, 3.8, LACQ[3], only="opaque")
        c.line(cx + .2, cy - .6, cx - 2.4, cy - 1.8, INK, 1.1, .6)
        c.line(cx + 2.4, cy - .6, cx + 4.6, cy - 1.8, INK, 1.0, .6)
        c.line(cx + 1.4, cy + 2.2, cx + 1.4, cy + 5, MOUTH, .7)
    elif view == "E":
        c.poly([(cx - 1, cy - 6), (cx + 3, cy - 5), (cx + 4.4, cy - 1), (cx + 5.6, cy + .4), (cx + 4.2, cy + 1.6),
                (cx + 4, cy + 4.6), (cx + 1, cy + 6), (cx - 1, cy + 5)], LACQ[2])
        c.line(cx + 1.6, cy - .8, cx + 4, cy - 1.8, INK, 1.1, .6)
        c.line(cx + 3.4, cy + 2.8, cx + 2.4, cy + 5, MOUTH, .7)


def puppet(view, act=None):
    """The marionette in a 64x60 cell. act: None (hover, arms hanging) or 'strike' (arms flung
    forward, mirroring a throw)."""
    c = Cel(*PUP)
    if view in ("S", "N", "SE", "NE"):
        cx = 32
        far = view in ("N", "NE")
        dx = {"S": 0, "N": 0, "SE": 1.2, "NE": -1.2}[view]
        # arms behind the body in the back views
        sl, sr = (cx - 10.5, 24), (cx + 10.5, 24)
        if act == "strike":
            arms = [(sl, (cx - 16.4, 21.4), (cx - 15, 30.4)), (sr, (cx + 16.4, 21.4), (cx + 15, 30.4))]
            claws = [math.radians(75), math.radians(105)]
        else:
            arms = [(sl, (cx - 16, 32.5), (cx - 16.6, 41.5)), (sr, (cx + 16, 32.5), (cx + 16.6, 41.5))]
            claws = [math.radians(100), math.radians(80)]
        if far:
            for (sh, el, wr), cl in zip(arms, claws):
                jarm(c, sh, el, wr, near=False, claw=cl)
        shawl_skirt(c, cx + dx * .5, 33, 9.6, 49.6)
        c.ell(cx + dx * .3, 29.6, 8.2, 6.8, WOOD[2])                           # carved barrel chest
        c.ell(cx - 2 + dx, 28, 5, 4.2, WOOD[3], only="opaque")
        c.line(cx - 7 + dx * .3, 31.4, cx + 7 + dx * .3, 31.4, WOOD[1], .8)
        c.line(cx - 6 + dx * .3, 27, cx + 6 + dx * .3, 27, WOOD[1], .6)
        # tattered shawl over the shoulders
        c.poly([(cx - 12.6, 24.6), (cx - 7, 20.6), (cx + 7, 20.6), (cx + 12.6, 24.6), (cx + 11.4, 28.8), (cx + 8.8, 27.2),
                (cx + 6.4, 30), (cx + 3, 27.8), (cx, 30.6), (cx - 3, 27.8), (cx - 6.4, 30), (cx - 8.8, 27.2), (cx - 11.4, 28.8)],
               SHAWL[2])
        c.poly([(cx - 11.6, 24.4), (cx - 6.6, 21.2), (cx - 1, 21.2), (cx - 3, 26), (cx - 9, 26.8)], SHAWL[3])
        c.ell(cx + dx * .4, 21.4, 2.4, 1.8, WOOD[1])                            # neck joint
        # head: carved wood under a hood of the same cloth
        hx_ = cx + dx
        c.ell(hx_, 13.6, 8.2, 8.4, SHAWL[2])
        c.ell(hx_ - 1.6, 12, 5.4, 5.4, SHAWL[3], only="opaque")
        c.poly([(hx_ - 8, 14), (hx_ - 9.6, 21.6), (hx_ - 5, 19)], SHAWL[2])
        c.poly([(hx_ + 8, 14), (hx_ + 9.6, 21.6), (hx_ + 5, 19)], SHAWL[1])
        if not far:
            c.ell(hx_, 15.6, 6.2, 6.6, WOOD[1])
            mask(c, hx_, 15.6, view)
        else:
            c.ell(hx_, 14, 6.4, 6.4, SHAWL[1], only="opaque")
            c.line(hx_ - 4, 18, hx_ + 4, 18, SHAWL[0], .7)
            c.ell(hx_, 26, 1.4, 1.4, BRASS[2])                                  # string ring on the back
            c.dpx(hx_, 25, BRASS[3])
        c.dpx(hx_, 5, WIRE); c.dpx(hx_, 4, WIRE_D)
        if not far:
            for (sh, el, wr), cl in zip(arms, claws):
                jarm(c, sh, el, wr, near=True, claw=cl)
    else:  # E profile
        if act == "strike":
            back = ((29, 24), (37, 28), (45, 32)); front = ((33, 24.6), (42, 29.6), (50, 34))
            cb, cf = math.radians(20), math.radians(30)
        else:
            back = ((28.6, 24), (31, 33), (35, 41)); front = ((33.6, 24.6), (37, 33.4), (41.4, 41.4))
            cb, cf = math.radians(70), math.radians(60)
        jarm(c, *back, near=False, claw=cb)
        shawl_skirt(c, 30.4, 33, 7.6, 49.6, flow=-2.4)
        c.ell(31, 29.6, 6.6, 6.8, WOOD[2])
        c.ell(32.6, 28, 3.6, 4, WOOD[3], only="opaque")
        c.line(25.4, 31.4, 36.6, 31.4, WOOD[1], .8)
        c.poly([(23.2, 25.2), (27, 20.6), (35, 20.6), (38, 24.2), (36.6, 28.6), (33.4, 27), (30, 30.2), (26.6, 27.6), (23.8, 29.6)], SHAWL[2])
        c.poly([(27.4, 21.2), (34.4, 21.2), (36.6, 24), (31, 25.6)], SHAWL[3])
        c.ell(31.6, 21.4, 2.2, 1.8, WOOD[1])
        c.ell(31, 13.6, 7.8, 8.4, SHAWL[2])
        c.ell(29.6, 12, 5, 5.4, SHAWL[3], only="opaque")
        c.poly([(24, 14), (21.4, 22.4), (27, 19.4)], SHAWL[1])
        c.ell(33.4, 15.6, 4.6, 6.4, WOOD[1])
        mask(c, 32.6, 15.6, "E")
        c.dpx(31, 5, WIRE); c.dpx(31, 4, WIRE_D)
        jarm(c, *front, near=True, claw=cf)
    return c


def knife_sprite(charged=False):
    """Flying knife, pointing E, 12x5 cell."""
    c = Cel(12, 5)
    c.line(1, 2.5, 3.4, 2.5, COAT[0], 1.4)
    c.line(3.4, 2.5, 11.2, 2.5, STEEL[2], 1.6, .4)
    c.dpx(3, 2, BRASS[2]); c.dpx(3, 3, BRASS[1])
    c.dpx(6, 2, STEEL[4]); c.dpx(7, 2, STEEL[3])
    return c


def concept(path):
    k = 5
    hero = [figure(v).image() for v in ("S", "SE", "E", "NE", "N")]
    hero.append(figure("E", walk=1.2).image())
    hero.append(figure("E", act=("throw", .2)).image())
    hero.append(figure("E", act=("throw", .8)).image())
    pup = [puppet(v).image() for v in ("S", "SE", "E", "NE", "N")] + [puppet("E", "strike").image(), puppet("S", "strike").image()]
    W = max(56 * len(hero), 64 * len(pup) + 110)
    board = Image.new("RGBA", (W * k, (48 + 60 + 72) * k), (62, 58, 72, 255))
    for i, im in enumerate(hero):
        board.alpha_composite(im.resize((56 * k, 48 * k), Image.NEAREST), (i * 56 * k, 0))
    for i, im in enumerate(pup):
        board.alpha_composite(im.resize((64 * k, 60 * k), Image.NEAREST), (i * 64 * k, 48 * k))
    # scenes: the hero working the strings, the puppet hovering behind him
    from PIL import ImageDraw
    for j, (hv, pv, poff) in enumerate((("S", "S", (14, -27)), ("E", "E", (-30, -14)))):
        sc = Image.new("RGBA", (110, 72), (0, 0, 0, 0))
        hx0, hy0 = 30 if j == 0 else 52, 22
        px0, py0 = hx0 + poff[0] - 4, hy0 + poff[1]
        sc.alpha_composite(puppet(pv).image(), (px0, py0))
        sc.alpha_composite(figure(hv, act="control").image(), (hx0, hy0))
        P = POSES[hv]
        hands = [(hx0 + P["front"][0][0] - 2, hy0 + 26), (hx0 + P["back"][0][0] + 2, hy0 + 26)] if hv == "S" else [(hx0 + 35, hy0 + 26), (hx0 + 33, hy0 + 26)]
        if pv == "S":
            joints = [(px0 + 15, py0 + 41), (px0 + 32, py0 + 5), (px0 + 49, py0 + 41)]
        else:
            joints = [(px0 + 41, py0 + 41), (px0 + 31, py0 + 5), (px0 + 35, py0 + 41)]
        ov = Image.new("RGBA", sc.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for i, jp in enumerate(joints):
            d.line([hands[0 if i < 2 else 1], jp], fill=(226, 194, 122, 150), width=1)
        sc.alpha_composite(ov)
        board.alpha_composite(sc.resize((110 * k, 72 * k), Image.NEAREST), (j * 110 * k, 108 * k))
    kn = knife_sprite().image().resize((12 * k * 2, 5 * k * 2), Image.NEAREST)
    board.alpha_composite(kn, (230 * k, 140 * k))
    board.save(path)


VIEW_OF = {"N": ("N", False), "NE": ("NE", False), "E": ("E", False), "SE": ("SE", False),
           "S": ("S", False), "SW": ("SE", True), "W": ("E", True), "NW": ("NE", True)}
ROWS8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
BIG = (64, 60, 4, 11)          # action cell: anchor (32,57) = body anchor (28,46) + (4,11)
THROW_K = (0.15, 0.62, 1.0)    # wind-up (knives fanned in hand), release, follow-through


def mirrored(im):
    im = im.transpose(Image.FLIP_LEFT_RIGHT)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (1, 0))
    return out


def cell_for(direction, **kw):
    view, mirror = VIEW_OF[direction]
    im = figure(view, **kw).image()
    return mirrored(im) if mirror else im


def puppet_for(direction, act=None):
    view, mirror = VIEW_OF[direction]
    im = puppet(view, act).image()
    return mirrored(im) if mirror else im


def sheet(cells, cols, rows, cw, ch):
    out = Image.new("RGBA", (cols * cw, rows * ch), (0, 0, 0, 0))
    for (r, col), im in cells.items():
        out.paste(im, (col * cw, r * ch), im)
    return out


def build(prefix="roi-su"):
    files = {}
    cells = {(r, f): cell_for(d, walk=f / 6 * math.tau) for r, d in enumerate(ROWS8) for f in range(6)}
    files[f"{prefix}-move-8dir.png"] = sheet(cells, 6, 8, 56, 48)
    files[f"{prefix}-idle-8dir.png"] = sheet({(0, i): cell_for(d) for i, d in enumerate(ROWS8)}, 8, 1, 56, 48)
    cells = {(r, f): cell_for(d, act=("throw", k), cell=BIG) for r, d in enumerate(ROWS8) for f, k in enumerate(THROW_K)}
    files[f"{prefix}-throw-8dir.png"] = sheet(cells, 3, 8, 64, 60)
    # working the strings: cols 0-5 run, col 6 standing
    cells = {}
    for r, d in enumerate(ROWS8):
        for f in range(6):
            cells[(r, f)] = cell_for(d, walk=f / 6 * math.tau, act="control")
        cells[(r, 6)] = cell_for(d, act="control")
    files[f"{prefix}-control-8dir.png"] = sheet(cells, 7, 8, 56, 48)
    poses = [cell_for("S"), cell_for("SE"), cell_for("SW"), cell_for("N"),
             figure("E", act=("throw", .15)).image(), cell_for("E", act="control")]
    files[f"{prefix}-poses.png"] = sheet({(0, i): im for i, im in enumerate(poses)}, 6, 1, 56, 48)
    # the puppet: col 0 hovering, col 1 striking (mirrors a throw)
    cells = {(r, f): puppet_for(d, act) for r, d in enumerate(ROWS8) for f, act in enumerate((None, "strike"))}
    files[f"{prefix}-puppet-8dir.png"] = sheet(cells, 2, 8, 64, 60)
    files[f"{prefix}-knife.png"] = knife_sprite().image()
    return files


def manifest_entry(prefix="roi-su"):
    def grid(file, cols, rows, cw, ch, anchor, **extra):
        d = dict(file=file, w=cols * cw, h=rows * ch, cols=cols, rows=rows, cellW=cw, cellH=ch, anchor=anchor)
        d.update(extra)
        return d
    return {
        "id": "puppeteer",
        "name": "Rối Sư",
        "rim": [226, 194, 122],
        "move8dir": grid(f"{prefix}-move-8dir.png", 6, 8, 56, 48, [28, 46], rowOrder=ROWS8),
        "idle8dir": grid(f"{prefix}-idle-8dir.png", 8, 1, 56, 48, [28, 46], colOrder=ROWS8),
        "poses": grid(f"{prefix}-poses.png", 6, 1, 56, 48, [28, 46],
                      colOrder=["idle_S", "idle_SE", "idle_SW", "idle_N", "throw_E", "control_E"]),
        "throw8dir": grid(f"{prefix}-throw-8dir.png", 3, 8, 64, 60, [32, 57], rowOrder=ROWS8,
                          windCol=0, releaseCol=1, followCol=2),
        "control8dir": grid(f"{prefix}-control-8dir.png", 7, 8, 56, 48, [28, 46], rowOrder=ROWS8,
                            runCols=[0, 1, 2, 3, 4, 5], idleCol=6),
        "puppet8dir": grid(f"{prefix}-puppet-8dir.png", 2, 8, 64, 60, [32, 57], rowOrder=ROWS8,
                           colOrder=["hover", "strike"]),
        "knife": grid(f"{prefix}-knife.png", 1, 1, 12, 5, [6, 2], colOrder=["normal"]),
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
        m["characters"]["roi-su"] = manifest_entry()
        mp.write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n")
        print("manifest: roi-su")
