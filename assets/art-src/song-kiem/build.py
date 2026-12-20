"""Song Kiếm (female dual-blade assassin) sprite builder for Tank Rush.

Deterministic, pure Pillow. Proportions follow Nam/Nu/Lao Thu (hair top y~5, head ~19x17,
chin y~23, torso y 24..35, legs y 35..46). Base palette: black hair, azure cloth mask over the mouth
whose tails stream behind her, navy outfit, steel blades. The "red" palette (white hair, crimson) is kept
for a later skin.

    python3 assets/art-src/song-kiem/build.py --concept /path/concept.png
"""
import math
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SPRITES = ROOT / "assets" / "sprites"


def hx(s):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)


PALETTES = {
    # base hero: black hair with a blue sheen, navy outfit, azure mouth mask and trims
    "base": dict(
        HAIR=("#0b0b14", "#171a2a", "#232840", "#323c60", "#48598a", "#7a91c2"),
        SKIN=("#7a4652", "#d49a8c", "#f0c6ad", "#fde7d2"),
        OUT=("#0a0f22", "#142048", "#1e346e", "#2b4c9c", "#4069c6"),
        ACC=("#0b2850", "#13589c", "#2a8ae0", "#5cb6ff", "#bfe6ff"),
        STEEL=("#23253a", "#4b5170", "#8a93b0", "#cfd6e8", "#ffffff"),
        BOOT=("#0a0c16", "#171c30", "#283050"),
        EYE_D="#141a30",
    ),
    # future skin: white hair, crimson mask and trims, black outfit
    "red": dict(
        HAIR=("#2b2840", "#55536e", "#85849e", "#b6b6cc", "#e4e5f2", "#ffffff"),
        SKIN=("#7a4652", "#d49a8c", "#f0c6ad", "#fde7d2"),
        OUT=("#100a10", "#20141c", "#33202c", "#4a2e3c", "#64404f"),
        ACC=("#3d0a10", "#7a1422", "#c02838", "#f0505a", "#ffaaa8"),
        STEEL=("#23253a", "#4b5170", "#8a93b0", "#cfd6e8", "#ffffff"),
        BOOT=("#140c10", "#281a20", "#42303a"),
        EYE_D="#1c1424",
    ),
}


def use_palette(name):
    """Rebind the module-level ramps the drawing code reads."""
    pal = PALETTES[name]
    g = globals()
    for k, v in pal.items():
        g[k] = [hx(x) for x in v] if isinstance(v, tuple) else hx(v)
    g["EYE_I"] = g["ACC"][3]


use_palette("base")


class Cel:
    """Pixel grid. Drawing coordinates are body coordinates (56x48 cell, feet at 28,46);
    (ox, oy) shifts them into a bigger action cell."""

    def __init__(self, w, h, ox=0, oy=0):
        self.w, self.h, self.ox, self.oy = w, h, ox, oy
        self.p = [[None] * w for _ in range(h)]

    def px(self, x, y, c):
        x, y = int(x) + self.ox, int(y) + self.oy
        if 0 <= x < self.w and 0 <= y < self.h:
            self.p[y][x] = c

    def get(self, x, y):
        x, y = int(x) + self.ox, int(y) + self.oy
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
            c.rect(x0, top, x0 + 2, foot - 3, OUT[0])
            c.rect(x0 + (1 if i == 0 else 0), top, x0 + (1 if i == 0 else 1), foot - 4, OUT[2])
            c.px(x0 + 1, top + 3, OUT[3]); c.px(x0 + 1, top + 5, OUT[1])          # leg wraps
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
        c.rect(x0, top, x0 + 2, foot - 3, OUT[0])
        c.rect(x0 + 1, top, x0 + 1, foot - 4, OUT[1] if far else OUT[2])
        c.px(x0 + 1, top + 3, OUT[2] if far else OUT[3])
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
    c.rect(x0, 24 + y, x1, 31 + y, OUT[0])
    c.px(x0, 24 + y, None); c.px(x1, 24 + y, None)
    c.rect(x0 + 1, 25 + y, x1 - 1, 30 + y, OUT[2])
    c.rect(x0 + 1, 25 + y, x0 + 2, 28 + y, OUT[3]); c.px(x0 + 1, 25 + y, OUT[4])
    c.rect(x1 - 1, 25 + y, x1 - 1, 30 + y, OUT[1])
    # magenta sash at the waist, knot on the side
    c.rect(x0 + 1, 31 + y, x1 - 1, 32 + y, ACC[2]); c.rect(x0 + 1, 31 + y, x1 - 1, 31 + y, ACC[3])
    c.px(x0, 31 + y, ACC[1]); c.px(x1, 31 + y, ACC[1])
    # short split skirt / tabard over the legs
    c.rect(x0, 33 + y, x1, 36 + y, OUT[0])
    c.rect(x0 + 1, 33 + y, x1 - 1, 35 + y, OUT[1])
    if view in ("S", "N"):
        c.rect(28, 33 + y, 28, 36 + y, OUT[0])            # split
        c.px(25, 33 + y, OUT[2]); c.px(31, 33 + y, OUT[2])
    else:
        c.px(x0 + 2, 33 + y, OUT[2])
    if view == "S":
        c.line(28, 25 + y, 28, 30 + y, OUT[1])            # wrap seam
        c.px(27, 26 + y, OUT[3])
    c.rect(26, 23 + y, 30, 23 + y, SKIN[1]) if view in ("S", "N") else c.rect(x0 + 3, 23 + y, x0 + 5, 23 + y, SKIN[1])


