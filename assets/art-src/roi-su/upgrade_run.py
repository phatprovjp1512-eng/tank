#!/usr/bin/env python3
"""Upgrade Rối Sư 8-direction run cycles (move-8dir & control-8dir runCols).

Preserves 100% of the approved 42px anime-chibi head, shaggy crimson hair,
sleepy amber eyes, open cream shirt, high umber coat, crimson waist sash, and
golden puppet cross-bar from assets/sprites/roi-su-idle-8dir.png (and col 6 of
roi-su-control-8dir.png), eliminates all horizontal waist-seam tears, and
composites a fluid 6-frame agile gothic run cycle with articulated legs,
brass-trimmed boots, and billowing split coat-tails.

Run from repository root:
    python3 assets/art-src/roi-su/upgrade_run.py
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
# Exact palette ramps sampled from roi-su-idle-8dir.png (+ crisp brass trim matching his cuffs/hem)
PANTS_NEAR = [hx("#231826"), hx("#352b39"), hx("#4d3c4a"), hx("#685360")]
PANTS_FAR  = [hx("#1b1320"), hx("#281e2c"), hx("#372e3c")]
BOOT_NEAR  = [hx("#1c1420"), hx("#2e2331"), hx("#4a3a49"), hx("#9e7b63"), hx("#d4b282")]
BOOT_FAR   = [hx("#16101b"), hx("#241b28"), hx("#382b3a"), hx("#755551")]
COAT       = [hx("#2c1e2e"), hx("#3d2a39"), hx("#503c49"), hx("#644d56"), hx("#7a5f63")]
GOLD_TRIM  = [hx("#755551"), hx("#a6805f"), hx("#d4b282")]
SASH       = [hx("#521d37"), hx("#752b46"), hx("#8c344d")]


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


def is_crossbar_pixel(dname, x, y, r, g, b):
    """Preserve Rối Sư's extended hands and wooden cross-bar in control-8dir."""
    if dname == "E" and x >= 33 and 24 <= y <= 37:
        return True
    if dname == "W" and x <= 22 and 24 <= y <= 37:
        return True
    if dname in ("NE", "SE") and x >= 33 and 24 <= y <= 37:
        return True
    if dname in ("NW", "SW") and x <= 22 and 24 <= y <= 37:
        return True
    if dname in ("S", "N") and y <= 35:
        return True
    return False


def extract_upper_body(base_cell, dname, is_control=False):
    """Extract clean upper body (head, hair, face, collar, torso, crimson sash, sleeves, cross-bar)
    down to y=35..36, removing ONLY static lower coat-tails & static legs so animated layers seal cleanly."""
    upper = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    px = base_cell.load()
    upx = upper.load()

    for y in range(CH):
        for x in range(CW):
            c = px[x, y]
            if c[3] < 128:
                continue
            r, g, b, _ = c

            if is_control and is_crossbar_pixel(dname, x, y, r, g, b):
                upx[x, y] = c
                continue

            if dname == "N":
                if y <= 34:
                    upx[x, y] = c
            elif dname in ("NE", "NW"):
                if y <= 34:
                    upx[x, y] = c
            elif dname in ("E", "W"):
                if y <= 34:
                    upx[x, y] = c
                elif y == 35 and 23 <= x <= 32:
                    upx[x, y] = c
            elif dname in ("SE", "SW"):
                if y <= 34:
                    upx[x, y] = c
                elif y == 35 and 20 <= x <= 35:
                    upx[x, y] = c
            elif dname == "S":
                if y <= 35:
                    upx[x, y] = c
                elif y == 36 and 18 <= x <= 37:
                    # Keep outer sleeve/cuff hints cleanly connected
                    if x <= 22 or x >= 34:
                        upx[x, y] = c
    return upper


# 6-frame nimble gothic puppeteer run kinematics:
# (bob_y, lean_x, right_sx, right_lift, left_sx, left_lift, coat_wave)
RUN_PHASES = [
    # col 0: Wide Contact R
    (0,  1,  5.8, 0.0, -5.4, 1.6,  0.0),
    # col 1: Squash R (body +1, trailing leg high kick)
    (1,  1,  1.2, 0.0, -2.5, 3.4,  1.4),
    # col 2: Drive R (body -1, front knee driving forward high)
    (-1, 1, -3.8, 0.8,  3.6, 3.1, -0.9),
    # col 3: Wide Contact L
    (0,  1, -5.4, 1.6,  5.8, 0.0,  0.4),
    # col 4: Squash L
    (1,  1, -2.5, 3.4,  1.2, 0.0,  1.6),
    # col 5: Drive L
    (-1, 1,  3.6, 3.1, -3.8, 0.8, -0.7),
]


