#!/usr/bin/env python3
"""Upgrade Hiệp Sĩ Khiên 8-direction run cycles (move-8dir & guard-8dir runCols).

Preserves 100% of the approved 42px anime-chibi head, hair, armor, sword, and
heraldic tower shield from assets/sprites/hiep-si-idle-8dir.png (and col 6 of
hiep-si-guard-8dir.png), eliminates all horizontal waist-seam tears, and
composites a true 6-frame athletic armoured run cycle with articulated legs,
billowing crimson cape, swaying tabard, and clean #14101d binary-alpha outlines.

Run from repository root:
    python3 assets/art-src/hiep-si/upgrade_run.py
"""
import math
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SPR = ROOT / "assets" / "sprites"

DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
CW, CH = 56, 48
SS = 4

def hx(s):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)

INK = hx("#14101d")
# Exact palette ramps sampled from hiep-si-idle-8dir.png
STEEL_NEAR = [hx("#34283a"), hx("#4e4d61"), hx("#7c8496"), hx("#a5b2bc"), hx("#e5e3d2")]
STEEL_FAR  = [hx("#241b2c"), hx("#383043"), hx("#4e4d61"), hx("#7c8496")]
BOOT_NEAR  = [hx("#281f30"), hx("#403a4d"), hx("#63677a"), hx("#a5b2bc")]
BOOT_FAR   = [hx("#1d1624"), hx("#34283a"), hx("#4e4d61")]
CAPE       = [hx("#401e32"), hx("#541f35"), hx("#70273d"), hx("#862e42"), hx("#9e3547"), hx("#b84354")]
TABARD     = [hx("#8c8376"), hx("#cfc7b4"), hx("#e5e3d2"), hx("#d6a66e")]


