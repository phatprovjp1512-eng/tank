"""The frames of what jumps: one picture is a poster, a row of them is something that comes at you. Drawn with toi.py: the same head,
the same lamp, nearer every frame. dist/tale-ui.js (SCARES) says how long each of them stays."""
from math import sin

import numpy as np

from net import Page, loop, oval
from toi import Dau, clean, lock, noise, plane, pour, relief, scalp
import toi_anh as anh
from toi_anh import CUTS, H, NIGHT, SKIN, SKINCUTS, W

US = (-.06, .08, 1)          # where somebody looks who looks at us
DARK = ['#030409', '#0f1a2a', '#1d2f42', '#2f4858']
LIPS = [(-.27, .02), (-.19, .035), (-.115, .045), (-.04, .05), (.04, .05), (.115, .045), (.19, .035), (.27, .02)]


def _lips(P):
    """Where a stitch goes in and where it comes out: the points of the upper and the lower lip nearest to LIPS."""
    out = []
    for x, d in LIPS:
        z = 1.55 - 1.6 * x * x; out.append([P[np.argmin(np.linalg.norm((P - [x, 6.5 + q * d * 1.5, z]) * [1, 1, .5], axis=1))] for q in (1, -1)])
    return out


def _gown(p, s, k, lamp, dim):
    """What she wears, down out of the picture: found by the lamp at the shoulders and lost lower down."""
    x, y = plane(p); q = lambda u, v: s['at']((u, v, .1)); C = q(0, 5.55); w = k
    m = p.mask(loop([(C[0] - 1.0 * w, C[1] + .28 * w), (C[0] - .5 * w, C[1] - .02 * w), (C[0] + .5 * w, C[1] - .02 * w), (C[0] + 1.0 * w, C[1] + .28 * w), (C[0] + 1.12 * w, C[1] + 1.5 * w), (C[0] + 1.3 * w, C[1] + 6 * w, 1), (C[0] - 1.3 * w, C[1] + 6 * w, 1), (C[0] - 1.12 * w, C[1] + 1.5 * w)]))
    pour(p, relief(m, .38 * w, lamp, .02, folds=.04 * w * noise(x.shape, 34 * w / 9, 11, 3, 3)) * np.clip(1.05 - (y - C[1]) / (3.4 * w), 0, 1) * .62 * dim, m, SKIN, SKINCUTS)


def _cap(p, s, k, lamp, dim):
    """The little white cap with the red stripe: the one thing on her that was ever clean."""
    a = lambda u, v, z: tuple(s['at']((u, v, z))); x, y = plane(p)
    m = p.mask(loop([(*a(-.5, 8.28, .8), 1), a(0, 8.36, .95), (*a(.5, 8.28, .8), 1), (*a(.6, 8.82, .55), 1), a(0, 8.98, .6), (*a(-.6, 8.82, .55), 1)])); t = relief(m, .2 * k, lamp, .04) * dim * .85; pour(p, t, m, SKIN, SKINCUTS)
    b = p.mask(loop([(*a(-.55, 8.5, .74), 1), a(0, 8.6, .86), (*a(.55, 8.5, .74), 1), (*a(.565, 8.6, .7), 1), a(0, 8.71, .8), (*a(-.565, 8.6, .7), 1)])); pour(p, t, b, ['#120408', '#3a0a14', '#7a1420', '#b8242e'], [.12, .3, .55], clip=m)


