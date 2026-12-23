#!/usr/bin/env python3
"""Build crisp 1x pixel-art Royal Paladin Greatshield sheet for Hiệp Sĩ Khiên Q.

Generates `assets/sprites/hiep-si-aegis-8dir.png` (128x480, 2 cols x 8 rows,
64x60 cells, anchor [32, 57]):
  col 0 = active Royal Greatshield (mirror steel + burnished gold + 8-pt starburst)
  col 1 = full-charge Radiant Aegis (burnished sunlit gold + crisp white starburst)

Preserves 100% of Hiệp Sĩ Khiên's painterly anime-chibi body from
`hiep-si-guard-8dir.png` (col 6), cleanly replacing the small held shield with
an enlarged, grounded, hand-held Royal Greatshield in exact cast pixel art —
ZERO duplicate floating shields, ZERO face overlap, ZERO vector mismatch!
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
GUARD_SHEET = ROOT / "assets" / "sprites" / "hiep-si-guard-8dir.png"
OUT_SHEET = ROOT / "assets" / "sprites" / "hiep-si-aegis-8dir.png"
PREVIEW_OUT = Path("/tmp/hiep_si_aegis_preview.png")

CELL_W, CELL_H = 64, 60
ANCHOR_X, ANCHOR_Y = 32, 57
SRC_W, SRC_H = 56, 48
OX = ANCHOR_X - 28  # +4
OY = ANCHOR_Y - 46  # +11

# Exact Hiệp Sĩ Khiên cast palette (sampled directly from hiep-si-guard-8dir.png)
INK      = (20, 16, 29, 255)      # #14101d cast ink
PURE_W   = (255, 255, 255, 255)   # #ffffff specular star
GOLD_HI  = (255, 248, 214, 255)   # #fff8d6 sunlit gold
GOLD_LT  = (247, 224, 146, 255)   # #f7e092 bright gold
GOLD_MD  = (216, 174, 82, 255)    # #d8ae52 mid gold
GOLD_DK  = (156, 108, 40, 255)    # #9c6c28 antique bronze
GOLD_SH  = (106, 68, 28, 255)     # #6a441c deep bronze groove
STEEL_HI = (240, 246, 255, 255)   # #f0f6ff mirror highlight
STEEL_LT = (186, 200, 223, 255)   # #bac8df bright steel
STEEL_MD = (124, 138, 168, 255)   # #7c8aa8 mid steel
STEEL_DK = (82, 94, 122, 255)     # #525e7a shaded steel
STEEL_SH = (52, 60, 82, 255)      # #343c52 deep backing steel
SKY_GEM  = (166, 236, 255, 255)   # #a6ecff subtle sky-steel gem glint


def put(img: Image.Image, x: int, y: int, col):
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((x, y), col)


def add_ink_outline(layer: Image.Image) -> Image.Image:
    """Add crisp 1px #14101d 4-connected outline around opaque pixels."""
    w, h = layer.size
    out = layer.copy()
    src = layer.load()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 128:
                        dst[x, y] = INK
                        break
    return out


def strip_old_shield(guard_col6: Image.Image, guard_col7: Image.Image,
                     x_min: int, x_max: int, y_min: int, y_max: int) -> Image.Image:
    """Remove old small shield pixels (and their adjacent isolated ink) in a box."""
    clean = guard_col6.copy()
    c6 = guard_col6.load()
    c7 = guard_col7.load()
    dst = clean.load()
    removed = set()
    for y in range(max(0, y_min), min(SRC_H, y_max + 1)):
        for x in range(max(0, x_min), min(SRC_W, x_max + 1)):
            if c6[x, y] != c7[x, y]:
                dst[x, y] = (0, 0, 0, 0)
                removed.add((x, y))
    for y in range(max(0, y_min - 1), min(SRC_H, y_max + 2)):
        for x in range(max(0, x_min - 1), min(SRC_W, x_max + 2)):
            p = dst[x, y]
            if p[3] > 0 and p[0] + p[1] + p[2] < 115:
                near_removed = any((x + dx, y + dy) in removed for dx in (-1, 0, 1) for dy in (-1, 0, 1))
                if near_removed:
                    has_body = False
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < SRC_W and 0 <= ny < SRC_H:
                            np = dst[nx, ny]
                            if np[3] > 0 and np[0] + np[1] + np[2] >= 115:
                                has_body = True
                                break
                    if not has_body:
                        dst[x, y] = (0, 0, 0, 0)
    return clean


