"""Hands, drawn from a jointed model (khop.py) and inked like the rest of the page.

Why a model: a hand put together from tubes always looks like tubes. Here the pose is given as a pose (how far each joint bends,
how the hand is turned towards us) and the model answers where the outline runs, which finger covers which, where the light
stops. The drawing is ours: two flat tones, one hard shadow, an ink line that is heavy below, creases only where a joint
folds, and nails that sit on the finger instead of on the picture.

    hand(page, POSE, turn=(30, 180, -40), k=90, at=(150, 90), tone=SKIN, sleeve=COAT)

turn: about x (the fingers tip away from us), about y (0: the back of the hand to us, 180: the palm), then clockwise in the picture.
k: from the wrist to the tip of the middle finger, in pixels of the page. at: where the wrist is. left=True: a left hand.
A flat thing in the hand: held=function that paints it and returns its mask (for a second hand: that mask). The thumb lies on it, the fingers are behind it (over: from how much
of the thumb's root on); or give depth=, and whatever is nearer to us than that covers it."""
from math import atan2, cos, degrees, hypot, radians, sin

import numpy as np
from PIL import Image

import khop
from net import INK, S, loop, mix, rgb

SKIN = {'flat': '#f0b48a', 'dark': '#cc7c5e', 'fold': '#a8543f', 'nail': '#fbd9c0', 'ink': '#2a1420'}
TAN = {'flat': '#d8935f', 'dark': '#a8633f', 'fold': '#7c3f2c', 'nail': '#eebc94', 'ink': '#24121c'}
KIDS = {'flat': '#f8c6a0', 'dark': '#dc9274', 'fold': '#bc6a54', 'nail': '#ffe2cf', 'ink': '#2a1420'}
WHITE = {'flat': '#fbf8f2', 'dark': '#b9b6d2', 'fold': '#8d88b0', 'nail': None, 'ink': '#221a34'}
SHADE = {'flat': '#2c2044', 'dark': '#2c2044', 'fold': None, 'nail': None, 'ink': '#2c2044'}
COAT = ('#3f6f8c', '#2a4a68', '#e9e2d0')

# ---- poses: degrees at the knuckle, the middle joint, the last joint
PEN = {'index': (52, 45, 15), 'middle': (56, 57, 24), 'ring': (63, 70, 35), 'pinky': (64, 71, 36), 'thumb': (11, 19), 'root': {'thumb': (28, 24, -2)}, 'spread': {'index': -3}}   # found by letting the pads look for a pencil
PINCH = {'index': (51, 42, 10), 'middle': (40, 44, 18), 'ring': (46, 50, 24), 'pinky': (52, 54, 26), 'thumb': (3, -10), 'root': {'thumb': (39, 12, 11)}, 'spread': {'index': -8}}
LIGHTLY = {**PINCH, 'thumb': (10, 20), 'root': {'thumb': (30, 10, 45)}}                            # with the tips only, the nail towards us: turn (10, 175, -55)
GRIP = {'index': (16, 18, 8), 'middle': (20, 22, 10), 'ring': (28, 28, 12), 'pinky': (36, 34, 14), 'thumb': (6, 6), 'root': {'thumb': (30, 0, 0)}}
OPEN = {'index': (8, 10, 6), 'middle': (10, 12, 8), 'ring': (14, 14, 8), 'pinky': (16, 16, 10), 'thumb': (4, 8)}
FLAT = {'spread': {'index': 5, 'pinky': -6}, 'thumb': (0, 4)}

_model = {}


def model(finer=1):
    if finer not in _model:
        _model[finer] = khop.Hand(finer)
    return _model[finer]


# ---- small tools on arrays
def _slide(a, dx, dy, fill):
    out = np.full_like(a, fill); h, w = a.shape[:2]; X0, X1, Y0, Y1 = max(0, dx), min(w, w + dx), max(0, dy), min(h, h + dy)
    if X1 > X0 and Y1 > Y0:
        out[Y0:Y1, X0:X1] = a[Y0 - dy:Y1 - dy, X0 - dx:X1 - dx]
    return out


