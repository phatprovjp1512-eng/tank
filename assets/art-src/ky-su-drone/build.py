#!/usr/bin/env python3
"""Kỹ Sư Drone (female drone engineer) sprite sheets for Tank Rush, drawn pixel by pixel in code.

Run from the repo root:  python3 assets/art-src/ky-su-drone/build.py [--preview DIR]
Writes assets/sprites/ky-su-drone-*.png in the game's sheet format (see
.claude/skills/tank-rush-character-art/SKILL.md). Deterministic: no randomness.
Method follows the pixel-art-studio skill: hue-shifted ramps, material-coloured outlines,
light from the top left, shared landmark rows across directions, binary alpha.
"""
import math, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "assets" / "sprites"

def hx(s):
    s = s.lstrip("#"); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)

# Hue-shifted ramps, dark -> light (shadows lean cool/purple, lights lean warm).
HAIR = [hx(c) for c in ("#2e1420", "#5c1f2c", "#8f3331", "#bf5236", "#e07a45", "#f5ad6a")]
SKIN = [hx(c) for c in ("#7a4652", "#d49a8c", "#f0c6ad", "#fde7d2")]
JACK = [hx(c) for c in ("#40192a", "#83301f", "#c35422", "#e97b2e", "#f8a94f", "#ffd98f")]
TEAL = [hx(c) for c in ("#10222e", "#17404a", "#1f6366", "#2f8f86", "#62c8b0")]
GREY = [hx(c) for c in ("#1b1828", "#2d2c42", "#474b66", "#6d7590", "#a7b1c6")]
BOOT = [hx(c) for c in ("#1f121b", "#3a2128", "#5c3637")]
LENS = [hx(c) for c in ("#162f52", "#2a63a0", "#4fa8e0", "#bdeeff")]
ZAP = [hx(c) for c in ("#173a74", "#2a7fe0", "#5fd2ff", "#c9f7ff", "#ffffff")]
EYE_D, EYE_I, WHITE = hx("#1c1830"), hx("#2f8f86"), hx("#ffffff")
BLUSH, MOUTH = hx("#f29a92"), hx("#b85a62")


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
            yc = y + .5; xs = []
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

    def blob(self, cx, cy, rx, ry, ramp, light=(-1, -1)):
        """Round volume: outline in ramp[0], body ramp[1..], lit toward the top left."""
        self.ell(cx, cy, rx, ry, ramp[0])
        self.ell(cx, cy, rx - 1, ry - 1, ramp[1])
        self.ell(cx + light[0] * .8, cy + light[1] * .8, rx - 1.6, ry - 1.6, ramp[2], only="opaque")
        if len(ramp) > 3:
            self.ell(cx + light[0] * 2, cy + light[1] * 2, max(1, rx - 4), max(1, ry - 4), ramp[3], only="opaque")

    def paste(self, other, dx=0, dy=0):
        for y in range(other.h):
            for x in range(other.w):
                c = other.p[y][x]
                if c is not None:
                    self.px(x + dx, y + dy, c)

    def image(self):
        im = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        for y in range(self.h):
            for x in range(self.w):
                if self.p[y][x] is not None:
                    im.putpixel((x, y), self.p[y][x])
        return im


# ---------------------------------------------------------------- body parts
# Views drawn: S, SE, E, NE, N. West-side views are mirrors.

def legs(c, view, walk, bob):
    """walk = phase in radians or None; feet rest on y=46."""
    s = math.sin(walk) if walk is not None else 0.0
    cs = math.cos(walk) if walk is not None else 0.0
    if view in ("S", "N"):
        lifts = (max(0, round(s * 2)), max(0, round(-s * 2)))
        for i, (x0, lift) in enumerate(((23, lifts[0]), (30, lifts[1]))):
            top = 40 + bob
            foot = 46 - lift
            c.rect(x0, top, x0 + 3, foot - 3, TEAL[1])
            c.rect(x0 + (0 if i == 0 else 1), top, x0 + (2 if i == 0 else 3), foot - 4, TEAL[2])
            c.rect(x0, foot - 3, x0 + 3, foot, BOOT[1])
            c.rect(x0, foot - 3, x0 + 3, foot - 3, BOOT[2])
            c.rect(x0, foot, x0 + 3, foot, BOOT[0])
        return
    # side and diagonal views: legs swing along the facing
    amp = 3 if view == "E" else 2
    for far, ph in ((True, -1), (False, 1)):
        sx = round(amp * s * ph)
        lift = max(0, round(1.6 * cs * ph)) if walk is not None else 0
        x0 = 27 + sx + (-2 if far else 1)
        if view in ("NE",):
            x0 = 26 + sx + (2 if far else -1)
        top, foot = 40 + bob, 46 - lift
        pal = (TEAL[0], TEAL[1]) if far else (TEAL[1], TEAL[2])
        c.rect(x0, top, x0 + 3, foot - 3, pal[0])
        c.rect(x0 + 1, top, x0 + 2, foot - 4, pal[1])
        toe = 1 if view in ("E", "SE") else (0 if view == "NE" else 0)
        c.rect(x0, foot - 3, x0 + 3 + toe, foot, BOOT[0] if far else BOOT[1])
        c.rect(x0, foot - 3, x0 + 3, foot - 3, BOOT[1] if far else BOOT[2])
        c.rect(x0, foot, x0 + 3 + toe, foot, BOOT[0])


