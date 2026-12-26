"""Tối: pictures that are painted by one lamp.

net.py draws a thing with a line round it. That is right for a slip of paper and wrong for what should frighten: a line round
everything shows everything, and a face made of lines is a cartoon. Here nothing is outlined. A head (mau/dau-nguoi.npz, the
MakeHuman base mesh, CC0) or a hand (khop.py) is put before a lamp, the light says which parts of it exist, and the rest is
left to the dark. Then the tones are cut into a few flat steps with hard edges, so that it stays a pixel picture.

    p = Page(264, 168, '#04050b'); s = Dau(nu=1, nuom=1).shoot((264, 168), turn=(8, -14, 6), k=46, at=(120, 90), lamps=[((.6, -.2, .5), 1.0)])
    look_at(s, (0, 0, 1)); pour(p, s['tone'], s['on'], RAMP, CUTS)

Axes of a lamp, of a normal and of a gaze: x to the right, y DOWN, z towards us. A lamp's direction points from the thing to the
lamp. Planes are S times as large as the picture; sizes that are given to a function are in pixels of the finished picture."""
import os
from math import cos, radians, sin

import numpy as np
from PIL import Image, ImageDraw

import khop
from net import S, loop, rgb

HERE = os.path.dirname(os.path.abspath(__file__))
_kept = {}


def _data():
    if not _kept:
        with np.load(os.path.join(HERE, 'mau', 'dau-nguoi.npz')) as z:
            _kept.update({k: z[k] for k in z.files})
    return _kept


# ---- planes
def soft(a, r):
    """Blurred by r (in fine pixels): three running means, which is as good as a bell."""
    a = np.asarray(a, np.float32); n = int(round(r))
    if n < 1: return a
    for _ in range(3):
        for ax in (0, 1):
            q = np.pad(a, [(n + 1, n) if i == ax else (0, 0) for i in (0, 1)], 'edge').cumsum(ax, dtype=np.float64); a = ((q[2 * n + 1:] - q[:-2 * n - 1]) if ax == 0 else (q[:, 2 * n + 1:] - q[:, :-2 * n - 1])).astype(np.float32) / (2 * n + 1)
    return a


def noise(shape, size, seed=1, octaves=3, long=1.0):
    """Cloudy noise about 0; size in fine pixels; long: how much longer down than across."""
    r = np.random.default_rng(seed); out = np.zeros(shape, np.float32); k = 1.0; total = 0
    for _ in range(octaves):
        g = r.random((int(shape[0] / size / long) + 3, int(shape[1] / size) + 3)).astype(np.float32) - .5
        out += k * np.asarray(Image.fromarray(g, 'F').resize((shape[1], shape[0]), Image.BICUBIC)); total += k; k *= .55; size = max(1.5, size / 2.1)
    return out / total * 2


def plane(p):
    """x and y of every fine pixel, in pixels of the picture."""
    y, x = np.mgrid[0:p.h * S, 0:p.w * S].astype(np.float32); return (x + .5) / S, (y + .5) / S


def flat(m): return np.asarray(m, np.float32) / 255 if isinstance(m, Image.Image) else np.asarray(m, np.float32)
def mask(a): return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
def unit(v): v = np.asarray(v, float); return v / np.linalg.norm(v)


