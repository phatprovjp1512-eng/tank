#!/usr/bin/env python3
"""Chiến Binh Vòng Đao (chakram warrior, female) — Painterly 42px Anime-Chibi Sprite Builder.

Built via Tank Rush's Reference-Anchored Hybrid Sprite Pipeline
(.agents/skills/tank-rush-hybrid-sprite-pipeline):
  - Source of truth: assets/art-src/vong-dao/base_5dir.png (5 cleaned painterly 42px
    turnaround views S, SE, E, NE, N in 56x48 cells, 56 shared quantized colors,
    selective colored outlines, feet flush on y=46, crown at y=5).
  - Preserves 100% of the painterly head, silky pearl-white ponytail, warm anime face,
    layered imperial emerald-jade tunic, gold obi belt, and split overskirt across
    every idle, run, throw, and cast frame.
  - Surgically masks held chakram rings for held=2, 1, 0 with zero upper-body flicker.
  - Animates GOLD-tier 6-frame athletic legs/boots cleanly beneath the emerald overskirt
    hem (0 waist seams!) using the exact quantized palette from base_5dir.png, plus
    lively ponytail breeze sway and dynamic arm/ring throw & cast action sheets.

Writes all 6 sheets in assets/sprites/ matching assets/sprites/manifest.json:
  - vong-dao-move-8dir.png   (18 cols x 8 rows, 56x48, anchor [28,46], held blocks 2, 1, 0)
  - vong-dao-idle-8dir.png   (8 cols x 3 rows, 56x48, anchor [28,46], heldRows 2, 1, 0)
  - vong-dao-poses.png       (6 cols x 1 row,  56x48, anchor [28,46])
  - vong-dao-throw-8dir.png  (6 cols x 8 rows, 64x60, anchor [32,57])
  - vong-dao-cast-8dir.png   (1 col  x 8 rows, 64x60, anchor [32,57])
  - vong-dao-ring.png        (4 cols x 1 row,  14x14, anchor [7,7])

Run from repository root:
    python3 assets/art-src/vong-dao/build.py
"""
import math
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SPR = ROOT / "assets" / "sprites"
BASE_PATH = HERE / "base_5dir.png"

DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
BASE_ORDER = ["S", "SE", "E", "NE", "N"]


def hx(s):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)


# Exact colors sampled from base_5dir.png so every animated pixel shares the 56-color palette!
SELOUT = hx("#3a202c")
BOOT   = [hx("#3a202c"), hx("#582b32"), hx("#73393c"), hx("#864b44")]
PANTS  = [hx("#302d44"), hx("#313e4f"), hx("#4a4955"), hx("#5b5567")]
JADE   = [hx("#313e4f"), hx("#356c69"), hx("#51957a"), hx("#78957f")]
GOLD   = [hx("#492b37"), hx("#864b44"), hx("#b87760"), hx("#d69e73"), hx("#dfc6bb")]
STEEL  = [hx("#664a4e"), hx("#a39aa9"), hx("#beb1bc"), hx("#e0d9dd")]
SKIN   = [hx("#864b44"), hx("#b87760"), hx("#cd8b6c"), hx("#dab79f")]


def load_base_views():
    sheet = Image.open(BASE_PATH).convert("RGBA")
    return {name: sheet.crop((i * 56, 0, (i + 1) * 56, 48)) for i, name in enumerate(BASE_ORDER)}


def clear_box(im, x0, y0, x1, y1, pred=None):
    px = im.load()
    w, h = im.size
    for y in range(max(0, y0), min(h, y1 + 1)):
        for x in range(max(0, x0), min(w, x1 + 1)):
            if px[x, y][3] > 0 and (pred is None or pred(x, y, px[x, y])):
                px[x, y] = (0, 0, 0, 0)


