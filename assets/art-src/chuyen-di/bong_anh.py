"""The pictures of the story that are meant to give one a shiver, drawn flat (bong.py). The rule for each of them: a child may
look at it, and still wants the light on afterwards. The frightful thing is a shape, a size or a thing in the wrong place."""
from math import cos, pi, radians, sin

import numpy as np

from bong import BONE, BONED, BONEDD, GLOW, HAIR, HAIRL, HAIRLL, INK, MIST, NIGHT, RED, REDD, bands, body, cloud, curl, edge, flat, grit, mask, paper_face, plane, reach, shade, soft, stare, strand
from chu import NOTE, PRINT, write
from net import S, Page, box, loop, move, oval, spin

W, H = 264, 168


def _quad(a, b, c, d): return [a, b, c, d]


def apmat():
    """She has no eyes, so she has bent down to listen: a hand behind an ear as large as a plate. What hangs in her hair are the faces of those who answered."""
    p = Page(W, H, NIGHT[0], 111); bands(p, reach(p, 150, 74, 128, 96) + .1 * cloud(p, 60, 3), NIGHT[:5], [.16, .34, .54, .78]); R = -11; sp = lambda L: spin(L, 140, 84, R)
    # hair: a wave that comes in from both sides
    body(p, loop([(-10, -10, 1), (274, -10, 1), (274, 40), (252, 64), (240, 104), (250, 140), (236, 180, 1), (196, 180, 1), (206, 130), (198, 70), (188, 20), (96, 14), (84, 60), (76, 110), (84, 180, 1), (20, 180, 1), (8, 134), (24, 96), (10, 54), (-10, 40)]), HAIR, None)
    for x, y, L, s, w, e in ((14, 20, 96, 9, 13, -7), (40, 10, 128, -10, 15, 8), (60, 20, 150, 8, 14, -7), (226, 10, 120, 10, 15, 8), (252, 16, 84, -8, 12, 7), (208, 30, 118, 8, 14, -8), (6, 0, 60, 6, 9, 6), (262, 0, 130, 9, 10, -7)): curl(p, x, y, L, s, w, e, HAIR, HAIRL if w < 14 else HAIRLL)
    # those who answered
    for x, y, k, m, t in ((25, 50, .92, 1, -14), (17, 116, 1.05, 0, 8), (239, 46, 1.0, 3, 12), (248, 108, .92, 1, -8), (221, 140, 1.12, 0, 10)): strand(p, [(x + 3, y - 44), (x - 3, y - 26), (x, y - 9 * k)], 3.4, 2.4, HAIR, HAIRL); paper_face(p, x, y, k, m, t, ('#c9c8e0', '#8f8cbb')); strand(p, [(x - 9 * k, y - 12 * k), (x, y - 8.6 * k), (x + 9 * k, y - 12 * k)], 4.4, 3.4, HAIR)
    # the coat, the neck
    body(p, loop([(84, 184, 1), (96, 152), (124, 142), (156, 142), (186, 154), (200, 184, 1)]), '#8f8cbb', '#5a5490', 8, -4, None); body(p, sp(loop([(122, 120, 1), (124, 164, 1), (160, 164, 1), (160, 120, 1)])), BONED, BONEDD, 8, -8); p.lay(p.both(p.mask(loop([(100, 184, 1), (112, 150), (142, 157), (172, 146), (186, 184, 1)])), p.mask(loop([(84, 184, 1), (96, 152), (124, 142), (156, 142), (186, 154), (200, 184, 1)]))), '#8f8cbb')
    f = body(p, sp(loop([(95, 50), (101, 20), (120, 5), (141, 1), (162, 5), (181, 20), (187, 50), (184, 84), (168, 116), (141, 133), (114, 116), (98, 84)])), BONE, BONED, 13, -9, None, 9)
    # smooth, where the eyes would be: two shallow dents, as a thumb leaves them in dough
    for x in (121, 163): p.lay(p.both(f, mask((soft(flat(p.mask(sp(oval(x, 60, 13, 8)))), 3 * S) + .34 * grit(p, 5) > .56) * 1.0)), BONED)
    p.line(sp([(139, 82), (143, 85), (147, 82)]), 1.6, BONEDD, (.5, .5), f, 0)
    # a thin smile, tacked shut with red thread, as one mends a doll
    M = lambda u: (141 + 36 * u, 107 - 15 * u * u - 1.5 * u); p.line(sp([M(u / 6) for u in range(-6, 7)]), 3.2, '#3a1238', (.4, .4), f, 0)
    for i in range(7): x, y = M((i - 3) / 3.5); p.line(sp([(x - 2, y - 5), (x + 1.6, y + 5)]), 2.4, RED, (.9, .9), f, 0)
    for x, c in ((108, '#e6b9c4'), (173, '#c79ab8')): p.lay(p.both(f, mask((soft(flat(p.mask(sp(oval(x, 84, 8, 5)))), 2 * S) + .5 * grit(p, 8) > .62) * 1.0)), c)
    # her cap, and the parting under it
    for pts, w in (([(140, 0), (112, 10), (98, 36), (92, 74), (84, 128)], 20), ([(142, 0), (172, 10), (187, 36), (196, 80), (214, 150)], 24), ([(150, 0), (176, 14), (188, 46), (186, 92), (196, 140)], 16), ([(138, 2), (120, 10), (107, 26), (102, 44)], 12), ([(144, 2), (166, 12), (178, 30), (181, 58), (176, 84)], 12)): strand(p, sp(pts), w, 3, HAIR, HAIRLL, (.2, .55))
    for pts, w in (([(132, 0), (124, 16), (112, 30), (108, 42)], 11), ([(138, 0), (136, 18), (127, 32), (126, 42)], 11), ([(144, 0), (148, 18), (143, 34), (145, 46)], 10), ([(150, 0), (160, 16), (160, 30), (165, 40)], 11)): strand(p, sp(pts), w, 2, HAIR, HAIRL, (.2, .6))
    c = body(p, sp(loop([(98, 13, 1), (101, -9), (122, -20), (160, -20), (180, -9), (184, 13, 1), (164, 4), (141, 1), (118, 4)])), BONE, BONED, 10, -4, None); p.line(sp([(98, 3), (118, -6), (141, -9), (164, -6), (184, 3)]), 4.6, RED, (1, 1), c, 0)
    # the ear, and the hand that makes it larger
    body(p, loop([(38, 184, 1), (34, 146), (44, 120), (62, 112), (78, 124), (80, 150), (84, 184, 1)]), '#a5a2cc', '#5a5490', 9, -3, None); p.line([(34, 148), (50, 154), (70, 153), (81, 147)], 2, '#5a5490', (.6, .6), None, 0)
    palm = loop([(46, 128), (41, 108), (46, 94), (58, 88), (72, 92), (80, 104), (79, 122), (68, 134), (54, 135)])
    for q, w in (([(49, 104), (41, 84), (43, 66), (51, 52)], 13), ([(57, 98), (53, 76), (57, 56), (66, 42)], 14), ([(66, 98), (66, 78), (71, 60), (79, 47)], 13), ([(74, 106), (78, 90), (83, 78), (90, 68)], 12)): strand(p, q, w + 2.6, 8.4, INK); strand(p, q, w, 6, BONE); shade(p, strand(p, q, .1, .1, BONE), BONED)
    body(p, palm, BONE, BONED, 9, -3, None, 5); p.line([(52, 112), (61, 106), (72, 108)], 1.5, BONED, (.4, .4), None, 0)
    e = body(p, loop([(103, 88), (90, 84), (79, 70), (76, 52), (84, 40), (97, 42), (106, 56), (108, 74)]), BONE, BONED, 6, -4, None, 3); p.lay(p.mask(loop([(100, 78), (91, 74), (85, 64), (84, 54), (90, 49), (98, 54), (101, 64)])), BONEDD, e); p.lay(p.mask(loop([(99, 74), (92, 70), (89, 61), (93, 56), (99, 62)])), '#3a2a5c', e)
    strand(p, sp([(118, 8), (104, 26), (98, 44)]), 9, 3, HAIR, HAIRLL, (.2, .7)); return p


