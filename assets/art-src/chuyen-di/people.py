"""The rich man, painted: things.py casts his statue from this. The people one meets are in ../dang."""
from math import cos, pi, radians, sin

from brush import Ramp  # noqa: F401
from rig import *  # noqa: F401,F403
from rig import Rig, lerp


def baho(b, act, k):
    """The richest man of the district: a belly in brocade, two chins, a very small moustache."""
    r = Rig(b, act, k, tall=0.4, wide=1.34, stride=3.0)
    hx, hy = r.hx, r.hy
    r.legs(SOOT, SOOT, r=1.9)
    x, h, n = r.x, r.hip + r.y * 0.6, r.neck + r.y
    if act not in ('glad', 'scared'):
        r.arm(-1, (-8.8, 8.4), WINE, lum=0.4, bend=1.6, r=2.1, cuff=GOLD)
    m = b.put(b.poly([(x - 2.6, n - 0.2), (x + 3.4, n - 0.2), (x + 7.2, n + 2.4), (x + 9.2, n + 8.4), (x + 8.6, h - 0.4), (x + 7.4 + r.sway, h + 6.6, 1), (x - 6.6 + r.sway, h + 6.6, 1), (x - 7.4, h), (x - 7.2, n + 6.4), (x - 6.0, n + 2.2)]), WINE, 0.48, soft=2.8, form=0.36, fall=0.16, edge=0.7,
              folds=[([(x + 3.6, n + 1.2), (x + 5.8, n + 7), (x + 5.0, h + 6.4)], 0.7, -0.26), ([(x - 5.8, n + 5), (x - 3.6, n + 8.4, 0.5)], 0.9, -0.2), ([(x - 4.2, h + 1), (x - 4.8, h + 6.4)], 0.9, -0.18), ([(x + 0.6, h + 1.6), (x + 0.4, h + 6.4)], 0.9, -0.16)])
    for px, py in ((-4.0, 5.4), (0.4, 4.0), (3.0, 8.6), (-1.6, 10.0), (-4.6, 13.8), (2.0, 14.6), (6.0, 12.6), (6.8, 6.0)):
        b.rows(x + px, n + py, ['.#.', '#.#', '.#.'], {'#': '#a4703a'})
    b.put(b.limb([(x - 7.2, h - 0.6, 1.1), (x + 0.6, h + 0.9, 1.2), (x + 8.8, h - 1.0, 1.1)]), OCHRE, 0.5, soft=0.8, edge=0.6, cast=0.3, clip=m)
    b.put(b.ell(x + 1.4, h + 0.8, 1.5, 1.4), Ramp('16302a 2c5a48 4c8a6c 7cb894 aad8b4 dcf0d4'), 0.5, soft=0.8, form=0.4, edge=0.6)
    if act in ('glad', 'scared'):
        r.arms(WINE, lum=0.48, r=2.1, cuff=GOLD)
    else:
        u = (0 if k in (0.0, 0.5) else -1.4) if act == 'work' else 0
        a = r.arm(1, (10.4, 6.6 + u), WINE, lum=0.52, bend=2.0, r=2.1, cuff=GOLD)
        b.put(b.poly([(a[0] - 0.6, a[1] + 0.6), (a[0] + 1.8, a[1] + 0.6), (a[0] + 3.4, a[1] + 4.6), (a[0] + 0.6, a[1] + 6.4), (a[0] - 2.4, a[1] + 4.8)]), LEATH, 0.54, soft=1.2, form=0.36, edge=0.7, cast=0.3, folds=[([(a[0] + 0.4, a[1] + 1.4), (a[0] - 0.4, a[1] + 4)], 0.6, -0.24)])
        b.px(a[0] - 0.6, a[1] + 0.8, '#cf9f3e', 3, 1)
    b.put(b.ell(hx + 0.6, hy + 5.0, 4.8, 2.4), SKIN, 0.62, soft=1.4, form=0.3, edge=0.6, cast=0.4)
    r.skull(SKIN, lum=0.76, jaw=1.34)
    e0, e1, y = r.eyes(iris='#5a4a4a', brow='#2a2438', blush='#e09a80', mouth=None, wide=False)
    if act == 'glad':
        b.rows(e0 + 1, y + 4, ['###', '.#.'], {'#': '#7c3434'})
    b.rows(e0 - 1, y + 3, ['.##.##.', '#.....#'] if act != 'scared' else ['.##.##.', '.......'], {'#': '#2a2438'})
    for i, (yy, w0, rr) in enumerate(((-3.2, 6.0, 1.6), (-5.2, 5.8, 1.6), (-7.2, 4.8, 1.5))):
        b.put(b.limb([(hx - w0, hy + yy + 0.3, rr * 0.9), (hx, hy + yy - 1.1, rr), (hx + w0, hy + yy + 0.3, rr * 0.9)]), NAVY, 0.46 + i * 0.05, soft=1.1, form=0.36, edge=0.7, cast=0.4)
    b.put(b.ell(hx + 0.6, hy - 5.2, 1.6, 1.8), GOLD, 0.54, soft=0.7, form=0.4, edge=0.6); b.px(hx + 0.6, hy - 5.2, '#a94c38', 1, 1)
