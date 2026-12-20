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
# Proportions follow Nam/Nu/Lao Thu: hair top y~5, head ~19x17, chin y~23,
# torso y 24..35, legs y 35..46, eyes 2x2 dark.

def legs(c, view, walk, bob):
    """walk = phase in radians or None; feet rest on y=46."""
    s = math.sin(walk) if walk is not None else 0.0
    cs = math.cos(walk) if walk is not None else 0.0
    top = 35
    if view in ("S", "N"):
        lifts = (max(0, round(s * 2)), max(0, round(-s * 2)))
        for i, (x0, lift) in enumerate(((24, lifts[0]), (29, lifts[1]))):
            foot = 46 - lift
            c.rect(x0, top, x0 + 3, foot - 3, TEAL[0])
            c.rect(x0 + (0 if i == 0 else 1), top, x0 + (2 if i == 0 else 3), foot - 4, TEAL[1])
            c.rect(x0 + (1 if i == 0 else 1), top, x0 + (1 if i == 0 else 2), foot - 5, TEAL[2])
            c.px(x0 + (1 if i == 0 else 2), top + 1, TEAL[3])
            c.rect(x0, foot - 3, x0 + 3, foot, BOOT[1])
            c.rect(x0, foot - 3, x0 + 3, foot - 3, BOOT[2])
            c.rect(x0, foot, x0 + 3, foot, BOOT[0])
        return
    amp = 3 if view == "E" else 2
    for far, ph in ((True, -1), (False, 1)):
        sx = round(amp * s * ph)
        lift = max(0, round(1.6 * cs * ph)) if walk is not None else 0
        x0 = 26 + sx + (-1 if far else 1)
        if view == "NE":
            x0 = 26 + sx + (1 if far else -1)
        foot = 46 - lift
        pal = (TEAL[0], TEAL[1], TEAL[1]) if far else (TEAL[0], TEAL[2], TEAL[3])
        c.rect(x0, top, x0 + 3, foot - 3, pal[0])
        c.rect(x0 + 1, top, x0 + 2, foot - 4, pal[1])
        c.px(x0 + 1, top + 1, pal[2])
        toe = 1 if view in ("E", "SE") else 0
        c.rect(x0, foot - 3, x0 + 3 + toe, foot, BOOT[0] if far else BOOT[1])
        c.rect(x0, foot - 3, x0 + 3, foot - 3, BOOT[1] if far else BOOT[2])
        c.rect(x0, foot, x0 + 3 + toe, foot, BOOT[0])


def backpack(c, view, bob):
    y = bob
    if view == "N":
        c.rect(24, 25 + y, 32, 32 + y, GREY[0])
        c.rect(25, 26 + y, 31, 31 + y, GREY[2])
        c.rect(25, 26 + y, 30, 26 + y, GREY[3])
        c.rect(26, 28 + y, 30, 30 + y, GREY[1])
        c.px(28, 29 + y, ZAP[2]); c.px(29, 29 + y, ZAP[3])
    elif view == "NE":
        c.rect(23, 25 + y, 30, 32 + y, GREY[0])
        c.rect(24, 26 + y, 29, 31 + y, GREY[2])
        c.rect(24, 26 + y, 28, 26 + y, GREY[3])
        c.px(26, 29 + y, ZAP[2]); c.px(27, 29 + y, ZAP[3])
    elif view == "E":
        c.rect(21, 25 + y, 24, 32 + y, GREY[0])
        c.rect(22, 26 + y, 23, 31 + y, GREY[2])
        c.px(22, 26 + y, GREY[3]); c.px(22, 29 + y, ZAP[2])
    elif view == "SE":
        c.rect(21, 25 + y, 23, 31 + y, GREY[0])
        c.rect(22, 26 + y, 22, 30 + y, GREY[2])


