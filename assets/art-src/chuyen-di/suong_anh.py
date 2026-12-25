"""What one looks at closely in the opening (prototypes/hoi-tho-san/truyen/chuyen-xe-khong-diem-den.md): the window of the
night train, the pole in the fog, the child under the floor of the ward, the wharf at dawn, the family's stall, and two lines in
one handwriting. Drawn like bay_anh.py: line, flat colour, 264 x 168."""
from math import cos, pi, sin

import tay
from bay_anh import H, W, boards, sheet
from chu import KID, NOTE, PRINT, Hand, write
from net import INK, Page, box, loop, mix, oval, spin

MA = Hand(lean=.16, wide=.92, high=1.0, loose=.55, bounce=.32, gap=.5, nib=.5)         # her writing, on the rules and in the ledger: whoever looks can tell


# ---- The woman of the last night shift
BONE, BONED, BONEDD, SINK, PIT, LIT = '#c9d6d8', '#93a8ba', '#5c7090', '#33426a', '#10142c', '#eef4ea'
BLACK, BLACKL, BLACKLL = '#12101f', '#2a2a46', '#565c8a'


def _strand(p, pts, w, lum=1, m=None):
    """One heavy lock of wet hair, wide above, a point below."""
    p.line(pts, w + 2.6, '#07060e', (.9, .1), m, .2); p.line(pts, w, BLACK, (.9, .1), m, .2)
    if lum: p.line([(x - w * .22, y) for x, y in pts], max(1.0, w * .24), BLACKLL if lum > 1 else BLACKL, (.5, .1), m, .2)