def make_held_variant(base_im, view, held):
    """Surgically remove 0, 1, or 2 held chakrams from a base view with zero body/head drift."""
    im = base_im.copy()
    if held >= 2:
        return im

    px = im.load()

    def is_ring_col(x, y, rgba):
        # Preserve jade tunic/skirt pixels where a ring overlaps in E view
        r, g, b, _ = rgba
        return not (g > r + 10 and g > b + 4)

    if view == "S":
        # Primary right ring (screen right x=34..40, y=34..41); off-hand left ring (x=15..20, y=34..41)
        clear_box(im, 34, 34, 41, 42)
        if held == 0:
            clear_box(im, 14, 34, 20, 42)
    elif view == "N":
        # Primary left ring (screen left x=15..20); off-hand right ring (x=35..41)
        clear_box(im, 14, 34, 20, 42)
        if held == 0:
            clear_box(im, 35, 34, 42, 42)
    elif view == "SE":
        # Primary near ring (screen left x=17..24, y=33..41); off-hand far ring (x=35..42, y=33..41)
        clear_box(im, 16, 33, 24, 42, pred=lambda x, y, c: x <= 23 or y >= 35)
        if held == 0:
            clear_box(im, 35, 33, 42, 41)
    elif view == "NE":
        # Primary near ring (screen right x=34..42, y=33..42); off-hand far ring (x=19..23, y=34..40)
        clear_box(im, 34, 33, 42, 42, pred=lambda x, y, c: x >= 35 or y >= 35)
        if held == 0:
            clear_box(im, 18, 34, 23, 41)
    elif view == "E":
        # In E profile the near ring sits cleanly in front of her skirt (x=24..31, y=33..41).
        # For held=1 she still holds the off-hand ring (subtle rim peek), for held=0 remove completely
        # and cleanly restore the underlying emerald overskirt & dark legging pixels!
        if held == 0:
            for y in range(33, 42):
                for x in range(23, 33):
                    if px[x, y][3] == 0:
                        continue
                    r, g, b, _ = px[x, y]
                    # Clear hollow ring rim outside her skirt/leg column (x=26..31)
                    if x <= 26 and y >= 34:
                        px[x, y] = (0, 0, 0, 0)
                    elif 27 <= x <= 31 and 34 <= y <= 38 and not (g > r + 10):
                        # Restore emerald skirt fold behind removed ring
                        px[x, y] = JADE[2] if x >= 29 else JADE[1]
                    elif 27 <= x <= 31 and 39 <= y <= 41:
                        px[x, y] = PANTS[1] if x >= 28 else PANTS[0]
            # Crisp hand grip resting at wrist (27, 33)
            px[27, 33] = SKIN[2]
            px[28, 33] = SKIN[1]
        elif held == 1:
            # Slightly slimmer single-ring glint (visual cue 1 left)
            clear_box(im, 23, 35, 24, 39)
    return im


