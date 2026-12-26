"""The pictures that should frighten, painted by one lamp (toi.py). Each says in its first line what the lamp is and what it leaves out.

Rules for all of them (.claude/skills/tank-rush-horror-art): one lamp that stands somewhere in the story, no line round anything that lies in
the dark, one thing too many or one thing missing, and whatever the story needs as a clue is the thing the lamp falls on."""
from math import cos, pi, radians, sin

import numpy as np

import tay
from chu import PRINT, write
from net import Page, box, loop, oval, spin
from toi import Dau, bulb, clean, fade, flat, grain, lock, look_at, mask, noise, plane, pour, relief, room, scalp, soft
from toi import tay as hand

W, H = 264, 168
NIGHT = '#04050b'
COLD = ['#04050b', '#0a101d', '#152235', '#263b4e', '#466271', '#7b9896', '#bccdbb', '#edf2dd']; CUTS = [.05, .12, .22, .35, .5, .68, .87]
SKIN = ['#03050c', '#081020', '#12203a', '#263c5a', '#4d6b88', '#8ea9bd', '#d9e6ec', '#f6fbfb']; SKINCUTS = [.045, .11, .21, .34, .52, .74, .93]          # cold, and never green: green is what a sick man is
RED = ['#12040a', '#2c0712', '#560d1c', '#8c1524', '#c3222c', '#ee4a3e']; REDCUTS = [.07, .16, .3, .48, .72]
HOOK = {'index': (62, 74, 30), 'middle': (64, 78, 32), 'ring': (66, 80, 34), 'pinky': (66, 80, 36), 'thumb': (24, 30), 'root': {'thumb': (30, 10, 0)}}         # round the handle of a case
CLOTH = ['#04050b', '#080c18', '#101a2c', '#1d2d45', '#33486a', '#587094']; CLOTHCUTS = [.1, .22, .4, .62, .88]


def _tie(p, pts, w, lamp, knot=None, clip=None):
    """The one warm thing in a cold picture. pts: its middle line, w: its width at the knot and at its widest."""
    P = np.array(loop(pts, False, 12)); d = np.gradient(P, axis=0); d /= np.hypot(*d.T)[:, None]; n = np.stack([-d[:, 1], d[:, 0]], 1); t = np.linspace(0, 1, len(P))[:, None]; k = (w[0] + (w[1] - w[0]) * np.minimum(1, t / .84)) / 2 * np.where(t > .88, (1 - t) / .12, 1)
    m = p.mask([tuple(q) for q in np.concatenate([P + n * k, (P - n * k)[::-1]])]); x, y = plane(p); pour(p, relief(m, w[1] * .7, lamp, .05, wrap=.35, folds=.5 * np.sin((x + y * .8) / 2.3)), m, RED, REDCUTS, .04, clip=clip)
    if knot: pour(p, relief(p.mask(knot), 4, lamp, .05, wrap=.3), p.mask(knot), RED, REDCUTS, clip=clip)
    return m


def _case(p, q, lamp, r=8):
    """A briefcase: an edge, a lock, the rest is guessed."""
    m = p.mask(q); x, y = plane(p); pour(p, relief(m, r, lamp, .02, folds=.35 * noise(x.shape, 30, 6)), m, ['#04050b', '#0a080d', '#171014', '#2a1b20', '#472e2f', '#7d5846'], [.14, .34, .56, .74, .9], .03); return m


def _lolled(him, loll, turn=(2, 5), **shot):
    """The neck still points down and the head has given up: it lies over on one side by loll degrees, further than a neck goes. Returns what shoot
    returns, 'own' (each pixel's place on the head as if it were upright) and 'on_head' (from a place on the upright head to the picture)."""
    c = np.array([0, 5.95, .1]); a = radians(loll)
    def over(q, t=1.0): k = a * t; u, v = q[..., 0] - c[0], q[..., 1] - c[1]; return np.stack([c[0] + u * np.cos(k) - v * np.sin(k), c[1] + u * np.sin(k) + v * np.cos(k), q[..., 2]], -1)
    t = np.clip((him.P[:, 1] - 5.55) / .75, 0, 1); t = t * t * (3 - 2 * t); t = np.where(him.P[:, 2] > .55, np.maximum(t, np.clip((him.P[:, 1] - 5.75) / .25, 0, 1)), t); him.eyes = [over(np.asarray(e)) for e in him.eyes]; him.move(lambda P: over(P, t))
    s = him.shoot(turn=(*turn, 0), pivot=(*over(np.array([0, 7.28, .45]))[:2], .45), **shot); s['own'] = over(s['rest'], -1.0); s['on_head'] = lambda q: s['at'](over(np.array(q, float))); return s


def _him(**more): return Dau(**{'nam': 1, 'codai': 1.6, 'cogay': .8, 'daugay': .25, 'matsaul': .25, 'matsaur': .25, 'eye_left_opened_up': 1, 'eye_right_opened_up': 1, **more})          # an ordinary man, and nothing is the matter with his skin


FOG, FOGCUTS = ['#050914', '#091121', '#0f1b30', '#182840', '#243a54', '#35506a', '#4c6b83'], [.1, .2, .32, .46, .62, .8]
HELD = ((-1.5, -1.05, 13, 9, .44, .25), (.55, .86, 12, 9, .3, .2), (1.75, 1.3, 15, 11, .56, .25), (2.35, 2.5, 9, 7, -.6, .1), (-2.3, -2.55, 8, 6, -1.1, .1))          # from where to where, how wide, strands, how far down, how much of it is left there


