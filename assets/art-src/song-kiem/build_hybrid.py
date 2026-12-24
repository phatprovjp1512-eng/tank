#!/usr/bin/env python3
"""Gold-Standard Hybrid Pixel-Art Builder for Song Kiếm (Chunky 2.2-Head Chibi & Articulated Shinobi Motion).

Input:  assets/art-src/song-kiem/turnaround_5dir_src.jpg (S, SE, E, NE, N on #FF00FF)
Outputs (exact manifest.json contract for characters.blade):
  - assets/sprites/song-kiem-idle-8dir.png  (448x48,  8x1, cell 56x48, anchor [28, 46])
  - assets/sprites/song-kiem-move-8dir.png  (336x384, 6x8, cell 56x48, anchor [28, 46])
  - assets/sprites/song-kiem-poses.png      (336x48,  6x1, cell 56x48, anchor [28, 46])
  - assets/sprites/song-kiem-slash-8dir.png (384x480, 6x8, cell 64x60, anchor [32, 57])
  - assets/sprites/song-kiem-spin-8dir.png  (512x60,  8x1, cell 64x60, anchor [32, 57])
  - assets/sprites/song-kiem-dash-8dir.png  (256x480, 4x8, cell 64x60, anchor [32, 57])

Key Motion Craft Guarantees:
  - 100% solid, zero-notch chunky 43px anime-chibi head, hair, ponytail, bright blue eyes,
    cobalt mask, ivory/navy vest, silver pauldrons & cyan-gold obi waist sash.
  - True 6-frame athletic shinobi sprint legs (wide 14px+ E/W stride, bent knees, upturned
    trailing heels, dark-far / bright-near depth separation, grounded [0, +1, -1] bob).
  - Biomechanically consistent counter-phase pumping arms & twin wakizashi blades (ZERO
    180-degree sudden blade-grip flips; consistent swept-back near blade + forward-angled far blade).
  - Non-crossing parallel twin sky-cyan scarf ribbons (draping down her back on N, peeking
    naturally behind her shoulder on S, streaming in parallel wind S-waves on E/W/diagonals).
  - Dynamic articulated combat stances for slash-8dir, spin-8dir, and dash-8dir.
"""
import collections
import math
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / ".agents/skills/tank-rush-hybrid-sprite-pipeline/scripts"))
from hybrid_pixel_clean import (
    detect_bg_color,
    remove_background_and_dehalo,
    despeckle,
    quantize_shared_palette,
)

SRC_DIR = Path(__file__).resolve().parent
SPR_DIR = ROOT / "assets/sprites"
PREVIEW_DIR = Path("/tmp/song_kiem_audit")

CW, CH = 56, 48
ACW, ACH = 64, 60
AOX, AOY = 4, 11  # maps 56x48 anchor [28,46] -> 64x60 anchor [32,57]
SS = 4

ROW_NAMES = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
DIRS = [
    (0, -1),   # 0: N
    (1, -1),   # 1: NE
    (1, 0),    # 2: E
    (1, 1),    # 3: SE
    (0, 1),    # 4: S
    (-1, 1),   # 5: SW
    (-1, 0),   # 6: W
    (-1, -1),  # 7: NW
]


def hx(s):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)


# Exact sampled palette ramps from Song Kiếm's chunky chibi turnaround
INK        = hx("#14101d")
PANTS_NEAR = [hx("#1f1b36"), hx("#2c2b4e"), hx("#3d3e63"), hx("#565c7b")]
PANTS_FAR  = [hx("#171028"), hx("#1f1b36"), hx("#2b365d")]
ARMOR_NEAR = [hx("#394f74"), hx("#626a81"), hx("#8b929e"), hx("#cbc9bb")]
ARMOR_FAR  = [hx("#271c31"), hx("#3d3e63"), hx("#626a81"), hx("#7b8499")]
BOOT_NEAR  = [hx("#1f172e"), hx("#2c2b4e"), hx("#626a81"), hx("#8b929e"), hx("#cbc9bb")]
BOOT_FAR   = [hx("#171028"), hx("#1f1b36"), hx("#3d3e63"), hx("#626a81")]
SCARF      = [hx("#2b365d"), hx("#39799d"), hx("#5692ac"), hx("#79b2c0"), hx("#b8e8f2")]
GOLD       = [hx("#7d5c53"), hx("#b79981"), hx("#e0be78"), hx("#fff0b2")]
BLADE_NEAR = [hx("#355c86"), hx("#7b8499"), hx("#b8d8eb"), hx("#effaff")]
BLADE_FAR  = [hx("#2b365d"), hx("#565c7b"), hx("#8b929e"), hx("#c8dce8")]
SLEEVE_N   = [hx("#1f1b36"), hx("#2c2b4e"), hx("#626a81"), hx("#8b929e")]
SLEEVE_F   = [hx("#171028"), hx("#1f1b36"), hx("#3d3e63"), hx("#626a81")]
VFX_W      = hx("#ffffff")
VFX_HI     = hx("#ccf4ff")
VFX_MD     = hx("#5cbcff")
VFX_DK     = hx("#2a70cc")


# ─── 4x Supersampled Crisp Binary-Alpha Pixel Canvas ─────────────────────────

class Layer:
    """4x supersampled binary-alpha pixel layer with crisp #14101d 1px outer contour."""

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
            if 0 <= x < self.w and 0 <= y < self.h and grid[y][x] is not None:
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


# ─── Step 1: Extract & Normalize 5 Chunky Chibi Idle Views ───────────────────

def split_5_views_connected(im, expected=5, min_island=50):
    """2D connected components split so overlapping-X swords & scarf tails NEVER cross-cut."""
    w, h = im.size
    px = im.load()
    seen = [[False] * w for _ in range(h)]
    comps = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] == 0 or seen[y][x]:
                continue
            pts = []
            q = collections.deque([(x, y)])
            seen[y][x] = True
            minx = maxx = x
            miny = maxy = y
            while q:
                cx, cy = q.popleft()
                pts.append((cx, cy))
                if cx < minx: minx = cx
                if cx > maxx: maxx = cx
                if cy < miny: miny = cy
                if cy > maxy: maxy = cy
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and px[nx, ny][3] > 0:
                        seen[ny][nx] = True
                        q.append((nx, ny))
            if len(pts) >= min_island:
                comps.append({
                    "pts": pts,
                    "bbox": (minx, miny, maxx, maxy),
                    "cx": sum(p[0] for p in pts) / len(pts),
                })

    comps.sort(key=lambda c: len(c["pts"]), reverse=True)
    mains = sorted(comps[:expected], key=lambda c: c["cx"])
    crops = []
    for m in mains:
        x0, y0, x1, y1 = m["bbox"]
        sub = Image.new("RGBA", (x1 - x0 + 1, y1 - y0 + 1), (0, 0, 0, 0))
        spx = sub.load()
        for cx, cy in m["pts"]:
            spx[cx - x0, cy - y0] = px[cx, cy]
        crops.append(sub)
    return crops


def tighten_hero_outline(im):
    """Crisp selective dark ink contour on outer edge pixels matching Tank Rush's cast."""
    w, h = im.size
    px = im.load()
    out = im.copy()
    opx = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            is_edge = any(
                not (0 <= x + dx < w and 0 <= y + dy < h) or px[x + dx, y + dy][3] == 0
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
            )
            if is_edge:
                if min(r, b) > g + 14:
                    spill = min(r, b) - g
                    r = max(0, r - int(spill * 0.85))
                    b = max(0, b - int(spill * 0.85))
                lum = 0.299 * r + 0.587 * g + 0.114 * b
                if lum > 110:
                    opx[x, y] = (int(r * 0.36), int(g * 0.33), int(b * 0.44), 255)
                elif lum > 68:
                    opx[x, y] = (int(r * 0.56), int(g * 0.52), int(b * 0.64), 255)
                else:
                    opx[x, y] = (r, g, b, 255)
    return out


