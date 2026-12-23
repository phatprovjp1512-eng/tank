#!/usr/bin/env python3
"""Reference-Anchored Hybrid Pixel-Art Builder for All 6 Dungeon Bosses + Trophy Statues.

Inputs:
  - assets/art-src/quai/boss_trio_1_src.jpg  (vua, cua, tuongquan facing RIGHT on #FF00FF)
  - assets/art-src/quai/boss_trio_2_src.jpg  (lo, nhenchua facing RIGHT; nghe flipped to RIGHT on #FF00FF)

Outputs:
  - assets/sprites/quai-trum.png    (2328x936, 12x6, cell 194x156, anchor [88, 146])
      rows: vua, cua, tuongquan, vuaha, cuatran, tuongthu
  - assets/sprites/quai-trumhai.png (2328x936, 12x6, cell 194x156, anchor [88, 146])
      rows: lo, nhenchua, nghe, lonong, nhentreo, ngheda
  - assets/sprites/quan-tro-tuong.png (582x78, 6x1, cell 97x78, anchor [44, 73])
      cols: vua, lo, cua, nhenchua, tuongquan, nghe
"""
import collections
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / ".agents/skills/tank-rush-hybrid-sprite-pipeline/scripts"))
from hybrid_pixel_clean import (
    detect_bg_color,
    remove_background_and_dehalo,
    split_horizontal_views,
    despeckle,
    quantize_shared_palette,
)

SRC_DIR = Path(__file__).resolve().parent
OUT_TRUM1 = ROOT / "assets/sprites/quai-trum.png"
OUT_TRUM2 = ROOT / "assets/sprites/quai-trumhai.png"
OUT_TUONG = ROOT / "assets/sprites/quan-tro-tuong.png"
PREVIEW_DIR = Path("/tmp/tank_boss_npc_audit")

CELL_W, CELL_H = 194, 156
ANCHOR_X, ANCHOR_Y = 88, 146
INK = (20, 16, 29, 255)  # #14101d


def strip_soft_smoke_above_chimneys(crop):
    """Remove misty semi-magenta gray smoke wisps in the top-left of Lão Thợ Rèn's raw crop."""
    im = crop.copy()
    w, h = im.size
    px = im.load()
    # Smoke sits in top ~26% of raw crop and has greyish-pink/muddy low-saturation or magenta-tainted colors
    cut_y = int(h * 0.25)
    for y in range(cut_y):
        for x in range(int(w * 0.65)):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            # Preserve vivid fiery orange/yellow flames right at chimney tops
            is_fire = (r > 180 and g > 75 and r - b > 65)
            # Preserve dark iron chimney rim near the bottom of cut_y
            is_iron = (y > int(h * 0.16) and max(r, g, b) < 95 and abs(r - b) < 20)
            if not is_fire and not is_iron:
                # Check if pinkish/greyish smoke
                if min(r, b) > g + 8 or (max(r, g, b) - min(r, g, b) < 42 and r > 75):
                    px[x, y] = (0, 0, 0, 0)
    despeckle(im, min_cluster=18)
    bb = im.getbbox()
    return im.crop(bb) if bb else im


def tighten_boss_outline(im, outline_ink=INK):
    """Enforce clean 1px dark outer ink contour & neutralize any residual magenta chroma spill."""
    w, h = im.size
    px = im.load()
    out = im.copy()
    opx = out.load()

    # Step 1: Neutralize any magenta boundary spill on opaque pixels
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
                if lum > 115:
                    opx[x, y] = (int(r * 0.36), int(g * 0.32), int(b * 0.42), 255)
                else:
                    opx[x, y] = (r, g, b, 255)

    # Step 2: Add crisp 1px outer ink outline wherever an opaque pixel has bright interior touching air
    # (only if strictly inside safe margin)
    spx = out.load()
    to_ink = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if spx[x, y][3] > 0:
                continue
            adj_bright = False
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                p = spx[x + dx, y + dy]
                if p[3] > 0:
                    lum = 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]
                    if lum > 62:
                        adj_bright = True
                        break
            if adj_bright:
                to_ink.append((x, y))
    for x, y in to_ink:
        spx[x, y] = outline_ink
    return out


def normalize_boss(crop, max_w, max_h, anchor_x=ANCHOR_X, anchor_y=ANCHOR_Y, cell_w=CELL_W, cell_h=CELL_H, colors=56):
    """Premultiplied-free downscale of high-res concept boss into crisp 1x pixel art cell."""
    cw, ch = crop.size
    scale = min(max_w / float(cw), max_h / float(ch))
    nw = max(1, round(cw * scale))
    nh = max(1, round(ch * scale))

    # Expand opaque RGB outward so LANCZOS never darkens or bleeds transparent magenta
    filled = crop.copy()
    fpx = filled.load()
    for _ in range(6):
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

    # Pad 2px so tighten_boss_outline can add outer contour cleanly
    small = Image.new("RGBA", (nw + 4, nh + 4), (0, 0, 0, 0))
    rpx, apx, spx = rgb_small.load(), alpha_small.load(), small.load()
    for y in range(nh):
        for x in range(nw):
            if apx[x, y] >= 112:
                r, g, b = rpx[x, y]
                if min(r, b) > g + 22:
                    spill = min(r, b) - g
                    r = max(0, r - int(spill * 0.85))
                    b = max(0, b - int(spill * 0.85))
                spx[x + 2, y + 2] = (r, g, b, 255)

    despeckle(small, min_cluster=4)
    small = tighten_boss_outline(small)
    bb = small.getbbox()
    if bb:
        small = small.crop(bb)
    small = quantize_shared_palette([small], max_colors=colors)[0]
    nw, nh = small.size

    # Ground feet/base cleanly at anchor_y, center horizontally on body mass
    spx = small.load()
    xs = [x for y in range(int(nh * 0.35), nh) for x in range(nw) if spx[x, y][3] > 0]
    com_x = round(sum(xs) / len(xs)) if xs else nw // 2
    ox = max(8, min(cell_w - nw - 8, anchor_x - com_x))
    oy = max(8, min(cell_h - nh - 6, anchor_y - nh + 1))

    cell = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
    cell.paste(small, (ox, oy), small)
    return cell, (ox, oy, nw, nh)