def hanhlang():
    """A lamp hangs in the corridor and there is nobody. On the carpet lies the shadow of somebody, and its cap reaches as far as this door."""
    p = Page(W, H, NIGHT[0], 9); cx, cy, r = 132, 84, 78; hole = p.mask(oval(cx, cy, r, r, n=90)); vx, vy = 138, 70; q = lambda x, y, t: (vx + (x - vx) * t, vy + (y - vy) * t); far = .17; L = reach(p, 139, 62, 74, 60, 1.25)
    WALL = ['#141030', '#221a48', '#3a2658', '#66365c', '#a8544e', '#e8994e']; CUT = [.17, .29, .43, .6, .78]; TL, TR, BL, BR = (30, -26), (238, -26), (30, 178), (238, 178)
    bands(p, L * .8, ['#100d28', '#191440', '#2c1f50', '#4e2c56', '#8a4650'], CUT[:4], clip=hole); bands(p, L, WALL, CUT, _quad(TL, q(*TL, far), q(*BL, far), BL), clip=hole); bands(p, L * .9, WALL, CUT, _quad(TR, q(*TR, far), q(*BR, far), BR), clip=hole)
    for x0, y in ((30, 1), (238, 1)):                                                     # a rail along both walls
        for h0 in (108, 116): p.lay([q(x0, h0, 1), q(x0, h0, far), q(x0, h0 + 3, far), q(x0, h0 + 3, 1)], '#120e2c', hole)
    bands(p, L * .8, ['#120d26', '#1d1436', '#321e40', '#5c3044', '#96503e'], CUT[:4], _quad(BL, q(*BL, far), q(*BR, far), BR), clip=hole); rug = p.mask(_quad(q(82, 178, 1), q(82, 178, far), q(186, 178, far), q(186, 178, 1))); bands(p, L, ['#2a0e2c', '#4a1434', '#7a2038', '#b43a3c', '#e87446', '#ffb860'], [.14, .26, .42, .62, .8], rug, clip=hole)
    for x in (90, 178): p.lay(_quad(q(x - 3, 178, 1), q(x - 3, 178, far), q(x + 3, 178, far), q(x + 3, 178, 1)), '#d08a3c', p.both(hole, mask((L > .2) * 1.0))); p.lay(_quad(q(x - 3, 178, 1), q(x - 3, 178, .5), q(x + 3, 178, .5), q(x + 3, 178, 1)), '#6a3040', p.both(hole, mask((L <= .2) * 1.0)))
    end = p.mask(_quad(q(*TL, far), q(*TR, far), q(*BR, far), q(*BL, far))); bands(p, L, ['#a8544e', '#e8994e', '#ffd27e'], [.62, .8], end, clip=hole)
    # doors, all alike, each with its own small hole, and there is light behind every one of them
    DOOR = ['#0c1a30', '#123048', '#1c4c5c', '#2f7470', '#7aa878']
    for s, X in ((0, 30), (1, 238)):
        for i, (a, b) in enumerate(((.93, .66), (.5, .385), (.31, .25))):
            d = _quad(q(X, 22, a), q(X, 22, b), q(X, 178, b), q(X, 178, a)); w = _quad(q(X, 14, a + .035), q(X, 14, b - .02), q(X, 178, b - .02), q(X, 178, a + .035)); p.lay(w, '#0e0a24', hole); bands(p, L * 1.05, DOOR, [.16, .3, .5, .75], d, clip=hole); m = (a + b) / 2; x, y = q(X, 62, m)
            for u, v in ((36, 84), (96, 160)): p.lay(_quad(q(X, u, a - (a - b) * .2), q(X, u, b + (a - b) * .2), q(X, v, b + (a - b) * .2), q(X, v, a - (a - b) * .2)), '#0c1430', p.both(hole, mask((L < .75) * 1.0)))
            k = 2.9 * m + .5; p.lay(oval(x, y, k * .8 + .7, k + .8), '#0e0a24', hole); p.lay(oval(x, y, k * .62, k), '#ffd27e', hole); u, v = q(X, 100, b + (a - b) * .14); p.lay(oval(u, v, k * .6, k * .7), '#e8994e', hole)
    # nobody; and the shadow of nobody
    # a man with a cap: his feet by the lamp, his head all but at the door
    sh = p.mask([(134.4, 96), (137.4, 96), (137.2, 109), (131.4, 109)], [(139.6, 96), (142.6, 96), (145.4, 109), (139.8, 109)], loop([(131, 107, 1), (146, 107, 1), (149, 116), (154, 123), (149, 127.6), (143, 129, 1), (133, 129, 1), (127, 127.6), (122, 123), (128, 116)]),
                loop([(133.6, 127, 1), (142.6, 127, 1), (143, 131), (133, 131)]), oval(138, 135.4, 11.4, 6), loop([(120, 137.6), (138, 135.4), (157, 137.6), (153, 140.4), (138, 140), (124, 140.4)]), loop([(125, 138), (138, 137), (151, 138), (156, 143), (149, 147), (138, 147.8), (127, 147), (120, 143)]))
    for s in (-1, 1): p.line([(138.2 + s * 13.4, 122), (138.2 + s * 15.4, 114), (138.2 + s * 11.6, 104.6)], 4, '#1a0a26', (1, .7), hole, 0)
    p.lay(sh, '#1a0a26', hole)
    p.line([(139, 36), (138.6, 50)], 1.5, '#2a1638', (1, 1), hole, 0); p.lay(oval(139, 62, 15, 15), '#ffd27e', hole); p.lay(loop([(132, 54), (134, 50), (144, 50), (146, 54), (147, 70), (131, 70)]), '#5a2a34', hole); p.lay(loop([(134, 56), (144, 56), (145, 68), (133, 68)]), '#fff6cc', hole); p.line([(139, 55), (139, 69)], 1.2, '#5a2a34', (1, 1), hole, 0)
    ring = p.less(p.mask(oval(cx, cy, r + 5, r + 5, n=90)), hole); p.lay(ring, '#2a2350'); p.lay(p.both(ring, p.less(p.mask(oval(cx, cy, r + 5, r + 5, n=90)), p.mask(oval(cx + 2, cy + 2.4, r + 5, r + 5, n=90)))), '#6a62a4'); p.lay(p.both(hole, p.less(p.mask(oval(cx, cy, r + 9, r + 9)), p.mask(oval(cx + 2.4, cy + 3, r, r, n=90)))), '#0b0a1a'); return p


def _biscuit(p, x, y, r):
    m = p.less(p.mask(oval(x, y, r, r)), p.mask(oval(x + r * .8, y - r * .75, r * .52, r * .52), oval(x + r * .15, y - r * 1.05, r * .4, r * .4), oval(x + r * 1.15, y - r * .1, r * .34, r * .34))); p.lay(p.slid(m, .9, 1.1), INK); p.lay(m, '#eebb6c'); shade(p, m, '#b8743e', 2.4, 2.4, 1.6)
    for a, b in ((-.45, -.2), (-.1, .45), (.4, .4), (-.55, .4), (0, -.2)): p.lay(oval(x + a * r, y + b * r, 1, 1), '#7a3f2c', m)


def duoiban():
    """The torch finds a child. What it does not find is how much hair comes down round her, or that the ends of it are already feeling their way."""
    p = Page(W, H, NIGHT[0], 106); L = reach(p, 138, 106, 82, 60, 2.6) + .1 * cloud(p, 40, 4); EARTH = ['#0d0b20', '#1a1534', '#33234a', '#5e3a50', '#96604f', '#c98e5c']
    bands(p, L, EARTH, [.1, .26, .48, .72, .93], rough=.07); bands(p, L * .92, ['#0b0919', '#151029', '#281a3a', '#4c2c40', '#7c4a42', '#b0774c'], [.1, .26, .48, .72, .9], loop([(-6, 176, 1), (-6, 138), (60, 134), (140, 137), (210, 133), (270, 138), (270, 176, 1)]), rough=.07)
    # the boards; through every gap of them it comes down
    p.lay(box(-4, -4, 272, 31), '#0b0919'); X = (-8, 27, 66, 101, 142, 183, 219, 262)
    for i, (a, b) in enumerate(zip(X, X[1:])): bands(p, reach(p, 140, 34, 96, 26), ['#17122e', '#2a1d40', '#4c3048', '#7a4c4c'], [.2, .5, .8], box(a + 1.6, -4, b - a - 3.2, 28)); p.line([(a + 6, 8 + i % 3 * 3), (b - 8, 9 + i % 2 * 4)], 1, '#0f0b22', (.2, .2), None)
    p.lay(box(-4, 24, 272, 4), '#0b0919')
    # far back somebody else is awake
    paper_face(p, 54, 92, 1.05, 0, -10, ('#6d69a4', '#443e7c'), ink='#151030')
    for x, L_, s, w, e in ((26, 96, 7, 12, 6), (40, 60, -5, 7, -5), (22, 128, -8, 10, -7), (74, 88, 5, 9, 6), (62, 42, -4, 6, 4), (222, 122, 8, 13, -8), (214, 74, -6, 8, -6), (240, 96, 7, 9, 6), (258, 134, -7, 14, -8), (184, 32, 4, 6, -4), (102, 26, -3, 5, 4)): curl(p, x, 20, L_, s, w, e, HAIR, HAIRL)
    # she
    p.lay(oval(144, 153, 48, 6), '#1a1030'); G, GD, SK, SKD = '#58b26a', '#2c6a58', '#f8cfa4', '#d08c74'
    body(p, loop([(112, 152, 1), (113, 126), (124, 112), (146, 107), (168, 112), (178, 126), (180, 152, 1)]), G, GD, 7, 4, None, 4, 1.9); body(p, loop([(122, 154, 1), (120, 134), (132, 124), (146, 130), (148, 154, 1)]), '#4a6fb4', '#2c3f80', 6, 4, None, 3, 1.9); body(p, loop([(150, 154, 1), (152, 130), (166, 124), (178, 134), (178, 154, 1)]), '#4a6fb4', '#2c3f80', 6, 4, None, 3, 1.9)
    for x in (124, 155): body(p, loop([(x - 6, 156), (x - 5, 150), (x + 7, 148), (x + 14, 152), (x + 13, 157)]), '#7a3f3a', '#4a2438', 3, 2, None, 2, 1.6)
    h = body(p, loop([(112, 98), (109, 66), (122, 46), (146, 40), (170, 46), (183, 66), (180, 98), (172, 104), (120, 104)]), '#3a2440', '#1e1430', 8, 5, None, 5, 2.0); f = body(p, loop([(120, 80), (123, 66), (146, 60), (169, 66), (172, 80), (168, 98), (146, 108), (124, 98)]), SK, SKD, 6, 4, None, 4, 1.6)
    p.lay(loop([(117, 84, 1), (118, 62), (146, 52), (174, 62), (175, 84, 1), (168, 70), (160, 72), (152, 69), (144, 73), (134, 69), (126, 73)]), '#3a2440'); p.line([(124, 58), (138, 49), (154, 48)], 2.4, '#74507a', (.2, .2), None, 0)
    for x in (134, 158): p.lay(oval(x, 85, 7.2, 8.2), INK); p.lay(oval(x, 85, 6, 7), '#ffffff'); p.lay(oval(x - 1.6, 86, 3.6, 4.4), INK); p.lay(oval(x - 2.6, 84, 1.3, 1.6), '#ffffff'); p.line([(x - 6 + (x > 146) * 3, 74.6 - (x < 146) * -1.4), (x + 3 + (x > 146) * 3, 74.6 + (x > 146) * 1.4 - 1.4 * (x < 146))], 1.9, '#3a2440', (.5, .5), None, 0)
    p.line([(140, 99), (143, 97), (146, 99), (149, 97), (152, 99)], 1.7, '#7a2f3c', (.8, .8), None, 0); p.lay(oval(126, 95, 3.4, 2), '#ee8f78', f); p.lay(oval(166, 95, 3.4, 2), '#d8705e', f)
    body(p, loop([(118, 118), (102, 122), (92, 116), (90, 124), (100, 134), (118, 134), (128, 126)]), G, GD, 3, 5, None, 3, 1.8); _biscuit(p, 85, 104, 11.4); body(p, loop([(84, 114), (90, 109), (98, 113), (99, 121), (91, 125), (84, 121)]), SK, SKD, 3, 3, None, 2, 1.5); p.line([(84, 115.6), (89, 116)], 1.3, SKD, (.6, .6), None, 0)
    for x, y in ((76, 140), (84, 146), (96, 143), (70, 149), (102, 149)): p.lay(oval(x, y, 1.4, 1), '#e0a860')
    # one lock has found her shoulder; she has not noticed
    strand(p, [(204, 20), (212, 58), (198, 92), (206, 112), (194, 121), (182, 116), (176, 112), (179, 107)], 10, 2.2, HAIR, HAIRLL); p.colours = 84; return p