def backpack(c, view, bob):
    y = bob
    if view == "N":
        c.rect(23, 30 + y, 33, 38 + y, GREY[0])
        c.rect(24, 31 + y, 32, 37 + y, GREY[2])
        c.rect(24, 31 + y, 31, 31 + y, GREY[3])
        c.rect(26, 33 + y, 30, 35 + y, GREY[1])
        c.px(28, 34 + y, ZAP[2]); c.px(29, 34 + y, ZAP[3])
        c.rect(24, 37 + y, 32, 37 + y, GREY[1])
    elif view == "NE":
        c.rect(22, 29 + y, 31, 38 + y, GREY[0])
        c.rect(23, 30 + y, 30, 37 + y, GREY[2])
        c.rect(23, 30 + y, 29, 31 + y, GREY[3])
        c.px(26, 34 + y, ZAP[2]); c.px(27, 34 + y, ZAP[3])
    elif view == "E":
        c.rect(20, 29 + y, 25, 37 + y, GREY[0])
        c.rect(21, 30 + y, 24, 36 + y, GREY[2])
        c.rect(21, 30 + y, 23, 31 + y, GREY[3])
        c.px(22, 34 + y, ZAP[2])
    elif view == "SE":
        c.rect(19, 30 + y, 22, 37 + y, GREY[0])
        c.rect(20, 31 + y, 21, 36 + y, GREY[2])


