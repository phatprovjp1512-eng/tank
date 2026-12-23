#!/usr/bin/env python3
"""Rebuild Chiến Binh Vòng Đao's Q Fan-Release (`vong-dao-cast-8dir.png`) as a crisp
3-frame x 8-direction (192x480, 64x60, anchor [32, 57]) Jade Martial Fan-Cast animation!

Replaces the ugly 1-col unoutlined brown stick arms & floating orphan dots with:
  col 0 = coiled spin gather (slight martial crouch + twin emerald-gold aura curls)
  col 1 = graceful forward lunge unleashing a razor-sharp jade-gold fan crescent arc
  col 2 = poised martial dancer follow-through (settling stance, crisp silhouette)

Also cleans the 1 stray orphan pixel in `vong-dao-poses.png`.
"""
from collections import deque
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SPR = ROOT / "assets" / "sprites"
IDLE = SPR / "vong-dao-idle-8dir.png"
CAST = SPR / "vong-dao-cast-8dir.png"
POSES = SPR / "vong-dao-poses.png"
PREVIEW = Path("/tmp/tank_audit/vong_dao_cast_preview.png")

CW, CH = 64, 60
SRC_W, SRC_H = 56, 48
OX, OY = 4, 11  # anchor [28, 46] -> [32, 57]

INK = (20, 16, 29, 255)
PURE_W = (255, 255, 255, 255)
JADE_HI = (158, 255, 224, 255)
JADE_LT = (79, 209, 168, 255)
JADE_MD = (42, 148, 120, 255)
GOLD_HI = (255, 240, 182, 255)
GOLD_MD = (224, 178, 96, 255)
SKIN_LT = (245, 212, 184, 255)
SKIN_MD = (208, 158, 128, 255)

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


def add_ink(layer: Image.Image) -> Image.Image:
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


def shift_safe(cell: Image.Image, dx: int, dy: int) -> Image.Image:
    out = Image.new("RGBA", cell.size, (0, 0, 0, 0))
    out.alpha_composite(cell, (dx, dy))
    bb = out.getbbox()
    if bb:
        nx = 1 if bb[0] == 0 else (-1 if bb[2] == CW else 0)
        ny = 1 if bb[1] == 0 else (-1 if bb[3] == CH else 0)
        if nx or ny:
            fixed = Image.new("RGBA", cell.size, (0, 0, 0, 0))
            fixed.alpha_composite(out, (nx, ny))
            return fixed
    return out


