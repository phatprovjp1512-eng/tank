"""The frames of what jumps: one picture is a poster, a row of them is something that comes at you. Drawn with toi.py: the same head,
the same lamp, nearer every frame. dist/tale-ui.js (SCARES) says how long each of them stays."""
from math import sin

import numpy as np

from net import Page, loop, oval
from toi import Dau, fade, lock, noise, plane, pour, relief, scalp
import toi_anh as anh
from toi_anh import COLD, CUTS, H, NIGHT, W

DARK = ['#030409', '#0f1a2a', '#1d2f42', '#2f4858']
LIPS = [(-.27, .02), (-.19, .035), (-.115, .045), (-.04, .05), (.04, .05), (.115, .045), (.19, .035), (.27, .02)]


_jaw = []


def JAW():
    """How much of each point belongs to the lower jaw: 0 the upper lip, 1 the lower one, its teeth and the tongue."""
    if not _jaw:
        a = Dau(nu=1, nuom=1); d = a.P[:, 1] - Dau(nu=1, nuom=1, mouth_open=1).P[:, 1]; t = np.clip(d / .33, 0, 1); t[np.unique(a.F[a.G == 3])] = 1.0; u = np.unique(a.F[a.G == 2]); t[u] = np.where(d[u] > .05, 1.0, 0.0); _jaw.append(t)
    return _jaw[0]


def _mouth(p, s, P, Q, k, open, dim, seed=0):
    """The hole itself, from lip to lip, and what stands round it: small teeth, too many, that end in points."""
    X = np.linspace(-.33, .33, 23); J = JAW(); up, low = [], []; r = np.random.default_rng(90 + seed); n = Q.copy()
    for x in X:
        z = 1.53 - 1.5 * x * x
        for out, side in ((up, J < .4), (low, J > .6)): i = np.where(side)[0]; out.append(P[i[np.argmin(np.linalg.norm((n[i] - [x, 6.5, z]) * [1, 1.6, 1], axis=1))]])
    A, B = [np.array([s['at'](q) for q in L]) for L in (up, low)]; hole = p.mask([tuple(q) for q in np.concatenate([A, B[::-1]])]); x, y = plane(p); c = (A.mean(0) + B.mean(0)) / 2; w, h = np.ptp(A[:, 0]) / 2, max(1, (B.mean(0) - A.mean(0))[1] / 2)
    d = np.hypot((x - c[0]) / w, (y - c[1] - h * .25) / (h * 1.1)); pour(p, np.clip(d - .35, 0, 1) * dim * (1 + .5 * noise(x.shape, 16, 5, 3, .4)), hole, ['#020206', '#0d0308', '#210610', '#3d0a18'], [.12, .34, .58])
    for E, g, m, l in ((A, 1, 15, .17), (B, -1, 13, .15)):
        L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(E, axis=0).T))]); L /= L[-1]; at = lambda u: np.array([np.interp(u, L, E[:, 0]), np.interp(u, L, E[:, 1])])
        for i in range(m):
            u = .07 + .86 * (i + .5) / m; q = .43 / m * (1.0 + .25 * r.random()); a, b = at(u - q), at(u + q); mid = (a + b) / 2; v = c - mid; v /= max(1e-6, np.hypot(*v)); v = np.array([v[0] * .35, g]); H1 = k * l * min(1.25, .55 + .4 * open) * (.62 + .55 * r.random()) * (1 - .45 * abs(u - .5) * 2); e = mid + v * H1 + [(r.random() - .5) * q * w, 0]; T = np.clip(1.05 - abs(u - .36) * 1.7, .16, .95) * dim
            tone = COLD[int(np.searchsorted(CUTS, T))]; dark = COLD[max(1, int(np.searchsorted(CUTS, T * .5)))]; o = -v * k * .02; p.lay([tuple(a + o), tuple(b + o), tuple(e)], dark); p.lay([tuple(a + o), tuple(a * .45 + b * .55 + o), tuple(e)], tone, None)