def matkinh(gaze=None, there=1, loll=30, k=45, at=(146, 48), far=0):
    """The lamp is the one inside the bus, straight from the side: half of his face is simply not there, and one eye is, in the middle of the black.
    It is a face one could meet anywhere, dry-eyed, clean, quite calm. What is wrong: how the neck goes over, and that he looks.
    gaze: where he looks; None: nowhere, the eyes are white. there: 0, only fog and what comes down out of it; .5, a man's shape before the fog.
    far: he hangs in the fog, small, just where his face will be at the glass, so that one leans in to see; far=2: and his eyes are open.
    loll: how far the head has gone over; the collar stays where it is. at: between his eyes, if he held it straight."""
    p = Page(W, H, NIGHT, 104); r = p.r; x, y = plane(p); a = radians(loll); p.keep = ['#d9e6ec', '#f6fbfb', '#c3222c']; lamp = [((.97, -.05, -.05), .98, .5)]; HAIR = ['#050914', '#0f1b30', '#182840']
    pour(p, .69 * np.exp(-(np.hypot((x - 120 + 26 * noise(x.shape, 300, 3, 3)) / 104, (y - 56 + 18 * noise(x.shape, 260, 8, 3)) / 80)) ** 2.2), np.ones_like(x), FOG, FOGCUTS, .015)
    # the next pole, a long way off, and the next one of them
    p.line([(203, 170), (202, 30)], 2.6, '#12203a', (1, 1), None, 0); p.line([(186, 40), (216, 39)], 1.6, '#12203a', (1, 1), None, 0); _hung(p, 192, 58, 17, '#12203a', side=-1, lean=-2)
    for i in (-3, 3): p.line([(192 + i, 40), (192 + i, 58)], .7, '#12203a', (1, 1), None, 0)
    if far:
        for a, b, c in ((-8.5, -7, 1.0), (-5.5, -3, 1.0), (6, 4, 1.0), (9, 8, 1.0)): p.line([(134 + b * .6, -4), (134 + b, 30), (134 + a, 69)], c, '#0a1120', (1, 1), None, 0)
        _hung(p, 134, 70, 44, '#0a1120', side=-1, loll=24)
        for a, b in ((127.2, 60.2), (131.8, 58.2)) if far == 2 else (): p.lay(oval(a, b, .95, .75), '#d9e6ec')
        p.line([(133, 72), (133.6, 78), (133.2, 88)], 1.5, '#8a1a26', (1, 1), None, 0)
    s = _lolled(_him(), loll, (4, 4), size=(W, H), k=k, at=(at[0] - 1.33 * k * sin(a), at[1] + 1.33 * k * (1 - cos(a))), lamps=lamp, still=.012, deep=.8, near=.05); own, put = s['own'], s['on_head']; X, Y = s['at']((0, 5.3, .2)); u = k; K = k / 40
    # what holds him comes down out of the fog, behind him: long hair, and none of it is his
    hx, hy, hu = 144, 143, 45
    for i, (a0, a1, w, n, l, tail) in enumerate(HELD): lock(p, [(hx + a0 * hu, -6), (hx + (a0 * .62 + a1 * .38) * hu + 3.5 * sin(i * 2.3 + 1), (hy + l * hu) * .38), (hx + (a0 * .2 + a1 * .8) * hu - 2.4 * sin(i * 2.3 + 1), (hy + l * hu) * .74), (hx + a1 * hu, hy + l * hu)], w * 1.1, n, HAIR, 20 + i, tail=tail, shine=[(.05, .8)], thin=.95, loose=1.5)
    if there:
        whole = there == 1; eye = s['part'] == 1; skin = s['on'] & (s['part'] == 0); q = lambda t: t if whole else t * 0
        s['tone'][eye] = np.clip(s['ao'][eye] * 2.6 - .35, .3, .99); look_at(s, gaze, .3, .12, 1, .22, 0) if gaze else None
        pour(p, q(np.minimum(clean(s), .72) * np.clip(.3 + .7 * (own[..., 1] - 5.9) / .3, .3, 1)), skin, SKIN, SKINCUTS); pour(p, q(s['tone']), eye, SKIN, SKINCUTS); pour(p, s['tone'] * 0, s['part'] > 1, ['#020206', '#020206'], [1])
        pour(p, q(clean(s, 3)) * .42, scalp({**s, 'rest': own}, 8.0, .9, .03), SKIN[:4], [.1, .24, .4])
        # his own hair: cut for the office, and wet; it hangs towards the ground, not towards his chin
        for i, (a0, b0, c0, w, n, l, e) in enumerate(((-.62, 8.0, .9, 9, 10, 26, -3), (-.36, 8.2, 1.05, 8, 9, 25, 0), (-.1, 8.18, 1.12, 6, 7, 17, 2), (-.78, 7.6, .6, 8, 9, 24, -3))):
            b = put((a0, b0, c0)); lock(p, [put((a0 * .75 + .1, b0 + .28, c0 - .45)), b, (b[0] + e * .4 * K, b[1] + l * .5 * K), (b[0] + e * K, b[1] + l * K)], w * K, n, SKIN[:3], i, tail=.12, shine=[(.1, .5)] if whole else (), thin=1.15)
        for i, (a0, b0, c0, v, l, w, n) in enumerate(((.02, 8.42, .72, .2, 7.72, 7, 8), (.24, 8.4, .7, .42, 7.78, 7, 8), (.46, 8.25, .6, .6, 7.72, 6, 7))): lock(p, [put((a0, b0, c0)), put(((a0 + v) / 2 + .03, 8.12, 1.02)), put((v, l, 1.12))], w * K, n, SKIN[:4], 50 + i, tail=.1, shine=[(.05, .5)] if whole else (), thin=1.05)
        # a man who was on his way to a meeting: the coat is guessed, the tie is not
        coat = p.mask(loop([(X - 1.75 * u, Y + 1.25 * u), (X - 1.5 * u, Y + .66 * u), (X - 1.1 * u, Y + .42 * u), (X - .62 * u, Y + .2 * u), (X - .34 * u, Y + .02 * u), (X, Y + .4 * u), (X + .34 * u, Y + .02 * u), (X + .64 * u, Y + .2 * u), (X + 1.1 * u, Y + .42 * u), (X + 1.5 * u, Y + .66 * u), (X + 1.75 * u, Y + 1.25 * u), (X + 1.8 * u, Y + 4 * u, 1), (X - 1.8 * u, Y + 4 * u, 1)])); pour(p, q(relief(coat, 9, lamp, .01)) * .55, coat, ['#03050c', '#070d1a', '#0f1a2e', '#1c2d48'], [.12, .3, .6])
        if whole:
            for g in (-1, 1): m = p.mask([(X + g * .37 * u, Y - .04 * u), (X + g * .06 * u, Y + .2 * u), (X + g * .2 * u, Y + .46 * u), (X + g * .46 * u, Y + .16 * u)]); pour(p, relief(m, 2.4, lamp, .05) * (.3 if g < 0 else .55), m, SKIN, SKINCUTS)
            _tie(p, [(X + .01 * u, Y + .3 * u), (X + .03 * u, Y + .8 * u), (X, Y + 1.6 * u), (X, Y + 2.6 * u)], (.15 * u, .34 * u), [((.7, -.1, .5), .72)], knot=[(X - .1 * u, Y + .1 * u), (X + .12 * u, Y + .1 * u), (X + .07 * u, Y + .36 * u), (X - .05 * u, Y + .36 * u)])
    # the window: a black frame, one cold edge, and what runs down the glass; never over his face, or he seems to weep
    away = p.less(p.mask(box(9, 5, 246, 152)), mask(soft(s['on'].astype(np.float32), 8) > .02)) if there else p.mask(box(9, 5, 246, 152))
    if far: away = p.less(away, p.mask(box(112, 40, 44, 110)))
    for i in range(16): a, b = 20 + 224 * r.random(), 8 + 90 * r.random(); l = 10 + 26 * r.random(); p.line([(a, b), (a + 1, b + l * .5), (a - .4, b + l)], .7, '#4c6b83', (.1, .9), away, 0)
    for q in (box(-6, -6, 276, 11), box(-6, 157, 276, 20), box(-6, 0, 15, 170), box(255, 0, 30, 170)): p.lay(q, '#030408')
    p.line([(9, 157), (255, 157)], 1.3, '#35506a', (.1, .4), None, 0); p.line([(9, 157), (9, 40)], 1.1, '#182840', (1, .1), None, 0); return p


def _hung(p, x, y, u, tone=None, lamp=None, clip=None, side=1, lean=0, loll=38):
    """Somebody who is held up by the shoulders, feet off the ground: (x, y) is the nape of the neck, u pixels a metre, side: to which side the head
    lies. tone: one flat colour, or lamp: painted (then the head is somebody else's work). Returns where a place on the body is in the picture."""
    q = lambda pts: spin([(x + side * a * u, y + b * u, *m) for a, b, *m in pts], x, y, lean); arm = lambda s, d: loop(q([(s * .15, -.05), (s * .225, .01), (s * (.25 + d), .3), (s * (.27 + d), .6), (s * (.215 + d), .61), (s * (.175 + d), .3), (s * .1, .14)]))
    body = loop(q([(-.05, .0), (.05, .0), (.2, -.05), (.19, .2), (.15, .46), (.165, .66), (-.165, .66), (-.15, .46), (-.19, .2), (-.2, -.05)])); legs = [loop(q([(s * .0, .6), (s * .165, .6), (s * .135, 1.02), (s * .1, 1.4), (s * .045, 1.4), (s * .015, 1.0)])) for s in (-1, 1)]
    feet = [loop(q([(s * .045, 1.36), (s * .105, 1.36), (s * .115, 1.5), (s * .085, 1.64), (s * .05, 1.54)])) for s in (-1, 1)]; hands = [loop(q([(s * .22, .6), (s * .275, .6), (s * .285, .7), (s * .25, .79), (s * .215, .7)])) for s in (-1, 1)]
    head = loop(spin(q([(-.045, .05), (.045, .05), (.045, -.12), (.1, -.2), (.09, -.33), (0, -.375), (-.09, -.33), (-.1, -.2), (-.045, -.12)]), x, y, loll * side))
    if tone: p.lay(p.mask(body, *legs, *feet, *hands, head, arm(-1, .0), arm(1, .03)), tone, clip); return q
    X, Y = plane(p); fold = .5 * np.sin((Y * .8 + X * .5) / 2.6 + 2 * noise(X.shape, 40, 3))
    for m, r in ((feet[1], 2), (feet[0], 2), (legs[1], 5), (legs[0], 5), (arm(1, .03), 4), (body, 9), (arm(-1, .0), 4)): m = p.mask(m); pour(p, relief(m, r, lamp, .02, folds=fold), m, CLOTH, CLOTHCUTS, .03, clip=clip)
    return q