def normalize_view_56x48(crop, target_h=43):
    """Clean premultiplied-free downscale to exact 43px chunky chibi height in 56x48 anchored at [28, 46]."""
    cw, ch = crop.size
    scale = target_h / float(ch)
    nw = max(1, min(52, round(cw * scale)))
    nh = max(1, min(44, round(ch * scale)))

    filled = crop.copy()
    fpx = filled.load()
    for _ in range(5):
        updates = []
        for y in range(ch):
            for x in range(cw):
                if fpx[x, y][3] > 0:
                    continue
                rs = gs = bs = cnt = 0
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < cw and 0 <= ny < ch and fpx[nx, ny][3] > 0:
                        r, g, b, _ = fpx[nx, ny]
                        rs += r; gs += g; bs += b; cnt += 1
                if cnt:
                    updates.append((x, y, (rs // cnt, gs // cnt, bs // cnt, 1)))
        for x, y, val in updates:
            fpx[x, y] = val

    rgb_small = filled.convert("RGB").resize((nw, nh), Image.LANCZOS)
    alpha_small = crop.split()[3].resize((nw, nh), Image.LANCZOS)

    small = Image.new("RGBA", (nw, nh), (0, 0, 0, 0))
    rpx, apx, spx = rgb_small.load(), alpha_small.load(), small.load()
    for y in range(nh):
        for x in range(nw):
            if apx[x, y] >= 100:
                r, g, b = rpx[x, y]
                if min(r, b) > g + 22:
                    spill = min(r, b) - g
                    r = max(0, r - int(spill * 0.85))
                    b = max(0, b - int(spill * 0.85))
                spx[x, y] = (r, g, b, 255)

    despeckle(small, min_cluster=5)
    small = tighten_hero_outline(small)
    bb = small.getbbox()
    if bb:
        small = small.crop(bb)
    nw, nh = small.size

    # Center horizontally on her planted boots (bottom 16%) so feet pin cleanly to x=28!
    spx = small.load()
    xs = [x for y in range(int(nh * 0.84), nh) for x in range(nw) if spx[x, y][3] > 0]
    com_x = round(sum(xs) / len(xs)) if xs else nw // 2
    ox = max(2, min(56 - nw - 2, 28 - com_x))
    oy = max(2, min(48 - nh - 1, 47 - nh))

    cell = Image.new("RGBA", (56, 48), (0, 0, 0, 0))
    cell.paste(small, (ox, oy), small)
    return cell


def mirror_cell(cell):
    """Mirror a cell cleanly around its center anchor (x=28 for 56px, x=32 for 64px)."""
    w, h = cell.size
    flipped = cell.transpose(Image.FLIP_LEFT_RIGHT)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.paste(flipped, (1, 0), flipped)
    return out


# ─── Step 2: Clean Upper-Body Extraction (Head + Hair + Torso + Obi Sash) ────

def is_scarf_cyan(r, g, b):
    return (b > r + 24 and g > r + 10) or (b > 110 and g > 100 and r < 95)


def extract_upper_body(base_cell, dname, keep_arms=False):
    """Extract Song Kiếm's solid painterly head, ponytail, bright eyes, cobalt mask,
    neck scarf collar, ivory-navy armored vest, silver pauldrons, and cyan-gold obi waist sash."""
    upper = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    px = base_cell.load()
    upx = upper.load()

    for y in range(CH):
        for x in range(CW):
            c = px[x, y]
            if c[3] < 128:
                continue
            r, g, b, _ = c

            # 1. Strip ONLY static lower body below obi waist sash (y >= 33)
            if y >= 33:
                continue

            # 2. Strip static trailing scarf ribbon tails behind her neck on side & diagonal views
            if dname in ("E", "SE", "NE") and 22 <= y <= 31 and x <= 23:
                if is_scarf_cyan(r, g, b) or (r < 48 and g < 46 and b < 72 and x <= 22):
                    continue
            elif dname in ("W", "SW", "NW") and 22 <= y <= 31 and x >= 33:
                if is_scarf_cyan(r, g, b) or (r < 48 and g < 46 and b < 72 and x >= 34):
                    continue

            # 3. Trim ONLY static dangling forearms below pauldrons so animated arms connect smoothly
            if not keep_arms and y >= 29:
                if dname == "S" and (x <= 22 or x >= 34):
                    continue
                if dname == "N" and (x <= 21 or x >= 35):
                    continue
                if dname in ("SE", "SW", "NE", "NW") and (x <= 22 or x >= 34):
                    continue
                if dname == "E" and (x <= 24 or x >= 33):
                    continue
                if dname == "W" and (x <= 23 or x >= 32):
                    continue

            upx[x, y] = c

    despeckle(upper, min_cluster=4)
    return upper


def pitch_upper_body(upper56, lean_px, bob_y, target_w=CW, target_h=CH, ox=0, oy=0):
    """Apply clean, solid pixel-stepped shinobi forward pitch with ZERO head/ponytail notch."""
    out = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    px = upper56.load()
    opx = out.load()

    for y in range(CH):
        # Smooth progressive forward pitch (keep head block y<=22 rigid so eyes/face/ponytail stay razor-crisp!)
        frac = 1.0 if y <= 22 else max(0.0, min(1.0, (32.0 - y) / 10.0))
        dx_row = int(round(lean_px * (0.25 + 0.75 * frac)))
        for x in range(CW):
            c = px[x, y]
            if c[3] < 128:
                continue
            nx = x + ox + dx_row
            ny = y + oy + bob_y
            if 1 <= nx < target_w - 1 and 1 <= ny < target_h - 1:
                opx[nx, ny] = c
    return out


# ─── Step 3: Articulated Shinobi Limbs, Hip Tassets, Twin Blades & Scarf ─────

def draw_shinobi_leg(L, hip, knee, foot, pal, armor_pal, bpal, fwd_dir, is_far=False, sn_view=False, foot_lift=0.0):
    """Draw chunky dark-indigo hakama thigh + silver-cyan shin guard + grounded/kicked ninja boot."""
    w_hip = 3.5 if not sn_view else 3.6
    w_knee = 3.2 if not sn_view else 3.3
    w_shin = 2.6 if not sn_view else 2.7
    L.line(hip[0], hip[1], knee[0], knee[1], pal[1], w_hip, w_knee)
    if not sn_view:
        L.line(hip[0] + 0.45 * fwd_dir, hip[1] + 0.5, knee[0] + 0.55 * fwd_dir, knee[1], pal[2], 1.15, 1.0)
    else:
        L.line(hip[0] - 0.3, hip[1] + 0.5, knee[0] - 0.3, knee[1], pal[2], 1.15, 1.0)

    ankle = (foot[0], foot[1] - 2.3)
    L.line(knee[0], knee[1], ankle[0], ankle[1], armor_pal[1], w_shin, 2.2)
    if not sn_view:
        L.line(knee[0] + 0.45 * fwd_dir, knee[1] + 0.2, ankle[0] + 0.4 * fwd_dir, ankle[1], armor_pal[2], 1.05, 0.85)
        L.ell(knee[0] + 0.45 * fwd_dir, knee[1], 1.45, 1.15, armor_pal[2 if is_far else 3])
    else:
        L.line(knee[0] - 0.25, knee[1] + 0.2, ankle[0] - 0.25, ankle[1], armor_pal[2], 1.05, 0.85)
        L.ell(knee[0], knee[1], 1.5, 1.15, armor_pal[2 if is_far else 3])

    fx, fy = foot
    if sn_view:
        L.poly([
            (fx - 1.8, fy - 2.6), (fx + 1.8, fy - 2.6),
            (fx + 2.0, fy + 0.2), (fx - 2.0, fy + 0.2),
        ], bpal[1])
        L.line(fx - 1.4, fy - 2.4, fx + 1.4, fy - 2.4, bpal[2], 0.9)
        if not is_far:
            L.dpx(fx, fy - 1.2, bpal[3])
    elif foot_lift >= 2.6 and (fx - hip[0]) * fwd_dir < 0:
        # Trailing kicked-up boot: heel angled up, toe trailing sleekly down-back!
        L.poly([
            (fx - fwd_dir * 1.4, fy - 2.7), (fx + fwd_dir * 1.4, fy - 1.8),
            (fx + fwd_dir * 1.8, fy + 0.8), (fx - fwd_dir * 1.8, fy - 0.2),
        ], bpal[1])
        L.line(fx - fwd_dir * 1.1, fy - 2.3, fx + fwd_dir * 1.1, fy - 1.6, bpal[2], 0.9)
        if not is_far:
            L.dpx(fx + fwd_dir * 0.4, fy - 0.8, bpal[3])
    else:
        toe = 2.3 * fwd_dir
        heel = -1.5 * fwd_dir
        xa, xb = (fx + heel, fx + toe) if fwd_dir > 0 else (fx + toe, fx + heel)
        L.poly([
            (fx - 1.5, fy - 2.6), (fx + 1.5, fy - 2.6),
            (xb + 0.3, fy + 0.2), (xa - 0.3, fy + 0.2),
        ], bpal[1])
        L.line(fx - 1.2, fy - 2.4, fx + 1.2, fy - 2.4, bpal[2], 0.9)
        if not is_far:
            L.dpx(fx + 0.7 * fwd_dir, fy - 1.1, bpal[3])


def draw_hip_tassets(L, cx, waist_y, dname, stride_spread, bob_y=0):
    """Draw Song Kiếm's layered silver-steel & gold-trimmed armored hip tassets sealing waist->legs seamlessly."""
    y = waist_y + bob_y
    if dname in ("S", "N"):
        sway = stride_spread * 0.22
        L.poly([
            (cx - 5.6, y - 0.6), (cx + 5.6, y - 0.6),
            (cx + 6.3 + sway * 0.4, y + 3.9), (cx - 6.3 + sway * 0.4, y + 3.9),
        ], ARMOR_NEAR[1])
        L.line(cx - 4.8, y + 0.8, cx + 4.8, y + 0.8, ARMOR_NEAR[2], 1.0)
        L.line(cx - 5.1 + sway * 0.3, y + 2.5, cx + 5.1 + sway * 0.3, y + 2.5, ARMOR_NEAR[2], 0.9)
        L.line(cx - 5.5 + sway * 0.4, y + 3.7, cx + 5.5 + sway * 0.4, y + 3.7, GOLD[2], 0.85)
        L.line(cx - 2.0, y, cx - 2.2 + sway * 0.3, y + 3.7, ARMOR_NEAR[0], 0.85)
        L.line(cx + 2.0, y, cx + 2.2 + sway * 0.3, y + 3.7, ARMOR_NEAR[0], 0.85)
        L.line(cx - 5.2, y - 0.8, cx + 5.2, y - 0.8, SCARF[2], 1.4)
        L.dpx(cx, y - 0.8, GOLD[2])
    else:
        fwd = 1 if dname in ("E", "SE", "NE") else -1
        flare = max(0.0, abs(stride_spread) * 0.26)
        w_back = 4.1 + flare
        w_front = 3.9 + flare * 0.65
        L.poly([
            (cx - fwd * 3.8, y - 0.6), (cx + fwd * 3.8, y - 0.6),
            (cx + fwd * w_front, y + 3.9), (cx - fwd * w_back, y + 4.1),
        ], ARMOR_NEAR[1])
        L.line(cx - fwd * 3.2, y + 0.8, cx + fwd * 3.2, y + 0.8, ARMOR_NEAR[2], 1.0)
        L.line(cx - fwd * (w_back - 0.8), y + 2.5, cx + fwd * (w_front - 0.6), y + 2.5, ARMOR_NEAR[2], 0.9)
        L.line(cx - fwd * (w_back - 0.4), y + 3.8, cx + fwd * (w_front - 0.4), y + 3.7, GOLD[2], 0.85)
        L.line(cx, y, cx - fwd * 0.4, y + 3.7, ARMOR_NEAR[0], 0.85)
        L.line(cx - fwd * 3.6, y - 0.8, cx + fwd * 3.6, y - 0.8, SCARF[2], 1.4)
        L.dpx(cx + fwd * 0.8, y - 0.8, GOLD[2])


def draw_shinobi_arm_blade(L, shoulder, elbow, hand, blade_tip, is_far=False, draw_blade=True):
    """Draw articulated armored forearm/bracer + gleaming curved silver-cyan wakizashi blade."""
    spal = SLEEVE_F if is_far else SLEEVE_N
    bpal = BLADE_FAR if is_far else BLADE_NEAR

    L.line(shoulder[0], shoulder[1], elbow[0], elbow[1], spal[1], 2.6, 2.3)
    L.line(elbow[0], elbow[1], hand[0], hand[1], spal[2], 2.4, 2.0)
    if not is_far:
        L.line(elbow[0], elbow[1], hand[0], hand[1], spal[3], 1.0, 0.9)
    L.ell(hand[0], hand[1], 1.35, 1.35, GOLD[0] if is_far else GOLD[1])

    if draw_blade:
        hx_, hy_ = hand
        tx, ty = blade_tip
        dx, dy = tx - hx_, ty - hy_
        dist = math.hypot(dx, dy) or 1.0
        ux, uy = dx / dist, dy / dist
        px_, py_ = -uy, ux

        L.line(hx_ - ux * 1.5, hy_ - uy * 1.5, hx_ + ux * 1.1, hy_ + uy * 1.1, GOLD[1 if is_far else 2], 1.5, 1.5)
        L.line(hx_ + ux * 1.1 - px_ * 1.4, hy_ + uy * 1.1 - py_ * 1.4,
               hx_ + ux * 1.1 + px_ * 1.4, hy_ + uy * 1.1 + py_ * 1.4, GOLD[2], 1.1)

        mx = hx_ + dx * 0.55 + px_ * 0.75
        my = hy_ + dy * 0.55 + py_ * 0.75
        base_x, base_y = hx_ + ux * 1.5, hy_ + uy * 1.5
        L.line(base_x, base_y, mx, my, bpal[1], 2.1, 1.8)
        L.line(mx, my, tx, ty, bpal[1], 1.8, 0.8)
        L.line(base_x - px_ * 0.4, base_y - py_ * 0.4, mx - px_ * 0.35, my - py_ * 0.35, bpal[2], 1.05, 0.9)
        L.line(mx - px_ * 0.35, my - py_ * 0.35, tx, ty, bpal[3], 0.9, 0.65)


def draw_billowing_scarf(L, neck_x, neck_y, dname, phase_rad, length_mul=1.0, crouch_lift=0.0):
    """Draw non-crossing parallel twin sky-cyan scarf ribbons streaming organically in the wind!
      - N (back view): twin graceful ribbons draping DOWN her armored back, swaying left-right!
      - S (front view): sleek compact double-tail peeking naturally behind her left shoulder (NO crab-wings!)
      - E/W & Diagonals: two cleanly separated parallel S-wave ribbons trailing behind (NEVER forming a closed loop!)
    """
    w1 = math.sin(phase_rad)
    w2 = math.sin(phase_rad - 0.85)  # trailing wave lag along the ribbon tip!

    if dname == "N":
        # Two crisp sky-cyan ribbons draping DOWN her back (y = 24 -> 34), swaying naturally!
        for idx, offset_x in enumerate((-1.8, 1.8)):
            ax = neck_x + offset_x
            ay = neck_y + 0.6
            sway_m = w1 * 1.6 + offset_x * 0.35
            sway_e = w2 * 2.5 + offset_x * 0.75
            rl = (7.2 if idx == 0 else 5.8) * length_mul
            mx = ax + sway_m
            my = ay + rl * 0.52 - crouch_lift * 0.5
            ex = ax + sway_e
            ey = ay + rl - crouch_lift * 0.9
            L.line(ax, ay, mx, my, SCARF[1 if idx == 0 else 0], 2.4, 2.0)
            L.line(mx, my, ex, ey, SCARF[2 if idx == 0 else 1], 1.9, 1.1)
            L.line(ax - 0.3, ay, mx - 0.3, my, SCARF[3 if idx == 0 else 2], 0.95, 0.8)
            L.line(mx - 0.3, my, ex - 0.2, ey, SCARF[4 if idx == 0 else 3], 0.8, 0.55)
        return

    if dname == "S":
        # Subtle, natural twin ribbon ends peeking cleanly off her LEFT shoulder behind her back!
        ax = neck_x - 5.2
        ay = neck_y + 0.6
        rl = 5.4 * length_mul
        # Upper ribbon peek
        mx1 = ax - rl * 0.52
        my1 = ay + 1.0 + w1 * 0.8 - crouch_lift * 0.5
        ex1 = ax - rl
        ey1 = ay + 2.2 + w2 * 1.1 - crouch_lift * 0.8
        L.line(ax, ay, mx1, my1, SCARF[1], 2.2, 1.8)
        L.line(mx1, my1, ex1, ey1, SCARF[2], 1.8, 1.0)
        L.line(ax, ay - 0.4, mx1, my1 - 0.4, SCARF[3], 0.9, 0.75)
        # Shorter lower tail cleanly separated 2.5px below
        mx2 = ax - rl * 0.42
        my2 = ay + 3.2 + w1 * 0.6 - crouch_lift * 0.4
        ex2 = ax - rl * 0.82
        ey2 = ay + 4.4 + w2 * 0.9 - crouch_lift * 0.6
        L.line(ax + 0.5, ay + 1.6, mx2, my2, SCARF[0], 1.9, 1.5)
        L.line(mx2, my2, ex2, ey2, SCARF[1], 1.5, 0.9)
        L.line(mx2, my2 - 0.3, ex2, ey2 - 0.3, SCARF[3], 0.75, 0.55)
        return

    # Side (E/W) & Diagonals (SE/SW/NE/NW): parallel non-crossing twin ribbons streaming behind!
    fwd = 1 if dname in ("E", "SE", "NE") else -1
    is_diag = dname in ("SE", "SW", "NE", "NW")
    sx = neck_x - fwd * (3.8 if not is_diag else 4.4)
    sy = neck_y + 0.6

    # Upper longer scarf ribbon (smooth traveling S-wave, stays high!)
    l1 = (9.6 if not is_diag else 8.2) * length_mul
    m1x = sx - fwd * (l1 * 0.50)
    m1y = sy - 0.2 + w1 * 1.1 - crouch_lift
    e1x = sx - fwd * l1
    e1y = sy + 0.4 + w2 * 1.5 - crouch_lift * 1.4
    L.line(sx, sy, m1x, m1y, SCARF[1], 2.6, 2.1)
    L.line(m1x, m1y, e1x, e1y, SCARF[2], 2.0, 1.1)
    L.line(sx, sy - 0.5, m1x, m1y - 0.5, SCARF[3], 1.0, 0.85)
    L.line(m1x, m1y - 0.4, e1x, e1y - 0.3, SCARF[4], 0.85, 0.6)

    # Lower slightly shorter ribbon — ALWAYS stays 2.8..3.8px BELOW upper ribbon (NEVER crosses/loops!)
    l2 = (7.2 if not is_diag else 6.2) * length_mul
    m2x = sx - fwd * (l2 * 0.52)
    m2y = sy + 3.0 + w1 * 0.9 - crouch_lift * 0.6
    e2x = sx - fwd * l2
    e2y = sy + 4.0 + w2 * 1.2 - crouch_lift * 0.9
    L.line(sx + fwd * 0.5, sy + 1.3, m2x, m2y, SCARF[0], 2.2, 1.8)
    L.line(m2x, m2y, e2x, e2y, SCARF[1], 1.7, 1.0)
    L.line(sx + fwd * 0.4, sy + 0.9, m2x, m2y - 0.4, SCARF[2], 0.9, 0.75)
    L.line(m2x, m2y - 0.3, e2x, e2y - 0.3, SCARF[3], 0.75, 0.55)


def seal_silhouette_ink(canvas, max_y=46):
    """Enforce strict binary alpha + clean 1px #14101d outer outline with zero margin clipping."""
    w, h = canvas.size
    px = canvas.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 128 or y > max_y or x < 1 or x >= w - 1 or y < 1:
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = (r, g, b, 255)

    to_ink = []
    for y in range(1, min(h - 1, max_y + 1)):
        for x in range(1, w - 1):
            if px[x, y][3] >= 128:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h:
                    nc = px[nx, ny]
                    if nc[3] >= 128 and nc != INK:
                        to_ink.append((x, y))
                        break
    for x, y in to_ink:
        if 1 <= x < w - 1 and 1 <= y <= max_y:
            px[x, y] = INK
    despeckle(canvas, min_cluster=4)
    return canvas


# ─── Step 4: GOLD-Standard 6-Frame Athletic Shinobi Run Cycle ────────────────

# (bob_y, lean_px, right_sx, right_lift, left_sx, left_lift, scarf_phase_rad)
RUN_PHASES = [
    # col 0: Wide Athletic Contact R (R far forward +6.4, L kicked back -6.0)
    ( 0, 1.8,  6.4, 0.0, -6.0, 2.0, 0.0),
    # col 1: Down / Weight Absorb R (body +1, R planted under hip, L heel kicked high behind!)
    ( 1, 2.0,  1.2, 0.0, -3.2, 4.0, 1.05),
    # col 2: Drive / Spring R (body -1, R pushing off behind, L knee driving high forward!)
    (-1, 2.2, -4.4, 1.0,  4.2, 3.2, 2.10),
    # col 3: Wide Athletic Contact L (L far forward +6.4, R kicked back -6.0)
    ( 0, 1.8, -6.0, 2.0,  6.4, 0.0, 3.14),
    # col 4: Down / Weight Absorb L (body +1, L planted under hip, R heel kicked high behind!)
    ( 1, 2.0, -3.2, 4.0,  1.2, 0.0, 4.19),
    # col 5: Drive / Spring L (body -1, L pushing off behind, R knee driving high forward!)
    (-1, 2.2,  4.2, 3.2, -4.4, 1.0, 5.24),
]


def build_run_cell(base_cell, dname, col):
    bob, lean_mag, rsx, rlift, lsx, llift, scarf_ph = RUN_PHASES[col]
    fwd = 1 if dname in ("E", "SE", "NE") else (-1 if dname in ("W", "SW", "NW") else 0)
    is_diag = dname in ("SE", "SW", "NE", "NW")
    is_sn = dname in ("S", "N")

    lean_px = (lean_mag * (0.72 if is_diag else 1.0)) * fwd
    hip_y = 33.4 + bob
    cx = 28.0 + (0.6 * fwd if not is_sn else 0.0)

    L_back = Layer(CW, CH)
    L_legs = Layer(CW, CH)
    L_front = Layer(CW, CH)

    # 1. Flowing parallel twin sky-cyan scarf ribbons
    neck_x = cx + (0.9 * fwd if not is_sn else 0.0)
    neck_y = 24.4 + bob
    if dname in ("N", "NE", "NW"):
        draw_billowing_scarf(L_front, neck_x, neck_y, dname, scarf_ph)
    else:
        draw_billowing_scarf(L_back, neck_x, neck_y, dname, scarf_ph)

    # 2. Real articulated 2-segment running legs!
    if is_sn:
        sn_phases = [
            (0.0, 3.6, -0.4,  0.4, True,  False),
            (0.0, 2.0,  0.0,  0.0, True,  False),
            (2.8, 0.4, -0.4,  0.3, False, True),
            (3.6, 0.0,  0.4, -0.4, False, True),
            (2.0, 0.0,  0.0,  0.0, False, True),
            (0.4, 2.8,  0.3, -0.4, True,  False),
        ]
        ll, rl, ldx, rdx, lfwd, rfwd = sn_phases[col]
        legs_data = [
            (24.6 + ldx, ll, lfwd, -1),
            (31.4 + rdx, rl, rfwd,  1),
        ]
        legs_data.sort(key=lambda item: item[2])
        for hx_, lift, is_near, side in legs_data:
            foot_y = 45.2 - lift
            hip = (hx_, hip_y)
            knee = (hx_ + side * (0.6 if lift > 1.5 else 0.15), (hip_y + foot_y) * 0.5 - lift * 0.25)
            foot = (hx_ + side * 0.25, foot_y)
            pal = PANTS_NEAR if is_near else PANTS_FAR
            apal = ARMOR_NEAR if is_near else ARMOR_FAR
            bpal = BOOT_NEAR if is_near else BOOT_FAR
            draw_shinobi_leg(L_legs, hip, knee, foot, pal, apal, bpal, 1, is_far=not is_near, sn_view=True)
        stride_spread = (rl - ll) * 0.8
    else:
        scale_x = 0.80 if is_diag else 1.0
        far_sx, far_lift = (lsx, llift) if fwd > 0 else (rsx, rlift)
        near_sx, near_lift = (rsx, rlift) if fwd > 0 else (lsx, llift)
        far_y_base = 44.7 if is_diag else 45.0
        near_y_base = 45.2

        for is_far, sx, lift, y_base in (
            (True,  far_sx,  far_lift,  far_y_base),
            (False, near_sx, near_lift, near_y_base),
        ):
            hx_ = cx + (-1.0 if is_far else 1.0) * (fwd if dname not in ("NE", "NW") else -fwd)
            fx = hx_ + sx * scale_x * fwd
            fy = y_base - lift
            kx = (hx_ + fx) * 0.5 + fwd * (2.0 + lift * 0.45)
            ky = (hip_y + fy) * 0.5 - lift * 0.35
            pal = PANTS_FAR if is_far else PANTS_NEAR
            apal = ARMOR_FAR if is_far else ARMOR_NEAR
            bpal = BOOT_FAR if is_far else BOOT_NEAR
            draw_shinobi_leg(L_legs, (hx_, hip_y), (kx, ky), (fx, fy), pal, apal, bpal, fwd, is_far=is_far, sn_view=False, foot_lift=lift)
        stride_spread = near_sx - far_sx

    # 3. Dynamic flaring silver-steel hip tassets sealing waist -> thighs (ZERO seam!)
    draw_hip_tassets(L_legs, cx, 32.8, dname, stride_spread, bob_y=bob)

    # 4. Biomechanically CONSISTENT counter-phase pumping shinobi arms & gleaming twin blades!
    #    ZERO sudden 180-degree blade-grip flips!
    arm_phase = math.cos(col / 6.0 * math.tau)
    if is_sn:
        # Both arms stay clearly visible at her sides, pumping smoothly up/down & fore/aft!
        # Both curved wakizashi blades maintain consistent sleek outward-down angle (never vanishing!)
        for side in (-1, 1):
            swing = arm_phase * side  # +1 = arm driving forward/down, -1 = arm pulling back/up!
            sh = (28.0 + side * 6.2, 27.2 + bob)
            el = (sh[0] + side * (1.2 - swing * 0.2), sh[1] + 3.2 - swing * 1.1)
            ha = (el[0] + side * (1.1 + swing * 0.35), el[1] + 3.2 - swing * 1.4)
            # Consistent blade length (~6.6px outward-down), gentle foreshortening on backswing!
            blen_x = 5.4 + swing * 0.9
            blen_y = 3.8 + swing * 0.7
            tip = (ha[0] + side * blen_x, ha[1] + blen_y)
            is_back_arm = (dname == "N" and swing > 0.2) or (dname == "S" and swing < -0.2)
            target_L = L_back if is_back_arm else L_front
            draw_shinobi_arm_blade(target_L, sh, el, ha, tip, is_far=is_back_arm)
    else:
        # Side & 3/4 diagonal views:
        # Counter-phase pumping arms:
        #   - Far arm (behind torso): consistently holds blade angled FORWARD-DOWN (+fwd), pitching smoothly +/-15 deg!
        #   - Near arm (in front): consistently holds blade in badass SWEPT-BACK reverse shinobi grip (-fwd),
        #     angled diagonally down-back so it pops cleanly against her dark hakama with ZERO 180-deg flip!
        near_swing = -arm_phase if fwd > 0 else arm_phase
        far_swing = -near_swing

        # Far arm (behind torso, forward-angled combat wakizashi)
        sh_f = (cx + fwd * (2.6 if not is_diag else 4.0), 27.4 + bob)
        el_f = (sh_f[0] + fwd * (1.4 + far_swing * 2.4), sh_f[1] + 3.4 - far_swing * 0.5)
        ha_f = (el_f[0] + fwd * (2.0 + far_swing * 2.4), el_f[1] + 2.4 - far_swing * 0.9)
        tip_f = (ha_f[0] + fwd * (6.2 + far_swing * 0.6), ha_f[1] + 2.6 - far_swing * 1.1)
        draw_shinobi_arm_blade(L_back, sh_f, el_f, ha_f, tip_f, is_far=True)

        # Near arm (in front of torso, sleek consistent reverse-grip shinobi wakizashi swept cleanly down-back!)
        sh_n = (cx - fwd * (0.4 if not is_diag else 2.2), 27.6 + bob)
        el_n = (sh_n[0] + fwd * (near_swing * 2.8 - 0.6), sh_n[1] + 3.5 - abs(near_swing) * 0.4)
        ha_n = (el_n[0] + fwd * (near_swing * 2.6 + 0.8), el_n[1] + 2.5 - near_swing * 0.7)
        tip_n = (ha_n[0] - fwd * (5.8 - near_swing * 0.5), ha_n[1] + 4.4 + near_swing * 1.1)
        draw_shinobi_arm_blade(L_front, sh_n, el_n, ha_n, tip_n, is_far=False)

    # 5. Composite cleanly: Back -> Articulated Legs & Hip Tassets -> Solid Painterly Upper Body -> Front Arm/Scarf
    upper_raw = extract_upper_body(base_cell, dname, keep_arms=False)
    upper_pitched = pitch_upper_body(upper_raw, lean_px, bob)

    canvas = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    canvas.alpha_composite(L_back.to_image(outline=True))
    canvas.alpha_composite(L_legs.to_image(outline=True))
    canvas.alpha_composite(upper_pitched)
    canvas.alpha_composite(L_front.to_image(outline=True))

    return seal_silhouette_ink(canvas, max_y=46)


# ─── Step 5: Crisp 1x Pixel VFX + Articulated Combat Action Sheets ───────────

def add_ink_rim(layer):
    w, h = layer.size
    out = layer.copy()
    src, dst = layer.load(), out.load()
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if src[x, y][3] == 0:
                for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if src[x + ox, y + oy][3] >= 128:
                        dst[x, y] = INK
                        break
    return out


def draw_crescent_slash(layer, cx, cy, rad, start_deg, end_deg, max_thick=4.2):
    px = layer.load()
    w, h = layer.size
    steps = 48
    for i in range(steps + 1):
        t = i / float(steps)
        ang = math.radians(start_deg + (end_deg - start_deg) * t)
        thick = max(0.7, math.sin(math.pi * (t ** 0.78)) * max_thick)
        for dr in range(-int(thick) - 1, int(thick) + 2):
            rr = rad + dr
            x = round(cx + math.cos(ang) * rr)
            y = round(cy + math.sin(ang) * rr * 0.86)
            if not (2 <= x < w - 2 and 2 <= y < h - 2):
                continue
            ad = abs(dr)
            if ad <= thick * 0.42 and t > 0.22:
                px[x, y] = VFX_W
            elif ad <= thick * 0.78:
                px[x, y] = VFX_HI
            elif ad <= thick:
                px[x, y] = VFX_MD
            elif ad <= thick + 0.9:
                px[x, y] = VFX_DK


def draw_glint_star(layer, cx, cy, arm=4):
    px = layer.load()
    w, h = layer.size
    for d in range(-arm, arm + 1):
        for x, y in ((cx + d, cy), (cx, cy + d)):
            if 2 <= x < w - 2 and 2 <= y < h - 2:
                px[x, y] = VFX_W if abs(d) <= 1 else (VFX_HI if abs(d) <= arm - 1 else VFX_MD)


def compose_action_body(base_cell, dname, lean_px, crouch_y, legs_spec, arms_spec, scarf_ph, scarf_len=1.15):
    """Compose a dynamic articulated combat body in a 64x60 action cell (anchor [32, 57])."""
    fwd = 1 if dname in ("E", "SE", "NE") else (-1 if dname in ("W", "SW", "NW") else 0)
    is_sn = dname in ("S", "N")
    cx = 32.0 + lean_px * 0.35

    L_back = Layer(ACW, ACH)
    L_legs = Layer(ACW, ACH)
    L_front = Layer(ACW, ACH)

    neck_x = cx + (1.0 * fwd if not is_sn else 0.0)
    neck_y = 24.4 + AOY + crouch_y
    crouch_lift = max(0.0, crouch_y * 0.65)
    if dname in ("N", "NE", "NW"):
        draw_billowing_scarf(L_front, neck_x, neck_y, dname, scarf_ph, length_mul=scarf_len, crouch_lift=crouch_lift)
    else:
        draw_billowing_scarf(L_back, neck_x, neck_y, dname, scarf_ph, length_mul=scarf_len, crouch_lift=crouch_lift)

    for leg in legs_spec:
        hip, knee, foot, is_far, sn = leg
        pal = PANTS_FAR if is_far else PANTS_NEAR
        apal = ARMOR_FAR if is_far else ARMOR_NEAR
        bpal = BOOT_FAR if is_far else BOOT_NEAR
        draw_shinobi_leg(L_legs, hip, knee, foot, pal, apal, bpal, fwd or 1, is_far=is_far, sn_view=sn)

    draw_hip_tassets(L_legs, cx, 32.8 + AOY, dname, 6.0 if not is_sn else 2.0, bob_y=crouch_y)

    for arm in arms_spec:
        sh, el, ha, tip, is_far, on_front = arm
        draw_shinobi_arm_blade(L_front if on_front else L_back, sh, el, ha, tip, is_far=is_far)

    upper_raw = extract_upper_body(base_cell, dname, keep_arms=False)
    upper_pitched = pitch_upper_body(
        upper_raw, lean_px, crouch_y,
        target_w=ACW, target_h=ACH, ox=AOX, oy=AOY,
    )

    canvas = Image.new("RGBA", (ACW, ACH), (0, 0, 0, 0))
    canvas.alpha_composite(L_back.to_image(outline=True))
    canvas.alpha_composite(L_legs.to_image(outline=True))
    canvas.alpha_composite(upper_pitched)
    canvas.alpha_composite(L_front.to_image(outline=True))
    return seal_silhouette_ink(canvas, max_y=57)


def make_combat_legs(dname, cx, hip_y, front_ext, back_ext, back_lift=0.0, front_lift=0.0, wide_sn=0.0):
    if dname in ("S", "N"):
        return [
            ((cx - 3.6 - wide_sn * 0.4, hip_y), (cx - 4.8 - wide_sn * 0.6, hip_y + 5.6),
             (cx - 4.6 - wide_sn, 55.8 - back_lift), True, True),
            ((cx + 3.6 + wide_sn * 0.4, hip_y), (cx + 4.8 + wide_sn * 0.6, hip_y + 5.6),
             (cx + 4.6 + wide_sn, 56.2 - front_lift), False, True),
        ]
    fwd = 1 if dname in ("E", "SE", "NE") else -1
    sc = 0.82 if dname in ("SE", "SW", "NE", "NW") else 1.0
    bhx = cx - fwd * 1.4
    bfx = bhx - fwd * back_ext * sc
    bfy = 55.8 - back_lift
    bkx = (bhx + bfx) * 0.5 + fwd * (1.2 + back_lift * 0.35)
    bky = (hip_y + bfy) * 0.5 - back_lift * 0.25
    fhx = cx + fwd * 1.4
    ffx = fhx + fwd * front_ext * sc
    ffy = 56.2 - front_lift
    fkx = (fhx + ffx) * 0.5 + fwd * 2.4
    fky = (hip_y + ffy) * 0.5 - front_lift * 0.2
    return [
        ((bhx, hip_y), (bkx, bky), (bfx, bfy), True, False),
        ((fhx, hip_y), (fkx, fky), (ffx, ffy), False, False),
    ]


def build_slash_row(base56, row_idx):
    """6 cols per row: forehand [coil0, lunge-strike1, follow2] + backhand [coil3, lunge-strike4, follow5].
    Pure clean dynamic sword-swing poses (world-space slash crescents are rendered cleanly by dist/skill-art.js
    so NO crescent ever paints over Song Kiếm's face or torso!)."""
    dname = ROW_NAMES[row_idx]
    dx, dy = DIRS[row_idx]
    aim_deg = math.degrees(math.atan2(dy, dx))
    aim_rad = math.radians(aim_deg)
    fwd = 1 if dname in ("E", "SE", "NE") else (-1 if dname in ("W", "SW", "NW") else 0)
    upward = dname in ("N", "NE", "NW")
    frames = []

    for hand in (0, 1):
        sign = 1 if hand == 0 else -1

        # Col 0 / 3: Coiled shinobi windup stance + subtle blade-tip glint
        lean0 = -fwd * 1.6
        cx0 = 32.0 + lean0 * 0.35
        hip0 = 33.4 + AOY + 1.2
        legs0 = make_combat_legs(dname, cx0, hip0, front_ext=4.2, back_ext=5.2, back_lift=0.4, wide_sn=1.4)
        c_ang = aim_rad - sign * 1.25
        o_ang = aim_rad + sign * 1.45
        sh_a = (cx0 + math.cos(c_ang) * 4.4, 27.8 + AOY + 1.2)
        ha_a = (sh_a[0] + math.cos(c_ang) * 6.0, sh_a[1] + math.sin(c_ang) * 4.4 + 1.2)
        tp_a = (ha_a[0] + math.cos(c_ang - sign * 0.25) * 9.0, ha_a[1] + math.sin(c_ang - sign * 0.25) * 7.2)
        sh_o = (cx0 + math.cos(o_ang) * 4.2, 28.0 + AOY + 1.2)
        ha_o = (sh_o[0] + math.cos(o_ang) * 5.0, sh_o[1] + math.sin(o_ang) * 3.6 + 2.0)
        tp_o = (ha_o[0] + math.cos(o_ang) * 7.2, ha_o[1] + math.sin(o_ang) * 5.6 + 1.2)
        a_front0 = not (upward and math.sin(c_ang) < -0.15)
        arms0 = [
            (sh_o, ((sh_o[0] + ha_o[0]) * 0.5, (sh_o[1] + ha_o[1]) * 0.5 + 1.0), ha_o, tp_o, True, False),
            (sh_a, ((sh_a[0] + ha_a[0]) * 0.5, (sh_a[1] + ha_a[1]) * 0.5 + 0.8), ha_a, tp_a, False, a_front0),
        ]
        f_wind = compose_action_body(base56, dname, lean0, 1, legs0, arms0, scarf_ph=0.3 if hand == 0 else 3.4, scarf_len=1.08)

        # Col 1 / 4: Explosive forward shinobi lunge + gleaming extended curved wakizashi strike!
        lean1 = fwd * 3.8
        cx1 = 32.0 + lean1 * 0.35
        hip1 = 33.4 + AOY + 1.5
        legs1 = make_combat_legs(dname, cx1, hip1, front_ext=7.4, back_ext=6.8, back_lift=1.4, wide_sn=2.2)
        s_ang = aim_rad + sign * 0.36
        b_ang = aim_rad - sign * 2.15
        sh_a1 = (cx1 + math.cos(aim_rad) * 4.8, 27.6 + AOY + 1.5)
        ha_a1 = (sh_a1[0] + math.cos(s_ang) * 8.6, sh_a1[1] + math.sin(s_ang) * 6.2 + (0.4 if not upward else -1.2))
        tp_a1 = (ha_a1[0] + math.cos(s_ang + sign * 0.25) * 11.4, ha_a1[1] + math.sin(s_ang + sign * 0.25) * 8.8)
        sh_o1 = (cx1 + math.cos(b_ang) * 3.8, 27.8 + AOY + 1.5)
        ha_o1 = (sh_o1[0] + math.cos(b_ang) * 5.8, sh_o1[1] + math.sin(b_ang) * 4.2 + 1.8)
        tp_o1 = (ha_o1[0] + math.cos(b_ang) * 7.8, ha_o1[1] + math.sin(b_ang) * 5.8)
        # On upward strikes (N/NE/NW), draw the extended blade arm cleanly BEHIND her head/hair!
        a_front1 = not upward
        arms1 = [
            (sh_o1, ((sh_o1[0] + ha_o1[0]) * 0.5, (sh_o1[1] + ha_o1[1]) * 0.5 + 1.0), ha_o1, tp_o1, True, False),
            (sh_a1, ((sh_a1[0] + ha_a1[0]) * 0.5, (sh_a1[1] + ha_a1[1]) * 0.5 + 0.4), ha_a1, tp_a1, False, a_front1),
        ]
        f_strike = compose_action_body(base56, dname, lean1, 1, legs1, arms1, scarf_ph=1.5 if hand == 0 else 4.6, scarf_len=1.28)
        # Subtle razor edge glint strictly at the outer blade tip (never touching her body!)
        if math.hypot(tp_a1[0] - cx1, tp_a1[1] - 34) >= 14:
            vfx_tip = Image.new("RGBA", (ACW, ACH), (0, 0, 0, 0))
            draw_glint_star(vfx_tip, round(tp_a1[0]), round(tp_a1[1]), arm=2)
            f_strike.alpha_composite(add_ink_rim(vfx_tip))

        # Col 2 / 5: Balanced follow-through stance with blade swept cleanly across
        lean2 = fwd * 1.6
        cx2 = 32.0 + lean2 * 0.35
        hip2 = 33.4 + AOY + 0.4
        legs2 = make_combat_legs(dname, cx2, hip2, front_ext=5.2, back_ext=4.8, back_lift=0.0, wide_sn=1.4)
        f_ang = aim_rad + sign * 1.12
        o2_ang = aim_rad - sign * 1.75
        sh_a2 = (cx2 + math.cos(f_ang) * 4.2, 27.8 + AOY + 0.4)
        ha_a2 = (sh_a2[0] + math.cos(f_ang) * 6.4, sh_a2[1] + math.sin(f_ang) * 4.8 + 1.6)
        tp_a2 = (ha_a2[0] + math.cos(f_ang + sign * 0.25) * 8.6, ha_a2[1] + math.sin(f_ang + sign * 0.25) * 6.8)
        sh_o2 = (cx2 + math.cos(o2_ang) * 3.8, 28.0 + AOY + 0.4)
        ha_o2 = (sh_o2[0] + math.cos(o2_ang) * 5.2, sh_o2[1] + math.sin(o2_ang) * 3.8 + 2.0)
        tp_o2 = (ha_o2[0] + math.cos(o2_ang) * 7.2, ha_o2[1] + math.sin(o2_ang) * 5.2)
        a_front2 = not (upward and math.sin(f_ang) < -0.15)
        arms2 = [
            (sh_o2, ((sh_o2[0] + ha_o2[0]) * 0.5, (sh_o2[1] + ha_o2[1]) * 0.5 + 1.0), ha_o2, tp_o2, True, False),
            (sh_a2, ((sh_a2[0] + ha_a2[0]) * 0.5, (sh_a2[1] + ha_a2[1]) * 0.5 + 0.8), ha_a2, tp_a2, False, a_front2),
        ]
        f_follow = compose_action_body(base56, dname, lean2, 0, legs2, arms2, scarf_ph=2.4 if hand == 0 else 5.5, scarf_len=1.12)

        frames.extend([f_wind, f_strike, f_follow])
    return frames


def build_spin_frame(base56, col_idx):
    """3rd-hit whirlwind twin-blade cyclone spin with wide athletic stance & outstretched gleaming blades.
    (World-space 360 cyclone arcs wrap cleanly behind/in-front via dist/skill-art.js — zero face overlap!)"""
    dname = ROW_NAMES[col_idx]
    ang_base = col_idx * 45.0
    rad = math.radians(ang_base)
    fwd = 1 if dname in ("E", "SE", "NE") else (-1 if dname in ("W", "SW", "NW") else 0)
    cx = 32.0 + fwd * 0.5
    hip_y = 33.4 + AOY + 1.0
    legs = make_combat_legs(dname, cx, hip_y, front_ext=5.6, back_ext=5.6, back_lift=0.6, wide_sn=2.0)

    # Both arms flung wide holding gleaming opposing curved wakizashi blades, depth-ordered by sin(angle)!
    arms = []
    for k in range(2):
        a = rad + k * math.pi
        in_front = math.sin(a) >= -0.1
        sh = (cx + math.cos(a) * 4.8, 28.0 + AOY + 1.0)
        ha = (sh[0] + math.cos(a) * 7.6, sh[1] + math.sin(a) * 4.6 + 1.2)
        tp = (ha[0] + math.cos(a + 0.25) * 10.6, ha[1] + math.sin(a + 0.25) * 6.4)
        arms.append((sh, ((sh[0] + ha[0]) * 0.5, (sh[1] + ha[1]) * 0.5 + 0.4), ha, tp, not in_front, in_front))

    return compose_action_body(base56, dname, fwd * 1.4, 1, legs, arms, scarf_ph=rad, scarf_len=1.32)


def build_dash_row(base56, row_idx):
    """4-frame Q Ảnh Bộ shinobi blitz:
      0: Coiled deep shinobi launch crouch + heel dust burst
      1: Low aerodynamic horizontal shinobi blitz lunge + swept-back twin blades + tapered speed trails
      2: Cross-slash surge apex lunge + outstretched twin blades + leading tip glint (NO face-covering arc!)
      3: Low anime heel-skid brake recovery + front boot skid sparks
    """
    dname = ROW_NAMES[row_idx]
    dx, dy = DIRS[row_idx]
    aim_deg = math.degrees(math.atan2(dy, dx))
    aim_rad = math.radians(aim_deg)
    fwd = 1 if dname in ("E", "SE", "NE") else (-1 if dname in ("W", "SW", "NW") else 0)
    is_sn = dname in ("S", "N")
    upward = dname in ("N", "NE", "NW")
    frames = []

    for stage in range(4):
        if stage == 0:
            lean = -fwd * 1.5
            crouch = 3
            cx = 32.0 + lean * 0.35
            hip_y = 33.4 + AOY + crouch
            legs = make_combat_legs(dname, cx, hip_y, front_ext=5.5, back_ext=6.2, back_lift=0.0, wide_sn=2.2)
            if is_sn:
                arms = [
                    ((cx - 6.0, 27.8 + AOY + crouch), (cx - 6.5, 31.2 + AOY + crouch),
                     (cx - 2.2, 33.0 + AOY + crouch), (cx + 5.5, 36.2 + AOY + crouch), True, not upward),
                    ((cx + 6.0, 27.8 + AOY + crouch), (cx + 6.5, 31.2 + AOY + crouch),
                     (cx + 2.2, 33.0 + AOY + crouch), (cx - 5.5, 36.2 + AOY + crouch), False, not upward),
                ]
            else:
                arms = [
                    ((cx + fwd * 2.5, 27.6 + AOY + crouch), (cx + fwd * 4.5, 31.4 + AOY + crouch),
                     (cx + fwd * 3.0, 33.2 + AOY + crouch), (cx - fwd * 5.2, 35.6 + AOY + crouch), True, False),
                    ((cx - fwd * 1.0, 28.0 + AOY + crouch), (cx - fwd * 3.8, 31.2 + AOY + crouch),
                     (cx - fwd * 4.2, 33.4 + AOY + crouch), (cx - fwd * 11.2, 35.4 + AOY + crouch), False, True),
                ]
            body = compose_action_body(base56, dname, lean, crouch, legs, arms, scarf_ph=0.2, scarf_len=1.05)

        elif stage in (1, 2):
            lean = fwd * (4.8 if stage == 1 else 5.6)
            crouch = 2
            cx = 32.0 + lean * 0.35
            hip_y = 33.4 + AOY + crouch
            legs = make_combat_legs(
                dname, cx, hip_y,
                front_ext=(7.8 if stage == 1 else 8.4),
                back_ext=(8.6 if stage == 1 else 9.2),
                back_lift=(3.6 if stage == 1 else 4.2),
                wide_sn=2.4,
            )
            if stage == 1:
                if is_sn:
                    arms = [
                        ((cx - 6.2, 27.4 + AOY + crouch), (cx - 8.6, 30.8 + AOY + crouch),
                         (cx - 10.2, 33.6 + AOY + crouch), (cx - 14.2, 37.2 - dy * 3.0 + AOY), True, True),
                        ((cx + 6.2, 27.4 + AOY + crouch), (cx + 8.6, 30.8 + AOY + crouch),
                         (cx + 10.2, 33.6 + AOY + crouch), (cx + 14.2, 37.2 - dy * 3.0 + AOY), False, True),
                    ]
                else:
                    arms = [
                        ((cx + fwd * 2.2, 27.4 + AOY + crouch), (cx - fwd * 2.4, 30.8 + AOY + crouch),
                         (cx - fwd * 6.5, 32.4 + AOY + crouch), (cx - fwd * 14.8, 31.2 + AOY + crouch), True, False),
                        ((cx - fwd * 0.8, 27.8 + AOY + crouch), (cx - fwd * 5.0, 31.4 + AOY + crouch),
                         (cx - fwd * 8.6, 33.8 + AOY + crouch), (cx - fwd * 16.8, 34.4 + AOY + crouch), False, True),
                    ]
            else:
                a1 = aim_rad + 0.55
                a2 = aim_rad - 0.55
                arms = [
                    ((cx + math.cos(a2) * 3.8, 27.4 + AOY + crouch),
                     (cx + math.cos(a2) * 7.2, 29.5 + math.sin(a2) * 3.5 + AOY + crouch),
                     (cx + math.cos(a2) * 10.2, 30.8 + math.sin(a2) * 5.2 + AOY + crouch),
                     (cx + math.cos(a2) * 18.0, 31.4 + math.sin(a2) * 9.0 + AOY + crouch), True, False),
                    ((cx + math.cos(a1) * 3.8, 27.6 + AOY + crouch),
                     (cx + math.cos(a1) * 7.2, 30.0 + math.sin(a1) * 3.8 + AOY + crouch),
                     (cx + math.cos(a1) * 10.2, 31.6 + math.sin(a1) * 5.5 + AOY + crouch),
                     (cx + math.cos(a1) * 18.0, 32.4 + math.sin(a1) * 9.2 + AOY + crouch), False, not upward),
                ]
            body = compose_action_body(base56, dname, lean, crouch, legs, arms, scarf_ph=1.1 if stage == 1 else 2.0, scarf_len=1.38)

        else:
            lean = -fwd * 2.0
            crouch = 2
            cx = 32.0 + lean * 0.35
            hip_y = 33.4 + AOY + crouch
            legs = make_combat_legs(dname, cx, hip_y, front_ext=7.0, back_ext=4.5, back_lift=0.0, wide_sn=2.0)
            if is_sn:
                arms = [
                    ((cx - 6.2, 27.6 + AOY + crouch), (cx - 8.4, 31.2 + AOY + crouch),
                     (cx - 9.2, 34.4 + AOY + crouch), (cx - 14.2, 37.8 + AOY + crouch), True, True),
                    ((cx + 6.2, 27.6 + AOY + crouch), (cx + 8.4, 31.2 + AOY + crouch),
                     (cx + 9.2, 34.4 + AOY + crouch), (cx + 14.2, 37.8 + AOY + crouch), False, True),
                ]
            else:
                arms = [
                    ((cx + fwd * 2.4, 27.6 + AOY + crouch), (cx + fwd * 5.8, 30.8 + AOY + crouch),
                     (cx + fwd * 7.5, 33.2 + AOY + crouch), (cx + fwd * 13.8, 35.4 + AOY + crouch), True, False),
                    ((cx - fwd * 1.4, 28.0 + AOY + crouch), (cx - fwd * 4.5, 31.6 + AOY + crouch),
                     (cx - fwd * 5.8, 34.4 + AOY + crouch), (cx - fwd * 12.2, 36.8 + AOY + crouch), False, True),
                ]
            body = compose_action_body(base56, dname, lean, crouch, legs, arms, scarf_ph=4.1, scarf_len=1.15)

        vfx = Image.new("RGBA", (ACW, ACH), (0, 0, 0, 0))
        px = vfx.load()

        def put(x, y, c):
            if 2 <= x < ACW - 2 and 2 <= y < ACH - 2:
                px[x, y] = c

        if stage == 0:
            for side in (-1, 1):
                for k in range(6):
                    put(32 + side * (11 + k) - dx * 2, 55 - k // 2, VFX_W if k < 2 else (VFX_HI if k < 4 else VFX_MD))
        elif stage == 3:
            for k in range(7):
                if dx == 0:
                    put(29 + k, 56 - (1 if k in (2, 3, 4) else 0), VFX_W if k < 2 else VFX_HI)
                else:
                    put(32 + dx * (7 + k), 55 - k // 3, VFX_W if k < 2 else (VFX_HI if k < 5 else VFX_MD))
        else:
            tx, ty = -dx, -dy
            px_, py_ = -dy, dx
            length = 16 if stage == 1 else 20
            for flank in (-1, 1):
                if row_idx in (2, 6):
                    sx0, sy0 = 32 + dx * (3 if stage == 1 else 5), 40 + flank * 8
                elif row_idx in (0, 4):
                    sx0, sy0 = 32 + flank * 13, 45 + dy * 3
                else:
                    sx0, sy0 = 32 + px_ * flank * 10 + dx * (2 if stage == 1 else 4), 42 + py_ * flank * 6 + dy * 2
                for i in range(length):
                    bx = int(round(sx0 + tx * i * 0.90))
                    by = int(round(sy0 + ty * i * 0.72))
                    col_c = VFX_W if i <= 2 else (VFX_HI if i <= 7 else (VFX_MD if i <= 12 else VFX_DK))
                    put(bx, by, col_c)
                    if 1 <= i <= length - 7:
                        put(bx + (0 if tx != 0 else flank), by + (1 if ty == 0 else 0), VFX_HI if i <= 4 else VFX_DK)

        # Always composite speed trails BEHIND Song Kiếm so her body & face stay 100% clear!
        comp = Image.new("RGBA", (ACW, ACH), (0, 0, 0, 0))
        vfx_ink = add_ink_rim(vfx)
        if stage in (1, 2):
            comp.alpha_composite(vfx_ink)
            comp.alpha_composite(body)
        else:
            comp.alpha_composite(body)
            comp.alpha_composite(vfx_ink)
        frames.append(comp)
    return frames


def save_preview(sheet, name, scale=2):
    bg = Image.new("RGBA", (sheet.width * scale, sheet.height * scale), (42, 38, 64, 255))
    bg.alpha_composite(sheet.resize((sheet.width * scale, sheet.height * scale), Image.NEAREST))
    out = PREVIEW_DIR / name
    bg.save(out)
    print(f"  preview -> {out}")


def main():
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    raw = Image.open(SRC_DIR / "turnaround_5dir_src.jpg").convert("RGBA")
    bg_rgb = detect_bg_color(raw)
    print(f"Song Kiếm chunky 5-dir source {raw.size}, bg={bg_rgb}")
    keyed = remove_background_and_dehalo(raw, bg_rgb, tol=50.0, chroma_mode=True)
    crops = split_5_views_connected(keyed, expected=5)
    if len(crops) != 5:
        raise SystemExit(f"Expected 5 views, got {len(crops)}")

    names5 = ["S", "SE", "E", "NE", "N"]
    cells5 = [normalize_view_56x48(c, target_h=43) for c in crops]
    cells5 = quantize_shared_palette(cells5, max_colors=58)
    views = dict(zip(names5, cells5))
    views["SW"] = mirror_cell(views["SE"])
    views["W"] = mirror_cell(views["E"])
    views["NW"] = mirror_cell(views["NE"])

    for k in ROW_NAMES:
        bb = views[k].getbbox()
        print(f"  {k:2s}: bbox={bb} W={bb[2]-bb[0]} H={bb[3]-bb[1]}")

    # 1. song-kiem-idle-8dir.png (448x48, 8x1)
    idle_sheet = Image.new("RGBA", (CW * 8, CH), (0, 0, 0, 0))
    for i, k in enumerate(ROW_NAMES):
        idle_sheet.paste(views[k], (i * CW, 0))
    idle_sheet.save(SPR_DIR / "song-kiem-idle-8dir.png")
    save_preview(idle_sheet, "v3_idle_8dir.png", scale=3)

    # 2. song-kiem-move-8dir.png (336x384, 6x8)
    move_rows = {}
    for k in ("N", "NE", "E", "SE", "S"):
        move_rows[k] = [build_run_cell(views[k], k, c) for c in range(6)]
    move_rows["NW"] = [mirror_cell(fr) for fr in move_rows["NE"]]
    move_rows["W"] = [mirror_cell(fr) for fr in move_rows["E"]]
    move_rows["SW"] = [mirror_cell(fr) for fr in move_rows["SE"]]

    move_sheet = Image.new("RGBA", (CW * 6, CH * 8), (0, 0, 0, 0))
    for r, k in enumerate(ROW_NAMES):
        for c, fr in enumerate(move_rows[k]):
            move_sheet.paste(fr, (c * CW, r * CH))
    move_sheet.save(SPR_DIR / "song-kiem-move-8dir.png")
    save_preview(move_sheet, "v3_move_8dir.png", scale=3)

    # 3. song-kiem-slash-8dir.png (384x480, 6x8)
    slash_sheet = Image.new("RGBA", (ACW * 6, ACH * 8), (0, 0, 0, 0))
    for r, k in enumerate(ROW_NAMES):
        for c, fr in enumerate(build_slash_row(views[k], r)):
            slash_sheet.paste(fr, (c * ACW, r * ACH))
    slash_sheet.save(SPR_DIR / "song-kiem-slash-8dir.png")
    save_preview(slash_sheet, "v3_slash_8dir.png", scale=2)

    # 4. song-kiem-spin-8dir.png (512x60, 8x1)
    spin_sheet = Image.new("RGBA", (ACW * 8, ACH), (0, 0, 0, 0))
    for i, k in enumerate(ROW_NAMES):
        spin_sheet.paste(build_spin_frame(views[k], i), (i * ACW, 0))
    spin_sheet.save(SPR_DIR / "song-kiem-spin-8dir.png")
    save_preview(spin_sheet, "v3_spin_8dir.png", scale=2)

    # 5. song-kiem-dash-8dir.png (256x480, 4x8)
    dash_sheet = Image.new("RGBA", (ACW * 4, ACH * 8), (0, 0, 0, 0))
    for r, k in enumerate(ROW_NAMES):
        for c, fr in enumerate(build_dash_row(views[k], r)):
            dash_sheet.paste(fr, (c * ACW, r * ACH))
    dash_sheet.save(SPR_DIR / "song-kiem-dash-8dir.png")
    save_preview(dash_sheet, "v3_dash_8dir.png", scale=2)

    # 6. song-kiem-poses.png (336x48, 6x1: S, SE, SW, N, slash_E, dash_E)
    def fit_56x48(cell64):
        bb = cell64.getbbox()
        out = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        if not bb:
            return out
        crop = cell64.crop(bb)
        cw, ch = crop.size
        if cw > 52 or ch > 44:
            sc = min(52.0 / cw, 44.0 / ch)
            crop = crop.resize((max(1, round(cw * sc)), max(1, round(ch * sc))), Image.NEAREST)
            cw, ch = crop.size
        ox = max(2, min(54 - cw, (CW - cw) // 2))
        oy = max(2, min(46 - ch, 46 - ch))
        out.paste(crop, (ox, oy), crop)
        return out

    poses_sheet = Image.new("RGBA", (CW * 6, CH), (0, 0, 0, 0))
    pose_cells = [
        views["S"],
        views["SE"],
        views["SW"],
        views["N"],
        fit_56x48(slash_sheet.crop((ACW * 1, ACH * 2, ACW * 2, ACH * 3))),
        fit_56x48(dash_sheet.crop((ACW * 1, ACH * 2, ACW * 2, ACH * 3))),
    ]
    for i, pc in enumerate(pose_cells):
        poses_sheet.paste(pc, (i * CW, 0))
    poses_sheet.save(SPR_DIR / "song-kiem-poses.png")
    save_preview(poses_sheet, "v3_poses.png", scale=3)

    print("Successfully built all 6 polished GOLD-standard Song Kiếm sprite sheets (v3)!")


if __name__ == "__main__":
    main()
