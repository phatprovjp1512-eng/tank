"""Who is in the story of Chuyến Bay 07: Sáo who reads what she is given, Bé Na of seat 9, two guests,
the Inspector and the tickets of seven years. Rows of the sheets nguoi, giac and dau (build.py)."""
from math import cos, pi, radians, sin

from bay import CREAM, HONEY, LILAC, MINT, ROSE, SEA
from brush import Ramp
from foes import Foe
from rig import *  # noqa: F401,F403
from rig import Rig, lerp
from stuff import GLOW


def _lashes(b, x, y):
    """Two closed eyes stitched on a sleeping mask."""
    for q in (-4.2, 1.8):
        b.rows(x + q, y, ['#..#', '.##.'], {'#': '#3a2458'})


def _sao(b, act, k, long):
    """Sáo, nineteen: a radio on the back, headphones that are too large, a mended yellow raincoat, bare knees."""
    r = Rig(b, act, k, tall=0.4)
    hx, hy = r.hx, r.hy
    x, h, n, sw = r.x, r.hip + r.y * 0.6, r.neck + r.y, r.sway
    if long:                                       # seven years of hair, all at once: a cloak down to the knees
        t = sw * 1.6
        b.put(b.poly([(hx - 5.4, hy - 6), (hx - 8.8, hy + 2), (hx - 10.6 - t, hy + 14), (hx - 11.4 - t, hy + 25), (hx - 7.6 - t, hy + 27.4, 1), (hx - 5.6, hy + 24.6), (hx - 2.6 - t, hy + 28.4, 1), (hx + 1.0, hy + 25.0), (hx + 4.6 - t, hy + 28.0, 1), (hx + 8.8 - t, hy + 24.6), (hx + 9.6 - t, hy + 13), (hx + 7.8, hy + 2), (hx + 5.2, hy - 6)]),
              INKH, 0.40, soft=2.4, form=0.3, fall=0.18, grain=0.08, tex='up', edge=0.8, cast=0.4, folds=[([(hx - 7.4, hy + 3), (hx - 8.8 - t, hy + 24)], 0.8, -0.2), ([(hx + 6.8, hy + 3), (hx + 7.4 - t, hy + 23)], 0.8, 0.2), ([(hx - 5.6, hy + 4), (hx - 6.6 - t, hy + 25)], 0.7, 0.16)])
    else:
        r.mop(INKH, 7.4, -9.8, 3.4, 0.34)
    # the set she carries: a box, an aerial, a lamp
    b.put(b.poly([(x - 10.6, n + 1.6, 1), (x - 3.4, n + 1.2, 1), (x - 3.4, h - 0.6, 1), (x - 10.2, h - 0.4, 1)], False), MOSS, 0.50, soft=1.6, form=0.4, edge=0.8, cast=0.3)
    b.line([(x - 9.4, n + 2), (x - 11.6, n - 10.6), (x - 11.4, n - 13)], 0.9, '#c4cdd2'); b.px(x - 11.6, n - 13.8, '#ff6a4a', 2, 2, only=False)
    b.line([(x - 8.6, n + 5), (x - 5.4, n + 5)], 0.8, '#1c1216'); b.line([(x - 8.6, n + 7), (x - 5.4, n + 7)], 0.8, '#1c1216')
    r.legs(NAVY, BRICK, r=1.75, bare=SKIN)
    m = r.torso(HONEY, 0.66, hem=3.4, flare=1.1, w=1.05, form=0.34, extra=[([(x + 0.8, n + 3), (x + 1.0 + sw, h + 4)], 0.7, -0.3)])
    b.put(b.poly([(x + 1.6, h - 1.4, 1), (x + 4.0, h - 1.4, 1), (x + 4.2, h + 1.6, 1), (x + 1.7, h + 1.8, 1)], False), MINT, 0.56, soft=0.5, edge=0.5, cast=0.1, clip=m)      # a patch
    b.put(b.limb([(x - 3.2, n + 1.0, 1.4), (x + 0.6, n + 2.1, 1.5), (x + 4.0, n + 1.0, 1.4)]), MINT, 0.62, soft=0.9, edge=0.6, cast=0.3)
    if act == 'work':                              # she speaks into it
        r.arm(-1, (-5.8, 8.6), HONEY, lum=0.6)
        r.skull(SKIN, lum=0.80); a = r.arm(1, (5.0, -2.2 + (0.6 if k in (0.25, 0.75) else 0)), HONEY, lum=0.70, bend=3.0)
        b.put(b.poly([(a[0] - 1.6, a[1] - 5.0, 1), (a[0] + 1.6, a[1] - 5.0, 1), (a[0] + 1.6, a[1] + 0.4, 1), (a[0] - 1.6, a[1] + 0.4, 1)], False), SOOT, 0.4, soft=0.7, form=0.4, edge=0.8, cast=0.3)
    else:
        r.arms(HONEY, lum=0.68); r.skull(SKIN, lum=0.80)
    # hair: a fringe she cuts herself, one side longer
    r.lock([(hx - 4.8, hy - 5, 1.7), (hx - 6.4, hy - 0.2, 1.7), (hx - 5.6, hy + 4.4, 0.4)], INKH, 0.44)
    r.lock([(hx + 4.8, hy - 5, 1.2), (hx + 6.0, hy - 1, 1.2), (hx + 5.6, hy + (6.4 if long else 3.0), 0.3)], INKH, 0.40)
    b.put(b.poly([(hx - 5.8, hy - 1.6), (hx - 6.4, hy - 5.6), (hx - 3.4, hy - 9.6), (hx + 1.2, hy - 10.4), (hx + 5.0, hy - 8.2), (hx + 6.2, hy - 4.4), (hx + 5.4, hy - 1.6), (hx + 4.0, hy - 2.2), (hx + 2.6, hy - 3.4), (hx + 1.0, hy - 1.6), (hx - 0.8, hy - 3.2), (hx - 2.6, hy - 1.2), (hx - 4.0, hy - 2.8)]),
          INKH, 0.48, soft=2.0, form=0.32, fall=0.16, grain=0.08, tex='up', edge=0.65, cast=0.4, folds=[([(hx + 0.4, hy - 9.6), (hx + 0.8, hy - 4)], 0.7, -0.2), ([(hx - 2.0, hy - 9.0), (hx - 4.8, hy - 5.8, 0.4)], 1.0, 0.24)])
    if long:                                       # and two locks in front of the shoulders, one gone grey
        r.lock([(hx - 5.6, hy - 2, 1.8), (hx - 7.4, hy + 7, 2.3), (hx - 6.8 - sw, hy + 16, 2.0), (hx - 7.6 - sw * 2, hy + 22, 0.5)], INKH, 0.50)
        r.lock([(hx + 5.6, hy - 2, 1.5), (hx + 7.0, hy + 7, 2.0), (hx + 6.4 - sw, hy + 15, 1.7), (hx + 7.0 - sw * 2, hy + 21, 0.5)], INKH, 0.46)
        r.lock([(hx + 4.4, hy - 7, 0.8), (hx + 6.6, hy + 1, 1.0), (hx + 6.0 - sw, hy + 13, 0.7)], SNOWH, 0.52, part=False)
    # the headphones
    b.put(b.limb([(hx - 6.4, hy - 0.6, 0.9), (hx - 6.0, hy - 7.6, 1.0), (hx - 0.4, hy - 11.8, 1.1), (hx + 5.4, hy - 8.0, 1.0), (hx + 6.4, hy - 1.0, 0.9)]), BRICK, 0.56, soft=0.7, form=0.5, edge=0.8, cast=0.3)
    b.put(b.ell(hx - 6.4, hy + 0.6, 2.6, 3.1), BRICK, 0.60, soft=1.2, form=0.5, edge=0.85, cast=0.4); b.put(b.ell(hx - 6.6, hy + 0.6, 1.2, 1.6), SOOT, 0.4, soft=0.6, form=0.4, edge=0.5, cast=0)
    b.put(b.ell(hx + 6.4, hy + 0.4, 1.7, 2.8), BRICK, 0.50, soft=1.0, form=0.5, edge=0.85, cast=0.3)
    r.eyes(iris='#4a8a7c', blush='#e89a80', mouth='#a8604e')