def cotdien(eyes=0):
    """The lamps are the bus's own, low in front of us: they light the fog, and what hangs in it stands before the light. The nearest gets some on its left side.
    eyes: 1, all of them have turned their heads, and their eyes give the light back."""
    p = Page(W, H, NIGHT, 102); r = p.r; x, y = plane(p); pane = p.mask(loop([(12, 7, 1), (252, 7, 1), (258, 133, 1), (5, 133, 1)])); vx, vy = 100, 92; lamp = [((-.75, .55, .35), 1.05)]
    wx, wy = 34 * noise(x.shape, 330, 3, 3), 20 * noise(x.shape, 300, 8, 3); fog = .92 * np.exp(-(np.hypot((x - vx - 14 + wx) / 92, (y - vy + 6 + wy) / 60)) ** 1.5) + .02; FOG = ['#04060d', '#0a111d', '#121d2d', '#1c2c3e', '#2a4051', '#3f5b68', '#5f7f86', '#8ba8a5']; FC = [.06, .13, .22, .33, .47, .64, .82]
    pour(p, fog, pane, FOG, FC, .012)
    # the road: only where the two lamps lie on it, and the line in its middle
    d = np.clip(y - vy, .01, None); road = (y > vy) & (np.abs(x - vx - (y - vy) * .16) < d * 1.75 + 4); beam = np.maximum(np.exp(-((x - vx - d * .9) / (d * .62 + 3)) ** 2), np.exp(-((x - vx + d * .6) / (d * .62 + 3)) ** 2)); pour(p, (fog * .34 + .34 * beam * np.clip(1.1 - d / 52, 0, 1)) * (.86 + .5 * noise(x.shape, 34, 12, 3, .4)), p.both(pane, mask(road)), FOG, FC, .012); dash = (np.abs(x - vx - d * .16) < d * .03 + .5) & ((np.log(d + 1) * 5.2) % 1 < .5) & (y > vy + 4); pour(p, .5 + .3 * beam, p.both(pane, mask(dash)), FOG, FC)
    # one pole after the other, and none of them empty
    for px, foot, k, c in ((106, 95, .13, '#5f7f86'), (92, 96, .15, '#58777f'), (114, 98, .22, '#4a6773'), (82, 100, .26, '#425e6b'), (127, 104, .37, '#2f4757'), (66, 107, .46, '#273d4d'), (52, 118, .8, '#0f1826')):
        top = foot - 128 * k; p.line([(px, foot), (px, top - 4 * k)], 6.4 * k, c, (1, 1), pane, 0); o = 1 if px > vx else -1; p.line([(px - 30 * k, top + 6 * k), (px + 30 * k, top + 6 * k)], 3.6 * k, c, (1, 1), pane, 0); hx, hy = px + 21 * k * o, top + 49 * k
        for a in (-1, 1): p.line([(hx + a * 6 * k, top + 6 * k), (hx + a * 6.5 * k, hy - 1 * k)], max(.5, 1.6 * k), c, (1, 1), pane, 0)
        _hung(p, hx, hy, 40 * k, c, clip=pane, side=o, lean=2 * o)
        if eyes and k > .12:
            for a in (-1, 1): u, v = spin([(hx + a * 1.6 * k, hy - 10 * k)], hx, hy, 38 * o)[0]; p.lay(oval(u, v, max(.45, 1.05 * k), max(.45, .95 * k)), '#fff4c4')
    for a, b, c in (((12, 6), (24, 16), (31, 14)), ((40, 14), (56, 44), (62, 49)), ((180, 6), (150, 40), (134, 57)), ((206, 8), (150, 48), (130, 58))): p.line([a, b, c], .8, '#0a111d', (1, 1), pane)
    # the nearest
    pole = p.mask(loop([(222, 190, 1), (225, -20, 1), (239, -20, 1), (244, 190, 1)]), spin(box(140, 9, 122, 7), 224, 12, -2)); pour(p, relief(pole, 7, lamp, .02, folds=.7 * noise(x.shape, 12, 7, 2, 9)), pole, CLOTH, [.12, .3, .52, .74, .95], .03, clip=pane)
    u, bx, by = 50, 186, 42; HAIR = ['#030409', '#121d2d', '#2a4051']
    for i, (a, b, w, n, l) in enumerate(((172, 177, 5, 6, by + 1), (198, 195, 5, 6, by + 2))): lock(p, [(a, -6), ((a + b) / 2 + 1, l * .5), (b, l)], w, n, HAIR, 70 + i, pane, shine=[(.3, .9)], tail=.5, thin=1.2)
    q = _hung(p, bx, by, u, None, [(lamp[0][0], .66)], pane, side=-1, lean=-2)
    s = _lolled(_him(), 40, (-4, 8), size=(W, H), k=6.4, at=(bx - 7, by - 8.5), lamps=[((-.75, .45, .45), .7)], finer=0, still=.04, wrap=.1); m = s['on'] & (s['own'][..., 1] > 5.75); hole = np.minimum.reduce([np.hypot((s['own'][..., 0] - e) / .2, (s['own'][..., 1] - 7.26) / .13) for e in (-.31, .31)]); pour(p, np.minimum(s['tone'], .72) * np.where((hole < 1) & (s['own'][..., 2] > .8), .08, 1), m, SKIN, SKINCUTS, clip=pane); pour(p, s['tone'] * .2, scalp({**s, 'rest': s['own']}, 7.9, .9, 0), SKIN, SKINCUTS, clip=pane)
    _tie(p, [q([(0, .1)])[0], q([(.01, .3)])[0], q([(-.02, .52)])[0], q([(0, .66)])[0]], (2, 3.6), [((-.6, .4, .6), .7)], clip=pane)
    for a in (-1, 1): h = q([(a * .245, .6)])[0]; g = hand(HOOK if a > 0 else tay.OPEN, (W, H), (4, 184 if a > 0 else 200, 180), 10, h, a > 0, lamp, still=.05); pour(p, g['tone'] * .6, g['on'], SKIN, SKINCUTS, clip=pane)
    if eyes:
        for a in (-.31, .31): h = s['on_head']((a, 7.27, 1.3)); p.lay(oval(*h, 1.1, .95), '#fff4c4')
    hx, hy = q([(.25, .72)])[0]; _case(p, spin([(hx - 9.5, hy + 5), (hx + 9.5, hy + 4.4), (hx + 10, hy + 18), (hx - 10, hy + 18)], hx, hy, 4), [((-.6, .5, .6), .62)], 3); p.line([(hx - 4.4, hy + 5), (hx - 3.6, hy + 1), (hx + 3.6, hy + 1), (hx + 4.4, hy + 5)], 1.3, '#0c0a10', (1, 1), pane, 0); p.lay(box(hx - 1.2, hy + 5, 2.4, 1.8), '#a87a58')
    # long hair, out of the fog above: some of it holds somebody, the rest is still looking
    for i, (a, b, w, n, l) in enumerate(((150, 146, 7, 9, 58), (210, 212, 8, 9, 84), (246, 248, 12, 12, 96), (24, 20, 8, 8, 40))): lock(p, [(a, -6), ((a + b) / 2 + 2, l * .4), (b, l)], w, n, HAIR, 74 + i, pane, shine=[(.3, .9)], tail=.35, thin=1.2)
    for i in range(16): a, b = 16 + 190 * r.random(), 12 + 90 * r.random(); p.line([(a, b), (a - 2.5, b + 7 + 6 * r.random())], .7, '#5f7f86', (.1, .7), pane)
    # inside: nothing but the edge of things, and a wheel that nobody holds
    p.lay(p.less(p.mask(box(-2, -2, W + 4, H + 4)), pane), '#030408'); p.line([(12, 7), (252, 7)], 1, '#1c2c3e', (.2, .2), None, 0); p.line([(6, 133), (120, 134.2), (258, 133)], 1.5, '#3f5b68', (.1, .1), None, 0)
    c = lambda R, a0, a1: [(62 + R * cos(radians(a)), 180 - R * .82 * sin(radians(a))) for a in range(a0, a1, 6)]
    p.line(c(47, -4, 188), 6.4, '#030408', (1, 1), None, 0); p.line(c(49, 62, 150), 1.1, '#466271', (.1, .1), None, 0); p.line([(62, 176), (62, 150)], 9, '#030408', (1, 1), None, 0)
    for a, c in ((196, '#8c1524'), (206, '#2c0712')): p.lay(oval(a, 151, 1.7, 1.7), c)
    return p


def eye(g=(-.2, .02, 1), w=1.0, pupil=.085, shut=0.0, red=0, seed=8, dim=1.0):
    """An eye at the other end of the hole, and the lamp he carries under it. His face is black in the game, so here the lamp finds the
    lids and nothing else. g: where it looks. w: how far it is open. shut: 1, the lids are closed: a pale thing, and one does not know yet what."""
    p = Page(W, H, NIGHT, seed); x, y = plane(p); r = p.r; lamp = [((-.5, .62, .7), 1.1, 1.0)]
    him = Dau(namgia=.25, eye_left_opened_up=w * 2.1, eye_right_opened_up=w * 2.1, eye_left_closure=shut, eye_right_closure=shut, mattol=1, mattor=1, bongmatl=1.4, bongmatr=1.4); c = him.eyes[1]
    s = him.shoot((W, H), (0, -4, -5), 520, (150, 84), lamp, pivot=tuple(c), near=.05, finer=2, still=.02, deep=1.2, seed=5)
    pour(p, clean(s, 9) * dim * np.clip(1.5 - np.hypot((x - 146) / 118, (y - 86) / 74), .12, 1), s['on'] & (s['part'] == 0), SKIN, [.06, .15, .27, .42, .66, .95, 1.3])
    q = s['part'] == 1; d = s['rest'] - c; d /= np.maximum(np.linalg.norm(d, axis=2, keepdims=True), 1e-9); G = np.linalg.solve(s['M'], np.array(g) / np.linalg.norm(g)); a = np.arccos(np.clip(d @ G, -1, 1)); U = np.cross(G, (0, 1, 0)); V = np.cross(U, G); ph = np.arctan2(d @ V, d @ U); lid = np.clip((s['ao'] - .25) * 1.5, .12, 1); t = np.clip(s['each'][0], 0, 1)
    pour(p, (.12 + t * 1.0) * lid * (1 + .03 * noise(x.shape, 40, 3)), q, ['#06070d', '#131824', '#273040', '#48566a', '#7f8d9c', '#b9c6cd', '#eef4f3'], [.1, .2, .34, .5, .68, .9])
    m = mask((q & (a > .5)).astype(np.float32)); cx, cy = s['at'](c + G * him.ball); rb = him.ball * 520
    for i in range(red):
        b = r.random() * 2 * pi; R0, R1 = 1.25 * rb, rb * (.62 + .3 * r.random()); w0 = r.random() * .3 - .15; P = [(cx + (R0 + (R1 - R0) * u) * cos(b + w0 * u + .05 * sin(u * 9 + i)), cy + (R0 + (R1 - R0) * u) * .8 * sin(b + w0 * u + .05 * sin(u * 9 + i))) for u in (0, .25, .5, .75, 1)]; p.line(P, 1.3, '#7a2630' if i % 3 else '#a8433f', (1, .1), m)
    iris = q & (a < .5); ray = noise((8, 420 * 2), 5, 3, 2)[3][((ph + pi) / 2 / pi * 700).astype(int) % 700]; v = (.18 + .55 * t) * (1 + .75 * ray) * np.clip(1.25 - np.abs(a - .3) * 2.4, .2, 1.2) * (.5 + .5 * lid); v = np.where(a > .44, v * .3, v); pour(p, v, iris, ['#0a0608', '#22120c', '#46260f', '#7a4a14', '#b07a22', '#e0b04a'], [.06, .14, .25, .4, .6]); pour(p, a * 0, q & (a < pupil * (1 + min(.07, .004 / pupil) * np.sin(ph * 7))), ['#020206', '#020206'], [1])
    b = np.linalg.solve(s['M'], np.array([-.36, .22, .9]) / np.linalg.norm([-.36, .22, .9])); e = np.arccos(np.clip(d @ b, -1, 1)); p.im.paste((250, 246, 220), (0, 0), mask((q & (e < .07)).astype(np.float32))); fade(p, np.hypot((x - 118) / 190, (y - 86) / 118) ** 3 * .9 - .12, '#04050b'); p.colours = 64; return p




