#!/usr/bin/env python3
"""Build Rối Sư's dedicated 8-direction 6-frame Q action sheet (roi-su-dash-8dir.png).

Preserves 100% of Rối Sư's approved painterly 42px anime-chibi head, shaggy crimson
hair, sleepy amber eyes, open cream shirt, high umber gothic coat, and crimson sash
from assets/sprites/roi-su-idle-8dir.png, and composes 6 dynamic keyframes per direction
in 64x60 cells (anchor [32, 57]):
  - col 0 (launch) : low coiled crouch-launch anticipation, coat flaring back
  - col 1 (lunge)  : high-speed forward aerodynamic lunge, trailing leg lifted, coat streaming back, thrust streak
  - col 2 (sweep)  : wide full-body forward cross-slash extension with violet-gold crescent arc
  - col 3 (brake)  : low anime slide-brake follow-through, dagger swept across, cross-bar ready
  - col 4 (summon) : Q0 summon / Q3 sky-ascent raised golden cross-bar + billowing coat + silk strands
  - col 5 (plunge) : Q3 drill dive tucked plunge with coattails whipping upward in vertical slipstream

Run from repository root:
    python3 assets/art-src/roi-su/build_dash.py
"""
import math
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SPR = ROOT / "assets" / "sprites"

DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
CW, CH = 64, 60
OX, OY = 4, 11  # maps 56x48 anchor [28,46] -> 64x60 anchor [32,57]
SS = 4


def hx(s):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)


INK        = hx("#14101d")
PANTS_NEAR = [hx("#231826"), hx("#352b39"), hx("#4d3c4a"), hx("#685360")]
PANTS_FAR  = [hx("#1b1320"), hx("#281e2c"), hx("#372e3c")]
BOOT_NEAR  = [hx("#1c1420"), hx("#2e2331"), hx("#4a3a49"), hx("#9e7b63"), hx("#d4b282")]
BOOT_FAR   = [hx("#16101b"), hx("#241b28"), hx("#382b3a"), hx("#755551")]
COAT       = [hx("#2c1e2e"), hx("#3d2a39"), hx("#503c49"), hx("#644d56"), hx("#7a5f63")]
GOLD       = [hx("#755551"), hx("#a6805f"), hx("#d4b282"), hx("#fff0ac")]
SASH       = [hx("#521d37"), hx("#752b46"), hx("#8c344d")]
SKIN       = [hx("#b88672"), hx("#f0c6ad")]
VIOLET     = [hx("#4c1d70"), hx("#9333ea"), hx("#c084fc"), hx("#f5d0fe"), hx("#ffffff")]