# ─── Alternate Phase Forms (100% consistent with base boss) ──────────────────

def make_vuaha(vua_cell, binfo):
    """Vua Nhớt Open-Mouth Suction: organic wide fanged slime maw below eyes + swirling suction streaks."""
    ox, oy, nw, nh = binfo
    im = vua_cell.copy()
    px = im.load()

    # Position maw strictly BELOW eyes (nh * 0.56) so glowing eyes stay 100% crisp and menacing!
    mx = ox + int(nw * 0.50)
    my = oy + int(nh * 0.56)
    rx = max(13, int(nw * 0.16))
    ry = max(11, int(nh * 0.13))

    # Paint organic gradient slime-throat oval with glossy upper/lower jelly lip rim
    for y in range(my - ry - 4, my + ry + 5):
        for x in range(mx - rx - 4, mx + rx + 5):
            if not (2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2):
                continue
            nx = (x - mx) / float(rx)
            ny = (y - my) / float(ry)
            # Slightly wider lower jaw curve for hungry monster expression
            if ny > 0:
                nx *= 0.92
            dist = nx * nx + ny * ny
            if dist <= 0.72:
                # Deep shaded abyssal throat (darkest inside, subtle emerald rim glow on right)
                if dist < 0.25:
                    px[x, y] = (14, 24, 24, 255)
                elif dist < 0.50:
                    px[x, y] = (24, 48, 38, 255)
                else:
                    px[x, y] = (36, 78, 48, 255)
            elif dist <= 1.0:
                px[x, y] = INK
            elif dist <= 1.24:
                # Glossy emerald jelly lip fold
                px[x, y] = (138, 224, 112, 255) if y < my else (46, 128, 56, 255)

    # Irregular organic slime fangs along upper & lower rim + sticky drool strand
    d = ImageDraw.Draw(im)
    fang_hi = (224, 255, 198, 255)
    fang_mid = (158, 232, 132, 255)
    upper_teeth = [(-11, 5), (-5, 7), (1, 6), (7, 7), (12, 4)]
    for tx_off, flen in upper_teeth:
        tx = mx + tx_off
        ty = my - int(ry * math.sqrt(max(0.05, 1.0 - (tx_off / float(rx + 1)) ** 2))) + 1
        d.polygon([(tx - 2, ty), (tx + 2, ty), (tx, ty + flen)], fill=fang_hi, outline=INK)
    lower_teeth = [(-9, 4), (-2, 6), (5, 5), (10, 4)]
    for tx_off, flen in lower_teeth:
        tx = mx + tx_off
        ty = my + int(ry * math.sqrt(max(0.05, 1.0 - (tx_off / float(rx + 2)) ** 2))) - 1
        d.polygon([(tx - 2, ty), (tx + 2, ty), (tx, ty - flen)], fill=fang_mid, outline=INK)
    # 1px sticky lime drool thread bridging jaw on left side
    d.line([(mx - 7, my - ry + 6), (mx - 8, my + ry - 5)], fill=(158, 238, 134, 255), width=1)

    # Crisp suction wind streaks pulling in from right side
    for sy_off, length in [(-8, 13), (0, 17), (8, 13)]:
        sy = my + sy_off
        sx0 = mx + rx + 8
        for k in range(length):
            x = sx0 + k
            if x < CELL_W - 6 and (k % 3 != 2):
                c = (218, 255, 226, 255) if k < length // 2 else (112, 224, 148, 255)
                if px[x, sy][3] == 0:
                    px[x, sy] = c
    return im