def _ring(r):
    out = set()
    for q in ((r, r * .5) if r > 3 else (r,)):
        n = max(6, int(q * 3)); out |= {(round(q * cos(2 * np.pi * i / n)), round(q * sin(2 * np.pi * i / n))) for i in range(n)}
    return out - {(0, 0)}


def _grow(a, r, fill=None):
    """The largest value within r pixels."""
    f = (False if a.dtype == bool else -np.inf) if fill is None else fill; out = a.copy()
    for dx, dy in _ring(r):
        out = (out | _slide(a, dx, dy, f)) if a.dtype == bool else np.maximum(out, _slide(a, dx, dy, f))
    return out


def _soft(m, r):
    """A mask without crumbs: blurred and cut again at one half."""
    from PIL import ImageFilter
    return np.asarray(Image.fromarray((m * 255).astype('u1')).filter(ImageFilter.GaussianBlur(r))) > 127


# ---- what the skin shows, in the model's own places
LIFE = ((-.155, .425), (-.105, .405), (-.050, .350), (-.018, .275), (-.012, .190), (-.030, .110), (-.052, .060))
HEAD = ((-.155, .420), (-.080, .400), (.010, .355), (.100, .290), (.170, .215))
HEART = ((.235, .375), (.160, .375), (.080, .400), (.010, .440), (-.045, .478))


def _near(p, line, w):
    """Closer than w to the line (tapering to its end)."""
    out = np.zeros(len(p), bool); P = np.array(loop(list(line), False)); n = len(P)
    for i in range(n - 1):
        a, b = P[i], P[i + 1]; d = b - a; t = np.clip(((p - a) @ d) / (d @ d + 1e-12), 0, 1); q = p - a - t[:, None] * d; k = 1 - .75 * ((i + t) / (n - 1)) ** 2; out |= (q ** 2).sum(1) < (w * k) ** 2
    return out


def _marks(H, B, F, bend, fine):
    """Folds and nails. B: the place on the model at rest, F: which finger. Returns two masks (folds, nail) and the nail's rim and shine."""
    n = len(B); fold, nail, rim, shine = (np.zeros(n, bool) for _ in range(4))
    for k, f in enumerate(khop.FINGERS):
        s = khop.START[f]; on = F == k + 1
        if not on.any():
            continue
        for q, j in enumerate(range(s + 1, s + (3 if f == 'thumb' else 4))):
            L = (B - H.B[j, :3, 3]) @ H.B[j, :3, :3]; X, Y, Z = L[:, 0], L[:, 1], L[:, 2]; a = bend[j]
            if q == 0 and f != 'thumb':
                continue                                                      # the knuckle: light does that
            if a < 62:                                                        # the inner side: one fold right across, a short one beside it
                fold |= on & (Y < -.012) & (np.abs(Z + .004 + X * .12) < fine) & (np.abs(X) < .042)
                if q == (1 if f != 'thumb' else 0): fold |= on & (Y < -.016) & (np.abs(Z - .012 + X * .10) < fine * .8) & (np.abs(X + .004) < .024)
            if a < 40:                                                        # the back: slack skin over the joint, less the more it bends
                w = .026 * (1 - a / 60)
                for c, b in ((-.007, 1.0), (.008, .8)):
                    fold |= on & (Y > .010) & (np.abs(Z - c - np.sign(c) * X * X * 9) < fine * .75) & (np.abs(X) < w * b)
        j = s + (2 if f == 'thumb' else 3); T = H.B[j + 1, :3, 3]; L = (B - T) @ H.B[j, :3, :3]; X, Y, Z = L[:, 0], L[:, 1], L[:, 2]       # measured from the tip's joint
        a, b, c = (.036, .046, -.004) if f == 'thumb' else (.027 if f != 'pinky' else .023, .036 if f != 'pinky' else .030, -.004)
        d = (np.abs(X) / a) ** 2.6 + (np.abs(Z - c) / b) ** 2.6; up = on & (Y > .004); nail |= up & (d < 1); rim |= up & (d >= 1) & (d < 1.5 + fine * 40); shine |= up & (d < .55) & (X < -a * .15) & (X > -a * .55)
    return fold, nail, rim, shine


