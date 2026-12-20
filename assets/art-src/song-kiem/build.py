"""Song Kiếm (female dual-blade assassin) sprite builder for Tank Rush.

Deterministic, pure Pillow. Proportions follow Nam/Nu/Lao Thu (hair top y~5, head ~19x17,
chin y~23, torso y 24..35, legs y 35..46, 2x2 eyes). Palette: silver-lilac hair, magenta scarf
and accents, plum-black outfit, steel blades.

    python3 assets/art-src/song-kiem/build.py --concept /path/concept.png
"""
import math
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "assets" / "sprites"


def hx(s):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)


HAIR = [hx(c) for c in ("#2b2840", "#4f4d6e", "#7d7c9e", "#aeb0cc", "#dfe2f2", "#ffffff")]
SKIN = [hx(c) for c in ("#7a4652", "#d49a8c", "#f0c6ad", "#fde7d2")]
PLUM = [hx(c) for c in ("#140c1c", "#24142e", "#3a2047", "#563063", "#74457f")]
MAG = [hx(c) for c in ("#3d0b2a", "#7a1748", "#c02a6e", "#f0509a", "#ffa6cf")]
STEEL = [hx(c) for c in ("#23253a", "#4b5170", "#8a93b0", "#cfd6e8", "#ffffff")]
BOOT = [hx(c) for c in ("#160f1a", "#2b1e2e", "#47323f")]
EYE_D = hx("#1c1830")
EYE_I = MAG[3]


