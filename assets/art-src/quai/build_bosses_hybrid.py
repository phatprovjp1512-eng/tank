#!/usr/bin/env python3
"""Soul Knight High-Craft Articulated Pixel-Art Builder for All 6 Dungeon Bosses + Trophy Statues.

v4 — Zero-Rubber Rigid-vs-Soft Animation Craft:
  - Strict 1:1 rigid volume lock on steel armor, helmets, golden crowns, crystal shells, porcelain face, and stone heads
  - Separated rigid golden ruby crown + painted glossy emerald dome for Vua Nhớt (vua & vuaha)
  - True 6-frame Contact/Down/Passing/Up gait cycles with clean planted m0 neutral stance
  - Authentic non-rubbery crouches (wind0..2), committed lunges (strike0..1), and anatomical collapse stuns (col 11)
  - Automated Anti-Rubber QA metrics + animated walk GIF previews

Inputs:
  - assets/art-src/quai/vua_nhot_2pose_src.jpg (vua, vuaha — Royal Slime King facing RIGHT on #FF00FF)
  - assets/art-src/quai/boss_trio_1_src.jpg    (vua_old, cua, tuongquan — facing RIGHT on #FF00FF)
  - assets/art-src/quai/boss_trio_2_src.jpg    (lo, nhenchua, nghe  — facing RIGHT on #FF00FF)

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
PREVIEW_DIR = Path("/tmp/tank_boss_audit_v4")

CELL_W, CELL_H = 194, 156
ANCHOR_X, ANCHOR_Y = 88, 146
INK = (20, 16, 29, 255)  # #14101d


# ─── Core Pixel-Art Extraction & Cleanup Helpers ─────────────────────────────

def split_connected_bosses(im, expected=3, min_island=30):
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
    cw, ch = crop.size
    scale = min(max_w / float(cw), max_h / float(ch))
    nw = max(1, round(cw * scale))
    nh = max(1, round(ch * scale))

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


# ─── Crisp Integer Pixel-Art Layer Manipulation Utilities ────────────────────

def clamp_cell(im, pad=3):
    bb = im.getbbox()
    if not bb:
        return im
    x0, y0, x1, y1 = bb
    dx = (pad - x0) if x0 < pad else ((CELL_W - pad) - x1 if x1 > CELL_W - pad else 0)
    dy = (pad - y0) if y0 < pad else ((CELL_H - pad) - y1 if y1 > CELL_H - pad else 0)
    if dx == 0 and dy == 0:
        return im
    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    crop = im.crop(bb)
    nx = max(pad, min(CELL_W - pad - crop.width, x0 + dx))
    ny = max(pad, min(CELL_H - pad - crop.height, y0 + dy))
    out.paste(crop, (nx, ny), crop)
    return out


def split_by_predicate(cell, pred):
    part = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    rest = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    spx, ppx, rpx = cell.load(), part.load(), rest.load()
    for y in range(CELL_H):
        for x in range(CELL_W):
            p = spx[x, y]
            if p[3] == 0:
                continue
            if pred(x, y, p):
                ppx[x, y] = p
            else:
                rpx[x, y] = p
    return part, rest


def mask_copy(cell, pred):
    """Copy pixels matching pred without mutating the source (for overlapping joints!)."""
    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    spx, opx = cell.load(), out.load()
    for y in range(CELL_H):
        for x in range(CELL_W):
            p = spx[x, y]
            if p[3] > 0 and pred(x, y, p):
                opx[x, y] = p
    return out


def paste_part_pivoted(dst, part, piv_x, piv_y, angle_deg=0.0, dx=0, dy=0, sx=1.0, sy=1.0):
    """Inverse-mapped NEAREST rotation/scale/shift around (piv_x, piv_y) with ZERO pixel holes."""
    bb = part.getbbox()
    if not bb:
        return
    src = part.load()
    dpx = dst.load()
    x0, y0, x1, y1 = bb
    rad = math.radians(angle_deg)
    ca, sa = math.cos(rad), math.sin(rad)

    corners = [(x0, y0), (x1, y0), (x0, y1), (x1, y1)]
    txs, tys = [], []
    for cx, cy in corners:
        rx = (cx - piv_x) * sx
        ry = (cy - piv_y) * sy
        txs.append(piv_x + dx + rx * ca - ry * sa)
        tys.append(piv_y + dy + rx * sa + ry * ca)

    minx = max(2, int(math.floor(min(txs))) - 2)
    maxx = min(CELL_W - 3, int(math.ceil(max(txs))) + 2)
    miny = max(2, int(math.floor(min(tys))) - 2)
    maxy = min(CELL_H - 3, int(math.ceil(max(tys))) + 2)

    inv_sx = 1.0 / max(0.05, sx)
    inv_sy = 1.0 / max(0.05, sy)
    for y in range(miny, maxy + 1):
        ry_d = y - (piv_y + dy)
        for x in range(minx, maxx + 1):
            rx_d = x - (piv_x + dx)
            ox = piv_x + (rx_d * ca + ry_d * sa) * inv_sx
            oy = piv_y + (-rx_d * sa + ry_d * ca) * inv_sy
            ix, iy = int(round(ox)), int(round(oy))
            if x0 <= ix < x1 and y0 <= iy < y1:
                p = src[ix, iy]
                if p[3] > 0:
                    dpx[x, y] = p


def warp_body_grounded(cell, sx=1.0, sy=1.0, dx=0, dy=0, shear_x=0.0, pitch_deg=0.0, foot_y=ANCHOR_Y):
    bb = cell.getbbox()
    if not bb:
        return Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    x0, y0, x1, y1 = bb
    cx = (x0 + x1) * 0.5
    by = float(min(foot_y, y1))
    src = cell.load()
    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    dst = out.load()

    rad = math.radians(pitch_deg)
    ca, sa = math.cos(rad), math.sin(rad)
    inv_sx = 1.0 / max(0.2, sx)
    inv_sy = 1.0 / max(0.2, sy)
    h_span = max(1.0, by - y0)

    for y in range(2, CELL_H - 2):
        ry = y - (by + dy)
        for x in range(2, CELL_W - 2):
            rx = x - (cx + dx)
            ux = rx * ca + ry * sa
            uy = -rx * sa + ry * ca
            sy_pos = by + uy * inv_sy
            frac = max(0.0, min(1.3, (by - sy_pos) / h_span))
            sx_pos = cx + (ux - shear_x * h_span * frac) * inv_sx
            ix, iy = int(round(sx_pos)), int(round(sy_pos))
            if x0 <= ix < x1 and y0 <= iy < y1:
                p = src[ix, iy]
                if p[3] > 0:
                    dst[x, y] = p
    return out


def draw_pixel_ellipse(px, cx, cy, rx, ry, fill, outline=None, inside_only=False):
    for y in range(int(cy - ry - 2), int(cy + ry + 3)):
        if not (2 <= y < CELL_H - 2):
            continue
        for x in range(int(cx - rx - 2), int(cx + rx + 3)):
            if not (2 <= x < CELL_W - 2):
                continue
            if inside_only and px[x, y][3] == 0:
                continue
            d = ((x - cx) / max(0.5, rx)) ** 2 + ((y - cy) / max(0.5, ry)) ** 2
            if d <= 1.0:
                px[x, y] = fill
            elif outline is not None and d <= 1.24:
                px[x, y] = outline


def draw_pixel_glint(im, cx, cy, col, core=(255, 255, 244, 255), size=3):
    px = im.load()
    for d in range(-size, size + 1):
        for x, y in ((cx + d, cy), (cx, cy + d)):
            if 3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3:
                px[x, y] = core if abs(d) <= 1 else col


def draw_charge_star(im, cx, cy, stage, accent_col):
    px = im.load()
    cx = max(12, min(CELL_W - 13, int(cx)))
    cy = max(12, min(CELL_H - 13, int(cy)))
    hi = (255, 254, 232, 255)
    arm = 4 + stage * 3
    diag = 1 + stage
    for d in range(-arm, arm + 1):
        for x, y in ((cx + d, cy), (cx, cy + d)):
            if 3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3:
                px[x, y] = hi if abs(d) <= stage + 1 else accent_col
    for dy in range(-diag, diag + 1):
        for dx in range(-diag, diag + 1):
            if abs(dx) + abs(dy) <= diag:
                x, y = cx + dx, cy + dy
                if 3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3:
                    px[x, y] = hi if abs(dx) + abs(dy) <= max(1, diag - 1) else accent_col


def draw_stun_stars(im, head_cx=None, top_y=None):
    bb = im.getbbox()
    if not bb:
        return
    cx = head_cx if head_cx is not None else (bb[0] + bb[2]) // 2
    ty = top_y if top_y is not None else max(11, bb[1] - 4)
    gold = (255, 224, 78, 255)
    amber = (220, 142, 36, 255)
    hi = (255, 254, 224, 255)
    px = im.load()
    for k in range(12):
        ang = k / 12.0 * math.tau
        ox = int(round(cx + math.cos(ang) * 23))
        oy = int(round(ty + 1 + math.sin(ang) * 6))
        if 3 <= ox < CELL_W - 3 and 3 <= oy < CELL_H - 3 and px[ox, oy][3] == 0:
            if k % 2 == 0:
                px[ox, oy] = (255, 240, 176, 255)
    for ox, oy, sz in [(-22, 2, 3), (0, -5, 4), (22, 2, 3)]:
        sx = max(8, min(CELL_W - 9, int(cx + ox)))
        sy = max(8, min(CELL_H - 9, int(ty + oy)))
        draw_pixel_glint(im, sx, sy, amber, core=hi, size=sz)
        for dx, dy in [(-1, -1), (1, -1), (-1, 1), (1, 1)]:
            if 3 <= sx + dx < CELL_W - 3 and 3 <= sy + dy < CELL_H - 3:
                px[sx + dx, sy + dy] = gold


def draw_organic_flame(px, cx, base_y, h_flame, w_flame, seed=0.0, core_hi=(255, 254, 212, 255)):
    for dy in range(h_flame):
        t = dy / float(max(1, h_flame - 1))
        sway = round(math.sin(t * 4.5 + seed) * (1.8 + t * 2.2) - t * 1.4)
        half_w = max(1, round(w_flame * (1.0 - t * 0.84) * (0.85 + 0.25 * math.sin(t * 7.0 + seed))))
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
                    px[x, y] = (44, 18, 18, 255)
            elif t < 0.44 and ad <= max(0, half_w - 2):
                px[x, y] = core_hi
            elif t < 0.74 and ad <= max(1, half_w - 1):
                px[x, y] = (255, 200, 56, 255)
            else:
                px[x, y] = (238, 92, 32, 255)
    for ex_off, ey_off in [(-3, h_flame + 2), (3, h_flame + 4), (0, h_flame + 7)]:
        x, y = cx + ex_off, base_y - ey_off
        if 3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3 and px[x, y][3] == 0:
            px[x, y] = (255, 236, 138, 255)


def draw_steam_puff(px, cx, cy, rad=5):
    for dy in range(-rad - 1, rad + 2):
        for dx in range(-rad - 1, rad + 2):
            x, y = int(cx + dx), int(cy + dy)
            if not (3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3):
                continue
            d = math.hypot(dx, dy)
            if d <= rad - 1.2:
                px[x, y] = (242, 248, 255, 255) if dy < 0 else (206, 222, 242, 255)
            elif d <= rad:
                px[x, y] = (156, 174, 204, 255)
            elif d <= rad + 1.0 and px[x, y][3] == 0:
                px[x, y] = (54, 58, 78, 255)


def draw_pixel_droplet(px, cx, cy, r, body, hi):
    for dy in range(-r - 1, r + 2):
        for dx in range(-r - 1, r + 2):
            x, y = int(cx + dx), int(cy + dy)
            if not (3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3):
                continue
            d = math.hypot(dx, dy)
            if d <= r - 0.3:
                px[x, y] = hi if (dx < 0 and dy < 0) else body
            elif d <= r + 0.8 and px[x, y][3] == 0:
                px[x, y] = INK


def draw_blocky_spark(px, cx, cy, col, hi=(255, 254, 226, 255)):
    for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
        x, y = int(cx + dx), int(cy + dy)
        if 3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3:
            px[x, y] = hi if dx == 0 and dy == 0 else col


def render_rigid_biped(upper_rigid, left_leg, right_leg, hip_l, hip_r, upper_piv,
                       l_dx=0, l_dy=0, l_ang=0.0, r_dx=0, r_dy=0, r_ang=0.0,
                       u_dx=0, u_dy=0, u_ang=0.0, plug_y=130, plug_col=(46, 36, 56, 255)):
    """Zero-rubber articulated biped composer: rigid 1:1 upper armor/helmet + pivoted armored boots over hip plugs."""
    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    px = out.load()

    # Solid dark armored hip/thigh under-plug behind skirt/apron so deep crouches/lunges NEVER tear seams!
    cx_plug = (hip_l[0] + hip_r[0]) // 2 + u_dx
    cy_plug = plug_y + u_dy
    draw_pixel_ellipse(px, cx_plug, cy_plug, abs(hip_r[0] - hip_l[0]) // 2 + 12, 8, plug_col, outline=INK)

    # Back/left leg then front/right leg, strictly 1:1 scale (clamped so soles stay cleanly grounded)
    paste_part_pivoted(out, left_leg, hip_l[0], hip_l[1], angle_deg=l_ang, dx=l_dx, dy=l_dy, sx=1.0, sy=1.0)
    paste_part_pivoted(out, right_leg, hip_r[0], hip_r[1], angle_deg=r_ang, dx=r_dx, dy=r_dy, sx=1.0, sy=1.0)

    # Rigid 1:1 upper torso + helmet + armor skirt cleanly overlapping the hip joints
    paste_part_pivoted(out, upper_rigid, upper_piv[0], upper_piv[1], angle_deg=u_ang, dx=u_dx, dy=u_dy, sx=1.0, sy=1.0)
    return out


# ─── 1. VUA NHỚT (vua) & OPEN-MOUTH SUCTION (vuaha) — ROYAL SLIME KING ──────

def split_vua_crown_and_slime(base_cell):
    """Separate Vua Nhớt's SOLID 1:1 GOLDEN RUBY CROWN from his soft translucent emerald slime body,
    and paint a seamless glossy rounded emerald slime dome underneath so the rigid crown NEVER stretches or leaves gaps!"""
    spx = base_cell.load()
    crown = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    slime = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    cpx, bpx = crown.load(), slime.load()

    def is_green_slime(p):
        r, g, b, a = p
        return a > 0 and g > r + 14 and g > b + 14 and g > 68

    def is_crown_tone(p):
        r, g, b, a = p
        if a == 0:
            return False
        # Gold metal, warm yellow highlight, or bright ruby gem
        return (r > b + 28 and r > 105 and r >= g - 16) or (r > g + 30 and r > 100)

    # Pass 1: classify unmistakable crown vs slime body pixels
    crown_mask = [[False] * CELL_W for _ in range(CELL_H)]
    for y in range(CELL_H):
        for x in range(CELL_W):
            p = spx[x, y]
            if p[3] == 0:
                continue
            if y <= 50 and x <= 116:
                crown_mask[y][x] = True
            elif y <= 56 and x <= 108 and not is_green_slime(p):
                crown_mask[y][x] = True
            elif y == 57 and 60 <= x <= 104 and is_crown_tone(p):
                crown_mask[y][x] = True

    # Pass 2: include dark outline pixels directly bordering the crown band (y <= 58)
    extra_outline = []
    for y in range(26, 59):
        for x in range(52, 118):
            if crown_mask[y][x] or spx[x, y][3] == 0 or is_green_slime(spx[x, y]):
                continue
            r, g, b, _ = spx[x, y]
            if max(r, g, b) < 88:
                if any(crown_mask[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                       if 0 <= x + dx < CELL_W and 0 <= y + dy < CELL_H):
                    extra_outline.append((x, y))
    for x, y in extra_outline:
        crown_mask[y][x] = True

    for y in range(CELL_H):
        for x in range(CELL_W):
            p = spx[x, y]
            if p[3] == 0:
                continue
            if crown_mask[y][x]:
                cpx[x, y] = p
            else:
                bpx[x, y] = p

    # Paint a smooth, plump, glossy emerald slime dome cap underneath the crown seat (y=49..62)
    # so even when the rigid golden crown tilts or pops slightly, there is ZERO gap or missing forehead!
    dome_cx, dome_cy = 87, 62
    dome_rx, dome_ry = 24, 12
    for y in range(dome_cy - dome_ry - 2, dome_cy + 3):
        for x in range(dome_cx - dome_rx - 2, dome_cx + dome_rx + 3):
            if not (3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3):
                continue
            if bpx[x, y][3] > 0:
                continue  # Preserve all original hand-crafted emerald slime pixels!
            nx = (x - dome_cx) / float(dome_rx)
            ny = (y - dome_cy) / float(dome_ry)
            d = nx * nx + ny * ny
            if d <= 1.0:
                light = 0.25 * nx - 0.85 * ny
                if light > 0.55:
                    col = (148, 246, 102, 255)
                elif light > 0.10:
                    col = (88, 218, 76, 255)
                else:
                    col = (46, 168, 56, 255)
                bpx[x, y] = col
            elif d <= 1.24 and ny < 0.15:
                bpx[x, y] = INK

    # Seal bottom edge of rigid golden crown with crisp dark ink so it pops cleanly over his bright green brow
    for y in range(50, 59):
        for x in range(56, 114):
            if cpx[x, y][3] == 0 and y > 0 and cpx[x, y - 1][3] > 0 and is_crown_tone(cpx[x, y - 1]):
                cpx[x, y] = INK

    # Measure exact crown base pivot (center-bottom of the rigid golden crown)
    cbb = crown.getbbox()
    seat_x = (cbb[0] + cbb[2]) // 2 if cbb else 86
    seat_y = (cbb[3] - 2) if cbb else 55
    return crown, slime, (seat_x, seat_y)


def warp_slime_elastic(cell, sx=1.0, sy=1.0, dx=0, dy=0, shear_x=0.0, wobble_amp=0.0,
                       skirt_rip=0.0, rip_phase=0.0, foot_y=ANCHOR_Y, track_pt=None):
    """100% seamless continuous inverse-mapped elastic gelatinous slime warp (soft body ONLY!)
    plus exact analytical forward-tracking of crown seat point so the rigid crown locks with ZERO gap."""
    bb = cell.getbbox()
    if not bb:
        empty = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        return (empty, track_pt) if track_pt is not None else empty
    x0, y0, x1, y1 = bb
    cx = (x0 + x1) * 0.5
    by = float(min(foot_y, y1))
    src = cell.load()
    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    dst = out.load()

    inv_sx = 1.0 / max(0.25, sx)
    inv_sy = 1.0 / max(0.25, sy)
    h_span = max(1.0, by - y0)

    for y in range(2, CELL_H - 2):
        ry = y - (by + dy)
        sy_pos = by + ry * inv_sy
        frac = max(0.0, min(1.25, (by - sy_pos) / h_span))
        belly_wobble = wobble_amp * math.sin(min(1.0, frac) * math.pi)
        for x in range(2, CELL_W - 2):
            rx = x - (cx + dx)
            rip_y = 0.0
            if skirt_rip != 0.0 and frac < 0.22:
                rip_y = skirt_rip * (1.0 - frac / 0.22) * math.sin((x - cx) * 0.14 + rip_phase)
            sx_pos = cx + (rx - shear_x * h_span * frac - belly_wobble) * inv_sx
            ix, iy = int(round(sx_pos)), int(round(sy_pos + rip_y))
            if x0 <= ix < x1 and y0 <= iy < y1:
                p = src[ix, iy]
                if p[3] > 0:
                    dst[x, y] = p

    if track_pt is None:
        return out
    tx, ty = track_pt
    frac_t = max(0.0, min(1.25, (by - ty) / h_span))
    bw_t = wobble_amp * math.sin(min(1.0, frac_t) * math.pi)
    dst_x = cx + dx + (tx - cx) * sx + shear_x * h_span * frac_t + bw_t
    dst_y = by + dy + (ty - by) * sy
    return out, (dst_x, dst_y)


def draw_suction_streaks(im, mx, my, phase_shift=0.0, count=5, reach=44):
    """Crisp Soul Knight emerald-white wind streaks & sparkles converging cleanly INTO Vua Nhớt's gaping mouth."""
    px = im.load()
    for k in range(count):
        u = (1.0 - (phase_shift + k / float(count)) % 1.0)
        ang = math.radians(-32 + k * (64.0 / max(1, count - 1)))
        d0 = 18 + int(u * reach)
        ln = 6 + int((1.0 - u) * 10)
        for s in range(ln):
            xx = int(mx + math.cos(ang) * (d0 + s))
            yy = int(my + math.sin(ang) * (d0 + s))
            if 4 <= xx < CELL_W - 4 and 4 <= yy < CELL_H - 4 and px[xx, yy][3] == 0:
                px[xx, yy] = (238, 255, 224, 255) if s < 4 else (112, 244, 148, 255)
        gx = int(mx + math.cos(ang) * max(16, d0 - 3))
        gy = int(my + math.sin(ang) * max(16, d0 - 3))
        if 4 <= gx < CELL_W - 4 and 4 <= gy < CELL_H - 4 and px[gx, gy][3] == 0:
            px[gx, gy] = (255, 255, 240, 255)