def _doors(R, ys, wide=.95, high=2.05, floor=1.35):
    """Doors in the side walls of a corridor: a plane that says where they are, one for the crack round them, one for the frame."""
    P, w = R['P'], R['side'] < 2; d = np.full(P.shape[:2], 9.0, np.float32); up = floor - P[..., 1]
    for z in ys: d = np.minimum(d, np.maximum(np.abs(P[..., 2] - z) - wide / 2, up - high))
    return w & (d < 0), w & (np.abs(d) < .035), w & (d > 0) & (d < .13)


def hanhlang(up=0):
    """One lamp hangs at the far end and nobody holds it. All that is near lies in the dark; right under the hole there is the top of a cap.
    up: how far whoever wears it has risen since."""
    p = Page(W, H, NIGHT, 9); x, y = plane(p); cx, cy = 132, 84; R = room(p, (-1.15, 1.15, -1.3, 1.35, -.5, 17), (0, .12, 0), (-2.5, 0), 88, (cx, cy), True); P, side = R['P'], R['side']; lamp = (.32, -.42, 10.2)
    t = .8 * (1 - np.exp(-1.5 * bulb(R, lamp, 12.0, .1, 1.2))) + .035 * np.exp(-R['far'] / 3); grime = noise(x.shape, 46, 5, 4); u, v = np.where(side < 2, P[..., 2], P[..., 0]), np.where(side < 4, P[..., 1], P[..., 1])
    door, crack, frame = _doors(R, (1.75, 4.1, 6.4, 8.7, 12.2)); paper = side < 2; stripes = ((u * 5.2) % 1 < .5) & paper; t = t * np.where(stripes, 1.0, .74) * (1 + .4 * grime) * np.where(door, .5, 1) * np.where(crack, .12, 1) * np.where(frame, 1.35, 1)
    ajar = (np.abs(P[..., 2] - 6.4) < .47) & (side == 1) & (P[..., 1] > -.68); t = np.where(ajar, 0, t); low = paper & (P[..., 1] > 1.2); t = np.where(low, t * .4, t); rug = (side == 3) & (np.abs(P[..., 0]) < .62); wet = (side == 3) & (np.abs(P[..., 0]) < .5); t = np.where(side == 3, t * np.where(rug, .75, .45), t); t = np.where(side == 2, t * .5, t)
    RAMP = ['#04050b', '#0a0b14', '#15131d', '#271e28', '#443030', '#6e4a36', '#a97c44', '#e8c67a']; C = [.012, .03, .062, .12, .22, .42, .85]; every = np.ones(x.shape); pour(p, t, every, RAMP, C, .006)
    pour(p, t * 1.1, rug, ['#04050b', '#0d070e', '#1f0b14', '#3a101b', '#5f1a22', '#8c2c2a', '#b9553a'], [.014, .04, .085, .17, .32, .7], .006)
    # the steps came this way; the last of them is under the door
    f = 88; at = lambda X, Y, Z: (cx + (X * cos(radians(2.5)) + Z * sin(radians(2.5))) * f / hypot3(X, Y - .12, Z) * bend(X, Y - .12, Z), cy + (Y - .12) * f / hypot3(X, Y - .12, Z) * bend(X, Y - .12, Z))
    for i, z in enumerate((7.4, 6.5, 5.7, 4.9, 4.2, 3.5, 2.9, 2.35, 1.85)):
        a, b = at(-.12 + .24 * (i % 2), 1.35, z); k = f / z; p.lay(oval(a, b, .075 * k, .16 * k * .32), '#120509'); p.lay(oval(a, b + .19 * k * .32, .05 * k, .06 * k * .32), '#120509')
    a, b = at(*lamp); p.line([at(lamp[0], -1.3, lamp[2]), (a, b - 4)], .9, '#271e28', (1, 1), None, 0); p.lay(oval(a, b, 5.4, 5.8), '#a97c44'); p.lay(oval(a, b, 3.6, 4.2), '#e8c67a'); p.lay(oval(a, b, 1.9, 2.6), '#fff6cf')
    # somebody has stooped, right in front of the hole
    big = 1 + up / 90; X = lambda L: [(132 + (a - 132) * big, b - up + (b - 128) * (big - 1), *c) for a, b, *c in L]
    cap = p.mask(loop(X([(94, 150), (98, 137), (112, 130), (132, 128), (153, 130.4), (166, 138), (170, 150), (168, 156), (176, 162), (174, 300, 1), (92, 300, 1), (89, 162), (96, 156)]))); p.lay(cap, '#030306'); p.line(X([(103, 134), (114, 129.8), (132, 127.8), (151, 129.8), (160, 134)]), .9 * big, '#6e4a36', (.1, .1), None, 0); a, b = X([(131, 134)])[0]; p.lay(oval(a, b, 2 * big, big), '#6e4a36')
    q = np.hypot(x - cx, y - cy); p.im.paste((4, 3, 8), (0, 0), mask((q > 79) * 1.0)); return p


def hypot3(a, b, c): return (a * a + b * b + c * c) ** .5
def bend(a, b, c): r = (a * a + b * b) ** .5; return np.arctan2(r, c) * hypot3(a, b, c) / max(r, 1e-6)          # what the lens of a peephole does


def namim(ajar=0):
    """The lamp over the bed is out. What light there is comes in under the door, and two feet stand in it.
    ajar: 1, between two blinks the door has been opened, and one sees what stood on those feet."""
    p = Page(W, H, NIGHT, 33); x, y = plane(p); R = room(p, (-1.75, 1.6, -1.6, 1.25, -1, 3.9), (0, -.12, 0), (1, -2), 150, (132, 66)); P, side = R['P'], R['side']; X, Y, Z = P[..., 0], P[..., 1], P[..., 2]; dx, dw = .02, .47
    gap = lambda a, b: np.clip(1 - np.abs(X - a) / b, 0, 1); foot = np.minimum(1, sum(np.clip(1.5 - np.abs(X - (dx + q) - (3.9 - Z) * q * .5) / (.07 + (3.9 - Z) * .05), 0, 1) for q in (-.16, .14)))
    floor = (side == 3) * .95 * np.exp(-(3.9 - Z) / 1.0) * np.clip(1.5 - np.abs(X - dx) / (dw + (3.9 - Z) * .6), 0, 1) * (1 - .93 * foot); t = floor + .035 * np.exp(-((3.9 - Z) / 1.6)) * (side < 3) + .012; t = t * (1 + .5 * noise(x.shape, 50, 4, 3)); far = side == 5
    door = far & (np.abs(X - dx) < dw) & (Y > -.85); edge = far & (np.maximum(np.abs(X - dx) - dw, -.85 - Y) > 0) & (np.maximum(np.abs(X - dx) - dw, -.85 - Y) < .07); panel = door & (np.abs(np.abs(X - dx) - .23) < .15) & ((np.abs(Y + .38) < .3) | (np.abs(Y - .58) < .38)); t = np.where(far, .05 + .05 * np.exp(-(1.25 - Y) / .5), t); t = np.where(door, .036 + .075 * np.exp(-(1.25 - Y) / .22) * (1 - .8 * foot), t); t = np.where(panel, t * .62, t); t = np.where(edge, .115, t)
    t = np.where((side == 2) & (np.abs((X * 2.7) % 1 - .5) > .46), t * .3, t); RAMP = ['#04050b', '#070913', '#0d1120', '#161b30', '#262a42', '#4a4150', '#8f6a4c', '#e6b868']; C = [.012, .03, .056, .095, .17, .34, .62]; every = np.ones(x.shape); pour(p, t, every, RAMP, C, .004)
    slit = far & (np.abs(X - dx) < dw) & (Y > 1.21); pour(p, 1 - foot * 1.2, slit, ['#04050b', '#8f6a4c', '#ffe9a8'], [.35, .7]); side_slit = far & (np.abs(X - dx - dw - .012) < .009) & (Y > -.8); pour(p, .4 + .3 * (Y > .4), side_slit, RAMP, C)
    hole = far & (np.hypot(X - dx, Y + .28) < .022); pour(p, every, hole, ['#e6b868', '#e6b868'], [0]); knob = far & (np.hypot(X - dx - .36, Y - .28) < .03); pour(p, every * .3, knob, RAMP, C)
    if ajar:
        lit = [(114, 38, 1), (152, 38, 1), (152, 119, 1), (114, 119, 1)]; m = p.mask(loop(lit)); pour(p, .5 + .5 * np.exp(-(np.hypot((x - 118) / 20, (y - 92) / 34)) ** 2), m, ['#4a4150', '#8f6a4c', '#c99656', '#ffe0a0'], [.45, .66, .9], .02)
        beam = (side == 3) & (np.abs(X - dx) < dw + (3.9 - Z) * .5); pour(p, .75 * np.exp(-(3.9 - Z) / 1.7) * (1 - .9 * foot), beam, RAMP, C, .01)
        man = [loop([(122.6, 45), (125, 40.4), (134.4, 38.6), (144, 40.4), (146.4, 45), (142, 48), (143, 50), (126, 50), (127, 48)]), oval(134.5, 53, 5.2, 7), loop([(121, 66), (127, 60), (134, 58.4), (142, 60), (148, 66), (150, 86), (149, 108), (147, 119, 1), (137, 119, 1), (136, 104), (134, 104), (132, 119, 1), (122, 119, 1), (120, 104), (118.6, 86)]), loop([(121, 66), (117, 78), (115.4, 92), (118, 93), (121.6, 84)]), loop([(148, 66), (152, 80), (152, 96), (149, 96), (147, 84)])]
        p.lay(p.mask(*man), '#04050b'); p.lay(box(112.6, 92, 7, 10), '#04050b'); p.lay(box(114, 94, 4.2, 6), '#fff4c4')
        for a in (131.8, 137.2): p.lay(oval(a, 53.4, 1.1, 1.5), '#ffe27a')
    # one's own feet under the blanket, and they do not move
    m = p.mask(loop([(-20, 200, 1), (-16, 146), (22, 139), (52, 134), (66, 124), (74, 112), (84, 108), (94, 115), (101, 131), (114, 142), (134, 146), (154, 142), (168, 128), (176, 111), (187, 105), (198, 111), (207, 126), (238, 138), (286, 147), (286, 200, 1)])); fold = 2.2 * noise(x.shape, 70, 6, 3, .55) + 1.1 * np.sin(x / 7 + 3 * noise(x.shape, 90, 2)); back = [((.02, -.66, -.3), 1.2)]; tone = relief(m, 13, back, .035, wrap=.05, folds=fold, deep=.2) * np.clip(1.4 - np.abs(x - 136) / 96, .1, 1); pour(p, tone, m, RAMP[:7], [.05, .1, .17, .28, .45, .72], .02)
    fade(p, np.hypot((x - 138) / 165, (y - 96) / 112) ** 3 - .1, '#04050b'); p.colours = 40; return p


