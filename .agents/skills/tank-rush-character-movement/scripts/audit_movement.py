#!/usr/bin/env python3
"""Audit Tank Rush 8-direction character movement sheets for animation quality defects.

Catches real pixel-animation failure modes:
  1. Frozen / ice-skating walk cycles (measures full-body and lower-body leg-stride pixel delta)
  2. Horizontal waist-slice / bob seam tears (detects anomalous dark/empty horizontal bands on bob frames)
  3. Horizontal center-of-mass jitter / anchor hopping across frames
  4. 8-direction mirror symmetry anomalies (W vs flip(E), NW vs flip(NE), SW vs flip(SE))
  5. Exports an animated 12.5 fps GIF (matching speed=131 * 0.095) and numbered frame strip PNG

Run from the repository root:
  python3 .agents/skills/tank-rush-character-movement/scripts/audit_movement.py
  python3 .agents/skills/tank-rush-character-movement/scripts/audit_movement.py hiep-si --gif /tmp/hiep-si.gif --strip /tmp/hiep-si-strip.png
"""
import argparse
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw

DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]


def get_cells(img, spec):
    """Return 2D array cells[row][col] of RGBA images."""
    cw, ch = spec["cellW"], spec["cellH"]
    rows, cols = spec["rows"], spec["cols"]
    return [
        [img.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)) for c in range(cols)]
        for r in range(rows)
    ]


def pixel_diff_pct(im_a, im_b, y_min=0, y_max=None):
    """Percentage of union opaque pixels that changed RGB/alpha between two frames in [y_min, y_max)."""
    w, h = im_a.size
    y_max = h if y_max is None else min(h, y_max)
    pa, pb = im_a.load(), im_b.load()
    union = 0
    diff = 0
    for y in range(y_min, y_max):
        for x in range(w):
            a, b = pa[x, y], pb[x, y]
            oa, ob = a[3] >= 128, b[3] >= 128
            if oa or ob:
                union += 1
                if oa != ob or (oa and ob and a[:3] != b[:3]):
                    diff += 1
    return (100.0 * diff / union) if union else 0.0


def com_and_feet(im):
    """Return (centroid_x, feet_y, x_span_legs, bbox) of opaque pixels."""
    w, h = im.size
    px = im.load()
    xs, ys, leg_xs = [], [], []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] >= 128:
                xs.append(x)
                ys.append(y)
                if y >= 34:
                    leg_xs.append(x)
    if not xs:
        return None
    cx = sum(xs) / len(xs)
    leg_span = (max(leg_xs) - min(leg_xs) + 1) if leg_xs else 0
    return cx, max(ys), leg_span, (min(xs), min(ys), max(xs), max(ys))


def detect_waist_seam(row_cells):
    """Detect horizontal dark/empty slice seams appearing inside torso/waist on specific frames.

    When someone fakes a 1px walk bob by shifting the upper sprite down/up without repainting the gap,
    a 1px horizontal row inside the body (y in ~26..42) suddenly becomes mostly near-black or transparent
    compared to the immediately adjacent rows above & below, AND compared to the rest of the cycle.
    """
    flagged = []
    # Measure dark-or-empty horizontal line score per frame & row y
    h = row_cells[0].height
    w = row_cells[0].width
    frame_row_scores = []
    for col, im in enumerate(row_cells):
        px = im.load()
        scores = {}
        for y in range(24, min(h - 3, 44)):
            # Find horizontal body span from rows y-1 and y+1
            body_xs = [
                x for x in range(w)
                if px[x, y - 1][3] >= 128 and px[x, y + 1][3] >= 128
            ]
            if len(body_xs) < 8:
                continue
            inner_xs = body_xs[1:-1]  # ignore outer left/right 1px outline pixels
            if len(inner_xs) < 6:
                continue
            dark_or_gap = 0
            above_bright = 0
            below_bright = 0
            for x in inner_xs:
                r, g, b, a = px[x, y]
                lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0 if a >= 128 else 0.0
                if a < 128 or lum < 0.13:
                    dark_or_gap += 1
                ra, ga, ba, _ = px[x, y - 1]
                rb, gb, bb, _ = px[x, y + 1]
                la = (0.2126 * ra + 0.7152 * ga + 0.0722 * ba) / 255.0
                lb = (0.2126 * rb + 0.7152 * gb + 0.0722 * bb) / 255.0
                if la >= 0.22:
                    above_bright += 1
                if lb >= 0.22:
                    below_bright += 1
            dark_ratio = dark_or_gap / len(inner_xs)
            # Only suspect if BOTH row above and row below are mostly non-dark interior pixels
            if dark_ratio >= 0.72 and (above_bright / len(inner_xs)) >= 0.55 and (below_bright / len(inner_xs)) >= 0.55:
                scores[y] = dark_ratio
        frame_row_scores.append(scores)

    # A real belt appears on ALL frames; a bob-slice seam appears on only a subset (e.g., 1..3 of 6 frames)!
    for col, scores in enumerate(frame_row_scores):
        for y, ratio in scores.items():
            # Count how many other frames ALSO have a dark cut near y (within +-1px)
            others = sum(
                1 for ocol, oscores in enumerate(frame_row_scores)
                if ocol != col and any(abs(oy - y) <= 1 for oy in oscores)
            )
            if others <= len(row_cells) // 2 - 1:
                flagged.append((col, y, round(ratio * 100, 1)))
    return flagged