# ---- light on a mesh
def lit(X, rest, T, part, size, k, lamps, still=.03, hard=1.0, deep=1.0, wrap=0.0, rough=0.0, grain=26, seed=3, keep=False):
    """X: points as khop.view gives them, at S times the size. still: light that comes from everywhere. deep: how dark the hollows
    are. rough: how uneven the skin. k: pixels of the picture for one unit of the mesh."""
    w, h = size[0] * S, size[1] * S; k = k * S; f = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); n = np.zeros_like(X)
    for i in range(3): np.add.at(n, T[:, i], f)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); face = f / np.maximum(np.linalg.norm(f, axis=1, keepdims=True), 1e-9)
    if np.sum(n * (X - X.mean(0))) < 0: n = -n
    Z, E = khop.look(X, T, (w, h), np.concatenate([n, rest, part[:, None]], 1)); on = np.isfinite(Z); N = E[..., :3]; N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-9)
    if rough:
        q = noise((h, w), grain, seed, 4) + .7 * noise((h, w), grain / 3.6, seed + 1, 2); gy, gx = np.gradient(q); N = N + rough * np.stack([gx, gy, np.zeros_like(gx)], 2) * 10; N /= np.linalg.norm(N, axis=2, keepdims=True)
    zz = np.where(on, Z, 0).astype(np.float32); m = on.astype(np.float32); ao = np.ones((h, w), np.float32)
    for r, q in ((k * .045, .55), (k * .13, .75), (k * .3, .5)):
        r = min(r, 160); ao -= q * np.clip((soft(zz, r) / np.maximum(soft(m, r), 1e-3) - zz) / (r * 1.6), 0, 1)
    ao = np.clip(ao, 0, 1) ** deep; tone = np.full((h, w), still, np.float32) * ao; yy, xx = np.mgrid[0:h, 0:w]; P3 = np.stack([xx + .5, yy + .5, zz], 2); each = []
    for L, power, *more in lamps:
        L = unit(L); up = unit(np.cross(L, (0.01, 1, .3))); side = np.cross(up, L); M = np.stack([side, up, L]); Y = X @ M.T; lo = Y[:, :2].min(0); q = min(1.0, 1600 / (Y[:, :2].max(0) - lo).max()); box = np.ceil((Y[:, :2].max(0) - lo) * q).astype(int) + 4
        D, _ = khop.look(np.concatenate([(Y[:, :2] - lo) * q + 2, Y[:, 2:]], 1), T, (box[0], box[1]), np.zeros((len(X), 1)))
        R = P3 @ M.T; u = np.clip(((R[..., 0] - lo[0]) * q + 2).astype(int), 0, box[0] - 1); v = np.clip(((R[..., 1] - lo[1]) * q + 2).astype(int), 0, box[1] - 1)
        seen = np.where(on, D[v, u] < R[..., 2] + max(k * .03, 2.5 / q), 0).astype(np.float32); r = more[0] * S if more else 1.6; seen = soft(seen, r) / np.maximum(soft(m, r), 1e-3)
        d = np.clip((N @ L + wrap) / (1 + wrap), 0, 1) ** hard; one = d * np.clip(seen, 0, 1) * power * (.35 + .65 * ao); each.append(one); tone = tone + one
    return {'tone': np.where(on, tone, 0), 'on': on, 'z': Z, 'n': N, 'rest': E[..., 3:6], 'part': np.round(E[..., 6]).astype(int), 'ao': ao, 'each': each, 'lamps': lamps}


