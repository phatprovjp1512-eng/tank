"""The small ones in the fog of the opening (prototypes/hoi-tho-san/truyen/chuyen-xe-trong-suong.md): a Tieng Vong is a scrap
of fog that has caught one sentence. It has no eyes. The one they belong to is painted in suong_quy.py."""
from math import cos, pi, sin

from brush import Ramp
from ks_quai import stars
from rig import *  # noqa: F401,F403
from rig import DARK

FOG = Ramp('3c4a6a 6a86a8 98b8cc c4dee2 e6f4ee ffffff')
REDP = Ramp('3a0c18 7c1a26 b82c30 e24c3c fa8058 ffc09a')
MOUTH = Ramp('1c0a18 38142a 5a2038 84304a b04a5e dc7c80')


def handset(b, x, y, rot=0, s=1.0, ramp=REDP):
    """A telephone's handset, lying: two cups and the grip between them."""
    b.spin(x, y, rot)
    b.put(b.limb([(x - 9 * s, y + 0.6 * s, 2.6 * s), (x, y - 2.6 * s, 2.3 * s), (x + 9 * s, y + 0.6 * s, 2.6 * s)]), ramp, 0.62, soft=1.4 * s, form=0.4, edge=1, cast=0.35)
    for q in (-1, 1):
        b.put(b.poly([(x + q * 12.6 * s, y - 0.6 * s), (x + q * 11.4 * s, y - 3.2 * s), (x + q * 7.4 * s, y - 2.8 * s), (x + q * 6.4 * s, y + 2 * s), (x + q * 6.8 * s, y + 4.6 * s), (x + q * 12.8 * s, y + 4.6 * s)]), ramp, 0.56, soft=1.4 * s, form=0.42, edge=1, cast=0.3)
        b.line([(x + q * 7.2 * s, y + 4.0 * s), (x + q * 12.2 * s, y + 4.0 * s)], 1.5 * s, '#2a0a14')
    b.line([(x - 5 * s, y - 3.4 * s), (x + 3 * s, y - 4.2 * s)], 1.0 * s, '#ffd8b8')
    b.spin()


def curl(b, a, z, n=6, r=2.4, w=1.7, colour='#2e283c', light='#8c849a'):
    """A coiled cord from a to z."""
    (x0, y0), (x1, y1) = a, z
    pts = []
    for i in range(n * 8 + 1):
        t = i / (n * 8)
        q = t * n * 2 * pi
        pts.append((x0 + (x1 - x0) * t + r * cos(q) * 0.8 * min(1, 6 * t, 6 * (1 - t)), y0 + (y1 - y0) * t + r * sin(q) * min(1, 6 * t, 6 * (1 - t))))
    b.line(pts, w + 1.2, '#14101e')
    b.line(pts, w, colour)
    b.line(pts, 0.5, light, a=0.6)


def vong(b, act, k):
    """A scrap of fog with a handset for ears. It has a mouth, and says what it has heard."""
    u = sin(k * 2 * pi) if act == 'move' else 0
    lift = {'move': 5 + 1.6 * u, 'wind': 6 + 5 * k, 'strike': 3, 'stun': 0}[act]
    wide = {'move': 13 - 0.8 * u, 'wind': 13 - 2.6 * k, 'strike': 16 if k else 15, 'stun': 15}[act]
    tall = {'move': 21 + 1.6 * u, 'wind': 23 + 5 * k, 'strike': 18, 'stun': 14}[act]
    lean = {'wind': -4 * k, 'strike': 5}.get(act, 0)
    y = -lift
    # wisps behind it
    for i, (dx, r) in enumerate(((-wide * .8, 5), (-wide * 1.2, 3.6), (-wide * 1.5, 2.2))):
        b.put(b.ell(dx + (1.4 * u if i % 2 else -u), y - 3 + i * 1.6, r, r * .8), FOG, 0.4 - i * .04, soft=2, form=0.4, edge=0.9, cast=0.2)
    # the body: a drop with a ragged foot
    foot = [(wide * (0.95 - i * .38), y + (3.4 if i % 2 else -0.6) + (0.8 * u if i % 2 else 0)) for i in range(6)]
    m = b.put(b.poly([(lean - wide * .5, y - tall + 1), (lean, y - tall - 1.6), (lean + wide * .56, y - tall + 1), (lean * .6 + wide * 1.02, y - tall * .5)] + foot + [(lean * .5 - wide * 1.02, y - tall * .46)]), FOG, 0.72, soft=3.6, form=0.42, fall=0.24, edge=1, cast=0.3)
    b.wash(b.ell(lean + 3, y - 4, wide * .8, 4), '#5a7ca4', 0.34, blur=2, clip=m)
    # the mouth, open as wide as what it says
    mx, my = lean + 2.6, y - tall * .42
    o = {'move': 3.0 + 1.2 * (k * 6 % 2), 'wind': 2.0 + 3.4 * k, 'strike': 7.0, 'stun': 1.6}[act]
    if act == 'stun':
        b.line([(mx - 5, my), (mx - 2, my - 1.4), (mx + 1, my + .6), (mx + 5, my - 1)], 1.6, DARK)
    else:
        q = b.put(b.ell(mx, my, 6.6 if act != 'strike' else 8, o), MOUTH, 0.12, soft=1, form=0.3, edge=1, cast=0)
        b.put(b.ell(mx + 1, my + o * .7, 4.4, o * .5), MOUTH, 0.74, soft=0.8, form=0.3, edge=0.4, cast=0, clip=q)
    # the handset over its head, and its cord
    hy = y - tall + (1.6 if act != 'stun' else 5)
    curl(b, (lean - 11, hy + 5), (-wide * 1.05, y - 1), 4, 2.0, 1.3)
    handset(b, lean + 0.4, hy, {'move': 4 * u, 'wind': -10 * k, 'strike': 9, 'stun': 16}[act], 1.12)
    if act in ('wind', 'strike'):                                          # rings of sound out of the mouth
        for i in range(1 + (act == 'strike') * 2):
            r = 5 + i * 3.4
            b.line([(mx + 8 + i * 3.4 + r * .3 * cos(t) - r * .3, my + r * sin(t)) for t in (-0.9, -0.45, 0, 0.45, 0.9)], 1.4, '#ffffff')
    if act == 'stun':
        stars(b, 0, y - tall - 7)


GIAC = [vong]