def collar(c, view, bob):
    """High navy collar with an azure trim (the mask tails are her flowing element)."""
    y = bob
    if view in ("S", "N"):
        x0, x1 = 24, 32
    else:
        x0 = 25 if view == "E" else 24
        x1 = x0 + 7
    c.rect(x0, 22 + y, x1, 24 + y, OUT[0])
    c.rect(x0 + 1, 22 + y, x1 - 1, 23 + y, OUT[2]); c.rect(x0 + 1, 22 + y, x1 - 3, 22 + y, OUT[3])
    c.rect(x0 + 1, 24 + y, x1 - 1, 24 + y, ACC[1])
    if view == "S":
        c.px(28, 23 + y, ACC[2]); c.px(28, 24 + y, ACC[3])
    elif view in ("SE", "E"):
        c.px(x1 - 2, 23 + y, ACC[2]); c.px(x1 - 2, 24 + y, ACC[3])


def tail(c, pts, y):
    """One mask tail: a 2 px ribbon along pts, lit along its top edge."""
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        c.line(x0, y0 + y, x1, y1 + y, ACC[0], w=2.4)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        c.line(x0, y0 + y, x1, y1 + y, ACC[2])
    x0, y0 = pts[0]
    c.px(x0, y0 + y, ACC[3])


def band(c, x0, x1, y):
    """Cloth mask over the lower face (nose down), rows 20..22."""
    c.rect(x0, 20 + y, x1, 22 + y, ACC[1])
    c.rect(x0 + 1, 20 + y, x1 - 1, 21 + y, ACC[2])
    c.rect(x0 + 1, 20 + y, x1 - 1, 20 + y, ACC[3])
    c.px(x0 + 2, 20 + y, ACC[4]); c.px(x0 + 3, 20 + y, ACC[4])
    c.px(x0, 22 + y, ACC[0]); c.px(x1, 22 + y, ACC[0])


def strap(c, x0, x1, y):
    """The mask's tie seen from behind: one row across the back of the head."""
    c.rect(x0, 20 + y, x1, 20 + y, ACC[1])
    c.rect(x0 + 1, 20 + y, x1 - 1, 20 + y, ACC[2])


def knot(c, x, y):
    c.rect(x - 1, 19 + y, x + 1, 21 + y, ACC[0])
    c.px(x, 19 + y, ACC[3]); c.px(x, 20 + y, ACC[2])


def eye(c, x, y, iris_left=True):
    c.rect(x, y, x + 1, y, EYE_D)
    c.px(x, y + 1, EYE_I if iris_left else EYE_D)
    c.px(x + 1, y + 1, EYE_D if iris_left else EYE_I)


def mask_back(c, view, bob, f):
    """Mask tails seen behind the body: drawn before everything else."""
    y = bob
    if view == "S":
        tail(c, [(36, 21), (39, 23 + f), (42, 27 + f), (43, 31 + 2 * f)], y)
        tail(c, [(36, 22), (38, 26), (39, 31 + f), (38, 34 + f)], y)
    elif view == "SE":
        tail(c, [(22, 21), (18, 22 - f), (14, 24 - f), (11, 27)], y)
        tail(c, [(22, 22), (19, 26), (17, 30 + f), (17, 34 + f)], y)