def _hung(p, x, y, k, tone, dark=None, clip=None):
    """Somebody a long way off, rolled up in hair like a bat, asleep upside down."""
    q = lambda L: [(x + a * k, y + b * k, *c) for a, b, *c in L]; p.lay(q([(-1.6, -14), (1.6, -14), (2, 6), (-2, 6)]), tone, clip); m = p.mask(loop(q([(-3, 2), (3, 2), (8, 14), (8, 30), (4, 40), (-4, 40), (-8, 30), (-8, 14)])), oval(x, y + 44 * k, 5.6 * k, 6 * k)); p.lay(m, tone, clip)
    if dark: shade(p, m, dark, 3 * k, 0, 2 * k, clip=clip)


def cotdien():
    """The bus drives itself down a row of poles. On every pole somebody hangs asleep, wrapped up like a bat; only on the first there is a colour, and one knows that tie."""
    p = Page(W, H, '#0b0a1a', 101); x, y = plane(p); glass = p.mask(loop([(12, 14), (22, 7), (132, 5), (242, 7), (252, 14), (256, 118), (248, 127), (132, 129), (16, 127), (8, 118)])); f = reach(p, 96, 84, 150, 78, 1.5) + .13 * cloud(p, 70, 5, .5); bands(p, f, MIST[:6], [.2, .38, .56, .74, .92], glass, .05)
    # hills of mist, the road
    for i, (h0, a, c) in enumerate(((84, 9, '#4a7c80'), (94, 7, '#2f5f6c'))): p.lay(loop([(0, 180, 1), *[(q * 30 - 10, h0 + a * sin(q * 1.7 + i * 2)) for q in range(11)], (290, 180, 1)]), c, glass)
    road = p.mask([(90, 88), (102, 88), (214, 132), (-34, 132)]); bands(p, reach(p, 96, 88, 90, 30, 1.2), ['#101a30', '#182c42', '#26465a', '#437078'], [.24, .46, .74], road, .05, glass)
    for a, b in ((.04, .1), (.17, .28), (.4, .6), (.78, 1.1)): p.lay([(96 - 6 * a, 88 + 42 * a), (96.8 + 2 * a, 88 + 42 * a), (96.8 + 2 * b - 2, 88 + 42 * b), (96 - 6 * b - 2, 88 + 42 * b)], '#c8d8b8', glass)
    # pole after pole, each with its sleeper
    for x0, top, foot, k, c, d in ((112, 62, 90, .24, '#6f9f9c', None), (80, 60, 90, .26, '#6f9f9c', None), (124, 50, 93, .36, '#4f8488', None), (62, 46, 94, .42, '#47797f', None), (34, 28, 104, .74, '#25495c', '#1a3448')):
        w = 7 * k; p.lay([(x0 - w * .4, top), (x0 + w * .4, top), (x0 + w * .5, foot), (x0 - w * .5, foot)], c, glass); s = 1 if x0 < 96 else -1; p.lay(box(min(x0 - 5 * k, x0 + s * 26 * k), top + 4 * k, 31 * k, 4 * k), c, glass); _hung(p, x0 + s * 19 * k, top + 15 * k, k, c, d, glass)
    for pts in ([(-4, 24), (30, 36), (58, 48)], [(58, 48), (70, 57), (80, 61)], [(262, 10), (190, 34), (124, 52)]): p.line(pts, 1.1, '#1a3448', (1, .6), glass, 0)
    # the first one
    p.lay([(224, 0), (240, 0), (243, 132), (220, 132)], '#101a30', glass); p.lay([(224, 0), (227, 0), (224, 132), (220, 132)], '#2f5f6c', glass); p.lay(box(150, 14, 100, 8), '#101a30', glass); p.lay(box(150, 14, 100, 1.8), '#2f5f6c', glass)
    q = lambda L: spin([(188 + a * .96, 13 + b * .93, *c) for a, b, *c in L], 188, 13, 3); COAT, COATD = '#34487c', '#1c2650'
    for s in (-1, 1): body(p, q(loop([(s * 13, 58), (s * 19, 64), (s * 19, 80), (s * 15, 92), (s * 9, 91), (s * 10, 76)])), COAT, COATD, 4, 0, '#6d8cb4', 2, 0, glass); body(p, q(loop([(s * 15, 91), (s * 17, 97), (s * 13, 101), (s * 9, 97), (s * 9, 91)])), BONE, BONED, 2, 1, None, 1.5, 0, glass)
    body(p, q(loop([(-9, 6), (9, 6), (14, 34), (17, 58), (10, 68), (-10, 68), (-17, 58), (-14, 34)])), COAT, COATD, 8, 0, '#6d8cb4', 4, 0, glass)
    for i, (a, b, c) in enumerate(((2, -7, 5), (10, -10, 9), (19, -13, 12), (28, -14, 14), (37, -15, 16))): strand(p, q([(b - 3, a + 3 * (i % 2)), (0, a + 7), (c + 3, a + 1 + 4 * ((i + 1) % 2))]), 7, 5, HAIR, HAIRLL, (.2, .6), glass)
    hd = body(p, q(loop([(-11, 72), (-6, 65), (6, 65), (11, 72), (11, 82), (6, 91), (-6, 91), (-11, 82)])), BONE, BONED, 5, 2, None, 3, 0, glass); p.lay(q(loop([(-12, 81), (-6, 84), (0, 82), (7, 85), (12, 81), (10, 92), (4, 96), (1, 92), (-4, 97), (-7, 91)])), '#231a38', glass)
    for s in (-1, 1): p.line(q([(s * 8, 77), (s * 5.4, 75.4), (s * 2.8, 77)]), 1.5, INK, (.7, .7), glass, 0)                # his eyes are shut. So far
    p.line(q([(-2.4, 69.6), (2.4, 69.6)]), 1.3, INK, (.7, .7), glass, 0)
    p.lay(q(loop([(-3, 57, 1), (3, 57, 1), (4, 62), (9, 66), (17, 78), (19, 96), (15, 104, 1), (11, 97), (10, 82), (3, 69), (-1, 63)])), RED, glass); p.line(q([(12, 74), (16, 84), (16, 97)]), 1.5, REDD, (.3, .6), glass, 0)
    c = q([(-13, 109)])[0]; p.line([(c[0] - 6, c[1] - 3), (c[0] - 5, c[1] - 9), (c[0] + 5, c[1] - 9), (c[0] + 6, c[1] - 3)], 1.8, '#1a1030', (1, 1), glass, 0); body(p, spin(box(c[0] - 13, c[1] - 4, 26, 17), *c, -4), '#7a3f3a', '#4a2438', 6, 3, '#a8644a', 3, 0, glass); p.lay(box(c[0] - 2, c[1] - 3, 4, 3.4), '#f4b45a', glass)
    for a, L_, s, w, e in ((158, 34, 4, 6, 5), (166, 52, -5, 7, -5), (212, 44, 4, 7, 5), (206, 26, 3, 5, -4), (246, 70, -5, 9, -6)): curl(p, a, 18, L_, s, w, e, HAIR, HAIRL, glass)
    for i in range(26): a, b = p.r.random() * 250 + 6, p.r.random() * 112 + 6; p.line([(a, b), (a - 2.6, b + 9)], .9, '#9cc4b4' if i % 3 else '#d6e8cc', (.2, .8), glass, 0)
    # inside: the wheel, which nobody holds
    p.lay(p.less(p.mask(box(-2, 120, 270, 50)), glass), '#0b0a1a'); edge(p, p.mask(loop([(-10, 132, 1), (60, 135), (132, 136), (204, 135), (274, 132, 1), (274, 180, 1), (-10, 180, 1)])), '#2f5f6c', 0, 1.3); w = lambda k: [(72 + k * cos(radians(a)), 178 + k * sin(radians(a)) * .92) for a in range(180, 361, 9)]
    p.line(w(40), 7.4, '#1c1838', (1, 1), None, 0); p.line(w(42.4)[2:15], 1.5, '#5a8f90', (.2, .2), None, 0); p.line([(72, 178), (50, 150)], 5, '#1c1838', (1, 1), None, 0); p.line([(72, 178), (99, 156)], 5, '#1c1838', (1, 1), None, 0)
    for a, c in ((176, RED), (190, '#4c4488'), (204, '#4c4488')): p.lay(oval(a, 150, 3, 3), c)
    p.colours = 64; return p