def torso(c, view, bob):
    y = bob
    if view in ("S", "N"):
        x0, x1 = 22, 34
        c.rect(x0, 24 + y, x1, 35 + y, JACK[0])
        c.px(x0, 24 + y, None); c.px(x1, 24 + y, None)
        c.rect(x0 + 1, 25 + y, x1 - 1, 34 + y, JACK[2])
        c.rect(x0 + 1, 25 + y, x0 + 3, 30 + y, JACK[3])
        c.px(x0 + 1, 25 + y, JACK[4]); c.px(x0 + 2, 25 + y, JACK[4])
        c.rect(x1 - 2, 25 + y, x1 - 1, 34 + y, JACK[1])
        c.rect(26, 23 + y, 30, 24 + y, SKIN[1])                   # neck
        if view == "S":
            c.rect(25, 24 + y, 31, 24 + y, GREY[3]); c.px(28, 24 + y, SKIN[2])   # collar
            c.px(25, 25 + y, GREY[2]); c.px(31, 25 + y, GREY[2])
            c.line(28, 25 + y, 28, 31 + y, GREY[2])                # zipper
            c.rect(30, 27 + y, 32, 28 + y, GREY[2]); c.rect(30, 27 + y, 32, 27 + y, GREY[3])  # chest pocket
            c.px(25, 28 + y, JACK[1]); c.px(26, 29 + y, JACK[1])   # fold
        else:
            c.rect(25, 24 + y, 31, 24 + y, GREY[2])
            c.line(28, 26 + y, 28, 30 + y, JACK[1])
        # belt, buckle, pouch, hem
        c.rect(x0, 31 + y, x1, 32 + y, BOOT[1]); c.rect(x0, 31 + y, x1, 31 + y, BOOT[2])
        if view == "S":
            c.px(28, 31 + y, GREY[4]); c.px(28, 32 + y, GREY[3])
            c.rect(23, 32 + y, 25, 34 + y, GREY[1]); c.rect(23, 32 + y, 25, 32 + y, GREY[3])
        c.rect(x0 + 1, 33 + y, x1 - 1, 34 + y, JACK[1]); c.rect(x0, 35 + y, x1, 35 + y, JACK[0])
        c.px(x0 + 4, 33 + y, JACK[2]); c.px(x1 - 5, 33 + y, JACK[2])
    else:
        x0, x1 = (24, 32) if view == "E" else (23, 33)
        c.rect(x0, 24 + y, x1, 35 + y, JACK[0])
        c.px(x0, 24 + y, None); c.px(x1, 24 + y, None)
        c.rect(x0 + 1, 25 + y, x1 - 1, 34 + y, JACK[2])
        c.rect(x0 + 1, 25 + y, x0 + 3, 30 + y, JACK[3]); c.px(x0 + 1, 25 + y, JACK[4])
        c.rect(x1 - 1, 25 + y, x1 - 1, 34 + y, JACK[1])
        c.rect(x0 + 3, 23 + y, x0 + 6, 24 + y, SKIN[1])
        if view != "NE":
            c.rect(x1 - 4, 24 + y, x1 - 1, 24 + y, GREY[3])
            c.line(x1 - 2, 25 + y, x1 - 2, 31 + y, GREY[2])
            if view == "SE":
                c.rect(x1 - 5, 27 + y, x1 - 4, 28 + y, GREY[2])
        c.rect(x0, 31 + y, x1, 32 + y, BOOT[1]); c.rect(x0, 31 + y, x1, 31 + y, BOOT[2])
        if view != "NE":
            c.px(x1 - 2, 31 + y, GREY[4])
            c.rect(x0 + 1, 32 + y, x0 + 3, 34 + y, GREY[1]); c.rect(x0 + 1, 32 + y, x0 + 3, 32 + y, GREY[3])
        c.rect(x0 + 1, 33 + y, x1 - 1, 34 + y, JACK[1]); c.rect(x0, 35 + y, x1, 35 + y, JACK[0])


def arm(c, sx, sy, hx_, hy, near=True, gauntlet=False):
    """Slim sleeve from shoulder (sx,sy) to hand (hx_,hy), outlined so it reads over the jacket."""
    c.line(sx, sy, hx_, hy, JACK[0], w=3.2)
    c.line(sx, sy, hx_, hy, JACK[3] if near else JACK[1], w=1.4)
    c.px(sx, sy, JACK[4] if near else JACK[2])
    cx, cy = sx + (hx_ - sx) * .8, sy + (hy - sy) * .8
    c.px(round(cx), round(cy), GREY[3] if near else GREY[2])
    if gauntlet:
        c.ell(hx_ + .5, hy + .5, 2.2, 2.2, GREY[0])
        c.ell(hx_ + .5, hy + .5, 1.3, 1.3, GREY[2])
        c.px(hx_, hy, ZAP[2])
    else:
        c.ell(hx_ + .5, hy + .5, 1.5, 1.5, GREY[0])
        c.px(hx_, hy, SKIN[2] if near else SKIN[1])