def facemask(c, view, bob, f):
    """Eyes, brows, the mask, its knot and the tails seen in front of the head."""
    y = bob
    H = HAIR
    if view == "S":
        eye(c, 24, 17 + y, True); eye(c, 31, 17 + y, False)
        c.rect(24, 16 + y, 25, 16 + y, H[1]); c.rect(31, 16 + y, 32, 16 + y, H[1])
        band(c, 22, 34, y)
    elif view == "SE":
        eye(c, 26, 17 + y, True); eye(c, 32, 17 + y, False)
        c.rect(26, 16 + y, 27, 16 + y, H[1]); c.rect(32, 16 + y, 33, 16 + y, H[1])
        band(c, 24, 36, y)
    elif view == "E":
        eye(c, 33, 17 + y, False)
        c.rect(33, 16 + y, 35, 16 + y, H[1])
        band(c, 29, 36, y); c.px(37, 21 + y, ACC[1])
        knot(c, 27, y)
        tail(c, [(26, 20), (22, 19 - f), (17, 20 - f), (13, 18 - 2 * f)], y)
        tail(c, [(26, 21), (22, 23), (18, 25 + f), (14, 25 + 2 * f)], y)
    elif view == "NE":
        strap(c, 20, 35, y)
        c.rect(34, 20 + y, 36, 22 + y, ACC[1]); c.px(35, 20 + y, ACC[2])
        knot(c, 25, y)
        tail(c, [(25, 21), (23, 25), (20, 29 + f), (18, 32 + f)], y)
        tail(c, [(26, 21), (27, 26), (27, 30 + f), (29, 33 + f)], y)
    elif view == "N":
        strap(c, 20, 36, y)
        knot(c, 28, y)
        tail(c, [(27, 21), (25, 25), (23, 29 + f), (22, 33 + f)], y)
        tail(c, [(29, 21), (31, 25), (33, 29 - f), (34, 33 - f)], y)


def blade(c, hx_, hy, tx, ty, near=True):
    """Short straight blade from the hand (hx_,hy) to the tip (tx,ty), magenta guard at the hand."""
    c.line(hx_, hy, tx, ty, STEEL[0], w=2.6)
    c.line(hx_, hy, tx, ty, STEEL[3] if near else STEEL[2])
    # bright edge along the first two thirds
    ex, ey = hx_ + (tx - hx_) * .65, hy + (ty - hy) * .65
    c.line(hx_ + (tx - hx_) * .2, hy + (ty - hy) * .2, ex, ey, STEEL[4] if near else STEEL[3])
    c.px(round(tx), round(ty), STEEL[2])
    gx, gy = hx_ + (tx - hx_) * .12, hy + (ty - hy) * .12
    c.ell(gx + .5, gy + .5, 1.6, 1.6, ACC[1]); c.px(round(gx), round(gy), ACC[3])


def arm(c, sx, sy, hx_, hy, near=True):
    c.line(sx, sy, hx_, hy, OUT[0], w=3.0)
    c.line(sx, sy, hx_, hy, OUT[3] if near else OUT[1], w=1.2)
    gx, gy = sx + (hx_ - sx) * .65, sy + (hy - sy) * .65            # silver bracer
    c.px(round(gx), round(gy), STEEL[3] if near else STEEL[2])
    c.ell(hx_ + .5, hy + .5, 1.4, 1.4, OUT[0])
    c.px(hx_, hy, SKIN[2] if near else SKIN[1])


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