def draw_gothic_leg(L, hip, knee, foot, pal, bpal, fwd_dir, is_far=False, sn_view=False):
    """Draw slim tailored dark trousers + pointed gothic boot with subtle brass cuff trim."""
    w_hip = 2.9 if not sn_view else 3.1
    w_knee = 2.6 if not sn_view else 2.8
    w_ank = 2.3 if not sn_view else 2.4
    L.line(hip[0], hip[1], knee[0], knee[1], pal[1], w_hip, w_knee)
    L.line(knee[0], knee[1], foot[0], foot[1] - 2.6, pal[1], w_knee, w_ank)

    if not sn_view:
        L.line(hip[0] + 0.4 * fwd_dir, hip[1] + 0.5, knee[0] + 0.5 * fwd_dir, knee[1], pal[2], 1.0, 0.9)
        if not is_far:
            L.dpx(knee[0] + 0.5 * fwd_dir, knee[1], pal[3])
    else:
        L.line(hip[0] - 0.3, hip[1] + 0.5, knee[0] - 0.3, knee[1], pal[2], 1.0, 0.9)
        if not is_far:
            L.dpx(knee[0] - 0.3, knee[1], pal[3])

    fx, fy = foot
    if sn_view:
        L.poly([
            (fx - 1.7, fy - 3.0), (fx + 1.7, fy - 3.0),
            (fx + 2.0, fy + 0.2), (fx - 2.0, fy + 0.2),
        ], bpal[1])
        # Crisp boot cuff with brass buckle accent (helps readability on #2a2640 floor!)
        L.line(fx - 1.5, fy - 2.8, fx + 1.5, fy - 2.8, bpal[2], 0.9)
        L.dpx(fx, fy - 2.8, bpal[3] if is_far else bpal[4])
        if not is_far:
            L.dpx(fx - 0.4, fy - 1.0, bpal[2])
    else:
        toe = 2.1 * fwd_dir
        heel = -1.4 * fwd_dir
        x_a, x_b = (fx + heel, fx + toe) if fwd_dir > 0 else (fx + toe, fx + heel)
        L.poly([
            (fx - 1.5, fy - 3.0), (fx + 1.5, fy - 3.0),
            (x_b + 0.3, fy + 0.2), (x_a - 0.3, fy + 0.2),
        ], bpal[1])
        L.line(fx - 1.2, fy - 2.8, fx + 1.2, fy - 2.8, bpal[2], 0.9)
        L.dpx(fx + 0.4 * fwd_dir, fy - 2.8, bpal[3] if is_far else bpal[4])
        if not is_far:
            L.dpx(fx + 1.0 * fwd_dir, fy - 0.8, bpal[2])


def draw_running_legs(dname, col):
    bob, lean, rsx, rlift, lsx, llift, _ = RUN_PHASES[col]
    L = Layer()
    hip_y = 33.6 + bob

    if dname in ("S", "N"):
        s_phases = [
            (0.0, 3.2, -0.3,  0.3, True,  False),
            (0.0, 1.7,  0.0,  0.0, True,  False),
            (2.5, 0.2, -0.4,  0.2, False, True),
            (3.2, 0.0,  0.3, -0.3, False, True),
            (1.7, 0.0,  0.0,  0.0, False, True),
            (0.2, 2.5,  0.2, -0.4, True,  False),
        ]
        ll, rl, ldx, rdx, lfwd, rfwd = s_phases[col]
        legs_data = [
            (24.9 + ldx, ll, lfwd, -1),
            (30.6 + rdx, rl, rfwd,  1),
        ]
        legs_data.sort(key=lambda item: item[2])
        for hx_, lift, is_near, side in legs_data:
            foot_y = 44.8 - lift  # outer outline lands cleanly at y=46!
            hip = (hx_, hip_y)
            knee = (hx_ + side * (0.5 if lift > 1.2 else 0.1), (hip_y + foot_y) * 0.5 - lift * 0.25)
            foot = (hx_ + side * 0.2, foot_y)
            pal = PANTS_NEAR if is_near else PANTS_FAR
            bpal = BOOT_NEAR if is_near else BOOT_FAR
            draw_gothic_leg(L, hip, knee, foot, pal, bpal, 1, is_far=not is_near, sn_view=True)
        return L.to_image(outline=True)

    fwd = 1 if dname in ("E", "SE", "NE") else -1
    is_diag = dname in ("SE", "SW", "NE", "NW")
    scale_x = 0.78 if is_diag else 1.0
    cx = 28.0 + lean * 0.4 * fwd

    far_sx, far_lift = (lsx, llift) if fwd > 0 else (rsx, rlift)
    near_sx, near_lift = (rsx, rlift) if fwd > 0 else (lsx, llift)
    far_y_base = 44.4 if is_diag else 44.7
    near_y_base = 44.9

    for is_far, sx, lift, y_base in (
        (True,  far_sx,  far_lift,  far_y_base),
        (False, near_sx, near_lift, near_y_base),
    ):
        hx_ = cx + (-0.9 if is_far else 0.9) * (fwd if dname not in ("NE", "NW") else -fwd)
        fx = hx_ + sx * scale_x * fwd
        fy = y_base - lift
        kx = (hx_ + fx) * 0.5 + fwd * (1.7 + lift * 0.45)
        ky = (hip_y + fy) * 0.5 - lift * 0.35
        pal = PANTS_FAR if is_far else PANTS_NEAR
        bpal = BOOT_FAR if is_far else BOOT_NEAR
        draw_gothic_leg(L, (hx_, hip_y), (kx, ky), (fx, fy), pal, bpal, fwd, is_far=is_far, sn_view=False)

    return L.to_image(outline=True)