class Dau:
    """A head. Every keyword is a target of mau/lay_dau.py and how much of it (underscore for a hyphen)."""

    def __init__(self, blind=0, **mix):
        z = _data(); P = z['P'].astype(float).copy()
        for name, k in mix.items():
            name = name.replace('_', '-') if 'i_' + name not in z else name; np.add.at(P, z['i_' + name].astype(int), z['d_' + name].astype(float) * k)
        self.F, self.G = z['F'].astype(int), z['G']; e = P[np.unique(self.F[self.G == 1])]; top = P[:, 1].max(); mid = (e.max(0) + e.min(0)) / 2; k = 1.215 / (top - mid[1])
        self.P = (P - [0, mid[1], mid[2]]) * k + [0, 7.28, 1.25]          # whoever it is: the eyes at (+-.31, 7.28, 1.25), the crown at 8.5, the chin near 6.1
        e = (e - [0, mid[1], mid[2]]) * k + [0, 7.28, 1.25]; self.eyes = [(e[e[:, 0] * q > 0].max(0) + e[e[:, 0] * q > 0].min(0)) / 2 for q in (-1, 1)]; self.ball = np.ptp(e[e[:, 0] > 0][:, 1]) / 2
        if blind: self.seal()

    def move(self, f):
        """Bend it by hand: f(points) returns the points, moved. Eyes at (+-.31, 7.28, 1.25), x to HER left."""
        self.P = f(self.P.copy()); return self

    def seal(self, wide=.3, high=.2, dent=.05):
        """Skin where the eyes were: what lies about the lids is taken away and the skin is stretched over the hole like a drum."""
        skin = self.F[self.G == 0]; e = np.concatenate([skin[:, [0, 1]], skin[:, [1, 2]], skin[:, [2, 3]], skin[:, [3, 0]]]); there = {(int(i), int(j)) for i, j in e}; rim = np.array([q for q in there if q[::-1] not in there])
        for c in self.eyes:                                                # the hole behind the lids is closed first
            q = rim[np.hypot(*(self.P[rim[:, 0]] - c)[:, :2].T) < .45]
            if len(q): self.P = np.concatenate([self.P, [self.P[q[:, 0]].mean(0)]]); m = np.full(len(q), len(self.P) - 1); self.F = np.concatenate([self.F, np.stack([q[:, 1], q[:, 0], m, m], 1)]); self.G = np.concatenate([self.G, np.zeros(len(q), self.G.dtype)])
        skin = self.F[self.G == 0]; a = np.concatenate([skin[:, [0, 1]], skin[:, [1, 2]], skin[:, [2, 3]], skin[:, [3, 0]]]); a = np.concatenate([a, a[:, ::-1]]); a = a[a[:, 0] != a[:, 1]]
        for c in self.eyes:
            free = np.nonzero((np.hypot((self.P[:, 0] - c[0]) / wide, (self.P[:, 1] - c[1]) / high) < 1) & (self.P[:, 2] > c[2] - .45) & (np.bincount(a[:, 0], minlength=len(self.P)) > 0))[0]; row = np.full(len(self.P), -1); row[free] = np.arange(len(free)); q = a[row[a[:, 0]] >= 0]
            A = np.zeros((len(free), len(free))); B = np.zeros((len(free), 3)); i, j = row[q[:, 0]], row[q[:, 1]]; np.add.at(A, (i, i), 1); np.add.at(A, (i[j >= 0], j[j >= 0]), -1); np.add.at(B, i[j < 0], self.P[q[j < 0, 1]]); self.P[free] = np.linalg.solve(A, B)
            d = np.hypot((self.P[free, 0] - c[0]) / wide, (self.P[free, 1] - c[1]) / high); self.P[free, 2] -= dent * np.clip(1 - d * d, 0, 1)
        self.G = np.where(self.G == 1, 9, self.G); return self

    def mesh(self, finer=1, teeth=True):
        """Triangles, smoothed; the part of each point: 0 skin, 1 eye, 2 teeth, 3 tongue."""
        Xs, Ts, part, at = [], [], [], 0
        for g in range(4):
            if g > 1 and not teeth or not (self.G == g).any(): continue
            Q = self.F[self.G == g]; use, Q = np.unique(Q, return_inverse=True); Q = Q.reshape(-1, 4); V = self.P[use]; T = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; W = V.copy()
            for _ in range(finer if g == 0 else 1): V, W, T = khop._loop(V, W, T)
            Xs.append(np.concatenate([V, W], 1)); Ts.append(T + at); part += [g] * len(V); at += len(V)
        X = np.concatenate(Xs); return X[:, :3], X[:, 3:], np.concatenate(Ts), np.array(part)

    def shoot(self, size, turn=(0, 0, 0), k=46, at=(132, 84), lamps=(((-.5, -.6, .7), 1.0),), pivot=(0, 7.25, .45), near=.05, finer=1, teeth=True, swell=None, **light):
        """What the lamps find. k: pixels for one unit (a head is about 2.4 high). swell: f(rest) -> how far each point stands out
        along its normal (a collar, a coat)."""
        V, rest, T, part = self.mesh(finer, teeth); P = V
        if swell is not None:
            f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); n = np.zeros_like(V)
            for i in range(3): np.add.at(n, T[:, i], f)
            n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); P = V + n * np.asarray(swell(rest))[:, None]
        X = khop.view(P, turn, k * S, (at[0] * S, at[1] * S), pivot, near=near); s = lit(X, rest, T, part, size, k, lamps, **light); s['head'] = self
        a, b, c = np.radians(turn); s['M'] = np.diag([1, -1, 1]) @ khop.rz(-c) @ khop.ry(b) @ khop.rx(-a); s['at'] = lambda q: tuple(khop.view(np.array([q], float), turn, k, at, pivot, near=near)[0, :2]); return s


def scalp(s, front=8.0, side=.95, rag=.07, seed=4, size=5):
    """Where hair grows on a head that was shot: a plane 0..1. front: how high the hair begins over the brow."""
    e = s['rest']; line = np.where(e[..., 2] > .95, front, front - (.95 - e[..., 2]) * side); return (s['on'] & (s['part'] == 0) & (e[..., 1] > line + rag * noise(e.shape[:2], size * S, seed, 2))).astype(np.float32)


def clean(s, r=4):
    """The light on a skin without a mark on it: smoothed within the face, so that it falls into a few large shapes. Spots, pores and folds
    make a face disgusting, not frightening."""
    m = (s['on'] & (s['part'] == 0)).astype(np.float32); return soft(s['tone'] * m, r) / np.maximum(soft(m, r), 1e-3)