def matkinh():
    """At the window, the wrong way up, with both eyes open now. He still has his case."""
    p = Page(W, H, '#0b0a1a', 102); glass = p.mask(loop([(9, 14), (18, 6), (132, 4), (246, 6), (255, 14), (257, 140), (248, 150), (132, 152), (16, 150), (7, 140)])); bands(p, reach(p, 128, 84, 130, 84, 1.6) + .13 * cloud(p, 60, 8, .5), MIST[:5], [.26, .48, .7, .95], glass, .05)
    q = lambda L: spin([(a, b, *c) for a, b, *c in L], 138, 20, -5); COAT, COATD = '#34487c', '#1c2650'
    for x, L_, s, w, e in ((20, 74, 6, 9, 6), (100, 40, -5, 8, -5), (214, 96, 8, 12, 7), (236, 128, -8, 13, -8), (196, 46, 5, 8, 5), (250, 70, 5, 8, -5)): curl(p, x, 0, L_, s, w, e, HAIR, HAIRL, glass)
    # his arm, and what he would not leave behind
    body(p, loop([(36, -10, 1), (74, -10, 1), (72, 30), (69, 62), (47, 62), (42, 30)]), COAT, COATD, 7, 0, '#6d8cb4', 4, 0, glass); body(p, loop([(47, 60), (70, 60), (69, 69), (48, 69)]), '#e9e6ee', BONED, 4, 2, None, 2, 0, glass)
    k = p.less(p.mask(loop([(36, 94), (37, 80), (46, 76), (72, 76), (81, 80), (82, 94)])), p.mask(loop([(41, 95), (42, 85), (48, 81), (70, 81), (76, 85), (77, 95)]))); p.lay(k, '#2a1838', glass); h = body(p, loop([(46, 68), (71, 68), (75, 78), (72, 88), (59, 91), (46, 88), (43, 78)]), BONE, BONED, 6, 4, None, 3, 0, glass)
    for x in (52, 59, 66): p.line([(x, 77), (x - .4, 89)], 1.5, BONEDD, (.3, .8), glass, 0)
    c = body(p, spin(box(20, 93, 78, 50), 59, 93, 3), '#8a4540', '#4a2040', 12, 6, '#c0705a', 5, 0, glass); p.line(spin([(20, 110), (98, 110)], 59, 93, 3), 1.8, '#4a2040', (1, 1), c, 0)
    for x in (38, 80): p.lay(spin(box(x - 3.4, 105, 7, 9), 59, 93, 3), '#f4b45a', c)
    # he hangs from above by the hair, like a puppet that has been put away
    body(p, q(loop([(92, -20, 1), (184, -20, 1), (180, 2), (160, 14), (118, 14), (96, 2)])), COAT, COATD, 12, 0, '#6d8cb4', 5, 0, glass); body(p, q(loop([(122, 4), (156, 4), (152, 28), (126, 28)])), BONED, BONEDD, 8, 0, None, 4, 0, glass)
    f = body(p, q(loop([(118, 30), (128, 21), (150, 21), (160, 30), (172, 58), (176, 86), (164, 108), (139, 114), (114, 108), (102, 86), (106, 58)])), '#c3c9e0', '#7f86b4', 14, -8, None, 8, 0, glass)
    for s in (-1, 1): p.lay(p.both(f, p.mask(q(oval(139 + s * 37, 78, 6, 9)))), '#7f86b4')
    for x in (120, 158): stare(p, *q([(x, 80)])[0], 14.4, (.1, -.05), .21, white='#fffbe8', dark='#c9c4dc', ring='#4a4a80', clip=f); p.line(q([(x - 11, 101 - (x > 139) * 2), (x, 104), (x + 11, 99 + (x > 139) * 2)]), 2.6, '#2a1838', (.4, .4), f, 0)
    p.line(q([(135, 63), (139, 59), (143, 63)]), 2, '#6a6ca0', (.5, .5), f, 0); m = p.mask(q(oval(134, 43, 7.4, 6.4))); p.lay(m, '#2a1838', f); p.lay(p.both(m, p.mask(q(oval(134, 38, 6, 3)))), '#7a2c50', f)
    p.lay(p.both(p.mask(q(loop([(100, 96), (112, 101), (124, 105), (139, 106), (154, 105), (168, 100), (178, 94), (176, 112), (168, 122), (163, 117), (157, 130), (150, 121), (142, 134), (134, 121), (125, 131), (119, 118), (108, 124), (103, 112)]))), glass), '#231a38'); p.line(q([(118, 113), (132, 117), (150, 116)]), 2.2, '#5c4a7c', (.2, .2), glass, 0)
    # the tie lies over one eye
    T = q(loop([(132, 12, 1), (147, 12, 1), (149, 22), (161, 40), (173, 62), (178, 90), (175, 122), (166, 138, 1), (156, 124), (157, 92), (153, 66), (146, 46), (133, 24)])); m = body(p, T, RED, REDD, 6, 0, None, 3, 0, glass)
    for a in (34, 52, 72, 94, 116): p.line(q([(136 + (a - 34) * .24, a + 5), (170 + (a - 34) * .1, a - 7)]), 2.2, '#ff8a72', (1, 1), m, 0)
    for pts, w in (([(92, -6), (108, 10), (140, 16), (176, 6), (194, -8)], 9), ([(104, -8), (122, 20), (150, 24), (170, 14), (180, -8)], 7), ([(180, -6), (190, 30), (184, 60), (192, 92), (186, 116)], 8), ([(98, -6), (92, 30), (99, 62), (92, 88)], 7)): strand(p, q(pts), w, 3, HAIR, HAIRLL, (.2, .6), glass)
    # rain on the glass; the light of the bus lies on it
    for i in range(20):
        a, b = p.r.random() * 246 + 9, p.r.random() * 120 + 10; n = 5 + p.r.random() * 12
        if 96 < a < 182 and b < 118: continue
        p.line([(a, b), (a - .6, b + n)], 1.0, '#9cc4b4', (.1, .9), glass, 0); p.lay(oval(a - .6, b + n, 1.2, 1.7), '#d6e8cc', glass)
    out = p.less(p.mask(box(-2, -2, 270, 172)), glass); p.lay(out, '#0b0a1a'); p.lay(p.both(p.less(p.slid(glass, 0, 1.6), glass), out), '#5a8f90'); p.lay(p.both(p.less(p.slid(glass, 1.4, 0), glass), out), '#2f5f6c')
    p.colours = 64; return p