def cuixuong():
    """He has bent down over the bed, as low as one can. The lamp hangs beside one's cheek, so everything is lit from below; under the cap
    there is nothing, and in the nothing there are the two eyes from the hole in the door."""
    p = Page(W, H, NIGHT, 61); x, y = plane(p); lamp = [((-.55, .7, .45), 1.12, .5)]; r = p.r
    pour(p, .13 * np.clip(1.2 - np.hypot((x - 60) / 130, (y - 130) / 90), 0, 1) + .012 * noise(x.shape, 120, 4), np.ones_like(x), ['#04050b', '#0a0913', '#13101b', '#201822'], [.03, .07, .11])
    BLUE = ['#04050b', '#090d1c', '#121b36', '#1f3058', '#36528a', '#6785b8']; BC = [.1, .22, .4, .62, .9]; RED = ['#07040a', '#1c0a12', '#431019', '#7c1f24', '#b8402f', '#ea8a54']; GOLD = ['#0a0708', '#2a1a10', '#5e3a16', '#a06a22', '#e0a83c', '#ffe9a0']
    # the coat, which fills the room: shoulders, and the ends of the cords on them
    c = p.mask(loop([(-20, 190, 1), (-14, 116), (22, 84), (70, 68), (134, 74), (198, 66), (244, 80), (276, 108), (284, 190, 1)])); fold = 2.6 * noise(x.shape, 60, 4, 3, 2.4) + 1.2 * np.sin((x - 134) / 13 + 2 * noise(x.shape, 80, 2)); pour(p, relief(c, 26, lamp, .02, folds=fold) * np.clip(1.35 - np.hypot((x - 60) / 150, (y - 130) / 92), .12, 1), c, BLUE, BC, .03)
    for q, a, b in ((-1, 36, 88), (1, 236, 84)):
        e = p.mask(spin(oval(a, b, 30, 13), a, b, 14 * -q)); pour(p, relief(e, 9, lamp, .03) * (.9 if q < 0 else .42), e, BLUE, BC, .03)
        for i in range(11): u = a - 26 + i * 5.2; v = b + 12 * (1 - ((u - a) / 31) ** 2) ** .5 + (u - a) * .24 * -q; p.line([(u, v - 2), (u + .5, v + 5), (u, v + 12)], 3, GOLD[3 if q < 0 else 1], (1, .7), None, 0); p.line([(u - .8, v - 1), (u - .5, v + 9)], 1, GOLD[4 if q < 0 else 2], (1, .7), None, 0)
    # the collar stands up like two doors, and between them it is night
    for q in (-1, 1):
        L = [(134 + q * 8, 142, 1), (134 + q * 58, 104), (134 + q * 66, 62), (134 + q * 58, 44), (134 + q * 40, 78), (134 + q * 18, 108)]; m = p.mask(loop(L)); pour(p, relief(m, 8, lamp, .02) * (1 if q > 0 else .55), m, BLUE, BC, .03); p.line([(134 + q * 58, 45), (134 + q * 41, 78), (134 + q * 19, 108), (134 + q * 8, 140)], 2.6, RED[4 if q > 0 else 2], (1, .6), None, 0)
    face = p.mask(loop([(92, 52), (134, 44), (176, 52), (178, 82), (160, 116), (134, 136), (108, 116), (90, 82)])); p.lay(face, '#020206')
    # the rest of a face: only what an edge of light can find of it, cheekbone and chin
    pour(p, relief(face, 22, lamp, .0, folds=1.5 * noise(x.shape, 20, 9, 3)) * .17 * np.clip(1.3 - np.hypot((x - 104) / 34, (y - 112) / 34), 0, 1), face, ['#020206', '#090a14', '#131826'], [.05, .11])
    # the two eyes: wide, round, and nothing in them but one point
    for a, b, k in ((112, 84, 1.0), (157, 82, .96)):
        g = p.mask(loop([(a - 14 * k, b + 2), (a - 7 * k, b - 9 * k), (a + 3 * k, b - 10.4 * k), (a + 14 * k, b), (a + 5 * k, b + 9.4 * k), (a - 7 * k, b + 9 * k)])); d = np.hypot(x - a, (y - b) * 1.02); ph = np.arctan2(y - b, x - a); pour(p, .82 - .035 * d * (y < b) + .1 * noise(x.shape, 12, 4), g, ['#241a1c', '#6e5c50', '#b8a88c', '#eee6c8'], [.3, .52, .72]); iris = flat(g) * (d < 8.6 * k)
        pour(p, .55 + .3 * np.sin(ph * 23 + 2 * np.sin(ph * 7)) * (d / 9) + .22 * (y > b) - .3 * (d > 7.4 * k), iris, ['#2c1606', '#7a4710', '#c98a1e', '#ffd75a'], [.22, .42, .74]); p.lay(oval(a, b, 1.5 * k, 1.6 * k), '#020206'); p.lay(oval(a - 3.4 * k, b + 3.6 * k, 1.5, 1.4), '#fffbe2')
        for i in range(9): u = 6.283 * i / 9 + r.random() * .5; p.line([(a + 13 * k * cos(u), b + 9 * k * sin(u)), (a + 10.4 * k * cos(u + .12), b + 7.4 * k * sin(u + .12))], .7, '#a8342c', (1, .1), g, 0)
    # the cap, from underneath: the peak comes first
    top = p.mask(loop([(66, 34), (52, 8), (70, -20), (200, -20), (216, 8), (202, 34), (168, 24), (134, 21), (100, 24)])); pour(p, relief(top, 16, lamp, .02) * .8, top, BLUE, BC, .03)
    band = p.mask(loop([(70, 48), (66, 31), (100, 21), (134, 18), (168, 21), (202, 31), (198, 48), (166, 38), (134, 35), (102, 38)])); pour(p, relief(band, 9, lamp, .02) * .9, band, RED, BC, .03)
    peak = p.mask(loop([(68, 50), (74, 41), (102, 34), (134, 31.6), (166, 34), (194, 41), (200, 50), (184, 62), (160, 58), (134, 56.6), (108, 58), (84, 62)])); pour(p, relief(peak, 9, [((-.4, .85, .3), 1.0)], .02) * .7, peak, ['#020206', '#080a14', '#121829', '#2b3b52', '#7088a0'], [.12, .3, .52, .78], .03); p.line([(84, 61.6), (108, 57.4), (134, 56), (160, 57.4), (184, 61.6)], 1.1, '#8fa6b4', (.2, .1), None, 0)
    m = p.mask(oval(134, 21, 12, 11)); pour(p, relief(m, 5, lamp, .04), m, GOLD, [.1, .26, .45, .66, .88]); p.lay(oval(134, 21, 5, 4.8), '#07040a')
    # the lamp, and a white glove that lets it hang down to one's face
    g = hand(HOOK, (W, H), (4, 186, 182), 62, (44, 74), True, [((.1, .9, .4), 1.1, .5)], .05, still=.05, deep=1.2); GLOVE = ['#0a0a12', '#23222e', '#46444e', '#7c776e', '#bdb294', '#fff2cc']; pour(p, g['tone'], g['on'], GLOVE, [.1, .24, .42, .62, .84], .03)
    p.line([(28, 128), (30, 116), (43, 110), (56, 116), (58, 128)], 2.4, GOLD[2], (1, 1), None, 0)
    m = p.mask(loop([(22, 134, 1), (28, 126, 1), (58, 126, 1), (64, 134, 1)])); pour(p, relief(m, 4, lamp, .1), m, GOLD, [.1, .26, .45, .66, .88]); p.lay(box(25, 134, 36, 50), '#ffcf62'); p.lay(p.mask(oval(43, 154, 12, 18)), '#fff6cf'); p.lay(p.mask(oval(43, 157, 5.4, 11)), '#ffffff')
    for a in (24, 60): p.lay(box(a, 133, 3, 50), GOLD[1])
    p.line([(37, 134), (37, 180)], 1.3, GOLD[2], (1, 1), None, 0)
    fade(p, np.hypot((x - 118) / 168, (y - 92) / 108) ** 3 - .2, '#04050b'); grain(p, 60, '#ffe0a0', 7, (.3, .7)); p.colours = 90; return p