def draw_greatshield_front(full: bool = False) -> Image.Image:
    """Broad regal Paladin Greatshield for South view (cx=32, y=33..57 + ink=58).
    Knight's chin ends cleanly at y=32 -> ZERO face overlap!"""
    layer = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    cx = 32

    profile = {
        33: 2,   # sculpted central royal crown peak
        34: 6,   # curved upper arch
        35: 10,  # winged armored shoulders
        36: 11,
        37: 11,
        38: 11,
        39: 11,
        40: 10,
        41: 10,
        42: 10,
        43: 10,
        44: 10,
        45: 9,
        46: 9,
        47: 9,
        48: 8,
        49: 8,
        50: 7,
        51: 7,
        52: 6,
        53: 5,
        54: 4,
        55: 3,
        56: 2,
        57: 1,
    }

    for y, hw in profile.items():
        for x in range(cx - hw, cx + hw + 1):
            dx = x - cx
            dist_edge = hw - abs(dx)
            is_top_rim = (y <= 35) or (y == 36 and abs(dx) >= 6) or (y == 36 and abs(dx) <= 2)
            is_bot_rim = (y >= 54) or (dist_edge <= 1)

            if is_top_rim or is_bot_rim:
                if full:
                    if y <= 34 or (dx == -hw and y <= 46):
                        col = PURE_W
                    elif dx <= 1 and y <= 50:
                        col = GOLD_HI
                    elif y >= 55 or (dx > 0 and dist_edge == 0):
                        col = GOLD_MD
                    else:
                        col = GOLD_LT
                else:
                    if y <= 34 or (y == 35 and dx <= 1) or (dx == -hw and y <= 46):
                        col = GOLD_HI
                    elif dx <= 0 and y <= 48:
                        col = GOLD_LT
                    elif y >= 55 or (dx > 0 and dist_edge == 0):
                        col = GOLD_DK
                    else:
                        col = GOLD_MD
                put(layer, x, y, col)
            elif dist_edge == 2 or (y == 36) or (y == 37 and abs(dx) >= 7) or (y == 53 and abs(dx) <= 4):
                put(layer, x, y, GOLD_DK if full else GOLD_SH)
            else:
                if full:
                    # Rich gilded sunlit plate so the PURE_W starburst pops cleanly!
                    if dx < 0:
                        col = GOLD_HI if (dx <= -3 and y <= 44) else GOLD_LT
                    elif dx == 0:
                        col = GOLD_LT
                    else:
                        col = GOLD_MD if y <= 49 else GOLD_DK
                else:
                    if dx < 0:
                        col = STEEL_HI if (dx <= -3 and y <= 43) else STEEL_LT
                    elif dx == 0:
                        col = STEEL_LT if y <= 46 else STEEL_MD
                    else:
                        col = STEEL_MD if y <= 48 else STEEL_DK
                put(layer, x, y, col)

    # Diagonal bright sheen across upper-left plate
    sheen_col = GOLD_HI if full else STEEL_HI
    for k in range(5):
        put(layer, cx - 6 + k, 41 - k, sheen_col)
        put(layer, cx - 5 + k, 41 - k, sheen_col)

    # Corner gold shoulder rivets + royal crown jewel
    put(layer, cx - 9, 36, PURE_W if full else GOLD_HI)
    put(layer, cx + 9, 36, GOLD_HI if full else GOLD_LT)
    put(layer, cx, 33, PURE_W)
    put(layer, cx - 1, 34, PURE_W if full else GOLD_HI)
    put(layer, cx + 1, 34, GOLD_HI)

    # Gleaming 8-Point Golden Starburst Crest (matches knight's authentic heraldry)
    cy = 44
    star_core = PURE_W
    star_main = PURE_W if full else GOLD_HI
    star_tip  = GOLD_HI if full else GOLD_LT
    star_sh   = GOLD_SH if full else GOLD_DK

    for (sx, sy) in [(1, -5), (1, -4), (1, 5), (1, 6), (5, 1), (6, 1), (-4, 1), (3, 3), (3, -2), (-2, 3)]:
        put(layer, cx + sx, cy + sy, star_sh)
    for dy in range(-5, 7):
        col = star_core if abs(dy) <= 2 else (star_main if abs(dy) <= 4 else star_tip)
        put(layer, cx, cy + dy, col)
    for dx in range(-5, 6):
        col = star_core if abs(dx) <= 2 else (star_main if abs(dx) <= 3 else star_tip)
        put(layer, cx + dx, cy, col)
    for s in (-1, 1):
        for t in (-1, 1):
            put(layer, cx + s * 1, cy + t * 1, star_main)
            put(layer, cx + s * 2, cy + t * 2, star_main)
            put(layer, cx + s * 3, cy + t * 3, star_tip)
    for (dx, dy) in [(0, -1), (0, 1), (-1, 0), (1, 0)]:
        put(layer, cx + dx, cy + dy, PURE_W if full else GOLD_HI)
    put(layer, cx, cy, PURE_W if full else SKY_GEM)

    return add_ink_outline(layer)


