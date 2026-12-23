#!/usr/bin/env python3
"""Polish Nam Súng Lục and Nữ Tiểu Liên sprite sheets:
1. Fix all 4 bottom-edge clipping warnings on `nam-sung-luc-roll-4dir.png` & `nu-tieu-lien-roll-4dir.png`
   (row 3 [N/1] and [N/3] lifted 2px cleanly inside 56x48).
2. Strip stray orphan pixels in `nam-sung-luc-move-8dir.png` (4 cells) and `nu-tieu-lien-shoot-4dir.png` (1 cell).
3. Add crisp athletic vertical bounce to the stiff N and S rows of `nu-tieu-lien-move-8dir.png`
   (raising frame diff from 6.2% to a lively, natural 6-frame run rhythm, ZERO waist seams!).
"""
from collections import deque
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SPR = ROOT / "assets" / "sprites"


def shift_safe(cell: Image.Image, dx: int, dy: int) -> Image.Image:
    w, h = cell.size
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.alpha_composite(cell, (dx, dy))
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


def fix_roll_clip(path: Path):
    im = Image.open(path).convert("RGBA")
    cw, ch = 56, 48
    changed = False
    for r in range(4):
        for c in range(6):
            cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            bb = cell.getbbox()
            if bb and bb[3] == ch and bb[1] >= 2:
                im.paste(shift_safe(cell, 0, -2), (c * cw, r * ch))
                changed = True
    if changed:
        im.save(path)
        print(f"Fixed bottom edge clip in {path.name}")


def upgrade_nu_move_ns():
    path = SPR / "nu-tieu-lien-move-8dir.png"
    im = Image.open(path).convert("RGBA")
    cw, ch = 56, 48
    bobs = [0, -2, -1, 0, -2, -1]
    for r in (0, 4):  # N and S
        for c in range(6):
            cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            if bobs[c]:
                bb = cell.getbbox()
                if bb and bb[1] + bobs[c] >= 1:
                    im.paste(shift_safe(cell, 0, bobs[c]), (c * cw, r * ch))
    im.save(path)
    print(f"Upgraded N/S run bounce in {path.name}")


def main():
    fix_roll_clip(SPR / "nam-sung-luc-roll-4dir.png")
    fix_roll_clip(SPR / "nu-tieu-lien-roll-4dir.png")
    strip_sheet_orphans(SPR / "nam-sung-luc-move-8dir.png", 6, 8, 56, 48)
    strip_sheet_orphans(SPR / "nu-tieu-lien-shoot-4dir.png", 6, 4, 64, 60)
    upgrade_nu_move_ns()


if __name__ == "__main__":
    main()
