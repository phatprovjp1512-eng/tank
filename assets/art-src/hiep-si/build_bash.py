#!/usr/bin/env python3
"""Rebuild Hiệp Sĩ Khiên's Q Detonation Slam (`hiep-si-bash-8dir.png`) as a crisp
3-frame x 8-direction (192x480, 64x60, anchor [32, 57]) Royal Paladin Greatshield Slam
using our upgraded `hiep-si-aegis-8dir.png` Greatshield (ZERO old flat white shield!).

  col 0 = golden surge crouch (body drops +1px, shield coils back slightly with bright gold surge)
  col 1 = explosive forward Greatshield detonation thrust (lunges +3px along aim dir + crisp pixel burst sparks!)
  col 2 = braced recovery follow-through (+1px planted stance, shield settling back to steel-gold)

Also cleans the 5 stray orphan pixels in `hiep-si-move-8dir.png` and `hiep-si-guard-8dir.png`.
"""
from collections import deque
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SPR = ROOT / "assets" / "sprites"
AEGIS = SPR / "hiep-si-aegis-8dir.png"
BASH = SPR / "hiep-si-bash-8dir.png"
MOVE = SPR / "hiep-si-move-8dir.png"
GUARD = SPR / "hiep-si-guard-8dir.png"
PREVIEW = Path("/tmp/tank_audit/hiep_si_bash_preview.png")

CW, CH = 64, 60
INK = (20, 16, 29, 255)
PURE_W = (255, 255, 255, 255)
GOLD_HI = (255, 248, 214, 255)
GOLD_LT = (247, 224, 146, 255)
GOLD_MD = (216, 174, 82, 255)

# Unit direction vectors for N, NE, E, SE, S, SW, W, NW
DIRS = [
    (0, -1),   # N
    (1, -1),   # NE
    (1, 0),    # E
    (1, 1),    # SE
    (0, 1),    # S
    (-1, 1),   # SW
    (-1, 0),   # W
    (-1, -1),  # NW
]


def shift_safe(cell: Image.Image, dx: int, dy: int) -> Image.Image:
    out = Image.new("RGBA", cell.size, (0, 0, 0, 0))
    out.alpha_composite(cell, (dx, dy))
    # Ensure 1px safety border
    bb = out.getbbox()
    if bb:
        nx = 1 if bb[0] == 0 else (-1 if bb[2] == cell.width else 0)
        ny = 1 if bb[1] == 0 else (-1 if bb[3] == cell.height else 0)
        if nx or ny:
            fixed = Image.new("RGBA", cell.size, (0, 0, 0, 0))
            fixed.alpha_composite(out, (nx, ny))
            return fixed
    return out


def draw_impact_arc(layer: Image.Image, row: int):
    """Add crisp 1x pixel-art golden shock-crescent & 4-point star right ahead of Greatshield thrust!"""
    dx, dy = DIRS[row]
    # Anchor impact burst right in front of the Greatshield's leading face
    cx = 32 + dx * 18
    cy = 42 + dy * 10
    if row == 0:  # N: bursts cleanly above winged shoulders
        cx, cy = 32, 17
    elif row in (1, 7):  # NE / NW: bursts cleanly past outer golden rim
        cx, cy = 32 + dx * 23, 27
    elif row == 4:  # S: bursts right beneath pointed bottom arch
        cx, cy = 32, 54

    def put(x, y, c):
        if 2 <= x < CW - 2 and 2 <= y < CH - 2:
            layer.putpixel((x, y), c)

    # Crisp curved 3-tone golden pixel shock-arc (connected cluster, ZERO orphan 1px dots!)
    if dx != 0 and dy == 0:  # E / W
        for oy in range(-9, 10):
            curve = -int(round((oy * oy) / 22.0)) * dx
            bx = cx + curve
            by = cy + oy
            put(bx, by, PURE_W if abs(oy) <= 3 else (GOLD_HI if abs(oy) <= 6 else GOLD_LT))
            put(bx - dx, by, GOLD_HI if abs(oy) <= 4 else GOLD_MD)
    elif dy != 0 and dx == 0:  # N / S
        for ox in range(-11, 12):
            curve = -int(round((ox * ox) / 28.0)) * dy
            bx = cx + ox
            by = cy + curve
            put(bx, by, PURE_W if abs(ox) <= 4 else (GOLD_HI if abs(ox) <= 8 else GOLD_LT))
            put(bx, by - dy, GOLD_HI if abs(ox) <= 5 else GOLD_MD)
    else:  # Diagonals NE / SE / SW / NW
        for s in range(-7, 8):
            # Perpendicular vector to (dx, dy) is (-dy, dx)
            px_ = -dy
            py_ = dx
            back = -int(round((s * s) / 16.0))
            bx = cx + int(round(px_ * s * 0.85)) + dx * back
            by = cy + int(round(py_ * s * 0.72)) + dy * back
            put(bx, by, PURE_W if abs(s) <= 2 else (GOLD_HI if abs(s) <= 5 else GOLD_LT))
            put(bx - dx, by, GOLD_MD)

    # Central 4-point white-gold star flare
    for d in range(-3, 4):
        put(cx + d, cy, PURE_W if abs(d) <= 1 else GOLD_HI)
        put(cx, cy + d, PURE_W if abs(d) <= 1 else GOLD_HI)

    # Subtle 1px dark ink outline only on outer tips so it reads crisply on bright ground too
    out = layer.copy()
    src = layer.load()
    dst = out.load()
    for y in range(1, CH - 1):
        for x in range(1, CW - 1):
            if src[x, y][3] == 0:
                for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if src[x + ox, y + oy][3] >= 128:
                        dst[x, y] = INK
                        break
    return out