def look_at(s, gaze=(0, 0, 1), iris=.46, pupil=.2, white=1.0, dark=.32, glint=.95, which=(0, 1), wet=0.0):
    """The eyes of a head that was shot: where they look (in the picture: x right, y down, z to us), how wide the iris and the
    pupil are (radians on the ball). Small irises in much white: something that has forgotten how to look at people."""
    M = s['M']; q = s['part'] == 1; g = np.linalg.solve(M, unit(gaze)); t = s['tone']; e = s['rest']
    for i in which:
        c = s['head'].eyes[i]; near = q & (np.abs(e[..., 0] - c[0]) < .28); d = e[near] - c; d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); a = np.arccos(np.clip(d @ unit(g), -1, 1)); v = t[near] * white
        v = np.where(a < iris, v * dark * (.7 + .6 * (a / iris) ** 2), v); v = np.where((a < iris) & (a > iris * .86), v * .35, v); v = np.where(a < pupil, .0, v); t[near] = v
        if glint:
            L = unit(s['lamps'][0][0]); h = np.linalg.solve(M, unit(L + [0, 0, 1.2])); b = np.arccos(np.clip(d @ unit(h), -1, 1)); v = t[near]; v[b < .11] = glint * (s['each'][0][near][b < .11] > .02); t[near] = v
    return s


def tay(pose, size, turn=(0, 0, 0), k=60, at=(60, 80), left=False, lamps=(((-.5, -.6, .7), 1.0),), fat=0.0, long=1.0, **light):
    """A hand before the lamp; pose, turn, k, at as in tay.py (k: wrist to the tip of the middle finger)."""
    import tay as t
    H = t.model(1); V = H.bend(pose, fat, long); V = V[0] if isinstance(V, tuple) else V; X = khop.view(V, turn, k * S, (at[0] * S, at[1] * S), mirror=left); T = H.T[:, ::-1] if left else H.T
    return lit(X, V, T, np.zeros(len(V), int), size, k, lamps, **light)


# ---- light on a shape that is only painted
def relief(m, r, lamps, still=.03, wrap=.1, folds=None, deep=.5):
    """A flat shape as if it stood out from the page: round towards its edge over r pixels. folds: a plane added to its height.
    Returns its tone; use with pour(p, tone, m, ...)."""
    a = flat(m); q = np.zeros_like(a); r = r * S
    for k in (1.0, .55, .28): b = soft(a, r * k); q += k * np.clip((b - .5) * 2, 0, 1) ** .5 * r
    if folds is not None: q = q + folds * S
    q = soft(q, max(1, r * .08)); gy, gx = np.gradient(q); n = np.stack([-gx, -gy, np.ones_like(gx)], 2); n /= np.linalg.norm(n, axis=2, keepdims=True); t = np.full(a.shape, still, np.float32)
    for L, power, *_ in lamps: t += power * np.clip((n @ unit(L) + wrap) / (1 + wrap), 0, 1)
    return t * (1 - deep * np.clip(1 - soft(a, r * .5), 0, 1))


# ---- onto the page
def pour(p, tone, on, ramp, cuts, hatch=0.0, angle=58, gap=2.6, clip=None, seed=8):
    """The tone cut into flat steps: ramp has one colour more than cuts. hatch: how wide, in tone, is the belt on either side of a
    cut where the lighter step comes in as strokes and not as a plane. Returns the mask."""
    t = np.asarray(tone, np.float32); h, w = t.shape
    if hatch:
        a = radians(angle); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u = (xx * np.cos(a) + yy * np.sin(a)) / S / gap + .35 * noise((h, w), 60, seed, 2); t = t + (np.abs((u % 1) * 2 - 1) * 2 - 1) * hatch
    c = np.array([rgb(q) for q in ramp], np.uint8)[np.searchsorted(np.asarray(cuts, np.float32), t.ravel()).reshape(h, w)]; m = flat(on) > .5
    if clip is not None: m &= flat(clip) > .5
    a = np.asarray(p.im).copy(); a[m] = c[m]; p.im = Image.fromarray(a); p.d = ImageDraw.Draw(p.im); return mask(m)


def fade(p, a, colour, clip=None):
    """Colour over the picture, as much of it as the plane a says, but in four hard steps: darkness has edges too."""
    a = np.clip(np.asarray(a, np.float32), 0, 1)
    if clip is not None: a = a * flat(clip)
    p.im.paste(rgb(colour), (0, 0), mask(np.round(a * 4) / 4)); p.d = ImageDraw.Draw(p.im)