def sao(b, act, k):
    _sao(b, act, k, False)


def saodai(b, act, k):
    _sao(b, act, k, True)


def bena(b, act, k):
    """Bé Na of seat 9: a sleeping mask pushed up like a hairband, a dress with a wave on it, crayons in the pocket, a drawing never put down."""
    r = Rig(b, act, k, tall=-7.0, wide=0.86, head=0.98, stride=3.2)
    hx, hy = r.hx, r.hy
    x, h, n, sw = r.x, r.hip + r.y * 0.6, r.neck + r.y, r.sway
    r.legs(CREAM, BRICK, r=1.35, bare=SKIN)
    m = r.torso(ROSE, 0.60, w=0.98, hem=3.4, flare=1.7)
    b.line([(x - 6, h + 2.6), (x - 3, h + 1.4), (x, h + 2.8), (x + 3, h + 1.4), (x + 6, h + 2.6)], 1.0, '#fbf2dc', 0.95, m)
    if act in ('glad', 'scared'):
        r.arms(ROSE, short=0.6, lum=0.62, r=1.35)
    else:
        u = (0.8 if k in (0.25, 0.75) else 0) if act == 'work' else r.s
        r.arm(-1, (-3.2, 5.0 + u * 0.4), ROSE, lum=0.56, short=0.6, r=1.35, bend=1.6)
        b.put(b.poly([(x - 4.6, n + 4.6, 1), (x + 5.4, n + 3.6, 1), (x + 6.0, n + 10.4, 1), (x - 4.2, n + 11.2, 1)], False), CREAM, 0.84, soft=0.6, form=0.1, edge=0.8, cast=0.4)
        b.line([(x - 3.4, n + 9.0), (x + 5.2, n + 8.2)], 2.0, '#3a86cc'); b.px(x + 3.4, n + 5.2, '#ffb02e', 2, 2); b.line([(x - 1.2, n + 7.4), (x + 1.8, n + 7.2)], 1.0, '#c0502e')
        r.arm(1, (4.2, 5.6 - u * 0.4), ROSE, lum=0.62, short=0.6, r=1.35, bend=1.4)
    for q in (-1, 1):
        r.lock([(hx + q * 4.6, hy - 1.6, 1.8), (hx + q * 7.6, hy + 1.0, 2.2), (hx + q * 7.4, hy + 5.6, 0.5)], INKH, 0.44); b.put(b.ell(hx + q * 5.8, hy - 0.6, 1.1, 1.1), SEA, 0.6, soft=0.6, edge=0.6, cast=0.2)
    r.mop(INKH, 5.8, -8.0, 0.6, 0.36); r.skull(SKIN, lum=0.82)
    b.put(b.poly([(hx - 5.4, hy - 1.0), (hx - 5.8, hy - 5.0), (hx - 2.8, hy - 8.6), (hx + 1.6, hy - 8.8), (hx + 5.2, hy - 6.4), (hx + 5.8, hy - 1.4), (hx + 4.6, hy - 2.4), (hx - 0.2, hy - 2.8), (hx - 4.4, hy - 2.0)]), INKH, 0.48, soft=1.8, form=0.3, fall=0.16, tex='up', edge=0.6, cast=0.35, folds=[([(hx - 1.6, hy - 7.8), (hx - 4, hy - 5.4, 0.4)], 0.9, 0.22)])
    b.put(b.poly([(hx - 5.6, hy - 6.6), (hx, hy - 7.8), (hx + 5.8, hy - 6.6), (hx + 5.4, hy - 3.8), (hx + 2.4, hy - 3.6), (hx + 0.2, hy - 5.0), (hx - 2.0, hy - 3.6), (hx - 5.2, hy - 3.8)]), LILAC, 0.66, soft=1.2, form=0.4, edge=0.8, cast=0.4)
    _lashes(b, hx, hy - 6.0)
    r.eyes(iris='#5a5a6a', blush='#ee9a86', mouth='#a8604e')