def draw_gather_aura(row: int) -> Image.Image:
    """Crisp emerald-gold chakra curl around her waist/hands during coiled spin windup."""
    layer = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    def put(x, y, c):
        if 2 <= x < CW - 2 and 2 <= y < CH - 2:
            layer.putpixel((x, y), c)

    # Compact twin jade-gold crescent ribbons curving cleanly on left & right of her waist
    cy = 41
    for side in (-1, 1):
        for i in range(-4, 5):
            px = 32 + side * (11 - abs(i) // 2)
            py = cy + i
            col = PURE_W if abs(i) <= 1 else (JADE_HI if abs(i) <= 2 else (GOLD_HI if abs(i) == 3 else JADE_LT))
            put(px, py, col)
            if abs(i) <= 2:
                put(px - side, py, JADE_MD)
    return add_ink(layer)


def draw_fan_release(row: int) -> Image.Image:
    """Graceful sweeping emerald-jade & sunlit-gold fan-slash crescent in front of her lunge!"""
    dx, dy = DIRS[row]
    layer = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    def put(x, y, c):
        if 2 <= x < CW - 2 and 2 <= y < CH - 2:
            layer.putpixel((x, y), c)

    cx = 32 + dx * 15
    cy = 40 + dy * 10
    if row == 0:
        cx, cy = 32, 22
    elif row in (1, 7):
        cx, cy = 32 + dx * 16, 29
    elif row == 4:
        cx, cy = 32, 51

    # Connected crisp 3-tone jade-gold crescent fan arc (ZERO floating orphan dots!)
    if dx != 0 and dy == 0:  # E / W
        # Extended outlined martial hand cuff reaching forward
        for ox in range(0, 5):
            put(32 + dx * (6 + ox), 40, SKIN_LT if ox >= 3 else JADE_LT)
            put(32 + dx * (6 + ox), 41, SKIN_MD if ox >= 3 else JADE_MD)
        for oy in range(-11, 12):
            curve = -int(round((oy * oy) / 22.0)) * dx
            bx, by = cx + curve, cy + oy
            col = PURE_W if abs(oy) <= 3 else (JADE_HI if abs(oy) <= 6 else (GOLD_HI if abs(oy) <= 9 else JADE_LT))
            put(bx, by, col)
            put(bx - dx, by, JADE_LT if abs(oy) <= 6 else GOLD_MD)
            if abs(oy) <= 5:
                put(bx - dx * 2, by, JADE_MD)
    elif dy != 0 and dx == 0:  # N / S
        for ox in range(-13, 14):
            curve = -int(round((ox * ox) / 30.0)) * dy
            bx, by = cx + ox, cy + curve
            col = PURE_W if abs(ox) <= 4 else (JADE_HI if abs(ox) <= 8 else (GOLD_HI if abs(ox) <= 11 else JADE_LT))
            put(bx, by, col)
            put(bx, by - dy, JADE_LT if abs(ox) <= 7 else GOLD_MD)
            if abs(ox) <= 6:
                put(bx, by - dy * 2, JADE_MD)
    else:  # Diagonals NE / SE / SW / NW
        px_, py_ = -dy, dx
        for s in range(-9, 10):
            back = -int(round((s * s) / 18.0))
            bx = cx + int(round(px_ * s * 0.88)) + dx * back
            by = cy + int(round(py_ * s * 0.72)) + dy * back
            col = PURE_W if abs(s) <= 3 else (JADE_HI if abs(s) <= 6 else (GOLD_HI if abs(s) <= 8 else JADE_LT))
            put(bx, by, col)
            put(bx - dx, by, JADE_LT if abs(s) <= 5 else GOLD_MD)
            if abs(s) <= 4:
                put(bx - dx, by - dy, JADE_MD)

    # Central gleaming 4-pt jade-white star glint on the fan apex
    for d in range(-2, 3):
        put(cx + d, cy, PURE_W)
        put(cx, cy + d, PURE_W)

    return add_ink(layer)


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
    idle = Image.open(IDLE).convert("RGBA")
    out = Image.new("RGBA", (CW * 3, CH * 8), (0, 0, 0, 0))

    for r in range(8):
        dx, dy = DIRS[r]
        # Row 2 of idle8dir = 0 chakrams in hand (clean martial dancer body!)
        src_body = idle.crop((r * SRC_W, 2 * SRC_H, (r + 1) * SRC_W, 3 * SRC_H))
        base = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        base.alpha_composite(src_body, (OX, OY))

        # Col 0: Coiled martial spin crouch + jade-gold energy curls
        c0 = shift_safe(base, -dx, 1)
        c0.alpha_composite(draw_gather_aura(r))

        # Col 1: Sweeping forward lunge + razor-sharp jade-gold fan crescent
        c1_body = shift_safe(base, dx * 2, dy if dy <= 0 else 0)
        fan = draw_fan_release(r)
        if r in (0, 1, 7):  # N, NE, NW: fan sweeps cleanly ahead behind her back
            c1 = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
            c1.alpha_composite(fan)
            c1.alpha_composite(c1_body)
        else:
            c1 = c1_body.copy()
            c1.alpha_composite(fan)

        # Col 2: Poised follow-through step
        c2 = shift_safe(base, dx, 0)

        out.paste(c0, (0 * CW, r * CH))
        out.paste(c1, (1 * CW, r * CH))
        out.paste(c2, (2 * CW, r * CH))

    out.save(CAST)
    print(f"Saved {CAST} ({out.size})")

    strip_sheet_orphans(POSES, 6, 1, 56, 48)

    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    prev = Image.new("RGBA", (out.width * 3, out.height * 3), (42, 38, 64, 255))
    prev.alpha_composite(out.resize((out.width * 3, out.height * 3), Image.NEAREST))
    prev.save(PREVIEW)
    print(f"Saved preview {PREVIEW}")


if __name__ == "__main__":
    main()