def _lips(P, Q):
    """Where a stitch goes in and where it comes out: the points of the upper and the lower lip nearest to LIPS, on the head as it was (Q) and as it is now (P)."""
    out = []
    for x, d in LIPS:
        z = 1.55 - 1.6 * x * x; up, low = [np.argmin(np.linalg.norm((Q - [x, 6.5 + s * d * 1.5, z]) * [1, 1, .5], axis=1)) for s in (1, -1)]; out.append((P[up], P[low]))
    return out


def _gown(p, s, k, lamp, dim):
    """What she wears, down out of the picture: found by the lamp at the shoulders and lost lower down."""
    x, y = plane(p); q = lambda u, v: s['at']((u, v, .1)); C = q(0, 5.55); w = k
    m = p.mask(loop([(C[0] - 1.0 * w, C[1] + .28 * w), (C[0] - .5 * w, C[1] - .02 * w), (C[0] + .5 * w, C[1] - .02 * w), (C[0] + 1.0 * w, C[1] + .28 * w), (C[0] + 1.12 * w, C[1] + 1.5 * w), (C[0] + 1.3 * w, C[1] + 6 * w, 1), (C[0] - 1.3 * w, C[1] + 6 * w, 1), (C[0] - 1.12 * w, C[1] + 1.5 * w)]))
    pour(p, relief(m, .38 * w, lamp, .02, folds=.09 * w * noise(x.shape, 34 * w / 9, 11, 3, 3)) * np.clip(1.05 - (y - C[1]) / (3.4 * w), 0, 1) * .62 * dim, m, COLD, CUTS, .03)


def _cap(p, s, k, lamp, dim):
    """The little white cap with the red stripe: the one thing on her that was ever clean."""
    a = lambda u, v, z: tuple(s['at']((u, v, z))); x, y = plane(p)
    m = p.mask(loop([(*a(-.5, 8.28, .8), 1), a(0, 8.36, .95), (*a(.5, 8.28, .8), 1), (*a(.6, 8.82, .55), 1), a(0, 8.98, .6), (*a(-.6, 8.82, .55), 1)])); t = relief(m, .2 * k, lamp, .04) * (.8 + .25 * noise(x.shape, 5 + k * .2, 31, 2)) * dim * 1.05; pour(p, t, m, COLD, CUTS, .03)
    b = p.mask(loop([(*a(-.55, 8.5, .74), 1), a(0, 8.6, .86), (*a(.55, 8.5, .74), 1), (*a(.565, 8.6, .7), 1), a(0, 8.71, .8), (*a(-.565, 8.6, .7), 1)])); pour(p, t, b, ['#120408', '#3a0a14', '#7a1420', '#b8242e'], [.12, .3, .55], clip=m)