class Cel:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.p = [[None] * w for _ in range(h)]

    def px(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h:
            self.p[y][x] = c

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.p[y][x]
        return None

    def rect(self, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                self.px(x, y, c)

    def ell(self, cx, cy, rx, ry, c, only=None):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1:
                    if only == "opaque" and self.get(x, y) is None:
                        continue
                    self.px(x, y, c)

    def poly(self, pts, c):
        ys = [p[1] for p in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            yc = y + .5
            xs = []
            for i in range(len(pts)):
                (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % len(pts)]
                if (y0 <= yc < y1) or (y1 <= yc < y0):
                    xs.append(x0 + (yc - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(int(math.floor(a + .5)), int(math.floor(b + .5))):
                    self.px(x, y, c)

    def line(self, x0, y0, x1, y1, c, w=1):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / max(1, n)
            x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            if w == 1:
                self.px(round(x), round(y), c)
            else:
                self.ell(x + .5, y + .5, w / 2, w / 2, c)

    def image(self):
        im = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        for y in range(self.h):
            for x in range(self.w):
                if self.p[y][x] is not None:
                    im.putpixel((x, y), self.p[y][x])
        return im


# ---------------------------------------------------------------- parts

def legs(c, view, walk):
    s = math.sin(walk) if walk is not None else 0.0
    cs = math.cos(walk) if walk is not None else 0.0
    top = 35
    if view in ("S", "N"):
        lifts = (max(0, round(s * 2)), max(0, round(-s * 2)))
        for i, (x0, lift) in enumerate(((24, lifts[0]), (30, lifts[1]))):
            foot = 46 - lift
            c.rect(x0, top, x0 + 2, foot - 3, PLUM[0])
            c.rect(x0 + (1 if i == 0 else 0), top, x0 + (1 if i == 0 else 1), foot - 4, PLUM[2])
            c.px(x0 + 1, top + 3, PLUM[3]); c.px(x0 + 1, top + 5, PLUM[1])          # leg wraps
            c.rect(x0, foot - 3, x0 + 2, foot, BOOT[1]); c.rect(x0, foot - 3, x0 + 2, foot - 3, BOOT[2])
            c.rect(x0, foot, x0 + 2, foot, BOOT[0])
        return
    amp = 3 if view == "E" else 2
    for far, ph in ((True, -1), (False, 1)):
        sx = round(amp * s * ph)
        lift = max(0, round(1.6 * cs * ph)) if walk is not None else 0
        x0 = 26 + sx + (-1 if far else 1)
        if view == "NE":
            x0 = 26 + sx + (1 if far else -1)
        foot = 46 - lift
        c.rect(x0, top, x0 + 2, foot - 3, PLUM[0])
        c.rect(x0 + 1, top, x0 + 1, foot - 4, PLUM[1] if far else PLUM[2])
        c.px(x0 + 1, top + 3, PLUM[2] if far else PLUM[3])
        toe = 1 if view in ("E", "SE") else 0
        c.rect(x0, foot - 3, x0 + 2 + toe, foot, BOOT[0] if far else BOOT[1])
        c.rect(x0, foot - 3, x0 + 2, foot - 3, BOOT[1] if far else BOOT[2])
        c.rect(x0, foot, x0 + 2 + toe, foot, BOOT[0])


def torso(c, view, bob):
    y = bob
    if view in ("S", "N"):
        x0, x1 = 23, 33
    elif view == "E":
        x0, x1 = 24, 31
    else:
        x0, x1 = 23, 32
    # fitted top, narrower at the waist
    c.rect(x0, 24 + y, x1, 31 + y, PLUM[0])
    c.px(x0, 24 + y, None); c.px(x1, 24 + y, None)
    c.rect(x0 + 1, 25 + y, x1 - 1, 30 + y, PLUM[2])
    c.rect(x0 + 1, 25 + y, x0 + 2, 28 + y, PLUM[3]); c.px(x0 + 1, 25 + y, PLUM[4])
    c.rect(x1 - 1, 25 + y, x1 - 1, 30 + y, PLUM[1])
    # magenta sash at the waist, knot on the side
    c.rect(x0 + 1, 31 + y, x1 - 1, 32 + y, MAG[2]); c.rect(x0 + 1, 31 + y, x1 - 1, 31 + y, MAG[3])
    c.px(x0, 31 + y, MAG[1]); c.px(x1, 31 + y, MAG[1])
    # short split skirt / tabard over the legs
    c.rect(x0, 33 + y, x1, 36 + y, PLUM[0])
    c.rect(x0 + 1, 33 + y, x1 - 1, 35 + y, PLUM[1])
    if view in ("S", "N"):
        c.rect(28, 33 + y, 28, 36 + y, PLUM[0])            # split
        c.px(25, 33 + y, PLUM[2]); c.px(31, 33 + y, PLUM[2])
    else:
        c.px(x0 + 2, 33 + y, PLUM[2])
    if view == "S":
        c.line(28, 25 + y, 28, 30 + y, PLUM[1])            # wrap seam
        c.px(27, 26 + y, PLUM[3])
    c.rect(26, 23 + y, 30, 23 + y, SKIN[1]) if view in ("S", "N") else c.rect(x0 + 3, 23 + y, x0 + 5, 23 + y, SKIN[1])


def scarf(c, view, bob, flutter=0):
    """Magenta scarf round the neck; its two long tails stream behind her."""
    y = bob
    f = flutter
    if view == "S":
        c.rect(24, 22 + y, 32, 24 + y, MAG[1]); c.rect(25, 22 + y, 31, 23 + y, MAG[2]); c.rect(25, 22 + y, 28, 22 + y, MAG[3])
        c.poly([(31, 23 + y), (35, 24 + y), (37, 30 + y + f), (35, 31 + y + f), (33, 26 + y)], MAG[1])
        c.line(33, 25 + y, 35, 29 + y + f, MAG[2])
    elif view == "N":
        c.rect(24, 22 + y, 32, 24 + y, MAG[1]); c.rect(25, 22 + y, 31, 23 + y, MAG[2])
        c.poly([(26, 24 + y), (30, 24 + y), (31, 31 + y + f), (29, 33 + y + f), (27, 32 + y + f), (25, 29 + y)], MAG[1])
        c.line(28, 25 + y, 28, 31 + y + f, MAG[2]); c.px(27, 26 + y, MAG[3])
    else:  # side views: tails fly out behind (to the left)
        x = 25 if view == "E" else 24
        c.rect(x, 22 + y, x + 7, 24 + y, MAG[1]); c.rect(x + 1, 22 + y, x + 6, 23 + y, MAG[2]); c.rect(x + 2, 22 + y, x + 4, 22 + y, MAG[3])
        if view != "NE":
            c.poly([(x, 22 + y), (x - 5, 22 + y - f), (x - 10, 24 + y - f), (x - 9, 26 + y), (x - 5, 25 + y), (x, 25 + y)], MAG[1])
            c.line(x - 1, 23 + y, x - 8, 24 + y - f, MAG[2]); c.px(x - 3, 23 + y - (f > 0), MAG[3])
        else:
            c.poly([(x, 23 + y), (x - 3, 24 + y), (x - 6, 29 + y + f), (x - 4, 30 + y + f), (x, 26 + y)], MAG[1])
            c.line(x - 1, 24 + y, x - 4, 28 + y + f, MAG[2])


def blade(c, hx_, hy, tx, ty, near=True):
    """Short straight blade from the hand (hx_,hy) to the tip (tx,ty), magenta guard at the hand."""
    c.line(hx_, hy, tx, ty, STEEL[0], w=2.6)
    c.line(hx_, hy, tx, ty, STEEL[3] if near else STEEL[2])
    # bright edge along the first two thirds
    ex, ey = hx_ + (tx - hx_) * .65, hy + (ty - hy) * .65
    c.line(hx_ + (tx - hx_) * .2, hy + (ty - hy) * .2, ex, ey, STEEL[4] if near else STEEL[3])
    c.px(round(tx), round(ty), STEEL[2])
    gx, gy = hx_ + (tx - hx_) * .12, hy + (ty - hy) * .12
    c.ell(gx + .5, gy + .5, 1.6, 1.6, MAG[1]); c.px(round(gx), round(gy), MAG[3])


def arm(c, sx, sy, hx_, hy, near=True):
    c.line(sx, sy, hx_, hy, PLUM[0], w=3.0)
    c.line(sx, sy, hx_, hy, PLUM[3] if near else PLUM[1], w=1.2)
    gx, gy = sx + (hx_ - sx) * .65, sy + (hy - sy) * .65            # silver bracer
    c.px(round(gx), round(gy), STEEL[3] if near else STEEL[2])
    c.ell(hx_ + .5, hy + .5, 1.4, 1.4, PLUM[0])
    c.px(hx_, hy, SKIN[2] if near else SKIN[1])


def eye(c, x, y, iris_left=True):
    c.rect(x, y, x + 1, y, EYE_D)
    c.px(x, y + 1, EYE_I if iris_left else EYE_D)
    c.px(x + 1, y + 1, EYE_D if iris_left else EYE_I)


def hair_cap(c, cx, cy, y, rx=9.4, ry=8.6):
    H = HAIR
    c.ell(cx, cy + y, rx, ry, H[0])
    c.ell(cx, cy + y, rx - 1, ry - 1, H[2])
    c.ell(cx - 1, cy - 1.2 + y, rx - 2.8, ry - 3, H[3], only="opaque")
    c.ell(cx - 2.5, cy - 3.6 + y, 3.6, 2.2, H[4], only="opaque")
    c.px(int(cx - 4), int(cy - 6) + y, H[5]); c.px(int(cx - 3), int(cy - 6) + y, H[5])


def ponytail(c, pts, y, light=None):
    c.poly([(x, yy + y) for x, yy in pts], HAIR[0])
    inner = [(x + (1 if i < len(pts) // 2 else -1) * 0, yy + y) for i, (x, yy) in enumerate(pts)]
    # body one pixel inside the outline: shrink toward the centroid
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    shrunk = [(x + (cx - x) * .18, yy + y + (cy - yy) * .12) for x, yy in pts]
    c.poly(shrunk, HAIR[2])
    if light:
        c.line(light[0], light[1] + y, light[2], light[3] + y, HAIR[3])
        c.line(light[0] + 1, light[1] + y + 1, light[2] + (1 if light[2] > light[0] else -1), light[3] + y - 2, HAIR[4])


def mask(c, x0, x1, y):
    """Cloth mask over the lower face (nose down), a fold line in a lighter plum."""
    c.rect(x0, 20 + y, x1, 22 + y, PLUM[1])
    c.rect(x0, 20 + y, x1, 20 + y, PLUM[2])
    c.px((x0 + x1) // 2, 21 + y, PLUM[2])


def head(c, view, bob):
    y = bob
    H = HAIR
    if view == "S":
        # high ponytail: tied at the crown, the long tail falls behind the left shoulder
        ponytail(c, [(18, 7), (21, 5), (22, 12), (21, 20), (19, 28), (16, 31), (14, 27), (15, 18), (16, 11)], y, (17, 12, 16, 24))
        hair_cap(c, 28.5, 13.5, y)
        c.rect(27, 4 + y, 30, 5 + y, H[0]); c.px(28, 4 + y, H[3]); c.px(29, 5 + y, MAG[3]); c.px(28, 5 + y, MAG[2])  # knot + tie
        tufts(c, [(19, 10, -1, -1), (37, 10, 1, -1)], y)
        c.ell(28.5, 18.4 + y, 6, 5, SKIN[2])
        c.ell(27.9, 18 + y, 5, 4.2, SKIN[3], only="opaque")
        bottom = {21: 21, 22: 18, 23: 16, 24: 14, 25: 15, 26: 14, 27: 13, 28: 14, 29: 15, 30: 14, 31: 15, 32: 16, 33: 17, 34: 19, 35: 21}
        for x, b in bottom.items():
            for yy in range(10, b + 1):
                c.px(x, yy + y, H[2] if x not in (21, 35) else H[1])
            c.px(x, b + y, H[1])
        for x in (24, 27, 30):
            c.px(x, 11 + y, H[4]); c.px(x + 1, 12 + y, H[3])
        c.line(20, 14 + y, 20, 21 + y, H[0]); c.line(36, 14 + y, 36, 21 + y, H[0])
        eye(c, 24, 17 + y, True); eye(c, 31, 17 + y, False)
        c.rect(24, 16 + y, 25, 16 + y, H[1]); c.rect(31, 16 + y, 32, 16 + y, H[1])  # sharp brows
        mask(c, 23, 34, y)
    elif view == "SE":
        ponytail(c, [(20, 6), (17, 7), (14, 12), (13, 20), (14, 28), (17, 30), (18, 24), (18, 15), (21, 9)], y, (16, 10, 15, 22))
        hair_cap(c, 28.5, 13.5, y)
        c.rect(25, 4 + y, 28, 5 + y, H[0]); c.px(26, 4 + y, H[3]); c.px(25, 5 + y, MAG[2]); c.px(26, 5 + y, MAG[3])
        tufts(c, [(37, 10, 1, -1)], y)
        c.ell(30, 18.4 + y, 5.6, 5, SKIN[2])
        c.ell(29.4, 18 + y, 4.6, 4.2, SKIN[3], only="opaque")
        bottom = {22: 22, 23: 20, 24: 17, 25: 15, 26: 14, 27: 15, 28: 14, 29: 13, 30: 14, 31: 15, 32: 14, 33: 15, 34: 16, 35: 17, 36: 19, 37: 19}
        for x, b in bottom.items():
            for yy in range(10, b + 1):
                c.px(x, yy + y, H[2] if x > 23 else H[1])
            c.px(x, b + y, H[1])
        for x in (26, 29, 32):
            c.px(x, 11 + y, H[4]); c.px(x + 1, 12 + y, H[3])
        c.line(21, 13 + y, 21, 22 + y, H[0])
        eye(c, 26, 17 + y, True); eye(c, 32, 17 + y, False)
        c.rect(26, 16 + y, 27, 16 + y, H[1]); c.rect(32, 16 + y, 33, 16 + y, H[1])
        mask(c, 25, 35, y)
    elif view == "E":
        ponytail(c, [(22, 5), (17, 6), (12, 9), (9, 15), (9, 22), (12, 25), (13, 19), (16, 13), (21, 10)], y, (16, 8, 11, 18))
        hair_cap(c, 27.5, 13.5, y, rx=9.2)
        c.rect(21, 5 + y, 23, 6 + y, H[0]); c.px(22, 5 + y, H[3]); c.px(21, 7 + y, MAG[2]); c.px(22, 7 + y, MAG[3])
        tufts(c, [(36, 9, 1, -1)], y)
        c.ell(32, 18.4 + y, 4.4, 5, SKIN[2])
        c.ell(31.6, 18 + y, 3.5, 4.2, SKIN[3], only="opaque")
        c.px(36, 18 + y, SKIN[2])
        bottom = {28: 22, 29: 18, 30: 15, 31: 14, 32: 13, 33: 14, 34: 15, 35: 14, 36: 16, 37: 15}
        for x, b in bottom.items():
            for yy in range(10, b + 1):
                c.px(x, yy + y, H[2] if x > 28 else H[1])
            c.px(x, b + y, H[1])
        c.px(31, 11 + y, H[4]); c.px(34, 11 + y, H[4])
        c.line(27, 14 + y, 27, 22 + y, H[0])
        eye(c, 33, 17 + y, False)
        c.rect(33, 16 + y, 35, 16 + y, H[1])
        mask(c, 30, 36, y); c.px(37, 21 + y, PLUM[1])
    elif view == "NE":
        hair_cap(c, 28.5, 13.5, y)
        c.ell(35.4, 18.4 + y, 1.6, 3, SKIN[2])
        c.rect(34, 20 + y, 36, 22 + y, PLUM[1])
        c.line(34, 14 + y, 34, 19 + y, H[1])
        tufts(c, [(19, 10, -1, -1), (37, 10, 1, -1)], y)
        ponytail(c, [(24, 5), (30, 5), (31, 10), (30, 18), (28, 27), (26, 31), (24, 27), (23, 18), (23, 10)], y, (26, 8, 25, 24))
        c.rect(25, 5 + y, 29, 6 + y, MAG[2]); c.rect(25, 6 + y, 29, 6 + y, MAG[1])
    elif view == "N":
        hair_cap(c, 28.5, 13.5, y)
        c.line(20, 15 + y, 20, 21 + y, H[1]); c.line(36, 15 + y, 36, 21 + y, H[0])
        tufts(c, [(19, 10, -1, -1), (37, 10, 1, -1)], y)
        ponytail(c, [(25, 5), (32, 5), (33, 10), (32, 19), (30, 28), (28, 32), (26, 28), (24, 19), (24, 10)], y, (27, 8, 27, 26))
        c.rect(26, 5 + y, 31, 6 + y, MAG[2]); c.rect(26, 6 + y, 31, 6 + y, MAG[1]); c.px(28, 5 + y, MAG[3])


def texture(c, bob):
    """Painterly speckle like the other heroes: some mid-tone pixels step one shade."""
    swaps = {}
    for ramp in (HAIR, PLUM):
        for i in range(2, len(ramp) - 1):
            swaps[ramp[i]] = (ramp[i - 1], ramp[i + 1])
    for yy in range(c.h):
        for xx in range(c.w):
            col = c.p[yy][xx]
            if col not in swaps:
                continue
            h = ((xx * 73856093) ^ ((yy - bob) * 19349663)) & 1023
            if h < 80:
                c.p[yy][xx] = swaps[col][0]
            elif h > 985:
                c.p[yy][xx] = swaps[col][1]


def tufts(c, pts, y):
    """Short spiky strands sticking out of the hair outline."""
    for (x, yy, dx, dy) in pts:
        c.px(x, yy + y, HAIR[0]); c.px(x + dx, yy + dy + y, HAIR[0])


# arms: (shoulder, hand) for back and front arm; blades: tip offsets from the hand
POSES = {
    "S": dict(back=((33, 25), (35, 31)), front=((23, 25), (21, 31)), bt=(6, 9), ft=(-6, 9)),
    "SE": dict(back=((32, 25), (34, 30)), front=((24, 25), (22, 31)), bt=(7, 8), ft=(-4, 10)),
    "E": dict(back=((26, 26), (24, 31)), front=((29, 25), (31, 31)), bt=(-6, 8), ft=(9, 6)),
    "NE": dict(back=((32, 25), (34, 30)), front=((24, 25), (22, 30)), bt=(6, 8), ft=(-6, 8)),
    "N": dict(back=((23, 25), (21, 31)), front=((33, 25), (35, 31)), bt=(-6, 9), ft=(6, 9)),
}


def figure(view, walk=None, act=None):
    """act: None (idle/run), ('slash', k) with k in 0..1, or 'dash'."""
    c = Cel(56, 48)
    bob = 0
    if walk is not None:
        bob = 1 if round(abs(math.sin(walk)) * 2) == 0 else 0
    s = math.sin(walk) if walk is not None else 0.0
    sw = round(2 * s)
    P = POSES[view]
    (bs, bh), (fs, fh) = P["back"], P["front"]
    bh = (bh[0], bh[1] - sw + bob); fh = (fh[0], fh[1] + sw + bob)
    bs = (bs[0], bs[1] + bob); fs = (fs[0], fs[1] + bob)
    bt, ft = P["bt"], P["ft"]
    flutter = 0 if walk is None else (1 if s > 0 else -1)
    slash_arc = None
    if act and act[0] == "slash" and view == "E":
        k = act[1]
        # front arm sweeps from raised-back to thrust-forward; the blade tip draws an arc
        a0, a1 = math.radians(-120), math.radians(30)
        a = a0 + (a1 - a0) * k
        fh = (round(fs[0] + 5 * math.cos(a) + 2), round(fs[1] + 5 * math.sin(a) + 2))
        ft = (round(13 * math.cos(a)), round(13 * math.sin(a)))
        bh = (bh[0] - 1, bh[1] - 1); bt = (-6, 3)
        if k > .3:
            slash_arc = (fs[0] + 2, fs[1] + 2, 14, a0 + .3, a)
        flutter = 2
    if act == "dash" and view == "E":
        bh = (22, 30); bt = (-9, 2)
        fh = (31, 30); ft = (-8, 3)
        flutter = 2
    if view in ("N", "NE"):
        legs(c, view, walk)
        blade(c, *fh, fh[0] + ft[0], fh[1] + ft[1], near=False)
        torso(c, view, bob)
        scarf(c, view, bob, flutter)
        arm(c, *bs, *bh, near=True); blade(c, *bh, bh[0] + bt[0], bh[1] + bt[1], near=True)
        head(c, view, bob)
        texture(c, bob)
        arm(c, *fs, *fh, near=True)
    else:
        if view == "E":
            blade(c, *bh, bh[0] + bt[0], bh[1] + bt[1], near=False)
            arm(c, *bs, *bh, near=False)
        legs(c, view, walk)
        torso(c, view, bob)
        if view != "E":
            arm(c, *bs, *bh, near=view == "S")
            blade(c, *bh, bh[0] + bt[0], bh[1] + bt[1], near=view == "S")
        head(c, view, bob)
        texture(c, bob)
        scarf(c, view, bob, flutter)
        arm(c, *fs, *fh, near=True)
        blade(c, *fh, fh[0] + ft[0], fh[1] + ft[1], near=True)
    if slash_arc:
        cx, cy, r, a0, a1 = slash_arc
        n = 18
        for i in range(n + 1):
            a = a0 + (a1 - a0) * i / n
            for rr, col in ((r + 1, MAG[4]), (r, MAG[3]), (r - 1, MAG[2])):
                if i < n * .35 and rr != r:
                    continue
                c.px(round(cx + rr * math.cos(a)), round(cy + rr * math.sin(a)), col)
    return c


def concept(path):
    """Concept board: S, SE, E, NE, N idle, then E slash and E dash, at 1x and 6x."""
    cells = [figure(v).image() for v in ("S", "SE", "E", "NE", "N")]
    cells.append(figure("E", act=("slash", .85)).image())
    cells.append(figure("E", walk=1.2, act="dash").image())
    k = 6
    W = 56 * k * len(cells)
    board = Image.new("RGBA", (W, 48 * k), (70, 74, 84, 255))
    for i, im in enumerate(cells):
        board.alpha_composite(im.resize((56 * k, 48 * k), Image.NEAREST), (i * 56 * k, 0))
    board.save(path)


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--concept":
        concept(sys.argv[2])
        print("wrote", sys.argv[2])