def _guest(b, act, k, shirt, spots, hair, lady):
    r = Rig(b, act, k, tall=0.2 if lady else 1.2, wide=0.94 if lady else 1.12)
    hx, hy = r.hx, r.hy
    x, h, n, sw = r.x, r.hip + r.y * 0.6, r.neck + r.y, r.sway
    if lady:
        r.lock([(hx - 3.6, hy - 5, 2.8), (hx - 6.4, hy + 3, 2.8), (hx - 6.0 - sw, hy + 9, 0.6)], hair, 0.40); r.mop(hair, 6.8, -9.4, 3.4, 0.36)
    r.legs(LINEN if lady else OCHRE, LEATH, r=1.75, bare=None if lady else SKIN)
    m = r.torso(shirt, 0.56, hem=5.6 if lady else 1.6, flare=1.6 if lady else 0.4, w=1.0, form=0.32, extra=[] if lady else [([(x + 0.8, n + 2), (x + 1.0, h + 2)], 0.6, -0.26)])
    for i, (dx, dy) in enumerate(((-3.4, 4.4), (1.8, 3.2), (3.8, 7.0), (-1.0, 8.0), (-4.2, 10.8), (2.4, 11.0), (0, 14.0), (4.4, 14.6), (-4.4, 15.0))):    # the pattern of a holiday
        b.wash(b.ell(x + dx, n + dy, 1.1, 1.0), spots[i % len(spots)], 0.95, 0.2, m)
    if act == 'work':
        r.arm(-1, (-6.0, 8.6), shirt, lum=0.52, short=0.5); r.skull(SKIN, lum=0.76); r.arm(1, (6.6, -5.0 + (1 if k > 0.4 else 0)), shirt, lum=0.60, short=0.5, bend=2.6)
    else:
        r.arms(shirt, short=0.5, lum=0.56); r.skull(SKIN if lady else TAN, lum=0.76)
    if lady:
        r.lock([(hx - 4.8, hy - 5, 1.6), (hx - 6.2, hy, 1.6), (hx - 5.2, hy + 5, 0.4)], hair, 0.46); r.lock([(hx + 4.8, hy - 5, 1.1), (hx + 5.9, hy - 0.4, 1.1), (hx + 5.2, hy + 4.4, 0.3)], hair, 0.40)
    b.put(b.poly([(hx - 5.6, hy - 1.4), (hx - 6.0, hy - 5.6), (hx - 3.0, hy - 9.4), (hx + 1.6, hy - 9.8), (hx + 5.2, hy - 7.4), (hx + 6.0, hy - 3.4), (hx + 5.0, hy - 1.8), (hx + 3.0, hy - 3.6), (hx - 1.0, hy - 2.6), (hx - 4.0, hy - 2.4)]), hair, 0.48, soft=2.0, form=0.32, fall=0.16, tex='up', edge=0.62, cast=0.4, folds=[([(hx - 1.6, hy - 8.8), (hx - 4.6, hy - 5.8, 0.4)], 1.0, 0.24)])
    b.put(b.poly([(hx - 6.0, hy - 7.2), (hx, hy - 8.6), (hx + 6.0, hy - 7.2), (hx + 5.6, hy - 4.2), (hx + 2.6, hy - 4.0), (hx + 0.2, hy - 5.6), (hx - 2.2, hy - 4.0), (hx - 5.6, hy - 4.2)]), LILAC, 0.62, soft=1.2, form=0.4, edge=0.8, cast=0.4)
    _lashes(b, hx, hy - 6.6)
    r.eyes(iris='#6a5a5a' if lady else '#4a5a6a', blush='#e6917a' if lady else None, brow=None if lady else '#2a1a1c', mouth='#a8604e')