def strands(c, lines, y):
    """Hair texture: darker clumps and a few warm highlight strands."""
    for (x0, y0, x1, y1) in lines.get("dark", []):
        c.line(x0, y0 + y, x1, y1 + y, HAIR[1])
    for (x0, y0, x1, y1) in lines.get("light", []):
        c.line(x0, y0 + y, x1, y1 + y, HAIR[4])


def orb(c, x, y, r):
    if r <= 0:
        return
    c.ell(x + .5, y + .5, r + .6, r + .6, ZAP[0])
    c.ell(x + .5, y + .5, r, r, ZAP[1])
    c.ell(x + .3, y + .3, max(.8, r - .8), max(.8, r - .8), ZAP[2])
    c.ell(x + .1, y + .1, max(.6, r - 1.6), max(.6, r - 1.6), ZAP[3])
    c.px(x, y, ZAP[4])


def eye(c, x, y, iris_left=True):
    """2x2 dark eye with one teal pixel, the same size as the other heroes' eyes."""
    c.rect(x, y, x + 1, y, EYE_D)
    c.px(x, y + 1, EYE_I if iris_left else EYE_D)
    c.px(x + 1, y + 1, EYE_D if iris_left else EYE_I)


def hair_cap(c, cx, cy, y, rx=9.6, ry=8.6):
    H = HAIR
    c.ell(cx, cy + y, rx, ry, H[0])
    c.ell(cx, cy + y, rx - 1, ry - 1, H[2])
    c.ell(cx - 1, cy - 1.2 + y, rx - 2.8, ry - 3, H[3], only="opaque")
    c.ell(cx - 2.5, cy - 3.6 + y, 3.6, 2.2, H[4], only="opaque")
    c.px(int(cx - 4), int(cy - 6) + y, H[5]); c.px(int(cx - 3), int(cy - 6) + y, H[5])


def goggles(c, x0, x1, lenses, y):
    for xx in range(x0, x1 + 1):          # strap only over the hair, never past it
        if c.get(xx, 9 + y) is not None:
            c.px(xx, 9 + y, GREY[2])
        if c.get(xx, 10 + y) is not None:
            c.px(xx, 10 + y, GREY[1])
    for gx, rx in lenses:
        c.ell(gx + .5, 9.8 + y, rx + .5, 2.2, GREY[0])
        c.ell(gx + .5, 9.8 + y, rx - .4, 1.3, LENS[1])
        c.px(gx, 9 + y, LENS[3]); c.px(gx + 1, 10 + y, LENS[2])