def make_cuatran(cua_cell, binfo):
    """Cua Pha Lê Shell Cracked Bare: shatter tall sapphire crystal spires + glow cracks on carapace."""
    ox, oy, nw, nh = binfo
    im = cua_cell.copy()
    px = im.load()

    # Remove tall upper ice-sapphire crystals (blue-dominant pixels in upper 48% of sprite)
    roof_y = oy + int(nh * 0.44)
    for y in range(oy, roof_y):
        for x in range(ox, ox + nw):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            is_crystal = (b > r + 14 and b > 105) or (b > r + 6 and g > r + 10 and b > 140)
            if is_crystal:
                if y < roof_y - 10 or ((x + y) % 5 != 0 and y < roof_y - 4):
                    px[x, y] = (0, 0, 0, 0)

    # Remove stray dark ink outlines left floating where crystals vanished
    for _ in range(3):
        to_clear = []
        for y in range(oy, roof_y):
            for x in range(ox, ox + nw):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                warm_nb = 0
                for dy in range(-2, 3):
                    for dx in range(-2, 3):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < CELL_W and 0 <= ny < CELL_H and px[nx, ny][3] > 0:
                            nr, ng, nb, _ = px[nx, ny]
                            if nr > nb + 25:
                                warm_nb += 1
                if warm_nb < 2 and (b >= r - 8 or max(r, g, b) < 85):
                    to_clear.append((x, y))
        for x, y in to_clear:
            px[x, y] = (0, 0, 0, 0)

    despeckle(im, min_cluster=8)

    # Add glowing fractured cracks across exposed carapace
    cx = ox + int(nw * 0.50)
    cy = oy + int(nh * 0.44)
    crack_col = (255, 198, 128, 255)
    crack_dark = (68, 18, 24, 255)
    cracks = [
        [(cx - 18, cy + 2), (cx - 10, cy + 8), (cx - 2, cy + 5), (cx + 8, cy + 12)],
        [(cx - 10, cy + 8), (cx - 14, cy + 16)],
        [(cx + 2, cy + 6), (cx + 12, cy + 3), (cx + 20, cy + 9)],
    ]
    for path in cracks:
        for i in range(len(path) - 1):
            x0, y0 = path[i]
            x1, y1 = path[i + 1]
            steps = max(abs(x1 - x0), abs(y1 - y0), 1)
            for s in range(steps + 1):
                xx = round(x0 + (x1 - x0) * s / steps)
                yy = round(y0 + (y1 - y0) * s / steps)
                if 2 <= xx < CELL_W - 2 and 2 <= yy < CELL_H - 2 and px[xx, yy][3] > 0:
                    px[xx, yy] = crack_dark
                    if yy + 1 < CELL_H - 2 and px[xx, yy + 1][3] > 0:
                        px[xx, yy + 1] = crack_col

    im = tighten_boss_outline(im)
    return im