def _eye(k):
    """k 0: it is still half asleep and looks for the hole. k 1: it has found it."""
    p = Page(W, H, '#0b0a1a', 60 + k); cx, cy = 132, 84; bands(p, reach(p, cx, cy, 150, 96, 2.4), ['#0b0a1a', '#17122e', '#261d4c', '#3a2c6c'], [.2, .45, .72])
    up, lo = ((6, 40), (72, 58))[k]; o = p.mask(loop([(6, 88 - 2 * k, 1), (44, 88 - up * .8), (92, 86 - up * 1.0 - (8 if k else 10)), (cx, 84 - up - (10 if k else 12)), (176, 86 - up - 8), (222, 88 - up * .78), (260, 86, 1), (214, 86 + lo * .82), (168, 86 + lo * 1.0), (cx, 86 + lo * 1.06), (92, 86 + lo * .98), (46, 88 + lo * .8)]))
    for d, c in ((11, '#17122e'), (6, '#0b0a1a')): p.lay(mask((soft(flat(o), d * S * .8) > .06) * 1.0), c)
    p.lay(o, '#f6f0d2'); shade(p, o, '#c9b8d0', 0, -17, 6, rough=.3); shade(p, o, '#8f7fb4', 0, -8, 4, rough=.3)
    x, y, r = ((104, 98, 41), (cx, 84, 38))[k]; i = p.mask(oval(x, y, r, r)); p.lay(p.mask(oval(x, y, r + 3.4, r + 3.4)), '#3a1238', o); X, Y = plane(p); d = np.hypot(X - x, Y - y) / r; a = np.arctan2(Y - y, X - x)
    bands(p, 1.1 - d + .1 * np.sin(a * 11 + 1) + .05 * np.sin(a * 23), ['#7a2038', '#c8503a', '#f0903e', '#ffc85a', '#fff0a0'], [.2, .36, .56, .74], i, .09, o); R = (23, 9)[k]; p.lay(p.both(i, mask((d * r < R + 2.2 * np.sin(a * 11 + 1) * (1 if k else .8)) * 1.0)), INK, o)
    # what it sees: a small lit hole, and somebody in it
    u, v, w = (x - r * .42, y - r * .42, 8.4); p.lay(oval(u, v, w, w), '#ffffff', o); p.lay(p.mask(oval(u, v + 1.2, 2.5, 2.8), loop([(u - 5, v + 8.4, 1), (u - 3.6, v + 4.6), (u, v + 3.4), (u + 3.6, v + 4.6), (u + 5, v + 8.4, 1)])), '#5a3a6c', p.both(o, p.mask(oval(u, v, w, w)))); p.lay(oval(x + r * .46, y + r * .5, 3.2, 3.2), '#fff6d8', o)
    p.lay(p.both(o, p.less(o, p.slid(o, 0, 2.6))), '#0b0a1a')
    # three or four lashes, and the fold over the lid
    T = 84 - up; L = [(60, T + 2, 46, T - 14), (96, T - 9, 88, T - 27), (cx, T - 12, cx + 1, T - 31), (170, T - 8, 178, T - 26), (206, T + 3, 220, T - 13)] if not k else [(52, 24, 38, 8), (212, 24, 226, 8)]
    for a0, b0, a1, b1 in L: p.lay(loop([(a0 - 4.4, b0 + 3, 1), ((a0 + a1) / 2 - 2, (b0 + b1) / 2), (a1, b1, 1), ((a0 + a1) / 2 + 2.6, (b0 + b1) / 2 + 1), (a0 + 4.4, b0 + 3, 1)]), '#0b0a1a')
    if not k: p.line([(20, 58), (74, 26), (132, 16), (190, 24), (246, 54)], 3.4, '#17122e', (.1, .1), None, 0)
    return p


def mat2(): return _eye(0)
def mat3(): return _eye(1)


def _flower(p, x, y, k, turn=0, tone='#f6f2e4', clip=None):
    for i in range(5): a = radians(turn + i * 72); p.lay(oval(x + cos(a) * 2.5 * k, y + sin(a) * 2.5 * k, 2.2 * k, 1.5 * k, turn + i * 72), tone, clip)
    p.lay(oval(x, y, 1.2 * k, 1.2 * k), '#f4b45a', clip)


def namim():
    """In bed, looking down over one's own feet. Under the door is light, and in the light stand two shoes."""
    p = Page(W, H, NIGHT[0], 33); A, B, C, D = (62, 14), (204, 10), (206, 112), (60, 114); L = reach(p, 134, 116, 88, 74, 1.5)
    bands(p, L, ['#0d0b20', '#161335', '#221c4c', '#33295f'], [.18, .38, .62]); bands(p, L, ['#0b0a1c', '#14112e', '#1e1943'], [.12, .3], _quad((-4, -30), (268, -34), B, A)); bands(p, L, ['#0d0b22', '#191538', '#271f52', '#3a2c62'], [.12, .28, .5], _quad((-4, -30), A, D, (-4, 176))); bands(p, L, ['#0b0a1e', '#151130', '#211a48', '#322658'], [.12, .28, .5], _quad((268, -34), (268, 176), C, B))
    wall = p.mask(_quad(A, B, C, D))
    for x in range(66, 206, 14): p.lay(_quad((x, 8), (x + 6, 8), (x + 6, 116), (x, 116)), '#2c2456', p.both(wall, mask((L > .3) * 1.0)))
    bands(p, L * 1.0, ['#0d0a1e', '#1a1230', '#2c1b40', '#4a2a48'], [.16, .34, .56], _quad(D, C, (276, 180), (-12, 180)))
    # the light from under the door, and what stands in it
    x, y = plane(p); t = np.clip((y - 113) / 44, 0, 2); wide = 21 + 40 * t; beam = (y > 113) & (np.abs(x - 134) < wide); bands(p, 1.05 - .62 * t, ['#7a3f42', '#c8703e', '#f4b45a', '#ffe6a2'], [.5, .68, .86], mask(beam * 1.0), .12)
    for s in (-1, 1): p.lay(mask((beam & (np.abs(x - 134 - s * (8 + 16 * t)) < 4.6 + 5.4 * t)) * 1.0), '#1a1030')
    d = p.mask([(112, 32), (155, 31), (156, 113), (112, 113)]); p.lay(p.mask([(107, 27), (160, 26), (161, 113), (107, 113)]), '#120f2a'); bands(p, L, ['#123048', '#1c4c5c', '#2f6a6d'], [.34, .66], d)
    for a, b, c, e in ((118, 40, 14, 28), (136, 40, 14, 28), (118, 76, 14, 30), (136, 76, 14, 30)): p.lay(box(a, b, c, e), '#0e2238'); p.lay(box(a, b + e - 1.4, c, 1.4), '#3f8080')
    p.lay(box(112, 110.6, 44, 3), '#ffe6a2'); p.lay(p.mask([(154.6, 31), (157, 31), (158, 113), (155.6, 113)]), '#f4b45a')
    for s in (-1, 1): p.lay(loop([(134 + s * 8 - 6.4, 114, 1), (134 + s * 8 - 6, 108.6), (134 + s * 8, 106.6), (134 + s * 8 + 6, 108.6), (134 + s * 8 + 6.4, 114, 1)]), '#1a1030', p.mask(box(112, 110.6, 44, 6)))
    p.lay(oval(134, 54, 3.4, 3.4), '#120f2a'); p.lay(oval(134, 54, 2.2, 2.2), '#ffe6a2'); p.lay(oval(150, 74, 2.3, 2.3), '#f4b45a')
    # a pipe over the bed breathes out something white that smells sweet
    p.line([(30, -4), (31, 16)], 9, '#120f2a', (1, 1), None, 0); p.lay(loop([(22, 14), (40, 14), (44, 26), (18, 26)]), '#322b66'); p.lay(oval(31, 26, 13, 3.6), '#0b0a1a')
    for pts, w in (([(31, 27), (24, 46), (42, 62), (34, 84), (56, 100)], 13), ([(34, 28), (48, 44), (40, 60), (66, 74), (84, 70)], 9)): strand(p, pts, w, 2, '#4c4488'); strand(p, pts, w * .5, 1, '#7a74b4')
    for a, b, k, t0 in ((24, 52, 1.5, 10), (45, 68, 1.9, 40), (78, 62, 1.4, 0), (56, 98, 2.1, 20), (92, 86, 1.3, 50), (30, 96, 1.4, 30)): _flower(p, a, b, k, t0)
    # the blanket; it is pulled up as far as it will go
    m = p.mask(loop([(-12, 182, 1), (-12, 140), (24, 136), (58, 128), (74, 110), (84, 100), (96, 99), (106, 110), (112, 128), (126, 138), (142, 138), (156, 127), (163, 108), (173, 98), (186, 100), (196, 112), (210, 128), (240, 136), (276, 140), (276, 182, 1)])); p.lay(m, '#1c4c5c'); shade(p, m, '#123048', 0, 12, 7); edge(p, m, '#5a8f90', 0, 1.8); lit = p.both(p.less(m, p.slid(m, 0, 3)), p.mask(oval(135, 134, 48, 34))); p.lay(lit, '#f4b45a')
    for pts in ([(90, 108), (84, 130), (66, 160)], [(98, 112), (106, 138), (104, 166)], [(180, 107), (186, 130), (204, 160)], [(170, 112), (162, 138), (168, 166)], [(134, 144), (136, 170)]): p.line(pts, 2.2, '#0e2238', (.1, .5), m, 0)
    for a, b in ((40, 150), (76, 146), (120, 156), (150, 152), (196, 146), (228, 152), (16, 160), (250, 162)): p.lay(p.mask([(a - 3, b), (a, b - 3), (a + 3, b), (a, b + 3)]), '#2f6a6d', m)
    p.colours = 60; return p


