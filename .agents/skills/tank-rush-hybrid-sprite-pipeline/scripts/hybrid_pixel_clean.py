#!/usr/bin/env python3
"""Deterministic Image-to-42px Painterly Pixel-Art Cleaner for Tank Rush.

Converts a reference-anchored multi-view turnaround PNG (e.g. from generate_image)
into crisp, binary-alpha, shared-palette 56x48 Tank Rush sprite cells (S, SE, E, NE, N)
with feet pinned at y=46, crown at y=4..5, zero background halos, and 54-60 locked colors.

Usage:
    python3 .agents/skills/tank-rush-hybrid-sprite-pipeline/scripts/hybrid_pixel_clean.py \
        <input.png> --out <out_dir> [--views S,SE,E,NE,N] [--height 42] [--colors 58] [--tol 42]
"""
import argparse
import collections
import math
from pathlib import Path
from PIL import Image


def color_dist(c1, c2):
    return math.sqrt((c1[0] - c2[0]) ** 2 + (c1[1] - c2[1]) ** 2 + (c1[2] - c2[2]) ** 2)


def detect_bg_color(im):
    """Sample the 4 corners and border edges to determine the dominant background RGB."""
    w, h = im.size
    px = im.load()
    samples = []
    for x in (2, w // 4, w // 2, 3 * w // 4, w - 3):
        samples.append(px[x, 2][:3])
        samples.append(px[x, h - 3][:3])
    for y in (2, h // 3, 2 * h // 3, h - 3):
        samples.append(px[2, y][:3])
        samples.append(px[w - 3, y][:3])
    # Quantize slightly to find mode
    buckets = collections.Counter((r // 4 * 4, g // 4 * 4, b // 4 * 4) for r, g, b in samples)
    mode = buckets.most_common(1)[0][0]
    near = [s for s in samples if color_dist(s, mode) < 28]
    r = round(sum(s[0] for s in near) / len(near))
    g = round(sum(s[1] for s in near) / len(near))
    b = round(sum(s[2] for s in near) / len(near))
    return (r, g, b)


def remove_background_and_dehalo(im, bg_rgb, tol=46, chroma_mode=False):
    """Flood-fill exterior bg + enclosed bg holes (e.g. between legs/arms), then dehalo edges."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()

    def is_bg(rgb):
        if chroma_mode:
            r, g, b = rgb
            if bg_rgb[1] > 180 and bg_rgb[0] < 90 and bg_rgb[2] < 90:
                return (g - max(r, b) > 45) or color_dist(rgb, bg_rgb) < tol
            if bg_rgb[0] > 180 and bg_rgb[2] > 180 and bg_rgb[1] < 90:
                return (min(r, b) - g > 45) or color_dist(rgb, bg_rgb) < tol
        return color_dist(rgb, bg_rgb) < tol

    # 1. Flood-fill from all 4 borders
    bg_mask = [[False] * w for _ in range(h)]
    q = collections.deque()
    for x in range(w):
        for y in (0, h - 1):
            if px[x, y][3] < 20 or is_bg(px[x, y][:3]):
                bg_mask[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not bg_mask[y][x] and (px[x, y][3] < 20 or is_bg(px[x, y][:3])):
                bg_mask[y][x] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not bg_mask[ny][nx]:
                p = px[nx, ny]
                if p[3] < 20 or is_bg(p[:3]):
                    bg_mask[ny][nx] = True
                    q.append((nx, ny))

    # 2. Also remove interior enclosed background holes (e.g. inside chakram rings or between legs)
    hole_tol = tol * 0.72
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if bg_mask[y][x]:
                continue
            rgb = px[x, y][:3]
            if chroma_mode:
                r, g, b = rgb
                hit = (
                    (bg_rgb[1] > 180 and bg_rgb[0] < 90 and bg_rgb[2] < 90 and g - max(r, b) > 55)
                    or (bg_rgb[0] > 180 and bg_rgb[2] > 180 and bg_rgb[1] < 90 and min(r, b) - g > 55)
                    or color_dist(rgb, bg_rgb) < hole_tol
                )
            else:
                hit = color_dist(rgb, bg_rgb) < hole_tol
            if hit:
                bg_mask[y][x] = True

    # 3. Single surgical fringe pass: strip ONLY pixels visibly contaminated by bg chroma/color,
    #    preserving crisp dark selective outlines and thin metallic weapon rims!
    fringe_tol = tol * 1.15
    to_strip = []
    for y in range(h):
        for x in range(w):
            if bg_mask[y][x]:
                continue
            adj_bg = any(
                0 <= x + dx < w and 0 <= y + dy < h and bg_mask[y + dy][x + dx]
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
            )
            if not adj_bg:
                continue
            rgb = px[x, y][:3]
            if chroma_mode:
                r, g, b = rgb
                if bg_rgb[1] > 180 and bg_rgb[0] < 90 and bg_rgb[2] < 90 and g - max(r, b) > 32:
                    to_strip.append((x, y))
                elif bg_rgb[0] > 180 and bg_rgb[2] > 180 and bg_rgb[1] < 90 and min(r, b) - g > 32:
                    to_strip.append((x, y))
            elif color_dist(rgb, bg_rgb) < fringe_tol:
                to_strip.append((x, y))
    for x, y in to_strip:
        bg_mask[y][x] = True

    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    opx = out.load()
    for y in range(h):
        for x in range(w):
            if not bg_mask[y][x]:
                r, g, b, _ = px[x, y]
                # Neutralize any mild residual chroma spill on surviving boundary pixels
                if chroma_mode:
                    if bg_rgb[0] > 180 and bg_rgb[2] > 180 and bg_rgb[1] < 90 and min(r, b) - g > 14:
                        spill = min(r, b) - g
                        r = max(0, r - int(spill * 0.65))
                        b = max(0, b - int(spill * 0.65))
                    elif bg_rgb[1] > 180 and bg_rgb[0] < 90 and bg_rgb[2] < 90 and g - max(r, b) > 14:
                        spill = g - max(r, b)
                        g = max(0, g - int(spill * 0.65))
                opx[x, y] = (r, g, b, 255)
    return out


def split_horizontal_views(im, expected=5):
    """Split a single horizontal row of sprites into individual tight crops left-to-right."""
    w, h = im.size
    px = im.load()
    col_counts = [sum(1 for y in range(h) if px[x, y][3] > 0) for x in range(w)]
    # Find contiguous opaque column spans (ignore tiny 1-3px specks)
    spans = []
    in_span = False
    x0 = 0
    min_h = max(3, int(h * 0.03))
    for x, cnt in enumerate(col_counts):
        if cnt >= min_h and not in_span:
            x0 = x
            in_span = True
        elif cnt < min_h and in_span:
            if x - x0 >= max(8, w // (expected * 8)):
                spans.append([x0, x])
            in_span = False
    if in_span and w - x0 >= max(8, w // (expected * 8)):
        spans.append([x0, w])

    # Merge tiny gaps inside a single figure if we found more spans than expected
    while len(spans) > expected:
        gaps = [(spans[i + 1][0] - spans[i][1], i) for i in range(len(spans) - 1)]
        _, idx = min(gaps)
        spans[idx][1] = spans[idx + 1][1]
        spans.pop(idx + 1)

    # If fewer than expected (e.g. slight overlap), split the widest span at its minimum density valley
    while len(spans) < expected and spans:
        widest = max(range(len(spans)), key=lambda i: spans[i][1] - spans[i][0])
        a, b = spans[widest]
        mid0, mid1 = a + (b - a) // 3, a + 2 * (b - a) // 3
        split_x = min(range(mid0, mid1), key=lambda x: col_counts[x])
        spans[widest:widest + 1] = [[a, split_x], [split_x, b]]

    crops = []
    for a, b in spans:
        sub = im.crop((a, 0, b, h))
        bb = sub.getbbox()
        if bb:
            crops.append(sub.crop(bb))
    return crops


def despeckle(im, min_cluster=3):
    """Remove isolated tiny opaque islands (< min_cluster pixels) using 4-connectivity."""
    w, h = im.size
    px = im.load()
    seen = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if px[x, y][3] == 0 or seen[y][x]:
                continue
            comp = []
            q = collections.deque([(x, y)])
            seen[y][x] = True
            while q:
                cx, cy = q.popleft()
                comp.append((cx, cy))
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and px[nx, ny][3] > 0:
                        seen[ny][nx] = True
                        q.append((nx, ny))
            if len(comp) < min_cluster:
                for cx, cy in comp:
                    px[cx, cy] = (0, 0, 0, 0)
    return im


def normalize_to_cell(crop, target_h=42, cell_w=56, cell_h=48, anchor_x=28, anchor_y=46, bg_rgb=None, chroma_mode=False):
    """Downscale cleanly to exact 42px height, binary alpha, dehalo, centered in 56x48 at [28,46]."""
    cw, ch = crop.size
    scale = target_h / float(ch)
    nw = max(1, min(cell_w - 2, round(cw * scale)))
    nh = max(1, min(cell_h - 2, round(ch * scale)))

    # Premultiplied-free crisp resampling: resample RGB over nearest opaque fill so transparent edges never darken/bleed!
    filled = crop.copy()
    fpx = filled.load()
    # Expand edge RGB into transparent pixels by 4 passes so LANCZOS never mixes (0,0,0) into borders
    for _ in range(4):
        updates = []
        for y in range(ch):
            for x in range(cw):
                if fpx[x, y][3] > 0:
                    continue
                rs = gs = bs = cnt = 0
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < cw and 0 <= ny < ch and fpx[nx, ny][3] > 0:
                        r, g, b, _ = fpx[nx, ny]
                        rs += r; gs += g; bs += b; cnt += 1
                if cnt:
                    updates.append((x, y, (rs // cnt, gs // cnt, bs // cnt, 1)))
        for x, y, val in updates:
            fpx[x, y] = val

    rgb_small = filled.convert("RGB").resize((nw, nh), Image.LANCZOS)
    alpha_small = crop.split()[3].resize((nw, nh), Image.LANCZOS)

    small = Image.new("RGBA", (nw, nh), (0, 0, 0, 0))
    rpx, apx, spx = rgb_small.load(), alpha_small.load(), small.load()
    for y in range(nh):
        for x in range(nw):
            if apx[x, y] >= 96:
                r, g, b = rpx[x, y]
                if chroma_mode and bg_rgb is not None:
                    # Clamp residual chroma tint on boundary pixels
                    if bg_rgb[1] > 180 and bg_rgb[0] < 90 and bg_rgb[2] < 90 and g > max(r, b) + 32:
                        g = max(r, b) + 8
                    elif bg_rgb[0] > 180 and bg_rgb[2] > 180 and bg_rgb[1] < 90 and min(r, b) > g + 32:
                        r = max(0, r - 24); b = max(0, b - 24)
                spx[x, y] = (r, g, b, 255)

    despeckle(small, min_cluster=3)
    bb = small.getbbox()
    if bb:
        small = small.crop(bb)
    nw, nh = small.size

    # Center horizontally by center-of-mass of torso/head (robust against asymmetric held weapons/ponytails)
    spx = small.load()
    xs = [x for y in range(nh) for x in range(nw) if spx[x, y][3] > 0]
    com_x = round(sum(xs) / len(xs)) if xs else nw // 2
    ox = anchor_x - com_x
    ox = max(1, min(cell_w - nw - 1, ox))
    oy = anchor_y - nh + 1
    oy = max(1, min(cell_h - nh - 1, oy))

    cell = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
    cell.paste(small, (ox, oy), small)
    return cell


def quantize_shared_palette(cells, max_colors=58):
    """Quantize all views together onto ONE shared cohesive palette (strict binary alpha)."""
    cw, ch = cells[0].size
    strip = Image.new("RGBA", (cw * len(cells), ch), (0, 0, 0, 0))
    for i, c in enumerate(cells):
        strip.paste(c, (i * cw, 0))

    # Collect opaque pixels only so transparent pixels never steal a palette slot
    px = strip.load()
    opaque = [px[x, y][:3] for y in range(ch) for x in range(strip.size[0]) if px[x, y][3] > 0]
    if not opaque:
        return cells
    sample = Image.new("RGB", (len(opaque), 1))
    sample.putdata(opaque)
    pal_im = sample.quantize(colors=max_colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal_data = pal_im.getpalette()[: max_colors * 3]
    palette = [(pal_data[i], pal_data[i + 1], pal_data[i + 2]) for i in range(0, len(pal_data), 3)]

    def nearest(rgb):
        best = palette[0]
        bd = 10 ** 9
        r, g, b = rgb
        for pr, pg, pb in palette:
            # Perceptual weighted distance
            d = 2 * (r - pr) ** 2 + 4 * (g - pg) ** 2 + 3 * (b - pb) ** 2
            if d < bd:
                bd = d
                best = (pr, pg, pb)
        return best

    cache = {}
    out_cells = []
    for c in cells:
        nc = Image.new("RGBA", c.size, (0, 0, 0, 0))
        cpx, npx = c.load(), nc.load()
        for y in range(ch):
            for x in range(cw):
                if cpx[x, y][3] > 0:
                    rgb = cpx[x, y][:3]
                    if rgb not in cache:
                        cache[rgb] = nearest(rgb)
                    r, g, b = cache[rgb]
                    npx[x, y] = (r, g, b, 255)
        out_cells.append(nc)
    return out_cells


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input", help="Path to multi-view turnaround PNG")
    ap.add_argument("--out", required=True, help="Output directory")
    ap.add_argument("--views", default="S,SE,E,NE,N", help="Comma-separated view names left-to-right")
    ap.add_argument("--height", type=int, default=42, help="Target sprite pixel height (default: 42)")
    ap.add_argument("--colors", type=int, default=56, help="Shared quantized color budget (default: 56)")
    ap.add_argument("--tol", type=float, default=44.0, help="Background flood-fill RGB tolerance")
    ap.add_argument("--chroma", action="store_true", help="Enable magenta/green chroma-key fringe cleanup")
    args = ap.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    view_names = [v.strip() for v in args.views.split(",") if v.strip()]

    raw = Image.open(args.input).convert("RGBA")
    bg_rgb = detect_bg_color(raw)
    is_chroma = args.chroma or (
        (bg_rgb[1] > 180 and bg_rgb[0] < 90 and bg_rgb[2] < 90)
        or (bg_rgb[0] > 180 and bg_rgb[2] > 180 and bg_rgb[1] < 90)
    )
    print(f"Detected bg={bg_rgb} chroma={is_chroma} input={raw.size}")

    keyed = remove_background_and_dehalo(raw, bg_rgb, tol=args.tol, chroma_mode=is_chroma)
    crops = split_horizontal_views(keyed, expected=len(view_names))
    if len(crops) != len(view_names):
        raise SystemExit(f"Expected {len(view_names)} views, found {len(crops)}")

    cells = [
        normalize_to_cell(c, target_h=args.height, bg_rgb=bg_rgb, chroma_mode=is_chroma)
        for c in crops
    ]
    cells = quantize_shared_palette(cells, max_colors=args.colors)

    strip = Image.new("RGBA", (56 * len(cells), 48), (0, 0, 0, 0))
    prev = Image.new("RGBA", (56 * 4 * len(cells), 48 * 4), (42, 38, 64, 255))
    for i, (name, cell) in enumerate(zip(view_names, cells)):
        cell.save(out_dir / f"{name}.png")
        strip.paste(cell, (i * 56, 0))
        z = cell.resize((56 * 4, 48 * 4), Image.NEAREST)
        prev.paste(z, (i * 56 * 4, 0), z)
        bb = cell.getbbox()
        print(f"  {name:2s}: bbox={bb} H={bb[3]-bb[1] if bb else 0} W={bb[2]-bb[0] if bb else 0}")

    strip.save(out_dir / "views_clean.png")
    prev.save(out_dir / "views_preview_4x.png")
    uniq = len({p[:3] for p in strip.get_flattened_data() if p[3] > 0} if hasattr(strip, "get_flattened_data") else {p[:3] for p in strip.getdata() if p[3] > 0})
    print(f"Wrote {out_dir / 'views_clean.png'} & views_preview_4x.png ({uniq} unique colors)")


if __name__ == "__main__":
    main()