def head(c, view, bob):
    y = bob
    H = HAIR
    if view == "S":
        # high ponytail peeking out on the right
        c.poly([(35, 6 + y), (40, 7 + y), (42, 11 + y), (42, 17 + y), (39, 21 + y), (38, 16 + y), (36, 11 + y)], H[0])
        c.poly([(36, 7 + y), (40, 8 + y), (41, 11 + y), (41, 16 + y), (39, 19 + y), (38, 15 + y), (36.5, 11 + y)], H[2])
        c.line(39, 9 + y, 40, 14 + y, H[3]); c.px(40, 17 + y, H[1])
        hair_cap(c, 28.5, 13.5, y)
        strands(c, {"dark": [(21, 9, 20, 13), (35, 8, 37, 12), (31, 6, 33, 8)],
                    "light": [(25, 7, 27, 7)]}, y)
        c.px(28, 4 + y, H[0]); c.px(29, 3 + y, H[0]); c.px(28, 5 + y, H[3])   # cowlick
        # face
        c.ell(28.5, 18.4 + y, 6.2, 5, SKIN[2])
        c.ell(27.9, 18 + y, 5.2, 4.2, SKIN[3], only="opaque")
        # bangs (bottom row per x) and side locks
        bottom = {21: 21, 22: 18, 23: 15, 24: 14, 25: 16, 26: 15, 27: 14, 28: 15, 29: 16, 30: 14, 31: 15, 32: 16, 33: 14, 34: 17, 35: 21}
        for x, b in bottom.items():
            for yy in range(11, b + 1):
                c.px(x, yy + y, H[2] if x not in (21, 35) else H[1])
            c.px(x, b + y, H[1])
        for x in (24, 27, 30, 33):
            c.px(x, 12 + y, H[3])
        c.line(20, 14 + y, 20, 20 + y, H[0]); c.line(36, 14 + y, 36, 19 + y, H[0])
        goggles(c, 19, 38, ((25, 2.2), (31, 2.2)), y)
        c.px(28, 10 + y, GREY[3])
        eye(c, 24, 17 + y, True); eye(c, 31, 17 + y, False)
        c.px(23, 20 + y, BLUSH); c.px(34, 20 + y, BLUSH)
        c.px(28, 21 + y, MOUTH)
        c.px(33, 22 + y, SKIN[1])
    elif view == "SE":
        c.poly([(21, 6 + y), (16, 7 + y), (14, 11 + y), (14, 17 + y), (17, 21 + y), (18, 16 + y), (20, 11 + y)], H[0])
        c.poly([(21, 7 + y), (17, 8 + y), (15, 11 + y), (15, 16 + y), (17, 19 + y), (18, 15 + y), (19.5, 11 + y)], H[2])
        c.line(17, 9 + y, 16, 14 + y, H[3])
        hair_cap(c, 28.5, 13.5, y)
        strands(c, {"dark": [(21, 9, 20, 13), (35, 8, 37, 12), (31, 6, 33, 8)],
                    "light": [(25, 7, 27, 7)]}, y)
        c.px(28, 4 + y, H[0]); c.px(29, 3 + y, H[0]); c.px(28, 5 + y, H[3])
        c.ell(30, 18.4 + y, 5.8, 5, SKIN[2])
        c.ell(29.4, 18 + y, 4.8, 4.2, SKIN[3], only="opaque")
        bottom = {22: 22, 23: 20, 24: 17, 25: 15, 26: 14, 27: 16, 28: 15, 29: 14, 30: 15, 31: 16, 32: 14, 33: 15, 34: 16, 35: 14, 36: 18, 37: 18}
        for x, b in bottom.items():
            for yy in range(11, b + 1):
                c.px(x, yy + y, H[2] if x > 23 else H[1])
            c.px(x, b + y, H[1])
        for x in (26, 29, 32, 35):
            c.px(x, 12 + y, H[3])
        c.line(21, 13 + y, 21, 21 + y, H[0])
        goggles(c, 19, 38, ((27, 2.1), (33, 1.9)), y)
        eye(c, 26, 17 + y, True); eye(c, 32, 17 + y, False)
        c.px(25, 20 + y, BLUSH); c.px(35, 20 + y, BLUSH)
        c.px(31, 21 + y, MOUTH)
        c.px(35, 22 + y, SKIN[1])
    elif view == "E":
        c.poly([(21, 6 + y), (16, 7 + y), (13, 10 + y), (13, 16 + y), (15, 20 + y), (17, 15 + y), (20, 11 + y)], H[0])
        c.poly([(21, 7 + y), (17, 8 + y), (14, 10.5 + y), (14, 15 + y), (15.5, 18 + y), (16.5, 14 + y), (19.5, 11 + y)], H[2])
        c.line(16, 9 + y, 15, 13 + y, H[3]); c.px(21, 7 + y, JACK[3]); c.px(21, 8 + y, JACK[2])
        hair_cap(c, 27.5, 13.5, y, rx=9.2)
        strands(c, {"dark": [(20, 9, 19, 14), (22, 13, 24, 17), (31, 6, 33, 8)],
                    "light": [(25, 7, 27, 7), (21, 15, 22, 17)]}, y)
        c.px(27, 4 + y, H[0]); c.px(28, 3 + y, H[0]); c.px(27, 5 + y, H[3])
        c.ell(32, 18.4 + y, 4.6, 5, SKIN[2])
        c.ell(31.6, 18 + y, 3.7, 4.2, SKIN[3], only="opaque")
        c.px(36, 18 + y, SKIN[2])
        bottom = {28: 22, 29: 18, 30: 15, 31: 14, 32: 16, 33: 14, 34: 15, 35: 14, 36: 16}
        for x, b in bottom.items():
            for yy in range(11, b + 1):
                c.px(x, yy + y, H[2] if x > 28 else H[1])
            c.px(x, b + y, H[1])
        c.px(31, 12 + y, H[3]); c.px(34, 12 + y, H[3])
        c.line(27, 14 + y, 27, 21 + y, H[0])
        goggles(c, 18, 36, ((33, 1.9),), y)
        eye(c, 33, 17 + y, False)
        c.px(35, 20 + y, BLUSH); c.px(35, 21 + y, MOUTH)
        c.px(34, 22 + y, SKIN[1])
    elif view == "NE":
        hair_cap(c, 28.5, 13.5, y)
        c.ell(35.6, 18.4 + y, 1.7, 3, SKIN[2])
        c.px(36, 19 + y, BLUSH)
        c.line(34, 14 + y, 34, 21 + y, H[1])
        goggles(c, 19, 38, (), y)
        c.ell(36.5, 9.8 + y, 1.5, 2, GREY[0]); c.px(36, 10 + y, LENS[2])
        strands(c, {"dark": [(21, 9, 20, 15), (33, 7, 35, 11), (22, 16, 22, 20)], "light": [(26, 7, 28, 7)]}, y)
        c.px(28, 4 + y, H[0]); c.px(29, 3 + y, H[0]); c.px(28, 5 + y, H[3])
        # ponytail hanging down the back
        c.poly([(24, 6 + y), (30, 6 + y), (31, 11 + y), (30, 17 + y), (27, 24 + y), (25, 24 + y), (23, 18 + y), (22, 11 + y)], H[0])
        c.poly([(25, 7 + y), (29, 7 + y), (30, 11 + y), (29, 16 + y), (26.5, 22 + y), (25.5, 22 + y), (24, 17 + y), (23, 11 + y)], H[2])
        c.poly([(25, 8 + y), (27, 8 + y), (26, 13 + y), (25.5, 18 + y), (24, 15 + y), (24, 11 + y)], H[3])
        c.line(27, 9 + y, 27, 18 + y, H[1])
        c.rect(25, 6 + y, 29, 7 + y, JACK[3]); c.rect(25, 7 + y, 29, 7 + y, JACK[2])
    elif view == "N":
        hair_cap(c, 28.5, 13.5, y)
        c.line(20, 15 + y, 20, 20 + y, H[1]); c.line(36, 15 + y, 36, 20 + y, H[0])
        goggles(c, 19, 38, (), y)
        c.rect(27, 9 + y, 30, 10 + y, GREY[3])
        strands(c, {"dark": [(21, 9, 20, 15), (35, 9, 36, 15), (22, 15, 22, 20), (34, 15, 34, 20)], "light": [(31, 6, 33, 6)]}, y)
        c.px(29, 4 + y, H[0]); c.px(30, 3 + y, H[0]); c.px(29, 5 + y, H[3])
        c.poly([(25, 6 + y), (32, 6 + y), (33, 11 + y), (32, 17 + y), (30, 24 + y), (27, 24 + y), (25, 17 + y), (24, 11 + y)], H[0])
        c.poly([(26, 7 + y), (31, 7 + y), (32, 11 + y), (31, 16 + y), (29.5, 22 + y), (27.5, 22 + y), (26, 16 + y), (25, 11 + y)], H[2])
        c.poly([(26, 8 + y), (28, 8 + y), (27.5, 13 + y), (27.5, 19 + y), (26.5, 16 + y), (26, 11 + y)], H[3])
        c.line(29, 9 + y, 29, 20 + y, H[1]); c.line(31, 10 + y, 31, 15 + y, H[1]); c.px(27, 9 + y, H[4])
        c.rect(26, 6 + y, 31, 7 + y, JACK[3]); c.rect(26, 7 + y, 31, 7 + y, JACK[2]); c.px(28, 6 + y, JACK[4])