def draw_greatshield_se(full: bool = False) -> Image.Image:
    """3/4 Angled Royal Greatshield for SE view (attached directly to knight's forearm)."""
    layer = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    face = {
        32: (39, 42),  # sculpted crown peak
        33: (36, 45),  # curved upper arch
        34: (33, 48),  # shoulder flare
        35: (32, 49),
        36: (32, 49),
        37: (32, 49),
        38: (32, 49),
        39: (32, 49),
        40: (32, 48),
        41: (32, 48),
        42: (33, 48),
        43: (33, 48),
        44: (33, 47),
        45: (33, 47),
        46: (34, 47),
        47: (34, 46),
        48: (35, 46),
        49: (35, 45),
        50: (36, 45),
        51: (36, 44),
        52: (37, 44),
        53: (37, 43),
        54: (38, 43),
        55: (39, 42),
        56: (40, 42),
        57: (41, 41),
    }

    # 1. Beveled dark-steel side depth slab hugging the knight's forearm
    for y, (lx, rx) in face.items():
        if 35 <= y <= 55:
            put(layer, lx - 2, y, STEEL_SH)
            put(layer, lx - 1, y, STEEL_DK if y < 48 else STEEL_SH)

    # 2. Front sculpted Royal Gold rim + Mirror Steel / Gilded plate
    for y, (lx, rx) in face.items():
        mid = (lx + rx) // 2 + 1
        for x in range(lx, rx + 1):
            d_l = x - lx
            d_r = rx - x
            is_rim = (y <= 34) or (y >= 54) or (d_l <= 1) or (d_r <= 1)
            is_groove = (not is_rim) and ((y == 35) or (d_l == 2) or (d_r == 2) or (y == 53))
            if is_rim:
                if full:
                    col = PURE_W if (y <= 33 or d_l == 0) else (GOLD_HI if x <= mid else GOLD_LT)
                else:
                    if y <= 33 or (y == 34 and d_l <= 5) or (d_l == 0 and y <= 46):
                        col = GOLD_HI
                    elif d_l == 1 or y == 34:
                        col = GOLD_LT
                    elif d_r == 0 or y >= 55:
                        col = GOLD_DK
                    else:
                        col = GOLD_MD
                put(layer, x, y, col)
            elif is_groove:
                put(layer, x, y, GOLD_DK if full else GOLD_SH)
            else:
                if full:
                    col = GOLD_HI if (x < mid and y <= 44) else (GOLD_LT if x <= mid else GOLD_MD)
                else:
                    if x < mid:
                        col = STEEL_HI if (y <= 42 and x <= mid - 2) else STEEL_LT
                    elif x == mid:
                        col = STEEL_LT if y <= 46 else STEEL_MD
                    else:
                        col = STEEL_MD if y <= 47 else STEEL_DK
                put(layer, x, y, col)

    put(layer, 40, 32, PURE_W)
    put(layer, 41, 32, PURE_W if full else GOLD_HI)
    put(layer, 34, 34, PURE_W if full else GOLD_HI)
    put(layer, 47, 34, GOLD_HI if full else GOLD_LT)

    sx, sy = 41, 43
    star_main = PURE_W if full else GOLD_HI
    star_tip  = GOLD_HI if full else GOLD_LT
    star_sh   = GOLD_SH if full else GOLD_DK
    for (dx, dy) in [(1, -4), (1, 5), (4, 1), (-3, 1), (2, 3)]:
        put(layer, sx + dx, sy + dy, star_sh)
    for dy in range(-5, 6):
        put(layer, sx, sy + dy, PURE_W if abs(dy) <= 2 else (star_main if abs(dy) <= 3 else star_tip))
    for dx in range(-4, 5):
        put(layer, sx + dx, sy, PURE_W if abs(dx) <= 1 else (star_main if abs(dx) <= 2 else star_tip))
    for (dx, dy) in [(-1,-1),(1,-1),(-1,1),(1,1),(-2,-2),(2,-2),(-2,2),(2,2),(-3,-3),(2,-3),(-3,3),(2,3)]:
        col = star_main if max(abs(dx), abs(dy)) <= 2 else star_tip
        put(layer, sx + dx, sy + dy, col)
    put(layer, sx, sy, PURE_W if full else SKY_GEM)

    return add_ink_outline(layer)