def torso(c, view, bob):
    y = bob
    if view == "S":
        c.rect(22, 28 + y, 34, 39 + y, JACK[0])
        c.rect(23, 28 + y, 33, 38 + y, JACK[2])
        c.rect(23, 29 + y, 26, 34 + y, JACK[3])
        c.rect(31, 29 + y, 33, 38 + y, JACK[1])
        c.rect(23, 28 + y, 23, 28 + y, JACK[3]); c.px(24, 29 + y, JACK[4])
        # collar, neck, zipper, pocket, straps
        c.rect(26, 27 + y, 30, 27 + y, SKIN[1])
        c.rect(25, 28 + y, 31, 28 + y, GREY[3]); c.px(28, 28 + y, SKIN[2])
        c.line(28, 29 + y, 28, 35 + y, GREY[2])
        c.rect(30, 31 + y, 32, 32 + y, GREY[2]); c.rect(30, 31 + y, 32, 31 + y, GREY[3])
        c.line(24, 29 + y, 24, 33 + y, GREY[1]); c.line(32, 29 + y, 32, 30 + y, GREY[1])
        # belt + pouch + hem
        c.rect(22, 36 + y, 34, 37 + y, BOOT[1]); c.rect(22, 36 + y, 34, 36 + y, BOOT[2])
        c.px(28, 36 + y, GREY[4]); c.px(28, 37 + y, GREY[3])
        c.rect(23, 37 + y, 25, 39 + y, GREY[2]); c.rect(23, 37 + y, 25, 37 + y, GREY[3])
        c.rect(26, 38 + y, 33, 39 + y, JACK[1]); c.rect(22, 39 + y, 34, 39 + y, JACK[0])
    elif view == "N":
        c.rect(22, 28 + y, 34, 39 + y, JACK[0])
        c.rect(23, 28 + y, 33, 38 + y, JACK[2])
        c.rect(23, 28 + y, 25, 34 + y, JACK[3])
        c.rect(32, 29 + y, 33, 38 + y, JACK[1])
        c.rect(26, 27 + y, 30, 27 + y, SKIN[1])
        c.rect(22, 36 + y, 34, 37 + y, BOOT[1]); c.rect(22, 36 + y, 34, 36 + y, BOOT[2])
        c.rect(22, 38 + y, 34, 39 + y, JACK[1]); c.rect(22, 39 + y, 34, 39 + y, JACK[0])
        c.line(24, 29 + y, 24, 31 + y, GREY[1]); c.line(32, 29 + y, 32, 31 + y, GREY[1])
    elif view in ("E", "SE", "NE"):
        x0, x1 = (24, 33) if view == "E" else (23, 34)
        c.rect(x0, 28 + y, x1, 39 + y, JACK[0])
        c.rect(x0 + 1, 28 + y, x1 - 1, 38 + y, JACK[2])
        c.rect(x0 + 1, 29 + y, x0 + 3, 34 + y, JACK[3])
        c.rect(x1 - 2, 29 + y, x1 - 1, 38 + y, JACK[1])
        c.rect(x0 + 3, 27 + y, x0 + 6, 27 + y, SKIN[1])
        if view != "NE":
            c.rect(x1 - 5, 28 + y, x1 - 1, 28 + y, GREY[3])
            c.line(x1 - 3, 29 + y, x1 - 3, 35 + y, GREY[2])
            if view == "SE":
                c.rect(x1 - 6, 31 + y, x1 - 5, 32 + y, GREY[2])
        c.rect(x0, 36 + y, x1, 37 + y, BOOT[1]); c.rect(x0, 36 + y, x1, 36 + y, BOOT[2])
        if view != "NE":
            c.px(x1 - 3, 36 + y, GREY[4])
        c.rect(x0 + 1, 37 + y, x0 + 3, 39 + y, GREY[2]); c.rect(x0 + 1, 37 + y, x0 + 3, 37 + y, GREY[3])
        c.rect(x0 + 4, 38 + y, x1, 39 + y, JACK[1]); c.rect(x0, 39 + y, x1, 39 + y, JACK[0])


def arm(c, sx, sy, hx_, hy, near=True, gauntlet=False):
    """Sleeve from shoulder (sx,sy) to hand (hx_,hy): outlined so it reads over the jacket."""
    c.line(sx, sy, hx_, hy, JACK[0], w=3.6)
    c.line(sx, sy, hx_, hy, JACK[3] if near else JACK[1], w=2.0)
    c.line(sx, sy, sx + (hx_ - sx) * .45, sy + (hy - sy) * .45, JACK[4] if near else JACK[2])
    cx, cy = sx + (hx_ - sx) * .78, sy + (hy - sy) * .78
    c.ell(cx + .5, cy + .5, 1.6, 1.3, GREY[3] if near else GREY[2])
    if gauntlet:
        c.ell(hx_ + .5, hy + .5, 2.7, 2.7, GREY[0])
        c.ell(hx_ + .5, hy + .5, 1.9, 1.9, GREY[2])
        c.px(hx_ - 1, hy - 1, GREY[4])
        c.px(hx_, hy, ZAP[2]); c.px(hx_ + 1, hy, ZAP[1])
    else:
        c.ell(hx_ + .5, hy + .5, 1.7, 1.7, GREY[0])
        c.px(hx_, hy, GREY[3] if near else GREY[2])


def strands(c, lines, y):
    """Hair texture: darker clumps and a few warm highlight strands."""
    for (x0, y0, x1, y1) in lines.get("dark", []):
        c.line(x0, y0 + y, x1, y1 + y, HAIR[1])
    for (x0, y0, x1, y1) in lines.get("light", []):
        c.line(x0, y0 + y, x1, y1 + y, HAIR[4])


def cowlick(c, x, y):
    c.px(x, 4 + y, HAIR[0]); c.px(x + 1, 3 + y, HAIR[0]); c.px(x + 2, 2 + y, HAIR[0]); c.px(x + 3, 2 + y, HAIR[0])
    c.px(x + 1, 4 + y, HAIR[3]); c.px(x + 2, 3 + y, HAIR[3]); c.px(x, 5 + y, HAIR[3])


def orb(c, x, y, r):
    if r <= 0:
        return
    c.ell(x + .5, y + .5, r + .6, r + .6, ZAP[0])
    c.ell(x + .5, y + .5, r, r, ZAP[1])
    c.ell(x + .3, y + .3, max(.8, r - .8), max(.8, r - .8), ZAP[2])
    c.ell(x + .1, y + .1, max(.6, r - 1.6), max(.6, r - 1.6), ZAP[3])
    c.px(x, y, ZAP[4])