def nhai(k, at, turn, wild=0.0, part=1.0, lamp=((-.9, .3, .3), 1.0, .5), seed=0, near=.07, dim=1.0):
    """Kẻ Nhại, k pixels for one unit. Her mouth is sewn, and stays sewn while she comes and while she screams: that is what is wrong with her.
    wild: how far the hair flies. part: how far it leaves the face free."""
    p = Page(W, H, NIGHT, 300 + seed); x, y = plane(p); r = p.r
    her = Dau(nu=1, nuom=.6, mahopl=.4, mahopr=.4, daugay=.6, matsaul=.8, matsaur=.8, eye_left_opened_up=1.5, eye_right_opened_up=1.5, eyebrows_left_inner_up=.9, eyebrows_right_inner_up=.9)
    s = her.shoot((W, H), turn, k, at, [lamp], still=.012, deep=.9, near=near); on = s['on'].astype(np.float32); q = k / 46
    C = s['at']((0, 8.35, .55)); fly = 1 - .6 * wild
    # the hair behind her: a mass, wider than the head
    for i, a in enumerate((-1.5, -1.05, -.6, .6, 1.05, 1.5)):
        lock(p, [(C[0] + a * 12 * q, C[1] + 6 * q), (C[0] + a * 36 * q, C[1] + (26 - 22 * wild) * q), (C[0] + a * (40 + 52 * wild) * q, C[1] + (80 * fly + 6 * sin(i * 2 + seed)) * q), (C[0] + a * (40 + 100 * wild) * q, C[1] + (190 * fly + 14 * sin(i * 3.1 + seed)) * q)], 24 * q, int(15 * min(1.5, q ** .5 + .2)), DARK, 40 + i + seed * 7, tail=1.1, shine=[(.1, .35), (.45, .8)], thin=1.8 * max(.8, q ** .6))
    if k < 60: _gown(p, s, k, [lamp], dim)
    skin = s['on'] & (s['part'] == 0) & (s['rest'][..., 1] > (5.62 if k < 60 else 5.2)); t = np.minimum(clean(s, max(3, 8 * q)), .9) * dim          # a skin like a plate: whatever is the matter with her, it is not an illness
    # where her eyes were the light goes down into two holes, steeply under the brow, and finds nothing: no rim, or she wears spectacles
    for e in her.eyes: v = s['rest'][..., 1] - e[1]; d = np.hypot((s['rest'][..., 0] - e[0]) / .265, v / (.22 + .03 * np.clip(v / .1, -1, 1))); t = t * np.where(s['rest'][..., 2] > .6, np.clip((d - .8) / (.27 + .23 * np.clip(.5 + v / .3, 0, 1)), 0, 1), 1)
    pour(p, t, skin, SKIN, SKINCUTS)
    pour(p, t * 0, s['part'] > 0, SKIN[:2], [1])
    # the red thread
    for a, b in _lips(her.P):
        u, v = s['at'](a), s['at'](b); w = max(.9, k * .018); p.line([u, ((u[0] + v[0]) / 2 + (r.random() - .5) * w, (u[1] + v[1]) / 2), v], w, '#c3222c', (1, 1), None, 0)
        for o in (u, v): p.lay(oval(o[0], o[1], w * .75, w * .65), '#081020')
    # the hair in front, from the parting, down past the cheeks
    pour(p, t * .3, scalp(s, 7.98, 1.3, .03), SKIN[:4], CUTS[:3])
    for i, (a, w, n) in enumerate(((-.62, 15, 14), (.66, 16, 15), (-.95, 20, 16), (1.0, 20, 16))):
        a *= .8 + .25 * part; lock(p, [(C[0] + a * 8 * q, C[1] - 1 * q), (C[0] + a * 34 * q, C[1] + (16 - 6 * wild) * q), (C[0] + a * (41 + 38 * wild) * q, C[1] + 62 * fly * q), (C[0] + a * (38 + 92 * wild) * q, C[1] + (150 * fly + 9 * sin(i * 2.4 + seed)) * q)], w * q, int(n * min(1.6, q ** .5 + .15)), DARK, 80 + i + seed * 5, tail=1.0, shine=[(.1, .4), (.5, .85)], thin=1.7 * max(.8, q ** .6))
    for i, (a, b) in enumerate(((-.1, -.3), (.16, .26), (.3, .44))): lock(p, [(C[0] + a * 24 * q, C[1]), (C[0] + (a + b) * 24 * q, C[1] + 26 * q), (C[0] + b * (46 + 60 * wild) * q, C[1] + 66 * q * (1 - .2 * wild)), (C[0] + b * (54 + 190 * wild) * q, C[1] + 128 * q * fly)], 3.4 * q, 3, DARK, 60 + i + seed * 3, tail=.5, thin=1.0 * max(.8, q ** .5))
    if k < 65: _cap(p, s, k, [lamp], dim)
    p.colours = 48; return p


#          k    where       turn          wild part
NHAI = [((17, (158, 60), (10, -16, 13), 0, .5), {'dim': .75}), ((27, (112, 62), (6, 14, -19), 0, .6), {'dim': .85}), ((43, (132, 74), (-3, 3, 5), 0, 1), {}), ((47, (138, 68), (-5, -6, -21), .08, 1.3), {}),
        ((58, (130, 62), (-6, 6, 12), .35, 1.2), {}), ((80, (136, 58), (-4, -4, -7), .7, 1.4), {}), ((124, (140, 62), (-2, 2, 4), 1, 1.7), {}), ((370, (246, 86), (0, 0, 0), 1.2, 2.4), {})]


def _nhai(i): a, b = NHAI[i]; return nhai(*a, seed=i, **b)


# Every frame that is not a picture by itself. tale-ui.js (SCARES, TURNS) says in what order and for how long.
#   nhai0-7      Kẻ Nhại: far, nearer, near and silent, the head on one side, then the four frames of the lunge, the last of them inside the hole where her eye was
#   mu1-4        the cap rises before the hole in the door until there is nothing else
#   mi, mat, matphai, mattrai    the lid behind the hole, the eye, and the eye that looks about; matno: it has found one, and its pupil opens
#   kinh0-3      the window of the bus: nothing behind it, something, a face that hits the glass, and its head as it goes over; kinhxa, kinhxa2: he hangs far off in the fog, and opens his eyes
#   ...2, namim3 the second look at a picture: something in it is not where it was
FRAMES = {**{'nhai%d' % i: (lambda i=i: _nhai(i)) for i in range(8)},
          **{'mu%d' % (i + 1): (lambda up=up: anh.hanhlang(up)) for i, up in enumerate((13, 28, 46, 68))},
          'mi': lambda: anh.eye(shut=1, red=0, w=0), 'mat': anh.eye, 'matphai': lambda: anh.eye((.55, .1, .8), pupil=.1), 'mattrai': lambda: anh.eye((-.7, .05, .75), pupil=.1), 'matno': lambda: anh.eye(pupil=.3),
          'kinh0': lambda: anh.matkinh(there=0), 'kinh1': lambda: anh.matkinh(there=.5), 'kinhxa': lambda: anh.matkinh(there=0, far=1), 'kinhxa2': lambda: anh.matkinh(there=0, far=2), 'kinh2': lambda: anh.matkinh(US, loll=6, k=60, at=(142, 64)), 'kinh3': lambda: anh.matkinh(US, loll=17, k=52, at=(144, 56)), 'matkinh2': lambda: anh.matkinh(US),
          'cotdien2': lambda: anh.cotdien(1), 'duoiban2': lambda: anh.duoiban(1), 'namim2': lambda: anh.namim(1), 'namim3': anh.cuixuong}
NAMES = [*FRAMES]