def nhai(k, at, turn, open=0.0, sewn=1.0, wild=0.0, part=1.0, lamp=((-.4, .74, .54), 1.14, .5), seed=0, near=.07, dim=1.0):
    """Kẻ Nhại, k pixels for one unit. open: the mouth, 1 is as far as a mouth goes, 2 is hers. sewn: how much of the thread still holds.
    wild: how far the hair flies. part: how far it leaves the face free."""
    p = Page(W, H, NIGHT, 300 + seed); x, y = plane(p); Q = Dau(nu=1, nuom=1).P.copy(); r = p.r
    her = Dau(nu=1, nuom=1, mahopl=1.5, mahopr=1.5, daugay=1, matsaul=1.3, matsaur=1.3, eye_left_opened_up=1.5, eye_right_opened_up=1.5, eyebrows_left_inner_up=1.6, eyebrows_right_inner_up=1.6, mouth_open=min(1.25, open), miengrong=1.1 * min(1, open))
    def jaw(P):                       # past where a jaw stops: only what the open mouth moves goes on moving
        t = JAW(); P[:, 1] -= .5 * max(0, open - .6) * t; P[:, 2] += .07 * open * t; return P
    her.move(jaw); s = her.shoot((W, H), turn, k, at, [lamp], rough=.07, grain=30, still=.03, deep=1.5, near=near); on = s['on'].astype(np.float32); q = k / 46
    C = s['at']((0, 8.35, .55)); fly = 1 - .6 * wild
    # the hair behind her: a mass, wider than the head
    for i, a in enumerate((-1.5, -1.05, -.6, .6, 1.05, 1.5)):
        lock(p, [(C[0] + a * 12 * q, C[1] + 6 * q), (C[0] + a * 36 * q, C[1] + (26 - 22 * wild) * q), (C[0] + a * (40 + 52 * wild) * q, C[1] + (80 * fly + 6 * sin(i * 2 + seed)) * q), (C[0] + a * (40 + 100 * wild) * q, C[1] + (190 * fly + 14 * sin(i * 3.1 + seed)) * q)], 24 * q, int(15 * min(1.5, q ** .5 + .2)), DARK, 40 + i + seed * 7, tail=1.1, shine=[(.1, .35), (.45, .8)], thin=1.8 * max(.8, q ** .6))
    if k < 60: _gown(p, s, k, [lamp], dim)
    skin = s['on'] & (s['part'] == 0) & (s['rest'][..., 1] > (5.62 if k < 60 else 5.2)); t = s['tone'] * dim * (1 + .16 * noise(x.shape, 9 * q + 5, 21, 3))
    # what has run out of the holes and dried: black, down the cheeks, over the jaw
    U = s['rest'][..., 0]; V = s['rest'][..., 1]; run = np.zeros_like(t)
    for c, l, w in ((-.36, 6.5, .035), (-.25, 6.75, .022), (-.44, 6.85, .02), (.34, 6.35, .032), (.24, 6.9, .018), (.45, 6.7, .024)): run = np.maximum(run, np.clip(1.6 - np.abs(U - c - .03 * np.sin(V * 9 + c * 20)) / w, 0, 1) * np.clip((V - l) / .25, 0, 1) * (V < 7.25))
    t = t * (1 - .8 * np.where(skin, run, 0)); pour(p, t, skin, COLD, CUTS, .03)
    pour(p, t * 0, s['part'] > 0, ['#020206', '#020206'], [1])
    if open > .3: _mouth(p, s, her.P, Q, k, open, dim, seed)
    # where her eyes were: two holes, and the light goes no further than their rims
    face = (skin | (s['part'] == 1)).astype(np.float32)
    for i in (0, 1):
        u, v = s['at'](her.eyes[i]); w = k * .235; d = np.hypot((x - u) / w, (y - v - .02 * k) / (w * 1.08)) + .16 * noise(x.shape, 7 * q + 5, 7 + i); fade(p, np.clip(1.55 - d, 0, 1) * 1.5, '#04050b', face); fade(p, np.clip(1.05 - d, 0, 1) * 9, '#020206', on)
    # the red thread
    for i, (a, b) in enumerate(_lips(her.P, Q)):
        u, v = s['at'](a), s['at'](b); w = max(.9, k * .018)
        if (i * .37 + .2) % 1 < sewn: p.line([u, ((u[0] + v[0]) / 2 + (r.random() - .5) * w, (u[1] + v[1]) / 2), v], w, '#c3222c', (1, 1), None, 0)
        else:
            for o, g in ((u, 1), (v, -1)): L = k * (.09 + .1 * r.random()); p.line([o, (o[0] + (r.random() - .5) * L, o[1] + g * L * .35), (o[0] + (r.random() - .5) * L * 1.5, o[1] + L * .95)], w * .8, '#a81b28', (1, .2), None, 0)
        for o in (u, v): p.lay(oval(o[0], o[1], w * .75, w * .65), '#3a0812')
    # the hair in front, from the parting, down past the cheeks
    top = scalp(s, 7.98, 1.3); pour(p, t * (.1 + .3 * np.clip(noise(x.shape, 7, 5, 2, 9) + .3, 0, 1)), top, COLD[:4], CUTS[:3])
    for i, (a, w, n) in enumerate(((-.62, 15, 14), (.66, 16, 15), (-.95, 20, 16), (1.0, 20, 16))):
        a *= .8 + .25 * part; lock(p, [(C[0] + a * 8 * q, C[1] - 1 * q), (C[0] + a * 34 * q, C[1] + (16 - 6 * wild) * q), (C[0] + a * (41 + 38 * wild) * q, C[1] + 62 * fly * q), (C[0] + a * (38 + 92 * wild) * q, C[1] + (150 * fly + 9 * sin(i * 2.4 + seed)) * q)], w * q, int(n * min(1.6, q ** .5 + .15)), DARK, 80 + i + seed * 5, tail=1.0, shine=[(.1, .4), (.5, .85)], thin=1.7 * max(.8, q ** .6))
    for i, (a, b) in enumerate(((-.1, -.3), (.16, .26), (.3, .44))): lock(p, [(C[0] + a * 24 * q, C[1]), (C[0] + (a + b) * 24 * q, C[1] + 26 * q), (C[0] + b * (46 + 60 * wild) * q, C[1] + 66 * q * (1 - .2 * wild)), (C[0] + b * (54 + 190 * wild) * q, C[1] + 128 * q * fly)], 3.4 * q, 3, DARK, 60 + i + seed * 3, tail=.5, thin=1.0 * max(.8, q ** .5))
    if k < 65: _cap(p, s, k, [lamp], dim)
    p.colours = 48; return p