def draw_back_coat_tail(dname, col):
    """Billowing umber coat-tail with crisp gold/brass hem drawn BEHIND legs for E/W/SE/SW/S."""
    bob, lean, _, _, _, _, wave = RUN_PHASES[col]
    L = Layer()
    y = bob

    if dname in ("E", "W"):
        fwd = 1 if dname == "E" else -1
        sx = 25.8 if fwd > 0 else 29.2
        tail_x = sx - fwd * (8.6 + wave * 1.4)
        hem_y = 41.2 + y - max(0, wave) * 0.8
        L.poly([
            (sx + fwd * 1.4, 32.5 + y),
            (sx - fwd * 1.6, 32.5 + y),
            (tail_x - fwd * 0.8, hem_y - 1.6),
            (tail_x + fwd * 2.2, hem_y + 0.6),
            (sx + fwd * 0.6, 38.2 + y),
        ], COAT[2])
        # Highlight fold + bright brass hem trim
        L.line(sx - fwd * 0.8, 33.4 + y, tail_x + fwd * 0.2, hem_y - 1.2, COAT[3], 1.5, 1.0)
        L.line(tail_x - fwd * 0.4, hem_y - 1.2, tail_x + fwd * 2.2, hem_y + 0.3, GOLD_TRIM[2], 1.0, 1.0)
        L.line(tail_x + fwd * 2.0, hem_y + 0.1, sx + fwd * 0.6, 37.8 + y, GOLD_TRIM[1], 0.9, 0.8)
        return L.to_image(outline=True)

    if dname in ("SE", "SW"):
        fwd = 1 if dname == "SE" else -1
        sx = 24.4 if fwd > 0 else 30.6
        tail_x = sx - fwd * (6.8 + wave * 1.2)
        hem_y = 41.4 + y - max(0, wave) * 0.6
        # Back flowing flap
        L.poly([
            (sx + fwd * 2.2, 33.0 + y),
            (sx - fwd * 1.5, 33.2 + y),
            (tail_x, hem_y - 1.2),
            (tail_x + fwd * 2.8, hem_y + 0.6),
            (sx + fwd * 3.0, 39.2 + y),
        ], COAT[2])
        L.line(sx - fwd * 0.6, 34.0 + y, tail_x + fwd * 0.6, hem_y - 0.8, COAT[3], 1.4, 1.0)
        L.line(tail_x + fwd * 0.2, hem_y - 0.8, tail_x + fwd * 2.6, hem_y + 0.4, GOLD_TRIM[2], 0.9)
        return L.to_image(outline=True)

    if dname == "S":
        # Open coat flaps flanking outer thighs, swinging with stride!
        sway = (1.1 if col < 3 else -1.1) + wave * 0.35
        flare = 1.4 + abs(wave) * 0.6
        hem_y = 41.2 + y
        # Left coat flap
        L.poly([
            (20.6, 33.5 + y), (25.2, 33.5 + y),
            (24.0 + sway * 0.5, hem_y), (18.6 - flare + sway * 0.4, hem_y - 0.6),
        ], COAT[2])
        L.line(24.8, 34.0 + y, 23.8 + sway * 0.5, hem_y - 0.2, GOLD_TRIM[2], 0.9)
        L.line(19.0 - flare + sway * 0.4, hem_y - 0.5, 23.8 + sway * 0.5, hem_y, GOLD_TRIM[1], 0.9)
        # Right coat flap
        L.poly([
            (30.4, 33.5 + y), (35.0, 33.5 + y),
            (37.0 + flare + sway * 0.4, hem_y - 0.6), (31.6 + sway * 0.5, hem_y),
        ], COAT[2])
        L.line(30.8, 34.0 + y, 31.8 + sway * 0.5, hem_y - 0.2, GOLD_TRIM[2], 0.9)
        L.line(31.8 + sway * 0.5, hem_y, 36.6 + flare + sway * 0.4, hem_y - 0.5, GOLD_TRIM[1], 0.9)
        return L.to_image(outline=True)

    return None


