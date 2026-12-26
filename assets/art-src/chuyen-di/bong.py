"""Bóng: night pictures in the flat, spooky enough for a grown-up and fit for a child.

net.py draws a thing in daylight: a line round it, one shadow. At night a picture is made the other way round. First the dark,
in colour (blue, violet, never grey); then one light and how far it reaches; then big plain shapes that stand in it or before
it. What is scary is a shape, a size, a thing that is hidden or that is there once too often. Never flesh: no wounds, no veins,
no skulls, no bodies. A face is an egg with two or three marks on it.

Every border between two tones breaks up into single pixels (grit), like a dry sponge: that is all the softness there is."""
from math import cos, hypot, pi, radians, sin

import numpy as np
from PIL import Image, ImageDraw

from net import S, loop, oval, rgb, spin

NIGHT = ['#0b0a1a', '#141230', '#201c48', '#322b66', '#4c4488', '#7a74b4']
MIST = ['#0a1424', '#122639', '#1c3d50', '#2f5f6c', '#5a8f90', '#9cc4b4', '#d6e8cc']
GLOW = ['#1a1030', '#33183c', '#5c2a40', '#97483f', '#d47a3e', '#f4b45a', '#ffe6a2']
BONE, BONED, BONEDD = '#f1ebdc', '#bdb8d2', '#8680ae'
HAIR, HAIRL, HAIRLL = '#0b0917', '#2c2856', '#565096'
RED, REDD = '#e2404a', '#8c1c38'
INK = '#120e22'


# ---- planes: one number for every fine pixel
def plane(p):
    y, x = np.mgrid[0:p.h * S, 0:p.w * S].astype(np.float32); return (x + .5) / S, (y + .5) / S


def flat(m): return np.asarray(m, np.float32) / 255 if isinstance(m, Image.Image) else np.asarray(m, np.float32)
def mask(a): return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def soft(a, r):
    a = np.asarray(a, np.float32); n = int(round(r))
    if n < 1: return a
    for _ in range(3):
        for ax in (0, 1):
            q = np.pad(a, [(n + 1, n) if i == ax else (0, 0) for i in (0, 1)], 'edge').cumsum(ax, dtype=np.float64)
            a = ((q[2 * n + 1:] - q[:-2 * n - 1]) if ax == 0 else (q[:, 2 * n + 1:] - q[:, :-2 * n - 1])).astype(np.float32) / (2 * n + 1)
    return a


def grit(p, seed=7):
    """-1 to 1, one number for every finished pixel; two neighbours are never quite alike."""
    k = getattr(p, '_grit', {}); p._grit = k
    if seed not in k:
        g = np.random.default_rng(seed).random((p.h, p.w)).astype(np.float32) * 2 - 1; k[seed] = np.repeat(np.repeat(g, S, 0), S, 1)
    return k[seed]


def cloud(p, size, seed=1, long=1.0):
    """Large soft unevenness about 0: mist, an old wall. size in pixels of the picture."""
    r = np.random.default_rng(seed); out = 0; k = 1.0
    for _ in range(3):
        g = r.random((int(p.h / size / long) + 3, int(p.w / size) + 3)).astype(np.float32) - .5; out = out + k * np.asarray(Image.fromarray(g, 'F').resize((p.w * S, p.h * S), Image.BICUBIC)); k *= .5; size = max(1.5, size / 2)
    return out


# ---- light
def reach(p, x0, y0, rx, ry, sharp=2.0):
    """How much of a lamp gets there: 1 at the lamp, .37 at rx, ry."""
    x, y = plane(p); return np.exp(-np.hypot((x - x0) / rx, (y - y0) / ry) ** sharp)


def bands(p, f, ramp, cuts, m=None, rough=.04, clip=None, seed=7):
    """f cut into flat steps, ramp[0] below cuts[0]; the borders crumble."""
    a = f + rough * grit(p, seed); on = None if m is None else m if isinstance(m, Image.Image) else p.mask(m); p.lay(on if on is not None else mask(np.ones_like(a)), ramp[0], clip)
    for c, k in zip(ramp[1:], cuts): q = mask((a > k).astype(np.float32)); p.lay(p.both(q, on) if on is not None else q, c, clip)


def shade(p, m, colour, dx=5, dy=5, r=4, cut=.5, rough=.28, clip=None, seed=7):
    """The side of a shape that the light does not find; the light comes from (-dx, -dy)."""
    a = 1 - soft(flat(p.slid(m, -dx, -dy)), r * S) + rough * grit(p, seed); p.lay(p.both(m, mask((a > cut).astype(np.float32))), colour, clip)