def khacha(b, act, k):
    _guest(b, act, k, SEA, ('#f6f0dc', '#ffcf6a'), BRNH, True)


def khachb(b, act, k):
    _guest(b, act, k, BRICK, ('#ffd98a', '#9fdcb0', '#f6f0dc'), INKH, False)


# ---- the tickets --------------------------------------------------------------------------------------------
STUB = Ramp('5a3a30 94683c caa05a ecd08c faeabc fffae4')


def cuongve(b, act, k):
    """Old tickets that learned to fly: a head folded like a dart with one punched hole for an eye, more tickets behind it for wings and tail."""
    q = {'move': sin(k * 2 * pi), 'wind': -1.0, 'strike': 1.0, 'stun': 0.2}[act]
    y0 = -21 + (1.4 * sin(k * 2 * pi) if act == 'move' else 0) + (5 if act == 'stun' else 0)
    dx = {'wind': -3.4 * k, 'strike': 4.0}.get(act, 0)
    def slip(x, y, rot, s=1.0, lum=0.66, hole=True):
        b.spin(x, y, rot)
        b.put(b.poly([(x - 6.2 * s, y - 3.2 * s, 1), (x + 6.2 * s, y - 3.2 * s, 1), (x + 6.2 * s, y - 0.9 * s, 1), (x + 5.2 * s, y, 1), (x + 6.2 * s, y + 0.9 * s, 1), (x + 6.2 * s, y + 3.2 * s, 1), (x - 6.2 * s, y + 3.2 * s, 1), (x - 6.2 * s, y + 0.9 * s, 1), (x - 5.2 * s, y, 1), (x - 6.2 * s, y - 0.9 * s, 1)], False), STUB, lum, soft=1.0, form=0.34, edge=0.95, cast=0.5)
        b.line([(x - 4.2 * s, y - 1.2 * s), (x + 1.4 * s, y - 1.2 * s)], 0.8 * s, '#94683c'); b.line([(x - 4.2 * s, y + 1.0 * s), (x - 0.4 * s, y + 1.0 * s)], 0.8 * s, '#94683c')
        if hole:
            b.put(b.ell(x + 3.4 * s, y, 1.3 * s, 1.3 * s), SOOT, 0.05, soft=0.5, edge=0.5, cast=0)
        b.spin()
    b.wash(b.ell(dx, 0, 8, 2.2), '#0a0812', 0, 0)
    slip(dx - 12.6, y0 + 3.4 - q * 1.6, 18 - q * 14, 0.72, 0.50); slip(dx - 8.6, y0 + 6.0 + q * 1.8, -22 + q * 10, 0.86, 0.56)
    slip(dx - 2.4, y0 - 7.6 - q * 3.6, -58 + q * 26, 1.10, 0.60)                                       # the far wing
    # the head: a dart, folded in the middle
    b.put(b.poly([(dx - 8.0, y0 - 5.4, 1), (dx + 13.0, y0 + 1.0, 1), (dx - 6.0, y0 + 1.6, 1)], False), STUB, 0.78, soft=1.4, form=0.3, edge=1, cast=0.5)
    b.put(b.poly([(dx - 6.0, y0 + 1.6, 1), (dx + 13.0, y0 + 1.0, 1), (dx - 8.6, y0 + 7.4, 1)], False), STUB, 0.54, soft=1.4, form=0.3, edge=1, cast=0.3)
    slip(dx - 3.4, y0 + 8.4 + q * 3.4, 52 - q * 26, 1.10, 0.72)                                        # the near wing
    if act == 'stun':
        b.line([(dx + 0.6, y0 - 3.0), (dx + 3.4, y0 - 0.2)], 1.0, DARK); b.line([(dx + 3.4, y0 - 3.0), (dx + 0.6, y0 - 0.2)], 1.0, DARK)
    else:
        b.put(b.ell(dx + 2.2, y0 - 1.4, 2.6, 2.5), SOOT, 0.02, soft=0.6, edge=0.9, cast=0); b.px(dx + 1.8, y0 - 2.4, '#ff7a5a' if act in ('wind', 'strike') else '#ffd76a', 2, 2)