def head(c, view, bob):
    y = bob
    H = HAIR
    if view == "S":
        # ponytail behind, sticking out to the right
        c.poly([(36, 8 + y), (41, 9 + y), (44, 14 + y), (43, 21 + y), (40, 25 + y), (39, 19 + y), (37, 13 + y)], H[0])
        c.poly([(37, 9 + y), (41, 10 + y), (43, 14 + y), (42, 20 + y), (40, 23 + y), (39, 18 + y), (37.5, 13 + y)], H[2])
        c.line(40, 11 + y, 42, 16 + y, H[3]); c.px(41, 19 + y, H[1])
        c.blob(28.5, 15.5 + y, 11.5, 10.8, H[0:1] + H[2:5])
        c.ell(28.5, 15.5 + y, 11.5, 10.8, H[0]); c.ell(28.5, 15.5 + y, 10.5, 9.8, H[2])
        c.ell(27.3, 14 + y, 8.8, 8, H[3], only="opaque")
        c.ell(25.5, 11 + y, 5, 3.2, H[4], only="opaque")
        c.px(23, 9 + y, H[5]); c.px(24, 9 + y, H[5]); c.px(26, 8 + y, H[5])
        strands(c, {"dark": [(21, 9, 18, 15), (35, 8, 38, 14), (31, 6, 33, 10), (24, 6, 22, 9)],
                    "light": [(29, 7, 31, 9), (20, 13, 20, 14)]}, y)
        cowlick(c, 28, y)
        # face
        c.ell(28.5, 21.8 + y, 7.2, 6.2, SKIN[2])
        c.ell(27.8, 21.2 + y, 6, 5.2, SKIN[3], only="opaque")
        c.rect(23, 27 + y, 34, 27 + y, None) if False else None
        # bangs: bottom row per x
        bottom = {21: 25, 22: 22, 23: 18, 24: 17, 25: 19, 26: 18, 27: 17, 28: 18, 29: 19, 30: 17, 31: 18, 32: 19, 33: 17, 34: 20, 35: 25, 36: 23}
        for x, b in bottom.items():
            for yy in range(14, b + 1):
                c.px(x, yy + y, H[2] if x not in (21, 35) else H[1])
            c.px(x, b + y, H[1])
        for x in (24, 27, 30, 33):
            c.px(x, 15 + y, H[3]); c.px(x, 16 + y, H[3])
        c.line(20, 16 + y, 20, 24 + y, H[1]); c.line(36, 16 + y, 36, 22 + y, H[0])
        # goggles on the forehead
        c.rect(18, 11 + y, 38, 12 + y, GREY[1]); c.rect(18, 11 + y, 38, 11 + y, GREY[2])
        for gx in (25, 32):
            c.ell(gx + .5, 12 + y, 3.1, 2.6, GREY[0])
            c.ell(gx + .5, 12 + y, 2.2, 1.7, LENS[1])
            c.px(gx, 12 + y, LENS[2]); c.px(gx - 1, 11 + y, LENS[3]); c.px(gx + 1, 13 + y, LENS[0])
        c.px(28, 12 + y, GREY[3]); c.px(29, 12 + y, GREY[3])
        # eyes, blush, mouth
        for ex in (24, 31):
            c.rect(ex, 20 + y, ex + 1, 20 + y, EYE_D)
            c.px(ex, 21 + y, EYE_D); c.px(ex + 1, 21 + y, EYE_I)
            c.rect(ex, 22 + y, ex + 1, 22 + y, EYE_I)
            c.px(ex + 1, 21 + y, WHITE) if ex == 24 else c.px(ex, 21 + y, WHITE)
        c.px(23, 24 + y, BLUSH); c.px(33, 24 + y, BLUSH)
        c.px(28, 25 + y, MOUTH)
        c.px(33, 26 + y, SKIN[1]); c.px(34, 25 + y, SKIN[1])
    elif view == "SE":
        c.poly([(19, 8 + y), (14, 10 + y), (12, 15 + y), (13, 22 + y), (16, 25 + y), (17, 19 + y), (19, 13 + y)], H[0])
        c.poly([(19, 9 + y), (15, 11 + y), (13, 15 + y), (14, 21 + y), (16, 23 + y), (17, 18 + y), (18.5, 13 + y)], H[2])
        c.line(15, 12 + y, 14, 17 + y, H[3])
        c.ell(28.5, 15.5 + y, 11.3, 10.8, H[0]); c.ell(28.5, 15.5 + y, 10.3, 9.8, H[2])
        c.ell(27, 14 + y, 8.6, 8, H[3], only="opaque")
        c.ell(25, 11 + y, 5, 3.2, H[4], only="opaque")
        c.px(22, 9 + y, H[5]); c.px(23, 9 + y, H[5]); c.px(25, 8 + y, H[5])
        strands(c, {"dark": [(20, 9, 18, 15), (35, 8, 38, 14), (31, 6, 33, 10)],
                    "light": [(28, 7, 30, 9)]}, y)
        cowlick(c, 28, y)
        c.ell(30.3, 21.8 + y, 6.8, 6.2, SKIN[2])
        c.ell(29.6, 21.2 + y, 5.6, 5.2, SKIN[3], only="opaque")
        bottom = {22: 26, 23: 24, 24: 21, 25: 18, 26: 17, 27: 19, 28: 18, 29: 17, 30: 18, 31: 19, 32: 17, 33: 18, 34: 19, 35: 17, 36: 22, 37: 21}
        for x, b in bottom.items():
            for yy in range(14, b + 1):
                c.px(x, yy + y, H[2] if x > 23 else H[1])
            c.px(x, b + y, H[1])
        for x in (26, 29, 32, 35):
            c.px(x, 15 + y, H[3])
        c.line(21, 15 + y, 21, 25 + y, H[0])
        c.rect(18, 11 + y, 39, 12 + y, GREY[1]); c.rect(18, 11 + y, 39, 11 + y, GREY[2])
        for gx, rx in ((27, 2.8), (34, 2.6)):
            c.ell(gx + .5, 12 + y, rx + .4, 2.6, GREY[0])
            c.ell(gx + .5, 12 + y, rx - .5, 1.7, LENS[1])
            c.px(gx, 12 + y, LENS[2]); c.px(gx - 1, 11 + y, LENS[3])
        for ex in (26, 32):
            c.rect(ex, 20 + y, ex + 1, 20 + y, EYE_D)
            c.px(ex, 21 + y, WHITE); c.px(ex + 1, 21 + y, EYE_I)
            c.rect(ex, 22 + y, ex + 1, 22 + y, EYE_I)
        c.px(25, 24 + y, BLUSH); c.px(35, 24 + y, BLUSH)
        c.px(31, 25 + y, MOUTH)
        c.px(36, 25 + y, SKIN[1]); c.px(35, 26 + y, SKIN[1])
    elif view == "E":
        c.poly([(20, 8 + y), (14, 9 + y), (11, 13 + y), (11, 20 + y), (14, 24 + y), (16, 18 + y), (19, 13 + y)], H[0])
        c.poly([(20, 9 + y), (15, 10 + y), (12, 13.5 + y), (12, 19 + y), (14, 22 + y), (15.5, 17 + y), (18.5, 13 + y)], H[2])
        c.line(14, 11 + y, 13, 16 + y, H[3]); c.px(19, 9 + y, JACK[3]); c.px(19, 10 + y, JACK[2])
        c.ell(27.5, 15.5 + y, 10.8, 10.8, H[0]); c.ell(27.5, 15.5 + y, 9.8, 9.8, H[2])
        c.ell(26.3, 14 + y, 8.2, 8, H[3], only="opaque")
        c.ell(24.5, 11 + y, 4.6, 3.2, H[4], only="opaque")
        c.px(22, 9 + y, H[5]); c.px(23, 9 + y, H[5])
        strands(c, {"dark": [(19, 10, 18, 16), (21, 15, 24, 21), (31, 6, 34, 10)],
                    "light": [(27, 7, 29, 9), (20, 17, 22, 19)]}, y)
        cowlick(c, 27, y)
        c.ell(32.3, 21.6 + y, 5.4, 6, SKIN[2])
        c.ell(31.8, 21 + y, 4.4, 5, SKIN[3], only="opaque")
        c.px(37, 22 + y, SKIN[2])
        bottom = {28: 26, 29: 22, 30: 18, 31: 17, 32: 19, 33: 17, 34: 18, 35: 17, 36: 19, 37: 18}
        for x, b in bottom.items():
            for yy in range(13, b + 1):
                c.px(x, yy + y, H[2] if x > 28 else H[1])
            c.px(x, b + y, H[1])
        c.px(31, 15 + y, H[3]); c.px(34, 15 + y, H[3])
        c.line(27, 16 + y, 27, 25 + y, H[0]); c.line(28, 18 + y, 28, 24 + y, H[1])
        c.rect(17, 11 + y, 37, 12 + y, GREY[1]); c.rect(17, 11 + y, 37, 11 + y, GREY[2])
        c.ell(34.5, 12 + y, 2.6, 2.6, GREY[0]); c.ell(34.5, 12 + y, 1.6, 1.7, LENS[1])
        c.px(34, 11 + y, LENS[3]); c.px(35, 12 + y, LENS[2])
        c.rect(34, 20 + y, 35, 20 + y, EYE_D)
        c.px(34, 21 + y, WHITE); c.px(35, 21 + y, EYE_I)
        c.rect(34, 22 + y, 35, 22 + y, EYE_I)
        c.px(36, 24 + y, BLUSH); c.px(36, 25 + y, MOUTH)
        c.px(35, 26 + y, SKIN[1])
    elif view == "NE":
        c.ell(28.5, 15.5 + y, 11.3, 10.8, H[0]); c.ell(28.5, 15.5 + y, 10.3, 9.8, H[2])
        c.ell(27.5, 14 + y, 8.6, 8, H[3], only="opaque")
        c.ell(26, 11 + y, 5, 3.2, H[4], only="opaque")
        c.ell(36.2, 22 + y, 1.9, 3.4, SKIN[2])
        c.px(36, 21 + y, SKIN[3]); c.px(37, 23 + y, BLUSH)
        c.line(34, 16 + y, 34, 25 + y, H[1])
        c.rect(17, 11 + y, 39, 12 + y, GREY[1]); c.rect(17, 11 + y, 39, 11 + y, GREY[2])
        c.ell(37, 12 + y, 1.8, 2.4, GREY[0]); c.px(37, 12 + y, LENS[2])
        strands(c, {"dark": [(20, 10, 19, 17), (33, 8, 36, 13), (22, 18, 21, 23)], "light": [(29, 7, 31, 9)]}, y)
        cowlick(c, 28, y)
        c.poly([(23, 7 + y), (30, 7 + y), (31, 13 + y), (30, 20 + y), (27, 28 + y), (25, 29 + y), (22, 22 + y), (21, 14 + y)], H[0])
        c.poly([(24, 8 + y), (29, 8 + y), (30, 13 + y), (29, 19 + y), (26.5, 26 + y), (25.5, 27 + y), (23, 21 + y), (22, 14 + y)], H[2])
        c.poly([(24, 9 + y), (26, 9 + y), (25, 16 + y), (24.5, 22 + y), (23, 18 + y), (23, 13 + y)], H[3])
        c.line(27, 11 + y, 27, 22 + y, H[1]); c.px(28, 15 + y, H[1])
        c.rect(24, 7 + y, 29, 8 + y, JACK[3]); c.rect(24, 8 + y, 29, 8 + y, JACK[2])
    elif view == "N":
        c.ell(28.5, 15.5 + y, 11.5, 10.8, H[0]); c.ell(28.5, 15.5 + y, 10.5, 9.8, H[2])
        c.ell(27.5, 14 + y, 8.8, 8.2, H[3], only="opaque")
        c.ell(26, 10.5 + y, 5, 3, H[4], only="opaque")
        c.px(24, 9 + y, H[5]); c.px(25, 9 + y, H[5])
        c.line(19, 18 + y, 19, 24 + y, H[1]); c.line(37, 18 + y, 37, 24 + y, H[0])
        c.rect(17, 11 + y, 39, 12 + y, GREY[1]); c.rect(17, 11 + y, 39, 11 + y, GREY[2])
        c.rect(27, 11 + y, 30, 12 + y, GREY[3])
        strands(c, {"dark": [(20, 10, 19, 17), (36, 10, 37, 17), (22, 17, 21, 23), (34, 17, 35, 23)], "light": [(31, 7, 33, 9)]}, y)
        cowlick(c, 29, y)
        c.poly([(24, 7 + y), (33, 7 + y), (34, 14 + y), (33, 21 + y), (30, 29 + y), (27, 29 + y), (24, 21 + y), (23, 14 + y)], H[0])
        c.poly([(25, 8 + y), (32, 8 + y), (33, 14 + y), (32, 20 + y), (29.5, 27 + y), (27.5, 27 + y), (25, 20 + y), (24, 14 + y)], H[2])
        c.poly([(25, 9 + y), (28, 9 + y), (27, 16 + y), (27, 23 + y), (25.5, 19 + y), (25, 13 + y)], H[3])
        c.line(29, 11 + y, 29, 24 + y, H[1]); c.line(31, 12 + y, 31, 19 + y, H[1]); c.px(26, 12 + y, H[4])
        c.rect(25, 7 + y, 32, 8 + y, JACK[3]); c.rect(25, 8 + y, 32, 8 + y, JACK[2]); c.px(28, 7 + y, JACK[4])