def draw_greatshield_east(full: bool = False) -> Image.Image:
    """Side-profile Royal Tower Greatshield for East view.
    Locks directly onto knight's extended armored gauntlet at x=36 (ZERO floating gap!),
    top sits cleanly at y=31 (leaving his chin & profile 100% clear!), grounded at y=57!"""
    layer = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    rows = {
        31: (40, 42, 44),  # sculpted royal top peak (clear of knight's chin!)
        32: (37, 40, 46),
        33: (36, 39, 48),  # upper shoulder arch
        34: (36, 39, 49),
        35: (36, 39, 49),
        36: (36, 39, 49),
        37: (36, 39, 49),
        38: (36, 39, 49),
        39: (36, 39, 50),  # proud convex center bow
        40: (36, 39, 50),
        41: (36, 39, 50),
        42: (36, 39, 50),
        43: (36, 39, 50),
        44: (36, 39, 49),
        45: (36, 39, 49),
        46: (36, 39, 49),
        47: (37, 39, 48),
        48: (37, 39, 48),
        49: (37, 40, 48),
        50: (38, 40, 47),
        51: (38, 40, 47),
        52: (39, 41, 46),
        53: (39, 41, 46),
        54: (40, 42, 45),
        55: (40, 42, 45),
        56: (41, 42, 44),
        57: (42, 43, 43),  # grounded armored bottom pike
    }

    for y, (bx, rx, fx) in rows.items():
        for x in range(bx, fx + 1):
            is_top_gold = (y <= 33)
            is_bot_gold = (y >= 54)
            is_prow_gold = (x >= fx - 1)
            is_back = (x < rx)

            if is_top_gold or is_bot_gold or is_prow_gold:
                if is_back and not is_top_gold and not is_bot_gold:
                    put(layer, x, y, STEEL_SH)
                else:
                    if full:
                        col = PURE_W if (y <= 32 or (x == fx and y <= 46)) else (GOLD_HI if y <= 52 else GOLD_MD)
                    else:
                        if y <= 32 or (x == fx and y <= 44):
                            col = GOLD_HI
                        elif y <= 33 or (x == fx - 1 and y <= 48) or (x == fx):
                            col = GOLD_LT
                        elif y >= 55:
                            col = GOLD_DK
                        else:
                            col = GOLD_MD
                    put(layer, x, y, col)
            elif is_back:
                if x == bx:
                    put(layer, x, y, STEEL_SH)
                elif x == bx + 1:
                    put(layer, x, y, STEEL_DK)
                else:
                    put(layer, x, y, GOLD_DK if full else GOLD_SH)
            else:
                if x == rx:
                    put(layer, x, y, GOLD_DK if full else GOLD_SH)
                elif full:
                    # Rich sunlit-gold armor plate so the bright white starburst pops!
                    col = GOLD_HI if (y <= 40 and x >= rx + 2) else (GOLD_LT if y <= 48 else GOLD_MD)
                    put(layer, x, y, col)
                else:
                    if y <= 39:
                        col = STEEL_HI if x >= rx + 2 else STEEL_LT
                    elif y <= 47:
                        col = STEEL_LT if x >= rx + 3 else STEEL_MD
                    else:
                        col = STEEL_MD if x >= rx + 3 else STEEL_DK
                    put(layer, x, y, col)

    # Sculpted golden side-profile starburst crest & protruding central boss
    cy = 42
    star_sh = GOLD_SH if full else GOLD_DK
    for (dx, dy) in [(1, -4), (1, 5), (3, 1)]:
        put(layer, 45 + dx, cy + dy, star_sh)
    for dy in range(-5, 6):
        col = PURE_W if abs(dy) <= 2 else (PURE_W if full else GOLD_HI if abs(dy) <= 3 else GOLD_LT)
        put(layer, 45, cy + dy, col)
    for dx in range(-3, 4):
        col = PURE_W if abs(dx) <= 1 else (PURE_W if full else GOLD_LT)
        put(layer, 45 + dx, cy, col)
    for (dx, dy) in [(-2,-2),(-1,-1),(1,-1),(2,-2),(-2,2),(-1,1),(1,1),(2,2)]:
        put(layer, 45 + dx, cy + dy, PURE_W if full else GOLD_HI)
    put(layer, 46, cy, PURE_W if full else SKY_GEM)
    put(layer, 49, cy, PURE_W)
    put(layer, 50, cy, PURE_W)
    put(layer, 50, cy - 1, PURE_W if full else GOLD_HI)
    put(layer, 50, cy + 1, GOLD_HI if full else GOLD_LT)

    put(layer, 42, 31, PURE_W)
    put(layer, 44, 32, PURE_W if full else GOLD_HI)

    return add_ink_outline(layer)


