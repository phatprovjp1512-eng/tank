"""What one fights on the island seven years later: a parachute nobody has folded, and the captain on his aircraft tug.
The man himself is camden of ../dang, point by point; here he is only set down on the seat."""
import os
import sys
from math import cos, pi, sin

from PIL import Image

from bay import CHAR, CREAM, HULL
from brush import Brush, Ramp, limit
from foes import COLUMNS
from ks_quai import WET, eyes, stars
from rig import *  # noqa: F401,F403
from rig import DARK, GOLD, IRON, LEATH, SOOT, STEEL

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dang'))
import vai  # noqa: E402

SILKF = Ramp('5a3a4c 9a7078 d2a89a f0d4ba fdf0dc ffffff')
FIREF = Ramp('5a1a18 96301e d0562a ee8a3c fbbd62 fee6a4')
YELL = Ramp('4a2414 86501c c4842a eab43a fbda68 fff4b8')


def canopy(b, x, y, w, h, tilt=0, torn=True):
    """The bell of a parachute, five panels; (x, y): the middle of its lower edge."""
    b.spin(x, y, tilt); n = 5
    for i in range(n):
        a, c = -w + i * 2 * w / n, -w + (i + 1) * 2 * w / n; mid = (a + c) / 2; top = lambda q: y - h * (1 - (q / w) ** 2) ** .5
        dip = 2.4 if i != 3 or not torn else -3
        b.put(b.poly([(x + a * .2, y - h - 0.4), (x + a * .72, top(a * .72)), (x + a, y), (x + mid, y + dip), (x + c, y), (x + c * .72, top(c * .72)), (x + c * .2, y - h - 0.4)]), (FIREF, SILKF)[i % 2], 0.62 - 0.05 * i, soft=2.2, form=0.4, edge=0.95, cast=0.25)
    b.put(b.ell(x, y - h - 0.6, w * .2, 1.6), SILKF, 0.7, soft=0.6, form=0.3, edge=0.9, cast=0.2)
    if torn:
        b.put(b.poly([(x + w * .3, y - h * .5), (x + w * .46, y - h * .62), (x + w * .52, y - h * .3), (x + w * .38, y - h * .18)], False), SOOT, 0.1, soft=0.6, edge=0.8, cast=0)
    b.spin()


def duhoang(b, act, k):
    """A parachute that never came down: swims through the air like a jellyfish, its cords are its arms."""
    u = sin(k * 2 * pi) if act == 'move' else 0
    if act == 'stun' or act == 'strike' and k:                                  # flat over the ground
        w = 21 if act == 'strike' else 17
        canopy(b, 0, 0, w, 11, 0 if act == 'strike' else 5)
        for i in range(5): b.line([(-w + 4 + i * w * .46, 1), (-w + 1 + i * w * .52, 4 + i % 2)], 0.9, '#e8dcc0')
        eyes(b, 1, -4.6, act, 8, 2.0)
        if act == 'stun': stars(b, 0, -16)
        return
    y = {'wind': -26 - 10 * k, 'strike': -14}.get(act, -25 + 2.4 * u); w = {'wind': 15 - 4.5 * k, 'strike': 21}.get(act, 15 + 1.6 * u); h = {'wind': 14 + 7 * k, 'strike': 10}.get(act, 14 - 1.2 * u)
    # cords, and the empty harness they end in
    foot = {'wind': y + 15 - 5 * k, 'strike': -3}.get(act, y + 19 - u)
    for i, q in enumerate((-.94, -.5, 0, .5, .94)):
        s = 1.8 * sin(k * 2 * pi + i * 1.3) if act == 'move' else 0
        b.line([(q * w, y + 1), (q * w * .6 + s, (y + foot) / 2 + 1), (q * 4.4 + s * .6, foot - 2)], 1.0, '#f0e4c8' if i % 2 else '#c8b490')
    b.put(b.limb([(-5, foot - 2, 1.4), (-3.4, foot + 2.6, 1.4), (3.4, foot + 2.6, 1.4), (5, foot - 2, 1.4)]), LEATH, 0.5, soft=0.7, form=0.4, edge=1, cast=0.3); b.put(b.ell(0, foot + 2.6, 2, 1.6), STEEL, 0.7, soft=0.5, form=0.4, edge=0.9, cast=0.2)
    canopy(b, 0, y, w, h)
    b.put(b.poly([(-w * .7, y + 0.4), (w * .7, y + 0.4), (w * .5, y + 5), (-w * .5, y + 5)]), SOOT, 0.12, soft=1.4, edge=0.6, cast=0)      # the dark under it, and who looks out
    eyes(b, 0.6, y + 2.2, act, 7.4, 1.9)