# ---- the Inspector -------------------------------------------------------------------------------------------
UNI = Ramp('14122a 26264e 3c4276 5a68a0 8494c4 b8c6e6')            # a uniform as blue as the hour he works in
GLOVE = Ramp('5a5668 8c8a9c b8b8c6 dcdce2 f2f2f2 ffffff')


def soatve(b, act, k):
    """Người Soát Vé: too tall for any cabin, so he has stooped for seven years: the shoulders stand higher than
    the chin. A peaked cap pulled down over nothing but two punched holes that let light through; arms down to
    the knees, a punch as long as a shin, a lamp, a sash of tickets, and house slippers."""
    r = Foe(b, act, k, tall=19.0, wide=0.86, stride=3.4)
    x, h, n, sw = r.x, r.hip + r.y * 0.6, r.neck + r.y, r.sway
    deaf = act == 'stun'
    hx, hy = r.hx + 1.7, r.hy + 5.0 + (1.2 if deaf else -1.0 if act == 'strike' else 0)
    def at(*pts, s=0.86):                 # the head is small for such a body
        return [(hx + p[0] * s, hy + p[1] * s, *p[2:]) for p in pts]
    r.legs(UNI, CREAM, r=1.35, lum=0.30)
    for side in (-1, 1):          # the slippers: soft, checked, absurd
        fx = side * 2.8 + (side * r.s * 3.4 if act == 'move' else (-1.6 if side < 0 else 2.0) if act in ('wind', 'strike') else 0)
        b.put(b.poly([(fx - 2.8, -2.6), (fx + 1.4, -3.2), (fx + 5.0, -1.4), (fx + 5.2, 0.2, 1), (fx - 3.0, 0.2, 1)]), BRICK, 0.60 if side > 0 else 0.46, soft=1.2, form=0.4, edge=0.9, cast=0.3); b.line([(fx + 0.4, -2.8), (fx + 0.8, -0.2)], 0.8, '#f0c890'); b.line([(fx - 2.4, -1.2), (fx + 4.6, -1.0)], 0.8, '#f0c890')
    def punch(px, py, rot, open_):       # two long jaws and a ring
        b.spin(px, py, rot)
        b.put(b.limb([(px - 5.0, py + 1.8, 1.1), (px + 2.0, py + 0.6, 1.2)]), STEEL, 0.44, soft=0.7, form=0.5, edge=0.95, cast=0.2); b.put(b.limb([(px - 5.0, py - 1.8, 1.1), (px + 2.0, py - 0.6, 1.2)]), STEEL, 0.60, soft=0.7, form=0.5, edge=0.95, cast=0.2)
        for q in (-1, 1):
            b.put(b.limb([(px + 2.0, py + q * 0.6, 1.4), (px + 7.0, py + q * (1.0 + 3.4 * open_), 1.7), (px + 12.0, py + q * (0.9 + 2.4 * open_), 1.5)]), STEEL, 0.70 if q < 0 else 0.52, soft=0.8, form=0.6, edge=1, cast=0.3)
            b.put(b.ell(px + 12.0, py + q * (1.0 + 2.4 * open_), 2.2, 1.7), STEEL, 0.66 if q < 0 else 0.48, soft=0.8, form=0.5, edge=1, cast=0.2)
        b.put(b.ell(px + 2.0, py, 1.7, 1.7), GOLD, 0.6, soft=0.7, form=0.5, edge=0.9, cast=0.2); b.spin()
    def lamp(lx, ly):
        b.line([(lx - 2.0, ly + 2.6), (lx, ly), (lx + 2.0, ly + 2.6)], 0.8, '#8a93a0')
        b.put(b.poly([(lx - 2.6, ly + 2.4, 1), (lx + 2.6, ly + 2.4, 1), (lx + 3.4, ly + 4.0, 1), (lx - 3.4, ly + 4.0, 1)], False), GOLD, 0.5, soft=0.7, form=0.5, edge=1, cast=0.2); b.put(b.poly([(lx - 2.8, ly + 4.0, 1), (lx + 2.8, ly + 4.0, 1), (lx + 3.2, ly + 10.0, 1), (lx - 3.2, ly + 10.0, 1)], False), GLOW, 0.82, soft=1.4, form=0.1, edge=1, cast=0)
        b.put(b.ell(lx, ly + 7.4, 1.4, 2.0), GLOW, 1.0, soft=0.6, edge=0, cast=0); b.put(b.poly([(lx - 3.8, ly + 10.0, 1), (lx + 3.8, ly + 10.0, 1), (lx + 3.2, ly + 11.8, 1), (lx - 3.2, ly + 11.8, 1)], False), GOLD, 0.44, soft=0.7, form=0.5, edge=1, cast=0.3)
    far = {'wind': (-10.0, 13.0), 'strike': (-12.0, 8.0)}.get(act, (-8.6 + r.s * 0.8, 17.6))
    if not deaf:
        a = r.arm(-1, far, UNI, lum=0.36, bend=1.9, r=1.4, glove=GLOVE); lamp(a[0] - 0.4, a[1] + 1.0)
    # the hump, then a coat that reaches the shins, everything buttoned
    b.put(b.poly([(x - 5.6, n + 5.0), (x - 5.4, n + 0.4), (x - 2.6, n - 2.6), (x + 1.6, n - 3.0), (x + 4.8, n - 0.6), (x + 5.4, n + 4.0)]), UNI, 0.44, soft=2.4, form=0.5, edge=0.9, cast=0.3)
    r.torso(UNI, 0.50, hem=11.0, flare=0.5, form=0.42, w=1.0, extra=[([(x + 0.6, n + 12), (x + 0.8 + sw, h + 11.4)], 1.0, -0.34)])
    for q in (-1, 1):
        for i in range(5):
            b.put(b.ell(x + 0.9 + q * 2.2, n + 9.0 + i * 3.4, 0.6, 0.6), GOLD, 0.68, soft=0.3, form=0.5, edge=0.5, cast=0.2)
    for i in range(8):                    # the sash: every ticket he ever took, each with its hole
        t = i / 7; tx, ty = lerp(x - 3.8, x + 4.6, t), lerp(n + 3.4, h + 2.0, t) + 1.2 * sin(t * pi)
        b.spin(tx, ty, 62 + (i % 2) * 16); b.put(b.poly([(tx - 2.1, ty - 1.2, 1), (tx + 2.1, ty - 1.2, 1), (tx + 2.1, ty + 1.2, 1), (tx - 2.1, ty + 1.2, 1)], False), STUB, 0.72 - 0.06 * (i % 3), soft=0.5, form=0.3, edge=0.85, cast=0.45); b.put(b.ell(tx + 0.9, ty, 0.55, 0.55), SOOT, 0.05, soft=0.2, edge=0, cast=0); b.spin()
    b.put(b.limb([(x - 4.2, h + 0.4, 0.9), (x, h + 0.9, 0.9), (x + 4.3, h + 0.3, 0.9)]), SOOT, 0.42, soft=0.8, form=0.4, edge=0.8, cast=0.3)
    for q in (-1, 1):                     # epaulettes, as high as the ears
        b.put(b.poly([(x + 0.2 + q * 2.8, n - 1.2), (x + 0.2 + q * 5.6, n - 0.2), (x + 0.2 + q * 6.2, n + 2.0), (x + 0.2 + q * 3.4, n + 0.8)]), GOLD, 0.54, soft=0.7, form=0.5, edge=0.8, cast=0.3)
    near = {'wind': (lerp(7.4, 9.6, k), lerp(9.0, -3.4, k)), 'strike': (13.4, 6.0) if k == 0 else (12.4, 9.0)}.get(act, (7.6 - r.s * 0.8, 16.4))
    if not deaf:
        a = r.arm(1, near, UNI, lum=0.52, bend=2.2 if act != 'wind' else 3.4, r=1.45, glove=GLOVE)
    # the head, thrust forward: a high collar, a long shadow, two round holes
    b.put(b.poly(at((-4.0, 4.0, 1), (4.6, 4.0, 1), (4.0, 8.2, 1), (-3.2, 8.2, 1)), False), UNI, 0.38, soft=0.9, form=0.4, edge=0.85, cast=0.5)
    b.put(b.poly(at((-4.6, -5.0), (-4.7, 1.6), (-3.6, 6.6), (0.4, 9.6), (4.2, 6.6), (5.2, 1.6), (5.2, -5.0))), Ramp('08060f 0b0914 120e1e 1c172c 2c2540 40385c'), 0.24, soft=2.0, form=0.4, edge=0.9, cast=0.5)
    for i, e in enumerate((-2.1, 2.8)):
        ex, ey = hx + e * 0.86, hy + (3.6 if i else 3.0) * 0.86
        if deaf:
            b.line([(ex - 1.2, ey + 0.5), (ex, ey - 0.2), (ex + 1.2, ey + 0.5)], 0.9, '#ffe9a8')
        else:
            big = 1.25 if act in ('wind', 'strike') else 1.05
            b.put(b.ell(ex, ey, big, big), GLOW, 0.96, soft=0.3, form=0, edge=0, cast=0)
            if big < 1.2:
                b.line([(ex, ey + 1.0), (ex + (0.4 if i else -0.2), ey + 3.4)], 0.5, '#6a5a3a', 0.9)      # the light runs down
    # the cap: high in front, pulled low, a badge that is a hole too
    b.put(b.poly(at((-5.2, -3.0, 1), (-7.8, -8.0), (-6.6, -12.0), (-0.6, -13.8), (6.4, -13.0), (9.0, -9.4), (6.2, -3.0, 1))), UNI, 0.54, soft=2.4, form=0.46, fall=0.14, edge=0.95, cast=0.4, folds=[(at((-6.4, -7.8), (0.4, -7.0), (7.2, -8.0)), 0.8, -0.16)])
    b.put(b.limb([(hx - 4.7, hy - 3.5, 1.1), (hx + 0.4, hy - 3.0, 1.2), (hx + 5.4, hy - 3.5, 1.1)]), BRICK, 0.56, soft=0.7, form=0.4, edge=0.8, cast=0.3)
    b.put(b.poly(at((-5.8, -3.0), (0.6, -3.2), (7.2, -3.0), (9.0, 0.0), (4.4, 0.1), (0.4, -0.2), (-4.0, -0.1), (-7.4, -0.2))), SOOT, 0.42, soft=1.0, form=0.6, edge=1, cast=0.8)
    b.put(b.ell(hx + 0.5, hy - 7.0, 2.0, 2.0), GOLD, 0.64, soft=0.8, form=0.5, edge=0.95, cast=0.4); b.put(b.ell(hx + 0.5, hy - 7.0, 0.9, 0.9), SOOT, 0.04, soft=0.3, edge=0.4, cast=0)
    if deaf:                              # hands over where the ears would be
        for q in (-1, 1):
            r.arm(q, (hx - x + q * 5.4 + (0.6 if q > 0 else 0), hy - r.sh + 1.4), UNI, lum=0.44 if q < 0 else 0.54, bend=5.0, r=1.4, glove=GLOVE)
        return
    rot = {'wind': lerp(20, -80, k), 'strike': 8 if k == 0 else 30}.get(act, 70)
    punch(a[0], a[1], rot, {'wind': k, 'strike': 0.0}.get(act, 0.25)); b.put(b.ell(a[0], a[1], 1.6, 1.5), GLOVE, 0.74, soft=0.7, form=0.4, edge=0.9, cast=0.3)


PEOPLE = [sao, saodai, bena, khacha, khachb]
FOES = [cuongve]
LEADERS = [soatve]
