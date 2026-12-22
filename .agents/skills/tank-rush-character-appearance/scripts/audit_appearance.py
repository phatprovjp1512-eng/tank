#!/usr/bin/env python3
"""Audit Tank Rush character appearance, proportions, dark-floor contrast, and cast parity.

Run from the repository root:
  python3 .agents/skills/tank-rush-character-appearance/scripts/audit_appearance.py
  python3 .agents/skills/tank-rush-character-appearance/scripts/audit_appearance.py hiep-si --lineup /tmp/hiep-si-lineup.png
  python3 .agents/skills/tank-rush-character-appearance/scripts/audit_appearance.py --lineup /tmp/cast-lineup.png
"""
import argparse
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw

# Tank Rush classic dungeon flagstone floor average (#2a2640)
FLOOR_RGB = (42, 38, 64)
FLOOR_LUM = (0.2126 * FLOOR_RGB[0] + 0.7152 * FLOOR_RGB[1] + 0.0722 * FLOOR_RGB[2]) / 255.0

# Player rim colors mirrored from dist/showcase.js (RIM_BY_CHAR)
RIM_BY_CHAR = {
    "nu-tieu-lien": (150, 140, 208),
    "nam-sung-luc": (255, 196, 132),
    "lao-thu": (140, 226, 190),
    "ky-su-drone": (255, 170, 96),
    "song-kiem": (140, 205, 255),
    "roi-su": (255, 214, 150),
    "hiep-si": (255, 228, 150),
}


def rel_lum(rgb):
    return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255.0


def apply_rim(cell_rgba, rim_rgb):
    """Apply Tank Rush's 1px 4-connected local-player rim inside cell bounds."""
    w, h = cell_rgba.size
    src = cell_rgba.load()
    out = cell_rgba.copy()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] > 0:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 0:
                    dst[x, y] = (rim_rgb[0], rim_rgb[1], rim_rgb[2], 255)
                    break
    return out


def make_floor_bg(w, h, tile=32):
    """Render authentic Tank Rush dungeon flagstone floor (#2a2640) for lineup inspection."""
    bg = Image.new("RGBA", (w, h), (28, 25, 44, 255))
    d = ImageDraw.Draw(bg)
    tones = [(42, 38, 64, 255), (45, 41, 69, 255), (39, 35, 59, 255), (43, 39, 66, 255)]
    for ty, y in enumerate(range(0, h, tile)):
        for tx, x in enumerate(range(0, w, tile)):
            tone = tones[(tx * 3 + ty * 5) % 4]
            d.rectangle([x + 1, y + 1, x + tile - 2, y + tile - 2], fill=tone)
            d.rectangle([x + 2, y + 1, x + tile - 3, y + 2], fill=(56, 51, 84, 255))
            d.rectangle([x + 1, y + tile - 3, x + tile - 2, y + tile - 2], fill=(34, 30, 51, 255))
    return bg


