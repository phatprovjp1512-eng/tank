#!/usr/bin/env python3
"""Upgrade Song Kiếm animations:
1. Liven up stiff N and S rows of `song-kiem-move-8dir.png` (6x8, 56x48) with crisp athletic
   6-frame shinobi vertical bounce, shoulder/scarf sway, and clean zero-seam leg stride!
2. Rebuild `song-kiem-dash-8dir.png` from static 8x1 (which had a blade cutting her chin in S
   and messy blue noise in SE/SW) into a crisp 4-frame x 8-dir (256x480, 64x60, anchor [32, 57])
   Q Ảnh Bộ blitz:
     col 0 = low shinobi crouch launch + cyan launch aura
     col 1 = leaned-forward shadow blitz + twin ice-steel motion-smear streaks
     col 2 = cross-slash surge peak + gleaming cyan-white speed arcs
     col 3 = agile skid-brake recovery!
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SPR = ROOT / "assets" / "sprites"
IDLE = SPR / "song-kiem-idle-8dir.png"
MOVE = SPR / "song-kiem-move-8dir.png"
DASH = SPR / "song-kiem-dash-8dir.png"
PREV_DASH = Path("/tmp/tank_audit/song_kiem_dash4_preview.png")
PREV_MOVE = Path("/tmp/tank_audit/song_kiem_move_ns_preview.png")

CW, CH = 64, 60
SRC_W, SRC_H = 56, 48
OX, OY = 4, 11

INK = (20, 16, 29, 255)
PURE_W = (255, 255, 255, 255)
CYAN_HI = (191, 236, 255, 255)
CYAN_MD = (92, 182, 255, 255)
CYAN_DK = (42, 108, 198, 255)
SCARF_LT = (104, 152, 206, 255)
SCARF_MD = (66, 106, 156, 255)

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
    for y in range(1, layer.height - 1):
        for x in range(1, layer.width - 1):
            if src[x, y][3] == 0:
                for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if src[x + ox, y + oy][3] >= 128:
                        dst[x, y] = INK
                        break
    return out


def shift_safe(cell: Image.Image, dx: int, dy: int) -> Image.Image:
    w, h = cell.size
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.alpha_composite(cell, (dx, dy))
    bb = out.getbbox()
    if bb:
        nx = 1 if bb[0] == 0 else (-1 if bb[2] == w else 0)
        ny = 1 if bb[1] == 0 else (-1 if bb[3] == h else 0)
        if nx or ny:
            fixed = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            fixed.alpha_composite(out, (nx, ny))
            return fixed
    return out


def upgrade_move_ns():
    """Add crisp athletic shinobi vertical bounce & subtle sway to N (row 0) and S (row 4)
    in song-kiem-move-8dir.png while preserving 100% of her painterly sprite (0 waist seams!)."""
    mv = Image.open(MOVE).convert("RGBA")
    # 6-frame athletic bob & lateral lean rhythm: contact, rise/drive, high-float, contact, rise/drive, high-float
    bobs = [0, -2, -1, 0, -2, -1]
    sways = [-1, 0, 1, 1, 0, -1]
    for r in (0, 4):  # N and S
        for c in range(6):
            cell = mv.crop((c * SRC_W, r * SRC_H, (c + 1) * SRC_W, (r + 1) * SRC_H))
            # Shift entire connected body smoothly (ZERO horizontal waist tear!)
            moved = shift_safe(cell, sways[c], bobs[c])
            mv.paste(moved, (c * SRC_W, r * SRC_H))
    mv.save(MOVE)
    print(f"Upgraded N/S run bounce in {MOVE}")

    # Save preview of N and S rows at 3x
    PREV_MOVE.parent.mkdir(parents=True, exist_ok=True)
    prev = Image.new("RGBA", (SRC_W * 6 * 3, SRC_H * 2 * 3), (42, 38, 64, 255))
    for idx, r in enumerate((0, 4)):
        strip = mv.crop((0, r * SRC_H, SRC_W * 6, (r + 1) * SRC_H))
        prev.alpha_composite(strip.resize((SRC_W * 6 * 3, SRC_H * 3), Image.NEAREST), (0, idx * SRC_H * 3))
    prev.save(PREV_MOVE)


def draw_dash_streaks(row: int, stage: int) -> Image.Image:
    """Draw crisp 1x pixel-art icy-blue twin-blade blitz trails & slipstream streaks
    trailing cleanly BEHIND Song Kiếm's forward lunge (NEVER crossing her face!)."""
    dx, dy = DIRS[row]
    layer = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))

    def put(x, y, c):
        if 2 <= x < CW - 2 and 2 <= y < CH - 2:
            layer.putpixel((x, y), c)

    if stage == 0:
        # Crouch launch: crisp cyan kick-off arcs on both sides of her boots
        for side in (-1, 1):
            for k in range(5):
                px = 32 + side * (9 + k) - dx * 2
                py = 54 - k // 2
                put(px, py, PURE_W if k < 2 else (CYAN_HI if k < 4 else CYAN_MD))
        return add_ink(layer)

    if stage == 3:
        # Agile brake: crisp cyan skid-sparks right at her planted forward boot
        for k in range(6):
            if dx == 0:  # N / S: crisp curved lateral skid bar under planted stance
                px = 29 + k
                py = 56 - (1 if k in (2, 3) else 0)
            else:
                px = 32 + dx * (6 + k) + (-dy) * (k % 2)
                py = 55 - (k // 3)
            put(px, py, PURE_W if k < 2 else (CYAN_HI if k < 4 else CYAN_MD))
        return add_ink(layer)

    # Stages 1 & 2: High-speed twin-blade shadow blitz slipstream trailing opposite (dx, dy)!
    tx, ty = -dx, -dy
    px_, py_ = -dy, dx  # perpendicular flank offsets so streaks frame her blades, never her face!
    length = 15 if stage == 1 else 19
    for flank in (-1, 1):
        # Anchor start of blade streak at her twin dagger tips on left/right flanks
        sx = 32 + px_ * flank * 10 + dx * (2 if stage == 1 else 4)
        sy = 42 + py_ * flank * 6 + dy * 2
        if row in (2, 6):  # E / W: upper & lower parallel razor streaks cleanly behind torso
            sx = 32 + dx * (4 if stage == 1 else 6)
            sy = 37 + flank * 7
        elif row in (0, 4):  # N / S: twin flanking vertical speed blades on left & right of her arms
            sx = 32 + flank * 12
            sy = 42 + dy * 3
        for i in range(length):
            bx = int(round(sx + tx * i * 0.95))
            by = int(round(sy + ty * i * 0.72))
            col = PURE_W if i <= 3 else (CYAN_HI if i <= 8 else (CYAN_MD if i <= 13 else CYAN_DK))
            put(bx, by, col)
            if i <= length - 5:
                put(bx + (0 if tx != 0 else flank), by + (1 if ty == 0 else 0), CYAN_HI if i <= 5 else CYAN_DK)

    # Stage 2 cross-slash apex glint cleanly ahead of her forward blade (off-face!)
    if stage == 2:
        ax = 32 + dx * 15
        ay = 42 + dy * 10
        if row == 0:
            ax, ay = 32, 18
        elif row == 4:
            ax, ay = 32, 54
        for d in range(-3, 4):
            put(ax + d, ay, PURE_W if abs(d) <= 1 else CYAN_HI)
            put(ax, ay + d, PURE_W if abs(d) <= 1 else CYAN_HI)

    return add_ink(layer)


def build_dash4():
    idle = Image.open(IDLE).convert("RGBA")
    mv = Image.open(MOVE).convert("RGBA")
    out = Image.new("RGBA", (CW * 4, CH * 8), (0, 0, 0, 0))

    for r in range(8):
        dx, dy = DIRS[r]
        # Use her crisp athletic stride frame (col 1 & col 4 of move8dir) + idle for launch/brake!
        id_src = idle.crop((r * SRC_W, 0, (r + 1) * SRC_W, SRC_H))
        m1_src = mv.crop((1 * SRC_W, r * SRC_H, 2 * SRC_W, (r + 1) * SRC_H))
        m4_src = mv.crop((4 * SRC_W, r * SRC_H, 5 * SRC_W, (r + 1) * SRC_H))

        def to64(src):
            cell = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
            cell.alpha_composite(src, (OX, OY))
            return cell

        base_id = to64(id_src)
        base_m1 = to64(m1_src)
        base_m4 = to64(m4_src)

        # Col 0: Low crouch launch (drops +2px, pulls -1px back)
        c0 = shift_safe(base_id, -dx, 2 if dy >= 0 else 1)
        c0.alpha_composite(draw_dash_streaks(r, 0))

        # Col 1: High-speed twin-blade blitz lunge (stretches forward +3px with twin cyan streaks behind!)
        c1_body = shift_safe(base_m1, dx * 3, 0 if dy < 0 else dy)
        s1 = draw_dash_streaks(r, 1)
        c1 = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        c1.alpha_composite(s1)
        c1.alpha_composite(c1_body)

        # Col 2: Cross-slash blitz peak (alternating stride +4px forward + glowing apex glint!)
        c2_body = shift_safe(base_m4, dx * 4, 0 if dy < 0 else dy)
        s2 = draw_dash_streaks(r, 2)
        c2 = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        c2.alpha_composite(s2)
        c2.alpha_composite(c2_body)

        # Col 3: Agile skid-brake recovery (+1px forward, grounded)
        c3 = shift_safe(base_id, dx * 1, 0)
        c3.alpha_composite(draw_dash_streaks(r, 3))

        out.paste(c0, (0 * CW, r * CH))
        out.paste(c1, (1 * CW, r * CH))
        out.paste(c2, (2 * CW, r * CH))
        out.paste(c3, (3 * CW, r * CH))

    out.save(DASH)
    print(f"Saved {DASH} ({out.size})")

    PREV_DASH.parent.mkdir(parents=True, exist_ok=True)
    prev = Image.new("RGBA", (out.width * 2, out.height * 2), (42, 38, 64, 255))
    prev.alpha_composite(out.resize((out.width * 2, out.height * 2), Image.NEAREST))
    prev.save(PREV_DASH)
    print(f"Saved preview {PREV_DASH}")


if __name__ == "__main__":
    upgrade_move_ns()
    build_dash4()