def draw_greatshield_ne(full: bool = False) -> Image.Image:
    """3/4 Rear Greatshield for NE view — drawn BEHIND knight's body/cape,
    projecting heroically past his right shoulder & gauntleted arm!"""
    layer = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    rows = {
        26: (40, 46),
        27: (37, 49),
        28: (35, 51),
        29: (34, 52),
        30: (34, 52),
        31: (34, 52),
        32: (34, 52),
        33: (34, 52),
        34: (34, 51),
        35: (34, 51),
        36: (35, 51),
        37: (35, 50),
        38: (35, 50),
        39: (36, 49),
        40: (36, 49),
        41: (37, 48),
        42: (37, 48),
        43: (38, 47),
        44: (38, 47),
        45: (39, 46),
        46: (40, 45),
        47: (41, 44),
        48: (42, 43),
    }
    for y, (lx, rx) in rows.items():
        mid = (lx + rx) // 2
        for x in range(lx, rx + 1):
            is_rim = (y <= 28) or (y >= 46) or (x <= lx + 1) or (x >= rx - 1)
            is_groove = (not is_rim) and ((y == 29) or (x == rx - 2))
            if is_rim:
                if full:
                    col = PURE_W if (y <= 27 or x == rx) else (GOLD_HI if y < 44 else GOLD_LT)
                else:
                    if y <= 27 or x == rx:
                        col = GOLD_HI
                    elif y == 28 or x == rx - 1:
                        col = GOLD_LT
                    else:
                        col = GOLD_MD if y < 42 else GOLD_DK
                put(layer, x, y, col)
            elif is_groove:
                put(layer, x, y, GOLD_DK if full else GOLD_SH)
            else:
                # Smooth dark-steel inner plate with subtle vertical spine rib (clean, no zebra bands!)
                if full:
                    col = GOLD_HI if x == mid else (GOLD_LT if y < 38 else GOLD_MD)
                else:
                    if x == mid:
                        col = STEEL_MD if y < 40 else STEEL_DK
                    elif x > mid:
                        col = STEEL_DK if y < 39 else STEEL_SH
                    else:
                        col = STEEL_SH
                put(layer, x, y, col)
    put(layer, 43, 26, PURE_W)
    put(layer, 51, 29, PURE_W if full else GOLD_HI)
    return add_ink_outline(layer)