def cell_metrics(cell_rgba, anchor):
    """Measure height, width, anchor alignment, palette count, and dark-floor contrast."""
    w, h = cell_rgba.size
    px = cell_rgba.load()
    xs, ys = [], []
    colors = set()
    lums = []
    bright_count = 0
    semi_alpha = 0
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if 0 < a < 255:
                semi_alpha += 1
            if a < 128:
                continue
            xs.append(x)
            ys.append(y)
            colors.add((r, g, b))
            lum = rel_lum((r, g, b))
            lums.append(lum)
            if lum >= 0.42:
                bright_count += 1
    if not xs:
        return None
    x0, x1 = min(xs), max(xs)
    y0, y1 = min(ys), max(ys)
    mean_lum = sum(lums) / len(lums)
    bright_pct = 100.0 * bright_count / len(lums)
    # Contrast delta above floor luminance (0.16)
    top_third_cut = y0 + max(1, (y1 - y0) // 3)
    head_lums = [rel_lum(px[x, y][:3]) for x, y in zip(xs, ys) if y <= top_third_cut]
    head_bright_pct = 100.0 * sum(1 for l in head_lums if l >= 0.42) / max(1, len(head_lums))
    head_mean_lum = sum(head_lums) / max(1, len(head_lums))
    return {
        "bbox": (x0, y0, x1, y1),
        "width": x1 - x0 + 1,
        "height": y1 - y0 + 1,
        "feet_y": y1,
        "anchor_dy": y1 - anchor[1] if anchor else 0,
        "opaque": len(xs),
        "unique_colors": len(colors),
        "semi_alpha": semi_alpha,
        "mean_lum": mean_lum,
        "bright_pct": bright_pct,
        "head_mean_lum": head_mean_lum,
        "head_bright_pct": head_bright_pct,
        "touches_edge": (x0 == 0 or y0 == 0 or x1 == w - 1 or y1 == h - 1),
    }


def extract_pose(entry, folder, direction="S"):
    """Extract a clean standing pose (idle8dir -> move8dir col 0 -> poses) for a direction."""
    if "idle8dir" in entry and (folder / entry["idle8dir"]["file"]).exists():
        spec = entry["idle8dir"]
        img = Image.open(folder / spec["file"]).convert("RGBA")
        order = spec.get("colOrder", ["N", "NE", "E", "SE", "S", "SW", "W", "NW"])
        idx = order.index(direction) if direction in order else 0
        cw, ch = spec["cellW"], spec["cellH"]
        return img.crop((idx * cw, 0, (idx + 1) * cw, ch)), spec
    if "move8dir" in entry and (folder / entry["move8dir"]["file"]).exists():
        spec = entry["move8dir"]
        img = Image.open(folder / spec["file"]).convert("RGBA")
        order = spec.get("rowOrder", ["N", "NE", "E", "SE", "S", "SW", "W", "NW"])
        row = order.index(direction) if direction in order else 0
        cw, ch = spec["cellW"], spec["cellH"]
        return img.crop((0, row * ch, cw, (row + 1) * ch)), spec
    return None, None


def audit_character(cid, entry, folder, target_h):
    issues = []
    warns = []
    s_cell, s_spec = extract_pose(entry, folder, "S")
    n_cell, n_spec = extract_pose(entry, folder, "N")
    e_cell, e_spec = extract_pose(entry, folder, "E")
    if s_cell is None:
        return {"cid": cid, "issues": ["missing idle8dir/move8dir"], "warns": [], "summary": {}}

    ms = cell_metrics(s_cell, s_spec.get("anchor"))
    mn = cell_metrics(n_cell, n_spec.get("anchor")) if n_cell else None
    me = cell_metrics(e_cell, e_spec.get("anchor")) if e_cell else None

    if ms["semi_alpha"]:
        issues.append(f"S pose has {ms['semi_alpha']} semi-transparent pixels")
    if abs(ms["height"] - target_h) > 5:
        warns.append(f"S height={ms['height']}px (target {target_h}px ±4)")
    if abs(ms["anchor_dy"]) > 2:
        warns.append(f"S feet y={ms['feet_y']} vs anchor y={s_spec['anchor'][1]} (dy={ms['anchor_dy']:+d})")
    if mn and abs(ms["bbox"][1] - mn["bbox"][1]) > 2:
        warns.append(f"head-top shift S(y={ms['bbox'][1]}) vs N(y={mn['bbox'][1]})")
    if me and abs(ms["bbox"][1] - me["bbox"][1]) > 2:
        warns.append(f"head-top shift S(y={ms['bbox'][1]}) vs E(y={me['bbox'][1]})")

    # Dark-floor contrast checks (WITHOUT player rim — enemy readability!)
    if ms["bright_pct"] < 12.0 or ms["mean_lum"] < FLOOR_LUM + 0.11:
        warns.append(
            f"LOW floor contrast in S view without rim: mean_L={ms['mean_lum']:.2f} "
            f"(floor={FLOOR_LUM:.2f}), bright_anchor={ms['bright_pct']:.1f}% (<12%)"
        )
    if mn and (mn["bright_pct"] < 10.0 or mn["mean_lum"] < FLOOR_LUM + 0.09):
        warns.append(
            f"LOW floor contrast in N (back) view without rim: mean_L={mn['mean_lum']:.2f}, "
            f"bright_anchor={mn['bright_pct']:.1f}% (<10%)"
        )

    # Check total unique colors on move8dir
    move_colors = ms["unique_colors"]
    if "move8dir" in entry and (folder / entry["move8dir"]["file"]).exists():
        mimg = Image.open(folder / entry["move8dir"]["file"]).convert("RGBA")
        mp = mimg.get_flattened_data() if hasattr(mimg, "get_flattened_data") else mimg.getdata()
        ucols = {(r, g, b) for r, g, b, a in mp if a >= 128}
        move_colors = len(ucols)
        if move_colors > 120:
            warns.append(f"move8dir has {move_colors} unique colors (high noise/unquantized risk; aim <= 64)")

    return {
        "cid": cid,
        "name": entry.get("name", cid),
        "issues": issues,
        "warns": warns,
        "summary": {
            "h_S": ms["height"],
            "w_S": ms["width"],
            "top_S": ms["bbox"][1],
            "feet_S": ms["feet_y"],
            "meanL_S": round(ms["mean_lum"], 2),
            "bright_S": round(ms["bright_pct"], 1),
            "meanL_N": round(mn["mean_lum"], 2) if mn else None,
            "bright_N": round(mn["bright_pct"], 1) if mn else None,
            "colors_move": move_colors,
        },
    }


def render_lineup(chars, folder, out_path):
    """Render a Cast Parity Lineup on real Tank Rush floor tiles:
    Row 1: S view @ 3x (no rim = enemy readability)
    Row 2: S view @ 3x (with local rim)
    Row 3: N view @ 3x (no rim = back-view enemy readability)
    Row 4: E view @ 3x (no rim = side silhouette)
    Row 5: S view @ 1.5x true in-game zoom (nearest-ish / 2x-equivalent 84x72 box)
    """
    cids = list(chars.keys())
    col_w = 56 * 3 + 12
    pad_x = 16
    W = pad_x * 2 + len(cids) * col_w
    rows = [
        ("S (Enemy / No Rim) @3x", "S", False, 3),
        ("S (Player + Rim) @3x", "S", True, 3),
        ("N Back (Enemy / No Rim) @3x", "N", False, 3),
        ("E Side (Enemy / No Rim) @3x", "E", False, 3),
        ("S True In-Game Zoom @1.5x (No Rim)", "S", False, 1.5),
    ]

    H = 34 + sum(14 + (int(48 * sc) + 8) + 8 for _, _, _, sc in rows) + 12
    canvas = Image.new("RGBA", (W, H), (18, 16, 28, 255))
    d = ImageDraw.Draw(canvas)
    d.text((16, 10), "Tank Rush Cast Parity & Dark-Floor Contrast Lineup (Floor #2a2640)", fill=(235, 232, 245, 255))

    y = 32
    for label, dir_name, with_rim, scale in rows:
        d.text((16, y), label, fill=(180, 195, 225, 255))
        y += 14
        band_h = int(48 * scale) + 8
        floor = make_floor_bg(W - 32, band_h, tile=max(16, int(32 * scale)))
        canvas.alpha_composite(floor, (16, y))
        for idx, cid in enumerate(cids):
            entry = chars[cid]
            cell, _ = extract_pose(entry, folder, dir_name)
            if cell is None:
                continue
            if with_rim:
                rim = tuple(entry.get("rim") or RIM_BY_CHAR.get(cid, (220, 220, 220)))
                cell = apply_rim(cell, rim)
            sw, sh = int(round(cell.width * scale)), int(round(cell.height * scale))
            scaled = cell.resize((sw, sh), Image.NEAREST)
            cx = pad_x + idx * col_w + (col_w - sw) // 2
            canvas.alpha_composite(scaled, (cx, y + 4))
            if dir_name == "S" and not with_rim and scale == 3:
                d.text((pad_x + idx * col_w + 8, y + band_h - 14), cid, fill=(245, 235, 195, 255))
        y += band_h + 6

    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path)
    print(f"lineup: {out_path} ({W}x{H})")


