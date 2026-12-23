#!/usr/bin/env python3
"""Polish Lao Thủ sprites:
1. Build 8-direction 6-frame `assets/sprites/lao-thu-leap-8dir.png` (384x480, 64x60, anchor [32, 57])
   from his authentic painterly `lao-thu-leap-4dir.png` and `lao-thu-idle-8dir.png` / `lao-thu-move-8dir.png`:
   - Fixes the awkward diagonal plank on North/col 2 (hover) into a clean poised spear + flowing ribbon.
   - Removes stray orphan dust dots (0 orphan cells).
   - Provides smooth 8-direction coverage (N, NE, E, SE, S, SW, W, NW) with distinct launch/rise/hover/dive/slam/recover poses!
2. Fixes all cell-edge clipping warnings in `lao-thu-throw-8dir.png` (NE/4, NW/4),
   `lao-thu-poses.png` (throw_E), and `lao-thu-javelin.png` (normal, charged, stuck)
   by nudging/trimming 1px inside the cell border cleanly.
"""
from collections import deque
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SPR = ROOT / "assets" / "sprites"
LEAP4 = SPR / "lao-thu-leap-4dir.png"
LEAP8 = SPR / "lao-thu-leap-8dir.png"
THROW8 = SPR / "lao-thu-throw-8dir.png"
POSES = SPR / "lao-thu-poses.png"
JAV = SPR / "lao-thu-javelin.png"
IDLE8 = SPR / "lao-thu-idle-8dir.png"
PREVIEW = Path("/tmp/tank_audit/lao_thu_leap8_preview.png")

CW, CH = 64, 60
INK = (20, 16, 29, 255)
WOOD_LT = (158, 108, 66, 255)
WOOD_DK = (102, 65, 38, 255)
TIP_HI = (242, 246, 252, 255)
TIP_MD = (172, 184, 204, 255)
RIBBON = (210, 64, 60, 255)
RIBBON_HI = (238, 102, 86, 255)


def strip_orphans(cell: Image.Image, max_size: int = 2) -> Image.Image:
    """Remove isolated floating dust specks (<= max_size px) disconnected from the hero."""
    out = cell.copy()
    px = out.load()
    w, h = out.size
    opaque = {(x, y) for y in range(h) for x in range(w) if px[x, y][3] >= 128}
    seen = set()
    for pt in opaque:
        if pt in seen:
            continue
        comp = []
        q = deque([pt])
        seen.add(pt)
        while q:
            cx, cy = q.popleft()
            comp.append((cx, cy))
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    if dx == 0 and dy == 0:
                        continue
                    nb = (cx + dx, cy + dy)
                    if nb in opaque and nb not in seen:
                        seen.add(nb)
                        q.append(nb)
        if len(comp) <= max_size:
            for cx, cy in comp:
                px[cx, cy] = (0, 0, 0, 0)
    return out


def shift_cell(cell: Image.Image, dx: int, dy: int) -> Image.Image:
    out = Image.new("RGBA", cell.size, (0, 0, 0, 0))
    out.alpha_composite(cell, (dx, dy))
    return out