def _man(act, k, awake=True):
    view, pose, step = ('ben', 'ngoi', 0) if act != 'stun' else ('truoc', 'so', 0)
    return vai.camden(view, pose, step).image()


def tug(b, act, k, front):
    """The tug from the side, its nose to the right. front: what stands before the man on the seat."""
    roll = {'move': k * 2 * pi, 'strike': 2.2 * k}.get(act, 0); dx = {'wind': -5 * k, 'strike': 5 if k else 2}.get(act, 0); up = abs(sin(roll)) * 1.2 if act == 'move' else 0; hot = act in ('wind', 'strike')
    b.spin(0, -14, {'wind': -4 * k, 'strike': 3 if not k else 0, 'stun': 2}.get(act, 0)); X = lambda v: v + dx
    if not front:
        b.put(b.limb([(X(-33), -30, 1.8), (X(-33), -72, 1.6)]), STEEL, 0.5, soft=0.8, form=0.4, edge=1, cast=0.3); b.put(b.poly([(X(-38), -72), (X(-28), -72), (X(-29), -80, 1), (X(-37), -80, 1)]), FIREF, 0.62 if hot else 0.46, soft=1.4, form=0.4, edge=1, cast=0.3); b.px(X(-35), -78, '#fff2c8', 3, 2)
        b.put(b.poly([(X(-30), -32), (X(-29), -56), (X(-21), -57), (X(-18), -32)]), LEATH, 0.46, soft=2, form=0.4, edge=1, cast=0.4)                              # back of the seat
        b.put(b.ell(X(-41), -31, 10, 10), IRON, 0.42, soft=2, form=0.5, edge=1, cast=0.5); b.put(b.ell(X(-41), -31, 6.4, 6.4), GOLD, 0.42, soft=1.4, form=0.4, edge=1, cast=0.2)
        for r in (3, 5): b.line([(X(-41) + r * cos(t / 2), -31 + r * sin(t / 2)) for t in range(14)], 0.8, '#8a5a2a')
        return
    y = -up
    b.put(b.poly([(X(-46), y - 27), (X(-10), y - 27), (X(-6), y - 34, 1), (X(4), y - 44), (X(40), y - 41), (X(48), y - 36), (X(49), y - 12), (X(-46), y - 12)], True), YELL, 0.54, soft=5, form=0.45, fall=0.2, tex='lie', grain=0.04, edge=1, cast=0.5)
    b.put(b.poly([(X(-46), y - 19), (X(49), y - 19), (X(49), y - 11), (X(-46), y - 11)], False), IRON, 0.36, soft=1, form=0.3, edge=1, cast=0.3)
    for i in range(7):
        x = X(-44 + i * 13.4); b.put(b.poly([(x, y - 18), (x + 6, y - 18), (x + 1, y - 12), (x - 5, y - 12)], False), YELL, 0.62, soft=0.4, edge=0, cast=0)
    for i in range(4): b.put(b.poly([(X(12 + i * 6), y - 37), (X(15 + i * 6), y - 37), (X(15 + i * 6), y - 24), (X(12 + i * 6), y - 24)], False), SOOT, 0.2, soft=0.5, edge=0.8, cast=0)
    b.put(b.poly([(X(-40), y - 25), (X(-14), y - 25), (X(-14), y - 20), (X(-40), y - 20)], False), CREAM, 0.7, soft=0.6, form=0.1, edge=0.8, cast=0.2)
    for q in (-34, -27, -20): b.px(X(q), y - 24, '#7a2e24', 3, 3)
    # wheel in his hands
    b.put(b.limb([(X(12), y - 42, 1.6), (X(7), y - 49, 1.4)]), IRON, 0.5, soft=0.6, form=0.4, edge=1, cast=0.3); b.put(b.limb([(X(2), y - 53, 1.5), (X(11), y - 46, 1.5)]), SOOT, 0.4, soft=0.7, form=0.4, edge=1, cast=0.3)
    # lamps and bumper
    r = 7.4 if hot else 6.4; b.put(b.ell(X(48), y - 31, r, r), STEEL, 0.56, soft=1.6, form=0.5, edge=1, cast=0.4); b.put(b.ell(X(49.4), y - 31, r - 2, r - 2), YELL if act != 'stun' else SOOT, (0.98 if hot else 0.86) if act != 'stun' else 0.3, soft=1.2, form=0.2, edge=0.8, cast=0)
    b.put(b.poly([(X(45), y - 18), (X(56), y - 18), (X(57), y - 7), (X(45), y - 7)]), IRON, 0.46, soft=1.4, form=0.4, edge=1, cast=0.4); b.line([(X(50), y - 17), (X(47), y - 8)], 2.4, '#eab43a')
    b.spin()
    for x, R in ((-29, 14), (28, 13)):
        b.put(b.ell(X(x), -R + 0.6, R, R), CHAR, 0.40, soft=4, form=0.5, edge=1, cast=0.5); b.put(b.ell(X(x), -R + 0.6, R * .56, R * .56), YELL, 0.56, soft=2, form=0.4, edge=1, cast=0.3); b.put(b.ell(X(x), -R + 0.6, R * .2, R * .2), IRON, 0.4, soft=1, form=0.4, edge=1, cast=0.2)
        for i in range(5): t = roll + i * 2 * pi / 5; b.put(b.ell(X(x) + R * .38 * cos(t), -R + 0.6 + R * .38 * sin(t), 1.3, 1.3), IRON, 0.4, soft=0.4, edge=0.8, cast=0)
        for i in range(9): t = roll + i * 2 * pi / 9; b.line([(X(x) + R * .8 * cos(t), -R + 0.6 + R * .8 * sin(t)), (X(x) + R * .96 * cos(t), -R + 0.6 + R * .96 * sin(t))], 1.4, '#0f0c14')
    if act == 'strike':                                                           # what the wheels throw up behind it
        for i, (x, y2, q) in enumerate(((-50, -3, 5), (-44, -8, 3.6), (-54, -10, 3))): b.put(b.ell(X(x), y2, q, q * .8), SILKF, 0.5, soft=1.6, form=0.4, edge=0.6, cast=0)
    if act == 'stun':
        for i, (x, y2, q) in enumerate(((20, -50, 5), (27, -58, 4), (22, -66, 3))): b.put(b.ell(X(x), y2, q, q * .86), SILKF, 0.7, soft=1.8, form=0.4, edge=0.5, cast=0)


def _late(b):
    return b.image()


def xelam(c):
    """One of the twelve pictures of the boss, already in the cell: tug, man, tug."""
    act, k = COLUMNS[c]; W, H, AX, AY = 120, 108, 56, 100; out = Image.new('RGBA', (W, H))
    for front in (False, None, True):
        if front is None:
            man = _man(act, k); dx = {'wind': -5 * k, 'strike': 5 if k else 2}.get(act, 0); dy = {'move': -abs(sin(k * 2 * pi)) * 1.2, 'stun': 3, 'wind': 1}.get(act, 0)
            out.alpha_composite(man, (round(AX - 12 - 28 + dx), round(AY - 31 - 58 + dy))); continue
        b = Brush(W, H, AX, AY, 1.0); tug(b, act, k, front); out.alpha_composite(limit(b.image(), 40))
    if act == 'stun':
        b = Brush(W, H, AX, AY, 1.0); stars(b, -10, -84); out.alpha_composite(b.image())
    return out


GIAC, DAU = [duhoang], [xelam]