def build_vua_frames(base_cell, is_suction=False):
    """Articulate Royal Slime King (vua & vuaha) with STRICT RIGID-VS-SOFT separation:
    soft emerald translucent slime bounces elastically while his SOLID GOLDEN RUBY CROWN stays 100% rigid 1:1
    with joyful 1-frame follow-through tilt and crooked stun slump!"""
    crown, slime_body, seat = split_vua_crown_and_slime(base_cell)
    seat_x, seat_y = seat

    frames = []
    slime_col = (110, 244, 114, 255)
    slime_hi = (232, 255, 206, 255)
    gold_hi = (255, 252, 214, 255)
    ruby_col = (255, 92, 114, 255)

    def compose_vua(sx=1.0, sy=1.0, dx=0, dy=0, shear_x=0.0, wobble_amp=0.0,
                    skirt_rip=0.0, rip_phase=0.0, crown_ang=0.0, crown_dx=0, crown_dy=0):
        f, (cx_d, cy_d) = warp_slime_elastic(
            slime_body, sx=sx, sy=sy, dx=dx, dy=dy, shear_x=shear_x,
            wobble_amp=wobble_amp, skirt_rip=skirt_rip, rip_phase=rip_phase,
            track_pt=(seat_x, seat_y),
        )
        # Paste 100% RIGID 1:1 golden ruby crown right onto the analytically tracked dome seat!
        cdx = int(round(cx_d - seat_x)) + crown_dx
        cdy = int(round(cy_d - seat_y)) + crown_dy
        paste_part_pivoted(f, crown, seat_x, seat_y, angle_deg=crown_ang, dx=cdx, dy=cdy, sx=1.0, sy=1.0)
        return f, (int(round(cx_d)) + crown_dx, int(round(cy_d)) + crown_dy)

    # 1. move0..5: Controlled juicy bounce (m0 balanced neutral pose for calm idle, m1..5 lively spring loop!)
    if is_suction:
        for idx in range(6):
            ph = idx / 6.0 * math.tau
            s = math.sin(ph)
            f, _ = compose_vua(
                sx=1.0 + 0.04 * s, sy=1.0 - 0.035 * s,
                dx=round(s * 1.2), dy=-max(0, round(-s * 1.5)),
                shear_x=0.015 * s, wobble_amp=1.8 * s, skirt_rip=1.4, rip_phase=ph,
                crown_ang=s * 3.5, crown_dy=-1 if s < -0.5 else 0,
            )
            draw_suction_streaks(f, 114, 96, phase_shift=idx / 6.0, count=5, reach=42)
            frames.append(clamp_cell(f))
    else:
        move_specs = [
            # (sx, sy, dy, shear, wobble, crown_ang, crown_dy)
            (1.00, 1.00,  0,  0.00,  0.0,  0.0,  0),  # m0: crisp neutral royal stance
            (1.06, 0.94,  0, -0.01,  2.0, -3.0,  1),  # m1: soft gather squish
            (0.95, 1.05, -4,  0.02, -2.0,  2.5, -1),  # m2: spring launch up
            (0.93, 1.07, -6,  0.01, -1.5,  4.0, -2),  # m3: bouncy apex (crown pops joyfully!)
            (1.02, 0.98, -2, -0.02,  2.0, -1.5,  0),  # m4: descending cushion
            (1.08, 0.92,  0, -0.01, -1.8, -4.0,  1),  # m5: cushioned wide land -> flows seamlessly into m0
        ]
        for idx, (sx, sy, bdy, sh, wob, c_ang, c_dy) in enumerate(move_specs):
            ph = idx / 6.0 * math.tau
            f, (crx, cry) = compose_vua(
                sx=sx, sy=sy, dy=bdy, shear_x=sh, wobble_amp=wob,
                skirt_rip=1.6, rip_phase=ph, crown_ang=c_ang, crown_dy=c_dy,
            )
            px = f.load()
            if idx in (2, 3):
                draw_pixel_droplet(px, 44, 138 - idx, 2, slime_col, slime_hi)
                draw_pixel_droplet(px, 134, 136 - idx, 2, slime_col, slime_hi)
            elif idx == 5:
                draw_pixel_droplet(px, 34, 132, 2, slime_col, slime_hi)
                draw_pixel_droplet(px, 144, 132, 2, slime_col, slime_hi)
            if idx in (1, 3):
                draw_pixel_glint(f, crx + 3, max(10, cry - 14), ruby_col, gold_hi, size=3)
            frames.append(clamp_cell(f))

    # 2. wind0..2 (cols 6..8): Coiled spring crouch (jelly compresses cleanly while SOLID 1:1 CROWN tilts boldly!)
    wind_specs = [
        # (sx, sy, dx, shear, wobble, crown_ang)
        (1.06, 0.94, -2, -0.02, 2.0, -3.5),
        (1.12, 0.88, -4, -0.04, 3.0, -6.5),
        (1.17, 0.82, -6, -0.05, 4.0, -9.5),
    ]
    for st, (sx, sy, dx, sh, wob, c_ang) in enumerate(wind_specs):
        f, (crx, cry) = compose_vua(
            sx=sx, sy=sy, dx=dx, shear_x=sh, wobble_amp=wob,
            skirt_rip=1.1, rip_phase=st * 1.4, crown_ang=c_ang, crown_dy=1,
        )
        if is_suction:
            draw_suction_streaks(f, 112 + dx, 98 + st * 3, phase_shift=st * 0.33, count=5, reach=40)
            draw_charge_star(f, 118 + dx, 96 + st * 3, st, slime_col)
        else:
            draw_charge_star(f, crx + 2, max(14, cry - 12), st, (255, 224, 88, 255))
        frames.append(clamp_cell(f))

    # 3. strike0..1 (cols 9..10)
    if is_suction:
        for k, (sx, sy, dx, wob, psh, c_ang) in enumerate([
            (1.05, 0.96, 2,  2.2, 0.15, -3.0),
            (1.00, 1.01, 1, -1.8, 0.65,  2.0),
        ]):
            f, _ = compose_vua(sx=sx, sy=sy, dx=dx, wobble_amp=wob, skirt_rip=1.5, rip_phase=k * math.pi, crown_ang=c_ang)
            draw_suction_streaks(f, 114 + dx, 96, phase_shift=psh, count=6, reach=46)
            if k == 0:
                draw_pixel_glint(f, 126, 94, slime_col, slime_hi, size=3)
            frames.append(clamp_cell(f))
    else:
        strike_specs = [
            # (sx, sy, dx, dy, shear, wobble, crown_ang, crown_dy)
            (1.03, 1.05, 8, -3, 0.05, -2.5,  7.0, -2),
            (1.11, 0.91, 4,  0, 0.02,  2.5, -4.5,  1),
        ]
        for k, (sx, sy, dx, bdy, sh, wob, c_ang, c_dy) in enumerate(strike_specs):
            f, (crx, cry) = compose_vua(
                sx=sx, sy=sy, dx=dx, dy=bdy, shear_x=sh, wobble_amp=wob,
                skirt_rip=1.8, rip_phase=k * 2.2, crown_ang=c_ang, crown_dy=c_dy,
            )
            px = f.load()
            if k == 0:
                for bx, by, br in [(152, 84, 4), (164, 106, 3), (148, 124, 3), (36, 96, 3), (28, 118, 2)]:
                    draw_pixel_droplet(px, bx, by, br, slime_col, slime_hi)
                draw_pixel_glint(f, crx + 4, max(12, cry - 14), ruby_col, gold_hi, size=4)
            else:
                for bx, by, br in [(158, 120, 3), (168, 134, 2), (32, 126, 3)]:
                    draw_pixel_droplet(px, bx, by, br, slime_col, slime_hi)
            frames.append(clamp_cell(f))

    # 4. stun (col 11): Melted dizzy jelly slump + crisp X-eyes + RIGID 1:1 GOLDEN CROWN tilted crookedly askew!
    st, (crx, cry) = compose_vua(
        sx=1.18, sy=0.81, dx=-2, shear_x=-0.03, wobble_amp=2.5,
        crown_ang=-14.0, crown_dx=-3, crown_dy=2,
    )
    px = st.load()
    if not is_suction:
        # Paint clean emerald eye-socket backing right over warped pupils (y=89..92) before bold cartoon X-eyes!
        for ex, ey in ((80, 90), (105, 90)):
            draw_pixel_ellipse(px, ex, ey, 8, 6, (72, 206, 70, 255))
            for d in (-3, -2, -1, 0, 1, 2, 3):
                for ox, oy in ((d, d), (d, -d)):
                    if 3 <= ex + ox < CELL_W - 3 and 3 <= ey + oy < CELL_H - 3:
                        px[ex + ox, ey + oy] = INK
                        if abs(d) <= 2 and 3 <= ey + oy + 1 < CELL_H - 3:
                            px[ex + ox, ey + oy + 1] = INK
            px[ex, ey] = (255, 246, 150, 255)
    bb = st.getbbox()
    draw_stun_stars(st, head_cx=88, top_y=max(12, (bb[1] if bb else 48) - 4))
    frames.append(clamp_cell(st))
    return frames