def lam():
    """A flash, straight from the front: everything near is burnt white, everything else is gone, and his eyes give the light back."""
    p = Page(W, H, '#1a0508', 45); r = p.r; p.lay(loop([(-6, 120), (120, 108), (270, 124), (270, 180), (-6, 180)]), '#0e0306'); x, y = plane(p)
    p.line([(-4, 9), (130, 13), (268, 8)], 1.6, '#4a161c', (.5, .5)); p.lay(spin(box(28, 20, 214, 142), 134, 90, -2), '#080203'); m = p.thing(spin(box(24, 13, 214, 142), 132, 84, -2), '#cfcfca', '#8c8c90', .2, 0); ph = p.mask(spin(box(32, 21, 198, 126), 132, 84, -2)); p.lay(ph, '#030407')
    for a, b in ((47, 13), (199, 8)): p.lay(p.both(p.mask(box(a, b, 17, 13)), p.mask(box(-9, -9, 300, 300))), '#6a1218'); p.lay(box(a, b + 9, 17, 4), '#3a0a0e')
    RAMP = ['#030407', '#0a0d14', '#161c26', '#29333f', '#47565f', '#74868a', '#aebbb4', '#f2f4e8']; C = [.045, .1, .19, .31, .47, .67, .9]
    # the wall behind him: paper, with a seam that goes straight up where no seam should be
    g = .5 * np.exp(-(np.hypot((x - 131) / 62, (y - 78) / 58)) ** 2.2); pat = ((np.hypot(((x - 4 * np.sin(y / 9)) % 14) - 7, ((y + 6) % 17) - 8.5) < 3.6)) * .4; wall = g * (1 - pat * .55) * (1 + .5 * noise(x.shape, 40, 4)); seam = (np.abs(np.abs(x - 131) - 41) < .55) & (y > 42); wall = np.where(seam, wall * .15, wall); pour(p, wall, ph, RAMP, C, .012)
    p.lay(p.both(ph, p.mask(loop([(-5, 141), (130, 134), (270, 139), (270, 170), (-5, 170)]))), '#05070c')
    p.lay(box(92, 26, 80, 17), '#0c3a22'); p.lay(box(93.4, 27.4, 77.2, 14.2), '#16703e'); write(p, 132, 38.8, 'LỐI RA', 11.6, '#d8f4d0', PRINT, 2.1, 0, True)
    flash = [((-.12, -.1, 1), 1.02)]
    him = Dau(nam=.45, namgia=.55, namom=1, mahopl=1.5, mahopr=1.5, gomacaol=.6, gomacaor=.6, daugay=1.1, matsaul=1.1, matsaur=1.1, bongmatl=1.2, bongmatr=1.2, codai=.6)
    # his own shadow, thrown on the wall, is larger than he is
    s = him.shoot((W, H), (-3, 5, 4), 20.5, (132, 77), flash, still=.02, deep=1.7, rough=.02); body = loop([(101, 176, 1), (99, 124), (104, 110), (116, 104), (126, 99), (139, 99), (149, 104), (161, 110), (166, 124), (164, 176, 1)]); cap = [loop([(110, 62), (103, 52), (112, 45), (132, 42.6), (154, 44.6), (163, 51), (156, 62), (133, 59)]), loop([(110, 62), (133, 58.6), (156, 62), (154, 66), (133, 64), (112, 66)]), loop([(112, 66), (133, 63.4), (154, 66), (151, 70), (142, 72.4), (133, 73), (123, 72.4), (115, 70)])]
    sh = p.mask(spin(body, 0, 0, 0), *cap, mask(s['on'].astype(np.float32))); p.lay(p.both(p.slid(sh, 9, 3), ph), '#030407', p.both(ph, p.mask(box(0, 43, 264, 110))))
    b = p.mask(body); X = plane(p); fold = .9 * noise(x.shape, 34, 5, 3, 2) + .5 * np.sin((y - np.abs(x - 132) * .6) / 4.2); pour(p, relief(b, 9, flash, .0, folds=fold) * .36, b, CLOTH, [.12, .22, .33, .45, .6], .03, clip=ph)
    v = p.mask(loop([(124, 100, 1), (132.5, 118, 1), (142, 100, 1), (133, 97)])); pour(p, relief(v, 5, flash, .1) * .8, v, RAMP, C, clip=ph); p.lay(loop([(130, 103, 1), (135.4, 103, 1), (134.4, 118, 1), (131.4, 118, 1)]), '#0a0d14')
    skin = s['on'] & (s['rest'][..., 1] > 5.55); pour(p, s['tone'] * .92, skin, RAMP, C, .02, clip=ph)
    for q in him.eyes: a, c = s['at'](q + np.array([0, -.02, .1])); p.lay(oval(a, c + .1, 2.9, 1.7), '#29333f'); p.lay(oval(a, c, 1.5, 1.4), '#fffde8')
    for i, q in enumerate(cap): q = p.mask(q); pour(p, relief(q, 5, flash, .0) * (.4, .24, .13)[i], q, CLOTH, [.1, .2, .32, .46, .62], .02, clip=ph)
    for q in (-1, 1): p.line([(133 + q * 1.5, 54), (133 + q * 5, 52.2), (133 + q * 10, 52.6)], 1.7, '#d9a94a', (1, .2), None, 0); p.line([(133 + q * 2, 56), (133 + q * 7, 55)], 1.3, '#a87a2c', (1, .2), None, 0)
    p.lay(oval(133, 54.6, 2, 2.3), '#f2dca0')
    # sleeves with four stripes, and what he brings to every room
    for q in (-1, 1):
        a = p.mask(loop([(132 + q * 27, 110), (132 + q * 36, 118), (132 + q * 36, 132), (132 + q * 27, 138), (132 + q * 22, 130), (132 + q * 25, 120)])); pour(p, relief(a, 6, flash, .0, folds=fold) * .42, a, CLOTH, [.1, .2, .32, .46, .62], .03, clip=ph)
        for i in range(4): p.line([(132 + q * (24.6 + i * 1.5), 124 - i * 2.9), (132 + q * (30 + i * 1.6), 127.4 - i * 2.9), (132 + q * (36 + i * .9), 127 - i * 2.9)], 1.25, '#d9a94a', (1, 1), ph, 0)
    tray = p.mask(loop([(76, 133, 1), (188, 131, 1), (193, 137), (188, 141, 1), (78, 143, 1), (72, 139)])); pour(p, relief(tray, 3, [((-.1, -.6, .6), 1.0)], .1), tray, RAMP, C, clip=ph)
    for i in range(5): a = 92 + i * 20; t = p.mask(oval(a, 128, 8.4, 6.6)); pour(p, relief(t, 3, [((-.2, -.5, .8), 1.15)], .12), t, RAMP, C, .02, clip=ph); p.line([(a + (6.4 - .42 * k) * cos(k * .75 + i), 128 + (5 - .33 * k) * sin(k * .75 + i)) for k in range(14)], .9, '#47565f', (.4, .8), t, 0)
    for i in range(4): p.line([(94 + i * 21, 119), (96 + i * 21, 113), (93.5 + i * 21, 108), (95 + i * 21, 103)], 1.1, '#47565f', (.5, .05), ph)
    fade(p, (np.hypot((x - 131) / 100, (y - 86) / 66) ** 4 - .15) * flat(ph), '#030407'); grain(p, 60, '#47565f', 5, (.4, .8), ph); p.colours = 72; return p