def main():
    ap = argparse.ArgumentParser(description="Audit Tank Rush character appearance & cast parity.")
    ap.add_argument("character", nargs="?", help="Optional single character key (e.g. hiep-si)")
    ap.add_argument("--dir", default="assets/sprites", help="Sprite directory (default: assets/sprites)")
    ap.add_argument("--lineup", help="Output PNG path for Cast Parity & Dark-Floor Lineup")
    args = ap.parse_args()

    folder = Path(args.dir)
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf8"))
    all_chars = manifest["characters"]
    target_h = manifest.get("pixelHeight", 42)

    if args.character:
        if args.character not in all_chars:
            sys.exit(f"unknown character {args.character!r}; have: {', '.join(all_chars)}")
        selected = {args.character: all_chars[args.character]}
    else:
        selected = all_chars

    total_issues = 0
    total_warns = 0
    print(f"{'Character':<16} {'H(S)':>4} {'W(S)':>4} {'Top':>4} {'Feet':>4} {'L(S)':>5} {'Br%(S)':>6} {'L(N)':>5} {'Br%(N)':>6} {'Cols':>5}")
    print("-" * 74)
    for cid, entry in selected.items():
        res = audit_character(cid, entry, folder, target_h)
        s = res["summary"]
        if s:
            print(
                f"{cid:<16} {s['h_S']:>4} {s['w_S']:>4} {s['top_S']:>4} {s['feet_S']:>4} "
                f"{s['meanL_S']:>5.2f} {s['bright_S']:>5.1f}% "
                f"{(s['meanL_N'] or 0):>5.2f} {(s['bright_N'] or 0):>5.1f}% {s['colors_move']:>5}"
            )
        for e in res["issues"]:
            print(f"  ERROR [{cid}]: {e}")
            total_issues += 1
        for w in res["warns"]:
            print(f"  WARN  [{cid}]: {w}")
            total_warns += 1

    print("-" * 74)
    print(f"Audited {len(selected)} character(s): {total_issues} errors, {total_warns} warnings")

    if args.lineup:
        # Always include reference cast alongside single hero for parity comparison
        lineup_chars = dict(all_chars) if not args.character else {}
        if args.character:
            for ref in ("nam-sung-luc", "lao-thu", "ky-su-drone"):
                if ref in all_chars and ref != args.character:
                    lineup_chars[ref] = all_chars[ref]
            lineup_chars[args.character] = all_chars[args.character]
        render_lineup(lineup_chars, folder, args.lineup)

    sys.exit(1 if total_issues else 0)


if __name__ == "__main__":
    main()