def draw_back_view_coat_tails(dname, col):
    """Split umber coat-tails OVER the back/hips for N/NE/NW with dynamic V-slit & crisp brass hem
    that reveals pumping boots cleanly at y=40..46 AND boosts back-view dark-floor readability."""
    bob, lean, _, _, _, _, wave = RUN_PHASES[col]
    L = Layer()
    y = bob

    if dname == "N":
        sway = (1.3 if col < 3 else -1.3) + wave * 0.45
        flare = 0.6 + max(0, wave) * 0.55
        hem_y = 40.6 + y - (0.6 if col in (2, 5) else 0.0)
        # Sleek gothic split coat-tails parting around an inverted V-vent at x=27.8!
        L.poly([
            (20.8, 33.0 + y), (34.6, 33.0 + y),
            (35.4 + flare + sway, hem_y),
            (30.8 + sway * 0.8, hem_y + 0.2),
            (27.8 + sway * 0.5, 37.2 + y),  # crisp V-slit center!
            (24.8 + sway * 0.8, hem_y + 0.2),
            (20.2 - flare + sway, hem_y),
        ], COAT[2])
        # Lighter fold highlights
        L.line(22.2, 33.6 + y, 21.4 - flare * 0.4 + sway, hem_y - 0.8, COAT[3], 1.4, 1.1)
        L.line(33.2, 33.6 + y, 34.0 + flare * 0.4 + sway, hem_y - 0.8, COAT[3], 1.4, 1.1)
        # Crisp gold/brass V-slit & bottom hem trim
        L.line(20.6 - flare + sway, hem_y - 0.2, 24.8 + sway * 0.8, hem_y, GOLD_TRIM[2], 1.0)
        L.line(24.8 + sway * 0.8, hem_y, 27.8 + sway * 0.5, 37.4 + y, GOLD_TRIM[2], 0.95)
        L.line(27.8 + sway * 0.5, 37.4 + y, 30.8 + sway * 0.8, hem_y, GOLD_TRIM[2], 0.95)
        L.line(30.8 + sway * 0.8, hem_y, 35.0 + flare + sway, hem_y - 0.2, GOLD_TRIM[2], 1.0)
        return L.to_image(outline=True)

    if dname in ("NE", "NW"):
        fwd = 1 if dname == "NE" else -1
        hem_y = 40.8 + y - (0.6 if col in (2, 5) else 0.0)
        sx_back = 21.8 if fwd > 0 else 33.2
        sx_front = 32.8 if fwd > 0 else 22.2
        trail = sx_back - fwd * (4.6 + wave * 1.1)
        mid = (sx_back + sx_front) * 0.5 - fwd * 1.2
        front_hem = sx_front - fwd * (0.4 + wave * 0.3)
        L.poly([
            (sx_back, 33.0 + y),
            (sx_front, 33.0 + y),
            (front_hem, hem_y - 0.4),
            (mid + fwd * 1.8, 37.6 + y),
            (trail + fwd * 2.4, hem_y + 0.3),
            (trail, hem_y - 0.6),
        ], COAT[2])
        L.line(sx_back + fwd * 1.5, 33.6 + y, trail + fwd * 1.5, hem_y - 0.8, COAT[3], 1.4, 1.1)
        # Gold hem trim
        L.line(trail + fwd * 0.4, hem_y - 0.4, trail + fwd * 2.4, hem_y + 0.1, GOLD_TRIM[2], 1.0)
        L.line(trail + fwd * 2.4, hem_y + 0.1, mid + fwd * 1.8, 37.8 + y, GOLD_TRIM[1], 0.9)
        L.line(mid + fwd * 1.8, 37.8 + y, front_hem, hem_y - 0.4, GOLD_TRIM[2], 0.95)
        return L.to_image(outline=True)

    return None