#          k    where       turn          open sewn wild part
NHAI = [((17, (158, 60), (10, -16, 13), 0, 1, 0, .5), {'dim': .75}), ((27, (112, 62), (6, 14, -19), 0, 1, 0, .6), {'dim': .85}), ((43, (132, 74), (-3, 3, 5), 0, 1, 0, 1), {}), ((47, (138, 68), (-5, -6, -21), .55, 1, .08, 1.3), {}),
        ((53, (129, 42), (-10, 5, 10), 1.35, .5, .4, 1), {}), ((60, (135, 28), (-13, -4, -7), 1.9, .2, .75, 1), {}), ((78, (130, 0), (-15, 3, 5), 2.3, 0, 1, 1), {}), ((116, (134, -78), (-17, 0, -3), 2.6, 0, 1.2, 1), {})]


def _nhai(i): a, b = NHAI[i]; return nhai(*a, seed=i, **b)


# Every frame that is not a picture by itself. tale-ui.js (SCARES, TURNS) says in what order and for how long.
#   nhai0-7      Kẻ Nhại: far, nearer, near and silent, the head on one side, then the four frames of the lunge
#   mu1-4        the cap rises before the hole in the door until there is nothing else
#   mi, mat, matphai, mattrai    the lid behind the hole, the eye, and the eye that looks about
#   kinh0-3      the window of the bus: nothing behind it, something, a face that hits the glass, and its head as it goes over
#   ...2, namim3 the second look at a picture: something in it is not where it was
FRAMES = {**{'nhai%d' % i: (lambda i=i: _nhai(i)) for i in range(8)},
          **{'mu%d' % (i + 1): (lambda up=up: anh.hanhlang(up)) for i, up in enumerate((13, 28, 46, 68))},
          'mi': lambda: anh.eye(shut=1, red=0, w=0), 'mat': anh.eye, 'matphai': lambda: anh.eye((.55, .1, .8), pupil=.1), 'mattrai': lambda: anh.eye((-.7, .05, .75), pupil=.1),
          'kinh0': lambda: anh.matkinh(dim=0), 'kinh1': lambda: anh.matkinh(dim=.2), 'kinh2': lambda: anh.matkinh(loll=5), 'kinh3': lambda: anh.matkinh(loll=30), 'matkinh2': lambda: anh.matkinh((-.06, .1, 1)),
          'cotdien2': lambda: anh.cotdien(1), 'duoiban2': lambda: anh.duoiban(1), 'namim2': lambda: anh.namim(1), 'namim3': anh.cuixuong}
NAMES = [*FRAMES]