def head(c, view, bob):
    y = bob
    H = HAIR
    if view == "S":
        # high ponytail: tied at the crown, the long tail falls behind the left shoulder
        ponytail(c, [(18, 7), (21, 5), (22, 12), (21, 20), (19, 28), (16, 31), (14, 27), (15, 18), (16, 11)], y, (17, 12, 16, 24))
        hair_cap(c, 28.5, 13.5, y)
        c.rect(27, 4 + y, 30, 5 + y, H[0]); c.px(28, 4 + y, H[3]); c.px(29, 5 + y, ACC[3]); c.px(28, 5 + y, ACC[2])  # knot + tie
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
    elif view == "SE":
        ponytail(c, [(20, 6), (17, 7), (14, 12), (13, 20), (14, 28), (17, 30), (18, 24), (18, 15), (21, 9)], y, (16, 10, 15, 22))
        hair_cap(c, 28.5, 13.5, y)
        c.rect(25, 4 + y, 28, 5 + y, H[0]); c.px(26, 4 + y, H[3]); c.px(25, 5 + y, ACC[2]); c.px(26, 5 + y, ACC[3])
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
    elif view == "E":
        ponytail(c, [(22, 5), (17, 6), (12, 9), (9, 15), (9, 22), (12, 25), (13, 19), (16, 13), (21, 10)], y, (16, 8, 11, 18))
        hair_cap(c, 27.5, 13.5, y, rx=9.2)
        c.rect(21, 5 + y, 23, 6 + y, H[0]); c.px(22, 5 + y, H[3]); c.px(21, 7 + y, ACC[2]); c.px(22, 7 + y, ACC[3])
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
    elif view == "NE":
        hair_cap(c, 28.5, 13.5, y)
        c.ell(35.4, 18.4 + y, 1.6, 3, SKIN[2])
        c.line(34, 14 + y, 34, 19 + y, H[1])
        tufts(c, [(19, 10, -1, -1), (37, 10, 1, -1)], y)
        ponytail(c, [(24, 5), (30, 5), (31, 10), (30, 18), (28, 27), (26, 31), (24, 27), (23, 18), (23, 10)], y, (26, 8, 25, 24))
        c.rect(25, 5 + y, 29, 6 + y, ACC[2]); c.rect(25, 6 + y, 29, 6 + y, ACC[1])
    elif view == "N":
        hair_cap(c, 28.5, 13.5, y)
        c.line(20, 15 + y, 20, 21 + y, H[1]); c.line(36, 15 + y, 36, 21 + y, H[0])
        tufts(c, [(19, 10, -1, -1), (37, 10, 1, -1)], y)
        ponytail(c, [(25, 5), (32, 5), (33, 10), (32, 19), (30, 28), (28, 32), (26, 28), (24, 19), (24, 10)], y, (27, 8, 27, 26))
        c.rect(26, 5 + y, 31, 6 + y, ACC[2]); c.rect(26, 6 + y, 31, 6 + y, ACC[1]); c.px(28, 5 + y, ACC[3])


def texture(c, bob):
    """Painterly speckle like the other heroes: some mid-tone pixels step one shade."""
    swaps = {}
    for ramp in (HAIR, OUT):
        for i in range(2, len(ramp) - 1):
            swaps[ramp[i]] = (ramp[i - 1], ramp[i + 1])
    for yy in range(c.h):
        for xx in range(c.w):
            col = c.p[yy][xx]
            if col not in swaps:
                continue
            h = (((xx - c.ox) * 73856093) ^ ((yy - c.oy - bob) * 19349663)) & 1023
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


FACING = {"E": 0, "SE": 45, "S": 90, "NE": -45, "N": -90}


def ray(o, a, r, sq=.8):
    """Point at distance r from o along screen angle a (radians), y squashed for the top-down view."""
    return (o[0] + r * math.cos(a), o[1] + r * sq * math.sin(a))


def trail(c, o, r, a0, a1, sq=.8):
    """Slash arc: bright leading edge, thinner tail end."""
    n = max(8, int(abs(a1 - a0) * r))
    for i in range(n + 1):
        t = i / n
        a = a0 + (a1 - a0) * t
        for rr, col in ((r + 1, ACC[4]), (r, ACC[3]), (r - 1, ACC[2])):
            if t < .4 and rr != r:
                continue
            x, y = ray(o, a, rr, sq)
            c.px(round(x), round(y), col)