def draw_greatshield_north(full: bool = False) -> Image.Image:
    """Rear Greatshield for North view — drawn BEHIND knight's cape/head,
    its broad golden-winged steel shoulders framing both sides heroically!"""
    layer = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    cx = 32
    rows = {
        24: 11,
        25: 13,
        26: 14,
        27: 14,
        28: 14,
        29: 14,
        30: 14,
        31: 14,
        32: 14,
        33: 13,
        34: 13,
        35: 13,
        36: 13,
        37: 12,
        38: 12,
        39: 12,
        40: 11,
        41: 11,
        42: 10,
        43: 9,
        44: 8,
        45: 7,
    }
    for y, hw in rows.items():
        for x in range(cx - hw, cx + hw + 1):
            dist_edge = hw - abs(x - cx)
            is_rim = (y <= 26) or (y >= 44) or (dist_edge <= 1)
            if is_rim:
                if full:
                    col = PURE_W if (y <= 25 or dist_edge == 0) else GOLD_HI
                else:
                    if y == 24 or (y == 25 and dist_edge <= 2):
                        col = GOLD_HI
                    elif y <= 26 or dist_edge == 0:
                        col = GOLD_LT
                    else:
                        col = GOLD_MD if y < 38 else GOLD_DK
                put(layer, x, y, col)
            elif dist_edge == 2 or y == 27:
                put(layer, x, y, GOLD_DK if full else GOLD_SH)
            else:
                if full:
                    col = GOLD_LT if y < 36 else GOLD_MD
                else:
                    col = STEEL_MD if y < 33 else STEEL_DK if y < 40 else STEEL_SH
                put(layer, x, y, col)
    for s in (-1, 1):
        put(layer, cx + s * 11, 24, PURE_W)
        put(layer, cx + s * 13, 25, PURE_W if full else GOLD_HI)
        put(layer, cx + s * 14, 26, GOLD_HI if full else GOLD_LT)
    return add_ink_outline(layer)


