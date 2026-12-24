"""The tickets of seven years, folded into birds: the small foe of Chuyến Bay 07, a row of the sheet giac (build.py).
The people of that story and Người Soát Vé are in ../dang."""
from math import pi, sin

from brush import Ramp
from foes import Foe
from rig import *  # noqa: F401,F403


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


FOES = [cuongve]