def bunhin():
    """The last sun, from the right, low, through the cockpit window. It finds sacking where skin should be, and a tape that is still turning."""
    p = Page(W, H, '#070406', 23); r = p.r; x, y = plane(p); sun = [((.82, -.05, .42), 1.12, .6)]; EMBER = ['#070406', '#160a0c', '#2c1412', '#4d2315', '#7a3c1c', '#ad6228', '#dc9440', '#f8cf7e']
    # the window behind: a band of evening, and the bars of the cockpit across it
    sky = np.clip(.84 - (np.hypot((x - 234) / 160, (y - 44) / 62)), 0, 1) ** 1.2; pour(p, sky + .05 * noise(x.shape, 200, 3), p.mask(loop([(150, -6, 1), (270, -6, 1), (270, 74, 1), (156, 66, 1)])), ['#0d0608', '#1f0c0e', '#3a1511', '#642615', '#96421c', '#cf7a30', '#f6c876'], [.08, .2, .36, .54, .72, .88]); p.lay(oval(234, 44, 10, 10), '#ffe9b0')
    for a in (192, 262): p.lay([(a, -6), (a + 7, -6), (a + 9, 80), (a + 2, 80)], '#070406')
    p.lay(loop([(150, 62, 1), (270, 72, 1), (270, 180, 1), (150, 180, 1)]), '#070406')
    # what sits there: a jacket that somebody has filled
    X = noise(x.shape, 46, 5, 3); coat = p.mask(loop([(18, 190, 1), (26, 128), (44, 98), (74, 82), (104, 77), (136, 80), (164, 92), (182, 116), (190, 190, 1)])); pour(p, relief(coat, 18, sun, .02, folds=2.6 * X + 1.2 * np.sin((x + y * 1.4) / 9 + 3 * X)), coat, EMBER[:6], [.12, .24, .4, .6, .85], .03)
    hole = p.mask(loop([(76, 86, 1), (106, 94), (136, 84, 1), (150, 116), (146, 190, 1), (66, 190, 1), (64, 118)])); p.lay(hole, '#0d0608'); S0 = ['#2c1412', '#7a3c1c', '#ad6228', '#dc9440', '#f8cf7e']
    def stalks(a, b, turn, spread, n, L, w=1.3, clip=None):
        for i in range(n):
            t = radians(turn + (r.random() - .5) * spread); l = L * (.5 + .6 * r.random()); a0, b0 = a + (r.random() - .5) * 10, b + (r.random() - .5) * 8; q = [(a0, b0), (a0 + cos(t) * l * .5 + 1, b0 + sin(t) * l * .5), (a0 + cos(t + .16) * l, b0 + sin(t + .16) * l)]; k = min(4, int((.25 + .75 * r.random()) * (.6 + .8 * (a0 / W)) * 4)); p.line(q, w + .9, '#070406', (.6, .2), clip, 0); p.line(q, w, S0[k], (.6, .2), clip, 0)
    for a, b, c in ((78, 100, 60), (94, 96, 95), (122, 94, 80), (138, 100, 110), (72, 130, 40), (146, 130, 150), (72, 160, -20), (140, 162, 200), (106, 98, 90), (84, 116, 70), (132, 116, 120)): stalks(a, b, c, 80, 7, 26, clip=hole)
    # the machine where a heart would be; the small red light is the only thing here that is alive
    B = lambda q: spin(q, 108, 134, -5); m = p.mask(B(box(72, 114, 74, 44))); pour(p, relief(m, 5, sun, .05), m, ['#070406', '#17171d', '#2a2c33', '#474a4e', '#7a6f60', '#c79c64'], [.12, .3, .5, .7, .92], .02); p.lay(B(box(79, 119, 60, 21)), '#050507')
    for a, k in ((93, 7.6), (124, 5)):
        c = B([(a, 129.5)])[0]; p.lay(oval(*c, k + 1.6, k + 1.6), '#2c1412'); p.line(oval(*c, k + 1, k + 1, a0=-60, a1=70), 1, '#ad6228', (.2, .2), None, 0); p.lay(oval(*c, 3.4, 3.4), '#9a8d78')
        for q in (20, 140, 260): p.line([c, (c[0] + cos(radians(q)) * 3.2, c[1] + sin(radians(q)) * 3.2)], 1.2, '#050507', (1, 1), None, 0)
    p.lay(B(box(77, 144, 46, 10)), '#cdb98c'); write(p, *B([(80, 150)])[0], 'NHÌN TRÁI', 6.2, '#6a1218', PRINT, 1.3, -5); c = B([(133, 149)])[0]; p.lay(oval(*c, 4.2, 4.2), '#3a0a0e'); p.lay(oval(*c, 2.3, 2.3), '#ff4a3a')
    # the head: sacking, pulled over something that has the shape of a face
    Q = Dau(nam=1).P; him = Dau(nam=1, mahopl=.6, mahopr=.6).seal(.42, .3, .02); s = him.shoot((W, H), (9, 14, -8), 31, (106, 45), sun, still=.025, deep=1.1, rough=.06, grain=30); e = s['rest']; sack = s['on'] & (e[..., 1] > 5.75 + .12 * np.sin(e[..., 0] * 16)); weave = (((x * 1.02 + y * .1) % 2.2 < .7) | ((y * 1.02 - x * .1) % 2.2 < .7)); stalks(88, 72, 105, 100, 9, 16); stalks(120, 72, 75, 100, 9, 16)
    pour(p, s['tone'] * np.where(weave, .72, 1.05) * (1 + .3 * noise(x.shape, 22, 4)), sack, EMBER, [.04, .1, .19, .31, .47, .66, .9], .02); stitch = [s['at']((a, 6.60 - .05 * abs(a) + (.02 if i % 2 else 0), 1.52 - a * a * .8)) for i, a in enumerate((-.42, -.28, -.14, 0, .14, .28, .42))]; p.line(stitch, 1.5, '#070406', (1, 1), None, 0)
    for a, b in stitch: p.line([(a - .6, b - 3), (a + .6, b + 3)], 1.1, '#070406', (1, 1), None, 0)
    band = sack & (np.abs(e[..., 1] - 7.26 + .05 * np.abs(e[..., 0])) < np.where(np.abs(e[..., 0]) < .1, .15, .27) * np.where(e[..., 2] > .3, 1, .3)); pour(p, s['tone'] * 1.1 * (1 + .3 * np.sin(y * 1.1 + 3 * X)), band, ['#0a0710', '#1a1226', '#30223f', '#4f3a5c', '#7d5f78', '#c09a8c'], [.06, .16, .32, .54, .82])
    for q in (-.31, .31): p.line([s['at']((q - .17, 7.26, 1.5)), s['at']((q, 7.17, 1.6)), s['at']((q + .17, 7.26, 1.5))], 1.5, '#0a0710', (.4, .4), None, 0)
    cap = p.mask(loop([(66, 28), (56, 12), (70, -4), (104, -10), (138, -6), (152, 6), (143, 20), (108, 15), (84, 20)])); pour(p, relief(cap, 9, sun, .02, folds=1.2 * X), cap, ['#070406', '#160c12', '#241420', '#40221f', '#6d3a22', '#b0662c'], [.12, .28, .46, .66, .9], .03); peak = p.mask(loop([(66, 27), (86, 18), (110, 14), (142, 19), (140, 26), (112, 24), (90, 28), (72, 34)])); pour(p, relief(peak, 3, sun, .0) * .8, peak, ['#050305', '#160a0c', '#4d2315', '#dc9440'], [.3, .55, .8])
    # an empty glove, tied to the wheel
    w = lambda a0, a1, R: [(236 + R * cos(radians(a)), 148 - R * 1.05 * sin(radians(a))) for a in range(a0, a1, 8)]
    p.line(w(-60, 250, 40), 8.6, '#070406', (1, 1), None, 0); p.line(w(-10, 80, 42.6), 1.5, '#dc9440', (.1, .1), None, 0); p.line(w(96, 190, 37.4), 1.2, '#7a3c1c', (.1, .1), None, 0); sl = p.mask(loop([(160, 104), (180, 104), (194, 112), (192, 128), (176, 134), (158, 128)])); pour(p, relief(sl, 9, sun, .02, folds=1.6 * X), sl, EMBER[:6], [.12, .24, .4, .6, .85], .03); stalks(190, 118, 10, 90, 7, 13)
    g = hand({'index': (50, 70, 30), 'middle': (54, 72, 32), 'ring': (56, 74, 34), 'pinky': (58, 74, 36), 'thumb': (18, 26), 'root': {'thumb': (24, 14, 0)}}, (W, H), (10, 24, 74), 34, (188, 119), False, sun, .03, still=.02, deep=1.2); pour(p, g['tone'], g['on'], ['#070406', '#17101a', '#2a1c28', '#4a2d2c', '#7f4a2e', '#d08c48'], [.06, .16, .32, .54, .8], .02)
    for k in (0, 4, 8): p.line([(198, 112 + k), (206, 110 + k), (214, 114 + k)], 1.7, '#ad6228', (.6, .6), None, .2)
    fade(p, np.hypot((x - 150) / 190, (y - 80) / 120) ** 3 - .25, '#070406'); p.colours = 56; return p


def _bob(p, s, lamp, front=7.86, long=(1.0, .9), ramp=None, seed=5):
    """A child's hair, cut round with the scissors of the kitchen."""
    x, y = plane(p); top = scalp(s, front, 1.5, .05, seed); pour(p, s['tone'] * (.18 + .5 * np.clip(noise(x.shape, 9, seed, 2, 6) + .25, 0, 1)), top, ramp or COLD[:5], CUTS[:4])