def lam():
    """A photograph taken with a flash, at night. Under the peak of the cap there are two white dots, and his shadow is too large for the wall."""
    p = Page(W, H, '#1c0812', 45); bands(p, reach(p, 60, 30, 150, 110), ['#1c0812', '#2e0c1a', '#471223'], [.3, .66]); p.line([(-4, 9), (130, 13), (268, 8)], 1.8, '#7a2038', (1, 1), None, 0)
    fr = spin(box(24, 13, 214, 142), 132, 84, -2); p.lay(p.slid(p.mask(fr), 3, 4), '#0e0409'); p.lay(fr, '#ece6dc'); ph = p.mask(spin(box(32, 21, 198, 126), 132, 84, -2)); C = ['#0a1024', '#142040', '#24365c', '#3e5880', '#6b8aa6', '#a9c4c8', '#e8f0e0']
    for a, b in ((47, 9), (199, 4)): p.lay(box(a, b, 9, 18), '#c8503a'); p.lay(box(a, b, 3, 18), '#f0903e')
    L = reach(p, 132, 84, 82, 62, 2.2); bands(p, L, C[:5], [.14, .34, .58, .84], ph, .06)
    for x in range(36, 232, 13): p.lay(box(x, 0, 5, 168), C[1], p.both(ph, mask((L > .34) * 1.0))); p.lay(box(x, 0, 5, 168), C[2], p.both(ph, mask((L > .62) * 1.0)))
    bands(p, L * .7, ['#080c1c', '#101a34', '#1c2b4c'], [.24, .46], p.both(ph, p.mask([(-5, 132), (270, 128), (270, 170), (-5, 170)])), .06)
    # the wall, just where a way out should be: one seam runs round it
    p.lay(p.both(ph, p.less(p.mask(box(82, 46, 98, 90)), p.mask(box(83.8, 47.8, 94.4, 90)))), C[0])
    # his shadow has moved a little further than he has
    cap = [loop([(104, 66, 1), (99, 56), (108, 48), (131, 45), (155, 48), (165, 56), (159, 66, 1), (131, 61)]), loop([(103, 65), (131, 60), (160, 65), (157, 71), (131, 67), (106, 71)])]; coat = loop([(84, 176, 1), (86, 124), (94, 108), (112, 101), (124, 98), (139, 98), (151, 101), (169, 108), (177, 124), (179, 176, 1)]); face = loop([(110, 66), (131, 62), (153, 66), (152, 84), (144, 98), (131, 102), (118, 98), (111, 84)])
    s = p.mask(*[[(132 + (x - 132) * 1.24 + 14, 100 + (y - 100) * 1.24 + 3) for x, y, *_ in q] for q in (*cap, coat, face)]); p.lay(s, C[0], ph)
    p.lay(box(88, 25, 88, 20), '#0b2a24', ph); p.lay(box(90, 27, 84, 16), '#1f9a5a', ph); p.lay(box(90, 27, 84, 2), '#6fd89a', ph); write(p, 132, 41.4, 'LỐI RA', 10.4, '#f4ffe8', PRINT, 2.1, 0, True)
    b = body(p, coat, '#2f4a86', '#182650', 9, 5, '#6d8cc4', 5, 0, ph); p.lay(loop([(119, 98, 1), (131, 122, 1), (144, 98, 1)]), '#f2f0ea', ph); p.lay(loop([(128.6, 103, 1), (134, 103, 1), (135, 118), (131.4, 124, 1), (127.6, 118)]), INK, ph)
    for q in ([(118, 99), (112, 112), (131, 134)], [(145, 99), (151, 112), (131, 134)]): p.line(q, 2, '#182650', (.6, .8), b, 0)
    f = body(p, face, BONE, BONED, 7, 3, None, 4, 0, ph); p.lay(p.both(f, mask((plane(p)[1] + 3 * grit(p) < 82) * 1.0)), '#6f73a4'); p.lay(p.both(f, mask((plane(p)[1] + 2 * grit(p) < 75) * 1.0)), '#2a2a56')
    for x in (121.6, 141): p.lay(oval(x, 78.6, 3.5, 3.5), '#fffde8', ph)
    p.line([(131.6, 84), (134, 89), (130.6, 90)], 1.6, BONEDD, (.5, .5), f, 0); p.line([(122, 93), (131, 95.4), (141, 93)], 1.8, '#4a2a48', (.5, .5), f, 0)
    body(p, cap[0], '#2f4a86', '#182650', 9, 4, '#6d8cc4', 4, 0, ph); p.lay(p.mask(loop([(105, 61), (131, 56.4), (158, 61), (158, 67), (131, 62.4), (105, 67)])), '#182650', ph); p.lay(cap[1], INK, ph); p.line([(108, 67), (131, 63.4), (155, 67)], 1.2, '#6d8cc4', (.2, .2), ph, 0)
    for s in (-1, 1): p.line([(131.5 + s * 2, 53.6), (131.5 + s * 8, 51.4), (131.5 + s * 15, 52.2)], 2.4, '#f4b45a', (1, .3), ph, 0); p.line([(131.5 + s * 2, 56), (131.5 + s * 9, 54.8)], 1.7, '#d47a3e', (1, .3), ph, 0)
    p.lay(oval(131.5, 54.6, 2.8, 3.1), '#ffe6a2', ph)
    # four stripes on his sleeve, five towels on his tray
    p.lay(p.slid(p.mask(loop([(66, 138), (196, 136), (190, 146), (74, 148)])), 2, 5), '#080c1c', ph); T = body(p, loop([(62, 134), (70, 131), (194, 129), (202, 132), (196, 140), (70, 143)]), '#a9c4c8', '#6b8aa6', 6, 4, '#f4f8ec', 2, 0, ph)
    for s in (-1, 1):
        a = body(p, loop([(131 + s * 40, 106), (131 + s * 52, 116), (131 + s * 54, 128), (131 + s * 46, 136), (131 + s * 36, 134), (131 + s * 34, 120)]), '#3a589a', '#182650', 5, 4, '#6d8cc4', 3, 0, ph)
        for i in range(4): p.line([(131 + s * (35 + .6 * i), 126 - i * 3.6), (131 + s * (45 + .4 * i), 129.6 - i * 3.6), (131 + s * (54 - .6 * i), 125.6 - i * 3.6)], 1.8, '#ffc85a', (1, 1), a, 0)
        body(p, loop([(131 + s * 37, 132), (131 + s * 47, 133), (131 + s * 48, 139), (131 + s * 41, 143), (131 + s * 36, 139)]), BONE, BONED, 3, 2, None, 2, 0, ph)
    for i in range(5):
        x = 95 + i * 18.2; body(p, loop([(x - 8, 134, 1), (x - 8.4, 125), (x, 121.6), (x + 8.4, 125), (x + 8, 134, 1)]), '#ffffff', '#b8cad2', 4, 2, None, 2, 0, ph); p.line([(x - 8, 128.6), (x + 8, 128)], 1.1, '#8ea6b8', (.5, .5), ph, 0)
        p.line([(x, 119), (x + 3, 114), (x - 2, 109), (x + 1, 104)], 1.8, '#a9c4c8', (.7, .05), ph)
    p.colours = 72; return p


