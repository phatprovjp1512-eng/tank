"""What moves by itself in the guesthouse seven years later: a wet towel, a hungry case, and all the cases nobody came for.
Nobody inside, so nothing of a human body: a cloth that drags itself, a mouth with a zip for teeth."""
from math import cos, pi, sin

from brush import Ramp
from ks import GLASS, RUST  # noqa: F401
from rig import *  # noqa: F401,F403
from rig import BONE, BRICK, DARK, GOLD, IRON, LEATH, LINEN, NAVY, PLUM, SOOT, STEEL, WINE, WOOD

TOWEL = Ramp('2c4a52 4f8288 7fb8b2 b2dec4 e2f4dc fbfdf0')
STRIPE = Ramp('4a1c30 86304a c04c5c e67a72 f8b09a ffdcc8')
WET = Ramp('1c3a4c 2f6278 4f94a8 86c8cc c4ecdc f0fcf2')
GREEN = Ramp('16302a 27544a 3f8068 66b088 9cd8a8 d8f4cc')
TAN2 = Ramp('2c1612 5a3420 94683c c8985a ecc88a fbeac0')
RED2 = Ramp('2a0e1a 5a1a2c 962f3c cc5648 ec8c62 f8c492')


def stars(b, x, y):
    for i in range(3):
        t = i / 3 * 2 * pi + 0.5
        b.rows(x + 10 * cos(t) - 1, y + 2.8 * sin(t) - 1, ['.#.', '#o#', '.#.'], {'#': '#d8b04e', 'o': '#f6e9b8'}, only=False)


def eyes(b, x, y, act, gap=6.4, r=2.0, tone='#ffd76a'):
    for q in (-1, 1):
        X = x + q * gap / 2
        if act == 'stun':
            b.line([(X - 1.6, y - 1.6), (X + 1.6, y + 1.6)], 1.0, DARK); b.line([(X + 1.6, y - 1.6), (X - 1.6, y + 1.6)], 1.0, DARK)
            continue
        b.put(b.ell(X, y, r, r * 1.25), SOOT, 0.04, soft=0.5, edge=0.8, cast=0)
        b.px(X - 0.4, y - 0.8, '#ff7a5a' if act in ('wind', 'strike') else tone, 2, 2)


