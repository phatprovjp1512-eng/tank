#!/usr/bin/env python3
"""Reference-Anchored Hybrid Pixel-Art Builder for Quán Trọ NPCs.

Input:  assets/art-src/quan-tro/npc_lineup_5_src.jpg (5 front-facing anime-chibi NPCs on #FF00FF)
Output: assets/sprites/quan-tro-nguoi.png (468x290, 9 cols x 5 rows, cell 52x58, anchor [26, 54])

Rows: bep, tho, thu, khach, chu
Cols: work0..work5, glad0, glad1, scared
"""
import math
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / ".agents/skills/tank-rush-hybrid-sprite-pipeline/scripts"))
from hybrid_pixel_clean import (
    detect_bg_color,
    remove_background_and_dehalo,
    split_horizontal_views,
    despeckle,
    quantize_shared_palette,
)

OUT_PNG = ROOT / "assets/sprites/quan-tro-nguoi.png"
SRC_JPG = Path(__file__).resolve().parent / "npc_lineup_5_src.jpg"
PREVIEW_DIR = Path("/tmp/tank_boss_npc_audit")

CELL_W, CELL_H = 52, 58
ANCHOR_X, ANCHOR_Y = 26, 54
INK = (20, 16, 29, 255)  # #14101d

NPC_SPECS = [
    # (id, target_h, prop_box_frac (x0,y0,x1,y1), prop_mode)
    ("bep",   44, (0.72, 0.25, 1.00, 0.78), "ladle"),
    ("tho",   44, (0.64, 0.42, 1.00, 0.85), "hammer"),
    ("thu",   47, (0.30, 0.00, 0.72, 0.24), "duck"),
    ("khach", 46, (0.04, 0.46, 0.56, 0.84), "map"),
    ("chu",   46, (0.00, 0.44, 0.44, 0.80), "fan"),
]


def tighten_outline(im):
    """Ensure crisp 1px dark selective outline around bright silhouette pixels without thickening."""
    w, h = im.size
    px = im.load()
    # Keep existing dark borders; darken overly bright/washed boundary pixels slightly
    out = im.copy()
    opx = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            # Check if on silhouette boundary
            is_edge = False
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if not (0 <= nx < w and 0 <= ny < h) or px[nx, ny][3] == 0:
                    is_edge = True
                    break
            if is_edge:
                lum = 0.299 * r + 0.587 * g + 0.114 * b
                # Clean any slight magenta tint on edges
                if min(r, b) > g + 16:
                    spill = min(r, b) - g
                    r = max(0, r - int(spill * 0.75))
                    b = max(0, b - int(spill * 0.75))
                if lum > 110:
                    # Selective ink darken so character separates cleanly on dark inn floor
                    opx[x, y] = (int(r * 0.42), int(g * 0.38), int(b * 0.46), 255)
                else:
                    opx[x, y] = (r, g, b, 255)
    return out


def normalize_npc(crop, target_h, bg_rgb):
    cw, ch = crop.size
    scale = target_h / float(ch)
    nw = max(1, min(CELL_W - 6, round(cw * scale)))
    nh = max(1, min(CELL_H - 8, round(ch * scale)))

    # Premultiplied-free RGB fill before LANCZOS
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
            if apx[x, y] >= 104:
                r, g, b = rpx[x, y]
                if min(r, b) > g + 26:
                    spill = min(r, b) - g
                    r = max(0, r - int(spill * 0.8))
                    b = max(0, b - int(spill * 0.8))
                spx[x, y] = (r, g, b, 255)

    despeckle(small, min_cluster=3)
    small = tighten_outline(small)
    bb = small.getbbox()
    if bb:
        small = small.crop(bb)
    nw, nh = small.size

    # Center horizontally using feet/body core (bottom 45% center of mass so asymmetric held tools don't pull character off-center)
    spx = small.load()
    xs = [x for y in range(int(nh * 0.50), nh) for x in range(nw) if spx[x, y][3] > 0]
    com_x = round(sum(xs) / len(xs)) if xs else nw // 2
    ox = max(3, min(CELL_W - nw - 3, ANCHOR_X - com_x))
    oy = max(4, min(CELL_H - nh - 3, ANCHOR_Y - nh + 1))

    cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    cell.paste(small, (ox, oy), small)
    return cell, (ox, oy, nw, nh)


def seamless_breathe(cell, waist_y, dy_upper):
    """Shift upper body vertically by dy_upper (-2..+1) seamlessly without waist seam gaps."""
    if dy_upper == 0:
        return cell.copy()
    w, h = cell.size
    src = cell.load()
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dst = out.load()

    # Copy lower body unchanged
    for y in range(waist_y, h):
        for x in range(w):
            dst[x, y] = src[x, y]

    # If shifting upward (dy_upper < 0), fill the exposed rows at waist_y..waist_y-dy_upper-1 by repeating waist row cleanly
    if dy_upper < 0:
        for y in range(waist_y + dy_upper, waist_y):
            if 2 <= y < h - 2:
                for x in range(w):
                    if src[x, waist_y][3] > 0:
                        dst[x, y] = src[x, waist_y]
        # Now stamp upper body shifted up
        for y in range(0, waist_y):
            ny = y + dy_upper
            if 2 <= ny < h - 2:
                for x in range(w):
                    if src[x, y][3] > 0:
                        dst[x, ny] = src[x, y]
    else:
        # Shifting downward (+1): overwrite torso top cleanly
        for y in range(0, waist_y):
            ny = y + dy_upper
            if 2 <= ny < h - 2:
                for x in range(w):
                    if src[x, y][3] > 0:
                        dst[x, ny] = src[x, y]
    return out