def hand(page, pose, turn=(0, 0, 0), k=90, at=(130, 90), left=False, tone=SKIN, sleeve=COAT, held=None, over=.45, depth=None, tilt=(0, 0), thick=.012, long=1.0, line=1.9, arm=None, cuff=(.03, .25, .30), shade=None, palm=True, under=None, things=(), long_arm=3.0, gloved=False, pin=None):
    """thick: swells the skin a little (gloves .03, a child .035); long: the length of the fingers; arm: where the sleeve goes, degrees clockwise from down; cuff: how far
    below the wrist it begins, half its width, half the sleeve's; shade: the colour of the shadow of the thumb on the thing held; tilt: how the thing's plane comes nearer to
    the right and downwards; under: a mask the hand throws its shadow into (dx, dy, colour); things: meshes that go with the hand (pencil())."""
    H = model(); W, h = page.im.size; t = tone; V = H.bend(pose, thick, long); K = k * S; A = (at[0] * S, at[1] * S)
    if pin:                                                                   # put this place of it at `at`: the pad of a finger, or what a thing calls its point
        if pin in khop.START: j = khop.START[pin] + (3 if pin == 'thumb' else 4); q = khop.view((H.J[j] @ np.array([0, -.045, .012, 1]))[None, :3], turn, K, (0, 0), mirror=left)[0]
        else: pin(H, turn, K, (0, 0), left); q = np.array(pin.point) * S
        A = (A[0] - q[0], A[1] - q[1])
    Q = khop.view(V, turn, K, A, mirror=left); N = khop.view(H.normals(V), turn, 1, near=0, mirror=left)
    G = np.zeros((len(V), 7)); G[:, 6] = H.W[:, 1:5].sum(1)
    for j in range(25): G[:, H.finger[j]] += H.W[:, j]
    E = np.concatenate([N, H.P, G], 1); T = H.T; meshes = [m(H, turn, K, A, left) for m in things]                                  # things of their own colour: a pencil
    for i, (mv, mn, mt, _c, me) in enumerate(meshes):
        e = np.zeros((len(mv), 13)); e[:, :me.shape[1]] = me; e[:, :3] = mn; e[:, 3] = 100 + i; T = np.concatenate([T, mt + len(Q)]); Q = np.concatenate([Q, mv]); E = np.concatenate([E, e])
    x0, y0 = np.floor(Q[:, :2].min(0)).astype(int) - 4 * S; x1, y1 = np.ceil(Q[:, :2].max(0)).astype(int) + 4 * S; x0, y0, x1, y1 = max(-8 * S, x0), max(-8 * S, y0), min(W + 8 * S, x1), min(h + 8 * S, y1)      # only this window
    Q = Q - np.array([x0, y0, 0]); w1, h1 = x1 - x0, y1 - y0; Z, D = khop.look(Q, T, (w1, h1), E); M = Z > -1e9; n = D[:, :, :3]; n = n / np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-9)
    alien = M & (D[:, :, 3] > 50); which = np.where(D[:, :, 3] > 50, np.round(D[:, :, 3] - 100).astype(int), -1); skin = M & ~alien; part = np.where(skin, D[:, :, 6:12].argmax(2), np.where(M, 20 + which, -1))
    # light: upper left, a little from the front. One tone or the other, nothing between.
    light = np.array([-.46, -.62, .64]); light /= np.linalg.norm(light); lit = n @ light; dark = lit < .20
    for q in range(2, 15):                                                    # a finger throws its shadow on what lies behind it
        d = q * K * .012; s = _slide(Z, round(-light[0] * d), round(-light[1] * d), -np.inf); dark |= (s > Z + light[2] * d * .9 + K * .012) & (s < Z + K * .30)
    dark = _soft(dark & M, S * .55) & M
    col = np.zeros((h1, w1, 3)); col[:] = rgb(t['flat']); col[dark] = rgb(t['dark'])
    for i, (_v, _n, _t, c, _e) in enumerate(meshes):
        m = M & (which == i); col[m] = c(D[m], dark[m])
    bend = np.zeros(25)
    for f in khop.FINGERS:
        for i, a in enumerate(pose.get(f, ())): bend[khop.START[f] + 1 + i] = a
    idx = np.nonzero(skin); B = D[idx][:, 3:6]; F = part[idx]; fine = max(.0052, .62 * S / K); back = n[idx][:, 2] > .12
    def put(m, c):
        q = np.zeros((h1, w1), bool); q[idx] = m; col[q] = rgb(c); return q
    if t['nail']:
        fold, nail, rim, shine = _marks(H, B, F, bend, fine); put(nail & back, t['nail']); put(nail & back & (dark[idx]), mix(t['nail'], t['dark'], .55)); put(shine & back & ~dark[idx], '#fffaf2'); put(rim & back & ~nail, t['fold']); put(fold & back & ~nail, t['fold'])
    if t['fold'] and palm:
        inner = (F == 0) & (H_normal(H, B)[:, 2] < -.2) & back; put(inner & (_near(B[:, :2], LIFE, fine * 1.25) | _near(B[:, :2], HEAD, fine * .95) | _near(B[:, :2], HEART, fine * .95)), t['fold'])
    if gloved:                                                                # three seams on the back of a dress glove, a fold at the wrist
        outer = (F == 0) & (H_normal(H, B)[:, 2] > .2) & back
        for a, b in (((-.075, .40), (-.030, .18)), ((.012, .43), (.022, .19)), ((.108, .39), (.072, .18))):
            put(outer & _near(B[:, :2], (a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), b), fine * 1.3), t['fold'])
    # ink
    r = line * S / 2; ink = np.zeros((h1, w1), bool); ZZ = np.where(M, Z, -1e6)
    slope = np.sqrt(np.clip(1 - n[:, :, 2] ** 2, 0, 1)) / np.maximum(n[:, :, 2], .22)
    for step, rad in ((.030, .62), (.055, .95), (.10, 1.25)):                 # the nearer edge: the bigger the step behind it, the heavier the line
        q = max(1, round(r * rad)); g = _grow(ZZ, q); ink |= M & (g - ZZ > K * step + slope * q * 1.15)
    for dx, dy in ((1, 0), (0, 1), (-1, 0), (0, -1)):                         # two fingers side by side
        o, m = _slide(part, dx, dy, -1), _slide(n, dx, dy, 0); ink_side = (o != part) & (o > 0) & (part > 0) & M & (((n * m).sum(2) < .90) | (o >= 20) | (part >= 20)); ink |= _grow(ink_side, max(1, round(r * .5))) & M
    edge = _grow(M, max(1, round(r * .8))); heavy = round(r * .8); edge |= _slide(_grow(M, max(1, round(r * .8))), round(heavy * .55), round(heavy * .85), False)
    full = edge | M; line_ = (edge & ~M) | ink; col[line_] = rgb(t['ink'])
    big = lambda a: _paste(a, x0, y0, W, h)
    def lay(m, c=None):
        m = big(m); im = Image.fromarray((m * 255).astype('u1'))
        if page.clip is not None: im = page.both(im, page.clip)
        page.im.paste(Image.fromarray(big3.astype('u1')) if c is None else rgb(c), (0, 0), im)
    big3 = _paste(col, x0, y0, W, h); there = isinstance(held, Image.Image)      # there: the thing is on the page already (the other hand came first)
    if there:
        Cm = np.asarray(held)[_win(y0, y1, h), _win(x0, x1, W)] > 127; cm = np.zeros((h1, w1), bool); cm[max(0, -y0):max(0, -y0) + Cm.shape[0], max(0, -x0):max(0, -x0) + Cm.shape[1]] = Cm; free = ~_grow(cm, max(1, round(S * .8)))
    if under:
        s = _slide(M, round(under[0] * S), round(under[1] * S), False); lay(s & ~M & (free if there else True), under[2])
    lay(full & free if there else full)
    # the sleeve, in the plane of the picture: along the forearm
    X = np.array([[0, -cuff[0], 0], [0, -.6, 0]]) - 0; X = khop.view(X, turn, K, A, near=0, mirror=left)[:, :2] / S; a = atan2(X[1][1] - X[0][1], X[1][0] - X[0][0]) if arm is None else radians(90 + arm)
    def dress():
        if not sleeve:
            return
        c, s = cos(a), sin(a); p = lambda u, v: (X[0][0] + c * u * k - s * v * k, X[0][1] + s * u * k + c * v * k); cl, sh, ed = sleeve; b, d = cuff[1], cuff[2]; L = long_arm
        page.thing(loop([(*p(.13, -d * .94), 1), p(.5, -d * 1.08), (*p(L, -d * 1.2), 1), (*p(L, d * 1.2), 1), p(.5, d * 1.08), (*p(.13, d * .94), 1)]), cl, sh, .25, 1.9, dx=3.4 * k / 90, dy=4 * k / 90)
        for u, v0, v1, z in ((.32, -.9, -.2, .05), (.50, .9, .15, -.06), (.72, -.95, .1, .07)):
            page.line([p(u, v0 * d), p(u + z, (v0 + v1) / 2 * d), p(u + z * .4, v1 * d)], 1.4, sh, (.9, .1))
        page.thing(loop([(*p(0, -b), 1), p(-.022, -b * .3), p(-.022, b * .3), (*p(0, b), 1), (*p(.17, b * 1.08), 1), p(.195, b * .3), p(.195, -b * .3), (*p(.17, -b * 1.08), 1)]), ed, mix(ed, '#4a3a6a', .32), .15, 1.8, dx=2.4 * k / 90, dy=3 * k / 90)
    dress()
    if held is None:
        return big(full)
    # the thing in the hand: its shadow on the skin, then itself, then whatever is nearer than it
    if not there:
        Cm = np.asarray(held())[_win(y0, y1, h), _win(x0, x1, W)] > 127; cm = np.zeros((h1, w1), bool); cm[max(0, -y0):max(0, -y0) + Cm.shape[0], max(0, -x0):max(0, -x0) + Cm.shape[1]] = Cm; free = ~_grow(cm, max(1, round(S * .8)))
    X_, Y_ = np.meshgrid(np.arange(w1) + x0 - A[0], np.arange(h1) + y0 - A[1]); front = _soft(M & ((D[:, :, 12] > over) if depth is None else (Z > depth * K + tilt[0] * X_ + tilt[1] * Y_)), S * .5) & M; s = _slide(cm, round(-light[0] * K * .07), round(-light[1] * K * .07), False) & free & M & ~front & skin
    q = s & ~line_; col2 = col.copy(); col2[q] = rgb(t['dark']); big3 = _paste(col2, x0, y0, W, h); lay(full & free); sleeve and dress()
    rim_ = _grow(front, max(1, round(r * .8))); rim_ |= _slide(rim_, round(heavy * .5), round(heavy * .8), False); near = _grow(cm, S * 2)
    if shade is None: shade = '#b89a78'
    lay(_slide(front, round(K * -.016), round(K * .062), False) & cm & ~front, shade)            # pressed on: right below it
    col3 = col.copy(); col3[(rim_ & ~front) | (line_ & rim_)] = rgb(t['ink']); big3 = _paste(col3, x0, y0, W, h); lay((front | (rim_ & cm) | (rim_ & full)) & near & (front | cm))
    return big(full)