def bunhin():
    """The last sun, low, through the window of the cockpit. The one that talks is a sack of straw with a machine in it, and somebody has put it to sleep."""
    p = Page(W, H, '#120914', 23); K = ['#241024', '#43182e', '#742a36', '#b04a38', '#e08040', '#f8b860', '#ffe6a2']; x, y = plane(p)
    bands(p, reach(p, 214, 62, 190, 84, 1.3) + .1 * cloud(p, 70, 2, .3), K[:6], [.14, .3, .46, .62, .8], rough=.06); p.lay(oval(214, 56, 21, 21), '#ffe6a2')
    for a, b, c in ((78, 30, 60), (176, 74, 70), (232, 84, 50), (30, 62, 60)): p.line([(a - c / 2, b), (a, b - 2), (a + c / 2, b + 1)], 4.6, K[3] if a > 120 else K[1], (.1, .1), p.mask(box(0, 0, W, 96)))
    p.lay(loop([(-6, 180, 1), (-6, 92), (40, 88), (96, 95), (150, 88), (206, 94), (270, 87), (270, 180, 1)]), '#2a1226')
    for q in ([(166, -6), (175, -6), (181, 104), (171, 104)], [(-6, -6), (270, -6), (270, 5), (-6, 7)], [(246, -6), (258, -6), (270, 60), (270, 110)]): p.lay(q, '#120914')
    p.lay([(-6, 108), (270, 100), (270, 180), (-6, 180)], '#170c1c'); p.line([(-6, 108), (270, 100)], 1.8, '#b04a38', (.1, 1), None, 0)
    # the wheel; its glove is tied to it
    w = lambda k, a, b: [(222 + k * cos(radians(q)), 152 - k * sin(radians(q))) for q in range(a, b, 8)]; p.line(w(40, -40, 225), 10, '#120914', (1, 1), None, 0); p.line(w(40, -40, 225), 6.4, '#4a2030', (1, 1), None, 0); p.line(w(42, 0, 120), 1.8, '#f0903e', (.2, .2), None, 0)
    J, JD, JL = '#8a4a34', '#3c1a2a', '#f0a050'
    b = body(p, loop([(10, 186, 1), (14, 134), (30, 106), (62, 90), (104, 84), (146, 90), (172, 108), (184, 140), (186, 186, 1)]), J, JD, -34, 0, JL, 12, 0)
    for q in ([(40, 116), (34, 140), (38, 170)], [(166, 118), (170, 140), (166, 170)], [(56, 100), (50, 112), (52, 124)]): p.line(q, 2.2, JD, (.2, .5), b)
    sl = body(p, loop([(146, 96), (170, 100), (196, 108), (200, 124), (188, 134), (164, 134), (146, 126)]), J, JD, -14, -10, JL, 6, 0); S0 = ('#a8602e', '#e09a44', '#ffc85a', '#ffe6a2')
    def straw(a, c, turn, wide, n, long, clip=None):
        for i in range(n): t = radians(turn + (p.r.random() - .5) * wide); l = long * (.6 + .5 * p.r.random()); a0, c0 = a + (p.r.random() - .5) * 9, c + (p.r.random() - .5) * 5; p.line([(a0, c0), (a0 + l * cos(t), c0 + l * sin(t))], 2, S0[int(p.r.random() * (2.2 if a < 80 else 4))], (1, .3), clip, 0)
    straw(194, 118, 10, 80, 12, 15); g = body(p, loop([(198, 108), (210, 104), (222, 106), (228, 114), (224, 124), (212, 128), (200, 126)]), '#4a4488', '#201c48', -7, -5, '#d47a8a', 4, 1.6)
    for i in range(3): p.line([(205 + i * 6.4, 103), (207 + i * 6.4, 115), (205 + i * 6.4, 128)], 1.8, '#ffe0a0', (1, 1), None, .2)
    # what it has for a heart: a tape, turning. The red light is awake
    h = p.mask(loop([(66, 186, 1), (68, 108), (84, 90), (106, 98), (128, 90), (144, 108), (148, 186, 1)])); p.lay(h, '#1c0c1c'); straw(84, 102, 70, 120, 14, 17, h); straw(128, 102, 110, 120, 14, 17, h); straw(106, 100, 90, 150, 12, 15, h); straw(74, 150, 20, 120, 9, 14, h); straw(140, 150, 160, 120, 9, 14, h); straw(106, 160, 90, 170, 14, 14, h)
    q = lambda L: spin(L, 106, 132, -4); m = body(p, q(box(72, 110, 70, 45)), '#5a6688', '#2c2f54', -10, 0, '#b8c0c8', 4, 1.8); p.lay(q(box(78, 115, 58, 21)), '#120e22')
    for a, k in ((92, 8), (122, 6)):
        c = q([(a, 125.6)])[0]; p.lay(oval(*c, k, k), '#7a3f3a'); p.lay(oval(*c, 3.6, 3.6), '#f1ebdc')
        for z in (20, 140, 260): p.lay(oval(c[0] + 2 * cos(radians(z)), c[1] + 2 * sin(radians(z)), .9, .9), INK)
    p.lay(q(box(77, 139, 47, 12)), '#ffe6b8'); write(p, *q([(80, 148.6)])[0], 'NHÌN TRÁI', 6.3, '#a82238', PRINT, 1.45, -4); c = q([(133, 145)])[0]; p.lay(oval(*c, 5, 5), '#5a1024'); p.lay(oval(*c, 3.4, 3.4), '#ff4a4a'); p.lay(oval(c[0] - 1, c[1] - 1, 1.2, 1.2), '#ffd0c0')
    # the head: a sack with a face sewn on, a cap and a sleeping mask
    straw(88, 82, 100, 90, 12, 14); straw(120, 82, 80, 90, 12, 14)
    f = body(p, loop([(70, 40), (76, 20), (104, 12), (133, 20), (140, 40), (138, 62), (126, 78), (104, 83), (82, 78), (72, 62)]), '#e8b46c', '#8a4a40', -22, 0, '#ffe6b0', 8, 0); X = plane(p); weave = ((X[0] + X[1] * .06) % 5 < 1) | ((X[1] - X[0] * .06) % 5 < 1); p.lay(p.both(f, mask((weave & (X[0] > 96)) * 1.0)), '#d0945a'); p.lay(p.both(f, mask((weave & (X[0] < 90)) * 1.0)), '#743a3a')
    p.line([(80, 77), (104, 82), (128, 77)], 3.4, '#5a2a2c', (1, 1), None, 0); L = [(88, 64), (96, 69), (106, 71), (116, 69.4), (125, 64)]; p.line(L, 2.2, '#3a1828', (.8, .8), f, 0)
    for a, c in ((90, 65.4), (98, 69.4), (106, 70.6), (114, 69.4), (122, 66)): p.line([(a - .6, c - 3.4), (a + .6, c + 3.4)], 1.7, '#3a1828', (1, 1), f, 0)
    k = body(p, loop([(68, 40), (78, 34), (104, 32), (132, 34), (142, 40), (138, 53), (122, 57), (105, 50), (88, 57), (73, 53)]), '#a892e0', '#5c4a98', -16, 0, '#f0dcf4', 5, 1.6)
    for a in (88, 122): p.line([(a - 8, 43), (a, 47.6), (a + 8, 43)], 2, '#2a1a4c', (.6, .6), None, 0); [p.line([(a + d, 46.4 - abs(d) * .2), (a + d * 1.36, 50 - abs(d) * .2)], 1.4, '#2a1a4c', (1, .6), None, 0) for d in (-5, 0, 5)]
    body(p, loop([(60, 30), (56, 14), (72, 0), (104, -6), (138, 0), (152, 14), (148, 30), (106, 20)]), '#7a3f3a', '#38182c', -26, 0, '#f0a050', 8, 1.6); body(p, loop([(60, 30), (82, 20), (106, 18), (130, 20), (150, 30), (142, 35), (106, 27), (68, 35)]), '#4a2030', '#241022', -20, 0, '#d47a3e', 3, 1.4)
    p.colours = 72; return p


