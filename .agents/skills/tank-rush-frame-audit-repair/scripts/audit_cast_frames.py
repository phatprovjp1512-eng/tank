#!/usr/bin/env python3
"""Automated cast-wide sprite sheet & frame quality auditor for Tank Rush.

Scans every sprite sheet registered in assets/sprites/manifest.json for:
  - Semi-transparent alpha pixels (0 < a < 255)
  - Cell boundary clipping (opaque pixels touching cell border)
  - Orphan stray pixels (disconnected components <= 2 px)
  - Frozen / near-duplicate adjacent frames in animation cycles
  - Horizontal waist seam gaps (sudden width drops in mid-body rows)
  - Foot anchor drift across frames
  - Missing multi-frame or 8-dir action coverage

Also optionally dumps 3x zoomed contact sheets per hero to /tmp/tank_audit/
for visual inspection with view_file.
"""
import json
import sys
from collections import deque
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
MANIFEST = ROOT / "assets" / "sprites" / "manifest.json"
SPRITE_DIR = ROOT / "assets" / "sprites"
OUT_DIR = Path("/tmp/tank_audit")


def analyze_cell(cell: Image.Image, anchor_y: int):
    w, h = cell.size
    px = cell.load()
    semi = 0
    edge_clip = []
    opaque = set()
    for y in range(h):
        for x in range(w):
            a = px[x, y][3]
            if 0 < a < 255:
                semi += 1
            if a >= 128:
                opaque.add((x, y))
                if x == 0:
                    edge_clip.append("L")
                elif x == w - 1:
                    edge_clip.append("R")
                if y == 0:
                    edge_clip.append("T")
                elif y == h - 1:
                    edge_clip.append("B")
    if not opaque:
        return {"empty": True, "semi": semi, "clip": "", "orphans": 0, "foot_y": None, "seam": False}

    # Connected components (8-connected) to detect stray floating pixels <= 2px
    seen = set()
    orphans = 0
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
            # Check if far (>=2px) from any large component
            orphans += len(comp)

    ys = [y for _, y in opaque]
    min_y, max_y = min(ys), max(ys)
    body_h = max_y - min_y + 1

    # Detect sharp waist seam (row in 45%..70% of sprite height with sudden horizontal split/drop)
    seam = False
    if body_h >= 24:
        row_counts = {}
        for x, y in opaque:
            row_counts[y] = row_counts.get(y, 0) + 1
        for y in range(min_y + int(body_h * 0.45), min_y + int(body_h * 0.72)):
            prev_c = row_counts.get(y - 1, 0)
            cur_c = row_counts.get(y, 0)
            next_c = row_counts.get(y + 1, 0)
            if prev_c >= 10 and next_c >= 10 and cur_c <= min(prev_c, next_c) * 0.45:
                seam = True
                break

    return {
        "empty": False,
        "semi": semi,
        "clip": "".join(sorted(set(edge_clip))),
        "orphans": orphans,
        "foot_y": max_y,
        "height": body_h,
        "seam": seam,
        "pixels": opaque,
    }


def frame_diff_pct(c1: Image.Image, c2: Image.Image) -> float:
    p1, p2 = c1.load(), c2.load()
    w, h = c1.size
    diff = 0
    union = 0
    for y in range(h):
        for x in range(w):
            a1, a2 = p1[x, y], p2[x, y]
            if a1[3] >= 128 or a2[3] >= 128:
                union += 1
                if a1 != a2:
                    diff += 1
    return (diff / union * 100.0) if union else 0.0


def main():
    make_previews = "--previews" in sys.argv
    if make_previews:
        OUT_DIR.mkdir(parents=True, exist_ok=True)

    data = json.loads(MANIFEST.read_text())
    heroes = data.get("heroes") or data.get("characters") or data

    print("=== TANK RUSH CAST-WIDE FRAME AUDIT ===\n")
    for hero_key, cfg in heroes.items():
        if not isinstance(cfg, dict):
            continue
        print(f"## HERO: {hero_key}")
        for sheet_key, spec in cfg.items():
            if not isinstance(spec, dict) or "file" not in spec:
                continue
            path = SPRITE_DIR / spec["file"]
            if not path.exists():
                print(f"  [MISSING] {sheet_key}: {spec['file']}")
                continue
            im = Image.open(path).convert("RGBA")
            cols, rows = spec["cols"], spec["rows"]
            cw, ch = spec["cellW"], spec["cellH"]
            ay = spec.get("anchor", [cw // 2, ch - 2])[1]

            issues = []
            semi_total = 0
            clips = set()
            orphan_cells = 0
            seam_cells = 0
            frozen_pairs = 0
            foot_ys = []
            min_diff = 100.0
            max_diff = 0.0

            for r in range(rows):
                prev_cell = None
                for c in range(cols):
                    cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
                    st = analyze_cell(cell, ay)
                    semi_total += st["semi"]
                    if st["clip"]:
                        clips.update(st["clip"])
                    if st["orphans"] > 0:
                        orphan_cells += 1
                    if st["seam"]:
                        seam_cells += 1
                    if st["foot_y"] is not None:
                        foot_ys.append(st["foot_y"])
                    if prev_cell is not None and cols > 1:
                        dp = frame_diff_pct(prev_cell, cell)
                        min_diff = min(min_diff, dp)
                        max_diff = max(max_diff, dp)
                        if dp < 2.0:
                            frozen_pairs += 1
                    prev_cell = cell

            if semi_total:
                issues.append(f"semi_alpha={semi_total}px")
            if clips:
                issues.append(f"clip={''.join(sorted(clips))}")
            if orphan_cells:
                issues.append(f"orphan_cells={orphan_cells}/{cols*rows}")
            if seam_cells:
                issues.append(f"SEAM_CELLS={seam_cells}")
            if frozen_pairs:
                issues.append(f"FROZEN_ADJ={frozen_pairs}")
            if foot_ys and (max(foot_ys) - min(foot_ys)) > 5 and sheet_key in ("move8dir", "idle8dir"):
                issues.append(f"foot_drift={min(foot_ys)}..{max(foot_ys)}")
            if cols == 1 and rows >= 4:
                issues.append("SINGLE_FRAME_ACTION(1col)")
            if rows == 4 and "4dir" in spec["file"]:
                issues.append("4DIR_ONLY")

            diff_str = f"diff={min_diff:.1f}%..{max_diff:.1f}%" if cols > 1 else "1-col"
            flag = " | ".join(issues) if issues else "CLEAN"
            print(f"  - {sheet_key:14s} ({spec['file']:32s}) {cols}x{rows} {cw}x{ch} | {diff_str:16s} | {flag}")

            if make_previews:
                scale = 3 if im.width <= 450 and im.height <= 480 else 2
                bg = Image.new("RGBA", (im.width * scale, im.height * scale), (42, 38, 64, 255))
                bg.alpha_composite(im.resize((im.width * scale, im.height * scale), Image.NEAREST))
                bg.save(OUT_DIR / f"{hero_key}__{sheet_key}.png")
        print()


if __name__ == "__main__":
    main()