VIEW_OF = {"S": ("S", False), "SE": ("SE", False), "E": ("E", False), "NE": ("NE", False), "N": ("N", False),
           "NW": ("NE", True), "W": ("E", True), "SW": ("SE", True)}
DIR_VEC = {"N": (0, -1), "NE": (.7, -.7), "E": (1, 0), "SE": (.7, .7), "S": (0, 1), "SW": (-.7, .7), "W": (-1, 0), "NW": (-.7, -.7)}


def figure(view, walk=None, cast=None, frame=0):
    """One 56x48 cell in an east-side view. cast = (stage, orb_radius) for the attack."""
    c = Cel(56, 48)
    bob = 0
    if walk is not None:
        bob = 1 if round(abs(math.sin(walk)) * 2) == 0 else 0
    s = math.sin(walk) if walk is not None else 0.0
    swing = round(2 * s)
    # arm targets per view: (shoulder, hand) for back arm and front arm
    if view == "S":
        back = ((35, 29), (37, 36 - swing))
        front = ((21, 29), (19, 36 + swing))
    elif view == "SE":
        back = ((34, 29), (36, 35 - swing))
        front = ((22, 29), (21 + swing, 36))
    elif view == "E":
        back = ((26, 30), (24 - swing, 35))
        front = ((29, 29), (30 + swing, 36))
    elif view == "NE":
        back = ((34, 29), (36, 35 + swing))
        front = ((22, 29), (20 - swing, 35))
    else:
        back = ((21, 29), (19, 36 - swing))
        front = ((35, 29), (37, 36 + swing))
    orb_at = None
    if cast is not None:
        stage, r = cast
        dx, dy = {"S": (0, 1), "SE": (.75, .65), "E": (1, 0), "NE": (.75, -.65), "N": (0, -1)}[view]
        sh = front[0]
        if stage == "wind":      # hand drawn back, orb charging
            hand = (round(sh[0] - dx * 3 + (-2 if view == "N" else 0)), round(sh[1] - 3 - dy * 2))
        elif stage == "release":  # arm thrown forward
            hand = (round(sh[0] + dx * 7), round(sh[1] + 2 + dy * 6))
        else:                    # ready / follow
            hand = (round(sh[0] + dx * 4), round(sh[1] + 4 + dy * 3))
        front = (sh, hand)
        orb_at = (hand[0] + round(dx * 2), hand[1] + round(dy * 2) - (1 if view == "N" else 0), r)
    behind = view == "N" and cast is not None and cast[0] == "release"
    if view in ("N", "NE"):
        legs(c, view, walk, 0)
        if behind:
            arm(c, *front[0], *front[1], near=False, gauntlet=True)
            if orb_at:
                orb(c, *orb_at)
        torso(c, view, bob)
        backpack(c, view, bob)
        arm(c, *back[0], *back[1], near=True)
        head(c, view, bob)
        if not behind:
            arm(c, *front[0], *front[1], near=True, gauntlet=True)
            if orb_at:
                orb(c, *orb_at)
    else:
        backpack(c, view, bob)
        if view == "E":
            arm(c, *back[0], *back[1], near=False)
        legs(c, view, walk, 0)
        torso(c, view, bob)
        if view != "E":
            arm(c, *back[0], *back[1], near=view == "S")
        head(c, view, bob)
        arm(c, *front[0], *front[1], near=True, gauntlet=True)
        if orb_at:
            orb(c, *orb_at)
    return c