def draw_pixel_line(px, w, h, x0, y0, x1, y1, col, thickness=2.0):
    dx, dy = x1 - x0, y1 - y0
    steps = max(1, int(math.hypot(dx, dy) * 3))
    r = thickness * 0.5
    for s in range(steps + 1):
        t = s / steps
        cx = x0 + dx * t
        cy = y0 + dy * t
        for y in range(max(0, int(cy - r - 1)), min(h, int(cy + r + 2))):
            for x in range(max(0, int(cx - r - 1)), min(w, int(cx + r + 2))):
                if (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r:
                    px[x, y] = col


def draw_outlined_leg(im, hip, knee, foot, fwd=1, is_far=False, sn_view=False):
    """Draw articulated dark-indigo legging + laced chestnut boot with exact base_5dir palette & selout."""
    w, h = im.size
    leg = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = leg.load()
    p_dark = PANTS[0] if is_far else PANTS[1]
    p_lit  = PANTS[1] if is_far else PANTS[2]
    b_mid  = BOOT[1] if is_far else BOOT[2]
    b_lit  = BOOT[2] if is_far else BOOT[3]

    # Legging thigh -> calf
    draw_pixel_line(px, w, h, hip[0], hip[1], knee[0], knee[1], p_dark, 3.0 if sn_view else 2.7)
    draw_pixel_line(px, w, h, knee[0], knee[1], foot[0], foot[1] - 3.0, p_dark, 2.5 if sn_view else 2.3)
    if not is_far:
        draw_pixel_line(px, w, h, hip[0] + 0.3 * fwd, hip[1] + 0.5, knee[0] + 0.3 * fwd, knee[1], p_lit, 1.1)

    # Chestnut laced boot (y = fy-4 .. fy, flush on ground at fy=46!)
    fx, fy = foot
    bx0 = int(round(fx - (1.2 if sn_view else 1.1)))
    bx1 = int(round(fx + (1.2 if sn_view else 1.4 * (1 if fwd > 0 else 0.7))))
    by0 = int(round(fy - 4.2))
    by1 = min(h - 2, int(round(fy)))
    for y in range(max(0, by0), by1 + 1):
        for x in range(max(0, bx0), min(w, bx1 + 1)):
            if y == by0:
                px[x, y] = b_lit
            elif y == by1:
                px[x, y] = BOOT[0]
            else:
                px[x, y] = b_lit if (not is_far and x == bx0 + 1 and y == by0 + 1) else b_mid
    # Subtle toe extension on E/SE/NE stride
    if not sn_view:
        tx = bx1 + (1 if fwd > 0 else -1)
        if 0 <= tx < w and by1 - 1 >= 0:
            px[tx, by1 - 1] = b_mid
            px[tx, by1] = BOOT[0]

    # Add crisp 1px warm plum-brown selective outline (#3a202c) around leg/boot silhouette
    outlined = leg.copy()
    opx = outlined.load()
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if px[x, y][3] > 0:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if px[x + dx, y + dy][3] > 0:
                    opx[x, y] = SELOUT
                    break
    im.alpha_composite(outlined)


def draw_chakram_px(im, cx, cy, r_out=3.9, r_in=2.3, tilt=0.0, is_far=False, blade_len=0.75):
    """Draw a crisp antique-gold & pearl-steel chakram using exact base_5dir.png palette + selout."""
    w, h = im.size
    tmp = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = tmp.load()
    c_hi  = STEEL[2] if is_far else STEEL[3]
    c_g1  = GOLD[2] if is_far else GOLD[3]
    c_g2  = GOLD[1] if is_far else GOLD[2]
    c_sh  = GOLD[0] if is_far else GOLD[1]
    for y in range(max(0, int(cy - r_out - 2)), min(h, int(cy + r_out + 3))):
        for x in range(max(0, int(cx - r_out - 2)), min(w, int(cx + r_out + 3))):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            d = math.hypot(dx, dy)
            if r_in <= d <= r_out:
                if dx + dy < -r_out * 0.25:
                    px[x, y] = c_hi
                elif dx + dy > r_out * 0.45:
                    px[x, y] = c_sh
                else:
                    px[x, y] = c_g1 if d > (r_out + r_in) * 0.48 else c_g2
    # 4 crisp angled razor tips
    for k in range(4):
        a = tilt + k * math.pi * 0.5
        tx = int(round(cx + math.cos(a + 0.12) * (r_out + blade_len) - 0.5))
        ty = int(round(cy + math.sin(a + 0.12) * (r_out + blade_len) - 0.5))
        if 1 <= tx < w - 1 and 1 <= ty < h - 1:
            px[tx, ty] = c_hi if math.cos(a) + math.sin(a) <= 0.1 else c_g1
    # Subtle jade inlay dot
    for k in range(2):
        a = tilt + k * math.pi + math.pi * 0.25
        jx = int(round(cx + math.cos(a) * ((r_out + r_in) * 0.5) - 0.5))
        jy = int(round(cy + math.sin(a) * ((r_out + r_in) * 0.5) - 0.5))
        if 1 <= jx < w - 1 and 1 <= jy < h - 1 and px[jx, jy][3] > 0:
            px[jx, jy] = JADE[2]
    # Soft selout around ring
    out = tmp.copy()
    opx = out.load()
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if px[x, y][3] > 0:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if px[x + dx, y + dy][3] > 0:
                    opx[x, y] = SELOUT
                    break
    im.alpha_composite(out)


# 6-frame athletic run kinematics (identical rhythm to Tank Rush GOLD cast)
# (bob_y, lean_x, right_sx, right_lift, left_sx, left_lift, ponytail_wave)
RUN_PHASES = [
    (0,  1,  5.4, 0.0, -5.0, 1.6,  0),
    (1,  1,  1.2, 0.0, -2.4, 3.2,  1),
    (-1, 1, -3.6, 0.8,  3.6, 2.8, -1),
    (0,  1, -5.0, 1.6,  5.4, 0.0,  0),
    (1,  1, -2.4, 3.2,  1.2, 0.0,  1),
    (-1, 1,  3.6, 2.8, -3.6, 0.8, -1),
]


def extract_upper_body(base_im, view, held):
    """Extract painterly upper body + overskirt + held rings, cleanly trimming only static legs (y>=40)."""
    im = make_held_variant(base_im, view, held)
    px = im.load()
    # Keep entire upper body, arms, held rings (left/right edges) and split emerald skirt hem!
    # Clear ONLY the static legs/boots beneath the skirt hem (y >= 40, inner leg band x=22..34; y>=42 full width)
    for y in range(40, 48):
        for x in range(56):
            if y >= 42 or (22 <= x <= 34):
                px[x, y] = (0, 0, 0, 0)
    return im


def sway_ponytail(im, view, wave):
    """Apply subtle 1px organic breeze sway to her high silvery ponytail during run."""
    if wave == 0:
        return im
    out = im.copy()
    src = im.load()
    dst = out.load()
    if view in ("E", "SE", "NE"):
        # Ponytail sits on left side behind head (x=17..24, y=5..20)
        for y in range(5, 21):
            dx = -1 if (wave > 0 and y >= 11) else (1 if (wave < 0 and y >= 13) else 0)
            if dx == 0:
                continue
            for x in range(16, 25):
                dst[x, y] = (0, 0, 0, 0)
            for x in range(16, 25):
                nx = x + dx
                if 1 <= nx < 25 and src[x, y][3] > 0:
                    dst[nx, y] = src[x, y]
    elif view == "N":
        # Cascading ponytail tip sways gently left/right (x=24..32, y=13..22)
        for y in range(14, 22):
            dx = wave if y >= 16 else 0
            if dx == 0:
                continue
            for x in range(25, 31):
                if src[x, y][3] > 0 and 1 <= x + dx < 55:
                    dst[x + dx, y] = src[x, y]
    return out


def render_move_frame(bases, dname, col, held):
    """Render 1 frame of the 6-frame GOLD run cycle for any of the 8 directions."""
    mirror = dname in ("W", "SW", "NW")
    view = {"W": "E", "SW": "SE", "NW": "NE"}.get(dname, dname)
    bob, lean, rsx, rlift, lsx, llift, wave = RUN_PHASES[col]
    dx = lean if view in ("E", "SE", "NE") else 0

    cell = Image.new("RGBA", (56, 48), (0, 0, 0, 0))
    hip_y = 36.2 + bob

    # 1. Draw articulated animated legs & boots FIRST (so painterly emerald overskirt overlaps cleanly -> 0 seams!)
    if view in ("S", "N"):
        s_phases = [
            (0.0, 3.0, -0.4,  0.4, True,  False),
            (0.0, 1.6,  0.0,  0.0, True,  False),
            (2.4, 0.2, -0.4,  0.2, False, True),
            (3.0, 0.0,  0.4, -0.4, False, True),
            (1.6, 0.0,  0.0,  0.0, False, True),
            (0.2, 2.4,  0.2, -0.4, True,  False),
        ]
        ll, rl, ldx, rdx, lfwd, rfwd = s_phases[col]
        items = [(24.6 + ldx, ll, lfwd, -1), (30.4 + rdx, rl, rfwd, 1)]
        items.sort(key=lambda t: t[2])
        for hx_, lift, is_near, side in items:
            fy = 45.6 - lift
            kx = hx_ + side * (0.4 if lift > 1.2 else 0.1)
            ky = (hip_y + fy) * 0.5 - lift * 0.25
            draw_outlined_leg(cell, (hx_, hip_y), (kx, ky), (hx_ + side * 0.2, fy),
                              fwd=1, is_far=not is_near, sn_view=True)
    else:
        is_diag = view in ("SE", "NE")
        scale_x = 0.78 if is_diag else 1.0
        cx = 28.0 + dx * 0.5
        for is_far, sx, lift, y_base in (
            (True,  lsx, llift, 45.2 if is_diag else 45.4),
            (False, rsx, rlift, 45.7),
        ):
            hx_ = cx + (-1.0 if is_far else 1.0) * (1 if view != "NE" else -1)
            fx = hx_ + sx * scale_x
            fy = y_base - lift
            kx = (hx_ + fx) * 0.5 + (1.5 + lift * 0.4)
            ky = (hip_y + fy) * 0.5 - lift * 0.3
            draw_outlined_leg(cell, (hx_, hip_y), (kx, ky), (fx, fy),
                              fwd=1, is_far=is_far, sn_view=False)

    # 2. Composite 100% painterly upper body, face, hair, arms, overskirt, and held rings cleanly OVER hips!
    upper = extract_upper_body(bases[view], view, held)
    upper = sway_ponytail(upper, view, wave)
    cell.alpha_composite(upper, dest=(dx, bob))

    if mirror:
        cell = cell.transpose(Image.FLIP_LEFT_RIGHT)
    return cell


def render_action_frame(bases, dname, action, held=2, w=64, h=60, ox=4, oy=11):
    """Build dynamic throw_wind / throw_rel / throw_fol / cast frames directly from the painterly base."""
    mirror = dname in ("W", "SW", "NW")
    view = {"W": "E", "SW": "SE", "NW": "NE"}.get(dname, dname)
    cell = Image.new("RGBA", (w, h), (0, 0, 0, 0))

    # Action body offset & which rings remain in base hands
    if action == "cast":
        base_held = 0
        dx, dy = 0, -1
    elif action == "throw_wind":
        base_held = max(0, held - 1)
        dx = -2 if view in ("E", "SE", "NE") else 0
        dy = 0
    elif action == "throw_rel":
        base_held = max(0, held - 1)
        dx = 2 if view in ("E", "SE", "NE") else 0
        dy = 1 if view == "S" else (-1 if view == "N" else 0)
    else:  # throw_fol
        base_held = max(0, held - 1)
        dx = 1 if view in ("E", "SE", "NE") else 0
        dy = 0

    body = make_held_variant(bases[view], view, base_held)
    body = sway_ponytail(body, view, 1 if action in ("throw_rel", "cast") else -1)
    cell.alpha_composite(body, dest=(ox + dx, oy + dy))

    px = cell.load()
    bx, by = ox + dx, oy + dy

    if action == "cast":
        # Arms swept wide releasing her 3 orbiting golden-steel chakrams + golden-jade wind sparkle!
        if view in ("S", "N"):
            draw_pixel_line(px, w, h, bx + 22, by + 28, bx + 16, by + 27, GOLD[2], 2.2)
            draw_pixel_line(px, w, h, bx + 34, by + 28, bx + 40, by + 27, GOLD[2], 2.2)
            px[bx + 15, by + 27] = SKIN[3]; px[bx + 41, by + 27] = SKIN[3]
            for (sx, sy) in ((13, 25), (43, 25), (28, 42)):
                px[bx + sx, by + sy] = STEEL[3]
        else:
            draw_pixel_line(px, w, h, bx + 31, by + 28, bx + 39, by + 26, GOLD[3], 2.2)
            px[bx + 40, by + 26] = SKIN[3]
            px[bx + 42, by + 25] = STEEL[3]
            px[bx + 41, by + 28] = JADE[3]
    elif action == "throw_wind":
        # Raised / pulled-back gleaming chakram ready to hurl
        if view == "S":
            draw_pixel_line(px, w, h, bx + 33, by + 28, bx + 38, by + 24, GOLD[2], 2.0)
            draw_chakram_px(cell, bx + 41, by + 22, r_out=4.0, r_in=2.3, tilt=0.4)
        elif view == "N":
            draw_pixel_line(px, w, h, bx + 33, by + 28, bx + 38, by + 24, GOLD[2], 2.0)
            draw_chakram_px(cell, bx + 41, by + 22, r_out=4.0, r_in=2.3, tilt=0.4)
        else:
            draw_pixel_line(px, w, h, bx + 25, by + 29, bx + 19, by + 28, GOLD[2], 2.0)
            draw_chakram_px(cell, bx + 16, by + 28, r_out=4.0, r_in=2.3, tilt=0.3)
    elif action == "throw_rel":
        # Extended throwing arm + gleaming chakram whipping forward with golden-steel motion streak!
        if view == "S":
            draw_pixel_line(px, w, h, bx + 32, by + 29, bx + 34, by + 35, GOLD[3], 2.0)
            draw_pixel_line(px, w, h, bx + 34, by + 35, bx + 35, by + 39, STEEL[3], 1.3)
            draw_chakram_px(cell, bx + 35, by + 40, r_out=4.1, r_in=2.4, tilt=0.7)
        elif view == "N":
            draw_pixel_line(px, w, h, bx + 32, by + 28, bx + 34, by + 20, GOLD[3], 2.0)
            draw_pixel_line(px, w, h, bx + 34, by + 20, bx + 35, by + 14, STEEL[3], 1.3)
            draw_chakram_px(cell, bx + 35, by + 11, r_out=4.2, r_in=2.4, tilt=0.7)
        else:
            ty = by + (24 if view == "NE" else 33 if view == "SE" else 29)
            draw_pixel_line(px, w, h, bx + 29, by + 29, bx + 38, ty, GOLD[3], 2.1)
            px[bx + 39, ty] = SKIN[3]
            draw_pixel_line(px, w, h, bx + 39, ty, bx + 44, ty, STEEL[3], 1.3)
            draw_chakram_px(cell, bx + 46, ty, r_out=4.2, r_in=2.4, tilt=0.6)
    elif action == "throw_fol":
        # Follow-through extended arm after release
        if view == "S":
            draw_pixel_line(px, w, h, bx + 32, by + 29, bx + 31, by + 35, GOLD[2], 1.9)
        elif view == "N":
            draw_pixel_line(px, w, h, bx + 32, by + 28, bx + 33, by + 22, GOLD[2], 1.9)
        else:
            ty = by + (25 if view == "NE" else 33 if view == "SE" else 30)
            draw_pixel_line(px, w, h, bx + 29, by + 29, bx + 36, ty, GOLD[2], 1.9)
            px[bx + 37, ty] = SKIN[2]

    if mirror:
        cell = cell.transpose(Image.FLIP_LEFT_RIGHT)
    return cell


def build_ring_sheet():
    """Build sleek 14x14 x 4 spinning antique-gold & steel razor chakram matching base_5dir palette."""
    out = Image.new("RGBA", (14 * 4, 14), (0, 0, 0, 0))
    for i in range(4):
        tile = Image.new("RGBA", (14, 14), (0, 0, 0, 0))
        tilt = i * (math.pi / 8.0)
        draw_chakram_px(tile, 7.0, 7.0, r_out=4.45, r_in=2.7, tilt=tilt, is_far=False, blade_len=0.5)
        out.paste(tile, (i * 14, 0))
    path = SPR / "vong-dao-ring.png"
    out.save(path)
    print(f"wrote {path} ({out.size})")


def build_all():
    bases = load_base_views()

    # 1. idle8dir: 8 cols (N..NW) x 3 rows (held = 2, 1, 0), 56x48
    idle = Image.new("RGBA", (56 * 8, 48 * 3), (0, 0, 0, 0))
    for r, held in enumerate((2, 1, 0)):
        for c_idx, dname in enumerate(DIRS):
            mirror = dname in ("W", "SW", "NW")
            view = {"W": "E", "SW": "SE", "NW": "NE"}.get(dname, dname)
            cell = make_held_variant(bases[view], view, held)
            if mirror:
                cell = cell.transpose(Image.FLIP_LEFT_RIGHT)
            idle.paste(cell, (c_idx * 56, r * 48))
    idle.save(SPR / "vong-dao-idle-8dir.png")
    print(f"wrote {SPR / 'vong-dao-idle-8dir.png'} ({idle.size})")

    # 2. move8dir: 18 cols (3 held blocks x 6 walk frames) x 8 rows (N..NW), 56x48
    move = Image.new("RGBA", (56 * 18, 48 * 8), (0, 0, 0, 0))
    for r, dname in enumerate(DIRS):
        for blk, held in enumerate((2, 1, 0)):
            for col in range(6):
                cell = render_move_frame(bases, dname, col, held)
                move.paste(cell, ((blk * 6 + col) * 56, r * 48))
    move.save(SPR / "vong-dao-move-8dir.png")
    print(f"wrote {SPR / 'vong-dao-move-8dir.png'} ({move.size})")

    # 3. throw8dir: 6 cols x 8 rows, 64x60, anchor [32,57]
    throw = Image.new("RGBA", (64 * 6, 60 * 8), (0, 0, 0, 0))
    for r, dname in enumerate(DIRS):
        for blk, held in enumerate((2, 1)):
            for k, act in enumerate(("throw_wind", "throw_rel", "throw_fol")):
                cell = render_action_frame(bases, dname, act, held=held, w=64, h=60, ox=4, oy=11)
                throw.paste(cell, ((blk * 3 + k) * 64, r * 60))
    throw.save(SPR / "vong-dao-throw-8dir.png")
    print(f"wrote {SPR / 'vong-dao-throw-8dir.png'} ({throw.size})")

    # 4. cast8dir: 1 col x 8 rows, 64x60, anchor [32,57]
    cast = Image.new("RGBA", (64, 60 * 8), (0, 0, 0, 0))
    for r, dname in enumerate(DIRS):
        cell = render_action_frame(bases, dname, "cast", held=0, w=64, h=60, ox=4, oy=11)
        cast.paste(cell, (0, r * 60))
    cast.save(SPR / "vong-dao-cast-8dir.png")
    print(f"wrote {SPR / 'vong-dao-cast-8dir.png'} ({cast.size})")

    # 5. poses: 6 cols x 1 row, 56x48 (idle_S, idle_SE, idle_SW, idle_N, throw_E, cast_S)
    poses = Image.new("RGBA", (56 * 6, 48), (0, 0, 0, 0))
    poses.paste(bases["S"], (0 * 56, 0))
    poses.paste(bases["SE"], (1 * 56, 0))
    poses.paste(bases["SE"].transpose(Image.FLIP_LEFT_RIGHT), (2 * 56, 0))
    poses.paste(bases["N"], (3 * 56, 0))
    poses.paste(render_action_frame(bases, "E", "throw_rel", held=2, w=56, h=48, ox=0, oy=0), (4 * 56, 0))
    poses.paste(render_action_frame(bases, "S", "cast", held=0, w=56, h=48, ox=0, oy=0), (5 * 56, 0))
    poses.save(SPR / "vong-dao-poses.png")
    print(f"wrote {SPR / 'vong-dao-poses.png'} ({poses.size})")

    # 6. ring projectile sheet
    build_ring_sheet()


if __name__ == "__main__":
    build_all()