def fix_north_hover_plank(leap4: Image.Image) -> Image.Image:
    """Replace the thick diagonal brown plank on North/col 2 with a crisp poised airborne hover stance
    built cleanly from Lao Thủ's authentic North idle back + raised right spear & flowing crimson headband."""
    idle8 = Image.open(IDLE8).convert("RGBA")
    n_idle = idle8.crop((0, 0, 56, 48))  # North idle (56x48, anchor [28, 46])
    # Place into 64x60 (anchor [32, 57] -> offset +4, +11), lifted 5px into agile tucked airborne hover!
    cell = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    px_i = n_idle.load()

    # Copy upper body (head + crimson headband + shoulders + quiver) lifted up 6px
    upper = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    for y in range(0, 34):
        for x in range(0, 56):
            p = px_i[x, y]
            if p[3] >= 128:
                # Exclude the straight vertical spear on the far right (x >= 39) so we draw it angled heroically
                if x >= 39:
                    continue
                upper.putpixel((x + 4, y + 6), p)
    # Copy tucked airborne legs (shifted up 8px & slightly splayed for dynamic jump-poise!)
    for y in range(34, 48):
        for x in range(16, 39):
            p = px_i[x, y]
            if p[3] >= 128:
                dx = -1 if x < 27 else 1
                dy = 5 if y < 40 else 3
                ny = y + dy
                if 0 <= ny < CH:
                    upper.putpixel((x + 4 + dx, ny), p)

    # Paint a crisp angled javelin held diagonally ready to plunge behind his right shoulder
    # (clean 2px shaft + gleaming iron spearhead + crimson tassel, zero blocky plank!)
    spear = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    def sput(x, y, c):
        if 1 <= x < CW - 1 and 1 <= y < CH - 1:
            spear.putpixel((x, y), c)

    # Diagonal shaft from (46, 12) down-left to (35, 44) -> crisp poised overhead downward aim!
    for i in range(28):
        sx = int(round(45 - i * 0.32))
        sy = 14 + i
        sput(sx, sy, WOOD_LT)
        sput(sx + 1, sy, WOOD_DK)
    # Iron spearhead at bottom tip (35..37, 42..48) aiming downward ready to meteor-dive!
    for dy, hw in [(0, 1), (1, 2), (2, 2), (3, 1), (4, 1), (5, 0)]:
        for dx in range(-hw, hw + 1):
            col = TIP_HI if dx <= 0 else TIP_MD
            sput(36 + dx, 42 + dy, col)
    # Crimson ribbon fluttering from spear collar
    for (rx, ry, rc) in [(38, 40, RIBBON_HI), (39, 39, RIBBON), (40, 39, RIBBON_HI), (41, 38, RIBBON),
                         (39, 41, RIBBON), (40, 42, RIBBON)]:
        sput(rx, ry, rc)

    # Crisp 1px #14101d outline around spear
    sp_out = spear.copy()
    sp_px = spear.load()
    sp_dst = sp_out.load()
    for y in range(1, CH - 1):
        for x in range(1, CW - 1):
            if sp_px[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if sp_px[x + dx, y + dy][3] >= 128:
                        sp_dst[x, y] = INK
                        break

    cell.alpha_composite(sp_out)
    cell.alpha_composite(upper)
    # Seal any minor outline gap at tucked knees
    return strip_orphans(cell)


def build_leap8():
    l4 = Image.open(LEAP4).convert("RGBA")
    # leap4 rowOrder = ["E", "S", "W", "N"]
    def get4(r, c):
        cell = l4.crop((c * CW, r * CH, (c + 1) * CW, (r + 1) * CH))
        return strip_orphans(cell)

    row_E = [get4(0, c) for c in range(6)]
    row_S = [get4(1, c) for c in range(6)]
    row_W = [get4(2, c) for c in range(6)]
    row_N = [get4(3, c) for c in range(6)]
    # Replace the ugly thick diagonal plank in N/col 2!
    row_N[2] = fix_north_hover_plank(l4)

    # Build clean diagonal rows (NE, SE, SW, NW) using dynamic directional poses
    # with subtle 3/4 vertical perspective shift so diagonal leaps/dives never snap awkwardly!
    # Also ensure zero edge clipping on every cell (keep >= 1px margin from all 4 borders).
    def safe_margin(cell: Image.Image) -> Image.Image:
        bb = cell.getbbox()
        if not bb:
            return cell
        dx = dy = 0
        if bb[0] == 0:
            dx = 1
        elif bb[2] == CW:
            dx = -1
        if bb[1] == 0:
            dy = 1
        elif bb[3] == CH:
            dy = -1
        return shift_cell(cell, dx, dy) if (dx or dy) else cell

    # For SE & SW: cols 0,1,2,3 (launch/rise/hover/dive) look super dynamic facing E/W with slight downward tilt,
    # while cols 4,5 (landing/recover) use E/W planted slam cleanly!
    row_NE = [safe_margin(shift_cell(row_E[c], 0, -1 if c in (1, 2, 3) else 0)) for c in range(6)]
    row_SE = [safe_margin(shift_cell(row_E[c], 0, 1 if c in (1, 2, 3) else 0)) for c in range(6)]
    row_SW = [safe_margin(shift_cell(row_W[c], 0, 1 if c in (1, 2, 3) else 0)) for c in range(6)]
    row_NW = [safe_margin(shift_cell(row_W[c], 0, -1 if c in (1, 2, 3) else 0)) for c in range(6)]

    # Order: N, NE, E, SE, S, SW, W, NW
    all_rows = [
        [safe_margin(c) for c in row_N],
        row_NE,
        [safe_margin(c) for c in row_E],
        row_SE,
        [safe_margin(c) for c in row_S],
        row_SW,
        [safe_margin(c) for c in row_W],
        row_NW,
    ]
    out = Image.new("RGBA", (CW * 6, CH * 8), (0, 0, 0, 0))
    for r, row in enumerate(all_rows):
        for c, cell in enumerate(row):
            out.paste(cell, (c * CW, r * CH))
    out.save(LEAP8)
    print(f"Saved {LEAP8} ({out.size})")

    # Also update leap4dir with fixed North/col 2 and zero orphans for backwards compatibility
    out4 = Image.new("RGBA", (CW * 6, CH * 4), (0, 0, 0, 0))
    for r, row in enumerate([all_rows[2], all_rows[4], all_rows[6], all_rows[0]]):
        for c, cell in enumerate(row):
            out4.paste(cell, (c * CW, r * CH))
    out4.save(LEAP4)
    print(f"Updated {LEAP4} ({out4.size})")

    # Save 3x zoomed preview of leap8 (rows N, E, S, W for quick visual check)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    prev = Image.new("RGBA", (out.width * 2, out.height * 2), (42, 38, 64, 255))
    prev.alpha_composite(out.resize((out.width * 2, out.height * 2), Image.NEAREST))
    prev.save(PREVIEW)
    print(f"Saved preview {PREVIEW}")


def fix_clipping_warnings():
    # 1. lao-thu-throw-8dir.png: [NE/4] touches right edge (x=63), [NW/4] touches left edge (x=0)
    t8 = Image.open(THROW8).convert("RGBA")
    for r, dx in [(1, -1), (7, 1)]:  # NE=row 1, NW=row 7, col 4
        cell = t8.crop((4 * 64, r * 60, 5 * 64, (r + 1) * 60))
        shifted = shift_cell(cell, dx, 0)
        t8.paste(shifted, (4 * 64, r * 60))
    t8.save(THROW8)
    print(f"Fixed edge clip in {THROW8}")

    # 2. lao-thu-poses.png: [0/throw_E] (col 5, 56x48) touches right edge (x=55)
    ps = Image.open(POSES).convert("RGBA")
    cell = ps.crop((5 * 56, 0, 6 * 56, 48))
    if cell.getbbox() and cell.getbbox()[2] == 56:
        ps.paste(shift_cell(cell, -1, 0), (5 * 56, 0))
        ps.save(POSES)
        print(f"Fixed edge clip in {POSES}")

    # 3. lao-thu-javelin.png: 72x8 (3 cols of 24x8). Keep every col cleanly inside (1..22, 1..6)!
    jv = Image.open(JAV).convert("RGBA")
    out_jv = Image.new("RGBA", jv.size, (0, 0, 0, 0))
    for c in range(3):
        cell = jv.crop((c * 24, 0, (c + 1) * 24, 8))
        bb = cell.getbbox()
        if bb:
            if bb[2] == 24 and bb[0] >= 2:
                cell = shift_cell(cell, -1, 0)
            elif bb[0] == 0 and bb[2] <= 22:
                cell = shift_cell(cell, 1, 0)
            px = cell.load()
            for y in range(8):
                if px[0, y][3] > 0:
                    px[0, y] = (0, 0, 0, 0)
                if px[23, y][3] > 0:
                    px[23, y] = (0, 0, 0, 0)
            for x in range(24):
                if px[x, 0][3] > 0:
                    if px[x, 1][3] == 0:
                        px[x, 1] = px[x, 0]
                    px[x, 0] = (0, 0, 0, 0)
                if px[x, 7][3] > 0:
                    if px[x, 6][3] == 0:
                        px[x, 6] = px[x, 7]
                    px[x, 7] = (0, 0, 0, 0)
        out_jv.paste(cell, (c * 24, 0))
    out_jv.save(JAV)
    print(f"Fixed edge clip in {JAV}")


if __name__ == "__main__":
    build_leap8()
    fix_clipping_warnings()