class Layer:
    """4x supersampled binary-alpha pixel layer matching native 56x48 cells."""
    def __init__(self, w=CW, h=CH):
        self.w, self.h = w, h
        self.W, self.H = w * SS, h * SS
        self.buf = [[None] * self.W for _ in range(self.H)]
        self.crisp = []

    def ell(self, cx, cy, rx, ry, c, only_opaque=False):
        CX, CY, RX, RY = cx * SS, cy * SS, max(0.25, rx) * SS, max(0.25, ry) * SS
        for Y in range(int(CY - RY) - 1, int(CY + RY) + 2):
            if Y < 0 or Y >= self.H:
                continue
            for X in range(int(CX - RX) - 1, int(CX + RX) + 2):
                if X < 0 or X >= self.W:
                    continue
                if ((X + 0.5 - CX) / RX) ** 2 + ((Y + 0.5 - CY) / RY) ** 2 <= 1.0:
                    if only_opaque and self.buf[Y][X] is None:
                        continue
                    self.buf[Y][X] = c

    def line(self, x0, y0, x1, y1, c, w0=1.0, w1=None):
        w1 = w0 if w1 is None else w1
        ax, ay, bx, by = x0 * SS, y0 * SS, x1 * SS, y1 * SS
        r0, r1 = w0 * SS * 0.5, w1 * SS * 0.5
        rm = max(r0, r1)
        dx, dy = bx - ax, by - ay
        L2 = dx * dx + dy * dy or 1.0
        y_lo = max(0, int(min(ay, by) - rm) - 1)
        y_hi = min(self.H - 1, int(max(ay, by) + rm) + 1)
        x_lo = max(0, int(min(ax, bx) - rm) - 1)
        x_hi = min(self.W - 1, int(max(ax, bx) + rm) + 1)
        for Y in range(y_lo, y_hi + 1):
            for X in range(x_lo, x_hi + 1):
                t = max(0.0, min(1.0, ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L2))
                qx, qy = ax + dx * t, ay + dy * t
                r = r0 + (r1 - r0) * t
                if (X + 0.5 - qx) ** 2 + (Y + 0.5 - qy) ** 2 <= r * r:
                    self.buf[Y][X] = c

    def poly(self, pts, c, only_opaque=False):
        P = [(x * SS, y * SS) for x, y in pts]
        ys = [p[1] for p in P]
        y_lo = max(0, int(min(ys)))
        y_hi = min(self.H - 1, int(max(ys)) + 1)
        for Y in range(y_lo, y_hi + 1):
            yc = Y + 0.5
            xs = []
            for i in range(len(P)):
                (x0, y0), (x1, y1) = P[i], P[(i + 1) % len(P)]
                if (y0 <= yc < y1) or (y1 <= yc < y0):
                    xs.append(x0 + (yc - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                x_lo = max(0, int(math.floor(a + 0.5)))
                x_hi = min(self.W, int(math.floor(b + 0.5)))
                for X in range(x_lo, x_hi):
                    if only_opaque and self.buf[Y][X] is None:
                        continue
                    self.buf[Y][X] = c

    def dpx(self, x, y, c):
        self.crisp.append((int(round(x)), int(round(y)), c))

    def to_image(self, outline=True):
        """Downscale with crisp majority-color binary alpha + 1px #14101d outer outline."""
        grid = [[None] * self.w for _ in range(self.h)]
        n2 = SS * SS
        for y in range(self.h):
            for x in range(self.w):
                counts = {}
                k = 0
                for Y in range(y * SS, y * SS + SS):
                    row = self.buf[Y]
                    for X in range(x * SS, x * SS + SS):
                        c = row[X]
                        if c is not None:
                            counts[c] = counts.get(c, 0) + 1
                            k += 1
                if k * 8 >= n2 * 3:
                    grid[y][x] = max(counts.items(), key=lambda kv: kv[1])[0]

        for x, y, c in self.crisp:
            if 0 <= x < self.w and 0 <= y < self.h and grid[y][x] is not None:
                grid[y][x] = c

        im = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        px = im.load()
        if outline:
            for y in range(self.h):
                for x in range(self.w):
                    if grid[y][x] is not None:
                        continue
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < self.w and 0 <= ny < self.h and grid[ny][nx] is not None:
                            px[x, y] = INK
                            break
        for y in range(self.h):
            for x in range(self.w):
                if grid[y][x] is not None:
                    px[x, y] = grid[y][x]
        return im


def is_red_cape(r, g, b):
    return (r > g + 18 and r > 55 and b < 95) or (r > 60 and g < 45 and b < 65 and r > b + 10)


def is_sword_pixel(dname, x, y, r, g, b):
    """Detect Hiệp Sĩ's steel sword blade extending below y=35 so it stays 100% attached to his hand."""
    if dname == "S":
        return x <= 21 and y >= 34
    if dname == "SE":
        return x >= 24 and y >= 36 and abs((x - 24) - (y - 35) * 1.15) <= 2.8 and (r + g + b > 170 or (r < 30 and b < 45))
    if dname == "SW":
        return x <= 32 and y >= 36 and abs((32 - x) - (y - 35) * 1.15) <= 2.8 and (r + g + b > 170 or (r < 30 and b < 45))
    if dname == "E":
        return x >= 31 and y >= 35
    if dname == "W":
        return x <= 24 and y >= 35
    if dname == "NE":
        return x >= 34 and y >= 34
    if dname == "NW":
        return x <= 21 and y >= 34
    return False


def is_guard_shield_pixel(dname, x, y):
    """Preserve the raised heraldic tower shield in guard-8dir so legs animate cleanly behind it."""
    if dname == "S":
        return 25 <= x <= 37 and 32 <= y <= 44
    if dname == "SE":
        return 30 <= x <= 42 and 31 <= y <= 44
    if dname == "SW":
        return 14 <= x <= 26 and 31 <= y <= 44
    if dname == "E":
        return 34 <= x <= 44 and 30 <= y <= 43
    if dname == "W":
        return 12 <= x <= 22 and 30 <= y <= 43
    if dname == "NE":
        return 36 <= x <= 43 and 27 <= y <= 36
    if dname == "NW":
        return 13 <= x <= 20 and 27 <= y <= 36
    return False


def extract_upper_body(base_cell, dname, is_guard=False):
    """Extract clean upper body (head + torso + arms + attached sword + shield) down to waist overlap,
    erasing ONLY static lower legs and static trailing cape so animated layers seal with zero gap."""
    upper = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    px = base_cell.load()
    upx = upper.load()

    for y in range(CH):
        for x in range(CW):
            c = px[x, y]
            if c[3] < 128:
                continue
            r, g, b, _ = c

            if is_guard and is_guard_shield_pixel(dname, x, y):
                upx[x, y] = c
                continue

            # Keep sword rigidly attached to the knight's hand in BOTH move-8dir and guard-8dir!
            if is_sword_pixel(dname, x, y, r, g, b):
                upx[x, y] = c
                continue

            if dname == "N":
                if y <= 34:
                    upx[x, y] = c
            elif dname in ("NE", "NW"):
                if y <= 34:
                    upx[x, y] = c
                elif y <= 36 and not is_red_cape(r, g, b):
                    if (dname == "NE" and x >= 31) or (dname == "NW" and x <= 24):
                        upx[x, y] = c
            elif dname in ("E", "W"):
                if y <= 33:
                    upx[x, y] = c
                elif y <= 36:
                    if dname == "E" and x <= 23 and (is_red_cape(r, g, b) or (r < 30 and g < 26 and b < 40)):
                        continue
                    if dname == "W" and x >= 32 and (is_red_cape(r, g, b) or (r < 30 and g < 26 and b < 40)):
                        continue
                    upx[x, y] = c
            elif dname in ("SE", "SW"):
                if y <= 34:
                    upx[x, y] = c
                elif y <= 36:
                    if dname == "SE" and x <= 22:
                        continue
                    if dname == "SW" and x >= 33:
                        continue
                    upx[x, y] = c
            elif dname == "S":
                if y <= 35:
                    upx[x, y] = c
                elif y <= 37 and 23 <= x <= 38:
                    if x >= 33 or (25 <= x <= 31):
                        upx[x, y] = c
    return upper


def draw_leg_segment(L, hip, knee, foot, pal, boot_pal, fwd_dir, is_far=False, sn_view=False):
    """Draw a crisp 2-segment armoured leg + knee-cop + sabaton boot."""
    w_hip = 3.2 if not sn_view else 3.4
    w_knee = 2.9 if not sn_view else 3.0
    w_ank = 2.5 if not sn_view else 2.6
    L.line(hip[0], hip[1], knee[0], knee[1], pal[1], w_hip, w_knee)
    L.line(knee[0], knee[1], foot[0], foot[1] - 2.1, pal[1], w_knee, w_ank)
    if not sn_view:
        L.line(hip[0] + 0.5 * fwd_dir, hip[1] + 0.5, knee[0] + 0.6 * fwd_dir, knee[1], pal[2], 1.2, 1.1)
        L.line(knee[0] + 0.6 * fwd_dir, knee[1] + 0.3, foot[0] + 0.5 * fwd_dir, foot[1] - 2.5, pal[2], 1.1, 0.9)
        L.ell(knee[0] + 0.6 * fwd_dir, knee[1], 1.5, 1.2, pal[3 if not is_far else 2])
        if not is_far:
            L.dpx(knee[0] + 0.8 * fwd_dir, knee[1] - 0.3, pal[4])
    else:
        L.line(hip[0] - 0.3, hip[1] + 0.5, knee[0] - 0.3, knee[1], pal[2], 1.2, 1.1)
        L.ell(knee[0], knee[1], 1.6, 1.2, pal[3 if not is_far else 2])
        if not is_far:
            L.dpx(knee[0] - 0.4, knee[1] - 0.3, pal[4])

    fx, fy = foot
    if sn_view:
        L.poly([
            (fx - 1.9, fy - 2.6), (fx + 1.9, fy - 2.6),
            (fx + 2.1, fy + 0.2), (fx - 2.1, fy + 0.2)
        ], boot_pal[1])
        L.line(fx - 1.5, fy - 2.2, fx + 1.5, fy - 2.2, boot_pal[2], 0.9)
        if not is_far:
            L.dpx(fx - 0.5, fy - 1.4, boot_pal[-1])
    else:
        toe = 2.1 * fwd_dir
        heel = -1.5 * fwd_dir
        x_a, x_b = (fx + heel, fx + toe) if fwd_dir > 0 else (fx + toe, fx + heel)
        L.poly([
            (fx - 1.6, fy - 2.6), (fx + 1.6, fy - 2.6),
            (x_b + 0.3, fy + 0.2), (x_a - 0.3, fy + 0.2)
        ], boot_pal[1])
        L.line(fx - 1.2, fy - 2.3, fx + 1.2, fy - 2.3, boot_pal[2], 0.9)
        if not is_far:
            L.dpx(fx + 0.8 * fwd_dir, fy - 1.2, boot_pal[-1])


# 6-frame athletic run kinematics:
# (bob_y, lean_x, right_sx, right_lift, left_sx, left_lift, cape_wave)
RUN_PHASES = [
    # col 0: Wide Contact R (R forward +5.6, L back -5.2)
    (0,  1,  5.6, 0.0, -5.2, 1.5,  0.0),
    # col 1: Squash R (R planted under hip, L tucked/lifted behind, body drops +1)
    (1,  1,  1.2, 0.0, -2.4, 3.2,  1.3),
    # col 2: Spring Drive R (R pushing back, L driving forward knee high, body rises -1)
    (-1, 1, -3.8, 0.7,  3.5, 3.0, -0.9),
    # col 3: Wide Contact L (L forward +5.6, R back -5.2)
    (0,  1, -5.2, 1.5,  5.6, 0.0,  0.4),
    # col 4: Squash L (L planted under hip, R tucked/lifted behind, body drops +1)
    (1,  1, -2.4, 3.2,  1.2, 0.0,  1.5),
    # col 5: Spring Drive L (L pushing back, R driving forward knee high, body rises -1)
    (-1, 1,  3.5, 3.0, -3.8, 0.7, -0.7),
]


def draw_running_legs(dname, col):
    bob, lean, rsx, rlift, lsx, llift, _ = RUN_PHASES[col]
    L = Layer()
    hip_y = 33.8 + bob

    if dname in ("S", "N"):
        s_phases = [
            (0.0, 3.0, -0.3,  0.3, True,  False),
            (0.0, 1.6,  0.0,  0.0, True,  False),
            (2.4, 0.2, -0.4,  0.2, False, True),
            (3.0, 0.0,  0.3, -0.3, False, True),
            (1.6, 0.0,  0.0,  0.0, False, True),
            (0.2, 2.4,  0.2, -0.4, True,  False),
        ]
        ll, rl, ldx, rdx, lfwd, rfwd = s_phases[col]
        legs_data = [
            (24.8 + ldx, ll, lfwd, -1),
            (30.8 + rdx, rl, rfwd,  1),
        ]
        legs_data.sort(key=lambda item: item[2])
        for hx_, lift, is_near, side in legs_data:
            foot_y = 44.8 - lift  # outer ink lands cleanly on y=46 (never y=47!)
            hip = (hx_, hip_y)
            knee = (hx_ + side * (0.5 if lift > 1.2 else 0.1), (hip_y + foot_y) * 0.5 - lift * 0.25)
            foot = (hx_ + side * 0.2, foot_y)
            pal = STEEL_NEAR if is_near else STEEL_FAR
            bpal = BOOT_NEAR if is_near else BOOT_FAR
            draw_leg_segment(L, hip, knee, foot, pal, bpal, 1, is_far=not is_near, sn_view=True)
        return L.to_image(outline=True)

    fwd = 1 if dname in ("E", "SE", "NE") else -1
    is_diag = dname in ("SE", "SW", "NE", "NW")
    scale_x = 0.78 if is_diag else 1.0
    cx = 28.0 + lean * 0.4 * fwd

    far_sx, far_lift = (lsx, llift) if fwd > 0 else (rsx, rlift)
    near_sx, near_lift = (rsx, rlift) if fwd > 0 else (lsx, llift)
    far_y_base = 44.4 if is_diag else 44.7
    near_y_base = 44.9  # outer ink lands cleanly at y=46!

    for is_far, sx, lift, y_base in (
        (True,  far_sx,  far_lift,  far_y_base),
        (False, near_sx, near_lift, near_y_base),
    ):
        hx_ = cx + (-1.0 if is_far else 1.0) * (fwd if dname not in ("NE", "NW") else -fwd)
        fx = hx_ + sx * scale_x * fwd
        fy = y_base - lift
        kx = (hx_ + fx) * 0.5 + fwd * (1.6 + lift * 0.45)
        ky = (hip_y + fy) * 0.5 - lift * 0.35
        pal = STEEL_FAR if is_far else STEEL_NEAR
        bpal = BOOT_FAR if is_far else BOOT_NEAR
        draw_leg_segment(L, (hx_, hip_y), (kx, ky), (fx, fy), pal, bpal, fwd, is_far=is_far, sn_view=False)

    return L.to_image(outline=True)


def draw_back_cape(dname, col):
    """Billowing crimson cape drawn BEHIND legs & torso for E/W/SE/SW/S."""
    bob, lean, _, _, _, _, wave = RUN_PHASES[col]
    L = Layer()
    y = bob
    if dname in ("E", "W"):
        fwd = 1 if dname == "E" else -1
        sx = 25.5 if fwd > 0 else 29.5
        tail_x = sx - fwd * (9.5 + wave * 1.5)
        mid_x = sx - fwd * (5.2 + wave * 0.7)
        hem_y = 41.8 + y - max(0, wave) * 0.8
        L.poly([
            (sx, 25.5 + y),
            (sx - fwd * 2.5, 25.5 + y),
            (tail_x - fwd * 1.4, hem_y - 2.2),
            (tail_x + fwd * 1.8, hem_y + 0.6),
            (mid_x + fwd * 3.0, hem_y - 0.6),
            (sx + fwd * 1.0, 35.5 + y),
        ], CAPE[2])
        L.poly([
            (sx - fwd * 1.5, 27.5 + y),
            (tail_x + fwd * 0.6, hem_y - 0.3),
            (tail_x + fwd * 2.4, hem_y + 0.4),
            (mid_x + fwd * 2.0, 34.0 + y),
        ], CAPE[1], only_opaque=True)
        L.line(sx - fwd * 1.0, 27.0 + y, tail_x + fwd * 0.2, hem_y - 2.2, CAPE[4], 2.2, 1.5)
        L.line(sx - fwd * 1.2, 28.0 + y, mid_x - fwd * 0.8, 34.8 + y, CAPE[5], 1.1, 0.8)
        return L.to_image(outline=True)

    if dname in ("SE", "SW"):
        fwd = 1 if dname == "SE" else -1
        sx = 24.6 if fwd > 0 else 30.4
        tail_x = sx - fwd * (8.0 + wave * 1.3)
        hem_y = 42.0 + y - max(0, wave) * 0.7
        # Tapered heroic billowing cape silhouette (not boxy!)
        L.poly([
            (sx + fwd * 2.0, 27.5 + y),
            (sx - fwd * 1.8, 28.0 + y),
            (tail_x - fwd * 0.8, hem_y - 1.6),
            (tail_x + fwd * 2.4, hem_y + 0.5),
            (sx + fwd * 3.5, 39.8 + y),
        ], CAPE[2])
        L.line(sx - fwd * 0.8, 29.0 + y, tail_x + fwd * 0.5, hem_y - 1.4, CAPE[4], 1.8, 1.1)
        L.line(tail_x + fwd * 1.2, hem_y - 0.4, tail_x + fwd * 2.6, hem_y + 0.2, CAPE[1], 1.2, 0.9)
        return L.to_image(outline=True)

    if dname == "S":
        sway = (1.1 if col < 3 else -1.1) + wave * 0.4
        flare = 1.2 + abs(wave) * 0.7
        hem_y = 42.4 + y
        L.poly([
            (21.0, 31.0 + y), (35.0, 31.0 + y),
            (37.2 + flare + sway * 0.4, hem_y),
            (18.8 - flare + sway * 0.4, hem_y),
        ], CAPE[2])
        L.poly([
            (20.0, 34.0 + y), (24.0, 34.0 + y),
            (22.5 - flare * 0.5, hem_y), (18.8 - flare + sway * 0.4, hem_y),
        ], CAPE[4], only_opaque=True)
        L.poly([
            (32.0, 34.0 + y), (36.0, 34.0 + y),
            (37.2 + flare + sway * 0.4, hem_y), (33.5 + flare * 0.5, hem_y),
        ], CAPE[3], only_opaque=True)
        return L.to_image(outline=True)

    return None


def draw_front_cape_or_tabard(dname, col, is_guard=False):
    """Animated crimson cape OVER back (N/NE/NW) or cream tabard over hips (S/SE/SW)."""
    bob, lean, _, _, _, _, wave = RUN_PHASES[col]
    L = Layer()
    y = bob

    if dname == "N":
        sway = (1.4 if col < 3 else -1.4) + wave * 0.5
        flare = 1.0 + max(0, wave) * 0.8
        hem_y = 41.0 + y - (0.7 if col in (2, 5) else 0.0)
        L.poly([
            (20.2, 31.5 + y), (35.2, 31.5 + y),
            (37.2 + flare + sway, hem_y),
            (32.5 + sway * 0.8, hem_y - 0.8),
            (27.8 + sway * 0.6, hem_y + 0.4),
            (23.0 + sway * 0.8, hem_y - 0.8),
            (18.2 - flare + sway, hem_y),
        ], CAPE[3])
        L.line(23.2, 31.8 + y, 22.0 - flare * 0.4 + sway, hem_y - 0.6, CAPE[1], 1.5, 1.3)
        L.line(28.0, 31.8 + y, 28.0 + sway * 0.7, hem_y - 0.2, CAPE[2], 1.4, 1.3)
        L.line(32.6, 31.8 + y, 33.8 + flare * 0.4 + sway, hem_y - 0.6, CAPE[1], 1.5, 1.3)
        L.line(21.2, 32.2 + y, 19.8 - flare * 0.5 + sway, hem_y - 0.8, CAPE[5], 1.2, 1.0)
        L.line(25.6, 32.2 + y, 25.0 + sway * 0.7, hem_y - 0.6, CAPE[4], 1.2, 1.0)
        L.line(18.5 - flare + sway, hem_y, 37.0 + flare + sway, hem_y, CAPE[0], 0.9)
        return L.to_image(outline=True)

    if dname in ("NE", "NW"):
        fwd = 1 if dname == "NE" else -1
        hem_y = 41.2 + y - (0.6 if col in (2, 5) else 0.0)
        sx_back = 21.5 if fwd > 0 else 33.5
        sx_front = 31.5 if fwd > 0 else 23.5
        trail = sx_back - fwd * (5.2 + wave * 1.1)
        front_hem = sx_front - fwd * (1.2 + wave * 0.4)
        L.poly([
            (sx_back, 31.5 + y),
            (sx_front, 31.5 + y),
            (front_hem, hem_y),
            ((trail + front_hem) * 0.5, hem_y - 0.7),
            (trail, hem_y - 0.6),
        ], CAPE[3])
        L.line((sx_back + sx_front) * 0.5, 32.0 + y, (trail + front_hem) * 0.5, hem_y - 0.5, CAPE[1], 1.4, 1.2)
        L.line(sx_back + fwd * 1.4, 32.2 + y, trail + fwd * 1.5, hem_y - 1.0, CAPE[5], 1.2, 1.0)
        return L.to_image(outline=True)

    if dname == "S" and not is_guard:
        sway = 0.9 if col < 3 else -0.9
        L.poly([
            (26.2, 34.5 + y), (29.8, 34.5 + y),
            (30.4 + sway, 40.4 + y), (25.6 + sway, 40.4 + y)
        ], TABARD[2])
        L.line(26.2, 35.0 + y, 25.8 + sway, 40.0 + y, TABARD[3], 0.8)
        L.line(29.8, 35.0 + y, 30.2 + sway, 40.0 + y, TABARD[3], 0.8)
        L.line(27.0, 35.5 + y, 27.0 + sway * 0.8, 39.6 + y, TABARD[1], 0.9)
        return L.to_image(outline=True)

    if dname in ("SE", "SW") and not is_guard:
        fwd = 1 if dname == "SE" else -1
        cx = 28.5 if fwd > 0 else 26.5
        sway = (0.7 if col < 3 else -0.7) * fwd
        L.poly([
            (cx - 1.5, 34.8 + y), (cx + 1.5, 34.8 + y),
            (cx + 1.8 + sway, 40.0 + y), (cx - 1.6 + sway, 40.0 + y)
        ], TABARD[2])
        L.line(cx + 1.4, 35.2 + y, cx + 1.6 + sway, 39.6 + y, TABARD[3], 0.8)
        return L.to_image(outline=True)

    return None


def composite_cell(base_cell, dname, col, is_guard=False):
    bob, lean, _, _, _, _, _ = RUN_PHASES[col]
    fwd = 1 if dname in ("E", "SE", "NE") else (-1 if dname in ("W", "SW", "NW") else 0)
    dx_upper = lean * fwd if dname in ("E", "W", "SE", "SW", "NE", "NW") else 0

    upper = extract_upper_body(base_cell, dname, is_guard=is_guard)
    legs_img = draw_running_legs(dname, col)
    back_cape = draw_back_cape(dname, col)
    front_cloth = draw_front_cape_or_tabard(dname, col, is_guard=is_guard)

    canvas = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    if back_cape is not None:
        canvas.alpha_composite(back_cape)
    canvas.alpha_composite(legs_img)

    if dname in ("N", "NE", "NW") and front_cloth is not None:
        canvas.alpha_composite(upper, (dx_upper, bob))
        fpx = front_cloth.load()
        cpx = canvas.load()
        for y in range(29, 35):
            for x in range(CW):
                if fpx[x, y] == INK and cpx[x, y][3] >= 128 and is_red_cape(*cpx[x, y][:3]):
                    fpx[x, y] = (0, 0, 0, 0)
        canvas.alpha_composite(front_cloth)
    else:
        if front_cloth is not None:
            canvas.alpha_composite(front_cloth)
        canvas.alpha_composite(upper, (dx_upper, bob))

    # Strict binary alpha + keep bottom margin clear (y <= 46, never touching y=47 cell edge!)
    px = canvas.load()
    for y in range(CH):
        for x in range(CW):
            r, g, b, a = px[x, y]
            if a < 128 or y >= CH - 1:
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = (r, g, b, 255)

    # Seal any exposed non-ink interior pixel on outer silhouette edge (kept strictly inside y <= 46)
    to_ink = []
    for y in range(1, CH - 1):
        for x in range(1, CW - 1):
            if px[x, y][3] >= 128:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < CW and 0 <= ny < CH:
                    nc = px[nx, ny]
                    if nc[3] >= 128 and nc != INK:
                        to_ink.append((x, y))
                        break
    for x, y in to_ink:
        if 1 <= x < CW - 1 and 1 <= y <= 46:
            px[x, y] = INK

    return canvas


def build_all():
    idle = Image.open(SPR / "hiep-si-idle-8dir.png").convert("RGBA")
    move_out = Image.new("RGBA", (CW * 6, CH * 8), (0, 0, 0, 0))
    for r, dname in enumerate(DIRS):
        base = idle.crop((r * CW, 0, (r + 1) * CW, CH))
        for col in range(6):
            cell = composite_cell(base, dname, col, is_guard=False)
            move_out.paste(cell, (col * CW, r * CH))
    move_path = SPR / "hiep-si-move-8dir.png"
    move_out.save(move_path)
    print(f"wrote {move_path} ({move_out.size})")

    guard_path = SPR / "hiep-si-guard-8dir.png"
    guard_in = Image.open(guard_path).convert("RGBA")
    guard_out = guard_in.copy()
    for r, dname in enumerate(DIRS):
        base_guard = guard_in.crop((6 * CW, r * CH, 7 * CW, (r + 1) * CH))
        for col in range(6):
            cell = composite_cell(base_guard, dname, col, is_guard=True)
            guard_out.paste(cell, (col * CW, r * CH))
    guard_out.save(guard_path)
    print(f"wrote {guard_path} ({guard_out.size}, runCols 0..5 upgraded, cols 6..7 preserved)")


if __name__ == "__main__":
    build_all()