def duoiban(down=0):
    """A torch held low, from the left. It finds the face of a child who has crept as far back as one can, and the biscuit; the hair that
    comes through the boards is found only at its edges. down: 1, a hand has come through as well, right over the child, who has not seen it."""
    p = Page(W, H, NIGHT, 106); x, y = plane(p); lamp = [((-.7, .42, .58), 1.12, .6)]; DIRT = ['#04050b', '#080a14', '#10121f', '#1b1b2a', '#2c2831', '#4a3f40', '#7a6650', '#b89a6a']; DC = [.05, .12, .21, .33, .48, .67, .87]
    g = np.exp(-(np.hypot((x - 128) / 96, (y - 112) / 66)) ** 2) * .27; pour(p, g * (1 + .8 * noise(x.shape, 60, 3, 4)), np.ones_like(x), DIRT, DC, .012)
    # the boards over one's head, and what is between them
    roof = p.mask(loop([(-6, -6, 1), (270, -6, 1), (270, 24, 1), (-6, 33, 1)])); p.lay(roof, '#05060c'); pour(p, (.1 + .15 * np.exp(-((x - 120) / 90) ** 2)) * (1 + .8 * noise(x.shape, 16, 6, 3, .2)) * np.clip((y - 6) / 22, 0, 1), roof, DIRT, DC, .012)
    for a in (24, 62, 98, 146, 190, 226, 252): p.line([(a - (132 - a) * .22, -4), (a, 32)], 2.6, '#020205', (1, 1), None, 0)
    SKIN = ['#04050b', '#120e18', '#271c26', '#463036', '#74514a', '#a97f66', '#dcb48a', '#fbe6ba']; GREEN = ['#04050b', '#060c0e', '#0c1a18', '#142c22', '#1f4430', '#346544']; GC = [.14, .3, .5, .72, .92]
    kid = Dau(be=1, eye_left_opened_up=1.25, eye_right_opened_up=1.25, eyebrows_left_inner_up=1.5, eyebrows_right_inner_up=1.5); at = (152, 90)
    s = kid.shoot((W, H), (6, -20, 7), 37, at, lamp, still=.04, deep=1.25); look_at(s, (-.34, .05, .93), .5, .34, 1.25, .22, .98)
    # a coat that is too large: drawn up round the ears, lost in the dark behind
    c = p.mask(loop([(92, 190, 1), (98, 150), (112, 134), (128, 127), (142, 133), (160, 138), (178, 131), (194, 133), (210, 148), (220, 190, 1)])); pour(p, relief(c, 15, lamp, .02, folds=2.0 * noise(x.shape, 34, 5, 3, 2) + .8 * np.sin((y + x * .4) / 6)) * np.clip(1.3 - np.hypot((x - 126) / 70, (y - 134) / 46), .1, 1), c, GREEN, GC, .03)
    skin = s['on'] & (s['rest'][..., 1] > 5.9); pour(p, s['tone'] * np.clip(1.45 - np.hypot((x - 136) / 62, (y - 96) / 66), .1, 1), skin, SKIN, CUTS, .025); _bob(p, s, lamp, 7.92, (.8, .8))
    for i, (a, b, c) in enumerate(((112, 74, 108), (190, 82, 192), (184, 70, 187), (117, 60, 112))): lock(p, [(at[0] + (a - at[0]) * .5, 45), (a, b), (c, 122 + (i % 2) * 5)], 11, 12, COLD[:5], 80 + i, tail=.9, shine=[(.1, .5)] if a < 150 else (), thin=1.5)
    for i, a in enumerate((128, 136, 144, 152, 160, 168)): lock(p, [(a + 5, 42), (a, 54), (a - 2, 67 + (i * 5) % 7)], 9, 8, COLD[:5], 90 + i, tail=.8, shine=[(.1, .7)] if i < 3 else (), thin=1.3)
    # the biscuit is held in front of the mouth, as if it could keep one quiet
    k = p.less(p.mask(oval(131, 123, 13, 12)), p.mask(oval(141, 113, 6, 6), oval(133, 110, 5, 5))); g = hand(tay.PINCH, (W, H), (0, 168, -48), 36, (160, 145), False, lamp, .03, still=.04); pour(p, relief(k, 3.4, lamp, .08) * (1 + .4 * noise(x.shape, 7, 2)), k, SKIN, CUTS)
    for a, b in ((125, 121), (131, 127), (124, 130), (136, 122), (130, 118)): p.lay(oval(a, b, 1.1, 1.1), '#463036', k)
    pour(p, g['tone'] * .92, g['on'], SKIN, CUTS, .02)
    if down:
        g = hand({'index': (4, 22, 16), 'middle': (2, 18, 14), 'ring': (4, 22, 16), 'pinky': (8, 26, 18), 'thumb': (4, 10)}, (W, H), (6, 172, 182), 62, (168, -8), False, [((-.62, .5, .6), 1.12, .5)], .0, still=.05, long=1.6); pour(p, g['tone'], g['on'] & (y > 27), COLD, CUTS, .03)
    # and the hair: it hangs still, as if it were listening. Some of it is nearer to us than the child is
    for i, (a, L, w, n) in enumerate(((18, 178, 26, 24), (52, 172, 16, 16), (74, 112, 9, 10), (98, 78, 7, 9), (206, 84, 8, 9), (228, 178, 24, 24), (252, 178, 26, 24))): lock(p, [(a, 27), (a + 3 * sin(i), 27 + (L - 27) * .5), (a + 5 * sin(i * 2.3), L)], w, n, ['#020308', '#0c131f', '#1f2f40', '#3a5563'], 120 + i, shine=[(.12, .45), (.55, .9)], tail=.6, thin=1.7)
    fade(p, np.hypot((x - 134) / 158, (y - 98) / 104) ** 3 - .15, NIGHT); p.colours = 90; return p

def codieu():
    """What Khoa sees. The window is behind her and the night is over: for once the light is not a lamp. The hair is still that hair and
    the face is still that face; but there are eyes in it, and they have found what they were looking for."""
    p = Page(W, H, '#0c0a14', 110); x, y = plane(p); sun = [((.86, -.3, .12), 1.25, .25), ((-.2, .15, .95), .46)]
    DAWN = ['#0b0a16', '#171424', '#2a2033', '#46303f', '#71474a', '#a96d55', '#dda06a', '#ffdf9e']; DC = [.05, .12, .22, .36, .54, .74, .92]
    # the window, and the morning in it
    q = loop([(170, -6, 1), (272, -6, 1), (272, 122, 1), (172, 128, 1)]); m = p.mask(q); pour(p, .1 * np.exp(-((x - 170) / 60) ** 2) + .03 * noise(x.shape, 120, 3), np.ones_like(x), DAWN, DC, .012); pour(p, .42 + .62 * np.exp(-(np.hypot((x - 226) / 62, (y - 92) / 48)) ** 2) + .16 * noise(x.shape, 150, 8, 3, 3), m, DAWN, DC, .02)
    for a, b, w in (((221, -6), (222, 126), 4.5), ((168, 50), (272, 47), 3.6)): p.line([a, b], w, '#120d18', (1, 1), None, 0)
    p.line([(169, -6), (171, 130)], 5, '#120d18', (1, 1), None, 0); p.lay(loop([(160, 125, 1), (274, 119, 1), (274, 128, 1), (160, 134, 1)]), '#1c1420'); p.line([(172, 126), (272, 120)], 1.2, '#dda06a', (.6, .6), None, 0)
    HAIR = ['#04040a', '#120e1a', '#2c1d2a', '#7a4c40', '#e0a468']; SKIN = ['#0b0a16', '#1a1526', '#30263a', '#54404e', '#866264', '#be8f78', '#efc698', '#fff0c8']
    m = p.mask(loop([(66, 34), (88, 12), (116, 6), (142, 14), (158, 36), (164, 76), (172, 124), (178, 190, 1), (22, 190, 1), (38, 120), (52, 76)])); p.lay(m, HAIR[0])
    for i, (a, b, c, w) in enumerate(((70, 48, 30, 26), (78, 62, 52, 24), (150, 164, 176, 18), (146, 158, 168, 16))): lock(p, [(110 + (a - 110) * .5, 12), (a, 48), (b, 112), (c, 186)], w, 22, HAIR, 40 + i, tail=1.1, shine=[(.12, .5), (.6, .85)] if a > 110 else [(.2, .35)], thin=1.5)
    her = Dau(nu=1, nuom=.75, mahopl=.6, mahopr=.6, mattol=.8, mattor=.8, eye_left_opened_up=.7, eye_right_opened_up=.7, eyebrows_left_inner_up=1.9, eyebrows_right_inner_up=1.9, mouth_open=.08, mouth_corner_puller=.55)
    s = her.shoot((W, H), (5, 20, 7), 50, (112, 80), sun, still=.05, deep=1.0, near=.06); s['tone'] = np.where(s['part'] == 1, .62, s['tone']); look_at(s, (.2, .08, 1), .47, .24, 1.0, .3, .985); e = s['rest']; q = s['part'] == 1; pour(p, s['tone'], q, SKIN, CUTS)
    neck = 5.5 + .42 * np.abs(e[..., 0]) - .5 * np.clip(.5 - np.abs(e[..., 0]), 0, 1) * (e[..., 2] > .2); gown = s['on'] & (e[..., 1] < neck); GOWN = ['#0b0b18', '#171a2c', '#2a3046', '#4a4f62', '#8a8078', '#e6cfa0']; GC = [.08, .2, .36, .58, .84]
    pour(p, s['tone'], s['on'] & ~gown & (s['part'] == 0), SKIN, CUTS, .02); pour(p, s['tone'] * (1 + .3 * noise(x.shape, 40, 6)), gown, GOWN, GC, .025); pour(p, s['tone'] * .7, s['part'] == 2, SKIN, CUTS); pour(p, s['tone'] * (.14 + .4 * np.clip(noise(x.shape, 8, 5, 2, 8) + .2, 0, 1)), scalp(s, 7.95, 1.25), HAIR, [.1, .2, .34, .6])
    # where the thread was: only the holes are left, and the last end of it
    Q = Dau(nu=1, nuom=1).P
    for i, u in enumerate((-.21, -.12, -.03, .06, .15, .23)):
        for v in (6.6, 6.4): a, b = s['at'](her.P[np.argmin(np.linalg.norm((Q - [u, v, 1.5]) * [1, 1, .5], axis=1))]); p.lay(oval(a, b, .9, .8), '#5c2a34')
        if i == 4: p.line([(a, b), (a + 1, b + 7), (a - 2, b + 14), (a + .5, b + 21)], 1.2, '#b8242e', (1, .3), None, 0)
    for i, (a, b, c) in enumerate(((88, 74, 70), (84, 70, 60), (146, 157, 162))): lock(p, [(114 + (a - 114) * .5, 22), (a, 38), (b, 90), (c, 178)], 13, 14, HAIR, 60 + i, tail=.8, shine=[(.1, .45), (.6, .8)] if a > 110 else [(.15, .3)], thin=1.4)
    for i, q in enumerate(her.eyes): a, c = s['at'](q + np.array([.03, -.15, .1])); L = 21 - 6 * i; p.line([(a, c), (a - .6, c + L * .5), (a + .8, c + L)], 1.7, '#ffe9c0', (.4, .9), None, 0); p.lay(oval(a + .8, c + L, 1.5, 1.9), '#fff8e0')
    # her hand, the way one makes sure of a face in the dark: it is already nearer than she is
    g = hand({**tay.OPEN, 'index': (6, 10, 6), 'middle': (10, 14, 8), 'ring': (16, 18, 10), 'pinky': (22, 22, 12), 'thumb': (6, 12)}, (W, H), (-34, 14, 24), 82, (176, 176), False, [((.7, -.6, .3), 1.2, .3), ((-.4, 0, .9), .3)], still=.06, long=1.12); pour(p, g['tone'], g['on'], SKIN, CUTS, .02)
    fade(p, np.hypot((x - 150) / 172, (y - 84) / 112) ** 3 - .2, '#0b0a16'); p.colours = 80; p.keep = ['#b8242e']; return p


NAMES = ['matkinh', 'cotdien', 'hanhlang', 'namim', 'lam', 'bunhin', 'duoiban', 'codieu']