def grip(page, x, y, held, k=80, rot=0, flip=False, tone=SKIN, sleeve=COAT, shade=None, **more):
    """A hand that holds a flat thing by its lower corner, the thumb on it at (x, y): a right hand, or with flip a left one."""
    q = {'pose': PINCH, 'turn': (0, 180, (45 if flip else -45) + rot)}; q.update(more); pose, turn = q.pop('pose'), q.pop('turn'); return hand(page, pose, turn, k, (x, y), flip, tone, sleeve, held, shade=shade, pin='thumb', **q)


def writing(page, x, y, pen=None, k=80, turn=(0, 78, -40), tone=SKIN, sleeve=COAT, **more):
    """A right hand that writes at (x, y), seen from the thumb's side."""
    pen = pen or pencil(); return hand(page, PEN, turn, k, (x, y), False, tone, sleeve, things=(pen,), pin=pen, **more)


def pencil(wood='#f2b134', shade='#b8701e', lead='#2a2430', wide=.025, front=.20, rear=.86):
    """The pencil that belongs to PEN: through the three pads and over the root of the index finger."""
    def mesh(H, turn, K, A, left):
        J = H.J; pt = lambda j, x, y, z: (J[j] @ np.array([x, y, z, 1]))[:3]; g = (pt(9, 0, -.045, .012) + pt(4, 0, -.045, .012) + pt(14, -.040, -.01, .02)) / 3; w = pt(6, -.088, .050, .0); d = g - w; d /= np.linalg.norm(d)
        a = np.cross(d, [0, 0, 1.0]); a /= np.linalg.norm(a); b = np.cross(d, a); n = 12; at = [(front, .0), (front - .012, .004), (front - .075, wide), (front - .0751, wide), (-rear + .09, wide), (-rear + .0899, wide), (-rear + .045, wide), (-rear + .0449, wide * .96), (-rear + .008, wide * .92), (-rear, wide * .5), (-rear - .002, 0)]
        P, N, U = [], [], []
        for u, r in at:
            for i in range(n):
                t = 2 * np.pi * i / n; v = a * cos(t) + b * sin(t); P.append(g + d * u + v * r); N.append(v); U.append(u)
        T = [(q * n + i, q * n + (i + 1) % n, (q + 1) * n + i) for q in range(len(at) - 1) for i in range(n)] + [(q * n + (i + 1) % n, (q + 1) * n + (i + 1) % n, (q + 1) * n + i) for q in range(len(at) - 1) for i in range(n)]
        V = khop.view(np.array(P), turn, K, A, mirror=left); M = khop.view(np.array(N), turn, 1, near=0, mirror=left); mesh.point = khop.view((g + d * (front - .004))[None], turn, K, A, mirror=left)[0][:2] / S
        mesh.u = np.array(U); e = np.zeros((len(V), 6)); e[:, 4] = U; return V, M, np.array(T), colour, e
    def colour(D, dark):
        u = D[:, 4]; low = D[:, 0] * .5 + D[:, 1] * .8 > .12; c = np.zeros((len(u), 3)); c[:] = rgb(wood); c[low] = rgb(shade); q = u > front - .075; c[q] = rgb('#f3d9a8'); c[q & low] = rgb('#cfa468'); c[u > front - .028] = rgb(lead)
        q = u < -rear + .09; c[q] = rgb('#c9c6d4'); c[q & low] = rgb('#8a86a0'); q = u < -rear + .045; c[q] = rgb('#ee9292'); c[q & low] = rgb('#b85a68'); return c
    return mesh


