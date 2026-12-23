#!/usr/bin/env python3
"""Soul Knight Cute-Chibi Pixel-Art Builder for All 6 Dungeon Bosses + Trophy Statues.

Inputs:
  - assets/art-src/quai/boss_trio_1_src.jpg  (vua, cua, tuongquan — Soul Knight cute chibi, facing RIGHT on #FF00FF)
  - assets/art-src/quai/boss_trio_2_src.jpg  (lo, nhenchua, nghe  — Soul Knight cute chibi, facing RIGHT on #FF00FF)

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


def split_connected_bosses(im, expected=3, min_island=30):
    """Separate bosses by exact 2D connected components so overhanging weapons/legs never cross-contaminate."""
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

    comps.sort(key=lambda c: len(c["pts"]), reverse=True)
    mains = sorted(comps[:expected], key=lambda c: c["cx"])
    extras = comps[expected:]

    groups = [[m] for m in mains]
    for ex in extras:
        ex_cx, ex_cy = ex["cx"], ex["cy"]
        best_i = 0
        best_d = 10 ** 12
        for i, m in enumerate(mains):
            x0, y0, x1, y1 = m["bbox"]
            dx = max(x0 - ex_cx, 0, ex_cx - x1)
            dy = max(y0 - ex_cy, 0, ex_cy - y1)
            d = dx * dx + dy * dy
            if d < best_d:
                best_d = d
                best_i = i
        if best_d < 100 * 100:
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


def tighten_soul_knight_outline(im, outline_ink=INK):
    """Enforce crisp bold Soul Knight dark ink contour & strip any residual magenta fringe."""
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
                    opx[x, y] = (int(r * 0.34), int(g * 0.30), int(b * 0.40), 255)
                else:
                    opx[x, y] = (r, g, b, 255)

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
                    if lum > 58:
                        adj_bright = True
                        break
            if adj_bright:
                to_ink.append((x, y))
    for x, y in to_ink:
        spx[x, y] = outline_ink
    return out


def normalize_boss(crop, max_w, max_h, anchor_x=ANCHOR_X, anchor_y=ANCHOR_Y, cell_w=CELL_W, cell_h=CELL_H, colors=48, chunky_grid=True):
    """Downscale cleanly to chunky crisp Soul Knight pixel art (native pixel clusters with zero blur/noise)."""
    cw, ch = crop.size
    scale = min(max_w / float(cw), max_h / float(ch))
    nw = max(1, round(cw * scale))
    nh = max(1, round(ch * scale))

    # Premultiplied-free RGB fill before LANCZOS so edges never darken or bleed magenta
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

    # Soul Knight chunky pixel craft: sample at crisp half-size native pixel grid (~58-68px),
    # quantize & outline cleanly at 1x native pixels, then crisp-upscale 2x nearest-neighbor!
    # This produces authentic bold chunky pixel-art clusters (never noisy/muddy!) matching Soul Knight!
    if chunky_grid and nw >= 76:
        gw = max(24, round(nw / 1.5))
        gh = max(24, round(nh / 1.5))
        rgb_g = filled.convert("RGB").resize((gw, gh), Image.LANCZOS)
        alp_g = crop.split()[3].resize((gw, gh), Image.LANCZOS)
        grid = Image.new("RGBA", (gw + 4, gh + 4), (0, 0, 0, 0))
        rpx, apx, gpx = rgb_g.load(), alp_g.load(), grid.load()
        for y in range(gh):
            for x in range(gw):
                if apx[x, y] >= 112:
                    r, g, b = rpx[x, y]
                    if min(r, b) > g + 22:
                        spill = min(r, b) - g
                        r = max(0, r - int(spill * 0.85))
                        b = max(0, b - int(spill * 0.85))
                    gpx[x + 2, y + 2] = (r, g, b, 255)
        despeckle(grid, min_cluster=3)
        grid = tighten_soul_knight_outline(grid)
        bb = grid.getbbox()
        if bb:
            grid = grid.crop(bb)
        grid = quantize_shared_palette([grid], max_colors=colors)[0]
        # Crisp nearest upscale to target Soul Knight cell dimensions
        small = grid.resize((nw, nh), Image.NEAREST)
    else:
        rgb_small = filled.convert("RGB").resize((nw, nh), Image.LANCZOS)
        alpha_small = crop.split()[3].resize((nw, nh), Image.LANCZOS)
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
        despeckle(small, min_cluster=3)
        small = tighten_soul_knight_outline(small)
        bb = small.getbbox()
        if bb:
            small = small.crop(bb)
        small = quantize_shared_palette([small], max_colors=colors)[0]

    nw, nh = small.size
    spx = small.load()
    xs = [x for y in range(int(nh * 0.35), nh) for x in range(nw) if spx[x, y][3] > 0]
    com_x = round(sum(xs) / len(xs)) if xs else nw // 2
    ox = max(8, min(cell_w - nw - 8, anchor_x - com_x))
    oy = max(8, min(cell_h - nh - 6, anchor_y - nh + 1))

    cell = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
    cell.paste(small, (ox, oy), small)
    return cell, (ox, oy, nw, nh)


# ─── Soul Knight Cute Alternate Phase Forms ──────────────────────────────────

def make_vuaha(vua_cell, binfo):
    """Vua Nhớt Open-Mouth Suction: big goofy-cute wide gaping jelly mouth with glistening slime fangs."""
    ox, oy, nw, nh = binfo
    im = vua_cell.copy()
    px = im.load()

    # Right below his cute glowing eyes
    mx = ox + int(nw * 0.49)
    my = oy + int(nh * 0.61)
    rx = max(14, int(nw * 0.16))
    ry = max(12, int(nh * 0.13))

    for y in range(my - ry - 4, my + ry + 5):
        for x in range(mx - rx - 4, mx + rx + 5):
            if not (2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2):
                continue
            nx = (x - mx) / float(rx)
            ny = (y - my) / float(ry)
            if ny > 0:
                nx *= 0.90
            dist = nx * nx + ny * ny
            if dist <= 0.72:
                if dist < 0.28:
                    px[x, y] = (18, 30, 34, 255)
                elif dist < 0.52:
                    px[x, y] = (30, 62, 48, 255)
                else:
                    px[x, y] = (46, 98, 60, 255)
            elif dist <= 1.0:
                px[x, y] = INK
            elif dist <= 1.24:
                px[x, y] = (158, 240, 118, 255) if y < my else (56, 148, 66, 255)

    d = ImageDraw.Draw(im)
    fang_hi = (232, 255, 206, 255)
    fang_mid = (168, 242, 142, 255)
    for tx_off, flen in [(-10, 5), (-4, 7), (2, 6), (8, 7), (12, 4)]:
        tx = mx + tx_off
        ty = my - int(ry * math.sqrt(max(0.05, 1.0 - (tx_off / float(rx + 1)) ** 2))) + 1
        d.polygon([(tx - 2, ty), (tx + 2, ty), (tx, ty + flen)], fill=fang_hi, outline=INK)
    for tx_off, flen in [(-8, 4), (-1, 6), (6, 5), (11, 4)]:
        tx = mx + tx_off
        ty = my + int(ry * math.sqrt(max(0.05, 1.0 - (tx_off / float(rx + 2)) ** 2))) - 1
        d.polygon([(tx - 2, ty), (tx + 2, ty), (tx, ty - flen)], fill=fang_mid, outline=INK)

    # Suction wind streaks pulling in from right
    for sy_off, length in [(-8, 13), (0, 18), (8, 13)]:
        sy = my + sy_off
        sx0 = mx + rx + 8
        for k in range(length):
            x = sx0 + k
            if x < CELL_W - 6 and (k % 3 != 2):
                c = (224, 255, 230, 255) if k < length // 2 else (120, 232, 152, 255)
                if px[x, sy][3] == 0:
                    px[x, sy] = c
    return im


def make_cuatran(cua_cell, binfo):
    """Cua Pha Lê Shell Cracked Bare: shatter bright sky-cyan crystals on back + glowing shell cracks."""
    ox, oy, nw, nh = binfo
    im = cua_cell.copy()
    px = im.load()

    roof_y = oy + int(nh * 0.48)
    for y in range(oy, roof_y):
        for x in range(ox, ox + nw):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            is_crystal = (b > r + 14 and b > 105) or (b > r + 6 and g > r + 10 and b > 135)
            if is_crystal:
                if y < roof_y - 10 or ((x + y) % 5 != 0 and y < roof_y - 4):
                    px[x, y] = (0, 0, 0, 0)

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

    cx = ox + int(nw * 0.45)
    cy = oy + int(nh * 0.48)
    crack_col = (255, 224, 152, 255)
    crack_dark = (78, 22, 24, 255)
    cracks = [
        [(cx - 18, cy + 2), (cx - 10, cy + 8), (cx - 2, cy + 5), (cx + 8, cy + 12)],
        [(cx - 10, cy + 8), (cx - 14, cy + 15)],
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

    im = tighten_soul_knight_outline(im)
    return im


def make_tuongthu(tq_cell, binfo):
    """Tướng Quân Mộ Guard Stance: braced chibi knight squat + glowing golden-cyan Soul Knight energy barrier."""
    ox, oy, nw, nh = binfo
    cropped = tq_cell.crop((ox, oy, ox + nw, oy + nh))
    sw = min(CELL_W - 28, round(nw * 1.03))
    sh = max(1, round(nh * 0.92))
    crouched = cropped.resize((sw, sh), Image.NEAREST)

    im = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    nx = max(6, ox - 5)
    ny = ANCHOR_Y - sh + 1
    im.paste(crouched, (nx, ny), crouched)

    px = im.load()
    gold_hi = (255, 246, 168, 255)
    gold_mid = (242, 192, 68, 255)
    cyan_ward = (118, 242, 232, 255)

    cx = min(CELL_W - 38, nx + int(sw * 0.60))
    cy = ny + int(sh * 0.54)
    rad = int(sh * 0.44)
    for step in range(90):
        t = step / 89.0
        ang = math.radians(-58 + 116 * t)
        ca, sa = math.cos(ang), math.sin(ang)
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
                px[x, y] = cyan_ward if (step % 4 < 2) else gold_mid
            elif (x + y) % 2 == 0 and px[x, y][3] == 0:
                px[x, y] = (146, 224, 212, 255) if dr == -2 else (86, 154, 158, 255)

    fx = min(CELL_W - 10, cx + rad)
    for dy in range(-5, 6):
        for dx in range(-3, 4):
            if abs(dx) * 1.4 + abs(dy) <= 5.2:
                x, y = fx + dx, cy + dy
                if 2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2:
                    px[x, y] = gold_hi if abs(dx) + abs(dy) <= 2 else cyan_ward
    return im


def draw_organic_flame(px, cx, base_y, h_flame, w_flame, seed=0):
    """Crisp curling Soul Knight pixel flame puff from smokestacks."""
    for dy in range(h_flame):
        t = dy / float(max(1, h_flame - 1))
        sway = round(math.sin(t * 4.2 + seed) * (1.6 + t * 2.0) - t * 1.8)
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
                px[x, y] = (255, 254, 204, 255)
            elif t < 0.72 and ad <= max(1, half_w - 1):
                px[x, y] = (255, 198, 56, 255)
            else:
                px[x, y] = (242, 92, 32, 255)
    for ex_off, ey_off in [(-4, h_flame + 3), (2, h_flame + 5), (-1, h_flame + 8)]:
        x, y = cx + ex_off, base_y - ey_off
        if 3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3 and px[x, y][3] == 0:
            px[x, y] = (255, 232, 120, 255)


def make_lonong(lo_cell, binfo):
    """Lão Thợ Rèn Overheated Molten Form: glowing warm fiery furnace armor + puffing smokestack flames."""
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
                px[x, y] = (38, 16, 18, 255)
            elif r > 175 and g > 95 and b < 110:
                px[x, y] = (255, min(255, g + 85), min(244, b + 125), 255)
            elif abs(r - b) < 34 and lum > 155:
                px[x, y] = (255, min(255, int(g * 0.95)), min(255, int(b * 0.76)), 255)
            else:
                nr = min(255, int(r * 1.48 + 72))
                ng = min(255, int(g * 0.90 + 18))
                nb = max(14, int(b * 0.40))
                px[x, y] = (nr, ng, nb, 255)

    # Twin shoulder smokestacks of Lão Thợ Rèn (left & center-right above helmet)
    draw_organic_flame(px, ox + int(nw * 0.18), max(22, oy + 12), h_flame=15, w_flame=5, seed=0.4)
    draw_organic_flame(px, ox + int(nw * 0.56), max(22, oy + 12), h_flame=15, w_flame=5, seed=2.0)
    return im


def make_nhentreo(nhen_cell, binfo):
    """Bà Chúa Tơ Hanging from Silk Thread: cute spider princess suspended on shimmering silver silk from y=2."""
    ox, oy, nw, nh = binfo
    cropped = nhen_cell.crop((ox, oy, ox + nw, oy + nh))
    sw = max(1, round(nw * 0.94))
    sh = max(1, round(nh * 0.88))
    hanging = cropped.resize((sw, sh), Image.NEAREST)

    im = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    nx = max(8, min(CELL_W - sw - 8, ANCHOR_X - sw // 2))
    ny = max(24, ANCHOR_Y - sh - 4)

    tx = nx + int(sw * 0.56)
    d = ImageDraw.Draw(im)
    d.line([(tx - 1, 2), (tx - 1, ny + 18)], fill=(132, 138, 178, 255), width=1)
    d.line([(tx, 2), (tx, ny + 18)], fill=(244, 248, 255, 255), width=1)
    d.line([(tx + 1, 2), (tx + 1, ny + 18)], fill=(176, 186, 224, 255), width=1)
    for gy in (8, 18):
        if gy < ny:
            d.point([(tx - 2, gy), (tx + 2, gy)], fill=(255, 255, 255, 255))

    im.paste(hanging, (nx, ny), hanging)
    return im


def make_ngheda(nghe_cell, binfo):
    """Nghê Đá Petrified Granite Form: cute weathered temple-granite statue with carved cracks & moss."""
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
                px[x, y] = (24, 26, 36, 255)
            else:
                v = max(54, min(182, int(lum * 0.80 + 18)))
                grain = ((x * 13 + y * 29) % 7) - 3
                sr = max(36, min(192, v - 3 + grain))
                sg = max(38, min(194, v + grain))
                sb = max(44, min(204, v + 9 + grain))
                if y < oy + int(nh * 0.55) and ((x * 7 + y * 11) % 37 == 0) and lum > 105:
                    px[x, y] = (84, 132, 86, 255)
                else:
                    px[x, y] = (sr, sg, sb, 255)

    cx = ox + int(nw * 0.48)
    cy = oy + int(nh * 0.56)
    for dx, dy in [(0, 0), (1, 1), (2, 2), (2, 3), (3, 4), (4, 5), (1, 3), (0, 4)]:
        xx, yy = cx + dx, cy + dy
        if 2 <= xx < CELL_W - 2 and 2 <= yy < CELL_H - 2 and px[xx, yy][3] > 0:
            px[xx, yy] = (28, 30, 38, 255)
            if xx + 1 < CELL_W - 2 and px[xx + 1, yy][3] > 0:
                px[xx + 1, yy] = (172, 180, 194, 255)
    return im


# ─── Articulated Smooth Soul Knight 12-Frame Boss Animation Engine ───────────

def transform_grounded(cell, sx=1.0, sy=1.0, dx=0, dy=0, shear_x=0.0, keep_thread=False):
    """Crisp nearest-neighbor squash/stretch/shear anchored cleanly at feet inside [2..W-3, 2..H-3]."""
    bb = cell.getbbox()
    if not bb:
        return cell.copy()
    x0, y0, x1, y1 = bb
    crop = cell.crop(bb)
    cw, ch = crop.size
    nw = max(1, min(CELL_W - 6, round(cw * sx)))
    nh = max(1, min(CELL_H - 6, round(ch * sy)))
    scaled = crop.resize((nw, nh), Image.NEAREST)

    if abs(shear_x) > 0.001:
        pad = int(abs(shear_x) * nh) + 2
        sheared = Image.new("RGBA", (nw + pad * 2, nh), (0, 0, 0, 0))
        spx = scaled.load()
        dpx = sheared.load()
        for y in range(nh):
            frac = 1.0 - (y / max(1.0, nh - 1.0))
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

    orig_cx = (x0 + x1) // 2
    ox = orig_cx - nw // 2 + dx
    oy = y1 - nh + dy

    ox = max(2, min(CELL_W - nw - 3, ox))
    oy = max(2, min(CELL_H - nh - 3, oy))

    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    out.paste(scaled, (ox, oy), scaled)

    if keep_thread:
        opx = out.load()
        top_xs = [x for x in range(CELL_W) if opx[x, oy][3] > 0]
        if top_xs:
            tx = sum(top_xs) // len(top_xs)
            for y in range(2, oy):
                opx[tx - 1, y] = (132, 138, 178, 255)
                opx[tx, y] = (244, 248, 255, 255)
                opx[tx + 1, y] = (176, 186, 224, 255)
    return out


def articulate_move_frame(base_cell, style, idx):
    """Genuine articulated Soul Knight 6-frame locomotion (smooth continuous stride/scuttle/jelly wobble, ZERO seams)."""
    if idx == 0:
        return base_cell.copy()
    phase = idx / 6.0 * math.tau
    bb = base_cell.getbbox()
    if not bb:
        return base_cell.copy()
    x0, y0, x1, y1 = bb
    w_sp, h_sp = x1 - x0, y1 - y0
    cx = (x0 + x1) // 2

    if style == "slime":
        sx = 1.0 + 0.07 * math.sin(phase)
        sy = 1.0 - 0.06 * math.sin(phase)
        dy = -max(0, round(math.sin(phase - 1.0) * 3))
        return transform_grounded(base_cell, sx=sx, sy=sy, dx=round(math.sin(phase) * 2), dy=dy, shear_x=0.04 * math.sin(phase))

    if style == "hang":
        dy = round(math.sin(phase) * 4)
        dx = round(math.sin(phase * 0.5) * 2)
        return transform_grounded(base_cell, sx=1.0 + 0.02 * math.sin(phase), sy=1.0 - 0.02 * math.sin(phase), dx=dx, dy=dy, shear_x=0.03 * math.sin(phase), keep_thread=True)

    # Smooth continuous Soul Knight bounce + articulated leg lift (zero vertical centerline split!)
    leg_frac = {"crab": 0.70, "spider": 0.68, "knight": 0.80, "forge": 0.80, "lion": 0.76}[style]
    leg_y = y0 + int(h_sp * leg_frac)

    step_wave = math.sin(phase)
    bob_y = -round(abs(math.sin(phase)) * (3.2 if style in ("knight", "forge", "lion") else 2.6))
    body_dx = round(math.sin(phase) * 1.5)
    body_shear = 0.032 * math.sin(phase)

    src = base_cell.load()
    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    dst = out.load()

    # 1. Articulated lower legs (continuous vertical lift wave, gentle horizontal follow so never splits!)
    for y in range(leg_y, y1):
        leg_t = (y - leg_y) / float(max(1, y1 - leg_y))
        for x in range(x0, x1):
            p = src[x, y]
            if p[3] == 0:
                continue
            if style in ("crab", "spider"):
                # Traveling multi-leg scuttle lift wave across all 6 legs
                leg_phase = phase + ((x - x0) / float(max(1, w_sp))) * math.tau * 1.5
                ldy = -max(0, round(math.sin(leg_phase) * 3.0 * leg_t))
                ldx = round(math.sin(leg_phase) * 1.2 * leg_t)
            else:
                # Smooth alternating left/right foot lift using smoothstep across center (zero hard split!)
                side_f = max(-1.0, min(1.0, (x - cx) / float(max(4, w_sp * 0.16))))
                s_val = step_wave * side_f
                ldy = -max(0, round(s_val * 3.6 * leg_t))
                ldx = round(math.sin(phase) * 1.5 * leg_t)
            nx = x + body_dx + ldx
            ny = y + ldy
            if 2 <= nx < CELL_W - 2 and 2 <= ny < CELL_H - 2:
                dst[nx, ny] = p

    # 2. Seamless hip bridge (fills any 1-3px gap between bobbing torso and lifting feet)
    if bob_y < 0:
        for y in range(leg_y + bob_y, leg_y + 1):
            if 2 <= y < CELL_H - 2:
                for x in range(x0, x1):
                    p = src[x, leg_y]
                    if p[3] > 0:
                        nx = x + body_dx
                        if 2 <= nx < CELL_W - 2 and dst[nx, y][3] == 0:
                            dst[nx, y] = p

    # 3. Upper torso/head/weapon bounce + playful Soul Knight forward/back sway
    for y in range(y0, leg_y + 1):
        top_t = (leg_y - y) / float(max(1, leg_y - y0))
        lean_x = round(body_shear * h_sp * top_t)
        for x in range(x0, x1):
            p = src[x, y]
            if p[3] == 0:
                continue
            nx = x + body_dx + lean_x
            ny = y + bob_y
            if 2 <= nx < CELL_W - 2 and 2 <= ny < CELL_H - 2:
                dst[nx, ny] = p

    return out


def draw_pixel_glint(im, cx, cy, col, core=(255, 255, 244, 255), size=3):
    px = im.load()
    for d in range(-size, size + 1):
        for x, y in ((cx + d, cy), (cx, cy + d)):
            if 2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2:
                px[x, y] = core if abs(d) <= 1 else col


def draw_windup_charge(im, cx, cy, stage, accent_col):
    """Bright Soul Knight 4-point boss attack telegraph flash star."""
    px = im.load()
    cx = max(12, min(CELL_W - 13, cx))
    cy = max(12, min(CELL_H - 13, cy))
    hi = (255, 254, 232, 255)
    arm = 5 + stage * 3
    diag = 2 + stage
    for d in range(-arm, arm + 1):
        for x, y in ((cx + d, cy), (cx, cy + d)):
            if 2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2:
                px[x, y] = hi if abs(d) <= stage + 1 else accent_col
    for dy in range(-diag, diag + 1):
        for dx in range(-diag, diag + 1):
            if abs(dx) + abs(dy) <= diag:
                x, y = cx + dx, cy + dy
                if 2 <= x < CELL_W - 2 and 2 <= y < CELL_H - 2:
                    px[x, y] = hi if abs(dx) + abs(dy) <= max(1, diag - 1) else accent_col


def draw_strike_arc(im, cx, cy, col_main, col_hi, heavy=True):
    """Lush tapered Soul Knight pixel-art crescent cleave smear strictly inside safe bounds."""
    px = im.load()
    r = 30 if heavy else 21
    cx = max(r + 4, min(CELL_W - r - 6, cx))
    cy = max(r + 4, min(CELL_H - r - 4, cy))
    steps = 52
    max_thick = 6.0 if heavy else 3.4
    for i in range(steps + 1):
        t = i / steps
        ang = math.radians(-64 + 128 * t)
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
    """3 bright Soul Knight orbiting golden dizzy stars safely above the boss's head."""
    bb = im.getbbox()
    if not bb:
        return
    cx = (bb[0] + bb[2]) // 2
    top_y = max(10, bb[1] - 4)
    gold = (255, 228, 86, 255)
    amber = (228, 156, 44, 255)
    hi = (255, 254, 220, 255)
    for ox, oy, sz in [(-20, 2, 3), (0, -4, 4), (20, 2, 3)]:
        sx = max(7, min(CELL_W - 8, cx + ox))
        sy = max(6, min(CELL_H - 8, top_y + oy))
        draw_pixel_glint(im, sx, sy, amber, core=hi, size=sz)
        px = im.load()
        for dx, dy in [(-1, -1), (1, -1), (-1, 1), (1, 1)]:
            if 2 <= sx + dx < CELL_W - 2 and 2 <= sy + dy < CELL_H - 2:
                px[sx + dx, sy + dy] = gold