def khanuot(b, act, k):
    """A bath towel out of the machine: stands up in the middle like a ghost, drags its wet end behind."""
    u = sin(k * 2 * pi) if act == 'move' else 0
    if act == 'stun' or act == 'strike' and k:                       # flat on the floor, still trying
        w = 17 if act == 'strike' else 15
        b.put(b.poly([(-w, -5), (-w * .4, -9), (w * .5, -8.6), (w, -5), (w * .92, 1), (w * .3, 3), (-w * .5, 2.6), (-w * .96, 0)]), TOWEL, 0.62, soft=1.8, form=0.34, edge=1, cast=0.4,
              folds=[([(-w * .7, -5), (-w * .2, -2), (w * .2, -5)], 1.3, -0.22), ([(0, 1), (w * .5, -2), (w * .8, 0)], 1.2, -0.2)])
        b.line([(-w * .94, -1.4), (-w * .3, 1.0), (w * .4, 1.2), (w * .92, -1.0)], 1.9, '#c04c5c'); b.line([(-w * .9, -3.2), (-w * .3, -0.8), (w * .4, -0.6), (w * .9, -2.8)], 0.8, '#e67a72')
        eyes(b, 2.4, -4.4, act, 7.0, 1.8)
        for i in range(5):
            b.put(b.ell(-w + i * w * .5, 4.4 - (i % 2) * 1.2, 1.7, 0.8), WET, 0.6, soft=0.5, form=0.3, edge=0.5, cast=0)
        if act == 'stun':
            stars(b, 1, -16)
        return
    tall = {'wind': 27 + 9 * k, 'strike': 22}.get(act, 25 + 2.6 * u); lean = {'wind': -5 * k, 'strike': 9}.get(act, 1.6 * u); wide = {'wind': 7.4 - 1.2 * k, 'strike': 9.6}.get(act, 8.4 - 0.8 * u)
    # the wet end behind
    b.put(b.poly([(-6, -6), (-13 - 2 * u, -4.4), (-18 - 3 * u, -1.6), (-17 - 3 * u, 2.4), (-9, 2.8), (0, 1)]), TOWEL, 0.42, soft=1.6, form=0.3, edge=1, cast=0.4, folds=[([(-6, -3), (-12, -1), (-16 - 3 * u, 0)], 1.2, -0.2)])
    b.line([(-15.6 - 3 * u, -2.6), (-14.4 - 3 * u, 2.2)], 1.7, '#a03a4e')
    # what stands
    m = b.put(b.poly([(lean - wide * .5, -tall), (lean + wide * .5, -tall - 1.4), (lean + wide, -tall + 5), (lean * .6 + wide * 1.06, -tall * .5), (wide * 1.24, 0.4), (wide * .5, 2.6), (-wide * .3, 1.0), (-wide * 1.0, 2.4), (-wide * 1.26, -1), (lean * .6 - wide * 1.0, -tall * .5), (lean - wide * .94, -tall + 5)]), TOWEL, 0.62, soft=2.6, form=0.42, fall=0.24, edge=1, cast=0.4,
              folds=[([(lean - 3.4, -tall + 12), (-wide * .6, -2)], 1.4, -0.24), ([(lean + 3.6, -tall + 13), (wide * .7, -2)], 1.4, -0.2), ([(lean, -tall + 15), (0.6, -1)], 1.0, -0.16)])
    for y, w, c in ((-6.6, 2.0, '#c04c5c'), (-9.4, 0.8, '#e67a72')):
        b.line([(-wide * 1.2, y + 1.4), (-wide * .3, y + 0.4), (wide * .4, y + 1.6), (wide * 1.2, y)], w, c, clip=m)
    # corners for arms
    q = {'wind': -9 * k, 'strike': 5}.get(act, 2 * u)
    b.put(b.poly([(lean + wide * .7, -tall + 9), (lean + wide + 5.6, -tall + 8 + q), (lean + wide + 7.4, -tall + 12 + q), (lean + wide * .9, -tall + 15)]), TOWEL, 0.68, soft=1.2, form=0.34, edge=1, cast=0.4)
    b.put(b.poly([(lean - wide * .7, -tall + 9), (lean - wide - 4.6, -tall + 9 + q * .8), (lean - wide - 6.0, -tall + 13 + q * .8), (lean - wide * .8, -tall + 15)]), TOWEL, 0.5, soft=1.2, form=0.34, edge=1, cast=0.4)
    eyes(b, lean + 1.6, -tall + 7.6, act)
    if act in ('wind', 'strike'):
        b.put(b.ell(lean + 1.8, -tall + 13, 2.4, 2.4 if act == 'strike' else 1.7), SOOT, 0.05, soft=0.5, edge=0.7, cast=0)
    for i, (x, y) in enumerate(((-9, -12), (11, -8), (6, 3.4))):         # it drips
        d = (k * 6 + i * 2) % 6 if act == 'move' else i
        b.put(b.ell(x, y + d * .6, 0.9, 1.4), WET, 0.72, soft=0.4, form=0.3, edge=0.5, cast=0)


def case_body(b, x, y, w, h, R, l, turn=0, belts=True, tag=''):
    """A leather case lying on its long side: (x, y) the middle of its foot."""
    b.spin(x, y, turn)
    b.put(b.poly([(x - w / 2, y - h + 1.6), (x - w / 2 + 1.6, y - h), (x + w / 2 - 1.6, y - h), (x + w / 2, y - h + 1.6), (x + w / 2, y - 1.2), (x + w / 2 - 1.2, y), (x - w / 2 + 1.2, y), (x - w / 2, y - 1.2)], False), R, l, soft=1.6, form=0.34, fall=0.2, tex='lie', grain=0.05, edge=1, cast=0.5)
    b.line([(x - w / 2 + 1.4, y - h + 1.2), (x + w / 2 - 1.4, y - h + 1.2)], 0.7, '#%02x%02x%02x' % tuple(int(c) for c in R.v[4]), a=0.8)
    if belts:
        for q in (-0.28, 0.28):
            b.put(b.poly([(x + q * w - 1.2, y - h), (x + q * w + 1.2, y - h), (x + q * w + 1.2, y), (x + q * w - 1.2, y)], False), LEATH, 0.3, soft=0.5, form=0.2, edge=0.8, cast=0.2)
            b.put(b.poly([(x + q * w - 1.7, y - h * .56), (x + q * w + 1.7, y - h * .56), (x + q * w + 1.7, y - h * .36), (x + q * w - 1.7, y - h * .36)], False), GOLD, 0.6, soft=0.4, form=0.3, edge=0.8, cast=0.2)
    for q in (-1, 1):
        for e in (0, 1):
            X, Y = x + q * (w / 2 - 1.4), y - 1.4 - e * (h - 2.8)
            b.put(b.ell(X, Y, 1.7, 1.5), GOLD, 0.5, soft=0.5, form=0.4, edge=0.7, cast=0.2)
    if tag:
        b.put(b.poly([(x - 3.4, y - h * .72), (x + 3.4, y - h * .72), (x + 3.4, y - h * .28), (x - 3.4, y - h * .28)], False), BONE, 0.7, soft=0.5, form=0.1, edge=0.9, cast=0.3); b.line([(x - 2.2, y - h * .5), (x + 2.2, y - h * .5)], 0.7, tag)
    b.spin()