def edge(p, m, colour, dx=1.4, dy=1.4, clip=None):
    """A thin light along the side that looks at the lamp, from (-dx, -dy)."""
    p.lay(p.less(m, p.slid(m, dx, dy)), colour, clip)


def body(p, pts, colour, dark, dx=5, dy=5, light=None, r=4, w=0, clip=None, by=.3):
    """A big plain shape: its colour, its dark side, its lit edge. No line, unless w is given."""
    P = p.shaky(pts, by); m = p.mask(P); m = p.both(m, clip) if clip is not None else m; p.lay(m, colour)
    if dark: shade(p, m, dark, dx, dy, r)
    if light: edge(p, m, light, 1.5 * (dx > 0) - 1.5 * (dx < 0), 1.5 * (dy > 0) - 1.5 * (dy < 0))
    if w: p.rim(P, w, INK, .55, clip)
    return m


# ---- hair, which does most of the work
def strand(p, pts, w0, w1=.6, colour=HAIR, shine=None, at=(.12, .5), clip=None):
    P = loop(pts, False, 14); n = len(P); m = Image.new('L', p.im.size, 0); p._stroke(ImageDraw.Draw(m), P, [w0 + (w1 - w0) * (i / (n - 1)) ** 1.3 for i in range(n)], False); p.lay(m, colour, clip)
    if shine:
        a, b = int(at[0] * n), int(at[1] * n); q = P[a:b]
        if len(q) > 3: k = len(q); g = Image.new('L', p.im.size, 0); p._stroke(ImageDraw.Draw(g), [(x - w0 * .17, y) for x, y in q], [max(.1, w0 * .2 * sin(pi * i / (k - 1))) for i in range(k)], False); p.lay(p.both(g, m), shine, clip)
    return m


def curl(p, x, y, long, swing, w, end=5, colour=HAIR, shine=HAIRL, clip=None, lean=0):
    """A lock that hangs from x, y, sways once and rolls up at its end, to the left if end is negative."""
    q = 1 if end > 0 else -1; r = abs(end); X, Y = x + lean, y + long; pts = [(x, y), (x + swing, y + long * .3), (x - swing * .7 + lean * .5, y + long * .68), (X, Y)]
    if r: pts += [(X + q * r * .5, Y + r * 1.0), (X + q * r * 1.6, Y + r * .9), (X + q * r * 1.9, Y - r * .1), (X + q * r * 1.2, Y - r * .6), (X + q * r * .8, Y - r * .05)]
    return strand(p, pts, w, max(.9, w * .22), colour, shine, clip=clip)


# ---- faces
def paper_face(p, x, y, k, mood=0, turn=0, tone=(BONE, BONED), clip=None, ink='#2a2148'):
    """One of the small faces she keeps: paper white, two shut eyes and a mouth. mood 0 sleeps, 1 calls, 2 smiles, 3 is sad."""
    q = lambda L: spin([(x + a * k, y + b * k, *c) for a, b, *c in L], x, y, turn); m = p.mask(loop(q([(-9, -4), (-5, -11), (5, -11), (9, -4), (7.4, 5), (0, 12.6), (-7.4, 5)]))); p.lay(m, tone[0], clip); shade(p, m, tone[1], 3.4 * k, 3 * k, 2 * k, clip=clip)
    for s in (-1, 1): p.line(q([(s * 6.2, -2.4), (s * 3.9, -.4 if mood != 3 else -3.4), (s * 1.7, -2.4)]), 1.5 * k, ink, (.7, .7), clip, 0)
    if mood == 1: p.lay(oval(*q([(0, 5.6)])[0], 2.3 * k, 3.4 * k, turn), ink, clip)
    else: p.line(q([(-3, 5.4), (0, {0: 5.6, 2: 7.8, 3: 3.4}[mood]), (3, 5.4)]), 1.4 * k, ink, (.6, .6), clip, 0)
    return m


def stare(p, x, y, r, look=(0, 0), pupil=.24, white='#fbf6e4', dark='#c4c0d8', ring=None, clip=None):
    """A round eye that is open too far."""
    if ring: p.lay(oval(x, y, r * 1.28, r * 1.28), ring, clip)
    m = p.lay(p.mask(oval(x, y, r, r)), white, clip); shade(p, m, dark, -r * .3, -r * .5, r * .3, clip=clip); p.lay(oval(x + look[0] * r, y + look[1] * r, r * pupil, r * pupil), INK, clip); return m