# ─── 2. CUA PHA LÊ (cua) & BARE CRACKED SHELL (cuatran) ─────────────────────

def make_cuatran(cua_cell):
    """Cua Pha Lê Bare Cracked Shell: smooth, plump, chunky cracked coral-red crab dome!"""
    im = cua_cell.copy()
    px = im.load()

    for y in range(28, 96):
        for x in range(24, 152):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            is_crys = (b > r + 10 and b > 95) or (b > r and g > r + 8 and b > 120) or (y < 68)
            if is_crys:
                px[x, y] = (0, 0, 0, 0)

    for _ in range(4):
        clear = []
        for y in range(28, 92):
            for x in range(24, 152):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                warm_nb = 0
                for dy in range(-2, 3):
                    for dx in range(-2, 3):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < CELL_W and 0 <= ny < CELL_H and px[nx, ny][3] > 0:
                            nr, ng, nb, _ = px[nx, ny]
                            if nr > nb + 28 and nr > 110:
                                warm_nb += 1
                if warm_nb < 3 and (max(r, g, b) < 92 or b >= r - 10):
                    clear.append((x, y))
        for x, y in clear:
            px[x, y] = (0, 0, 0, 0)
    despeckle(im, min_cluster=10)

    cx, cy = 84, 83
    rx, ry = 38, 22
    for y in range(cy - ry - 3, cy + 8):
        for x in range(cx - rx - 3, cx + rx + 4):
            if not (3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3):
                continue
            nx = (x - cx) / float(rx)
            ny = (y - cy) / float(ry)
            d = nx * nx + ny * ny
            if d <= 1.0:
                light = -0.45 * nx - 0.85 * ny
                if light > 0.58:
                    col = (248, 156, 108, 255)
                elif light > 0.14:
                    col = (228, 96, 70, 255)
                elif light > -0.35:
                    col = (186, 56, 54, 255)
                else:
                    col = (122, 32, 42, 255)
                if y >= 78 and px[x, y][3] > 0:
                    continue
                px[x, y] = col
            elif d <= 1.18 and y < 86 and px[x, y][3] == 0:
                px[x, y] = INK

    crack_dark = (58, 16, 24, 255)
    crack_glow = (255, 228, 146, 255)
    cracks = [
        [(62, 72), (72, 78), (82, 73), (94, 80), (108, 76)],
        [(72, 78), (68, 86)],
        [(82, 73), (86, 65)],
        [(94, 80), (98, 87)],
    ]
    for path in cracks:
        for i in range(len(path) - 1):
            x0, y0 = path[i]
            x1, y1 = path[i + 1]
            steps = max(abs(x1 - x0), abs(y1 - y0), 1)
            for s in range(steps + 1):
                xx = round(x0 + (x1 - x0) * s / steps)
                yy = round(y0 + (y1 - y0) * s / steps)
                if 3 <= xx < CELL_W - 3 and 3 <= yy < CELL_H - 3 and px[xx, yy][3] > 0:
                    px[xx, yy] = crack_dark
                    if px[xx, yy + 1][3] > 0:
                        px[xx, yy + 1] = crack_glow

    for dx, dy in [(-3, -1), (-2, -1), (-1, -2), (-1, -3), (3, -1), (2, -1), (1, -2), (1, -3),
                   (-3, 1), (-2, 1), (-1, 2), (-1, 3), (3, 1), (2, 1), (1, 2), (1, 3)]:
        px[112 + dx, 67 + dy] = (255, 232, 146, 255)

    return tighten_soul_knight_outline(im)


