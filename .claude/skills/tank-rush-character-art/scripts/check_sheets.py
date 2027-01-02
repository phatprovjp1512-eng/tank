#!/usr/bin/env python3
"""Check Tank Rush sprite sheets against assets/sprites/manifest.json, and draw a preview.

Run from the repo root:
  python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py            # every character
  python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py lao-thu    # one character
  python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py lao-thu --preview out.png [--scale 3]
  python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py --dir path/to/new/sheets --manifest path/to/manifest.json

Checks per sheet: PNG size = cols*cellW x rows*cellH (and the manifest's w/h), alpha only 0 or 255,
no empty cell, nothing touching the cell edge, the lowest opaque row (the feet) on the anchor row
(+-2 px) for body sheets, and figure height against the game's pixelHeight. Exit 1 on any error.
"""
import argparse, json, sys
from pathlib import Path
from PIL import Image, ImageDraw

BODY_HINTS = ("8dir", "4dir", "poses")
# Rows that are shorter than the sheet on purpose, by sheet key and row name: how many cells they may fill, from the left.
SHORT = {("taykhong", "yen"): (4, 6, 8), ("taykhong", "yen2"): (2,), ("roi", "nam"): (6,), ("xedap", "ut"): (3,), ("xedap", "utlon"): (2,)}   # rows with fewer pictures than the sheet is wide


def sheet_list(entry):
    for key, sheet in entry.items():
        if isinstance(sheet, dict) and isinstance(sheet.get("file"), str) and "items" not in sheet:  # items: things packed side by side, no grid to check
            yield key, sheet


def labels(sheet):
    rows = sheet.get("rowOrder") or [str(r) for r in range(sheet["rows"])]
    cols = sheet.get("colOrder") or [str(c) for c in range(sheet["cols"])]
    return rows, cols


def check(key, sheet, folder, px_height, errors, warns):
    path = folder / sheet["file"]
    if not path.exists():
        errors.append(f"{sheet['file']}: missing")
        return None
    img = Image.open(path).convert("RGBA")
    cw, ch, cols, rows = sheet["cellW"], sheet["cellH"], sheet["cols"], sheet["rows"]
    want = (cols * cw, rows * ch)
    if img.size != want:
        errors.append(f"{sheet['file']}: size {img.size}, grid wants {want}")
    mw, mh = sheet.get("w", sheet.get("width")), sheet.get("h", sheet.get("height"))
    if mw and mh and (mw, mh) != img.size:
        errors.append(f"{sheet['file']}: manifest says {mw}x{mh}, PNG is {img.size[0]}x{img.size[1]}")
    alpha = img.getchannel("A")
    soft = sum(n for a, n in enumerate(alpha.histogram()) if 0 < a < 255)
    shade = {a for a, n in enumerate(alpha.histogram()) if n and 0 < a < 255}
    if soft and not ("rects" in sheet and len(shade) == 1):   # a sheet of things: one flat tone for the shadow under them
        errors.append(f"{sheet['file']}: {soft} semi-transparent pixels (game wants binaryAlpha)")
    body = any(h in key for h in BODY_HINTS)
    anchor = sheet.get("anchor")
    rnames, cnames = labels(sheet)
    for r in range(rows):
        row, full = rnames[r] if r < len(rnames) else str(r), cols
        if (key, row) in SHORT:
            full = sum(1 for c in range(cols) if alpha.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)).getbbox())
            if full not in SHORT[key, row]:
                errors.append(f"{sheet['file']} [{row}]: {full} cells filled, wants {SHORT[key, row]}")
        for c in range(full):
            cell = alpha.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            box = cell.point(lambda a: 255 if a >= 128 else 0).getbbox()
            name = f"{sheet['file']} [{rnames[r] if r < len(rnames) else r}/{cnames[c] if c < len(cnames) else c}]"
            if not box:
                errors.append(f"{name}: empty cell")
                continue
            x0, y0, x1, y1 = box
            if x0 == 0 or y0 == 0 or x1 == cw or y1 == ch:
                warns.append(f"{name}: touches the cell edge {box}")
            if body and anchor and not any(k in key for k in ("leap", "roll")) and abs((y1 - 1) - anchor[1]) > 2:
                warns.append(f"{name}: feet at y={y1 - 1}, anchor y={anchor[1]}")
            if body and px_height and (y1 - y0) > px_height + 6 and not any(k in key for k in ("throw", "shoot", "leap", "roll")):
                warns.append(f"{name}: figure {y1 - y0}px tall, game height is {px_height}px")
    return img


def preview(sheets, folder, out, scale):
    tiles = []
    for key, sheet in sheets:
        path = folder / sheet["file"]
        if not path.exists():
            continue
        img = Image.open(path).convert("RGBA")
        big = img.resize((img.width * scale, img.height * scale), Image.NEAREST)
        bg = Image.new("RGBA", big.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(bg)
        s = 4 * scale
        for y in range(0, big.height, s):
            for x in range(0, big.width, s):
                d.rectangle([x, y, x + s - 1, y + s - 1], fill=(58, 62, 72, 255) if (x // s + y // s) % 2 else (44, 47, 56, 255))
        bg.alpha_composite(big)
        d = ImageDraw.Draw(bg)
        cw, ch = sheet["cellW"] * scale, sheet["cellH"] * scale
        for x in range(0, big.width + 1, cw):
            d.line([x, 0, x, big.height], fill=(255, 255, 255, 60))
        for y in range(0, big.height + 1, ch):
            d.line([0, y, big.width, y], fill=(255, 255, 255, 60))
        anchor = sheet.get("anchor")
        if anchor:
            for r in range(sheet["rows"]):
                for c in range(sheet["cols"]):
                    ax, ay = c * cw + anchor[0] * scale, r * ch + anchor[1] * scale
                    d.line([ax - 3, ay, ax + 3, ay], fill=(255, 80, 80, 255))
        tiles.append((f"{key}: {sheet['file']}", bg))
    if not tiles:
        return
    W = max(t.width for _, t in tiles) + 16
    H = sum(t.height + 22 for _, t in tiles) + 8
    sheet_img = Image.new("RGBA", (W, H), (24, 26, 32, 255))
    d = ImageDraw.Draw(sheet_img)
    y = 8
    for label, t in tiles:
        d.text((8, y), label, fill=(230, 230, 230, 255))
        sheet_img.alpha_composite(t, (8, y + 14))
        y += t.height + 22
    sheet_img.save(out)
    print(f"preview: {out} ({W}x{H})")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("character", nargs="?")
    ap.add_argument("--dir", default="assets/sprites")
    ap.add_argument("--manifest", default=None)
    ap.add_argument("--preview")
    ap.add_argument("--scale", type=int, default=3)
    a = ap.parse_args()
    folder = Path(a.dir)
    manifest = json.loads(Path(a.manifest or folder / "manifest.json").read_text(encoding="utf8"))
    chars = manifest["characters"]
    if a.character:
        if a.character not in chars:
            sys.exit(f"unknown character {a.character!r}; have: {', '.join(chars)}")
        chars = {a.character: chars[a.character]}
    errors, warns, all_sheets = [], [], []
    for cid, entry in chars.items():
        for key, sheet in sheet_list(entry):
            check(key, sheet, folder, manifest.get("pixelHeight"), errors, warns)
            all_sheets.append((f"{cid}.{key}", sheet))
    for w in warns:
        print("warn ", w)
    for e in errors:
        print("ERROR", e)
    print(f"{len(all_sheets)} sheets, {len(errors)} errors, {len(warns)} warnings")
    if a.preview:
        preview(all_sheets, folder, a.preview, a.scale)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