def texture(c, bob):
    """Painterly speckle like the other heroes: a few pixels of the mid tones step one shade
    lighter or darker, keyed to body coordinates so the pattern rides along with the bob."""
    swaps = {}
    for ramp in (HAIR, JACK):
        for i in range(2, len(ramp) - 2):
            swaps[ramp[i]] = (ramp[i - 1], ramp[i + 1])
    for yy in range(c.h):
        for xx in range(c.w):
            col = c.p[yy][xx]
            if col not in swaps:
                continue
            h = ((xx * 73856093) ^ ((yy - bob) * 19349663)) & 1023
            if h < 70:
                c.p[yy][xx] = swaps[col][0]
            elif h > 990:
                c.p[yy][xx] = swaps[col][1]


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
    b = bob
    if view == "S":
        back = ((34, 25 + b), (35, 32 - swing + b))
        front = ((22, 25 + b), (21, 32 + swing + b))
    elif view == "SE":
        back = ((33, 25 + b), (34, 31 - swing + b))
        front = ((23, 25 + b), (22 + swing, 32 + b))
    elif view == "E":
        back = ((26, 26 + b), (25 - swing, 32 + b))
        front = ((29, 25 + b), (30 + swing, 32 + b))
    elif view == "NE":
        back = ((33, 25 + b), (34, 31 + swing + b))
        front = ((23, 25 + b), (22 - swing, 31 + b))
    else:
        back = ((22, 25 + b), (21, 32 - swing + b))
        front = ((34, 25 + b), (35, 32 + swing + b))
    orb_at = None
    if cast is not None:
        stage, r = cast
        dx, dy = {"S": (0, 1), "SE": (.75, .65), "E": (1, 0), "NE": (.75, -.65), "N": (0, -1)}[view]
        sh = front[0]
        if stage == "wind":      # hand drawn back, orb charging
            hand = (round(sh[0] - dx * 3 + (-2 if view == "N" else 0)), round(sh[1] - 2 - dy * 2))
        elif stage == "release":  # arm thrown forward
            hand = (round(sh[0] + dx * 7), round(sh[1] + 2 + dy * 5))
        else:                    # ready / follow
            hand = (round(sh[0] + dx * 4), round(sh[1] + 3 + dy * 3))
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
        texture(c, bob)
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
        texture(c, bob)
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
    files["ky-su-drone-bigdrone.png"] = bigdrone_sheet()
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