def lock(p, pts, w, n, ramp, seed=1, clip=None, thin=1.1, shine=(), tail=.15, loose=.5):
    """A lock of hair: n strands that start side by side over w pixels and come together. ramp: from the darkest to the one the lamp
    finds. shine: [(from, to)] along the lock, where the lamp finds it. Most of it stays dark: hair is a mass first."""
    r = np.random.default_rng(seed); P = np.array(loop([q[:2] for q in pts], False, 12), float); k = len(P); d = np.gradient(P, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6); s = np.stack([-d[:, 1], d[:, 0]], 1); t = np.linspace(0, 1, k); a = np.linspace(-.5, .5, n) if n > 1 else [0]
    for i in r.permutation(n):
        ph, kk = r.random() * 6.3, .6 + .9 * r.random(); off = a[i] * w * (1 - (1 - tail) * t ** 1.4) + loose * np.sin(t * 5 * kk + ph) * t * w * .25; Q = P + s * off[:, None]; end = k - int(k * .22 * r.random()); p.line([tuple(q) for q in Q[:end]], thin * (.8 + .5 * r.random()), ramp[0], (.8, .1), clip, 0, False)
        for u, v in shine:
            if r.random() < .42:
                u1, v1 = u + (v - u) * .35 * r.random(), v - (v - u) * .35 * r.random(); j0, j1 = int(u1 * k), min(end, int(v1 * k))
                if j1 - j0 > 3: p.line([tuple(q) for q in Q[j0:j1]], thin * .62, ramp[1 + int(r.random() * (len(ramp) - 1))], (.1, .1), clip, 0, False)


def grain(p, n, colour, seed=5, size=(.5, 1.0), clip=None):
    """Dust in the light, specks on the glass."""
    p.specks(clip if clip is not None else [(0, 0), (p.w, 0), (p.w, p.h), (0, p.h)], colour, n, size)


# ---- a room
def room(p, box, eye, turn=(0, 0), f=150, at=None, bulge=False):
    """What is seen from inside a box. box: (x0, x1, y0, y1, z0, z1) in metres, y down, z away from us; eye: where we are; turn: degrees to the
    right and up; f: pixels for one unit at distance 1; bulge: through a lens that sees round corners. Returns the point that each pixel meets, the way
    the wall there faces, how far it is and which wall: 0 left, 1 right, 2 ceiling, 3 floor, 5 the far end."""
    x, y = plane(p); cx, cy = at or (p.w / 2, p.h / 2); u, v = (x - cx) / f, (y - cy) / f
    if bulge: r = np.maximum(np.hypot(u, v), 1e-6); d = np.stack([np.sin(r) * u / r, np.sin(r) * v / r, np.cos(r)], 2)
    else: d = np.stack([u, v, np.ones_like(u)], 2); d /= np.linalg.norm(d, axis=2, keepdims=True)
    a, b = radians(turn[0]), radians(turn[1]); d = d @ np.array([[1, 0, 0], [0, cos(b), sin(b)], [0, -sin(b), cos(b)]]).T; d = d @ np.array([[cos(a), 0, sin(a)], [0, 1, 0], [-sin(a), 0, cos(a)]]).T; best = np.full(x.shape, 1e9); side = np.zeros(x.shape, int); N = np.zeros(d.shape)
    for i, (ax, w) in enumerate(((0, box[0]), (0, box[1]), (1, box[2]), (1, box[3]), (2, box[4]), (2, box[5]))):
        with np.errstate(divide='ignore', invalid='ignore'): t = (w - eye[ax]) / d[..., ax]
        ok = (t > 1e-6) & (t < best); best = np.where(ok, t, best); side = np.where(ok, i, side); n = np.zeros(3); n[ax] = 1 if i % 2 == 0 else -1; N[ok] = n
    return {'P': np.array(eye) + d * best[..., None], 'n': N, 'far': best, 'side': side}


def bulb(R, where, power, wrap=.15, fall=1.0):
    """The light of a lamp at that place in the room, as a plane of tone."""
    L = np.array(where) - R['P']; q = np.maximum(np.linalg.norm(L, axis=2), .05); return power * np.clip((np.sum(R['n'] * L, axis=2) / q + wrap) / (1 + wrap), 0, 1) / (fall + q * q)