def shift_prop_region(cell, box, dx, dy):
    """Smoothly shift a held prop/accent region (e.g. ladle, hammer, duckling, fan) by (dx, dy)."""
    if dx == 0 and dy == 0:
        return cell
    x0, y0, x1, y1 = box
    w, h = cell.size
    out = cell.copy()
    src = cell.load()
    dst = out.load()

    # Only move pixels inside the prop sub-box that are safely outside the core face/body overlap
    saved = []
    for y in range(max(2, y0), min(h - 2, y1)):
        for x in range(max(2, x0), min(w - 2, x1)):
            if src[x, y][3] > 0:
                saved.append((x, y, src[x, y]))
                dst[x, y] = (0, 0, 0, 0)
    for x, y, col in saved:
        nx, ny = x + dx, y + dy
        if 2 <= nx < w - 2 and 2 <= ny < h - 2:
            dst[nx, ny] = col
    return out


def shift_whole(cell, dx, dy):
    """Shift entire sprite safely staying inside [2..W-3, 2..H-3]."""
    w, h = cell.size
    bb = cell.getbbox()
    if not bb:
        return cell.copy()
    # Clamp dx/dy so nothing clips border
    dx = max(2 - bb[0], min((w - 3) - bb[2], dx))
    dy = max(2 - bb[1], min((h - 3) - bb[3], dy))
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.paste(cell, (dx, dy), cell)
    return out


def draw_sparkle(im, cx, cy, col=(255, 236, 138, 255), core=(255, 255, 240, 255)):
    w, h = im.size
    px = im.load()
    pts = [(cx, cy, core), (cx - 1, cy, col), (cx + 1, cy, col), (cx, cy - 1, col), (cx, cy + 1, col)]
    for x, y, c in pts:
        if 2 <= x < w - 2 and 2 <= y < h - 2 and px[x, y][3] == 0:
            px[x, y] = c


def draw_steam(im, cx, cy):
    w, h = im.size
    px = im.load()
    c1 = (240, 244, 252, 255)
    c2 = (196, 206, 224, 255)
    for x, y, c in [(cx, cy, c1), (cx + 1, cy - 1, c1), (cx, cy - 2, c2)]:
        if 2 <= x < w - 2 and 2 <= y < h - 2 and px[x, y][3] == 0:
            px[x, y] = c


def draw_sweat_and_shock(im, head_right_x, head_top_y):
    """Draw cute crisp anime sweat drop + tiny gold shock mark strictly inside safe cell margins."""
    w, h = im.size
    px = im.load()
    # Sweat drop (3x4 teardrop) cleanly beside temple/cheek
    sx = min(w - 5, head_right_x + 1)
    sy = max(6, head_top_y + 9)
    drop = [
        (0, 0, INK),
        (-1, 1, INK), (0, 1, (230, 248, 255, 255)), (1, 1, INK),
        (-1, 2, INK), (0, 2, (98, 198, 242, 255)), (1, 2, INK),
        (0, 3, INK),
    ]
    for dx, dy, c in drop:
        x, y = sx + dx, sy + dy
        if 2 <= x < w - 2 and 2 <= y < h - 2:
            px[x, y] = c

    # Crisp exclamation mark cleanly separated above-right
    ex = max(4, min(w - 5, head_right_x + 3))
    ey = max(3, head_top_y - 2)
    gold = (255, 224, 92, 255)
    hi = (255, 252, 220, 255)
    for dy, c in [(0, hi), (1, gold), (2, gold), (4, hi)]:
        y = ey + dy
        if 2 <= ex < w - 2 and 2 <= y < h - 2 and px[ex, y][3] == 0:
            px[ex, y] = c
            for ox in (-1, 1):
                if 2 <= ex + ox < w - 2 and px[ex + ox, y][3] == 0:
                    px[ex + ox, y] = INK


