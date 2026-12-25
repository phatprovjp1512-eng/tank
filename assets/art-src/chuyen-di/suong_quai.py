"""The small one of the opening (prototypes/hoi-tho-san/truyen/chuyen-xe-khong-diem-den.md): a Vong Am is the voice of somebody
who called and got no answer. It has caught one sentence and says it over and over. The one it belongs to is in suong_quy.py."""
from math import cos, pi, sin

from brush import Ramp
from ks_quai import stars
from rig import *  # noqa: F401,F403

MOUTH = Ramp('07040c 160810 2c0e1c 5a1a2c 8a2c38 b8504c')
DARK2 = Ramp('020208 06060f 0c0c1a 14142a 20203c 343458')
HAIR = Ramp('08070f 100e1a 1a1829 2b2a44 4a4d74 8b93bd')
MASK = Ramp('323a56 6c7694 a6b0bc d6dad4 f2f0e2 fffdf4')


def vong(b, act, k):
    """The face of a voice nobody answered, and the hair it goes about on: six long locks set down like the legs of a spider.
    There is nothing behind the holes. The mouth never closes."""
    u = sin(k * 2 * pi) if act == 'move' else 0; w2 = cos(k * 2 * pi) if act == 'move' else 0
    lift = {'move': 15 + 1.4 * abs(u), 'wind': 15 + 7 * k, 'strike': 11, 'stun': 6}[act]
    lean = {'wind': -5 * k, 'strike': 6}.get(act, 1.2 * u)
    cx, cy = lean, -lift - 11
    # the legs: up from the crown, a knee in the air, a point on the floor
    legs = [(q, i) for i in (2, 0, 1) for q in (-1, 1)]
    for q, i in legs:
        ph = (u if (i + (q > 0)) % 2 else -u); far = (27, 20, 12)[i] + {'strike': 4, 'stun': 5}.get(act, 0); knee = cy - (3, 11, -4)[i] - {'wind': 5 * k, 'stun': -13}.get(act, 0)
        X = q * far + 3.4 * ph; Y = (0, -5, 2)[i] - max(0, 3.6 * (w2 if ph == u else -w2)) * (act == 'move')
        L = [(cx + q * 3, cy - 7, 3.0), (cx + q * far * .5, knee - 4, 2.7), (X * .94, knee + 5, 2.0), (X + q * 1.2, (knee + Y) / 2 + 4, 1.5), (X, Y, .6)]
        b.put(b.limb(L), HAIR, (.34, .3, .42)[i], soft=1, form=.5, grain=.2, tex='up', edge=1, cast=.3)
        b.line([(x - .8, y - .8) for x, y, _ in L[:-1]], .8, '#5a6292', a=.85)
        b.line([(X * .94, knee + 6), (X * .94 + q * 4.4, knee + 12)], .6, '#14131f')
    b.spin(cx, cy, {'wind': -16 * k, 'strike': 6, 'stun': 26}.get(act, 5 * u - 4))
    # hair behind and round the face
    b.put(b.poly([(cx - 8, cy - 10), (cx, cy - 14.6), (cx + 8, cy - 10), (cx + 10.4, cy + 2), (cx + 8.6, cy + 14), (cx + 5, cy + 8), (cx - 5, cy + 8), (cx - 8.6, cy + 14), (cx - 10.4, cy + 2)]), HAIR, .4, soft=2.4, form=.42, grain=.2, tex='up', edge=1, cast=.4)
    o = {'move': 3.6 + .8 * (k * 6 % 2), 'wind': 3.0 + 2.4 * k, 'strike': 7.6, 'stun': 2.2}[act]
    f = b.put(b.poly([(cx - 7.4, cy - 5.6), (cx - 4, cy - 10.4), (cx + 4, cy - 10.4), (cx + 7.4, cy - 5.6), (cx + 7.0, cy + 3), (cx + 4.6, cy + 7.6 + o * .55), (cx, cy + 9.4 + o * .8), (cx - 4.6, cy + 7.6 + o * .55), (cx - 7.0, cy + 3)]), MASK, .82, soft=2.4, form=.36, fall=.18, edge=1, cast=.5)
    for q in (-1, 1):
        b.wash(b.ell(cx + q * 3.4, cy - 2.4, 3.2, 3.6), '#4c5878', .85, .6, clip=f)
        b.put(b.ell(cx + q * 3.4, cy - 2.6, 2.3, 2.8 if act != 'stun' else 1.0), DARK2, .06, soft=.5, form=.1, edge=1, cast=0)
        b.line([(cx + q * 3.6, cy + 1), (cx + q * 3.8, cy + 6)], 1.0, '#4c5878', a=.9, clip=f)
    m = b.put(b.ell(cx, cy + 5.2 + o * .3, 2.4 + (act == 'strike') * 1.4 + (act == 'wind') * k, o), MOUTH, .1, soft=.6, form=.3, edge=1, cast=0)
    b.wash(b.ell(cx, cy + 5.4 + o * .8, 1.8, o * .4), '#8a2434', .8, .6, clip=m)
    b.line([(cx - 4.4, cy - 9), (cx + 1, cy - 9.4)], 1.1, '#fffef6', a=.9)
    b.put(b.limb([(cx + 1, cy - 12, 2.0), (cx + 4.6, cy - 6, 1.5), (cx + 5.6, cy + 1, 1.1), (cx + 5, cy + 7, .5)]), HAIR, .4, soft=.8, form=.4, edge=.9, cast=.4)
    b.spin()
    if act == 'strike':                                                    # rings of sound out of the mouth
        for i in range(3):
            r = 5 + i * 3.4; mx, my = cx + 7, cy + 7
            b.line([(mx + 5 + i * 3.8 + r * .3 * cos(t) - r * .3, my + r * sin(t)) for t in (-0.9, -0.45, 0, 0.45, 0.9)], 1.4, '#ffffff')
    if act == 'stun': stars(b, cx, cy - 18)


GIAC = [vong]