def _finger(p, pts, w, m=None):
    """A finger that is all bone: two joints and a dark nail."""
    P = loop(pts, False); p.line(P, w + 2.4, INK, (1, .7), m, 0, False); p.line(P, w, BONE, (1, .7), m, 0, False); p.line([(x + w * .22, y + .6) for x, y in P], w * .4, BONED, (.8, .6), m, 0, False)
    for i in (len(P) // 3, 2 * len(P) // 3): p.lay(oval(*P[i], w * .62, w * .56), BONED, m); p.lay(oval(P[i][0] - .8, P[i][1] - .8, w * .36, w * .3), LIT, m)
    x, y = P[-1]; q, r = P[-6]; p.line([(q + (x - q) * .4, r + (y - r) * .4), (x + (x - q) * .3, y + (y - r) * .3)], w * .74, '#241a34', (1, .5), m, 0, False)


def _hung(p, x, y, k, F, F2, tie=None, m=None, ink='#04050c', case=False):
    """Somebody who hangs head down from a bar at (x, y), k times life size: the legs together, the arms fallen past the head."""
    q = lambda pts: [(x + a * k, y + b * k, *c) for a, b, *c in pts]
    for a in (-7, -2, 3, 8): p.line(q([(a * 1.6, -7), (a, 6), (a * .4, 18), (a * .9, 27)]), 2.6 * k, ink, (1, .4), m, .1)
    p.thing(loop(q([(-7, 4, 1), (7, 4, 1), (8, 24), (6.4, 46), (-6.4, 46), (-8, 24)])), F, F2, .3, 1.5 * k, clip=m, ink=ink, dx=2 * k, dy=0)
    p.line(q([(0, 8), (.6, 40)]), 1.2 * k, ink, (.8, .6), m)
    for A, c in (([(-10, 70), (-17, 90), (-15, 111)], F), ([(10, 70), (18, 86), (21, 106)], F2)): p.line(q(A), 8.4 * k, ink, (1, .8), m, .1); p.line(q(A), 5.6 * k, c, (1, .8), m, .1); p.lay(oval(x + A[2][0] * k, y + (A[2][1] + 1) * k, 2.8 * k, 3 * k), BONE if case else c, m)
    p.thing(loop(q([(-7, 42), (7, 42), (12, 58), (13.4, 72), (8, 79), (-8, 79), (-13.4, 72), (-12, 58)])), F, F2, .3, 1.5 * k, clip=m, ink=ink, dx=3 * k, dy=0)
    if case: p.thing(box(x - 27 * k, y + 117 * k, 24 * k, 15 * k), '#5a3a40', '#2c1c28', .3, 1.5 * k, clip=m, ink=ink); p.line(q([(-20, 117), (-19, 113), (-11, 113), (-10, 117)]), 1.8 * k, ink, (1, 1), m, 0)
    f = p.thing(loop(q([(-6.6, 80), (6.6, 80), (9.4, 90), (7, 100), (0, 103.6), (-7, 100), (-9.4, 90)])), BONE if case else F, BONED if case else F2, .3, 1.5 * k, clip=m, ink=ink, dx=3 * k, dy=0)
    if case:
        p.lay(loop(q([(-9.4, 95), (-4, 97), (4, 94.6), (9.6, 96), (7, 103), (3, 108), (0, 105), (-4, 109), (-7, 103)])), '#0a0c1a', m)
        for a in (-3.8, 3.8): p.lay(oval(x + a * k, y + 92 * k, 2.2 * k, 2.4 * k), '#0a0c1a', f)
        p.lay(oval(x + .3 * k, y + 85 * k, 2.5 * k, 3.1 * k), '#0a0c1a', f)
    if tie: p.thing(loop(q([(-1, 77, 1), (4, 76, 1), (11, 90), (13, 108), (15, 120), (11, 127), (7.6, 119), (8.6, 104), (5.6, 90)])), tie, mix(tie, INK, .45), .1, 1.2 * k, clip=m, ink='#3a0814', dx=1.4 * k, dy=0)


def cotdien():
    """What the lamps of the bus find in the fog: a road with poles, and nobody has been taken down from any of them."""
    p = Page(W, H, '#0d1322', 102); r = p.r; pane = p.mask(loop([(14, 8, 1), (250, 8, 1), (257, 130, 1), (7, 130, 1)]))
    for k, c in ((150, '#16213a'), (118, '#22334e'), (90, '#334b66'), (64, '#4a677f'), (40, '#658496'), (20, '#86a3ae')): p.lay(oval(94, 78, k * 1.2, k * .72), c, pane)
    # the road, and the light on it
    p.lay(loop([(-20, 170, 1), (86, 86, 1), (100, 86, 1), (300, 170, 1)]), '#26364a', pane); p.lay(loop([(22, 170, 1), (84, 94, 1), (106, 94, 1), (236, 170, 1)]), '#4c6274', pane); p.lay(loop([(64, 170, 1), (88, 106, 1), (112, 106, 1), (190, 170, 1)]), '#6d8390', pane)
    for y, w, h in ((101, 2, 3), (110, 3, 5), (122, 5, 8)): p.lay(loop([(93 + (y - 96) * .5 - w, y, 1), (93 + (y - 96) * .5 + w, y, 1), (93 + (y - 96) * .6 + w * 1.4, y + h, 1), (93 + (y - 96) * .6 - w * 1.2, y + h, 1)]), '#c6c08a', pane)
    # pole after pole on both sides, each paler and smaller, and something hangs on every one of them
    for x, foot, k, c, d in ((104, 92, .2, '#5f7c8e', '#587486'), (82, 92, .2, '#5f7c8e', '#587486'), (117, 98, .33, '#466076', '#3e566c'), (66, 99, .36, '#425c72', '#3a5268'), (138, 106, .54, '#2b405a', '#24364e'), (38, 111, .66, '#1f3049', '#18263c')):
        top = foot - 150 * k; p.line([(x, foot), (x, top)], 8 * k, c, (1, 1), pane, 0); p.line([(x - 34 * k, top + 9 * k), (x + 34 * k, top + 9 * k)], 5 * k, c, (1, 1), pane, 0)
        _hung(p, x + (17 if x > 93 else -17) * k, top + 13 * k, k * .92, c, d, m=pane, ink=d)
    for a, b, c in (((16, 18), (4, 12), (-10, -2)), ((54, 49), (44, 40), (16, 18)), ((156, 31), (176, 24), (206, 8)), ((128, 52), (140, 46), (156, 31))): p.line([a, b, c], 1.1, '#22334a', (.8, 1), pane)
    # the nearest one. The lamps are on him
    P, P2 = '#3a3140', '#1c1a2a'
    p.thing(loop([(214, 190, 1), (217, -20, 1), (232, -20, 1), (238, 190, 1)]), P, P2, .4, 2.2, clip=pane, dx=6, dy=0); p.thing(spin(box(140, 9, 130, 9), 224, 14, -2), P, P2, .3, 2, clip=pane, dx=0, dy=3)
    for y in (46, 78, 109): p.line([(218, y), (221, y + 16)], 1.4, '#5a4c5a', (.8, .3), pane)
    p.lay(loop([(126, 180, 1), (150, 40), (166, 14), (212, 14), (214, 180, 1)]), '#5d7a8c', p.less(p.less(pane, p.mask(loop([(213, 190, 1), (216, -20, 1), (300, -20, 1), (300, 190, 1)]))), p.mask(spin(box(136, 5, 140, 15), 224, 14, -2))))
    _hung(p, 184, 13, .92, '#3a4a70', '#1a2340', '#e8323c', pane, case=True)
    for x, d in ((174, -5), (178, -9), (192, 6), (196, 9)): _strand(p, [(x, 10), (x + d * .5, 30), (x + d * 1.3, 46), (184 - d * .8, 60)], 1.9, 0, pane)
    for x, L in ((146, 40), (149, 54), (153, 30), (160, 22), (204, 34), (207, 48), (242, 58), (246, 84), (251, 66)): _strand(p, [(x, 10), (x - 2, 10 + L * .5), (x + 1, 10 + L)], 1.7, 0, pane)
    # fog low over the road, and rain in the light
    for x, y, a, b, c in ((30, 124, 56, 6, '#3a526a'), (228, 129, 50, 6, '#3a526a'), (120, 134, 80, 6, '#5a7484')): p.lay(oval(x, y, a, b), c, pane)
    for i in range(16): x, y = 20 + 180 * r.random(), 14 + 96 * r.random(); p.line([(x, y), (x - 2, y + 8 + 6 * r.random())], .8, '#5a7086', (.2, .8), pane)
    # inside: the edge of the windscreen, the wiper, and the top of a wheel nobody holds
    for q in (loop([(-6, -6, 1), (276, -6, 1), (276, 9, 1), (-6, 9, 1)]), loop([(-6, -6, 1), (15, -6, 1), (8, 180, 1), (-6, 180, 1)]), loop([(249, -6, 1), (276, -6, 1), (276, 180, 1), (256, 180, 1)])): p.lay(q, '#1b3a3e')
    p.rim(loop([(14, 8, 1), (250, 8, 1), (257, 130, 1), (7, 130, 1)]), 3, '#05060c', .8); p.line([(20, 5), (244, 5)], 1.4, '#3d7d78', (1, 1)); p.line([(150, 131), (112, 112), (62, 84)], 2.2, '#05060c', (1, .8), pane)
    p.thing(box(-6, 128, 276, 50), '#17292f', '#0d171d', .3, 2.2, dx=0, dy=6); p.line([(0, 131), (264, 131)], 1.6, '#3d7d78', (1, 1))
    p.line([(28 + 40 * (1 - cos(a * pi / 12)), 172 - 40 * sin(a * pi / 12)) for a in range(13)], 9, '#05060c', (1, 1), None, 0); p.line([(28 + 40 * (1 - cos(a * pi / 12)), 172 - 40 * sin(a * pi / 12)) for a in range(13)], 5.4, '#2b3a44', (1, 1), None, 0); p.line([(33 + 36 * (1 - cos(a * pi / 12)), 170 - 40 * sin(a * pi / 12)) for a in range(3, 8)], 1.4, '#6d8a90', (.5, .5), None, 0)
    for x, c in ((150, '#e8b04a'), (164, '#d8403c'), (178, '#4fae7a')): p.lay(oval(x, 150, 4.6, 4.6), '#05060c'); p.lay(oval(x, 150, 3, 3), c)
    return p


def matkinh():
    """The bus goes by right under him. For as long as one window takes to pass he looks in."""
    p = Page(W, H, '#0a0d1a', 104); r = p.r; pane = p.mask(box(12, 8, 240, 140))
    for k, c in ((150, '#10182a'), (112, '#17233a'), (82, '#20314a'), (58, '#2c425c')): p.lay(oval(122, 112, k * 1.15, k), c, pane)
    p.thing(loop([(196, 190, 1), (204, -20, 1), (230, -20, 1), (236, 190, 1)]), '#2c2636', '#15131f', .4, 2.4, clip=pane, dx=9, dy=0)
    for y in (24, 58, 92, 122): p.line([(206, y), (209, y + 22)], 1.6, '#4a4050', (.8, .3), pane)
    cx, cy = 126, 92; R = 188; sp = lambda pts: spin(pts, cx, cy, R)                      # drawn the right way up, and then turned: he hangs by his feet
    N, ND, NL = '#2c3656', '#151b30', '#4d5c86'
    # the coat: the shoulders are up at the edge of the window, the arms have fallen past the head
    p.thing(sp(loop([(56, 250, 1), (62, 172), (84, 156), (108, 148), (146, 148), (170, 156), (192, 172), (200, 250, 1)])), N, ND, .3, 2.6, clip=pane, dx=8, dy=-4)
    p.thing(sp(loop([(106, 150), (126, 160), (146, 150), (140, 178), (126, 190), (112, 178)])), '#d8dfe2', '#8d9db0', .3, 2, clip=pane, dx=5, dy=-3)
    # the neck is longer than a neck
    p.thing(sp(loop([(111, 122), (112, 158), (126, 166), (141, 158), (142, 122)])), BONED, BONEDD, .3, 2.2, clip=pane, dx=9, dy=-2)
    for x in (119, 127, 135): p.line(sp([(x, 134), (x + 1.4, 156)]), 1.8, BONEDD, (.4, .4), pane)
    # the head
    f = p.thing(sp(loop([(90, 70), (96, 50), (126, 42), (156, 50), (162, 70), (160, 96), (152, 124), (138, 142), (126, 145), (113, 142), (100, 124), (92, 96)])), BONE, BONED, .3, 2.6, clip=pane, dx=9, dy=-6)
    p.lay(sp(loop([(148, 60), (158, 76), (157, 98), (150, 116), (153, 92)])), LIT, f)
    for q in (-1, 1):
        x = 126 + q * 16
        p.lay(sp(loop([(x - 14, 84), (x - 7, 71), (x + 8, 71), (x + 14, 84), (x + 9, 98), (x - 8, 98)])), SINK, f); p.lay(sp(oval(x, 84, 11.4, 11.6)), '#0b0d1c', f)
        p.lay(sp(oval(x, 84, 8.8, 9.4)), '#f2f5ea', f); p.lay(sp(oval(x - 1 * q, 85, 2.1, 2.3)), '#0b0d1c', f)
        for a, b, c, d in ((-8, 80, -3.6, 82.6), (7.6, 79, 3.6, 82), (6.6, 91, 3, 88), (-6.8, 91, -3, 88.4)): p.line(sp([(x + a, b), (x + c, d)]), .8, '#b86a70', (.8, .2), f, 0)
        p.line(sp([(x - 11, 69 - q * 2), (x, 65.6), (x + 11, 69 + q * 2)]), 2.6, '#141524', (.5, .5), f, 0)
        for j in range(5): p.line(sp([(x - 8 + j * 4, 96 + (j % 2) * 2), (x - 7 + j * 3.6, 106 + (j * 7) % 9)]), 1, BONEDD, (.8, .1), f)
        p.lay(sp(loop([(126 + q * 20, 104), (126 + q * 31, 96), (126 + q * 27, 118), (126 + q * 17, 130)])), BONED, f)
    p.line(sp([(126, 86), (129, 101), (122, 104)]), 1.8, BONEDD, (.3, .6), f)
    # the mouth has come open much too far; it is still calling back
    p.lay(sp(oval(126, 124, 14.6, 17.4)), BONEDD, f); p.lay(sp(oval(126, 124, 12.4, 15.4)), '#06050c', f); m = p.mask(sp(oval(126, 124, 12.4, 15.4)))
    for i in range(5): p.lay(sp(box(116.6 + i * 3.9, 107, 3.3, 6 - abs(i - 2) * .8)), '#cfd6cc', m)
    p.lay(sp(oval(126, 136, 7, 5)), '#4a1a2c', m)
    # his hair, combed for the meeting, falls the wrong way now
    p.thing(sp(loop([(88, 74), (90, 50), (102, 34), (126, 28), (152, 33), (163, 50), (164, 76), (157, 62), (146, 54), (128, 58), (108, 52), (96, 60)])), BLACK, '#07060e', .3, 2.2, clip=pane, dx=4, dy=-3)
    for i in range(11): x = 92 + i * 6.8; p.line(sp([(x, 52), (x + 1, 34), (x - 2 + (i % 3) * 2, 12 + (i * 5) % 11)]), 4.4, BLACK, (.9, .05), pane, .1); p.line(sp([(x - 1, 50), (x, 34), (x - 2 + (i % 3) * 2, 18 + (i * 5) % 9)]), 1.1, BLACKLL, (.4, .1), pane)
    # the tie hangs down over the glass, as straight as a plumb line
    p.thing(loop([(119, 24, 1), (129, 23, 1), (131, 33, 1), (121, 35, 1)]), '#c02834', '#7a1626', .2, 1.8, clip=pane, dx=3, dy=0)
    p.thing(loop([(122, 34, 1), (130, 33, 1), (152, 52), (170, 78), (177, 112), (173, 126), (163, 116), (158, 86), (144, 62)]), '#e8323c', '#971c2c', .3, 2.2, clip=pane, dx=4, dy=0)
    for k in range(4): x, y = 158 + k * 4.4, 70 + k * 13; p.line([(x - 6, y + 5), (x + 8, y - 5)], 2.2, '#f2a0a0', (.9, .9), p.mask(loop([(122, 34, 1), (130, 33, 1), (152, 52), (170, 78), (177, 112), (173, 126), (163, 116), (158, 86), (144, 62)])), 0)
    # one arm, and he has not let go of the case
    p.thing(loop([(52, -10, 1), (76, -10, 1), (70, 40), (60, 78), (42, 78), (46, 40)]), N, ND, .3, 2.6, clip=pane, dx=7, dy=0); p.line([(56, -6), (53, 38), (47, 74)], 1.4, NL, (.8, .4), pane); p.thing(loop([(43, 76, 1), (60, 77, 1), (59, 84, 1), (42, 83, 1)]), '#d8dfe2', '#8d9db0', .3, 1.8, clip=pane, dx=4, dy=0)
    p.thing(loop([(43, 84), (58, 84), (62, 96), (57, 107), (46, 107), (39, 97)]), BONE, BONED, .3, 2, clip=pane, dx=5, dy=0)
    for i in range(3): p.line([(44 + i * 4.6, 98), (44.6 + i * 4.4, 107)], 1.2, BONEDD, (.8, .8), pane)
    p.line([(33, 116), (35, 106), (66, 106), (68, 116)], 4.6, '#0b0d1c', (1, 1), pane, 0); p.thing(loop([(14, 116, 1), (87, 114, 1), (89, 172, 1), (13, 172, 1)]), '#3b2a34', '#1d1520', .3, 2.6, clip=pane, dx=6, dy=0); p.line([(17, 120), (84, 118)], 1.4, '#6a4c58', (.8, .8), pane); p.lay(box(46, 122, 10, 7), '#c8a24a', pane)
    # what holds him: hair that comes down out of the fog, round the arms, round the throat, and one lock across the face
    LOCKS = (([(24, -8), (52, 14), (78, 22), (104, 18)], 9, 2), ([(238, -8), (196, 16), (160, 24), (136, 18)], 10, 2), ([(92, -8), (104, 30), (138, 44), (158, 34), (172, -8)], 7, 1), ([(30, 30), (58, 44), (80, 40)], 7, 1), ([(180, -8), (166, 40), (170, 92), (160, 150)], 6, 1), ([(84, -8), (86, 46), (100, 82), (96, 118), (104, 160)], 5.4, 2), ([(244, 20), (240, 70), (246, 124), (240, 160)], 8, 1), ([(18, -8), (22, 40), (17, 90)], 7, 1))
    for n, (pts, w, l) in enumerate(LOCKS):
        for i in range(4): d = (i - 1.5) * w * .42; k = (i * 7 + n * 5) % 5 - 2; _strand(p, [(x + d * (1 + .35 * j) + k * j * .8, y + (d if len(pts) > 3 and n < 4 else 0) + (k * 6 + 8 if j == len(pts) - 1 else 0)) for j, (x, y) in enumerate(pts)], w * .4, l if i == 1 else 0, pane)
    # the window: rain that runs down, and breath on it from outside
    for i in range(12): x, y = 20 + 224 * r.random(), 10 + 70 * r.random(); L = 14 + 30 * r.random(); p.line([(x, y), (x + 1, y + L * .5), (x - .4, y + L)], .9, '#7d95ac', (.2, .9), pane)
    for q in (box(-6, -6, 276, 15), box(-6, 146, 276, 30), box(-6, 0, 19, 170), box(251, 0, 30, 170)): p.lay(q, '#24504f')
    p.rim(box(12, 8, 240, 140), 3, '#05060c', .8); p.line([(12, 5), (250, 5)], 1.6, '#4f9088', (1, 1)); p.thing(box(-6, 153, 276, 20), '#1b3d3e', '#112a2c', .2, 1.8, dx=0, dy=3)
    for x in (6, 258): p.lay(oval(x, 22, 2.4, 2.4), '#112a2c'); p.lay(oval(x, 134, 2.4, 2.4), '#112a2c')
    return p


def _biscuit(p, x, y, r, bit=True, m=None):
    b = p.mask(oval(x, y, r, r))
    if bit: b = p.less(b, p.mask(oval(x + r * .86, y - r * .7, r * .46, r * .46), oval(x + r * .3, y - r * 1.06, r * .34, r * .34)))
    p.lay(p.less(p.mask(oval(x, y, r + 1.5, r + 1.5)), p.mask(oval(x + r * .86, y - r * .7, r * .34, r * .34), oval(x + r * .3, y - r * 1.06, r * .24, r * .24))) if bit else oval(x, y, r + 1.5, r + 1.5), INK, m)
    p.lay(b, '#eab45e', m); p.lay(p.less(b, p.slid(b, -2, -2.4)), '#b87a34', m)
    for a in range(5): p.lay(oval(x + r * .5 * cos(a * 1.3 + 2), y + r * .5 * sin(a * 1.3 + 2), 1.2, 1.2), '#8a5626', b)


def duoiban():
    """Under the floor of the ward: nine nights, one biscuit left, and it is held out to you."""
    p = Page(W, H, '#2a2038', 103)
    p.lay(box(0, 0, W, 34), '#4e3a34'); boards_y = 34
    for x in range(-8, W, 37): p.line([(x, 0), (x + 1, 33)], 1.4, '#38282a', (1, 1))
    # the light of the lamp comes in from the left: a wedge on the floor and the wall behind
    p.lay(loop([(-6, 40, 1), (264, 34, 1), (264, 170, 1), (-6, 170, 1)]), '#322742'); p.lay(loop([(-10, 60, 1), (190, 40), (236, 92), (224, 150), (120, 174, 1), (-10, 174, 1)]), '#5c4658'); p.lay(loop([(-10, 84, 1), (150, 58), (206, 100), (190, 148), (90, 174, 1), (-10, 174, 1)]), '#80606a')
    # her hair has found the way in: it hangs down through the boards, and has not touched the child
    for i, (x, d, w) in enumerate(((206, 12, 7), (222, 7, 9), (238, 15, 7), (252, 4, 10), (264, 9, 8), (30, -8, 7), (16, -13, 9), (2, -6, 10))):
        q = [(x, 30), (x - d, 74), (x + d * .6, 116), (x - d * .3, 150 + (i * 7) % 19), (x - d * .8, 170 + (i * 5) % 9)]; _strand(p, q, w, 2 if i % 3 == 0 else 1); p.line([(a + w * .7, b) for a, b in q[:-1]], 1, BLACKL, (.4, .1))
    p.thing(box(-8, 24, 280, 13), '#6e5040', '#4a342e', .3, 2, dx=0, dy=4)
    # the child: knees up, a grown-up's green coat, bobbed hair
    G, GD = '#4ea05a', '#2c6a4a'
    p.lay(oval(134, 160, 54, 9), '#4a3448')
    for q in (-1, 1): p.thing(loop([(136 + q * 12, 156), (136 + q * 30, 150), (136 + q * 36, 157), (136 + q * 30, 163), (136 + q * 12, 163)]), '#e2705a', '#a03c40', .3, 2, dx=2, dy=3)
    p.thing(loop([(94, 158, 1), (96, 128), (110, 108), (134, 101), (158, 108), (172, 128), (176, 158, 1)]), G, GD, .4, 2.4, dx=6, dy=4)
    p.line([(134, 104), (135, 130), (134, 156)], 1.6, GD, (1, 1)); p.lay(oval(140, 122, 2.4, 2.4), '#f4d06a'); p.lay(oval(140, 138, 2.4, 2.4), '#f4d06a')
    for q in (-1, 1): p.thing(loop([(134 + q * 12, 158), (134 + q * 14, 134), (134 + q * 26, 126), (134 + q * 36, 136), (134 + q * 36, 158)]), G if q < 0 else mix(G, GD, .5), GD, .4, 2.0, dx=3, dy=3)
    B, BD = '#3c2c40', '#241a2c'
    p.thing(loop([(92, 98), (90, 66), (106, 44), (134, 38), (164, 46), (178, 68), (174, 99), (162, 104), (104, 104)]), B, BD, .4, 2.4, dx=6, dy=3)
    f = p.thing(loop([(103, 74), (108, 62), (134, 58), (160, 63), (165, 76), (160, 94), (144, 104), (124, 104), (108, 93)]), '#f2c49c', '#cf9474', .3, 1.8, dx=5, dy=4)
    p.thing(loop([(98, 78), (102, 58), (118, 48), (134, 46), (154, 50), (168, 62), (169, 80), (160, 70), (148, 72), (136, 68), (122, 73), (110, 70)]), B, BD, .3, 1.8, dx=3, dy=3); p.line([(108, 60), (120, 52), (134, 50)], 3, '#6a5474', (.2, .2))
    for q in (-1, 1):
        x = 134 + q * 14; p.lay(oval(x, 83, 5.6, 6.8), '#fffaf0', f); p.lay(oval(x - 1, 83.6, 4.2, 5.6), INK, f); p.lay(oval(x - 2.6, 81, 1.7, 1.9), '#fffaf0', f); p.line([(x - 6.4, 78.8), (x, 76), (x + 6.4, 78.8)], 2, INK, (.5, .5), f, 0); p.lay(oval(x + q * 6, 92, 4, 2.4), '#e89478', f)
        p.line([(x - q * 5, 70.6), (x + q * 1, 71.6), (x + q * 6, 75)], 1.9, BD, (.6, .6), None, 0)
    p.line([(130, 95), (134, 93.6), (138, 95.4)], 1.8, '#8a3a38', (.6, .6), f, 0)
    p.line([(148, 89), (149.4, 95)], 1.7, '#bfe6ee', (.4, 1), f, 0)
    # one arm out: the biscuit
    p.line([(112, 126), (92, 128), (76, 120)], 15, INK, (1, 1)); p.line([(112, 126), (92, 128), (76, 120)], 11.6, G, (1, 1)); p.line([(110, 122.6), (92, 124), (78, 117)], 2, '#8ad08a', (.4, .4))
    p.thing(loop([(78, 126), (68, 124), (60, 117), (62, 108), (72, 107), (82, 113)]), '#f2c49c', '#cf9474', .3, 1.8, dx=2, dy=3); _biscuit(p, 57, 104, 13)
    p.thing(loop([(60, 113), (56, 108), (59, 104), (66, 108), (68, 114)]), '#f2c49c', None, .2, 1.5)
    p.line([(170, 128), (160, 140), (150, 146)], 1.6, GD, (.5, .5))
    for x, y in ((40, 150), (52, 158), (74, 160), (30, 160)): p.lay(oval(x, y, 1.9, 1.2), '#eab45e')
    for i in range(3): p.line([(204 + i * 7, 150 - i), (204 + i * 7, 162 - i)], 1.8, '#cbbccc', (.8, .8))      # nights, scratched: three groups of three
    for g in range(2):
        for i in range(3): p.line([(204 + i * 7, 128 - g * 21 - i), (204 + i * 7, 140 - g * 21 - i)], 1.8, '#cbbccc', (.8, .8))
    return p


def bensuong():
    """Where the bus lets them out: a wharf over the fog, more lanterns than one can count, and gates."""
    p = Page(W, H, '#f0b89a', 104); r = p.r
    for y, c in ((0, '#7f7cae'), (22, '#a98cb0'), (42, '#d69ca6'), (60, '#f2b59c'), (76, '#fad0a4')): p.lay(box(0, y, W, 40), c)
    p.lay(oval(196, 84, 20, 20), '#fff0c0'); p.lay(oval(196, 84, 14, 14), '#fffbe6')
    for i, (x, y, a, b) in enumerate(((30, 90, 80, 8), (150, 94, 110, 9), (250, 88, 70, 8), (90, 104, 120, 10), (220, 108, 100, 11), (20, 118, 90, 10), (140, 126, 140, 14))): p.lay(oval(x, y, a, b), ('#e6c4c0', '#f0d6c8', '#d8b8c4')[i % 3])
    # a hill of houses on stilts, dark against the morning
    A, B = '#5c5480', '#443e68'
    for i, (x, y, w, h) in enumerate(((16, 66, 26, 34), (36, 54, 30, 46), (62, 42, 26, 60), (84, 58, 30, 42), (108, 68, 24, 32))):
        c = (A, B)[i % 2]; p.thing(box(x, y, w, h), c, mix(c, INK, .25), .5, 1.5, dx=4, dy=1); p.thing(loop([(x - 5, y + 2, 1), (x + w * .5, y - 12, 1), (x + w + 5, y + 2, 1)]), '#8a4a5a' if i % 2 else '#3f6a78', None, .4, 1.5)
        for q in range(2):
            for j in range(int(h // 15)): p.lay(box(x + 5 + q * (w - 14), y + 7 + j * 13, 5, 6), '#ffd98a' if (i + q + j) % 4 else '#6a5f86')
        for q in (3, w - 4): p.line([(x + q, y + h), (x + q, y + h + 20)], 2.2, B, (1, .4))
    # gates out over the fog, one behind the other, each its own colour
    for x, y, k, c in ((232, 74, .5, '#7fc88e'), (214, 82, .7, '#7ab4e8'), (170, 78, .56, '#f08a7a')):
        p.lay(oval(x, y + 6 * k, 12 * k, 17 * k), c); p.lay(oval(x, y + 6 * k, 7.6 * k, 12 * k), mix(c, '#ffffff', .6)); p.line(oval(x, y + 6 * k, 13 * k, 18 * k, a0=130, a1=410), 4.4 * k, B, (1, 1)); p.line([(x - 13 * k, y + 24 * k), (x + 13 * k, y + 24 * k)], 3, B, (1, 1))
    # the pier, coming towards us
    p.thing(loop([(110, 104, 1), (150, 104, 1), (236, 172, 1), (28, 172, 1)]), '#c08a5c', '#8a5a44', .3, 2.0, dx=8, dy=0)
    for i in range(9):
        t = (i / 9) ** 1.7; y = 106 + 64 * t; p.line([(110 - 82 * t - 1, y), (150 + 86 * t, y)], 1.0 + 1.6 * t, '#7a4c3c', (1, 1))
    for q in (-1, 1):
        for i in range(4):
            t = (i / 3.4) ** 1.5; x = 130 + q * (21 + 78 * t); y = 106 + 56 * t; k = .5 + .8 * t
            p.line([(x, y + 4), (x, y - 27 * k)], 3.4 * k, '#4a3040', (1, 1)); p.line([(x, y - 26 * k), (x + q * 8 * k, y - 26 * k)], 2.2 * k, '#4a3040', (1, 1))
            u, v = x + q * 8 * k, y - 18 * k; p.lay(oval(u, v, 10 * k, 10.6 * k), '#ffd9a0'); p.thing(oval(u, v, 5.6 * k, 6.6 * k), '#ffb04a', '#e8743a', .2, 1.4 * k, dx=1.4 * k, dy=1.4 * k); p.lay(oval(u - 1.4 * k, v - 1.6 * k, 2 * k, 2.6 * k), '#fff2c0')
    # strings of small lamps between the poles, people as small shapes
    for a, b, d in (((44, 30), (150, 46), 16), ((150, 46), (252, 24), 14)):
        p.line([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d), b], 1.1, '#4a3a5a', (1, 1))
        for i in range(1, 8): t = i / 8; x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t + d * 2 * t * (1 - t) * 2 * .5 + 1; p.lay(oval(x, y + 2, 2.6, 3), ('#ff8a5a', '#ffe08a', '#8ad8c0', '#f08ab0')[i % 4])
    for x, y, k, c in ((120, 118, .8, '#d85a4a'), (138, 114, .7, '#3f7a86'), (104, 134, 1.1, '#6a5aa0'), (160, 130, 1.0, '#e0a040')):
        p.lay(oval(x, y + 6 * k, 7 * k, 2.4 * k), '#8a5a44'); p.lay(loop([(x - 4 * k, y + 6 * k), (x - 4.4 * k, y - 4 * k), (x, y - 8 * k), (x + 4.4 * k, y - 4 * k), (x + 4 * k, y + 6 * k)]), c); p.lay(oval(x, y - 10 * k, 4 * k, 4.2 * k), '#3a2a3a')
    # the two of them from behind, hand in hand; the bus is behind us
    for x, h, c, d, y in ((112, '#4a2c24', '#c83c3c', '#8a2430', 164), (140, '#6a3a28', '#3f9a64', '#256a4e', 167)):
        p.thing(loop([(x - 11, y + 12, 1), (x - 11, y - 8), (x - 6, y - 16), (x + 6, y - 16), (x + 11, y - 8), (x + 11, y + 12, 1)]), c, d, .3, 1.8, dx=3, dy=1); p.thing(oval(x, y - 26, 10.4, 11), h, mix(h, INK, .4), .3, 1.8, dx=3, dy=3); p.line([(x - 6, y - 31), (x - 1, y - 34), (x + 4, y - 33)], 1.8, mix(h, '#ffffff', .3), (.3, .3))
    p.line([(122, 160), (128, 165), (131, 161)], 5.4, '#f0be94', (1, 1)); p.line([(149, 152), (156, 146), (152, 142)], 5, '#6a3a28', (.8, .3))
    return p


def quaybong():
    """The photograph in Anh Hai's wallet: the stall, the four of them, and a string of balloons nobody has hit yet."""
    p = Page(W, H, '#6a4a5a', 105)
    for x in range(-6, W, 24): p.lay(box(x, 0, 11, H), '#5e4052')
    p.lay(spin(box(16, 10, 238, 154), 134, 88, 2), '#38242f'); m = p.thing(spin(box(11, 4, 238, 154), 130, 82, 2), '#fdf6e2', '#d8c8a4', .3, 2.0)
    ph = p.thing(spin(box(20, 12, 220, 122), 130, 82, 2), '#3a4a7c', None, .2, 1.4); p.clip = ph
    for y, c in ((8, '#2c3a6a'), (30, '#3a4a80'), (54, '#5a5e98')): p.lay(box(10, y, 250, 30), c)
    for x, y in ((36, 24), (58, 34), (212, 26), (228, 42), (34, 48)): p.lay(oval(x, y, 1.2, 1.2), '#ffe9b0')
    # awning, sign, the wall of balloons
    p.thing(box(48, 40, 170, 100), '#8a5a44', '#5f3a34', .2, 1.8, dx=4, dy=0); p.lay(box(56, 48, 154, 50), '#f2d8a4')
    cols = ('#e8483c', '#f4b83a', '#4aa8c8', '#6abf62', '#e87aa8', '#8a6ac8')
    for i in range(7):
        for j in range(3):
            if (i, j) in ((3, 1),): continue
            x, y = 68 + i * 21.5 + j % 2 * 5, 57 + j * 14; c = cols[(i * 2 + j * 3) % 6]; p.thing(oval(x, y, 6.2, 7), c, mix(c, INK, .3), .1, 1.1, dx=1.6, dy=1.8); p.lay(oval(x - 2, y - 2.6, 1.6, 2), mix(c, '#ffffff', .7)); p.line([(x, y + 7), (x + 1, y + 10)], .8, '#6a4a3a', (1, 1))
    p.line([(130, 62), (135, 67)], 1.6, '#d85a4a', (1, .2)); p.line([(138, 60), (133, 66)], 1.6, '#d85a4a', (1, .2)); p.line([(129, 70), (136, 71)], 1.4, '#d85a4a', (.4, .4))      # one of them went
    for i in range(8):
        c = '#e8504a' if i % 2 else '#fff2dc'; x = 42 + i * 22.6; p.thing(loop([(x + 3, 26, 1), (x + 22, 26, 1), (x + 23, 42, 1), (x + 12, 49), (x, 42, 1)]), c, mix(c, INK, .2), .1, 1.2, dx=1, dy=3)
    p.thing(box(74, 14, 116, 15), '#ffd76a', '#d89a3a', .2, 1.7, dx=0, dy=2); write(p, 132, 25.4, 'BẮN BONG BÓNG', 8.6, '#8a2430', PRINT, 1.6, 2, True, ph)
    # the four of them behind the counter
    from dao_anh import _face
    S0, S1 = '#f0c098', '#dca47c'
    _face(p, 100, 82, 1.32, S1, '#2a2030', '#b83a34', ph); _face(p, 160, 82, 1.28, S0, '#4a2c30', '#3f8a5c', ph, 'dai')
    p.thing(box(40, 112, 186, 34), '#a8683c', '#74442e', .3, 2.0, dx=0, dy=6); p.line([(42, 116), (224, 118)], 2, '#d89a5c', (1, 1))
    _face(p, 122, 97, 1.12, S0, '#5a3426', '#d8504a', ph); _face(p, 142, 103, .96, S0, '#7a4430', '#5ab06a', ph, 'na')
    p.thing(box(40, 121, 186, 26), '#a8683c', '#74442e', .3, 2.0, dx=0, dy=6); p.line([(42, 124), (224, 126)], 2, '#d89a5c', (1, 1))
    # on the counter: two toy guns, a red and a green one, and a jar of rubber balls
    for x, c, f in ((84, '#d8403c', 1), (178, '#3fa060', -1)):
        p.thing([(x - f * 26, 115), (x - f * 5, 114), (x - f * 5, 119), (x - f * 18, 119.4), (x - f * 20, 126), (x - f * 26, 126)], c, mix(c, INK, .3), .1, 1.2, dx=1, dy=1.4)
    p.thing(box(196, 106, 15, 17), '#cfe6ea', '#9abcc6', .2, 1.3); [p.lay(oval(200 + i % 3 * 4, 119 - i // 3 * 4, 2, 2), cols[i % 6]) for i in range(8)]
    p.clip = m; write(p, 34, 150, 'Cả nhà mở quầy. Hai bảy tuổi, Út ba tuổi.', 7.4, '#4a4a78', MA, 1.15, 2); p.clip = None
    return p


def chuma():
    """The end of the rule board. Somebody had glued a clean sheet over it; under the sheet there is a different hand."""
    p = Page(W, H, '#6e8a80', 106); boards(p, '#5f7f78', '#3c5a58', 44, False, 1)
    b = p.thing(box(16, -20, 230, 176), '#f2e4c0', '#c8b088', .4, 2.4, dx=5, dy=5, cast=(5, 7, '#3a5452'))
    for i, s in enumerate(('3. Ai gọi tên mình cũng đừng thưa.', '4. Sáu giờ sáng cửa mở. Ai còn thì về.')): write(p, 32, 21 + i * 21, s, 8.6, '#7a2f3a', PRINT, 1.5, 0, clip=b)
    p.line([(30, 53), (232, 53)], 1.4, '#c8b088', (1, 1), b)
    # where the paper was: cleaner board, scraps of glue
    clean = p.lay(box(26, 60, 210, 84), '#fbf2d6', b); p.rim(box(26, 60, 210, 84), 1, '#d8c496', .6, b)
    for i in range(16): x, y = 28 + 204 * p.r.random(), 62 + 80 * p.r.random(); p.lay(loop([(x, y), (x + 7, y - 2), (x + 11, y + 2), (x + 4, y + 4)]), ('#efe0b6', '#fffaea')[i % 2], clean)
    write(p, 36, 86, 'Có người gọi thật', 14.4, '#2f4a8a', MA, 2.1, -1.4, clip=clean); write(p, 36, 110, 'thì phải trả lời.', 14.4, '#2f4a8a', MA, 2.1, -1.4, clip=clean)
    p.line([(37, 118), (96, 115.6), (150, 117)], 2, '#2f4a8a', (.4, .1), clean)
    # the sheet, half off, curling down over the lower right
    p.lay(loop([(150, 150), (190, 128), (240, 92), (250, 130), (240, 168), (160, 168)]), '#d9c79c', b)
    p.thing(loop([(134, 172, 1), (164, 150), (200, 128), (236, 84, 1), (262, 92, 1), (268, 172, 1)]), '#fffdf2', '#d4cdb8', .3, 2.0, dx=4, dy=4); p.thing(loop([(236, 84, 1), (212, 104), (196, 131), (226, 124), (262, 92, 1)]), '#e9e2cc', '#b8b098', .3, 1.7, dx=2, dy=2)
    p.line([(176, 160), (206, 150), (236, 146)], 1.2, '#d4cdb8', (.3, .3))
    return p


def somo():
    """The book of the guild, open on the counter: today's page, and one from twelve years ago."""
    p = Page(W, H, '#a8683c', 107); boards(p, '#b0743f', '#7a4a2c', 42, True, 3); p.lay(oval(140, 152, 130, 14), '#7a4a2c')
    p.thing(loop([(8, 22, 1), (130, 18, 1), (256, 22, 1), (258, 152, 1), (132, 158, 1), (6, 152, 1)]), '#8a2f3a', '#5c1c2c', .3, 2.4, dx=3, dy=4)
    l = p.thing(loop([(14, 18, 1), (60, 12), (131, 20, 1), (131, 150, 1), (62, 142), (13, 147, 1)]), '#f4e6c2', '#d4bc8c', .2, 1.8, dx=-4, dy=2); rr = p.thing(loop([(131, 20, 1), (200, 12), (250, 18, 1), (251, 147, 1), (200, 142), (131, 150, 1)]), '#fcf3da', '#dcc89c', .2, 1.8, dx=4, dy=2)
    p.lay([(125, 18), (131, 20), (138, 18.4), (137, 148), (131, 150), (126, 148)], '#dcc89c'); p.line([(131, 20), (131, 150)], 1.8, '#9a7a50', (1, 1))
    for i in range(7):
        y = 44 + i * 14.4; p.line([(20, y + 2), (70, y - 3), (124, y + 2)], .8, '#d4b88a', (1, 1), l); p.line([(138, y + 2), (190, y - 3), (246, y + 2)], .8, '#e4cfa4', (1, 1), rr)
    # twelve years ago: her hand; one line, and no tick after it
    write(p, 22, 32, 'Mười hai năm trước', 6.4, '#9a7a58', PRINT, 1.05, -2, clip=l)
    for i, s in enumerate(('Xe cam. Xong.', 'Giếng làng. Xong.')): write(p, 22, 48 + i * 14.4, s, 7, '#8a7a72', NOTE, 1.1, -2, clip=l); p.line([(105, 42 + i * 14.4), (108, 46 + i * 14.4), (115, 37 + i * 14.4)], 1.7, '#4a9a5a', (.6, .6), l, 0)
    write(p, 22, 80, 'Cầu Số 9.', 9, '#2f4a8a', MA, 1.25, -2, clip=l); write(p, 22, 95, 'Có đứa nhỏ kêu.', 9, '#2f4a8a', MA, 1.25, -2, clip=l); write(p, 22, 110, 'Hai người đi.', 9, '#2f4a8a', MA, 1.25, -2, clip=l)
    p.rim(box(103, 101, 10, 10), 1.3, '#9a7a58', .7, l)                                               # the box for "done": empty
    # today
    write(p, 141, 28, 'Hôm nay', 6.4, '#a88a60', PRINT, 1.05, -2, clip=rr); write(p, 142, 62, 'Hai.', 17, '#3a2a5a', NOTE, 2.7, -2, clip=rr); write(p, 186, 60.4, 'Út.', 17, '#3a2a5a', NOTE, 2.7, -2, clip=rr)
    # the jar of ink from the parcel, a pen lying
    p.lay(oval(206, 132, 26, 7), '#c8b080', rr); p.thing(loop([(190, 108), (190, 126), (194, 132), (218, 132), (222, 126), (222, 108)]), '#5a4a9a', '#352c68', .2, 2.0, dx=5, dy=2); p.thing(oval(206, 107, 16, 5), '#2a2050', None, .1, 1.7); p.line([(194, 112), (194, 125)], 2.4, '#a89ae0', (.5, .5)); p.thing(box(195, 114, 22, 12), '#fdf6e2', None, .2, 1.2); write(p, 206, 123, 'MỰC', 6.4, '#8a2430', PRINT, 1.2, 0, True)
    p.line([(148, 126), (184, 104)], 5, INK, (1, .5)); p.line([(148, 126), (182, 105)], 3, '#e8b04a', (1, .6)); p.line([(146, 127.4), (141, 130.4)], 2.4, '#3a2a5a', (1, .3))
    return p


def apmat():
    """She has bent down to listen. Where eyes would be there is skin, sunk in. She is as close as a face can be."""
    p = Page(W, H, '#0b0a16', 111)
    for k, c in ((120, '#121226'), (92, '#1a1c36'), (66, '#232a4a')): p.lay(oval(146, 92, k * 1.25, k), c)
    R = -13; cx, cy = 140, 82
    sp = lambda pts: spin(pts, cx, cy, R)
    # hair behind the head
    p.lay(sp(loop([(70, -30), (72, 60), (60, 130), (40, 210), (250, 210), (222, 130), (208, 60), (206, -30)])), '#07060e'); p.lay(sp(loop([(76, -30), (78, 60), (68, 130), (50, 210), (240, 210), (214, 130), (202, 60), (200, -30)])), BLACK)
    for i in range(26):
        x = 58 + i * 7.2; p.line(sp([(x * .7 + 42, 10), (x, 90), (x * 1.16 - 22, 190)]), 1.5, BLACKL if i % 3 else BLACKLL, (.3, .2))
    # the neck: too long
    p.thing(sp(loop([(118, 126), (120, 160), (112, 200), (172, 200), (162, 160), (162, 126)])), BONED, BONEDD, .2, 2.0, dx=7, dy=0)
    for x in (128, 140, 151): p.line(sp([(x, 136), (x - 2, 190)]), 1.8, BONEDD, (.4, .4))
    # the face
    f = p.thing(sp(loop([(94, 50), (102, 14), (140, 0), (178, 14), (186, 50), (184, 84), (172, 116), (154, 136), (140, 140), (126, 136), (108, 116), (96, 84)])), BONE, BONED, .3, 2.4, dx=9, dy=6)
    p.lay(sp(loop([(104, 40), (110, 20), (130, 9), (148, 8), (128, 22), (114, 44)])), LIT, f)
    for q in (-1, 1):
        x = 140 + q * 20
        p.lay(sp(loop([(x - 17, 56), (x - 9, 46), (x + 8, 45), (x + 17, 55), (x + 13, 70), (x, 76), (x - 13, 71)])), BONED, f); p.lay(sp(loop([(x - 14, 57), (x - 7, 49), (x + 7, 49), (x + 14, 57), (x + 10, 68), (x, 72), (x - 11, 68)])), BONEDD, f); p.lay(sp(loop([(x - 11, 58), (x - 5, 52), (x + 6, 52), (x + 11, 58), (x + 7, 66), (x, 69), (x - 8, 66)])), SINK, f); p.lay(sp(loop([(x - 8, 59), (x, 55), (x + 8, 59), (x + 4, 64.6), (x - 4, 64.6)])), PIT, f)
        p.line(sp([(x - 11, 61), (x - 4, 65.4), (x + 5, 65.2), (x + 11, 60.4)]), 1.5, '#07060e', (.3, .3), f)                       # the lids have grown together
        for j in range(7): p.line(sp([(x - 9 + j * 3, 63 + (j % 3)), (x - 9.6 + j * 3.1, 78 + (j * 7) % 13), (x - 9 + j * 3, 88 + (j * 11) % 26)]), 1.3, SINK if j % 2 else BONEDD, (.9, .1), f)      # what has run down
        p.lay(sp(loop([(x + q * 14, 84), (x + q * 23, 74), (x + q * 26, 100), (x + q * 14, 118), (x + q * 9, 104)])), BONED, f); p.hatch(p.mask(sp(loop([(x + q * 15, 86), (x + q * 24, 78), (x + q * 26, 100), (x + q * 15, 114)]))), BONEDD, -40 * q, 3.4, 1.0, clip=f)
    p.line(sp([(141, 62), (146, 82), (138, 86)]), 2.0, BONEDD, (.3, .5), f); p.lay(sp(oval(136, 86, 1.6, 1.1)), SINK, f); p.lay(sp(oval(144, 86, 1.6, 1.1)), SINK, f)
    # the mouth, from one ear to the other, sewn up with red thread
    mouth = [(101, 92), (112, 103), (127, 109), (140, 110.6), (154, 109), (168, 102), (180, 90)]
    p.line(sp(mouth), 7.6, BONEDD, (.3, .3), f, .2); p.line(sp(mouth), 4.6, '#0a0610', (.2, .2), f, .2)
    for i in range(12):
        t = i / 11; x = 104 + 73 * t; y = 93 + 18 * (1 - (2 * t - 1) ** 2) ** .8
        p.line(sp([(x - 1.5, y - 6.4), (x + .6, y + 6.2)]), 3.6, '#5a0a1a', (.9, .9), f, 0); p.line(sp([(x - 1.5, y - 6.4), (x + .6, y + 6.2)]), 2.2, '#e02a34', (.9, .9), f, 0)
        p.lay(sp(oval(x - 1.6, y - 6.8, 1.2, 1.2)), SINK, f); p.lay(sp(oval(x + .7, y + 6.6, 1.2, 1.2)), SINK, f)
    p.lay(sp(loop([(126, 121), (140, 124), (154, 121), (148, 128), (132, 128)])), BONED, f)
    # the cap of a nurse, pinned on twelve years ago
    c = p.thing(sp(loop([(98, 20, 1), (100, -4), (112, -16), (140, -20), (170, -16), (182, -4), (184, 20, 1), (164, 6), (140, 2), (116, 6)])), '#d6dcd6', '#8a9cac', .3, 2.4, dx=6, dy=5)
    p.line(sp([(99, 10), (116, -2), (140, -6), (165, -2), (183, 10)]), 4.4, '#7a1624', (.9, .9), c); p.lay(sp(loop([(150, -12), (166, -8), (174, 2), (160, 0)])), '#a8b0a8', c); p.lay(sp(oval(120, -4, 5, 3)), '#9a8a7a', c)
    # wet hair over it
    for pts, w, l in (([(132, -8), (106, 24), (97, 70), (101, 122), (94, 176)], 9, 2), ([(146, -8), (174, 22), (184, 66), (182, 118), (188, 180)], 9, 1), ([(136, -8), (122, 20), (112, 44), (110, 74)], 5, 1), ([(142, -8), (150, 26), (146, 52), (149, 100), (145, 128)], 4, 2), ([(150, -8), (166, 20), (171, 50), (168, 84)], 4.4, 1), ([(128, -8), (112, 16), (103, 40)], 5, 0)): _strand(p, sp(pts), w, l)
    # the fingers have hold of the edge of what one hides behind
    p.thing(box(-6, 148, 280, 30), '#5a4236', '#38282a', .3, 2.4, dx=0, dy=8); p.line([(-4, 151), (268, 151)], 1.8, '#8a6a4e', (1, 1))
    for i, (x, y) in enumerate(((26, 139), (40, 133), (54, 134), (67, 141))): _finger(p, [(x + 9 - i * 1.4, y - 12), (x - 1, y + 4), (x - 5 + i * 1.2, 164)], 6.4)
    for i, (x, y) in enumerate(((214, 140), (227, 133), (241, 134), (254, 141))): _finger(p, [(x - 9 + i * 2, y - 12), (x, y + 4), (x + 2 + i * 1.2, 164)], 6.4)
    return p


def mecon():
    """The photograph on the desk of the ward. The boy has her cap on; it is much too large for him."""
    p = Page(W, H, '#4a5e66', 112)
    for x in range(-6, W, 28): p.lay(box(x, 0, 14, H), '#435660')
    p.lay(spin(box(50, 8, 176, 156), 132, 84, -3), '#2a3840'); m = p.thing(spin(box(44, 3, 176, 156), 132, 82, -3), '#fbf0d6', '#d6c39c', .3, 2.0)
    ph = p.thing(spin(box(54, 13, 156, 120), 132, 82, -3), '#8ab0a4', None, .2, 1.4); p.clip = ph
    p.lay(box(40, 0, 190, 70), '#a4c4b0')
    # the medicine cupboard behind them: bottles in rows, a clock
    p.thing(box(60, 18, 112, 66), '#e8ecd8', '#b4c0ac', .3, 1.8, dx=0, dy=4)
    for j in range(3):
        y = 37 + j * 20; p.lay(box(64, y - 15, 104, 16), '#6e9a90'); p.line([(64, y + 1.4), (168, y + 1.4)], 2.2, '#c8d0b8', (1, 1))
        for i in range(9): x = 70 + i * 11.4; h = 7 + (i * 5 + j * 3) % 5; c = ('#c87a3a', '#f4ecd0', '#4a8a5a', '#b84a40', '#5a7ab0')[(i * 2 + j) % 5]; p.thing(box(x - 3.4, y - h, 7, h), c, None, .1, 1.0); p.lay(box(x - 1.8, y - h - 2.4, 3.8, 2.6), '#5a4a4a'); p.lay(box(x - 2.4, y - h * .62, 5, 2.4), '#fbf6e4')
    p.thing(oval(192, 38, 13, 13), '#fbf6e4', '#d0c8b0', .2, 1.7); p.line([(192, 38), (192, 29)], 1.5, INK, (1, 1)); p.line([(192, 38), (198, 41)], 1.5, INK, (1, 1))
    p.thing(box(40, 118, 190, 30), '#a8683c', '#74442e', .3, 2.0, dx=0, dy=6)
    # she: a nurse's white, hair tied, a brass badge
    p.thing(loop([(88, 62), (88, 42), (100, 32), (116, 33), (126, 44), (127, 64), (122, 80), (94, 80)]), '#2a2236', '#171222', .2, 1.7)
    p.thing(loop([(76, 150, 1), (78, 104), (88, 90), (102, 84), (112, 84), (126, 90), (134, 106), (136, 150, 1)]), '#dfe8e4', '#a8bcc4', .3, 1.9, dx=5, dy=2); p.line([(110, 85), (118, 92), (122, 110), (118, 146)], 1.3, '#7c909c', (.6, .6))
    p.thing(box(86, 108, 15, 6), '#e0b04c', '#9a7030', .1, 1.1); p.line([(88, 111), (99, 111)], 1.2, '#6a4a20', (1, 1))
    p.thing(loop([(100, 88), (101, 74), (113, 74), (114, 88), (107, 92)]), '#dca47c', None, .1, 1.2); f = p.thing(oval(107, 60, 15, 17), '#f4c8a0', '#dca47c', .2, 1.8, dx=3, dy=2)
    for q in (-1, 1): p.thing(oval(107 + q * 15.4, 63, 2.6, 4), '#f0bc94', None, .1, 1.2)
    p.thing(loop([(90, 60, 1), (91, 45), (102, 37), (112, 37, 1), (104, 46), (97, 52), (93, 60)]), '#2a2236', '#171222', .2, 1.6); p.thing(loop([(110, 37, 1), (120, 41), (125, 52), (124, 62, 1), (119, 54), (112, 47)]), '#2a2236', '#171222', .2, 1.6); p.line([(96, 44), (103, 39.6), (108, 38.6)], 1.6, '#6a5e84', (.3, .3))
    p.thing(loop([(90, 74), (83, 86), (82, 104), (87, 122), (92, 104), (95, 88), (97, 78)]), '#2a2236', '#171222', .2, 1.7)
    for y in (88, 98, 108): p.line([(83.4, y - 1), (88, y + 2.4), (92.6, y - 1.6)], 1.2, '#6a5e84', (.5, .5))
    p.line([(84, 113), (91, 113)], 3, '#d8504a', (1, 1))
    for q in (-1, 1): p.lay(oval(107 + q * 5.6, 61, 1.8, 2.4), INK); p.line([(107 + q * 9, 56), (107 + q * 3, 55.4)], 1.3, '#2a2236', (.3, .8)); p.lay(oval(107 + q * 9, 67, 3, 2), '#ee9a86', f)
    p.line([(101, 68), (107, 72), (113, 68)], 1.7, '#a83a3a', (.6, .6), None, 0)
    # he, on her lap: seven, a front tooth missing, her cap down to his eyebrows
    p.thing(loop([(134, 150, 1), (134, 118), (142, 108), (156, 104), (170, 108), (178, 118), (180, 150, 1)]), '#5ab06a', '#37784a', .3, 1.9, dx=4, dy=2); p.thing(loop([(150, 104), (156, 112), (163, 104)]), '#fff2dc', None, .1, 1.1)
    h = p.thing(oval(156, 86, 17.6, 18), '#f4c8a0', '#dca47c', .2, 1.8, dx=3, dy=3); p.thing(loop([(138, 86), (139, 70), (150, 63), (164, 64), (174, 72), (175, 86), (168, 76), (156, 73), (145, 77)]), '#3a2832', '#221722', .2, 1.7)
    c = p.thing(loop([(133, 80, 1), (135, 62), (144, 52), (157, 49), (171, 53), (179, 63), (181, 80, 1), (168, 73), (156, 71), (144, 74)]), '#fbf8ea', '#c4ccc8', .3, 1.9, dx=4, dy=3); p.line([(134, 72), (145, 64), (157, 61.6), (169, 65), (180, 73)], 3, '#d8504a', (1, 1), c)
    for q in (-1, 1): p.lay(oval(156 + q * 6.4, 87, 2, 2.7), INK); p.lay(oval(156 + q * 6.4 - .7, 86, .8, .8), '#ffffff'); p.lay(oval(156 + q * 10, 94, 3, 2), '#ee9a86', h)
    p.thing(loop([(148, 95, 1), (164, 95, 1), (161, 101), (156, 102.4), (151, 101)]), '#8a2a34', None, .1, 1.3); p.lay(box(150, 95.6, 5, 2.6), '#ffffff'); p.lay(box(159, 95.6, 3.4, 2.6), '#ffffff')
    p.thing(loop([(126, 116), (134, 112), (150, 118), (154, 126), (146, 130), (130, 126)]), '#dfe8e4', '#a8bcc4', .2, 1.6); p.thing(loop([(150, 118), (160, 119), (164, 124), (160, 129), (150, 128)]), '#f4c8a0', '#dca47c', .1, 1.4)
    for i in range(3): p.line([(155, 121 + i * 2.6), (163, 122 + i * 2.4)], 1.0, '#b87a5a', (.6, .6))
    p.clip = m; write(p, 62, 148, 'Hết ca má về với con liền.', 9.4, '#3f4a78', NOTE, 1.3, -3); p.clip = None
    return p


def codieu():
    """The threads have come out of her mouth. She holds the face of somebody she can only know with her hands."""
    p = Page(W, H, '#c98a5c', 113)
    for k, c in ((190, '#d89c66'), (150, '#e8b478'), (108, '#f4cc90'), (70, '#fbe0ac')): p.lay(oval(150, 66, k, k * .8), c)
    for x, y, r in ((22, 30, 3), (44, 60, 2), (236, 34, 3), (248, 78, 2), (206, 18, 2), (74, 20, 2), (18, 96, 2), (226, 112, 2)): p.lay(oval(x, y, r, r), '#fff4d0')
    # the hair lets go: it hangs down slack, and the red thread out of it
    for i, (pts, w) in enumerate((([(-6, 10), (12, 60), (6, 120), (16, 172)], 8), ([(270, 0), (252, 50), (258, 110), (248, 172)], 8), ([(24, -6), (32, 40), (24, 84), (34, 126)], 6), ([(240, -6), (236, 24), (242, 44)], 5))): _strand(p, pts, w, 2 if i % 2 else 1)
    for pts in ([(18, 20), (26, 60), (18, 96), (24, 130)], [(256, 20), (246, 52), (252, 84)]): p.line(pts, 1.8, '#c0303a', (.8, .3))
    # her hair
    p.thing(loop([(52, 176), (46, 110), (56, 54), (80, 20), (112, 12), (140, 28), (146, 60), (132, 100), (128, 176)]), BLACK, '#07060e', .3, 2.4)
    for i in range(9): p.line([(66 + i * 7, 26 + abs(i - 5) * 4), (54 + i * 6, 90), (52 + i * 8, 174)], 1.6, BLACKLL if i % 3 == 0 else BLACKL, (.3, .3))
    # him: green pack, hair in his eyes, the blue headset pushed down to his neck
    p.thing(loop([(150, 178, 1), (154, 142), (168, 126), (196, 122), (222, 128), (240, 146), (246, 178, 1)]), '#4f7ab8', '#35507e', .3, 2.0, dx=5, dy=2); p.thing(loop([(222, 126), (240, 120), (262, 132), (268, 178, 1), (232, 178, 1), (230, 144)]), '#4a9a5c', '#2e6a42', .3, 1.9); p.line([(196, 126), (214, 150), (212, 178)], 6, '#2e6a42', (1, 1))
    p.thing(loop([(180, 128), (182, 110), (206, 108), (210, 128), (195, 138)]), '#dca47c', '#b87a5a', .1, 1.6)
    f2 = p.thing(loop([(166, 84), (170, 58), (190, 46), (212, 52), (222, 74), (218, 98), (204, 116), (188, 118), (174, 108)]), '#f4c8a0', '#dca47c', .3, 2.0, dx=5, dy=3)
    p.thing(loop([(164, 80), (160, 56), (178, 34), (206, 32), (228, 46), (232, 74), (224, 92), (220, 72), (208, 62), (196, 70), (186, 60), (174, 72)]), '#2e2434', '#1a1422', .3, 2.0)
    for x, y in ((180, 85), (202, 85)): p.line([(x - 6, y - 1), (x, y + 2.6), (x + 6, y - 1)], 2.0, INK, (.5, .5), None, 0)                    # his eyes are shut
    for x in (177, 203): p.line([(x, 90), (x - 1, 98), (x + .6, 106)], 2.6, '#a8dcec', (.4, .9)); p.lay(oval(x + .6, 107, 1.8, 2.3), '#e8fbff')
    p.line([(172, 76), (184, 78)], 2.0, '#2e2434', (.4, .8)); p.line([(198, 78), (210, 76)], 2.0, '#2e2434', (.8, .4)); p.line([(191, 88), (188, 96), (192, 97)], 1.5, '#b87a5a', (.4, .7)); p.line([(183, 106), (191, 103.6), (199, 106)], 1.9, '#8a3a3a', (.5, .5), None, 0)
    p.line([(172, 118), (180, 134), (198, 138), (214, 132), (220, 116)], 7.4, INK, (1, 1)); p.line([(172, 118), (180, 134), (198, 138), (214, 132), (220, 116)], 4.6, '#3f86d8', (1, 1)); p.line([(174, 122), (182, 133), (196, 136)], 1.4, '#a4d8ff', (.6, .6))
    # her face, from the side a little: hollow still, but it is a face again
    p.thing(loop([(92, 112), (94, 138), (84, 160), (128, 164), (122, 138), (124, 112)]), BONED, BONEDD, .2, 1.9)
    p.thing(loop([(44, 178, 1), (52, 160), (76, 148), (104, 152), (130, 148), (146, 160), (152, 178, 1)]), '#dfe8e4', '#a8bcc4', .3, 2.0, dx=3, dy=4)
    f = p.thing(loop([(76, 70), (80, 40), (104, 26), (128, 34), (138, 60), (138, 84), (130, 106), (116, 122), (102, 122), (86, 106)]), '#dfe6da', '#aebcc4', .3, 2.2, dx=-5, dy=4)
    p.lay(loop([(110, 34), (128, 40), (135, 60), (134, 78), (126, 56)]), '#fff6e0', f)
    for x, w in ((96, 11), (122, 10)):
        p.lay(oval(x, 68, w, 7.4), '#aebcc4', f); p.lay(oval(x, 68.6, w * .74, 5), '#7c8ca6', f); p.line([(x - w * .7, 69), (x, 72.6), (x + w * .7, 69)], 1.9, '#2a2a46', (.4, .4), f, 0)
        p.line([(x - 1, 75), (x - 2, 88), (x, 98)], 2.8, '#a8dcec', (.4, .9), f); p.lay(oval(x, 99, 1.8, 2.4), '#e8fbff', f)
    p.line([(111, 70), (115, 86), (109, 89)], 1.6, '#8a9ab0', (.3, .6), f)
    p.line([(94, 100), (102, 105), (112, 106), (122, 103), (128, 98)], 2.4, '#6a2a3a', (.4, .4), f, 0)                                                     # she smiles; only the holes are left of the thread
    for x, y in ((92, 96), (100, 100), (108, 101.6), (117, 100), (126, 95), (95, 105), (103, 110), (112, 111), (121, 108)): p.lay(oval(x, y, 1.1, 1.1), '#7c8ca6', f)
    p.line([(98, 100), (96, 116), (102, 128)], 1.6, '#b0303a', (.8, .8)); p.line([(121, 107), (124, 120)], 1.6, '#b0303a', (.8, .8))
    for pts, w, l in (([(106, 18), (82, 40), (74, 84), (78, 130), (68, 170)], 8, 2), ([(112, 18), (134, 40), (143, 66), (140, 92)], 5, 1), ([(108, 18), (100, 32), (90, 46)], 5, 1)): _strand(p, pts, w, l)
    # both hands on his cheeks
    p.thing(loop([(92, 178, 1), (112, 146), (140, 122), (154, 112), (164, 122), (150, 142), (130, 178, 1)]), '#dfe8e4', '#a8bcc4', .3, 1.9, dx=3, dy=4); p.thing(loop([(140, 124), (152, 108), (164, 100), (172, 108), (164, 122), (152, 134)]), BONE, BONED, .2, 1.7)
    for x, y, u, v in ((160, 101, 168, 80), (166, 105, 178, 92), (169, 110, 184, 101), (170, 116, 185, 112)): _finger(p, [(x - 4, y + 3), ((x + u) / 2, (y + v) / 2 - 2.4), (u, v)], 5.2)
    p.thing(loop([(236, 74), (248, 72), (254, 84), (252, 100), (243, 108), (234, 102)]), BONE, BONED, .2, 1.8); p.thing(loop([(244, 100), (254, 92), (276, 104), (276, 134), (258, 124)]), '#dfe8e4', '#a8bcc4', .3, 1.9, dx=3, dy=4)
    for x, y, u, v in ((236, 72, 217, 78), (238, 80, 215, 87), (238, 89, 215, 96), (236, 97, 216, 104)): _finger(p, [(x + 6, y + 4), ((x + u) / 2, (y + v) / 2 - 1.6), (u, v)], 5.2)
    return p


NAMES = ['cotdien', 'matkinh', 'duoiban', 'bensuong', 'quaybong', 'chuma', 'somo', 'apmat', 'mecon', 'codieu']