def H_normal(H, B):
    """Which way the skin faced at rest, from where it is: out of the back (+z) or out of the palm. Good enough to tell the two apart."""
    if not hasattr(H, '_zmid'):
        g = np.zeros((40, 40)); c = np.zeros((40, 40)); i = np.clip(((H.P[:, 0] + .5) * 40).astype(int), 0, 39); j = np.clip(((H.P[:, 1] + .2) * 30).astype(int), 0, 39); lo, hi = np.full((40, 40), 9.), np.full((40, 40), -9.); np.minimum.at(lo, (i, j), H.P[:, 2]); np.maximum.at(hi, (i, j), H.P[:, 2]); H._zmid = (lo + hi) / 2
    i = np.clip(((B[:, 0] + .5) * 40).astype(int), 0, 39); j = np.clip(((B[:, 1] + .2) * 30).astype(int), 0, 39); out = np.zeros((len(B), 3)); out[:, 2] = np.where(B[:, 2] > H._zmid[i, j], 1, -1); return out


def _win(a, b, n):
    return slice(max(0, a), max(0, min(n, b)))


def _paste(a, x0, y0, W, h):
    out = np.zeros((h, W) + a.shape[2:], a.dtype); X, Y = max(0, x0), max(0, y0); X1, Y1 = min(W, x0 + a.shape[1]), min(h, y0 + a.shape[0]); out[Y:Y1, X:X1] = a[Y - y0:Y1 - y0, X - x0:X1 - x0]; return out