def jaws(b, x, y, w, h, wide, R, l, act='', tie=True):
    """An open case: the lower half, the dark, a zip for teeth, the lid up. (x, y): the middle of its foot; wide: how far open."""
    low = h * 0.5; top = y - low - wide
    b.put(b.poly([(x - w / 2 + 1, y - low + 1), (x + w / 2 - 1, y - low + 1), (x + w / 2 - 2, top - 1), (x - w / 2 + 3, top - 1)], False), WINE, 0.1, soft=1.2, form=0.1, edge=0.6, cast=0)
    if tie and wide > 3:                                                                                    # a tie for a tongue
        b.put(b.limb([(x + 1, y - low + 0.6, 2.4), (x + w * .34, y - low - 0.4, 2.3), (x + w * .5 + wide * .32, y - low + 2.6, 2.1), (x + w * .5 + wide * .36, y - low + 6.4, 1.3)]), RED2, 0.56, soft=0.9, form=0.36, edge=0.9, cast=0.3)
        for i in range(3):
            b.line([(x + 3 + i * 4, y - low - 1.4), (x + 4.6 + i * 4, y - low + 2)], 0.9, '#f8c492')
    b.put(b.poly([(x - w / 2, y - low), (x + w / 2, y - low), (x + w / 2, y - 1.2), (x + w / 2 - 1.2, y), (x - w / 2 + 1.2, y), (x - w / 2, y - 1.2)], False), R, l, soft=1.5, form=0.32, fall=0.2, tex='lie', edge=1, cast=0.45)
    n = int(w / 3.6)
    for i in range(n):
        X = x - w / 2 + 2 + i * (w - 4) / max(1, n - 1)
        b.put(b.poly([(X - 1.3, y - low + 0.6), (X + 1.3, y - low + 0.6), (X, y - low - 2.6)], False), STEEL, 0.8, soft=0.4, form=0.2, edge=0.8, cast=0)
    # the lid, hinged at the back (left)
    a = min(26, wide * 1.7); b.spin(x - w / 2, y - low, -a)
    ly = y - low - max(0, wide - a * .16)
    b.put(b.poly([(x - w / 2, ly - low + 1.4), (x - w / 2 + 1.4, ly - low), (x + w / 2 - 1.4, ly - low), (x + w / 2, ly - low + 1.4), (x + w / 2, ly), (x - w / 2, ly)], False), R, l + 0.1, soft=1.5, form=0.34, fall=0.12, tex='lie', edge=1, cast=0.4)
    for i in range(n):
        X = x - w / 2 + 3.4 + i * (w - 6) / max(1, n - 1)
        b.put(b.poly([(X - 1.3, ly - 0.6), (X + 1.3, ly - 0.6), (X, ly + 2.4)], False), STEEL, 0.72, soft=0.4, form=0.2, edge=0.8, cast=0)
    for q in (-0.5, 0.5):
        b.put(b.ell(x + q * (w - 3), ly - low + 1.4, 1.6, 1.4), GOLD, 0.56, soft=0.4, form=0.4, edge=0.7, cast=0.2)
    b.put(b.limb([(x - 4, ly - low, 1.0), (x - 2.4, ly - low - 3, 1.0), (x + 2.4, ly - low - 3, 1.0), (x + 4, ly - low, 1.0)]), LEATH, 0.36, soft=0.5, form=0.4, edge=0.8, cast=0.2)
    eyes(b, x + w * .16, ly - low * .5, act, w * .36, 2.1 if w < 40 else 2.7)
    b.spin()
    return top