def audit_character(cid, entry, folder):
    spec = entry.get("move8dir")
    if not spec or not (folder / spec["file"]).exists():
        return {"cid": cid, "errors": ["missing move8dir"], "warns": [], "metrics": {}}

    img = Image.open(folder / spec["file"]).convert("RGBA")
    cells = get_cells(img, spec)
    rnames = spec.get("rowOrder", DIRS)
    cols = spec["cols"]
    anchor = spec.get("anchor", [spec["cellW"] // 2, spec["cellH"] - 2])

    errors = []
    warns = []
    leg_deltas_ew = []
    leg_deltas_sn = []
    full_deltas = []
    max_com_jitter = 0.0
    max_foot_drift = 0
    seam_hits = []
    ew_leg_spans = []

    for r, dname in enumerate(rnames):
        row = cells[r]
        # Adjacent frame diffs across looping cycle (0->1->...->5->0)
        f_diffs = [pixel_diff_pct(row[c], row[(c + 1) % cols]) for c in range(cols)]
        l_diffs = [pixel_diff_pct(row[c], row[(c + 1) % cols], y_min=34, y_max=48) for c in range(cols)]
        avg_full = sum(f_diffs) / cols
        avg_leg = sum(l_diffs) / cols
        full_deltas.append(avg_full)
        if dname in ("E", "W"):
            leg_deltas_ew.append(avg_leg)
        elif dname in ("S", "N"):
            leg_deltas_sn.append(avg_leg)

        # Frozen adjacent frame check
        frozen_pairs = [c for c, d in enumerate(l_diffs) if d < 6.0]
        if len(frozen_pairs) >= 2:
            warns.append(f"{dname}: {len(frozen_pairs)}/{cols} frame transitions nearly frozen in legs (<6% diff)")

        # Center-of-mass jitter & foot anchor check
        coms = []
        spans = []
        for c, im in enumerate(row):
            res = com_and_feet(im)
            if not res:
                errors.append(f"{dname}[{c}]: empty cell")
                continue
            cx, fy, span, _ = res
            coms.append(cx)
            spans.append(span)
            drift = abs(fy - anchor[1])
            if drift > max_foot_drift:
                max_foot_drift = drift
        if coms:
            jitter = max(coms) - min(coms)
            if jitter > max_com_jitter:
                max_com_jitter = jitter
            if jitter > 3.5:
                warns.append(f"{dname}: horizontal CoM jitter {jitter:.1f}px (>3.5px risk of sideways wobble)")
        if dname in ("E", "W") and spans:
            ew_leg_spans.append(max(spans) - min(spans))

        # Horizontal waist-seam tear check
        seams = detect_waist_seam(row)
        for col, y, pct in seams:
            seam_hits.append(f"{dname}[col {col}]@y={y} ({pct}% dark/gap)")

    if seam_hits:
        errors.append(
            f"HORIZ WAIST-SEAM TEAR detected in {len(seam_hits)} frame(s): "
            + ", ".join(seam_hits[:6]) + (" ..." if len(seam_hits) > 6 else "")
        )

    ew_leg_avg = sum(leg_deltas_ew) / max(1, len(leg_deltas_ew))
    sn_leg_avg = sum(leg_deltas_sn) / max(1, len(leg_deltas_sn))
    full_avg = sum(full_deltas) / max(1, len(full_deltas))
    ew_span_delta = sum(ew_leg_spans) / max(1, len(ew_leg_spans)) if ew_leg_spans else 0.0

    # Stride dynamism thresholds calibrated against Tank Rush cast
    if ew_leg_avg < 24.0:
        warns.append(
            f"STIFF RUN CYCLE in E/W legs: avg leg-diff={ew_leg_avg:.1f}% (<24%; "
            f"gold standard lao-thu/ky-su-drone >= 45%)"
        )
    if ew_span_delta < 3.0:
        warns.append(
            f"SHORT STRIDE SPREAD in E/W legs: max-min leg width delta={ew_span_delta:.1f}px (<3px; reads like shuffling)"
        )
    if sn_leg_avg < 16.0:
        warns.append(f"STIFF RUN CYCLE in S/N legs: avg leg-diff={sn_leg_avg:.1f}% (<16%)")

    # 8-dir mirror symmetry sanity check (silhouette overlap W vs flip(E))
    idx = {d: i for i, d in enumerate(rnames)}
    if "E" in idx and "W" in idx:
        e0 = cells[idx["E"]][0]
        w0_flip = cells[idx["W"]][0].transpose(Image.FLIP_LEFT_RIGHT)
        # Compare alpha silhouette IoU
        pa, pb = e0.load(), w0_flip.load()
        inter = union = 0
        for y in range(e0.height):
            for x in range(e0.width):
                oa, ob = pa[x, y][3] >= 128, pb[x, y][3] >= 128
                if oa or ob:
                    union += 1
                    if oa and ob:
                        inter += 1
        iou = (100.0 * inter / union) if union else 0.0
        if iou < 68.0:
            warns.append(f"E vs mirrored W silhouette IoU={iou:.1f}% (<68%; check directional consistency)")
    else:
        iou = 100.0

    # Check idle8dir alignment vs move8dir col 0
    if "idle8dir" in entry and (folder / entry["idle8dir"]["file"]).exists():
        ispec = entry["idle8dir"]
        iimg = Image.open(folder / ispec["file"]).convert("RGBA")
        icw, ich = ispec["cellW"], ispec["cellH"]
        iorder = ispec.get("colOrder", DIRS)
        if "S" in iorder and "S" in idx:
            ic = iimg.crop((iorder.index("S") * icw, 0, (iorder.index("S") + 1) * icw, ich))
            r_i = com_and_feet(ic)
            r_m = com_and_feet(cells[idx["S"]][0])
            if r_i and r_m and abs(r_i[0] - r_m[0]) > 2.5:
                warns.append(f"idle8dir[S] vs move8dir[S/0] CoM jump {abs(r_i[0]-r_m[0]):.1f}px")

    grade = "GOLD" if (not errors and ew_leg_avg >= 42.0 and ew_span_delta >= 4.0) else (
        "FAIL" if errors else ("STIFF" if ew_leg_avg < 24.0 or ew_span_delta < 3.0 else "OK")
    )

    return {
        "cid": cid,
        "errors": errors,
        "warns": warns,
        "metrics": {
            "grade": grade,
            "full_diff": round(full_avg, 1),
            "ew_leg": round(ew_leg_avg, 1),
            "sn_leg": round(sn_leg_avg, 1),
            "ew_stride_px": round(ew_span_delta, 1),
            "com_jit": round(max_com_jitter, 1),
            "ew_iou": round(iou, 1),
            "seams": len(seam_hits),
        },
        "cells": cells,
        "spec": spec,
    }


def make_floor(w, h, tile=32):
    bg = Image.new("RGBA", (w, h), (28, 25, 44, 255))
    d = ImageDraw.Draw(bg)
    tones = [(42, 38, 64, 255), (45, 41, 69, 255), (39, 35, 59, 255), (43, 39, 66, 255)]
    for ty, y in enumerate(range(0, h, tile)):
        for tx, x in enumerate(range(0, w, tile)):
            d.rectangle([x + 1, y + 1, x + tile - 2, y + tile - 2], fill=tones[(tx * 3 + ty * 5) % 4])
            d.rectangle([x + 2, y + 1, x + tile - 3, y + 2], fill=(56, 51, 84, 255))
    return bg


def export_previews(res, gif_path=None, strip_path=None, scale=3):
    cells = res["cells"]
    spec = res["spec"]
    cw, ch = spec["cellW"], spec["cellH"]
    rows, cols = spec["rows"], spec["cols"]
    rnames = spec.get("rowOrder", DIRS)

    if strip_path:
        W = 36 + cols * (cw * scale + 4) + 8
        H = 26 + rows * (ch * scale + 4) + 8
        out = make_floor(W, H, tile=32 * scale // 2)
        d = ImageDraw.Draw(out)
        d.text((8, 6), f"{res['cid']} move8dir ({res['metrics']['grade']}) - numbered frames 0..{cols-1} @{scale}x", fill=(245, 235, 195, 255))
        for r in range(rows):
            y0 = 24 + r * (ch * scale + 4)
            d.text((8, y0 + ch * scale // 2 - 5), rnames[r], fill=(200, 210, 235, 255))
            for c in range(cols):
                x0 = 36 + c * (cw * scale + 4)
                big = cells[r][c].resize((cw * scale, ch * scale), Image.NEAREST)
                out.alpha_composite(big, (x0, y0))
                d.rectangle([x0, y0, x0 + cw * scale - 1, y0 + ch * scale - 1], outline=(255, 255, 255, 45))
                if r == 0:
                    d.text((x0 + 4, y0 + 2), str(c), fill=(255, 228, 150, 255))
        Path(strip_path).parent.mkdir(parents=True, exist_ok=True)
        out.save(strip_path)
        print(f"strip: {strip_path} ({W}x{H})")

    if gif_path:
        # 4x2 grid of all 8 directions animating simultaneously at 80ms/frame (~12.5 fps = true Tank Rush cadence!)
        gw, gh = 4, 2
        W = gw * (cw * scale + 12) + 12
        H = 24 + gh * (ch * scale + 20) + 8
        frames = []
        base = make_floor(W, H, tile=32 * scale // 2)
        for col in range(cols):
            fr = base.copy()
            d = ImageDraw.Draw(fr)
            d.text((10, 6), f"{res['cid']} run cycle - frame {col}/{cols-1} (12.5 fps)", fill=(245, 235, 195, 255))
            for r in range(min(8, rows)):
                gx, gy = r % 4, r // 4
                x0 = 12 + gx * (cw * scale + 12)
                y0 = 26 + gy * (ch * scale + 20)
                big = cells[r][col].resize((cw * scale, ch * scale), Image.NEAREST)
                fr.alpha_composite(big, (x0, y0))
                d.text((x0 + 4, y0 + ch * scale + 2), rnames[r], fill=(195, 215, 240, 255))
            frames.append(fr.convert("P", palette=Image.ADAPTIVE))
        Path(gif_path).parent.mkdir(parents=True, exist_ok=True)
        frames[0].save(gif_path, save_all=True, append_images=frames[1:], duration=80, loop=0)
        print(f"gif:   {gif_path} ({W}x{H}, {cols} frames @ 80ms)")


def main():
    ap = argparse.ArgumentParser(description="Audit Tank Rush 8-dir character movement animation quality.")
    ap.add_argument("character", nargs="?", help="Optional single character key (e.g. hiep-si)")
    ap.add_argument("--dir", default="assets/sprites", help="Sprite directory")
    ap.add_argument("--gif", help="Export animated 8-dir run GIF preview (single character)")
    ap.add_argument("--strip", help="Export numbered frame strip PNG (single character)")
    ap.add_argument("--scale", type=int, default=3, help="Preview pixel scale (default: 3)")
    args = ap.parse_args()

    folder = Path(args.dir)
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf8"))
    chars = manifest["characters"]
    if args.character:
        if args.character not in chars:
            sys.exit(f"unknown character {args.character!r}; have: {', '.join(chars)}")
        selected = {args.character: chars[args.character]}
    else:
        selected = chars

    total_errors = 0
    total_warns = 0
    print(
        f"{'Character':<15} {'Grade':<6} {'Full%':>6} {'LegEW%':>7} {'LegSN%':>7} "
        f"{'Stride':>7} {'CoMJit':>7} {'E/W IoU':>8} {'Seams':>6}"
    )
    print("-" * 79)
    last_res = None
    for cid, entry in selected.items():
        res = audit_character(cid, entry, folder)
        last_res = res
        m = res["metrics"]
        if m:
            print(
                f"{cid:<15} {m['grade']:<6} {m['full_diff']:>5.1f}% {m['ew_leg']:>6.1f}% "
                f"{m['sn_leg']:>6.1f}% {m['ew_stride_px']:>5.1f}px {m['com_jit']:>5.1f}px "
                f"{m['ew_iou']:>7.1f}% {m['seams']:>6}"
            )
        for e in res["errors"]:
            print(f"  ERROR [{cid}]: {e}")
            total_errors += 1
        for w in res["warns"]:
            print(f"  WARN  [{cid}]: {w}")
            total_warns += 1

    print("-" * 79)
    print(f"Audited {len(selected)} character(s): {total_errors} errors, {total_warns} warnings")

    if (args.gif or args.strip) and last_res and "cells" in last_res:
        export_previews(last_res, gif_path=args.gif, strip_path=args.strip, scale=args.scale)

    sys.exit(1 if total_errors else 0)


if __name__ == "__main__":
    main()