def cell_for(direction, **kw):
    view, mirror = VIEW_OF[direction]
    im = figure(view, **kw).image()
    if mirror:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
        shifted = Image.new("RGBA", im.size, (0, 0, 0, 0))
        shifted.paste(im, (1, 0))
        im = shifted
    return im


ROWS8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]


def sheet(cells, cols, rows, cw, ch):
    out = Image.new("RGBA", (cols * cw, rows * ch), (0, 0, 0, 0))
    for (r, col), im in cells.items():
        out.paste(im, (col * cw, r * ch), im)
    return out


def build():
    files = {}
    # move: 6-frame run per direction
    cells = {}
    for r, d in enumerate(ROWS8):
        for f in range(6):
            cells[(r, f)] = cell_for(d, walk=f / 6 * math.tau)
    files["ky-su-drone-move-8dir.png"] = sheet(cells, 6, 8, 56, 48)
    # idle: one cell per direction
    files["ky-su-drone-idle-8dir.png"] = sheet({(0, i): cell_for(d) for i, d in enumerate(ROWS8)}, 8, 1, 56, 48)
    # cast: 64x60 cells, anchor (32,57) = body anchor (28,46) + (4,11)
    stages = [("ready", 1.2), ("wind", 2.2), ("wind", 3.0), ("release", 2.4), ("follow", 0), ("ready", 0)]
    cells = {}
    for r, d in enumerate(ROWS8):
        for f, st in enumerate(stages):
            big = Image.new("RGBA", (64, 60), (0, 0, 0, 0))
            im = cell_for(d, cast=st)
            big.paste(im, (4, 11), im)
            cells[(r, f)] = big
    files["ky-su-drone-cast-8dir.png"] = sheet(cells, 6, 8, 64, 60)
    # poses: idle_S, idle_SE, idle_SW, idle_N, cast_E (wind), throw_E (release)
    poses = [cell_for("S"), cell_for("SE"), cell_for("SW"), cell_for("N"),
             cell_for("E", cast=("wind", 3.0)), cell_for("E", cast=("release", 2.4))]
    files["ky-su-drone-poses.png"] = sheet({(0, i): im for i, im in enumerate(poses)}, 6, 1, 56, 48)
    files["ky-su-drone-drone.png"] = drone_sheet()
    files["ky-su-drone-orb.png"] = orb_sheet()
    return files