BOSS_THEMES = {
    "vua":       ((120, 244, 130, 255), (228, 255, 206, 255), "slime"),
    "vuaha":     ((98, 246, 174, 255),  (226, 255, 236, 255), "slime"),
    "cua":       ((86, 222, 255, 255),  (230, 252, 255, 255), "crab"),
    "cuatran":   ((255, 138, 96, 255),  (255, 240, 198, 255), "crab"),
    "tuongquan": ((255, 204, 88, 255),  (255, 250, 210, 255), "knight"),
    "tuongthu":  ((118, 242, 232, 255), (255, 252, 222, 255), "knight"),
    "lo":        ((255, 152, 54, 255),  (255, 246, 174, 255), "forge"),
    "lonong":    ((255, 102, 38, 255),  (255, 252, 204, 255), "forge"),
    "nhenchua":  ((242, 92, 134, 255),  (255, 228, 240, 255), "spider"),
    "nhentreo":  ((218, 232, 255, 255), (255, 255, 255, 255), "hang"),
    "nghe":      ((96, 238, 182, 255),  (255, 246, 182, 255), "lion"),
    "ngheda":    ((182, 192, 208, 255), (240, 246, 254, 255), "lion"),
}


def animate_boss_row(base_cell, kind):
    col_main, col_hi, style = BOSS_THEMES[kind]
    is_hang = (style == "hang")
    frames = []

    # 1. move0..move5 (genuine articulated Soul Knight locomotion!)
    for idx in range(6):
        f = articulate_move_frame(base_cell, style, idx)
        bb = f.getbbox()
        if bb and idx in (1, 4):
            gx = bb[0] + int((bb[2] - bb[0]) * (0.72 if idx == 1 else 0.34))
            gy = bb[1] + int((bb[3] - bb[1]) * (0.28 if idx == 1 else 0.42))
            if style in ("forge", "lion", "crab"):
                draw_pixel_glint(f, gx, gy, col_main, core=col_hi, size=2)
        frames.append(f)

    # 2. wind0..wind2 (progressive Soul Knight deep coil-back anticipation + bright flash star)
    wind_params = [
        (1.03, 0.96, -3,  0, -0.04),
        (1.07, 0.91, -8,  0, -0.09),
        (1.12, 0.86, -12, 0, -0.13),
    ]
    for stage, (sx, sy, dx, dy, shx) in enumerate(wind_params):
        f = transform_grounded(base_cell, sx=sx, sy=sy, dx=dx, dy=dy, shear_x=shx, keep_thread=is_hang)
        bb = f.getbbox()
        if bb:
            draw_windup_charge(f, min(CELL_W - 16, bb[2] - 4), bb[1] + int((bb[3] - bb[1]) * 0.44), stage, col_main)
        frames.append(f)

    # 3. strike0, strike1 (explosive forward stretch lunge + lush tapered Soul Knight slash smear)
    s0 = transform_grounded(base_cell, sx=1.10, sy=0.92, dx=14, dy=-2, shear_x=0.12, keep_thread=is_hang)
    bb0 = s0.getbbox()
    if bb0:
        draw_strike_arc(s0, min(CELL_W - 34, bb0[2] - 12), bb0[1] + int((bb0[3] - bb0[1]) * 0.50), col_main, col_hi, heavy=True)
    s1 = transform_grounded(base_cell, sx=1.04, sy=0.97, dx=7, dy=0, shear_x=0.05, keep_thread=is_hang)
    bb1 = s1.getbbox()
    if bb1:
        draw_strike_arc(s1, min(CELL_W - 28, bb1[2] - 8), bb1[1] + int((bb1[3] - bb1[1]) * 0.50), col_main, col_hi, heavy=False)
    frames.extend([s0, s1])

    # 4. stun (col 11): cute squashed dazed pose + spinning golden dizzy stars
    st = transform_grounded(base_cell, sx=1.10, sy=0.86, dx=-4, dy=0, shear_x=-0.06, keep_thread=is_hang)
    draw_stun_stars(st)
    frames.append(st)

    return frames