def main():
    g = Image.open(GUARD_SHEET).convert("RGBA")
    out = Image.new("RGBA", (CELL_W * 2, CELL_H * 8), (0, 0, 0, 0))

    def get_guard_base(row: int, strip_box=None) -> Image.Image:
        c6 = g.crop((6 * SRC_W, row * SRC_H, 7 * SRC_W, (row + 1) * SRC_H))
        c7 = g.crop((7 * SRC_W, row * SRC_H, 8 * SRC_W, (row + 1) * SRC_H))
        if strip_box is not None:
            c6 = strip_old_shield(c6, c7, *strip_box)
        cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        cell.alpha_composite(c6, (OX, OY))
        return cell

    for col_idx, full in enumerate([False, True]):
        # Row 0: N (shield behind knight)
        body_n = get_guard_base(0, strip_box=(19, 37, 19, 22))
        sh_n = draw_greatshield_north(full)
        cell_n = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        cell_n.alpha_composite(sh_n)
        cell_n.alpha_composite(body_n)
        out.paste(cell_n, (col_idx * CELL_W, 0 * CELL_H))

        # Row 1: NE (shield behind knight, peeking forward-right)
        body_ne = get_guard_base(1, strip_box=(36, 42, 22, 32))
        sh_ne = draw_greatshield_ne(full)
        cell_ne = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        cell_ne.alpha_composite(sh_ne)
        cell_ne.alpha_composite(body_ne)
        out.paste(cell_ne, (col_idx * CELL_W, 1 * CELL_H))

        # Row 2: E (tower greatshield locked onto gauntlet, replacing old small shield)
        body_e = get_guard_base(2, strip_box=(32, 43, 23, 43))
        sh_e = draw_greatshield_east(full)
        cell_e = body_e.copy()
        cell_e.alpha_composite(sh_e)
        out.paste(cell_e, (col_idx * CELL_W, 2 * CELL_H))

        # Row 3: SE (3/4 greatshield locked onto forearm)
        body_se = get_guard_base(3, strip_box=(26, 41, 24, 44))
        sh_se = draw_greatshield_se(full)
        cell_se = body_se.copy()
        cell_se.alpha_composite(sh_se)
        out.paste(cell_se, (col_idx * CELL_W, 3 * CELL_H))

        # Row 4: S (broad royal greatshield across lower torso, face 100% clear)
        body_s = get_guard_base(4, strip_box=(20, 36, 24, 44))
        sh_s = draw_greatshield_front(full)
        cell_s = body_s.copy()
        cell_s.alpha_composite(sh_s)
        out.paste(cell_s, (col_idx * CELL_W, 4 * CELL_H))

        # Row 5: SW (exact mirror of SE)
        body_sw = get_guard_base(5, strip_box=(15, 30, 24, 44))
        sh_sw = sh_se.transpose(Image.FLIP_LEFT_RIGHT)
        cell_sw = body_sw.copy()
        cell_sw.alpha_composite(sh_sw)
        out.paste(cell_sw, (col_idx * CELL_W, 5 * CELL_H))

        # Row 6: W (exact mirror of E)
        body_w = get_guard_base(6, strip_box=(13, 24, 23, 43))
        sh_w = sh_e.transpose(Image.FLIP_LEFT_RIGHT)
        cell_w = body_w.copy()
        cell_w.alpha_composite(sh_w)
        out.paste(cell_w, (col_idx * CELL_W, 6 * CELL_H))

        # Row 7: NW (exact mirror of NE)
        body_nw = get_guard_base(7, strip_box=(14, 20, 22, 32))
        sh_nw = sh_ne.transpose(Image.FLIP_LEFT_RIGHT)
        cell_nw = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        cell_nw.alpha_composite(sh_nw)
        cell_nw.alpha_composite(body_nw)
        out.paste(cell_nw, (col_idx * CELL_W, 7 * CELL_H))

    out.save(OUT_SHEET)
    print(f"Saved {OUT_SHEET} ({out.size})")

    scale = 4
    prev = Image.new("RGBA", (CELL_W * 8 * scale, CELL_H * 2 * scale), (42, 38, 64, 255))
    for r in range(8):
        for c_idx in range(2):
            cell = out.crop((c_idx * CELL_W, r * CELL_H, (c_idx + 1) * CELL_W, (r + 1) * CELL_H))
            big = cell.resize((CELL_W * scale, CELL_H * scale), Image.NEAREST)
            prev.alpha_composite(big, (r * CELL_W * scale, c_idx * CELL_H * scale))
    prev.save(PREVIEW_OUT)
    print(f"Saved preview {PREVIEW_OUT} ({prev.size})")


if __name__ == "__main__":
    main()