def bigdrone_sheet():
    """Q drone (Drone Truy Kich): 4 hover frames of 26x20, the companion drone grown up:
    four rotors, armoured shell, orange stripe, big cyan eye and a charge core underneath."""
    out = Image.new("RGBA", (26 * 4, 20), (0, 0, 0, 0))
    for f in range(4):
        c = Cel(26, 20)
        # arms out to the rotors
        c.line(4, 5, 21, 5, GREY[0], w=2.4); c.line(5, 5, 20, 5, GREY[2])
        c.line(5, 9, 20, 9, GREY[0], w=2); c.line(6, 9, 19, 9, GREY[1])
        for rx, ry in ((3, 3), (22, 3)):
            if f % 2 == 0:
                c.rect(rx - 3, ry, rx + 3, ry, GREY[3]); c.px(rx - 3, ry, GREY[2]); c.px(rx + 3, ry, GREY[4])
            else:
                c.rect(rx - 1, ry, rx + 1, ry, GREY[2]); c.px(rx - 3, ry + 1, GREY[3]); c.px(rx + 3, ry - 1, GREY[3])
            c.rect(rx - 1, ry + 1, rx + 1, ry + 2, GREY[0]); c.px(rx, ry + 1, JACK[3])
        # shell
        c.ell(13, 10, 7.6, 6.4, GREY[0])
        c.ell(13, 10, 6.6, 5.4, GREY[2])
        c.ell(12, 8.6, 4.8, 3.4, GREY[3], only="opaque")
        c.px(10, 6, GREY[4]); c.px(11, 6, GREY[4]); c.px(9, 7, GREY[4])
        # orange armour stripe and side lights
        c.rect(7, 11, 19, 11, JACK[3]); c.rect(7, 12, 19, 12, JACK[2]); c.rect(8, 13, 18, 13, JACK[1])
        c.px(7, 11, JACK[4]); c.px(19, 12, JACK[1])
        # eye
        c.ell(13, 9, 2.8, 2.4, GREY[0])
        c.ell(13, 9, 2, 1.7, ZAP[1])
        c.px(13, 9, ZAP[3]); c.px(12, 8, ZAP[4] if f != 2 else ZAP[3]); c.px(14, 9, ZAP[2])
        # charge core under the belly, pulsing
        glow = (ZAP[2], ZAP[3], ZAP[2], ZAP[1])[f]
        c.rect(11, 15, 15, 16, GREY[0]); c.rect(12, 15, 14, 15, glow); c.px(13, 16, ZAP[4] if f == 1 else glow)
        c.px(12, 17, GREY[1]); c.px(14, 17, GREY[1])
        out.paste(c.image(), (f * 26, 0))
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