class Layer:
    """4x supersampled binary-alpha layer in 64x60 cell coordinates."""
    def __init__(self, w=CW, h=CH):
        self.w, self.h = w, h
        self.W, self.H = w * SS, h * SS
        self.buf = [[None] * self.W for _ in range(self.H)]
        self.crisp = []

    def ell(self, cx, cy, rx, ry, c, only_opaque=False):
        CX, CY, RX, RY = cx * SS, cy * SS, max(0.25, rx) * SS, max(0.25, ry) * SS
        for Y in range(max(0, int(CY - RY) - 1), min(self.H, int(CY + RY) + 2)):
            for X in range(max(0, int(CX - RX) - 1), min(self.W, int(CX + RX) + 2)):
                if ((X + 0.5 - CX) / RX) ** 2 + ((Y + 0.5 - CY) / RY) ** 2 <= 1.0:
                    if only_opaque and self.buf[Y][X] is None:
                        continue
                    self.buf[Y][X] = c

    def line(self, x0, y0, x1, y1, c, w0=1.0, w1=None, only_opaque=False):
        w1 = w0 if w1 is None else w1
        ax, ay, bx, by = x0 * SS, y0 * SS, x1 * SS, y1 * SS
        r0, r1 = w0 * SS * 0.5, w1 * SS * 0.5
        rm = max(r0, r1)
        dx, dy = bx - ax, by - ay
        L2 = dx * dx + dy * dy or 1.0
        for Y in range(max(0, int(min(ay, by) - rm) - 1), min(self.H, int(max(ay, by) + rm) + 2)):
            for X in range(max(0, int(min(ax, bx) - rm) - 1), min(self.W, int(max(ax, bx) + rm) + 2)):
                t = max(0.0, min(1.0, ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L2))
                qx, qy = ax + dx * t, ay + dy * t
                r = r0 + (r1 - r0) * t
                if (X + 0.5 - qx) ** 2 + (Y + 0.5 - qy) ** 2 <= r * r:
                    if only_opaque and self.buf[Y][X] is None:
                        continue
                    self.buf[Y][X] = c

    def poly(self, pts, c, only_opaque=False):
        P = [(x * SS, y * SS) for x, y in pts]
        ys = [p[1] for p in P]
        for Y in range(max(0, int(min(ys))), min(self.H, int(max(ys)) + 2)):
            yc = Y + 0.5
            xs = []
            for i in range(len(P)):
                (x0, y0), (x1, y1) = P[i], P[(i + 1) % len(P)]
                if (y0 <= yc < y1) or (y1 <= yc < y0):
                    xs.append(x0 + (yc - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for X in range(max(0, int(math.floor(a + 0.5))), min(self.W, int(math.floor(b + 0.5)))):
                    if only_opaque and self.buf[Y][X] is None:
                        continue
                    self.buf[Y][X] = c

    def arc(self, cx, cy, r_out, r_in, a0, a1, c, tapered=False):
        CX, CY = cx * SS, cy * SS
        RO, RI = r_out * SS, r_in * SS
        span = (a1 - a0) % (math.pi * 2)
        for Y in range(max(0, int(CY - RO) - 2), min(self.H, int(CY + RO) + 3)):
            for X in range(max(0, int(CX - RO) - 2), min(self.W, int(CX + RO) + 3)):
                dx, dy = X + 0.5 - CX, Y + 0.5 - CY
                d = math.hypot(dx, dy)
                if RI <= d <= RO:
                    ang = math.atan2(dy, dx)
                    rel = (ang - a0) % (math.pi * 2)
                    if rel <= span:
                        if tapered:
                            u = rel / max(1e-6, span)
                            w_frac = math.sin(u * math.pi) ** 0.65
                            ri_loc = RO - (RO - RI) * w_frac
                            if d < ri_loc:
                                continue
                        self.buf[Y][X] = c

    def dpx(self, x, y, c):
        self.crisp.append((int(round(x)), int(round(y)), c))

    def to_image(self, outline=True, clamp_margin=True):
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
            if 0 <= x < self.w and 0 <= y < self.h:
                grid[y][x] = c

        im = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        px = im.load()
        lo = 1 if clamp_margin else 0
        hi_x = self.w - 2 if clamp_margin else self.w - 1
        hi_y = self.h - 2 if clamp_margin else self.h - 1
        if outline:
            for y in range(lo, hi_y + 1):
                for x in range(lo, hi_x + 1):
                    if grid[y][x] is not None:
                        continue
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if lo <= nx <= hi_x and lo <= ny <= hi_y and grid[ny][nx] is not None:
                            px[x, y] = INK
                            break
        for y in range(lo, hi_y + 1):
            for x in range(lo, hi_x + 1):
                if grid[y][x] is not None:
                    px[x, y] = grid[y][x]
        return im


def extract_upper(idle_cell, view):
    """Extract Rối Sư's painterly head, crimson hair, cream shirt, upper umber coat & crimson sash (y<=34)."""
    out = Image.new("RGBA", (56, 48), (0, 0, 0, 0))
    px = idle_cell.load()
    opx = out.load()
    for y in range(48):
        for x in range(56):
            c = px[x, y]
            if c[3] < 128:
                continue
            if y <= 34:
                opx[x, y] = c
            elif y == 35 and view in ("E", "SE", "S") and 22 <= x <= 34:
                opx[x, y] = c
    return out


def shear_forward(im, lean_px, crouch_px):
    """Give the painterly upper body a crisp dynamic forward pitch (head leans further than waist!)."""
    out = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    px = im.load()
    opx = out.load()
    for y in range(48):
        # Progressive horizontal shear: waist (y=34) shifts 0.45*lean, head (y=6) shifts 1.0*lean!
        frac = max(0.0, min(1.0, (36 - y) / 26.0))
        dx = int(round(lean_px * (0.4 + 0.6 * frac)))
        dy = crouch_px
        for x in range(56):
            c = px[x, y]
            if c[3] < 128:
                continue
            nx, ny = x + OX + dx, y + OY + dy
            if 1 <= nx < CW - 1 and 1 <= ny < CH - 1:
                opx[nx, ny] = c
    return out


def draw_leg(L, hip, knee, foot, pal, bpal, fwd=1, is_far=False, sn=False):
    L.line(*hip, *knee, pal[1], 3.1 if sn else 2.9, 2.7 if sn else 2.5)
    L.line(knee[0], knee[1], foot[0], foot[1] - 2.4, pal[1], 2.6 if sn else 2.4, 2.2)
    L.line(hip[0] + 0.35 * fwd, hip[1] + 0.4, knee[0] + 0.4 * fwd, knee[1], pal[2], 0.95, 0.85)
    fx, fy = foot
    if sn:
        L.poly([(fx - 1.7, fy - 2.9), (fx + 1.7, fy - 2.9), (fx + 1.9, fy + 0.2), (fx - 1.9, fy + 0.2)], bpal[1])
        L.line(fx - 1.4, fy - 2.7, fx + 1.4, fy - 2.7, bpal[2], 0.9)
        L.dpx(fx, fy - 2.7, bpal[3] if is_far else bpal[4])
    else:
        toe = 2.2 * fwd
        heel = -1.4 * fwd
        xa, xb = (fx + heel, fx + toe) if fwd > 0 else (fx + toe, fx + heel)
        L.poly([(fx - 1.5, fy - 2.9), (fx + 1.5, fy - 2.9), (xb + 0.3, fy + 0.2), (xa - 0.3, fy + 0.2)], bpal[1])
        L.line(fx - 1.2, fy - 2.7, fx + 1.2, fy - 2.7, bpal[2], 0.9)
        L.dpx(fx + 0.4 * fwd, fy - 2.7, bpal[3] if is_far else bpal[4])


def draw_crossbar(L, cx, cy, scale=1.0, threads_dir=(0, 1)):
    """Draw Rối Sư's golden gothic puppet cross-bar + shimmering golden silk threads."""
    s = scale
    L.line(cx - 4.0 * s, cy, cx + 4.0 * s, cy, GOLD[1], 1.5)
    L.line(cx, cy - 3.2 * s, cx, cy + 3.2 * s, GOLD[1], 1.5)
    L.line(cx - 3.6 * s, cy, cx + 3.6 * s, cy, GOLD[2], 0.9)
    L.line(cx, cy - 2.8 * s, cx, cy + 2.8 * s, GOLD[2], 0.9)
    L.dpx(cx, cy, GOLD[3])
    # Twin trailing golden silk threads
    tx, ty = threads_dir
    for off in (-2.4 * s, 2.4 * s):
        L.line(cx + off, cy + 0.5, cx + off + tx * 8.5, cy + ty * 8.5, GOLD[3], 0.85, 0.45)


def draw_dagger_and_arm(L, sx, sy, hx_, hy, tip_x, tip_y, is_far=False):
    """Draw gothic coat sleeve + hand + glowing venomous violet-steel dagger."""
    L.line(sx, sy, hx_, hy, COAT[1 if is_far else 2], 3.0, 2.4)
    L.line(sx, sy - 0.3, hx_, hy - 0.3, COAT[3], 1.0, 0.8, only_opaque=True)
    L.ell(hx_, hy, 1.35, 1.35, SKIN[0 if is_far else 1])
    # Brass hilt & gleaming venomous violet-white dagger blade
    L.line(hx_, hy, tip_x, tip_y, VIOLET[1], 2.2, 0.9)
    L.line(hx_, hy, tip_x, tip_y, VIOLET[3], 1.0, 0.5)
    L.dpx(hx_, hy, GOLD[2])
    L.dpx(tip_x, tip_y, VIOLET[4])


def draw_billowing_coat(L, view, cx, waist_y, pose):
    """Draw dramatic gothic umber coattails with gold hem trim reacting to dash/summon/plunge velocity!"""
    if view in ("E", "SE", "NE"):
        if pose == "launch":
            # Flared back-and-down from crouching spring tension
            pts = [(cx - 5, waist_y), (cx + 4, waist_y), (cx + 2, waist_y + 7.5), (cx - 12, waist_y + 8.5), (cx - 10, waist_y + 2)]
        elif pose == "lunge":
            # Whipped almost horizontally straight behind at extreme dash speed!
            pts = [(cx - 4, waist_y - 1), (cx + 4, waist_y), (cx - 3, waist_y + 6.5), (cx - 17, waist_y + 3.5), (cx - 15, waist_y - 2.0)]
        elif pose == "sweep":
            # Swept high & wide behind the full-body slash
            pts = [(cx - 4, waist_y - 1), (cx + 5, waist_y), (cx - 1, waist_y + 7.2), (cx - 16, waist_y + 5.0), (cx - 14, waist_y - 1.5)]
        elif pose == "brake":
            # Deceleration whip: trailing coat-tail snapping forward-outward!
            pts = [(cx - 5, waist_y), (cx + 4, waist_y), (cx + 7, waist_y + 8.0), (cx - 10, waist_y + 9.0), (cx - 9, waist_y + 3.5)]
        elif pose == "summon":
            # Flaring wide like gothic wings on both sides
            pts = [(cx - 5, waist_y), (cx + 5, waist_y), (cx + 9, waist_y + 8.5), (cx - 11, waist_y + 9.0), (cx - 8, waist_y + 2.5)]
        else:  # plunge
            # Whipping straight UPWARD behind shoulders during high-speed vertical drill dive!
            pts = [(cx - 4, waist_y + 2), (cx + 4, waist_y + 2), (cx + 8, waist_y - 9), (cx - 12, waist_y - 12), (cx - 11, waist_y - 2)]
        L.poly(pts, COAT[1])
        # Lit top-back fold & brass gold hem trim
        L.line(pts[0][0], pts[0][1] + 0.5, pts[3][0] + 1, pts[3][1] - 1, COAT[3], 1.6, 1.0, only_opaque=True)
        L.line(pts[2][0], pts[2][1], pts[3][0], pts[3][1], GOLD[2], 1.05)
    else:  # S or N
        if pose == "plunge":
            # Twin gothic coattails streaming straight UP behind shoulders!
            for side in (-1, 1):
                pts = [(cx + side * 3, waist_y + 1), (cx + side * 6, waist_y + 1),
                       (cx + side * 12, waist_y - 11), (cx + side * 7, waist_y - 13)]
                L.poly(pts, COAT[1])
                L.line(pts[2][0], pts[2][1], pts[3][0], pts[3][1], GOLD[2], 1.0)
        else:
            flare = 10.5 if pose in ("summon", "sweep") else 8.5 if pose == "lunge" else 7.2
            drop = 6.2 if pose == "lunge" else 8.4
            pts_l = [(cx - 5, waist_y), (cx - 1, waist_y), (cx - 2.5, waist_y + drop), (cx - flare, waist_y + drop - 1.2)]
            pts_r = [(cx + 1, waist_y), (cx + 5, waist_y), (cx + flare, waist_y + drop - 1.2), (cx + 2.5, waist_y + drop)]
            L.poly(pts_l, COAT[1]); L.poly(pts_r, COAT[1])
            L.line(pts_l[2][0], pts_l[2][1], pts_l[3][0], pts_l[3][1], GOLD[2], 1.0)
            L.line(pts_r[2][0], pts_r[2][1], pts_r[3][0], pts_r[3][1], GOLD[2], 1.0)


def render_pose(idle_bases, dname, pose):
    """Render 1 of the 6 dynamic Q poses for any of the 8 directions (W/SW/NW mirrored cleanly!)."""
    mirror = dname in ("W", "SW", "NW")
    view = {"W": "E", "SW": "SE", "NW": "NE"}.get(dname, dname)

    # Pose kinematics: (lean_px, crouch_px)
    # Note: crouch_px > 0 lowers body toward ground (y=57); < 0 lifts slightly
    is_horiz = view in ("E", "SE", "NE")
    kin = {
        "launch": (2 if is_horiz else 0,  3),
        "lunge":  (5 if is_horiz else 0,  2),
        "sweep":  (5 if is_horiz else 0,  1),
        "brake":  (-1 if is_horiz else 0, 2),
        "summon": (0,                    -1),
        "plunge": (0,                     2),
    }
    lean, crouch = kin[pose]
    cx = 32 + int(round(lean * 0.55))
    waist_y = 44 + crouch  # 33 + OY(11) + crouch
    hip_y = 45.2 + crouch

    # 1. Back layer: billowing coat-tails + back-side weapons/threads (for N/NE/plunge)
    back = Layer()
    if pose == "plunge" or view in ("E", "SE", "NE", "S"):
        draw_billowing_coat(back, view, cx, waist_y, pose)

    # 2. Articulated athletic legs layer
    legs = Layer()
    if view in ("S", "N"):
        if pose == "launch":
            draw_leg(legs, (cx - 3.5, hip_y), (cx - 6.0, hip_y + 4.5), (cx - 5.5, 56.2), PANTS_NEAR, BOOT_NEAR, 1, False, True)
            draw_leg(legs, (cx + 3.5, hip_y), (cx + 6.0, hip_y + 4.5), (cx + 5.5, 56.2), PANTS_NEAR, BOOT_NEAR, 1, False, True)
        elif pose == "lunge":
            # Front leg thrust forward (lower/bigger), back leg kicked high behind!
            draw_leg(legs, (cx + 3.0, hip_y), (cx + 5.2, hip_y + 3.5), (cx + 4.8, 52.0), PANTS_FAR, BOOT_FAR, 1, True, True)
            draw_leg(legs, (cx - 3.0, hip_y), (cx - 4.4, hip_y + 5.2), (cx - 4.0, 56.5), PANTS_NEAR, BOOT_NEAR, 1, False, True)
        elif pose == "sweep":
            draw_leg(legs, (cx - 3.5, hip_y), (cx - 6.8, hip_y + 5.0), (cx - 6.5, 56.4), PANTS_NEAR, BOOT_NEAR, 1, False, True)
            draw_leg(legs, (cx + 3.5, hip_y), (cx + 6.5, hip_y + 4.0), (cx + 6.0, 54.6), PANTS_FAR, BOOT_FAR, 1, True, True)
        elif pose == "brake":
            draw_leg(legs, (cx - 3.2, hip_y), (cx - 5.2, hip_y + 4.5), (cx - 5.4, 56.4), PANTS_NEAR, BOOT_NEAR, 1, False, True)
            draw_leg(legs, (cx + 3.2, hip_y), (cx + 5.8, hip_y + 5.2), (cx + 5.6, 56.4), PANTS_NEAR, BOOT_NEAR, 1, False, True)
        elif pose == "summon":
            draw_leg(legs, (cx - 3.0, hip_y), (cx - 4.2, hip_y + 5.5), (cx - 4.0, 55.2), PANTS_NEAR, BOOT_NEAR, 1, False, True)
            draw_leg(legs, (cx + 3.0, hip_y), (cx + 4.2, hip_y + 5.5), (cx + 4.0, 55.2), PANTS_NEAR, BOOT_NEAR, 1, False, True)
        else:  # plunge: knees tucked compactly mid-air!
            draw_leg(legs, (cx - 3.0, hip_y), (cx - 5.5, hip_y + 3.8), (cx - 3.2, 54.8), PANTS_NEAR, BOOT_NEAR, 1, False, True)
            draw_leg(legs, (cx + 3.0, hip_y), (cx + 5.5, hip_y + 3.8), (cx + 3.2, 54.8), PANTS_NEAR, BOOT_NEAR, 1, False, True)
    else:
        # E / SE / NE dynamic side-profile athletic poses!
        sx_scale = 0.82 if view in ("SE", "NE") else 1.0
        if pose == "launch":
            # Deep coiled sprint start: front foot planted ahead, back leg stretched far behind pushing off!
            draw_leg(legs, (cx - 1.5, hip_y), (cx - 6.0 * sx_scale, hip_y + 4.5), (cx - 9.0 * sx_scale, 56.0), PANTS_FAR, BOOT_FAR, 1, True)
            draw_leg(legs, (cx + 1.5, hip_y), (cx + 6.5 * sx_scale, hip_y + 3.6), (cx + 5.2 * sx_scale, 56.5), PANTS_NEAR, BOOT_NEAR, 1, False)
        elif pose == "lunge":
            # Mid-air / rocket dash stride: trailing boot lifted high behind, front knee driving ahead!
            draw_leg(legs, (cx - 1.5, hip_y), (cx - 7.5 * sx_scale, hip_y + 3.5), (cx - 12.2 * sx_scale, 53.0), PANTS_FAR, BOOT_FAR, 1, True)
            draw_leg(legs, (cx + 1.5, hip_y), (cx + 7.8 * sx_scale, hip_y + 3.8), (cx + 8.8 * sx_scale, 55.5), PANTS_NEAR, BOOT_NEAR, 1, False)
        elif pose == "sweep":
            # Wide heroic slashing lunge!
            draw_leg(legs, (cx - 1.5, hip_y), (cx - 6.5 * sx_scale, hip_y + 4.5), (cx - 10.5 * sx_scale, 55.8), PANTS_FAR, BOOT_FAR, 1, True)
            draw_leg(legs, (cx + 1.5, hip_y), (cx + 7.5 * sx_scale, hip_y + 4.2), (cx + 9.5 * sx_scale, 56.5), PANTS_NEAR, BOOT_NEAR, 1, False)
        elif pose == "brake":
            # Anime slide-brake: front leg extended stiff forward skidding, back knee dropped low!
            draw_leg(legs, (cx - 1.0, hip_y), (cx - 4.0 * sx_scale, hip_y + 5.8), (cx - 6.5 * sx_scale, 56.4), PANTS_FAR, BOOT_FAR, 1, True)
            draw_leg(legs, (cx + 1.5, hip_y), (cx + 5.5 * sx_scale, hip_y + 4.8), (cx + 9.0 * sx_scale, 56.6), PANTS_NEAR, BOOT_NEAR, 1, False)
        elif pose == "summon":
            # Floating/braced dark elegance
            draw_leg(legs, (cx - 1.5, hip_y), (cx - 3.0 * sx_scale, hip_y + 5.2), (cx - 4.2 * sx_scale, 55.4), PANTS_FAR, BOOT_FAR, 1, True)
            draw_leg(legs, (cx + 1.2, hip_y), (cx + 3.2 * sx_scale, hip_y + 4.8), (cx + 2.6 * sx_scale, 55.8), PANTS_NEAR, BOOT_NEAR, 1, False)
        else:  # plunge
            draw_leg(legs, (cx - 1.5, hip_y), (cx - 4.0 * sx_scale, hip_y + 3.6), (cx - 5.2 * sx_scale, 54.4), PANTS_FAR, BOOT_FAR, 1, True)
            draw_leg(legs, (cx + 1.5, hip_y), (cx + 4.2 * sx_scale, hip_y + 3.6), (cx + 2.4 * sx_scale, 54.8), PANTS_NEAR, BOOT_NEAR, 1, False)

    # 3. Upper body (100% original painterly head, hair, face, shirt, coat torso, crimson sash, sheared into lean!)
    upper_raw = extract_upper(idle_bases[view], view)
    upper = shear_forward(upper_raw, lean, crouch)

    # 4. Front action overlay: dynamic arms, venomous dagger, slash arcs, golden cross-bar & silk threads!
    front = Layer()
    if view == "N" and pose != "plunge":
        draw_billowing_coat(front, view, cx, waist_y, pose)

    sh_y = 37.5 + crouch  # shoulder y in 64x60
    if pose == "launch":
        # Coiled dagger cocked back + golden cross-bar ready + tiny golden flash
        if is_horiz:
            draw_dagger_and_arm(front, cx - 2, sh_y, cx - 9, sh_y + 3, cx - 15, sh_y + 1)
            draw_crossbar(front, cx + 8, sh_y + 1, scale=0.9, threads_dir=(-0.8, 0.3))
        else:
            draw_dagger_and_arm(front, cx + 5, sh_y, cx + 11, sh_y - 2, cx + 16, sh_y - 6)
            draw_crossbar(front, cx - 9, sh_y + 1, scale=0.9, threads_dir=(0, 0.7))
    elif pose == "lunge":
        # High-speed forward dagger thrust + razor violet-gold dash streak + trailing golden silk threads!
        if view == "E":
            draw_dagger_and_arm(front, cx + 1, sh_y, cx + 10, sh_y + 1, cx + 21, sh_y + 1)
            front.line(cx + 12, sh_y - 2, cx + 24, sh_y + 1, VIOLET[2], 2.2, 0.6)
            front.line(cx + 14, sh_y + 1, cx + 25, sh_y + 1, VIOLET[4], 1.1, 0.4)
            draw_crossbar(front, cx - 8, sh_y - 1, scale=0.85, threads_dir=(-1.0, 0.15))
        elif view == "SE":
            draw_dagger_and_arm(front, cx + 1, sh_y, cx + 9, sh_y + 5, cx + 18, sh_y + 11)
            front.line(cx + 9, sh_y + 3, cx + 20, sh_y + 12, VIOLET[2], 2.0, 0.6)
            front.line(cx + 11, sh_y + 5, cx + 20, sh_y + 12, VIOLET[4], 1.0, 0.4)
            draw_crossbar(front, cx - 9, sh_y - 1, scale=0.85, threads_dir=(-0.9, -0.3))
        elif view == "NE":
            draw_dagger_and_arm(front, cx + 1, sh_y, cx + 10, sh_y - 4, cx + 19, sh_y - 10)
            front.line(cx + 10, sh_y - 2, cx + 20, sh_y - 11, VIOLET[2], 2.0, 0.6)
            draw_crossbar(front, cx - 8, sh_y + 1, scale=0.85, threads_dir=(-0.9, 0.4))
        elif view == "S":
            draw_dagger_and_arm(front, cx + 5, sh_y, cx + 8, sh_y + 8, cx + 6, sh_y + 17)
            front.line(cx + 9, sh_y + 7, cx + 5, sh_y + 18, VIOLET[2], 2.2, 0.6)
            front.line(cx + 7, sh_y + 9, cx + 5, sh_y + 18, VIOLET[4], 1.1, 0.4)
            draw_crossbar(front, cx - 9, sh_y - 1, scale=0.9, threads_dir=(-0.2, -0.9))
        else:  # N
            draw_dagger_and_arm(front, cx + 5, sh_y, cx + 9, sh_y - 8, cx + 6, sh_y - 17)
            front.line(cx + 9, sh_y - 7, cx + 5, sh_y - 18, VIOLET[2], 2.0, 0.6)
            draw_crossbar(front, cx - 9, sh_y + 1, scale=0.9, threads_dir=(-0.2, 0.9))
    elif pose == "sweep":
        # Wide sweeping violet-gold crescent slash arc with razor-tapered tips across his front!
        if view == "E":
            draw_dagger_and_arm(front, cx + 1, sh_y, cx + 11, sh_y - 1, cx + 19, sh_y - 6)
            front.arc(cx + 4, sh_y + 2, 19.5, 13.0, -1.10, 1.00, VIOLET[1], tapered=True)
            front.arc(cx + 4, sh_y + 2, 18.9, 15.2, -1.00, 0.90, VIOLET[3], tapered=True)
            front.arc(cx + 4, sh_y + 2, 18.6, 17.0, -0.85, 0.75, GOLD[3], tapered=True)
        elif view == "SE":
            draw_dagger_and_arm(front, cx + 1, sh_y, cx + 10, sh_y + 6, cx + 16, sh_y + 12)
            front.arc(cx + 3, sh_y + 4, 18.5, 12.2, -0.40, 1.70, VIOLET[1], tapered=True)
            front.arc(cx + 3, sh_y + 4, 17.9, 14.6, -0.30, 1.55, VIOLET[3], tapered=True)
            front.arc(cx + 3, sh_y + 4, 17.6, 16.1, -0.15, 1.40, GOLD[3], tapered=True)
        elif view == "NE":
            draw_dagger_and_arm(front, cx + 1, sh_y, cx + 10, sh_y - 5, cx + 16, sh_y - 11)
            front.arc(cx + 3, sh_y, 18.5, 12.2, -1.80, 0.30, VIOLET[1], tapered=True)
            front.arc(cx + 3, sh_y, 17.9, 14.6, -1.65, 0.20, VIOLET[3], tapered=True)
            front.arc(cx + 3, sh_y, 17.6, 16.1, -1.50, 0.08, GOLD[3], tapered=True)
        elif view == "S":
            draw_dagger_and_arm(front, cx - 4, sh_y, cx - 10, sh_y + 6, cx - 15, sh_y + 11)
            front.arc(cx, sh_y + 4, 17.5, 11.5, 0.40, 2.70, VIOLET[1], tapered=True)
            front.arc(cx, sh_y + 4, 16.9, 13.8, 0.50, 2.60, VIOLET[3], tapered=True)
            front.arc(cx, sh_y + 4, 16.6, 15.2, 0.65, 2.45, GOLD[3], tapered=True)
        else:  # N
            draw_dagger_and_arm(front, cx - 4, sh_y, cx - 10, sh_y - 6, cx - 15, sh_y - 11)
            front.arc(cx, sh_y - 4, 17.5, 11.5, -2.70, -0.40, VIOLET[1], tapered=True)
            front.arc(cx, sh_y - 4, 16.9, 13.8, -2.60, -0.50, VIOLET[3], tapered=True)
            front.arc(cx, sh_y - 4, 16.6, 15.2, -2.45, -0.65, GOLD[3], tapered=True)
    elif pose == "brake":
        # Stylized slide-brake recovery: dagger swept to side, golden cross-bar lifted forward, dust glint at front boot!
        if is_horiz:
            draw_dagger_and_arm(front, cx - 1, sh_y, cx - 7, sh_y + 5, cx - 13, sh_y + 8)
            draw_crossbar(front, cx + 10, sh_y - 2, scale=0.95, threads_dir=(0.4, 0.8))
            front.ell(cx + 11, 56.2, 2.4, 1.3, GOLD[3])
        else:
            draw_dagger_and_arm(front, cx - 5, sh_y, cx - 11, sh_y + 4, cx - 16, sh_y + 7)
            draw_crossbar(front, cx + 10, sh_y - 2, scale=0.95, threads_dir=(0.2, 0.85))
    elif pose == "summon":
        # Dramatic Q0 Summon / Q3 Sky-Ascent: raised arm clear of face lifting gleaming golden cross-bar + twin silk threads!
        if is_horiz:
            front.line(cx + 4, sh_y + 1, cx + 11, sh_y - 4, COAT[2], 2.7, 2.2)
            front.ell(cx + 12, sh_y - 5, 1.3, 1.3, SKIN[1])
            draw_crossbar(front, cx + 14, sh_y - 7, scale=1.05, threads_dir=(0.15, 1.0))
        else:
            front.line(cx - 5, sh_y, cx - 12, sh_y - 7, COAT[2], 2.7, 2.2)
            front.line(cx + 5, sh_y, cx + 12, sh_y - 7, COAT[2], 2.7, 2.2)
            front.ell(cx - 12, sh_y - 8, 1.3, 1.3, SKIN[1])
            front.ell(cx + 12, sh_y - 8, 1.3, 1.3, SKIN[1])
            draw_crossbar(front, cx - 13, sh_y - 11, scale=1.0, threads_dir=(0, 1.0))
            draw_crossbar(front, cx + 13, sh_y - 11, scale=1.0, threads_dir=(0, 1.0))
    else:  # plunge (Q3 Drill Dive)
        # Arms driving downward directing the spinning drill + golden silk spiraling down!
        if is_horiz:
            draw_dagger_and_arm(front, cx + 1, sh_y, cx + 6, sh_y + 8, cx + 5, sh_y + 16)
            draw_crossbar(front, cx - 5, sh_y + 6, scale=0.95, threads_dir=(0.2, 1.0))
        else:
            draw_dagger_and_arm(front, cx + 5, sh_y, cx + 8, sh_y + 8, cx + 6, sh_y + 16)
            draw_crossbar(front, cx - 8, sh_y + 7, scale=0.95, threads_dir=(0.15, 1.0))

    # Composite layers cleanly: back coat -> legs -> painterly upper body -> front arms/weapons/slash arcs!
    cell = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    cell.alpha_composite(back.to_image(outline=True))
    cell.alpha_composite(legs.to_image(outline=True))
    cell.alpha_composite(upper)
    cell.alpha_composite(front.to_image(outline=True))

    if mirror:
        cell = cell.transpose(Image.FLIP_LEFT_RIGHT)
    return cell


def build():
    idle = Image.open(SPR / "roi-su-idle-8dir.png").convert("RGBA")
    idle_bases = {d: idle.crop((i * 56, 0, (i + 1) * 56, 48)) for i, d in enumerate(DIRS)}

    poses = ["launch", "lunge", "sweep", "brake", "summon", "plunge"]
    sheet = Image.new("RGBA", (CW * len(poses), CH * len(DIRS)), (0, 0, 0, 0))
    for r, dname in enumerate(DIRS):
        for c_idx, pose in enumerate(poses):
            cell = render_pose(idle_bases, dname, pose)
            sheet.paste(cell, (c_idx * CW, r * CH))

    out_path = SPR / "roi-su-dash-8dir.png"
    sheet.save(out_path)
    print(f"wrote {out_path} ({sheet.size})")


if __name__ == "__main__":
    build()