def codieu():
    """Window 11, a little before six. She holds her hand flat at the height where his head used to be; he is taller than she is now, and looks down at it.
    Seen from across the room: no tears, nobody looks at us. Behind the hand, over the river, the landing where he once waited."""
    p = Page(W, H, '#1a2348', 113); x, y = plane(p); WALL, FLOOR = ['#141a3a', '#1a2348', '#222e58', '#2c3c68'], ['#10142e', '#182044', '#26365e', '#3c5680', '#6482a0']
    bands(p, reach(p, 142, 60, 120, 76), WALL, [.2, .42, .66], rough=.05); f = p.mask(box(-4, 128, W + 8, 50)); bands(p, reach(p, 142, 126, 92, 34, 2.2), FLOOR, [.14, .36, .62, .86], f, .08)
    for k in range(-6, 7): p.line([(142 + k * 17, 128), (142 + k * 31, 172)], 1, '#10142e', (1, 1), f, 0)
    p.lay(box(-4, 120, W + 8, 7), '#141a3a'); p.line([(-4, 128), (W + 4, 128)], 2, '#0e1230', (1, 1), None, 0)
    # the window: first light, the river, the far bank
    p.lay(box(60, 10, 164, 94), '#0e1230'); g = p.mask(box(65, 15, 154, 84)); bands(p, y / 70 + .05 * cloud(p, 50, 4, .3), ['#2c3a72', '#44538e', '#6a70a6', '#a08cae', '#dca8a0', '#f8cf9c', '#fdeac0'], [.3, .47, .62, .74, .86, .96], g, .05)
    p.lay(p.mask(loop([(50, 72, 1), (66, 68), (84, 64), (98, 66), (120, 69), (150, 69.4), (176, 67), (196, 62), (214, 64), (236, 70, 1), (236, 76, 1), (50, 76, 1)])), '#2a3468', g)
    r = p.both(p.mask(box(60, 73, 170, 30)), g); bands(p, reach(p, 146, 72, 58, 15, 1.4) + .2 * cloud(p, 34, 9, .12), ['#33457c', '#4c5e94', '#8a86ac', '#d8a8a0', '#f6cf9e'], [.3, .5, .7, .86], r, .09)
    p.lay(box(134, 72, 17, 2), '#141a3a', g)
    for u, v in ((136, 77), (148, 77)): p.lay(box(u, 73, 1.4, v - 73), '#141a3a', g)
    p.lay(box(136, 60, 1.4, 12), '#141a3a', g); p.lay(oval(136.7, 59.4, 2, 2), '#fffbe0', g)
    for a in (90, 196): p.lay(box(a, 15, 3.4, 84), '#0e1230')
    p.lay(box(65, 34, 154, 3), '#0e1230'); p.lay(box(56, 100, 172, 5), '#3c4c7c'); p.lay(box(56, 104, 172, 2.4), '#0e1230')
    # curtain 11, drawn aside
    for a, z in ((-8, 52), (230, 46)):
        m = p.mask(loop([(a, 2, 1), (a + z, 2, 1), (a + z - (3 if a < 0 else 0), 62), (a + z, 132, 1), (a, 132, 1), (a + (3 if a > 0 else 0), 62)])); p.lay(m, '#24505c')
        for i in range(6): u = a + 3 + i * z / 5.2; p.line([(u, 2), (u - 1.4, 60), (u + 1, 134)], 4.6, '#183848', (1, 1), m, 0); p.line([(u + 3.2, 2), (u + 2, 60), (u + 4.2, 134)], 1.3, '#4c8486', (.7, 1), m, 0)
    p.lay(box(-4, 0, W + 8, 4), '#0b0e26'); p.lay(box(133, 1, 18, 11), '#d8d4c0')
    for u in (139, 144): p.lay(box(u, 3.4, 1.8, 6.4), '#1a2040'); p.lay(box(u - 1.2, 4.4, 1.4, 1.4), '#1a2040')
    # the light is behind them, so their shadows come towards us
    for L in ([(96, 150), (120, 150), (112, 172), (72, 172)], [(160, 150), (186, 150), (214, 172), (172, 172)]): p.lay(p.both(p.mask(L), f), '#131838')
    HR, HL, HLL = '#120f2a', '#2c2a58', '#5a5c92'; COAT, COATD, RIM = '#b9b8da', '#8482b4', '#fff0d0'; SK, SKD = '#f0dccb', '#b8a0be'
    # she, a head shorter than he is. Her hair no longer stands up: it hangs, and lies along the floor
    q = lambda L: [(104 + (u - 108) * .9, 152 + (v - 152) * .9, *c) for u, v, *c in L]; B = lambda L, *a: body(p, q(loop(L)), *a)
    B([(112, 25), (100, 24), (91, 34), (87, 56), (84, 88), (78, 116), (60, 134), (24, 141), (-30, 140, 1), (-30, 164, 1), (34, 162), (74, 157), (95, 147), (101, 120), (103, 80), (106, 54)], HR, None, -4, 4, HLL)
    for L in ([(96, 34), (90, 64), (88, 96), (80, 122), (56, 140), (8, 147)], [(100, 50), (95, 90), (92, 122), (72, 146), (34, 152), (-16, 153)], [(102, 90), (98, 128), (84, 150), (50, 157)]): p.line(q(L), 1.6, HL, (.5, .7), None, 0)
    for a, c in ((104, SKD), (112.4, SK)): p.line(q([(a, 122), (a + .4, 148)]), 4.8, c, (1, .8), None, 0); B([(a - 3, 146), (a + 3, 145), (a + 9, 150), (a + 8, 153), (a - 3, 153)], COATD if c == SKD else COAT, None)
    p.line(q([(108, 48), (107.6, 60)]), 6, SKD, (1, 1), None, 0)
    B([(101, 59), (112, 57), (118, 66), (118.6, 80), (116, 90), (125, 124, 1), (95, 126, 1), (100, 92), (97, 74)], COAT, COATD, -6, 3, RIM, 3); p.line(q([(100, 91), (116.4, 89.6)]), 3.2, '#4a5ca8', (1, 1), None, 0); p.line(q([(108, 96), (107, 122)]), 1.2, COATD, (.5, .8), None, 0)
    # her arm, and the hand laid flat on a head that is not there
    B([(103, 62), (110, 60.4), (117, 72), (127, 78.4), (143, 75.4), (144.4, 82.8), (127, 87), (112, 80), (104, 72)], COAT, COATD, -2, 4, RIM, 2); p.line(q([(141.4, 75), (143, 83.6)]), 2, COATD, (1, 1), None, 0)
    B([(146, 79), (152, 80), (156, 84.4), (153.6, 86), (149, 84), (145, 83)], SKD, None); B([(143.4, 76), (150, 73.8), (158, 74), (166.4, 76.4), (166.4, 79.4), (157, 80.6), (150, 82.4), (144.4, 82.4)], SK, None); p.line(q([(150, 82), (157, 80.6), (166, 79.4)]), 1, SKD, (1, 1), None, 0)
    # her head, tipped back to see him
    u = lambda L: spin(L, 105, 50, -10)
    h = B(u([(99, 40), (103, 30), (112, 28), (118.6, 34), (119.6, 40), (122.6, 45), (119.8, 46.6), (119.4, 51), (114, 55.4), (106, 53), (100, 47)]), SK, None); p.lay(p.both(h, p.mask(q(u(loop([(96, 44), (102, 44), (107, 51), (114, 56), (104, 60), (96, 56)]))))), SKD)
    p.line(q(u([(112.4, 40), (115, 38.6), (117.4, 39.4)])), 1.2, '#4a3a70', (.7, .7), h, 0); p.lay(q(u(oval(115.6, 41.4, 1, 1.5))), '#2a2148', h); p.line(q(u([(114.4, 48.8), (117, 50), (119.8, 48.6)])), 1.2, '#a83c5c', (.6, .6), h, 0); p.lay(p.both(h, p.mask(q(u(oval(110.8, 46.6, 2.6, 1.8))))), '#e8b0a8')
    B([*u([(120, 32), (112, 24), (100, 24), (92, 35)]), (89, 60), (96, 78), (101, 66), *u([(103.4, 50), (107, 41), (115, 36)])], HR, None, -4, 4, HLL)
    v = lambda L: q(u(spin(L, 109, 24, -3))); c = B(u(spin([(96.6, 29, 1), (99, 18), (109, 14.6), (119, 18.6), (121.4, 29, 1), (110, 26)], 109, 24, -3)), '#dedcee', '#a4a2cc', -4, 3, '#ffffff', 2)
    for z in (box(109.4, 17.6, 2.6, 7), box(107.2, 19.8, 7, 2.6)): p.lay(p.both(c, p.mask(v(z))), '#d8344a')
    # he: his bag, the hood, a hand in his pocket, the headphones round his neck
    k = lambda L: move(L, 7, 0); B = lambda L, *a: body(p, k(loop(L)), *a)
    B([(183, 54), (195, 55), (202, 64), (203, 86), (197, 95), (182, 95)], '#3f7a5a', '#24504c', 5, 4, '#8ac08a', 3); p.line(k([(191, 74), (202, 73)]), 1.4, '#24504c', (1, 1), None, 0)
    for a, c, d, e in ((180, '#232c5c', None, '#8f8cbb'), (168, '#3a4888', '#232c5c', '#d4d2e6')): B([(a - 7, 90, 1), (a + 8, 90, 1), (a + 5.4, 120), (a + 5, 147, 1), (a - 3.4, 147, 1), (a - 5, 120)], c, d, 4, 3, '#a8b0d8' if d else None, 2); B([(a - 11, 150.6), (a - 3, 145.4), (a + 5.6, 146), (a + 6, 153), (a - 11, 153)], e, None)
    B([(161, 55), (169, 49), (182, 50), (190, 58), (191, 78), (189, 98), (160.4, 98), (158.6, 78)], '#4c506e', '#33365a', 6, 4, '#c8c0d0', 4); p.line(k([(161, 94), (189, 94)]), 1.4, '#2a2c50', (1, 1), None, 0)
    B([(176, 47), (188, 49), (191, 58), (182, 62), (173, 56)], '#5c607e', '#3c4064', 4, 3, '#a8a8c8', 2)
    B([(174, 60), (183, 60), (187, 71), (184, 83), (172, 90), (165, 88.6), (165, 82), (174, 77)], '#5c607e', '#33365a', 4, 4, '#a8a8c8', 2); p.line(k([(162, 91), (168, 81)]), 1.4, '#2a2c50', (1, 1), None, 0)
    p.line(k([(170, 45), (172, 55)]), 7.6, '#c08a70', (1, 1), None, 0); 
    t = lambda L: spin(L, 168, 35, -12)
    h = B(t([(180, 32), (176, 22), (166, 21), (159.6, 27), (158.6, 34), (155.4, 39), (158.4, 40.6), (158.8, 45), (164, 49.6), (173, 47), (179, 40)]), '#f0c4a0', None); p.lay(p.both(h, p.mask(k(t(loop([(164, 50), (170, 45.6), (174, 38), (186, 36), (184, 54), (166, 56)]))))), '#c08a70')
    p.line(k(t([(159.8, 33.4), (162, 32.2), (164.6, 33)])), 1.3, '#6a3438', (.7, .7), h, 0); p.line(k(t([(160.2, 36), (162.4, 37), (164.8, 35.8)])), 1.4, '#3a2038', (.6, .6), h, 0); p.line(k(t([(159.6, 44), (162, 44.4), (164.4, 43)])), 1.2, '#8a4a50', (.6, .6), h, 0)
    B(t([(157.4, 30, 1), (156, 22), (162, 16), (167, 16.4), (172, 14.4), (178, 16.6), (182.4, 22), (184.4, 29), (183.4, 36), (185, 42), (180, 45.4), (175, 42), (174, 34), (169, 30), (165, 31.4, 1), (163, 27.4), (160, 31, 1)]), '#b0622e', '#6a3438', 5, 4, '#f4b46a', 3)
    p.line(k(t([(162.4, 17.6), (167, 14.6), (173, 14.4), (177, 20), (176.4, 30)])), 4, '#2a6ab8', (1, 1), None, 0); p.line(k(t([(162, 16.8), (166.8, 13.6), (172, 13.2)])), 1.3, '#a8d8ff', (1, .6), None, 0); B(t(oval(175.4, 35, 5.4, 7)), '#3f9ae8', '#2a6ab8', 4, 3, '#a8d8ff', 1); p.lay(k(t(oval(175.4, 35, 2.4, 3.6))), '#1c3a78')
    p.colours = 110; p.keep = ['#d8344a', '#a83c5c']; return p


NAMES = ['apmat', 'hanhlang', 'duoiban', 'cotdien', 'matkinh', 'mat2', 'mat3', 'namim', 'lam', 'bunhin', 'codieu']