def build_row_frames(base_cell, bbox_info, prop_frac, prop_mode):
    ox, oy, nw, nh = bbox_info
    waist_y = oy + int(nh * 0.68)
    px0 = ox + int(nw * prop_frac[0])
    py0 = oy + int(nh * prop_frac[1])
    px1 = ox + int(nw * prop_frac[2])
    py1 = oy + int(nh * prop_frac[3])
    pbox = (px0, py0, px1, py1)

    frames = []
    # 6-frame work cycle: smooth breathing + lively character-specific prop accent
    breathe_dys = [0, -1, -1, 0, 0, 0]
    prop_motion = {
        "ladle":  [(0, 0), (0, -1), (0, -1), (0, 0), (0, 0), (0, 0)],
        "hammer": [(0, 0), (0, -1), (0, -1), (0, 0), (0, 0), (0, 0)],
        "duck":   [(0, 0), (0, -1), (0, -1), (0, 0), (0, 0), (0, -1)],
        "map":    [(0, 0), (0, -1), (0, 0),  (0, 0), (0, 0), (0, -1)],
        "fan":    [(0, 0), (-1, 0), (-1, 0), (0, 0), (0, 0), (0, 0)],
    }[prop_mode]

    for i in range(6):
        f = seamless_breathe(base_cell, waist_y, breathe_dys[i])
        pdx, pdy = prop_motion[i]
        # Duckling gently hops above hair; tools stay connected (only top tip shifts 1px max)
        if prop_mode == "duck":
            f = shift_prop_region(f, pbox, pdx, pdy)
        # Subtle atmospheric work pixel accents
        if prop_mode == "ladle" and i in (1, 2):
            draw_steam(f, min(CELL_W - 4, px0 + 3), max(4, py0 - 1 - (i - 1)))
        elif prop_mode == "hammer" and i == 3:
            draw_sparkle(f, min(CELL_W - 4, px1), max(4, py0 + 2))
        elif prop_mode == "map" and i == 2:
            draw_sparkle(f, max(4, px0 + 3), max(4, py0 + 2))
        elif prop_mode == "fan" and i in (1, 2):
            draw_sparkle(f, max(4, px0 - 1), max(4, py0 + 1), col=(255, 224, 180, 255))
        frames.append(f)

    # glad0, glad1: joyful greeting bounce + golden sparkles
    g0 = shift_whole(seamless_breathe(base_cell, waist_y, -1), 0, -2)
    draw_sparkle(g0, max(4, ox - 1), max(4, oy + 2))
    draw_sparkle(g0, min(CELL_W - 5, ox + nw + 1), max(4, oy + 6))

    g1 = shift_whole(base_cell, 0, -3)
    draw_sparkle(g1, max(4, ox + 1), max(4, oy - 1), col=(255, 200, 110, 255))
    draw_sparkle(g1, min(CELL_W - 5, ox + nw), max(4, oy + 1))
    frames.extend([g0, g1])

    # scared (col 8): startled hop + horizontal recoil + cute anime sweat drop & !
    sc = shift_whole(seamless_breathe(base_cell, waist_y, -1), -1, -2)
    bb = sc.getbbox()
    draw_sweat_and_shock(sc, bb[2] if bb else ox + nw, bb[1] if bb else oy)
    frames.append(sc)

    return frames


def main():
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    raw = Image.open(SRC_JPG).convert("RGBA")
    bg_rgb = detect_bg_color(raw)
    print(f"NPC source {raw.size}, detected bg={bg_rgb}")
    keyed = remove_background_and_dehalo(raw, bg_rgb, tol=46.0, chroma_mode=True)
    crops = split_horizontal_views(keyed, expected=5)
    if len(crops) != 5:
        raise SystemExit(f"Expected 5 NPCs, got {len(crops)}")

    # Normalize & quantize each NPC with its own crisp 36-color character palette so duckling yellow,
    # chef sky-blue, keeper leaf-green, scholar indigo, and innkeeper crimson all stay super vibrant!
    base_cells = []
    bboxes = []
    for (nid, target_h, _, _), crop in zip(NPC_SPECS, crops):
        cell, binfo = normalize_npc(crop, target_h, bg_rgb)
        cell = quantize_shared_palette([cell], max_colors=36)[0]
        base_cells.append(cell)
        bboxes.append(binfo)
        print(f"  {nid:6s}: raw={crop.size} -> normalized={binfo}")

    sheet = Image.new("RGBA", (CELL_W * 9, CELL_H * 5), (0, 0, 0, 0))
    for row_idx, ((nid, _, prop_frac, prop_mode), base_cell, binfo) in enumerate(zip(NPC_SPECS, base_cells, bboxes)):
        row_frames = build_row_frames(base_cell, binfo, prop_frac, prop_mode)
        for col_idx, fr in enumerate(row_frames):
            sheet.paste(fr, (col_idx * CELL_W, row_idx * CELL_H))

    sheet.save(OUT_PNG)
    print(f"Wrote {OUT_PNG} ({sheet.size})")

    # Render 3x preview on dark inn floor slate for visual QC
    bg = Image.new("RGBA", (sheet.width * 3, sheet.height * 3), (42, 38, 64, 255))
    z = sheet.resize((sheet.width * 3, sheet.height * 3), Image.NEAREST)
    bg.alpha_composite(z)
    prev_path = PREVIEW_DIR / "new_quan_tro_nguoi_3x.png"
    bg.save(prev_path)
    print(f"Wrote preview {prev_path}")


if __name__ == "__main__":
    main()