def draw_sash_bridge(dname, col):
    """Ensure continuous crimson waist sash / coat front bridge on S/SE/SW so upper torso meets legs seamlessly."""
    bob, lean, _, _, _, _, _ = RUN_PHASES[col]
    L = Layer()
    y = bob
    if dname == "S":
        L.poly([(24.0, 33.0 + y), (31.6, 33.0 + y), (31.2, 35.8 + y), (24.4, 35.8 + y)], SASH[1])
        L.line(24.6, 33.8 + y, 31.0, 33.8 + y, SASH[2], 1.0)
        return L.to_image(outline=False)
    if dname in ("SE", "SW"):
        fwd = 1 if dname == "SE" else -1
        cx = 28.5 if fwd > 0 else 26.5
        L.poly([(cx - 3.2, 33.0 + y), (cx + 3.2, 33.0 + y), (cx + 2.8, 35.6 + y), (cx - 2.8, 35.6 + y)], SASH[1])
        return L.to_image(outline=False)
    return None


def composite_cell(base_cell, dname, col, is_control=False):
    bob, lean, _, _, _, _, _ = RUN_PHASES[col]
    fwd = 1 if dname in ("E", "SE", "NE") else (-1 if dname in ("W", "SW", "NW") else 0)
    dx_upper = lean * fwd if dname in ("E", "W", "SE", "SW", "NE", "NW") else 0

    upper = extract_upper_body(base_cell, dname, is_control=is_control)
    legs_img = draw_running_legs(dname, col)
    back_coat = draw_back_coat_tail(dname, col)
    front_coat = draw_back_view_coat_tails(dname, col)
    sash_bridge = draw_sash_bridge(dname, col)

    canvas = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    if back_coat is not None:
        canvas.alpha_composite(back_coat)
    canvas.alpha_composite(legs_img)

    if dname in ("N", "NE", "NW") and front_coat is not None:
        canvas.alpha_composite(upper, (dx_upper, bob))
        # Strip top horizontal outline ink of front_coat where it overlaps upper coat cleanly
        fpx = front_coat.load()
        cpx = canvas.load()
        for y in range(30, 36):
            for x in range(CW):
                if fpx[x, y] == INK and cpx[x, y][3] >= 128 and cpx[x, y] != INK:
                    fpx[x, y] = (0, 0, 0, 0)
        canvas.alpha_composite(front_coat)
    else:
        if sash_bridge is not None:
            canvas.alpha_composite(sash_bridge, (dx_upper, 0))
        canvas.alpha_composite(upper, (dx_upper, bob))

    # Strict binary alpha + keep bottom margin clear (y <= 46)
    px = canvas.load()
    for y in range(CH):
        for x in range(CW):
            r, g, b, a = px[x, y]
            if a < 128 or y >= CH - 1:
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = (r, g, b, 255)

    # Seal any exposed non-ink interior pixel on outer silhouette edge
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
    idle = Image.open(SPR / "roi-su-idle-8dir.png").convert("RGBA")
    move_out = Image.new("RGBA", (CW * 6, CH * 8), (0, 0, 0, 0))
    for r, dname in enumerate(DIRS):
        base = idle.crop((r * CW, 0, (r + 1) * CW, CH))
        for col in range(6):
            cell = composite_cell(base, dname, col, is_control=False)
            move_out.paste(cell, (col * CW, r * CH))
    move_path = SPR / "roi-su-move-8dir.png"
    move_out.save(move_path)
    print(f"wrote {move_path} ({move_out.size})")

    # Also upgrade roi-su-control-8dir.png runCols 0..5 while keeping idleCol (6) intact!
    ctrl_path = SPR / "roi-su-control-8dir.png"
    ctrl_in = Image.open(ctrl_path).convert("RGBA")
    ctrl_out = ctrl_in.copy()
    for r, dname in enumerate(DIRS):
        base_ctrl = ctrl_in.crop((6 * CW, r * CH, 7 * CW, (r + 1) * CH))
        for col in range(6):
            cell = composite_cell(base_ctrl, dname, col, is_control=True)
            ctrl_out.paste(cell, (col * CW, r * CH))
    ctrl_out.save(ctrl_path)
    print(f"wrote {ctrl_path} ({ctrl_out.size}, runCols 0..5 upgraded, col 6 preserved)")


if __name__ == "__main__":
    build_all()