def make_tuongthu(tq_cell, binfo):
    """Tướng Quân Mộ Defensive Guard Stance: braced squat + curved spectral bronze-gold ward barrier."""
    ox, oy, nw, nh = binfo
    cropped = tq_cell.crop((ox, oy, ox + nw, oy + nh))
    sw = min(CELL_W - 28, round(nw * 1.03))
    sh = max(1, round(nh * 0.93))
    crouched = cropped.resize((sw, sh), Image.NEAREST)

    im = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    nx = max(6, ox - 5)
    ny = ANCHOR_Y - sh + 1
    im.paste(crouched, (nx, ny), crouched)

    # Warm antique-gold defensive sheen on his right-facing armor rim
    px = im.load()
    gold_hi = (255, 242, 158, 255)
    gold_mid = (232, 182, 72, 255)
    jade_ward = (118, 232, 182, 255)
    for y in range(ny, ANCHOR_Y):
        for x in range(nx + sw // 2, min(CELL_W - 3, nx + sw)):
            r, g, b, a = px[x, y]
            if a > 0 and (x + 1 < CELL_W and px[x + 1, y][3] == 0):
                px[x, y] = gold_mid

    # Curved spectral bronze-gold imperial ward shield floating cleanly in front of his right flank!
    cx = min(CELL_W - 38, nx + int(sw * 0.62))
    cy = ny + int(sh * 0.52)
    rad = int(sh * 0.44)
    for step in range(90):
        t = step / 89.0
        ang = math.radians(-58 + 116 * t)
        ca, sa = math.cos(ang), math.sin(ang)
        # Outer rim + inner dithered spectral barrier plate
        for dr in range(-5, 3):
            x = round(cx + ca * (rad + dr))
            y = round(cy + sa * (rad + dr))
            if not (2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2):
                continue
            if dr == 2:
                if px[x, y][3] == 0:
                    px[x, y] = INK
            elif dr == 1:
                px[x, y] = gold_hi
            elif dr == 0:
                px[x, y] = gold_mid
            elif dr == -1:
                px[x, y] = jade_ward if (step % 4 < 2) else gold_mid
            elif (x + y) % 2 == 0 and px[x, y][3] == 0:
                px[x, y] = (146, 198, 136, 255) if dr == -2 else (86, 134, 108, 255)
    # Crisp spectral emblem diamond at shield center-front
    fx = min(CELL_W - 10, cx + rad)
    for dy in range(-5, 6):
        for dx in range(-3, 4):
            if abs(dx) * 1.4 + abs(dy) <= 5.2:
                x, y = fx + dx, cy + dy
                if 2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2:
                    px[x, y] = gold_hi if abs(dx) + abs(dy) <= 2 else jade_ward
    return im


def draw_organic_flame(px, cx, base_y, h_flame, w_flame, seed=0):
    """Draw an organic curling 16-bit pixel flame plume (no sharp polygon triangles!)."""
    for dy in range(h_flame):
        t = dy / float(max(1, h_flame - 1))  # 0 at chimney mouth, 1 at tip
        # Organic swaying centerline
        sway = round(math.sin(t * 4.2 + seed) * (1.8 + t * 2.2) - t * 2.0)
        half_w = max(1, round(w_flame * (1.0 - t * 0.85) * (0.85 + 0.25 * math.sin(t * 7.0 + seed))))
        y = base_y - dy
        if not (3 <= y < CELL_H - 3):
            continue
        for dx in range(-half_w - 1, half_w + 2):
            x = cx + sway + dx
            if not (3 <= x < CELL_W - 3):
                continue
            ad = abs(dx)
            if ad == half_w + 1:
                if px[x, y][3] == 0:
                    px[x, y] = (46, 18, 16, 255)
            elif t < 0.42 and ad <= max(0, half_w - 2):
                px[x, y] = (255, 252, 196, 255)
            elif t < 0.72 and ad <= max(1, half_w - 1):
                px[x, y] = (255, 196, 58, 255)
            else:
                px[x, y] = (238, 86, 26, 255)
    # Floating pixel ember sparks above flame
    for ex_off, ey_off in [(-4, h_flame + 3), (2, h_flame + 5), (-1, h_flame + 8)]:
        x, y = cx + ex_off, base_y - ey_off
        if 3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3 and px[x, y][3] == 0:
            px[x, y] = (255, 224, 112, 255)


def make_lonong(lo_cell, binfo):
    """Lão Thợ Rèn Overheated Molten Form: glowing molten iron armor, white-hot belly, organic chimney fire."""
    ox, oy, nw, nh = binfo
    im = lo_cell.copy()
    px = im.load()

    for y in range(oy, oy + nh):
        for x in range(ox, ox + nw):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            if lum < 40:
                px[x, y] = (34, 16, 18, 255)
            elif r > 175 and g > 95 and b < 110:
                px[x, y] = (255, min(255, g + 85), min(240, b + 120), 255)
            elif abs(r - b) < 34 and lum > 155:
                px[x, y] = (255, min(255, int(g * 0.94)), min(255, int(b * 0.74)), 255)
            else:
                nr = min(255, int(r * 1.48 + 68))
                ng = min(255, int(g * 0.92 + 18))
                nb = max(12, int(b * 0.42))
                px[x, y] = (nr, ng, nb, 255)

    # Organic curling pixel fire plumes erupting right from the twin chimney mouths!
    draw_organic_flame(px, ox + int(nw * 0.21), max(22, oy + 5), h_flame=15, w_flame=5, seed=0.4)
    draw_organic_flame(px, ox + int(nw * 0.44), max(24, oy + 9), h_flame=13, w_flame=4, seed=2.1)
    return im


def make_nhentreo(nhen_cell, binfo):
    """Bà Chúa Tơ Hanging from Silk Thread: suspended cleanly on 2px silver silk from y=2 (0 clip warnings!)."""
    ox, oy, nw, nh = binfo
    cropped = nhen_cell.crop((ox, oy, ox + nw, oy + nh))
    # Slightly compact vertically so thread above is clearly readable while feet stay well above y=150
    sw = max(1, round(nw * 0.94))
    sh = max(1, round(nh * 0.88))
    hanging = cropped.resize((sw, sh), Image.NEAREST)

    im = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    nx = max(8, min(CELL_W - sw - 8, ANCHOR_X - sw // 2))
    ny = max(24, ANCHOR_Y - sh - 4)

    # Draw gleaming silver-white vertical silk thread from y=2 down to her crown/abdomen (strictly y >= 2!)
    tx = nx + int(sw * 0.56)
    d = ImageDraw.Draw(im)
    d.line([(tx - 1, 2), (tx - 1, ny + 18)], fill=(120, 128, 162, 255), width=1)
    d.line([(tx, 2), (tx, ny + 18)], fill=(238, 244, 255, 255), width=1)
    d.line([(tx + 1, 2), (tx + 1, ny + 18)], fill=(168, 178, 214, 255), width=1)
    # Tiny silk glint sparkles along the thread
    for gy in (8, 18):
        if gy < ny:
            d.point([(tx - 2, gy), (tx + 2, gy)], fill=(255, 255, 255, 255))

    im.paste(hanging, (nx, ny), hanging)
    return im


def make_ngheda(nghe_cell, binfo):
    """Nghê Đá Petrified Granite Form: heavy weathered dark slate-stone sculpture with moss & cracks."""
    ox, oy, nw, nh = binfo
    im = nghe_cell.copy()
    px = im.load()

    for y in range(oy, oy + nh):
        for x in range(ox, ox + nw):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            if lum < 40:
                px[x, y] = (24, 26, 34, 255)
            else:
                # Cool granite slate quantization
                v = max(46, min(172, int(lum * 0.78 + 14)))
                # Subtle carved stone speckle
                grain = ((x * 13 + y * 29) % 7) - 3
                sr = max(32, min(185, v - 4 + grain))
                sg = max(34, min(188, v + grain))
                sb = max(40, min(198, v + 8 + grain))
                # Occasional muted emerald temple-moss flecks on upper ridges
                if y < oy + int(nh * 0.55) and ((x * 7 + y * 11) % 37 == 0) and lum > 105:
                    px[x, y] = (72, 108, 76, 255)
                else:
                    px[x, y] = (sr, sg, sb, 255)

    # Crisp dark stone fissures on shoulder & flank
    cx = ox + int(nw * 0.48)
    cy = oy + int(nh * 0.56)
    for dx, dy in [(0, 0), (1, 1), (2, 2), (2, 3), (3, 4), (4, 5), (1, 3), (0, 4)]:
        xx, yy = cx + dx, cy + dy
        if 2 <= xx < CELL_W - 2 and 2 <= yy < CELL_H - 2 and px[xx, yy][3] > 0:
            px[xx, yy] = (28, 30, 38, 255)
            if xx + 1 < CELL_W - 2 and px[xx + 1, yy][3] > 0:
                px[xx + 1, yy] = (158, 166, 178, 255)
    return im


# ─── Crisp 1x Pixel-Art Boss Animation Engine (12 columns) ───────────────────

def transform_grounded(cell, sx=1.0, sy=1.0, dx=0, dy=0, shear_x=0.0, anchor_y=ANCHOR_Y, keep_thread=False):
    """Crisp nearest-neighbor squash/stretch/shear anchored cleanly at feet (no blur, strictly inside [2..W-3, 2..H-3])."""
    bb = cell.getbbox()
    if not bb:
        return cell.copy()
    x0, y0, x1, y1 = bb
    crop = cell.crop(bb)
    cw, ch = crop.size
    nw = max(1, min(CELL_W - 6, round(cw * sx)))
    nh = max(1, min(CELL_H - 6, round(ch * sy)))
    scaled = crop.resize((nw, nh), Image.NEAREST)

    # Apply subtle horizontal shear (top leans forward/back, bottom stays anchored)
    if abs(shear_x) > 0.001:
        pad = int(abs(shear_x) * nh) + 2
        sheared = Image.new("RGBA", (nw + pad * 2, nh), (0, 0, 0, 0))
        spx = scaled.load()
        dpx = sheared.load()
        for y in range(nh):
            frac = 1.0 - (y / max(1.0, nh - 1.0))  # 1 at top, 0 at feet
            shx = round(shear_x * nh * frac)
            for x in range(nw):
                p = spx[x, y]
                if p[3] > 0:
                    nx = x + pad + shx
                    if 0 <= nx < sheared.width:
                        dpx[nx, y] = p
        bb2 = sheared.getbbox()
        if bb2:
            scaled = sheared.crop(bb2)
            nw, nh = scaled.size

    # Anchor bottom to y1 + dy (preserving original foot height) and center-x to (x0+x1)/2 + dx
    orig_cx = (x0 + x1) // 2
    ox = orig_cx - nw // 2 + dx
    oy = y1 - nh + dy

    # Clamp strictly inside safe 2px margin so ZERO check_sheets.py warnings!
    ox = max(2, min(CELL_W - nw - 3, ox))
    oy = max(2, min(CELL_H - nh - 3, oy))

    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    out.paste(scaled, (ox, oy), scaled)

    # For nhentreo, reconnect silver silk thread cleanly up to y=2 if bobbing down
    if keep_thread:
        opx = out.load()
        # Find thread x at top of pasted sprite
        top_xs = [x for x in range(CELL_W) if opx[x, oy][3] > 0]
        if top_xs:
            tx = sum(top_xs) // len(top_xs)
            for y in range(2, oy):
                opx[tx - 1, y] = (120, 128, 162, 255)
                opx[tx, y] = (238, 244, 255, 255)
                opx[tx + 1, y] = (168, 178, 214, 255)
    return out


def split_connected_bosses(im, expected=3, min_island=25):
    """Separate bosses by true 2D connected components so overhanging weapons/legs never cross-contaminate!"""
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
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and px[nx, ny][3] > 0:
                        seen[ny][nx] = True
                        q.append((nx, ny))
            if len(pts) >= min_island:
                cx_avg = sum(p[0] for p in pts) / len(pts)
                cy_avg = sum(p[1] for p in pts) / len(pts)
                comps.append({"pts": pts, "bbox": (minx, miny, maxx, maxy), "cx": cx_avg, "cy": cy_avg})

    # Pick the 3 largest components as the 3 boss cores, sorted left-to-right
    comps.sort(key=lambda c: len(c["pts"]), reverse=True)
    mains = sorted(comps[:expected], key=lambda c: c["cx"])
    extras = comps[expected:]

    # Assign any small detached accessory (e.g. ember, floating glint) to its nearest main boss bbox
    groups = [[m] for m in mains]
    for ex in extras:
        ex_cx, ex_cy = ex["cx"], ex["cy"]
        best_i = 0
        best_d = 10**12
        for i, m in enumerate(mains):
            x0, y0, x1, y1 = m["bbox"]
            dx = max(x0 - ex_cx, 0, ex_cx - x1)
            dy = max(y0 - ex_cy, 0, ex_cy - y1)
            d = dx * dx + dy * dy
            if d < best_d:
                best_d = d
                best_i = i
        # Only keep accessory if reasonably close (<120px) to a boss
        if best_d < 120 * 120:
            groups[best_i].append(ex)

    crops = []
    for grp in groups:
        all_pts = [p for c in grp for p in c["pts"]]
        x0 = min(p[0] for p in all_pts)
        y0 = min(p[1] for p in all_pts)
        x1 = max(p[0] for p in all_pts) + 1
        y1 = max(p[1] for p in all_pts) + 1
        sub = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
        spx = sub.load()
        for cx, cy in all_pts:
            spx[cx - x0, cy - y0] = px[cx, cy]
        crops.append(sub)
    return crops


def draw_pixel_glint(im, cx, cy, col, core=(255, 255, 244, 255), size=3):
    px = im.load()
    for d in range(-size, size + 1):
        for x, y in ((cx + d, cy), (cx, cy + d)):
            if 2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2:
                px[x, y] = core if abs(d) <= 1 else col


def draw_windup_charge(im, cx, cy, stage, accent_col):
    """Classic 16-bit JRPG 4-point boss telegraph flash star (no UI crosshair!)."""
    px = im.load()
    cx = max(12, min(CELL_W - 13, cx))
    cy = max(12, min(CELL_H - 13, cy))
    hi = (255, 254, 232, 255)
    arm = 4 + stage * 3
    diag = 2 + stage
    # Main cardinal rays with crisp dark rim on tips
    for d in range(-arm, arm + 1):
        for x, y in ((cx + d, cy), (cx, cy + d)):
            if 2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2:
                px[x, y] = hi if abs(d) <= stage + 1 else accent_col
    # Thicker center diamond & diagonal sparkle rays
    for dy in range(-diag, diag + 1):
        for dx in range(-diag, diag + 1):
            if abs(dx) + abs(dy) <= diag:
                x, y = cx + dx, cy + dy
                if 2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2:
                    px[x, y] = hi if abs(dx) + abs(dy) <= max(1, diag - 1) else accent_col


def draw_strike_arc(im, cx, cy, col_main, col_hi, heavy=True):
    """Crisp tapered pixel-art crescent cleave smear on strike0..1 strictly inside safe bounds."""
    px = im.load()
    r = 28 if heavy else 20
    cx = max(r + 4, min(CELL_W - r - 6, cx))
    cy = max(r + 4, min(CELL_H - r - 4, cy))
    steps = 48
    max_thick = 5.5 if heavy else 3.2
    for i in range(steps + 1):
        t = i / steps  # 0..1 from top tip to bottom tip
        ang = math.radians(-62 + 124 * t)
        # Tapered thickness: 0 at tips, thickest at middle!
        thick = max(0.8, math.sin(math.pi * t) * max_thick)
        for dr in range(-int(thick) - 2, int(thick) + 2):
            rr = r + dr
            x = round(cx + math.cos(ang) * rr)
            y = round(cy + math.sin(ang) * rr)
            if not (2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2):
                continue
            ad = abs(dr)
            if ad <= thick * 0.45:
                px[x, y] = col_hi
            elif ad <= thick:
                px[x, y] = col_main
            elif ad <= thick + 1.2 and px[x, y][3] == 0:
                px[x, y] = INK


def draw_stun_stars(im):
    """Draw 3 crisp orbiting golden 4-point pixel dizzy stars safely above the boss's head."""
    bb = im.getbbox()
    if not bb:
        return
    cx = (bb[0] + bb[2]) // 2
    top_y = max(10, bb[1] - 4)
    gold = (255, 224, 84, 255)
    amber = (224, 152, 42, 255)
    hi = (255, 252, 214, 255)
    for ox, oy, sz in [(-18, 2, 3), (0, -4, 4), (18, 2, 3)]:
        sx = max(7, min(CELL_W - 8, cx + ox))
        sy = max(6, min(CELL_H - 8, top_y + oy))
        draw_pixel_glint(im, sx, sy, amber, core=hi, size=sz)
        px = im.load()
        for dx, dy in [(-1, -1), (1, -1), (-1, 1), (1, 1)]:
            if 2 <= sx + dx < CELL_W - 2 and 2 <= sy + dy < CELL_H - 2:
                px[sx + dx, sy + dy] = gold


BOSS_THEMES = {
    "vua":       ((118, 238, 128, 255), (222, 255, 200, 255), "slime"),
    "vuaha":     ((98, 242, 168, 255),  (222, 255, 232, 255), "slime"),
    "cua":       ((92, 212, 255, 255),  (228, 250, 255, 255), "crab"),
    "cuatran":   ((255, 134, 96, 255),  (255, 236, 192, 255), "crab"),
    "tuongquan": ((255, 198, 88, 255),  (255, 248, 204, 255), "knight"),
    "tuongthu":  ((255, 218, 108, 255), (255, 252, 220, 255), "knight"),
    "lo":        ((255, 148, 52, 255),  (255, 242, 168, 255), "forge"),
    "lonong":    ((255, 96, 36, 255),   (255, 250, 196, 255), "forge"),
    "nhenchua":  ((232, 82, 118, 255),  (255, 224, 236, 255), "spider"),
    "nhentreo":  ((212, 226, 255, 255), (255, 255, 255, 255), "hang"),
    "nghe":      ((96, 232, 178, 255),  (255, 244, 178, 255), "lion"),
    "ngheda":    ((176, 186, 202, 255), (236, 242, 250, 255), "lion"),
}


def animate_boss_row(base_cell, kind):
    col_main, col_hi, style = BOSS_THEMES[kind]
    is_hang = (style == "hang")
    frames = []

    # 1. move0..move5 (6 rhythmic locomotion/breathing frames)
    if style == "slime":
        move_params = [
            (1.00, 1.00, 0, 0,  0.00),
            (1.05, 0.95, 1, 0,  0.02),
            (1.08, 0.92, 2, 0,  0.03),
            (1.02, 0.98, 1, 0,  0.01),
            (0.95, 1.05, 0, -2, -0.02),
            (0.98, 1.02, 0, -1, -0.01),
        ]
    elif style == "hang":
        move_params = [
            (1.00, 1.00, 0,  0,  0.00),
            (1.01, 0.99, 1, -3,  0.02),
            (1.02, 0.98, 2, -5,  0.03),
            (1.01, 0.99, 1, -3,  0.01),
            (0.99, 1.01, -1, 1, -0.02),
            (1.00, 1.00, -1, 2, -0.01),
        ]
    elif style in ("crab", "spider"):
        move_params = [
            (1.00, 1.00,  0,  0,  0.00),
            (1.02, 0.98,  2, -2,  0.02),
            (1.03, 0.97,  3, -1,  0.03),
            (1.00, 1.00,  1,  0,  0.00),
            (0.98, 1.02, -1, -2, -0.02),
            (0.99, 1.01, -1, -1, -0.01),
        ]
    else:  # knight, forge, lion
        move_params = [
            (1.00, 1.00,  0,  0,  0.00),
            (1.02, 0.98,  1, -2,  0.02),
            (1.01, 0.99,  2, -3,  0.03),
            (1.00, 1.00,  1,  0,  0.01),
            (1.02, 0.98,  0, -2, -0.01),
            (1.01, 0.99, -1, -1, -0.02),
        ]

    for idx, (sx, sy, dx, dy, shx) in enumerate(move_params):
        f = transform_grounded(base_cell, sx=sx, sy=sy, dx=dx, dy=dy, shear_x=shx, keep_thread=is_hang)
        bb = f.getbbox()
        if bb and idx in (1, 4):
            gx = bb[0] + int((bb[2] - bb[0]) * (0.72 if idx == 1 else 0.35))
            gy = bb[1] + int((bb[3] - bb[1]) * (0.28 if idx == 1 else 0.42))
            if style in ("forge", "lion", "crab"):
                draw_pixel_glint(f, gx, gy, col_main, core=col_hi, size=2)
        frames.append(f)

    # 2. wind0..wind2 (3-frame escalating coil-back anticipation + 4-point telegraph star)
    wind_params = [
        (1.02, 0.97, -3,  0, -0.04),
        (1.05, 0.93, -7,  0, -0.08),
        (1.08, 0.89, -11, 0, -0.12),
    ]
    for stage, (sx, sy, dx, dy, shx) in enumerate(wind_params):
        f = transform_grounded(base_cell, sx=sx, sy=sy, dx=dx, dy=dy, shear_x=shx, keep_thread=is_hang)
        bb = f.getbbox()
        if bb:
            draw_windup_charge(f, min(CELL_W - 16, bb[2] - 4), bb[1] + int((bb[3] - bb[1]) * 0.44), stage, col_main)
        frames.append(f)

    # 3. strike0, strike1 (explosive forward lunge + crisp tapered pixel crescent smear)
    s0 = transform_grounded(base_cell, sx=1.08, sy=0.94, dx=13, dy=-1, shear_x=0.11, keep_thread=is_hang)
    bb0 = s0.getbbox()
    if bb0:
        draw_strike_arc(s0, min(CELL_W - 34, bb0[2] - 12), bb0[1] + int((bb0[3] - bb0[1]) * 0.50), col_main, col_hi, heavy=True)
    s1 = transform_grounded(base_cell, sx=1.03, sy=0.98, dx=7, dy=0, shear_x=0.05, keep_thread=is_hang)
    bb1 = s1.getbbox()
    if bb1:
        draw_strike_arc(s1, min(CELL_W - 28, bb1[2] - 8), bb1[1] + int((bb1[3] - bb1[1]) * 0.50), col_main, col_hi, heavy=False)
    frames.extend([s0, s1])

    # 4. stun (col 11): staggered heavy slump + orbiting golden dizzy stars
    st = transform_grounded(base_cell, sx=1.07, sy=0.88, dx=-4, dy=0, shear_x=-0.06, keep_thread=is_hang)
    draw_stun_stars(st)
    frames.append(st)

    return frames


def build_trophy_statue(raw_crop, flip_h=False):
    """Create crisp 97x78 Quán Trọ trophy statue matching our redesigned boss (anchor [44, 73])."""
    c = raw_crop.transpose(Image.FLIP_LEFT_RIGHT) if flip_h else raw_crop
    cell, _ = normalize_boss(c, max_w=78, max_h=62, anchor_x=44, anchor_y=73, cell_w=97, cell_h=78, colors=48)
    return cell


def save_summary_preview(sheet, path):
    """Save a crisp contact preview on dark dungeon slate #2a2640 showing cols 0, 2, 7, 9, 11."""
    cols = [0, 2, 7, 9, 11]
    pw = len(cols) * CELL_W
    ph = 6 * CELL_H
    prev = Image.new("RGBA", (pw, ph), (42, 38, 64, 255))
    for r in range(6):
        for ci, c in enumerate(cols):
            cell = sheet.crop((c * CELL_W, r * CELL_H, (c + 1) * CELL_W, (r + 1) * CELL_H))
            prev.alpha_composite(cell, (ci * CELL_W, r * CELL_H))
    prev.save(path)


def main():
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Extract Trio 1 via exact 2D connected components: vua, cua, tuongquan
    raw1 = Image.open(SRC_DIR / "boss_trio_1_src.jpg").convert("RGBA")
    bg1 = detect_bg_color(raw1)
    print(f"Trio 1 {raw1.size}, bg={bg1}")
    keyed1 = remove_background_and_dehalo(raw1, bg1, tol=48.0, chroma_mode=True)
    crops1 = split_connected_bosses(keyed1, expected=3)
    if len(crops1) != 3:
        raise SystemExit(f"Expected 3 bosses in trio 1, got {len(crops1)}")

    # 2. Extract Trio 2 via exact 2D connected components: lo, nhenchua, nghe
    raw2 = Image.open(SRC_DIR / "boss_trio_2_src.jpg").convert("RGBA")
    bg2 = detect_bg_color(raw2)
    print(f"Trio 2 {raw2.size}, bg={bg2}")
    keyed2 = remove_background_and_dehalo(raw2, bg2, tol=48.0, chroma_mode=True)
    crops2 = split_connected_bosses(keyed2, expected=3)
    if len(crops2) != 3:
        raise SystemExit(f"Expected 3 bosses in trio 2, got {len(crops2)}")

    crop_vua, crop_cua, crop_tq = crops1
    crop_lo = strip_soft_smoke_above_chimneys(crops2[0])
    crop_nhen = crops2[1]
    crop_nghe = crops2[2].transpose(Image.FLIP_LEFT_RIGHT)  # Flip so all 6 bosses face RIGHT!

    print("Raw separated sizes:", {
        "vua": crop_vua.size, "cua": crop_cua.size, "tuongquan": crop_tq.size,
        "lo": crop_lo.size, "nhenchua": crop_nhen.size, "nghe": crop_nghe.size,
    })

    # Normalize base 6 bosses cleanly inside 194x156 (leaving generous margin for windup/strike lunge!)
    vua_cell, vua_bb = normalize_boss(crop_vua, max_w=126, max_h=118, anchor_x=88, anchor_y=146, colors=54)
    cua_cell, cua_bb = normalize_boss(crop_cua, max_w=150, max_h=108, anchor_x=90, anchor_y=146, colors=54)
    tq_cell,  tq_bb  = normalize_boss(crop_tq,  max_w=140, max_h=126, anchor_x=88, anchor_y=146, colors=56)

    lo_cell,   lo_bb   = normalize_boss(crop_lo,   max_w=144, max_h=118, anchor_x=88, anchor_y=146, colors=56)
    nhen_cell, nhen_bb = normalize_boss(crop_nhen, max_w=148, max_h=122, anchor_x=90, anchor_y=146, colors=56)
    nghe_cell, nghe_bb = normalize_boss(crop_nghe, max_w=138, max_h=116, anchor_x=88, anchor_y=146, colors=54)

    for name, bb in [("vua", vua_bb), ("cua", cua_bb), ("tuongquan", tq_bb),
                     ("lo", lo_bb), ("nhenchua", nhen_bb), ("nghe", nghe_bb)]:
        print(f"  {name:10s}: normalized bbox={bb}")

    # Build the 6 alternate phase forms cleanly from our base bosses
    vuaha_cell    = make_vuaha(vua_cell, vua_bb)
    cuatran_cell  = make_cuatran(cua_cell, cua_bb)
    tuongthu_cell = make_tuongthu(tq_cell, tq_bb)

    lonong_cell   = make_lonong(lo_cell, lo_bb)
    nhentreo_cell = make_nhentreo(nhen_cell, nhen_bb)
    ngheda_cell   = make_ngheda(nghe_cell, nghe_bb)

    # Assemble quai-trum.png (rows: vua, cua, tuongquan, vuaha, cuatran, tuongthu)
    sheet1 = Image.new("RGBA", (CELL_W * 12, CELL_H * 6), (0, 0, 0, 0))
    rows1 = [
        ("vua", vua_cell),
        ("cua", cua_cell),
        ("tuongquan", tq_cell),
        ("vuaha", vuaha_cell),
        ("cuatran", cuatran_cell),
        ("tuongthu", tuongthu_cell),
    ]
    for r, (kind, base) in enumerate(rows1):
        for c, fr in enumerate(animate_boss_row(base, kind)):
            sheet1.paste(fr, (c * CELL_W, r * CELL_H))
    sheet1.save(OUT_TRUM1)
    save_summary_preview(sheet1, PREVIEW_DIR / "new_quai_trum_summary.png")
    print(f"Wrote {OUT_TRUM1} ({sheet1.size})")

    # Assemble quai-trumhai.png (rows: lo, nhenchua, nghe, lonong, nhentreo, ngheda)
    sheet2 = Image.new("RGBA", (CELL_W * 12, CELL_H * 6), (0, 0, 0, 0))
    rows2 = [
        ("lo", lo_cell),
        ("nhenchua", nhen_cell),
        ("nghe", nghe_cell),
        ("lonong", lonong_cell),
        ("nhentreo", nhentreo_cell),
        ("ngheda", ngheda_cell),
    ]
    for r, (kind, base) in enumerate(rows2):
        for c, fr in enumerate(animate_boss_row(base, kind)):
            sheet2.paste(fr, (c * CELL_W, r * CELL_H))
    sheet2.save(OUT_TRUM2)
    save_summary_preview(sheet2, PREVIEW_DIR / "new_quai_trumhai_summary.png")
    print(f"Wrote {OUT_TRUM2} ({sheet2.size})")

    # Assemble quan-tro-tuong.png (cols: vua, lo, cua, nhenchua, tuongquan, nghe)
    tuong = Image.new("RGBA", (97 * 6, 78), (0, 0, 0, 0))
    statue_crops = [
        (crop_vua, False),
        (crop_lo, False),
        (crop_cua, False),
        (crop_nhen, False),
        (crop_tq, False),
        (crop_nghe, False),
    ]
    for i, (scrop, fl) in enumerate(statue_crops):
        st = build_trophy_statue(scrop, flip_h=fl)
        tuong.paste(st, (i * 97, 0))
    tuong.save(OUT_TUONG)

    tp = Image.new("RGBA", (tuong.width * 2, tuong.height * 2), (42, 38, 64, 255))
    tp.alpha_composite(tuong.resize((tuong.width * 2, tuong.height * 2), Image.NEAREST))
    tp.save(PREVIEW_DIR / "new_quan_tro_tuong_2x.png")
    print(f"Wrote {OUT_TUONG} ({tuong.size})")


if __name__ == "__main__":
    main()