def build_cua_frames(base_cell, is_bare=False):
    """Zero-rubber Cua Pha Lê: 100% rigid 1:1 diamond-crystal carapace & claws over articulated 6-leg crab tripod!"""
    right_claw = mask_copy(base_cell, lambda x, y, p: x >= 114 and 86 <= y <= 140)
    left_claw = mask_copy(base_cell, lambda x, y, p: 64 <= x <= 114 and 100 <= y <= 138)
    # Exclude BOTH claws completely from legs_only so zero duplicate ghost claw specks ever appear!
    legs_only = mask_copy(base_cell, lambda x, y, p: y >= 106 and x < 114 and not (74 <= x <= 114 and y <= 128))
    shell_core = mask_copy(base_cell, lambda x, y, p: y <= 120 and not (x >= 118 and y >= 90))

    # Split crab legs into 4 overlapped zero-gap clusters for clean 1:1 pivoted stepping & wide stun splay!
    leg_bl = mask_copy(legs_only, lambda x, y, p: x < 54)
    leg_ml = mask_copy(legs_only, lambda x, y, p: 48 <= x < 74)
    leg_mr = mask_copy(legs_only, lambda x, y, p: 70 <= x < 114)
    leg_fr = mask_copy(legs_only, lambda x, y, p: x >= 104)

    accent = (255, 146, 102, 255) if is_bare else (88, 228, 255, 255)
    accent_hi = (255, 244, 206, 255) if is_bare else (232, 254, 255, 255)
    under_col = (132, 38, 44, 255)
    frames = []

    def draw_crab_legs(out, dx, dy_a, dx_a, dy_b, dx_b, ang_a=0.0, ang_b=0.0, splay=0):
        px = out.load()
        draw_pixel_ellipse(px, 84 + dx, 118, 34, 8, under_col, outline=INK)
        paste_part_pivoted(out, leg_bl, 54, 116, angle_deg=ang_a, dx=dx + dx_a - splay, dy=dy_a)
        paste_part_pivoted(out, leg_ml, 66, 116, angle_deg=ang_b, dx=dx + dx_b - splay // 2, dy=dy_b)
        paste_part_pivoted(out, leg_mr, 96, 116, angle_deg=-ang_a, dx=dx + dx_a + splay // 2, dy=dy_a)
        paste_part_pivoted(out, leg_fr, 110, 116, angle_deg=-ang_b, dx=dx + dx_b + splay, dy=dy_b)

    # 1. move0..5: Crisp 6-frame alternating tripod crab scuttle (m0 = balanced planted stance for ACT.idle!)
    move_specs = [
        # (bob_y, rock_ang, body_dx, dy_a, dx_a, ang_a, dy_b, dx_b, ang_b, cl_ang, cr_ang)
        ( 0,  0.0,  0,  0,  0,  0.0,  0,  0,  0.0,  0.0,  0.0),  # m0: planted neutral stance
        ( 1,  2.0,  1,  0,  2,  3.0, -4, -3, -7.0,  6.0, -8.0),  # m1: Down A (triad A planted, B lifted)
        (-2,  1.2,  2, -3, -2, -5.0, -1,  3,  2.0,  4.0, -5.0),  # m2: Up/Pass A
        ( 0, -0.5,  0,  0, -2, -2.0,  0,  2,  2.0, -2.0,  3.0),  # m3: Contact B
        ( 1, -2.2, -1, -4,  3, -7.0,  0, -2,  3.0, -6.0,  8.0),  # m4: Down B (triad B planted, A lifted)
        (-2, -1.2, -2, -1, -3,  2.0, -3,  2, -5.0, -4.0,  5.0),  # m5: Up/Pass B -> flows into m0
    ]
    for idx, (bob_y, rock, bdx, dya, dxa, aa, dyb, dxb, ab, cla, cra) in enumerate(move_specs):
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        draw_crab_legs(out, bdx, dya, dxa, dyb, dxb, aa, ab)
        paste_part_pivoted(out, shell_core, 86, 108, angle_deg=rock, dx=bdx, dy=bob_y)
        paste_part_pivoted(out, left_claw, 84, 110, angle_deg=cla, dx=bdx, dy=bob_y)
        paste_part_pivoted(out, right_claw, 116, 108, angle_deg=cra, dx=bdx, dy=bob_y)
        if not is_bare and idx in (1, 4):
            draw_pixel_glint(out, 78 + bdx, 46 + bob_y, accent, core=accent_hi, size=3)
        frames.append(clamp_cell(out))

    # 2. wind0..2: Rigid 1:1 crystal shell rears back on braced splayed legs, giant claws cocked wide!
    for st in range(3):
        dx = -2 - st * 3
        pitch = -3.0 - st * 3.0
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        draw_crab_legs(out, dx, 0, -st, 0, st, ang_a=2.0 + st, ang_b=-2.0 - st, splay=2 + st)
        paste_part_pivoted(out, shell_core, 86, 114, angle_deg=pitch, dx=dx, dy=1 + st)
        paste_part_pivoted(out, left_claw, 84, 110, angle_deg=-10.0 - st * 8.0, dx=dx - 1, dy=-1 - st)
        paste_part_pivoted(out, right_claw, 116, 108, angle_deg=-14.0 - st * 11.0, dx=dx - 1, dy=-2 - st * 2)
        draw_charge_star(out, 146 + dx, 84 - st * 5, st, accent)
        frames.append(clamp_cell(out))

    # 3. strike0..1: Forward RIGID 1:1 pincer crush-lunge + crystal sparks (ZERO claw stretch!)
    for k, (dx, dy, pitch, r_ang, l_ang) in enumerate([
        (11, -1, 6.0, 24.0, 18.0),
        (5,   0, 2.5, 11.0,  9.0),
    ]):
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        draw_crab_legs(out, dx, 0, -2, 0, 2, ang_a=-4.0, ang_b=4.0, splay=2 - k)
        paste_part_pivoted(out, shell_core, 86, 112, angle_deg=pitch, dx=dx, dy=dy)
        paste_part_pivoted(out, left_claw, 84, 110, angle_deg=l_ang, dx=dx + 3, dy=dy + 1)
        paste_part_pivoted(out, right_claw, 116, 108, angle_deg=r_ang, dx=dx + 3, dy=dy + 2)
        px = out.load()
        if k == 0:
            draw_pixel_glint(out, 170, 118, accent, core=accent_hi, size=5)
            for sx_p, sy_p in [(162, 96), (176, 108), (172, 134), (158, 138)]:
                draw_blocky_spark(px, sx_p, sy_p, accent, accent_hi)
        frames.append(clamp_cell(out))

    # 4. stun (col 11): ZERO rubber squash! Splayed legs + 100% rigid 1:1 crystal shell dropped low + drooping claws!
    st = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    draw_crab_legs(st, -3, 2, -2, 2, 2, ang_a=12.0, ang_b=-12.0, splay=6)
    paste_part_pivoted(st, shell_core, 86, 110, angle_deg=2.5, dx=-3, dy=7)
    paste_part_pivoted(st, left_claw, 84, 110, angle_deg=15.0, dx=-5, dy=6)
    paste_part_pivoted(st, right_claw, 116, 108, angle_deg=18.0, dx=-1, dy=7)
    draw_stun_stars(st, head_cx=84, top_y=40 if not is_bare else 54)
    frames.append(clamp_cell(st))
    return frames


# ─── 3. TƯỚNG QUÂN MỘ (tuongquan) & PARRY GUARD (tuongthu) ──────────────────

def build_tuongquan_frames(base_cell, is_guard=False):
    """Zero-rubber Tướng Quân Mộ: 100% rigid 1:1 horned steel armor & halberd + true Contact/Down/Passing/Up march!"""
    # Cleanly capture entire halberd blade & lower shaft so ZERO shaft slivers remain in right_leg!
    halberd, no_halb = split_by_predicate(base_cell, lambda x, y, p: x >= 119 or (x >= 115 and y <= 84) or (x >= 112 and y >= 118))
    cape, no_cape = split_by_predicate(no_halb, lambda x, y, p: x <= 57 and y >= 82)
    plume, knight_body = split_by_predicate(no_cape, lambda x, y, p: x <= 96 and y <= 52 and p[0] > p[2] + 35)

    # Exact anatomy split (tassets end at y=134; armored boots overlap cleanly under tassets at y=125..146!)
    upper_armor = mask_copy(knight_body, lambda x, y, p: y <= 134)
    left_leg = mask_copy(knight_body, lambda x, y, p: x < 90 and y >= 125)
    right_leg = mask_copy(knight_body, lambda x, y, p: 90 <= x < 113 and y >= 125)
    hip_l, hip_r, up_piv = (75, 130), (104, 130), (88, 126)

    gold_col = (255, 206, 86, 255)
    crimson = (242, 86, 68, 255)
    gold_hi = (255, 252, 214, 255)
    thigh_col = (46, 36, 56, 255)
    frames = []

    def draw_sleek_parry_arc(im, cx, cy, pulse=0):
        px = im.load()
        rad = 34 + pulse * 2
        for step in range(60):
            t = step / 59.0
            ang = math.radians(-58 + 116 * t)
            ca, sa = math.cos(ang), math.sin(ang)
            for dr in (-2, -1, 0, 1, 2):
                x = int(round(cx + ca * (rad + dr)))
                y = int(round(cy + sa * (rad + dr)))
                if not (3 <= x < CELL_W - 3 and 3 <= y < CELL_H - 3):
                    continue
                if dr == 2 or dr == -2:
                    if px[x, y][3] == 0:
                        px[x, y] = INK
                elif dr == 0:
                    px[x, y] = gold_hi if (step % 5 < 2) else gold_col
                elif dr == 1:
                    px[x, y] = crimson if (step % 4 == 0) else gold_col
                else:
                    px[x, y] = (146, 242, 234, 255)
        for ang_d in (-42, 0, 42):
            ar = math.radians(ang_d)
            gx = int(round(cx + math.cos(ar) * rad))
            gy = int(round(cy + math.sin(ar) * rad))
            draw_pixel_glint(im, gx, gy, gold_col, gold_hi, size=4 if ang_d == 0 else 3)

    # 1. move0..5: Authentic 6-Frame Contact/Down/Passing/Up armored warlord march (m0 = crisp planted idle/combat stance!)
    g = 0.5 if is_guard else 1.0
    move_specs = [
        # (u_dy, u_dx, u_ang, l_dx, l_dy, l_ang, r_dx, r_dy, r_ang, c_ang, p_ang, h_ang)
        ( 0,  0,  0.0,  0,  0,   0.0,  0,  0,   0.0,  2.0,  0.0,  0.0),  # m0: royal planted stance
        ( 2,  1,  1.2, -5, -2,  10.0,  5,  0,  -6.0, 10.0, -5.0, -5.0),  # m1: Down A (right planted, left trailing)
        (-2,  2,  1.8,  1, -5,  -4.0,  1,  0,   4.0, 14.0, -8.0,  5.0),  # m2: Passing/Up A
        ( 0,  0,  0.0,  5,  0,  -6.0, -5,  0,   8.0,  5.0,  2.0,  6.0),  # m3: Contact B (left planted ahead)
        ( 2, -1, -1.0,  4,  0,  -4.0, -5, -2,  10.0, -2.0,  6.0,  3.0),  # m4: Down B
        (-2, -1, -0.5, -1,  0,   4.0,  1, -5,  -4.0,  6.0,  3.0, -4.0),  # m5: Passing/Up B -> flows into m0
    ]
    for idx, (udy, udx, uang, ldx, ldy, lang, rdx, rdy, rang, cang, pang, hang) in enumerate(move_specs):
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        paste_part_pivoted(out, cape, 56, 86, angle_deg=cang * g + 2.0, dx=round(udx * g) - 1, dy=round(udy * g))
        kn = render_rigid_biped(
            upper_armor, left_leg, right_leg, hip_l, hip_r, up_piv,
            l_dx=round(ldx * g), l_dy=round(ldy * g), l_ang=lang * g,
            r_dx=round(rdx * g), r_dy=round(rdy * g), r_ang=rang * g,
            u_dx=round(udx * g), u_dy=round(udy * g), u_ang=uang * g,
            plug_y=131, plug_col=thigh_col,
        )
        out.alpha_composite(kn)
        paste_part_pivoted(out, plume, 84, 48, angle_deg=pang * g, dx=round(udx * g), dy=round(udy * g))
        if is_guard:
            paste_part_pivoted(out, halberd, 126, 98, angle_deg=6.0 + hang * 0.25, dx=round(udx * g) - 8, dy=round(udy * g) + 3)
            draw_sleek_parry_arc(out, 114 + round(udx * g), 92 + round(udy * g), pulse=(idx % 2))
        else:
            paste_part_pivoted(out, halberd, 126, 98, angle_deg=hang, dx=round(udx * g), dy=round(udy * g))
        frames.append(clamp_cell(out))

    # 2. wind0..2: Deep braced warlord crouch — ZERO rubber squash! Rigid 1:1 armor lowers over wide combat stance!
    for st in range(3):
        dx = -3 - st * 3
        udy = 2 + st * 2
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        paste_part_pivoted(out, cape, 56, 86, angle_deg=12.0 + st * 7.0, dx=dx - 3, dy=udy)
        kn = render_rigid_biped(
            upper_armor, left_leg, right_leg, hip_l, hip_r, up_piv,
            l_dx=dx - 3 - st * 2, l_dy=0, l_ang=8.0 + st * 4.0,
            r_dx=dx + 3 + st * 2, r_dy=0, r_ang=-6.0 - st * 3.0,
            u_dx=dx, u_dy=udy, u_ang=-2.0 - st * 1.5,
            plug_y=131, plug_col=thigh_col,
        )
        out.alpha_composite(kn)
        paste_part_pivoted(out, plume, 84, 48, angle_deg=-9.0 - st * 6.0, dx=dx - 2, dy=udy)
        if is_guard:
            paste_part_pivoted(out, halberd, 126, 98, angle_deg=8.0, dx=dx - 6, dy=udy + 2)
            draw_sleek_parry_arc(out, 116 + dx, 92 + udy, pulse=st)
            draw_charge_star(out, 148 + dx, 84, st, gold_col)
        else:
            paste_part_pivoted(out, halberd, 126, 96, angle_deg=-7.0 - st * 5.0, dx=dx + 1, dy=udy - 2 - st)
            draw_charge_star(out, 146 + dx, 42 - st * 2, st, gold_col)
        frames.append(clamp_cell(out))

    # 3. strike0..1: Committed wide forward impale lunge (100% RIGID 1:1 armor, halberd locked in gauntlet!)
    for k, (dx, udy, uang, h_ang, c_ang) in enumerate([
        (11, 1, 5.0, 34.0, 20.0),
        (5,  0, 2.0, 17.0, 10.0),
    ]):
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        paste_part_pivoted(out, cape, 56, 86, angle_deg=c_ang, dx=dx - 5, dy=udy)
        kn = render_rigid_biped(
            upper_armor, left_leg, right_leg, hip_l, hip_r, up_piv,
            l_dx=dx - 7 + k * 3, l_dy=0, l_ang=14.0 - k * 6.0,
            r_dx=dx + 7 - k * 3, r_dy=0, r_ang=-10.0 + k * 4.0,
            u_dx=dx, u_dy=udy, u_ang=uang,
            plug_y=131, plug_col=thigh_col,
        )
        out.alpha_composite(kn)
        paste_part_pivoted(out, plume, 84, 48, angle_deg=12.0 - k * 5.0, dx=dx + 4, dy=udy)
        paste_part_pivoted(out, halberd, 126, 98, angle_deg=h_ang, dx=dx + 2, dy=udy + 1)
        if k == 0:
            draw_pixel_glint(out, 170, 72, gold_col, gold_hi, size=5)
            px = out.load()
            for spx_c, spy_c in [(160, 58), (174, 86), (164, 102)]:
                draw_blocky_spark(px, spx_c, spy_c, gold_col, gold_hi)
        frames.append(clamp_cell(out))

    # 4. stun (col 11): Authentic kneeling warlord stagger — ZERO rubber squash! 100% rigid 1:1 helmet & visible braced boots!
    out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    paste_part_pivoted(out, cape, 56, 86, angle_deg=-8.0, dx=-5, dy=7)
    kn = render_rigid_biped(
        upper_armor, left_leg, right_leg, hip_l, hip_r, up_piv,
        l_dx=-7, l_dy=1, l_ang=15.0,
        r_dx=6, r_dy=1, r_ang=-12.0,
        u_dx=-2, u_dy=5, u_ang=5.5,
        plug_y=131, plug_col=thigh_col,
    )
    out.alpha_composite(kn)
    paste_part_pivoted(out, plume, 84, 48, angle_deg=22.0, dx=2, dy=6)
    paste_part_pivoted(out, halberd, 126, 98, angle_deg=10.0, dx=-2, dy=5)
    draw_stun_stars(out, head_cx=86, top_y=28)
    frames.append(clamp_cell(out))
    return frames


# ─── 4. LÃO THỢ RÈN (lo) & OVERHEATED MOLTEN FORM (lonong) ──────────────────

def make_lonong(lo_cell):
    im = lo_cell.copy()
    px = im.load()

    for y in range(28, 148):
        for x in range(30, 168):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            is_warm = (r > b + 28 and r > 110)
            is_beard = (72 <= x <= 112 and 72 <= y <= 102 and lum > 150 and abs(r - b) < 42)
            is_belly = (76 <= x <= 112 and 100 <= y <= 122)
            is_eyes = (74 <= x <= 112 and 64 <= y <= 76 and r > 130)

            if lum < 40:
                px[x, y] = (34, 16, 20, 255)
            elif is_beard:
                px[x, y] = (255, min(255, int(g * 0.96 + 12)), min(240, int(b * 0.80 + 8)), 255)
            elif is_eyes or (is_belly and is_warm) or (is_warm and lum > 110):
                px[x, y] = (255, min(255, int(g * 1.15 + 95)), min(225, int(b * 0.9 + 115)), 255)
            elif is_warm:
                px[x, y] = (255, min(240, int(g * 1.15 + 48)), max(22, int(b * 0.55)), 255)
            else:
                nr = min(255, int(r * 1.26 + 34))
                ng = min(210, int(g * 0.84 + 8))
                nb = max(24, int(b * 0.62))
                px[x, y] = (nr, ng, nb, 255)
    return im


def build_lo_frames(base_cell, is_hot=False):
    """Zero-rubber Lão Thợ Rèn: 100% rigid 1:1 cast-iron furnace torso + stomping boots + solidly gripped unbroken hammer!"""
    # Cleanly capture ENTIRE hammer head & handle (only keeping iron fist knuckles inside dwarf_body -> ZERO floating stub!)
    hammer, dwarf_body = split_by_predicate(base_cell, lambda x, y, p: x >= 117 and not (x <= 123 and 96 <= y <= 110))

    # Exact anatomy split (furnace apron ends at y=134; heavy iron boots overlap cleanly at y=126..146!)
    upper_iron = mask_copy(dwarf_body, lambda x, y, p: y <= 134)
    left_boot = mask_copy(dwarf_body, lambda x, y, p: x < 85 and y >= 126)
    right_boot = mask_copy(dwarf_body, lambda x, y, p: 85 <= x < 118 and y >= 126)
    hip_l, hip_r, up_piv = (68, 131), (102, 131), (86, 126)

    accent = (255, 110, 38, 255) if is_hot else (255, 168, 58, 255)
    accent_hi = (255, 252, 206, 255)
    thigh_col = (54, 42, 48, 255) if is_hot else (48, 52, 66, 255)
    chim_l, chim_r = (61, 35), (104, 36)
    frames = []

    def add_chimney_fx(im, dx, dy, seed, big=False):
        px = im.load()
        if is_hot or big:
            h = 18 if big else 14
            draw_organic_flame(px, chim_l[0] + dx, max(20, chim_l[1] + dy), h_flame=h, w_flame=5 if big else 4, seed=seed)
            draw_organic_flame(px, chim_r[0] + dx, max(20, chim_r[1] + dy), h_flame=h, w_flame=5 if big else 4, seed=seed + 1.9)
        else:
            draw_steam_puff(px, chim_l[0] + dx - int(seed % 3), max(10, chim_l[1] + dy - 5 - int((seed * 2) % 6)), rad=4)
            draw_steam_puff(px, chim_r[0] + dx + int((seed + 1) % 3), max(10, chim_r[1] + dy - 8 - int((seed * 2 + 3) % 6)), rad=3)

    # 1. move0..5: Heavy 6-Frame Contact/Down/Passing/Up iron-boot dwarf stomp (m0 = solid planted stance!)
    move_specs = [
        # (u_dy, u_dx, u_ang, l_dx, l_dy, l_ang, r_dx, r_dy, r_ang, h_ang)
        ( 0,  0,  0.0,  0,  0,   0.0,  0,  0,   0.0,   0.0),  # m0: solid planted stance
        ( 2,  1,  1.8, -4, -3,   8.0,  4,  0,  -4.0,  -7.0),  # m1: Down A (heavy right boot stomp!)
        (-2,  2,  2.2,  1, -5,  -4.0,  1,  0,   3.0,   6.0),  # m2: Passing/Up A
        ( 0,  0,  0.0,  4,  0,  -4.0, -4,  0,   6.0,   8.0),  # m3: Contact B
        ( 2, -1, -1.8,  3,  0,  -3.0, -4, -3,   8.0,   4.0),  # m4: Down B (heavy left boot stomp!)
        (-2, -1, -1.0, -1,  0,   3.0,  1, -5,  -4.0,  -5.0),  # m5: Passing/Up B -> flows into m0
    ]
    for idx, (udy, udx, uang, ldx, ldy, lang, rdx, rdy, rang, hang) in enumerate(move_specs):
        out = render_rigid_biped(
            upper_iron, left_boot, right_boot, hip_l, hip_r, up_piv,
            l_dx=ldx, l_dy=ldy, l_ang=lang,
            r_dx=rdx, r_dy=rdy, r_ang=rang,
            u_dx=udx, u_dy=udy, u_ang=uang,
            plug_y=131, plug_col=thigh_col,
        )
        add_chimney_fx(out, udx, udy, seed=idx * 1.15)
        paste_part_pivoted(out, hammer, 123, 102, angle_deg=hang, dx=udx, dy=udy)
        frames.append(clamp_cell(out))

    # 2. wind0..2: Braced wide-legged squat — ZERO rubber squash! Hammer hoists cleanly UP-RIGHT (never blocks eyes!)
    for st, (dx, udy, uang, h_ang) in enumerate([
        (-3, 2, -2.0, -16.0),
        (-6, 4, -4.0, -30.0),
        (-8, 5, -5.5, -42.0),
    ]):
        out = render_rigid_biped(
            upper_iron, left_boot, right_boot, hip_l, hip_r, up_piv,
            l_dx=dx - 3 - st * 2, l_dy=0, l_ang=6.0 + st * 3.0,
            r_dx=dx + 3 + st * 2, r_dy=0, r_ang=-5.0 - st * 2.5,
            u_dx=dx, u_dy=udy, u_ang=uang,
            plug_y=131, plug_col=thigh_col,
        )
        add_chimney_fx(out, dx - 2, udy, seed=st * 1.5, big=(st >= 1))
        paste_part_pivoted(out, hammer, 123, 102, angle_deg=h_ang, dx=dx + 1, dy=udy - 3 - st * 2)
        draw_charge_star(out, 134 + dx - st * 6, 48 - st * 4, st, accent)
        frames.append(clamp_cell(out))

    # 3. strike0..1: Explosive wide-stride overhead hammer SLAM (100% RIGID 1:1 cast-iron body, unbroken grip!)
    for k, (dx, udy, uang, h_ang, h_dx, h_dy) in enumerate([
        (10, 2, 5.5, 48.0, 1, 2),
        (5,  0, 2.5, 26.0, 1, 1),
    ]):
        out = render_rigid_biped(
            upper_iron, left_boot, right_boot, hip_l, hip_r, up_piv,
            l_dx=dx - 6 + k * 2, l_dy=0, l_ang=12.0 - k * 5.0,
            r_dx=dx + 6 - k * 2, r_dy=0, r_ang=-8.0 + k * 3.0,
            u_dx=dx, u_dy=udy, u_ang=uang,
            plug_y=131, plug_col=thigh_col,
        )
        add_chimney_fx(out, dx + 3, udy, seed=4.2 + k, big=(k == 0))
        paste_part_pivoted(out, hammer, 123, 102, angle_deg=h_ang, dx=dx + h_dx, dy=udy + h_dy)
        if k == 0:
            draw_pixel_glint(out, 166, 124, accent, accent_hi, size=5)
            px = out.load()
            for spx_c, spy_c in [(154, 134), (176, 114), (178, 132), (148, 118), (168, 102)]:
                draw_blocky_spark(px, spx_c, spy_c, accent, accent_hi)
        frames.append(clamp_cell(out))

    # 4. stun (col 11): Exhausted hunched furnace dwarf — ZERO rubber squash! Rigid 1:1 iron armor + visible boots!
    st = render_rigid_biped(
        upper_iron, left_boot, right_boot, hip_l, hip_r, up_piv,
        l_dx=-6, l_dy=1, l_ang=10.0,
        r_dx=6, r_dy=1, r_ang=-10.0,
        u_dx=-2, u_dy=5, u_ang=6.0,
        plug_y=131, plug_col=thigh_col,
    )
    paste_part_pivoted(st, hammer, 123, 102, angle_deg=28.0, dx=-1, dy=6)
    px = st.load()
    draw_steam_puff(px, chim_l[0] - 2, 34, rad=6)
    draw_steam_puff(px, chim_r[0], 32, rad=6)
    draw_stun_stars(st, head_cx=86, top_y=30)
    frames.append(clamp_cell(st))
    return frames


# ─── 5. BÀ CHÚA TƠ (nhenchua) & HANGING SILK FORM (nhentreo) ───────────────

def build_nhenchua_frames(base_cell, is_hanging=False):
    """Zero-rubber Bà Chúa Tơ: 100% rigid 1:1 porcelain face & kimono over fluid 8-leg arachnid wave!"""
    legs = mask_copy(base_cell, lambda x, y, p: y >= 100 and not (86 <= x <= 126 and y <= 108))
    abdomen = mask_copy(base_cell, lambda x, y, p: x <= 84 and 64 <= y <= 116)
    torso = mask_copy(base_cell, lambda x, y, p: x >= 76 and y <= 114)

    # Split 8 spider legs cleanly into 4 groups (and disjoint front/back sets so zero double-leg overlap in windup!)
    leg_g0 = mask_copy(legs, lambda x, y, p: x < 64)
    leg_g1 = mask_copy(legs, lambda x, y, p: 58 <= x < 90)
    leg_g2 = mask_copy(legs, lambda x, y, p: 84 <= x < 118)
    leg_g3 = mask_copy(legs, lambda x, y, p: x >= 112)
    front_legs = mask_copy(legs, lambda x, y, p: x >= 112)
    back_legs = mask_copy(legs, lambda x, y, p: x < 112)

    accent = (224, 236, 255, 255) if is_hanging else (246, 94, 138, 255)
    accent_hi = (255, 255, 255, 255) if is_hanging else (255, 232, 242, 255)
    under_col = (44, 26, 46, 255)
    frames = []

    if is_hanging:
        def render_hang(phase_ang, sway_x, sway_y, leg_curl, cast_silk=False, wind_st=-1, stun=False):
            out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
            px = out.load()

            tx = int(66 + sway_x)
            ty = int(66 + sway_y)
            for y in range(2, ty + 14):
                sw = int(round(math.sin(y * 0.08 + sway_x * 0.2) * 0.8))
                xx = tx + sw
                if 4 <= xx < CELL_W - 4:
                    px[xx - 1, y] = (146, 156, 198, 255)
                    px[xx, y] = (248, 252, 255, 255) if (y % 5 != 0) else (206, 220, 248, 255)
            for y in range(2, ty + 6):
                t = y / float(max(1, ty + 6))
                xx = int(round(tx + 6 * (1.0 - t)))
                if y % 2 == 0 and 4 <= xx < CELL_W - 4 and px[xx, y][3] == 0:
                    px[xx, y] = (196, 208, 240, 255)
            draw_pixel_glint(out, tx, max(10, ty // 3), (186, 206, 248, 255), accent_hi, size=2)
            draw_pixel_glint(out, tx, max(20, (ty * 2) // 3), (186, 206, 248, 255), accent_hi, size=2)

            paste_part_pivoted(out, leg_g0, 56, 108, angle_deg=phase_ang - 10.0 + leg_curl, dx=sway_x + 2, dy=sway_y - 10)
            paste_part_pivoted(out, leg_g1, 76, 108, angle_deg=phase_ang - 4.0 + leg_curl * 0.6, dx=sway_x + 1, dy=sway_y - 10)
            paste_part_pivoted(out, leg_g2, 100, 108, angle_deg=phase_ang + 6.0 - leg_curl * 0.6, dx=sway_x, dy=sway_y - 10)
            paste_part_pivoted(out, leg_g3, 120, 108, angle_deg=phase_ang + 12.0 - leg_curl, dx=sway_x - 2, dy=sway_y - 10)
            paste_part_pivoted(out, abdomen, 78, 92, angle_deg=phase_ang + 6.0, dx=sway_x, dy=sway_y - 10)
            paste_part_pivoted(out, torso, 104, 82, angle_deg=phase_ang + 7.0, dx=sway_x + 1, dy=sway_y - 9)

            if wind_st >= 0:
                draw_charge_star(out, 118 + sway_x, 94 + sway_y, wind_st, accent)
            if cast_silk:
                draw_pixel_glint(out, 116 + sway_x, 128 + sway_y, accent, accent_hi, size=5)
                for ox, oy, r in [(-14, 136, 3), (4, 142, 3), (20, 134, 2)]:
                    draw_pixel_droplet(px, 112 + sway_x + ox, oy, r, (220, 232, 255, 255), accent_hi)
            if stun:
                draw_stun_stars(out, head_cx=104 + sway_x, top_y=22 + sway_y)
            return clamp_cell(out)

        for idx in range(6):
            ph = idx / 6.0 * math.tau
            frames.append(render_hang(math.sin(ph) * 4.0, round(math.sin(ph) * 4), round(math.cos(ph) * 3), math.sin(ph + 1.0) * 7.0))
        for st in range(3):
            frames.append(render_hang(-4.0 - st * 2.5, -3 - st * 2, -5 - st * 2, -8.0 - st * 4.0, wind_st=st))
        frames.append(render_hang(7.0, 4, 3, 12.0, cast_silk=True))
        frames.append(render_hang(3.5, 2, 1, 5.0, cast_silk=True))
        frames.append(render_hang(-10.0, -4, 5, 16.0, stun=True))
        return frames

    def draw_spider_legs(out, dx, d0, d1, d2, d3, splay=0):
        px = out.load()
        draw_pixel_ellipse(px, 94 + dx, 112, 36, 8, under_col, outline=INK)
        paste_part_pivoted(out, leg_g0, 56, 108, angle_deg=d0[2], dx=dx + d0[0] - splay, dy=d0[1])
        paste_part_pivoted(out, leg_g1, 76, 108, angle_deg=d1[2], dx=dx + d1[0] - splay // 2, dy=d1[1])
        paste_part_pivoted(out, leg_g2, 100, 108, angle_deg=d2[2], dx=dx + d2[0] + splay // 2, dy=d2[1])
        paste_part_pivoted(out, leg_g3, 120, 108, angle_deg=d3[2], dx=dx + d3[0] + splay, dy=d3[1])

    # 1. move0..5: Smooth metachronal 8-leg arachnid wave (m0 = regal balanced stance for ACT.idle!)
    move_specs = [
        # (bob_y, bdx, abd_ang, tor_ang, g0(dx,dy,a), g1, g2, g3)
        ( 0,  0,  0.0,  0.0, ( 0,  0,  0.0), ( 0,  0,  0.0), ( 0,  0,  0.0), ( 0,  0,  0.0)),  # m0: poised stance
        ( 1,  1,  3.0,  1.8, (-2, -4, -6.0), ( 2,  0,  3.0), (-2, -3, -5.0), ( 2,  0,  3.0)),  # m1: wave beat 1
        (-2,  2,  4.0,  2.2, ( 1, -1,  2.0), (-2, -5, -7.0), ( 2,  0,  3.0), (-2, -4, -6.0)),  # m2: wave beat 2
        ( 0,  0, -1.0,  0.0, ( 2,  0,  3.0), ( 1, -1,  2.0), (-2, -4, -6.0), ( 2,  0,  3.0)),  # m3: wave beat 3
        ( 1, -1, -3.5, -2.0, ( 2,  0,  3.0), (-2, -4, -6.0), ( 2,  0,  3.0), (-2, -5, -7.0)),  # m4: wave beat 4
        (-2, -1, -2.0, -1.2, (-2, -3, -5.0), ( 2,  0,  3.0), ( 1, -1,  2.0), ( 1, -1,  2.0)),  # m5: wave beat 5
    ]
    for bob_y, bdx, aa, ta, d0, d1, d2, d3 in move_specs:
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        draw_spider_legs(out, bdx, d0, d1, d2, d3)
        paste_part_pivoted(out, abdomen, 78, 96, angle_deg=aa, dx=bdx, dy=bob_y)
        paste_part_pivoted(out, torso, 106, 94, angle_deg=ta, dx=bdx, dy=bob_y)
        frames.append(clamp_cell(out))

    # 2. wind0..2: Rears rigid 1:1 kimono & front spider claws UP AND BACK (ZERO leg overlap!)
    for st in range(3):
        dx = -3 - st * 3
        pitch = -4.5 - st * 4.0
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        paste_part_pivoted(out, back_legs, 82, 116, angle_deg=0.0, dx=dx - st, dy=0)
        paste_part_pivoted(out, abdomen, 78, 98, angle_deg=pitch * 0.45, dx=dx, dy=1)
        paste_part_pivoted(out, torso, 102, 100, angle_deg=pitch, dx=dx - 1, dy=-1 - st * 2)
        paste_part_pivoted(out, front_legs, 114, 110, angle_deg=-14.0 - st * 11.0, dx=dx - 1, dy=-2 - st * 3)
        draw_charge_star(out, 118 + dx, 68 - st * 2, st, accent)
        frames.append(clamp_cell(out))

    # 3. strike0..1: Swift forward arachnid fang-pounce (100% rigid 1:1 kimono & face!)
    for k, (dx, dy, pitch, fl_ang) in enumerate([
        (11, -1, 8.5, 20.0),
        (5,   0, 3.5,  9.0),
    ]):
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        paste_part_pivoted(out, back_legs, 82, 116, angle_deg=0.0, dx=dx - 2, dy=0)
        paste_part_pivoted(out, abdomen, 78, 98, angle_deg=pitch * 0.45, dx=dx, dy=dy)
        paste_part_pivoted(out, torso, 102, 100, angle_deg=pitch, dx=dx + 3, dy=dy)
        paste_part_pivoted(out, front_legs, 114, 110, angle_deg=fl_ang, dx=dx + 5, dy=dy - 1)
        if k == 0:
            draw_pixel_glint(out, 166, 108, accent, accent_hi, size=5)
            px = out.load()
            for sx_p, sy_p in [(158, 92), (172, 122), (154, 126)]:
                draw_blocky_spark(px, sx_p, sy_p, accent, accent_hi)
        frames.append(clamp_cell(out))

    # 4. stun (col 11): ZERO rubber squash! Splayed flat spider legs + rigid 1:1 kimono & porcelain face sunken low!
    st = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    draw_spider_legs(
        st, -3,
        (-2, 2, 14.0), (-1, 2, 8.0), (1, 2, -8.0), (2, 2, -14.0),
        splay=6,
    )
    paste_part_pivoted(st, abdomen, 78, 96, angle_deg=-5.0, dx=-4, dy=7)
    paste_part_pivoted(st, torso, 104, 94, angle_deg=5.5, dx=-2, dy=8)
    draw_stun_stars(st, head_cx=102, top_y=32)
    frames.append(clamp_cell(st))
    return frames


# ─── 6. NGHÊ ĐÁ (nghe) & PETRIFIED GRANITE RUNE FORM (ngheda) ───────────────

def make_ngheda(nghe_cell):
    im = nghe_cell.copy()
    px = im.load()

    for y in range(28, 148):
        for x in range(24, 160):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            if lum < 40:
                px[x, y] = (24, 26, 38, 255)
            else:
                v = max(56, min(194, int(lum * 0.84 + 18)))
                grain = ((x * 13 + y * 29) % 7) - 3
                sr = max(40, min(198, v - 4 + grain))
                sg = max(44, min(204, v + 1 + grain))
                sb = max(52, min(216, v + 12 + grain))
                if 42 <= y <= 82 and ((x * 7 + y * 13) % 29 < 2) and lum > 102:
                    px[x, y] = (78, 138, 86, 255)
                else:
                    px[x, y] = (sr, sg, sb, 255)

    crack_ink = (22, 26, 34, 255)
    rune_jade = (76, 236, 168, 255)
    rune_hi = (212, 255, 232, 255)
    rune_paths = [
        [(112, 50), (116, 56), (112, 62)],
        [(76, 84), (84, 92), (92, 88), (98, 98), (92, 108)],
        [(84, 92), (76, 104)],
        [(108, 100), (118, 106), (114, 116)],
        [(56, 98), (64, 106), (60, 114)],
    ]
    for path in rune_paths:
        for i in range(len(path) - 1):
            x0, y0 = path[i]
            x1, y1 = path[i + 1]
            steps = max(abs(x1 - x0), abs(y1 - y0), 1)
            for s in range(steps + 1):
                xx = round(x0 + (x1 - x0) * s / steps)
                yy = round(y0 + (y1 - y0) * s / steps)
                if 3 <= xx < CELL_W - 3 and 3 <= yy < CELL_H - 3 and px[xx, yy][3] > 0:
                    px[xx, yy] = crack_ink
                    if px[xx + 1, yy][3] > 0:
                        px[xx + 1, yy] = rune_hi if (s % 3 == 0) else rune_jade
                    if px[xx, yy + 1][3] > 0:
                        px[xx, yy + 1] = rune_jade
    return im


def draw_nghe_rolling_ball(is_stone=False):
    """Custom hand-crafted crisp Soul Knight curled rolling guardian ball for Nghê Đá col 8 (centered at pivot 88,102)."""
    im = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    px = im.load()
    cx, cy = ANCHOR_X, ANCHOR_Y - 44  # (88, 102)
    R = 44

    if is_stone:
        c_dark, c_mid, c_lit, c_hi = (54, 58, 74, 255), (96, 102, 120, 255), (148, 156, 174, 255), (206, 214, 228, 255)
        m_dark, m_mid, m_hi = (36, 104, 82, 255), (76, 224, 164, 255), (212, 255, 234, 255)
    else:
        c_dark, c_mid, c_lit, c_hi = (24, 78, 66, 255), (48, 142, 110, 255), (94, 204, 156, 255), (172, 244, 208, 255)
        m_dark, m_mid, m_hi = (158, 88, 24, 255), (236, 176, 52, 255), (255, 244, 162, 255)

    for y in range(cy - R - 8, cy + R + 9, 2):
        for x in range(cx - R - 8, cx + R + 9, 2):
            dx, dy = x - cx, y - cy
            d = math.hypot(dx, dy)
            ang = math.atan2(dy, dx)
            spike = 5.5 * max(0.0, math.sin(ang * 6.0))
            rim = R + spike
            if d > rim + 2.2:
                continue
            if d > rim:
                col = INK
            elif d > R - 6:
                ridge = math.sin(ang * 6.0 + 0.5)
                if d > rim - 2.2 and ridge < -0.1:
                    col = INK
                else:
                    col = m_hi if ridge > 0.45 else m_mid if ridge > -0.25 else m_dark
            else:
                swirl = math.sin(ang * 3.0 + d * 0.14)
                light = (-0.45 * dx - 0.75 * dy) / float(R) + (((x ^ y) & 4) - 2) * 0.04
                if d < 11:
                    col = m_hi if d < 5 else m_mid
                elif abs(swirl) > 0.78 and d > 16:
                    col = m_hi if is_stone else m_mid
                elif light > 0.35:
                    col = c_hi
                elif light > -0.06:
                    col = c_lit
                elif light > -0.45:
                    col = c_mid
                else:
                    col = c_dark
            for oy in (0, 1):
                for ox in (0, 1):
                    xx, yy = x + ox, y + oy
                    if 3 <= xx < CELL_W - 3 and 3 <= yy < CELL_H - 3:
                        px[xx, yy] = col
    return im


def build_nghe_frames(base_cell, is_stone=False):
    """Zero-rubber Nghê Đá: 100% rigid 1:1 sculpted jade/stone lion head & torso + seamless quadruped prowl!"""
    tail, no_tail = split_by_predicate(base_cell, lambda x, y, p: x <= 60 and y <= 112)
    hind_paws = mask_copy(no_tail, lambda x, y, p: x < 92 and y >= 112)
    front_paws = mask_copy(no_tail, lambda x, y, p: x >= 92 and y >= 110)
    lion_body = mask_copy(no_tail, lambda x, y, p: y <= 124)

    joint_fill = (88, 94, 110, 255) if is_stone else (44, 134, 102, 255)
    joint_dark = (48, 52, 66, 255) if is_stone else (26, 86, 68, 255)
    accent = (176, 232, 214, 255) if is_stone else (98, 242, 184, 255)
    accent_hi = (242, 252, 255, 255) if is_stone else (255, 248, 186, 255)
    frames = []

    def draw_lion_joints(im, dx, dy):
        px = im.load()
        # Unified muscular jade/granite belly-bridge + shoulder/haunch plugs -> ZERO seam during leap or crouch!
        draw_pixel_ellipse(px, 93 + dx, 118 + dy, 33, 11, joint_fill, outline=joint_dark)
        draw_pixel_ellipse(px, 68 + dx, 117 + dy, 16, 11, joint_fill, outline=joint_dark)
        draw_pixel_ellipse(px, 118 + dx, 117 + dy, 16, 11, joint_fill, outline=joint_dark)

    # 1. move0..5: Fluid 6-Frame Contact/Down/Passing/Up quadruped prowl (m0 = proud planted temple guardian!)
    move_specs = [
        # (bob_y, bdx, pitch, h_dx, h_dy, h_ang, f_dx, f_dy, f_ang, t_ang)
        ( 0,  0,  0.0,  0,  0,   0.0,  0,  0,   0.0,   0.0),  # m0: proud planted guardian
        ( 2,  1,  2.2, -4, -3,  -8.0,  4,  0,   6.0,  10.0),  # m1: Down A (front paws plant, hind lifts)
        (-2,  2,  3.0,  1, -4,  -2.0,  2, -2,   4.0,  14.0),  # m2: Passing/Up A
        ( 0,  0,  0.0,  4,  0,   6.0, -4,  0,  -6.0,   2.0),  # m3: Contact B (hind plants forward)
        ( 2, -1, -2.2,  3,  0,   4.0, -4, -3,  -8.0, -10.0),  # m4: Down B (front lifts to reach)
        (-2, -1, -1.5, -2, -2,  -4.0,  1, -4,   2.0,  -6.0),  # m5: Passing/Up B -> flows into m0
    ]
    for idx, (bob_y, bdx, pitch, hdx, hdy, hang, fdx, fdy, fang, tang) in enumerate(move_specs):
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        paste_part_pivoted(out, tail, 62, 102, angle_deg=tang, dx=bdx, dy=bob_y)
        draw_lion_joints(out, bdx, bob_y)
        paste_part_pivoted(out, hind_paws, 70, 118, angle_deg=hang, dx=bdx + hdx, dy=hdy)
        paste_part_pivoted(out, front_paws, 118, 118, angle_deg=fang, dx=bdx + fdx, dy=fdy)
        paste_part_pivoted(out, lion_body, 96, 100, angle_deg=pitch, dx=bdx, dy=bob_y)
        if not is_stone and idx in (1, 4):
            draw_pixel_glint(out, 116 + bdx, 112 + bob_y, (255, 212, 74, 255), accent_hi, size=2)
        frames.append(clamp_cell(out))

    # 2. wind0..1 (cols 6..7): Deep stalking crouch — ZERO rubber squash, snug tucked paws!
    for st, (dx, udy, pitch) in enumerate([(-3, 4, -3.0), (-6, 7, -5.5)]):
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        paste_part_pivoted(out, tail, 62, 102, angle_deg=-10.0 - st * 10.0, dx=dx - 2, dy=udy)
        draw_lion_joints(out, dx, udy)
        paste_part_pivoted(out, hind_paws, 70, 118, angle_deg=8.0 + st * 4.0, dx=dx - 3 - st * 2, dy=1)
        paste_part_pivoted(out, front_paws, 118, 118, angle_deg=-8.0 - st * 4.0, dx=dx + 3 + st * 2, dy=1)
        paste_part_pivoted(out, lion_body, 96, 104, angle_deg=pitch, dx=dx, dy=udy)
        draw_charge_star(out, 126 + dx, 76 + udy // 2, st, accent)
        frames.append(clamp_cell(out))

    # 3. wind2 (col 8): Custom curled rolling guardian ball!
    frames.append(draw_nghe_rolling_ball(is_stone=is_stone))

    # 4. strike0..1 (cols 9..10): Massive leaping lion pounce & double-paw slam (100% rigid 1:1, unified belly!)
    for k, (dx, dy, pitch, fp_ang) in enumerate([
        (11, -2, 7.0, -14.0),
        (5,   0, 3.0,  -6.0),
    ]):
        out = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        paste_part_pivoted(out, tail, 62, 102, angle_deg=16.0 - k * 7.0, dx=dx - 3, dy=dy)
        draw_lion_joints(out, dx + 1, dy + 1)
        paste_part_pivoted(out, hind_paws, 70, 118, angle_deg=8.0 - k * 4.0, dx=dx - 2, dy=dy + 1)
        paste_part_pivoted(out, lion_body, 96, 100, angle_deg=pitch, dx=dx + 2, dy=dy)
        paste_part_pivoted(out, front_paws, 118, 116, angle_deg=fp_ang, dx=dx + 4, dy=dy - 2)
        if k == 0:
            draw_pixel_glint(out, 152, 84, accent, accent_hi, size=5)
            px = out.load()
            for sx_p, sy_p in [(162, 72), (168, 88), (160, 104), (170, 122)]:
                draw_blocky_spark(px, sx_p, sy_p, accent, accent_hi)
        frames.append(clamp_cell(out))

    # 5. stun (col 11): Splayed belly-down temple guardian collapse — ZERO rubber squash, snug splayed paws!
    st = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    paste_part_pivoted(st, tail, 62, 102, angle_deg=-20.0, dx=-5, dy=6)
    draw_lion_joints(st, -2, 6)
    paste_part_pivoted(st, hind_paws, 70, 118, angle_deg=14.0, dx=-6, dy=1)
    paste_part_pivoted(st, front_paws, 118, 118, angle_deg=-14.0, dx=4, dy=1)
    paste_part_pivoted(st, lion_body, 96, 102, angle_deg=3.5, dx=-2, dy=6)
    draw_stun_stars(st, head_cx=108, top_y=32)
    frames.append(clamp_cell(st))
    return frames


# ─── Trophy Figurines & Anti-Rubber QA Inspection Sheets ─────────────────────

def build_trophy_statue(raw_crop):
    cell, _ = normalize_boss(raw_crop, max_w=78, max_h=62, anchor_x=44, anchor_y=73, cell_w=97, cell_h=78, colors=44, chunky_grid=False)
    return cell


def export_walk_gif(frames_6, out_path, duration_ms=145):
    """Export 2x zoomed crisp animated GIF of a boss's 6-frame move loop on dark dungeon floor."""
    gif_frames = []
    for fr in frames_6:
        bg = Image.new("RGBA", (CELL_W, CELL_H), (34, 29, 51, 255))
        d = ImageDraw.Draw(bg)
        d.ellipse([ANCHOR_X - 54, ANCHOR_Y - 12, ANCHOR_X + 54, ANCHOR_Y + 8], fill=(18, 14, 28, 255))
        bg.alpha_composite(fr)
        gif_frames.append(bg.resize((CELL_W * 2, CELL_H * 2), Image.NEAREST).convert("P", palette=Image.ADAPTIVE))
    gif_frames[0].save(out_path, save_all=True, append_images=gif_frames[1:], duration=duration_ms, loop=0)


def verify_and_export_contact_sheet(sheet, row_names, out_path):
    col_labels = ["m0", "m1", "m2", "m3", "m4", "m5", "w0", "w1", "w2", "s0", "s1", "stun"]
    assert sheet.size == (CELL_W * 12, CELL_H * 6), f"Bad sheet size {sheet.size}"

    vis = Image.new("RGBA", (CELL_W * 12, CELL_H * 6), (34, 29, 51, 255))
    vis.alpha_composite(sheet)
    d = ImageDraw.Draw(vis)
    clips = 0
    for r, rname in enumerate(row_names):
        prev_bytes = None
        diffs = []
        areas = []
        heights = []
        move_cells = []
        for c in range(12):
            x0, y0 = c * CELL_W, r * CELL_H
            cell = sheet.crop((x0, y0, x0 + CELL_W, y0 + CELL_H))
            if c < 6:
                move_cells.append(cell)
            bb = cell.getbbox()
            if bb and (bb[0] == 0 or bb[1] == 0 or bb[2] == CELL_W or bb[3] == CELL_H):
                clips += 1
                print(f"  WARNING EDGE CLIP: {rname} col {c} bbox={bb}")
            cur_bytes = cell.tobytes()
            opa = sum(1 for i in range(3, len(cur_bytes), 4) if cur_bytes[i] > 0)
            if c != 8 or rname not in ("nghe", "ngheda"):
                areas.append(opa)
                if bb:
                    heights.append(bb[3] - bb[1])
            if prev_bytes is not None:
                changed = sum(1 for i in range(3, len(cur_bytes), 4) if cur_bytes[i - 3:i + 1] != prev_bytes[i - 3:i + 1])
                diffs.append(changed)
            prev_bytes = cur_bytes
            d.rectangle([x0, y0, x0 + CELL_W - 1, y0 + CELL_H - 1], outline=(76, 68, 108, 255))
            d.text((x0 + 4, y0 + 3), f"{rname}:{col_labels[c]}", fill=(242, 232, 180, 255))
        area_var = (max(areas) - min(areas)) / float(max(1, areas[0])) * 100.0
        h_var = (max(heights) - min(heights)) / float(max(1, heights[0])) * 100.0
        print(f"  QA {rname:10s}: min_delta={min(diffs):5d}px, max_delta={max(diffs):5d}px | area_var={area_var:4.1f}% h_var={h_var:4.1f}%")
        export_walk_gif(move_cells, PREVIEW_DIR / f"walk_{rname}.gif")
    vis.save(out_path)
    if clips:
        raise RuntimeError(f"Found {clips} edge-clipped frames in {out_path}!")


def main():
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Load dedicated redesigned 2-pose Royal Slime King (vua normal + vuaha open-mouth vacuum!)
    raw_vua = Image.open(SRC_DIR / "vua_nhot_2pose_src.jpg").convert("RGBA")
    keyed_vua = remove_background_and_dehalo(raw_vua, detect_bg_color(raw_vua), tol=48.0, chroma_mode=True)
    crops_vua = split_connected_bosses(keyed_vua, expected=2)
    if len(crops_vua) != 2:
        raise SystemExit(f"Expected 2 poses in vua_nhot_2pose_src.jpg, got {len(crops_vua)}")
    crop_vua, crop_vuaha = crops_vua

    raw1 = Image.open(SRC_DIR / "boss_trio_1_src.jpg").convert("RGBA")
    keyed1 = remove_background_and_dehalo(raw1, detect_bg_color(raw1), tol=48.0, chroma_mode=True)
    crops1 = split_connected_bosses(keyed1, expected=3)
    if len(crops1) != 3:
        raise SystemExit(f"Expected 3 bosses in trio 1, got {len(crops1)}")

    raw2 = Image.open(SRC_DIR / "boss_trio_2_src.jpg").convert("RGBA")
    keyed2 = remove_background_and_dehalo(raw2, detect_bg_color(raw2), tol=48.0, chroma_mode=True)
    crops2 = split_connected_bosses(keyed2, expected=3)
    if len(crops2) != 3:
        raise SystemExit(f"Expected 3 bosses in trio 2, got {len(crops2)}")

    _, crop_cua, crop_tq = crops1
    crop_lo, crop_nhen, crop_nghe = crops2

    vua_cell,   _ = normalize_boss(crop_vua,   max_w=132, max_h=120, anchor_x=88, anchor_y=146, colors=48)
    vuaha_base, _ = normalize_boss(crop_vuaha, max_w=136, max_h=120, anchor_x=88, anchor_y=146, colors=48)
    cua_cell,   _ = normalize_boss(crop_cua,   max_w=146, max_h=110, anchor_x=90, anchor_y=146, colors=46)
    tq_cell,    _ = normalize_boss(crop_tq,    max_w=138, max_h=124, anchor_x=88, anchor_y=146, colors=48)
    lo_cell,    _ = normalize_boss(crop_lo,    max_w=142, max_h=114, anchor_x=88, anchor_y=146, colors=48)
    nhen_cell,  _ = normalize_boss(crop_nhen,  max_w=146, max_h=118, anchor_x=90, anchor_y=146, colors=48)
    nghe_cell,  _ = normalize_boss(crop_nghe,  max_w=140, max_h=114, anchor_x=88, anchor_y=146, colors=48)

    cuatran_base = make_cuatran(cua_cell)
    lonong_base  = make_lonong(lo_cell)
    ngheda_base  = make_ngheda(nghe_cell)

    rows1 = [
        ("vua",       build_vua_frames(vua_cell, is_suction=False)),
        ("cua",       build_cua_frames(cua_cell, is_bare=False)),
        ("tuongquan", build_tuongquan_frames(tq_cell, is_guard=False)),
        ("vuaha",     build_vua_frames(vuaha_base, is_suction=True)),
        ("cuatran",   build_cua_frames(cuatran_base, is_bare=True)),
        ("tuongthu",  build_tuongquan_frames(tq_cell, is_guard=True)),
    ]
    sheet1 = Image.new("RGBA", (CELL_W * 12, CELL_H * 6), (0, 0, 0, 0))
    for r, (_, flist) in enumerate(rows1):
        assert len(flist) == 12
        for c, fr in enumerate(flist):
            sheet1.paste(fr, (c * CELL_W, r * CELL_H))
    sheet1.save(OUT_TRUM1)
    print(f"Wrote {OUT_TRUM1} ({sheet1.size})")
    verify_and_export_contact_sheet(sheet1, [k for k, _ in rows1], PREVIEW_DIR / "contact_quai_trum.png")

    rows2 = [
        ("lo",       build_lo_frames(lo_cell, is_hot=False)),
        ("nhenchua", build_nhenchua_frames(nhen_cell, is_hanging=False)),
        ("nghe",     build_nghe_frames(nghe_cell, is_stone=False)),
        ("lonong",   build_lo_frames(lonong_base, is_hot=True)),
        ("nhentreo", build_nhenchua_frames(nhen_cell, is_hanging=True)),
        ("ngheda",   build_nghe_frames(ngheda_base, is_stone=True)),
    ]
    sheet2 = Image.new("RGBA", (CELL_W * 12, CELL_H * 6), (0, 0, 0, 0))
    for r, (_, flist) in enumerate(rows2):
        assert len(flist) == 12
        for c, fr in enumerate(flist):
            sheet2.paste(fr, (c * CELL_W, r * CELL_H))
    sheet2.save(OUT_TRUM2)
    print(f"Wrote {OUT_TRUM2} ({sheet2.size})")
    verify_and_export_contact_sheet(sheet2, [k for k, _ in rows2], PREVIEW_DIR / "contact_quai_trumhai.png")

    tuong = Image.new("RGBA", (97 * 6, 78), (0, 0, 0, 0))
    for i, scrop in enumerate([crop_vua, crop_lo, crop_cua, crop_nhen, crop_tq, crop_nghe]):
        tuong.paste(build_trophy_statue(scrop), (i * 97, 0))
    tuong.save(OUT_TUONG)
    print(f"Wrote {OUT_TUONG} ({tuong.size})")


if __name__ == "__main__":
    main()