def drone_sheet():
    """Small companion drone, 4 hover frames of 18x14, facing the viewer; the game mirrors/bobs it."""
    out = Image.new("RGBA", (18 * 4, 14), (0, 0, 0, 0))
    for f in range(4):
        c = Cel(18, 14)
        # rotor arms
        c.rect(2, 5, 15, 5, GREY[1])
        for rx in (3, 14):
            blade = (f % 2 == 0)
            if blade:
                c.rect(rx - 3, 3, rx + 2, 3, GREY[3]); c.px(rx - 3, 3, GREY[2])
            else:
                c.rect(rx - 2, 3, rx + 1, 3, GREY[2]); c.px(rx + 2, 2, GREY[3]); c.px(rx - 3, 4, GREY[3])
            c.rect(rx - 1, 4, rx, 5, GREY[0])
        # body: rounded shell, orange stripe, cyan eye
        c.ell(9, 8.5, 5.2, 4.2, GREY[0])
        c.ell(9, 8.5, 4.3, 3.3, GREY[2])
        c.ell(8.2, 7.6, 3, 2, GREY[3], only="opaque")
        c.px(7, 6, GREY[4])
        c.rect(5, 9, 12, 9, JACK[3]); c.rect(5, 10, 12, 10, JACK[2])
        c.ell(9, 8.5, 1.6, 1.4, ZAP[1])
        c.px(9, 8, ZAP[3] if f != 3 else ZAP[2]); c.px(8, 8, ZAP[2])
        c.rect(8, 12, 9, 12, GREY[1])
        out.paste(c.image(), (f * 18, 0))
    return out


def orb_sheet():
    """Energy orb, 3 pulse frames of 12x12."""
    out = Image.new("RGBA", (36, 12), (0, 0, 0, 0))
    for f, r in enumerate((3.2, 3.8, 3.4)):
        c = Cel(12, 12)
        orb(c, 6, 6, r)
        if f == 1:
            c.px(1, 6, ZAP[2]); c.px(10, 5, ZAP[2]); c.px(6, 1, ZAP[3])
        out.paste(c.image(), (f * 12, 0))
    return out


if __name__ == "__main__":
    files = build()
    for name, im in files.items():
        im.save(OUT / name)
        print("wrote", OUT / name, im.size)