def build_trophy_statue(raw_crop):
    """Crisp 97x78 Quán Trọ cute Soul Knight boss trophy figurine (anchor [44, 73])."""
    cell, _ = normalize_boss(raw_crop, max_w=78, max_h=62, anchor_x=44, anchor_y=73, cell_w=97, cell_h=78, colors=44, chunky_grid=False)
    return cell


def save_summary_preview(sheet, path):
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

    # 1. Extract Trio 1: vua, cua, tuongquan (ALL facing RIGHT!)
    raw1 = Image.open(SRC_DIR / "boss_trio_1_src.jpg").convert("RGBA")
    bg1 = detect_bg_color(raw1)
    print(f"Soul Knight Trio 1 {raw1.size}, bg={bg1}")
    keyed1 = remove_background_and_dehalo(raw1, bg1, tol=48.0, chroma_mode=True)
    crops1 = split_connected_bosses(keyed1, expected=3)
    if len(crops1) != 3:
        raise SystemExit(f"Expected 3 bosses in trio 1, got {len(crops1)}")

    # 2. Extract Trio 2: lo, nhenchua, nghe (ALL facing RIGHT!)
    raw2 = Image.open(SRC_DIR / "boss_trio_2_src.jpg").convert("RGBA")
    bg2 = detect_bg_color(raw2)
    print(f"Soul Knight Trio 2 {raw2.size}, bg={bg2}")
    keyed2 = remove_background_and_dehalo(raw2, bg2, tol=48.0, chroma_mode=True)
    crops2 = split_connected_bosses(keyed2, expected=3)
    if len(crops2) != 3:
        raise SystemExit(f"Expected 3 bosses in trio 2, got {len(crops2)}")

    crop_vua, crop_cua, crop_tq = crops1
    crop_lo, crop_nhen, crop_nghe = crops2

    print("Raw separated sizes:", {
        "vua": crop_vua.size, "cua": crop_cua.size, "tuongquan": crop_tq.size,
        "lo": crop_lo.size, "nhenchua": crop_nhen.size, "nghe": crop_nghe.size,
    })

    # Normalize all 6 bosses onto crisp chunky Soul Knight pixel grid!
    vua_cell, vua_bb = normalize_boss(crop_vua, max_w=128, max_h=118, anchor_x=88, anchor_y=146, colors=46)
    cua_cell, cua_bb = normalize_boss(crop_cua, max_w=146, max_h=110, anchor_x=90, anchor_y=146, colors=46)
    tq_cell,  tq_bb  = normalize_boss(crop_tq,  max_w=138, max_h=124, anchor_x=88, anchor_y=146, colors=48)

    lo_cell,   lo_bb   = normalize_boss(crop_lo,   max_w=142, max_h=114, anchor_x=88, anchor_y=146, colors=48)
    nhen_cell, nhen_bb = normalize_boss(crop_nhen, max_w=146, max_h=118, anchor_x=90, anchor_y=146, colors=48)
    nghe_cell, nghe_bb = normalize_boss(crop_nghe, max_w=140, max_h=114, anchor_x=88, anchor_y=146, colors=48)

    for name, bb in [("vua", vua_bb), ("cua", cua_bb), ("tuongquan", tq_bb),
                     ("lo", lo_bb), ("nhenchua", nhen_bb), ("nghe", nghe_bb)]:
        print(f"  {name:10s}: normalized bbox={bb}")

    # Build the 6 alternate phase forms cleanly from our cute Soul Knight base bosses
    vuaha_cell    = make_vuaha(vua_cell, vua_bb)
    cuatran_cell  = make_cuatran(cua_cell, cua_bb)
    tuongthu_cell = make_tuongthu(tq_cell, tq_bb)

    lonong_cell   = make_lonong(lo_cell, lo_bb)
    nhentreo_cell = make_nhentreo(nhen_cell, nhen_bb)
    ngheda_cell   = make_ngheda(nghe_cell, nghe_bb)

    # Assemble quai-trum.png
    sheet1 = Image.new("RGBA", (CELL_W * 12, CELL_H * 6), (0, 0, 0, 0))
    for r, (kind, base) in enumerate([
        ("vua", vua_cell), ("cua", cua_cell), ("tuongquan", tq_cell),
        ("vuaha", vuaha_cell), ("cuatran", cuatran_cell), ("tuongthu", tuongthu_cell),
    ]):
        for c, fr in enumerate(animate_boss_row(base, kind)):
            sheet1.paste(fr, (c * CELL_W, r * CELL_H))
    sheet1.save(OUT_TRUM1)
    save_summary_preview(sheet1, PREVIEW_DIR / "sk_quai_trum_summary.png")
    print(f"Wrote {OUT_TRUM1} ({sheet1.size})")

    # Assemble quai-trumhai.png
    sheet2 = Image.new("RGBA", (CELL_W * 12, CELL_H * 6), (0, 0, 0, 0))
    for r, (kind, base) in enumerate([
        ("lo", lo_cell), ("nhenchua", nhen_cell), ("nghe", nghe_cell),
        ("lonong", lonong_cell), ("nhentreo", nhentreo_cell), ("ngheda", ngheda_cell),
    ]):
        for c, fr in enumerate(animate_boss_row(base, kind)):
            sheet2.paste(fr, (c * CELL_W, r * CELL_H))
    sheet2.save(OUT_TRUM2)
    save_summary_preview(sheet2, PREVIEW_DIR / "sk_quai_trumhai_summary.png")
    print(f"Wrote {OUT_TRUM2} ({sheet2.size})")

    # Assemble quan-tro-tuong.png (cols: vua, lo, cua, nhenchua, tuongquan, nghe)
    tuong = Image.new("RGBA", (97 * 6, 78), (0, 0, 0, 0))
    for i, scrop in enumerate([crop_vua, crop_lo, crop_cua, crop_nhen, crop_tq, crop_nghe]):
        tuong.paste(build_trophy_statue(scrop), (i * 97, 0))
    tuong.save(OUT_TUONG)

    tp = Image.new("RGBA", (tuong.width * 2, tuong.height * 2), (42, 38, 64, 255))
    tp.alpha_composite(tuong.resize((tuong.width * 2, tuong.height * 2), Image.NEAREST))
    tp.save(PREVIEW_DIR / "sk_quan_tro_tuong_2x.png")
    print(f"Wrote {OUT_TUONG} ({tuong.size})")


if __name__ == "__main__":
    main()