def strip_sheet_orphans(path: Path, cols: int, rows: int, cw: int, ch: int):
    im = Image.open(path).convert("RGBA")
    out = im.copy()
    cleaned = 0
    for r in range(rows):
        for c in range(cols):
            cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            px = cell.load()
            opaque = {(x, y) for y in range(ch) for x in range(cw) if px[x, y][3] >= 128}
            seen = set()
            changed = False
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
                if len(comp) <= 2:
                    for cx, cy in comp:
                        px[cx, cy] = (0, 0, 0, 0)
                    changed = True
                    cleaned += len(comp)
            if changed:
                out.paste(cell, (c * cw, r * ch))
    if cleaned:
        out.save(path)
        print(f"Stripped {cleaned} orphan px from {path.name}")


def main():
    aegis = Image.open(AEGIS).convert("RGBA")
    out = Image.new("RGBA", (CW * 3, CH * 8), (0, 0, 0, 0))

    for r in range(8):
        dx, dy = DIRS[r]
        base_steel = aegis.crop((0 * CW, r * CH, 1 * CW, (r + 1) * CH))
        base_gold = aegis.crop((1 * CW, r * CH, 2 * CW, (r + 1) * CH))

        # Col 0: Coiled surge crouch (pulls back 1px opposite aim, drops +1px for spring anticipation!)
        c0 = shift_safe(base_gold, -dx, 1 if dy >= 0 else 0)

        # Col 1: Explosive forward Greatshield detonation thrust (+3px along aim + golden pixel shock-arc!)
        c1_body = shift_safe(base_gold, dx * 3, dy * 1 if dy <= 0 else 0)
        arc = draw_impact_arc(Image.new("RGBA", (CW, CH), (0, 0, 0, 0)), r)
        if r in (0, 1, 7):  # N, NE, NW: burst rises cleanly behind/around his raised shield
            c1 = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
            c1.alpha_composite(arc)
            c1.alpha_composite(c1_body)
        else:
            c1 = c1_body.copy()
            c1.alpha_composite(arc)

        # Col 2: Heroic planted follow-through (+1px forward, steel-gold settling)
        c2 = shift_safe(base_steel, dx * 1, 0)

        out.paste(c0, (0 * CW, r * CH))
        out.paste(c1, (1 * CW, r * CH))
        out.paste(c2, (2 * CW, r * CH))

    out.save(BASH)
    print(f"Saved {BASH} ({out.size})")

    # Clean orphan pixels in move8dir and guard8dir
    strip_sheet_orphans(MOVE, 6, 8, 56, 48)
    strip_sheet_orphans(GUARD, 8, 8, 56, 48)

    # Preview at 3x on dark dungeon stone
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    prev = Image.new("RGBA", (out.width * 3, out.height * 3), (42, 38, 64, 255))
    prev.alpha_composite(out.resize((out.width * 3, out.height * 3), Image.NEAREST))
    prev.save(PREVIEW)
    print(f"Saved preview {PREVIEW}")


if __name__ == "__main__":
    main()