def figure(view, walk=None, act=None, cell=(56, 48, 0, 0)):
    """act: None (idle/run), ('slash', hand, k) with hand 'front'/'back' and k in 0..1,
    'spin' (both blades out), or 'dash' (blades trailing)."""
    c = Cel(*cell)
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
    face = math.radians(FACING[view])
    strike = None      # (shoulder, hand, tip, arc) drawn apart from the body
    if act and act[0] == "slash":
        _, hand, k = act
        sh = fs if hand == "front" else bs
        # front hand sweeps one way across the facing direction, back hand the other way
        sign = 1 if hand == "front" else -1
        if view in ("N", "NE"):
            sign = -sign
        a0, a1 = face - sign * math.radians(95), face + sign * math.radians(65)
        a = a0 + (a1 - a0) * k
        hp = ray(sh, a, 6); tp = ray(hp, a, 12)
        arc = (sh, 16, a0 + sign * .35, a) if k > .3 else None
        strike = (sh, (round(hp[0]), round(hp[1])), (round(tp[0]), round(tp[1])), arc)
        flutter = 2
    if act == "spin":
        # arms thrown out to both sides, blades level
        out = {"S": (1, 0), "N": (1, 0), "SE": (1, -.2), "NE": (1, .2), "E": (.35, .5)}[view]
        fh = (fs[0] + (-5 if fs[0] < 28 else 5), fs[1] + 2); bh = (bs[0] + (-5 if bs[0] < 28 else 5), bs[1] + 2)
        ft = ((-10 if fs[0] < 28 else 10) * out[0], 10 * out[1]); bt = ((-10 if bs[0] < 28 else 10) * out[0], -10 * out[1])
        flutter = 2
    if act == "dash":
        trailing = face + math.pi
        lo = {"S": 30, "SE": 30, "E": 18, "NE": 30, "N": 30}[view]
        fh = (fh[0], fh[1] - 1); bh = (bh[0], bh[1] - 1)
        ft = tuple(round(v) for v in ray((0, 0), trailing - math.radians(lo), 9, 1))
        bt = tuple(round(v) for v in ray((0, 0), trailing + math.radians(lo), 9, 1))
        if view == "E":
            bh = (22, 30); bt = (-9, 2); fh = (31, 30); ft = (-8, 3)
        flutter = 2

    def draw_strike():
        sh, hp, tp, arc = strike
        if arc:
            trail(c, *arc)
        arm(c, *sh, *hp, near=True)
        blade(c, *hp, *tp, near=True)

    behind = strike and view in ("N", "NE")
    in_front = strike and not behind
    striking_front = strike and act[1] == "front"
    striking_back = strike and act[1] == "back"
    if behind:
        draw_strike()
    mask_back(c, view, bob, flutter)
    if view in ("N", "NE"):
        legs(c, view, walk)
        if not striking_front:
            blade(c, *fh, fh[0] + ft[0], fh[1] + ft[1], near=False)
        torso(c, view, bob)
        collar(c, view, bob)
        if not striking_back:
            arm(c, *bs, *bh, near=True); blade(c, *bh, bh[0] + bt[0], bh[1] + bt[1], near=True)
        head(c, view, bob)
        texture(c, bob)
        facemask(c, view, bob, flutter)
        if not striking_front:
            arm(c, *fs, *fh, near=True)
    else:
        if view == "E" and not striking_back:
            blade(c, *bh, bh[0] + bt[0], bh[1] + bt[1], near=False)
            arm(c, *bs, *bh, near=False)
        legs(c, view, walk)
        torso(c, view, bob)
        if view != "E" and not striking_back:
            arm(c, *bs, *bh, near=view == "S")
            blade(c, *bh, bh[0] + bt[0], bh[1] + bt[1], near=view == "S")
        collar(c, view, bob)
        head(c, view, bob)
        texture(c, bob)
        facemask(c, view, bob, flutter)
        if not striking_front:
            arm(c, *fs, *fh, near=True)
            blade(c, *fh, fh[0] + ft[0], fh[1] + ft[1], near=True)
    if in_front:
        draw_strike()
    return c


def concept(path, palettes=("base", "red")):
    """Concept board: S, SE, E, NE, N idle, then E slash and E dash at 6x, one row per palette."""
    k = 6
    rows = []
    for name in palettes:
        use_palette(name)
        cells = [figure(v).image() for v in ("S", "SE", "E", "NE", "N")]
        cells.append(figure("E", act=("slash", "front", .85)).image())
        cells.append(figure("E", walk=1.2, act="dash").image())
        rows.append(cells)
    use_palette("base")
    board = Image.new("RGBA", (56 * k * 7, 48 * k * len(rows)), (70, 74, 84, 255))
    for r, cells in enumerate(rows):
        for i, im in enumerate(cells):
            board.alpha_composite(im.resize((56 * k, 48 * k), Image.NEAREST), (i * 56 * k, r * 48 * k))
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