def validoi(b, act, k):
    """A case on four small wheels: the lid is its upper jaw."""
    u = sin(k * 2 * pi) if act == 'move' else 0
    dx = {'wind': -4 * k, 'strike': 6 if k else 3}.get(act, 0); wide = {'wind': 4 + 9 * k, 'strike': 12 if not k else 1.4, 'stun': 9}.get(act, 3.4 + 2.2 * u); lift = abs(u) * 1.6
    for q in (-10, 9):
        b.put(b.ell(dx + q, -0.6, 2.3, 2.2), IRON, 0.36, soft=0.6, form=0.5, edge=1, cast=0.3); b.px(dx + q - 0.4, -1.2, '#a0a29e', 1, 1)
    jaws(b, dx, -2.6 - lift, 30, 19, wide, GREEN, 0.5, act)
    b.put(b.poly([(dx - 12.4, -8), (dx - 6.6, -8), (dx - 6.6, -4.4), (dx - 12.4, -4.4)], False), BONE, 0.72, soft=0.4, form=0.1, edge=0.8, cast=0.2, ); b.line([(dx - 11.2, -6.2), (dx - 8, -6.2)], 0.7, '#a94c38')
    if act == 'stun':
        stars(b, dx, -34)


def chongvali(b, act, k):
    """Four cases, one on top of the other, tied with one rope. The second one is the mouth."""
    u = sin(k * 2 * pi) if act == 'move' else 0; dx = {'wind': -3 * k, 'strike': 4 if k else 2, 'stun': -1}.get(act, 0); sway = {'wind': -2.4 * k, 'strike': 3.4, 'stun': -3}.get(act, 1.6 * u); wide = {'wind': 3 + 6 * k, 'strike': 8.4 if not k else 2.0, 'stun': 5}.get(act, 2.4 + 1.2 * abs(u)); sink = 1 if act == 'stun' else 0
    # belts for arms
    for q in (-1, 1):
        y = {'wind': -34 - 10 * k, 'strike': -16}.get(act, -22 + 3 * u * q); X = dx + q * 21
        b.put(b.limb([(dx + q * 13, -23, 1.5), (X + q * 3, (y - 23) / 2 - 3, 1.4), (X + q * 5, y, 1.3)]), LEATH, 0.42 if q > 0 else 0.3, soft=0.7, form=0.4, edge=0.9, cast=0.3)
        b.put(b.poly([(X + q * 5 - 3.4, y - 1), (X + q * 5 + 3.4, y - 1), (X + q * 5 + 3.0, y + 6), (X + q * 5 - 3.0, y + 6)], False), (NAVY, PLUM)[q > 0], 0.5, soft=1, form=0.34, edge=1, cast=0.3); b.put(b.limb([(X + q * 5 - 1.6, y - 1, .6), (X + q * 5, y - 3, .6), (X + q * 5 + 1.6, y - 1, .6)]), GOLD, 0.6, soft=0.3, edge=0.6, cast=0)
    case_body(b, dx, 0.6, 37, 13, TAN2, 0.5, 0, True)
    for i, (x, w, c) in enumerate(((-10, 5, '#c04c5c'), (2, 6, '#3fae92'), (13, 4, '#e6a23c'))):                                 # what people had stuck on it
        b.put(b.ell(dx + x, -5.6 + (i % 2) * 1.6, w * .5, 2.1), {0: RED2, 1: GREEN, 2: TAN2}[i], 0.7, soft=0.4, form=0.1, edge=0.8, cast=0.2)
    t = jaws(b, dx + sway * .4, -12.4 + sink, 33, 17, wide, RED2, 0.44, act)
    y = t - 8.0 + wide * .1 + sink
    b.spin(dx + sway * .4 - 16, -21, -min(26, wide * 1.7) * .5)
    case_body(b, dx + sway * .8 + 1.6, y, 27, 10, NAVY, 0.56, sway * .8 - min(26, wide * 1.7) * .3, True)
    b.spin()
    case_body(b, dx + sway * 1.3 - 1, y - 10.2 - wide * .06, 19, 8.4, PLUM, 0.6, sway * 1.4 - min(26, wide * 1.7) * .34, False, '#4a3a68')
    # the rope that holds it all
    b.line([(dx - 13, 0.4), (dx - 12.4 + sway * .3, -12)], 1.2, '#d8b87a'); b.line([(dx + 13, 0.4), (dx + 12.6 + sway * .3, -12)], 1.2, '#d8b87a')
    if act == 'stun':
        stars(b, dx + sway, y - 21)


GIAC, DAU = [khanuot, validoi], [chongvali]
