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


def bongkinh():
    """The window of the night train. In the glass: the two of them, and somebody who stands at the end of the carriage. Turn round, and there is nobody."""
    p = Page(W, H, '#1a2238', 101); r = p.r
    pane = p.mask(box(14, 10, 236, 128)); p.lay(box(0, 0, W, H), '#16203a'); p.lay(loop([(0, 96), (70, 84), (150, 92), (264, 80), (264, 150), (0, 150)]), '#111930')
    for x, y, c in ((34, 98, '#ffd98a'), (66, 104, '#f7b45e'), (206, 94, '#ffd98a'), (232, 102, '#f59a5a')): p.line([(x - 17, y + 1), (x + 8, y - 1)], 2.6, c, (.1, .8), pane); p.lay(oval(x + 7, y - 1, 2, 1.9), '#fff4d0', pane)
    # what the glass gives back: the carriage behind them, going away, one lamp still on at the end
    A, B, C = '#2b3a58', '#23304c', '#3d5474'
    p.lay(loop([(84, 138, 1), (114, 44, 1), (156, 44, 1), (186, 138, 1)]), A, pane); p.lay(loop([(114, 44, 1), (156, 44, 1), (152, 24, 1), (118, 24, 1)]), C, pane)
    for i in range(4):
        t = (i / 4) ** 1.4; y = 52 + 66 * t; k = .5 + 1.5 * t
        for q in (-1, 1): x = 135 + q * (24 + 44 * t); p.lay(box(x - 9 * k, y - 11 * k, 18 * k, 17 * k), B, pane); p.lay(box(x - 9 * k, y - 11 * k, 18 * k, 3 * k), C, pane)
    p.lay(oval(135, 28, 30, 15), '#4d6480', pane); p.lay(oval(135, 24, 15, 7), '#a8a88c', pane); p.lay(box(124, 19, 22, 4.4), '#ffeab0', pane)
    # her: a woman in the light of that lamp. The face is where the light does not reach
    F, F2 = '#0c1020', '#1d2740'
    p.lay(loop([(126, 82, 1), (127, 56), (129, 46), (135, 43), (141, 46), (143, 56), (144, 82, 1)]), F, pane); p.lay(loop([(129, 47), (128.6, 38), (131, 32.6), (135, 31), (139, 32.6), (141.4, 38), (141, 47), (142.6, 60), (138.6, 53), (131.4, 53), (127.4, 60)]), F, pane)
    p.line([(142, 50), (147, 58), (150, 47), (149, 40)], 3, F, (1, .7), pane)                                 # one hand is up, as when one calls somebody
    for i in range(3): p.line([(148.4 + i * .9, 41), (147.4 + i * 1.6, 36.4)], 1, F, (.9, .5), pane)
    p.line([(128.4, 40), (129.6, 34.6), (134, 31.8)], 1, '#7c8ca4', (.6, .3), pane); p.line([(126.6, 58), (126.4, 78)], 1, '#4d6480', (.5, .3), pane); p.lay(oval(135, 84, 15, 3), F2, pane)
    # the two of them, near the glass: she sleeps on his shoulder, he looks up
    for x, y, h, hd, c, cd in ((196, 116, '#6a4230', '#3e2a2c', '#3f7a5a', '#2b5648'), (160, 104, '#4a3434', '#2c2230', '#a84a48', '#6e3040')):
        p.thing(loop([(x - 25, 150, 1), (x - 22, y + 22), (x - 9, y + 13), (x + 9, y + 13), (x + 22, y + 22), (x + 25, 150, 1)]), c, cd, .3, 1.8, clip=pane, dx=4, dy=1)
        rot = -16 if x > 180 else 0; sp = lambda q: spin(q, x, y, rot)
        f = p.thing(sp(oval(x, y, 14, 15)), '#c89c88', '#8e6e74', .3, 1.7, clip=pane, dx=4, dy=2)
        p.thing(sp(loop([(x - 15, y + (12 if x > 180 else 2)), (x - 15, y - 8), (x - 7, y - 17), (x + 7, y - 17), (x + 15, y - 8), (x + 15, y + (12 if x > 180 else 2)), (x + 10, y - 4), (x, y - 7), (x - 10, y - 4)])), h, hd, .3, 1.7, clip=pane, dx=3, dy=2)
        for q in (-1, 1):
            if x > 180: p.line(sp([(x + q * 5.4 - 3, y + 1), (x + q * 5.4, y + 2.8), (x + q * 5.4 + 3, y + 1)]), 1.6, INK, (.4, .4), pane, 0)
            else: p.lay(oval(x + q * 5.4, y + .6, 3.2, 3.8), '#e6e2d4', f); p.lay(oval(x + q * 5.4 - .8, y - .2, 1.7, 2.2), INK, f); p.line([(x + q * 8.6, y - 5.6), (x + q * 2.6, y - 6.4)], 1.4, hd, (.5, .5), pane)
        p.line(sp([(x - 2.6, y + 8), (x + 2.6, y + 8)]), 1.4, '#7a4048', (.6, .6), pane, 0)
    # the glass itself: streaks of its light, a little damp
    for x, w in ((40, 15), (62, 5)): p.line([(x + 26, 8), (x - 18, 142)], w * .18, '#41567a', (.9, .9), pane, 0)
    for i in range(7): x, y = 24 + 214 * r.random(), 14 + 40 * r.random(); L = 10 + 20 * r.random(); p.line([(x, y), (x + .6, y + L * .5), (x - .4, y + L)], .9, '#5a7090', (.2, .9), pane)
    for q in (box(-6, -6, 276, 17), box(-6, 137, 276, 42), box(-6, 0, 21, 170), box(249, 0, 30, 170)): p.lay(q, '#5a7a84')
    p.rim(box(14, 10, 236, 128), 3, INK, .8); p.line([(12, 7), (252, 7)], 1.7, '#8ab0b4', (1, 1)); p.thing(box(-6, 148, 276, 8), '#3f5c68', '#2c4350', .2, 1.5, dx=0, dy=3)
    for x in (7, 257): p.lay(oval(x, 22, 2.2, 2.2), '#33505c'); p.lay(oval(x, 128, 2.2, 2.2), '#33505c')
    return p


def cotdien():
    """Out of the window of the bus. It was there for as long as one pole takes to go by."""
    p = Page(W, H, '#b4c6d0', 102); r = p.r
    for y, c in ((0, '#8fa6b8'), (34, '#9db3c2'), (66, '#adc1cc'), (98, '#bccdd4'), (128, '#a9bcc6')): p.lay(box(0, y, W, 60), c)
    pane = p.mask(box(20, 12, 224, 124))
    # poles further back, each paler than the one before
    for x, c, k in ((62, '#93aaba', .62), (28, '#a0b5c2', .42)):
        p.line([(x, 140), (x, 140 - 124 * k)], 6 * k, c, (1, 1), pane, 0); p.line([(x - 26 * k, 140 - 112 * k), (x + 26 * k, 140 - 112 * k)], 4 * k, c, (1, 1), pane, 0)
    # the pole
    D, D2 = '#33415a', '#26314a'
    p.line([(20, 26), (90, 38), (162, 28)], 1.3, D, (1, 1), pane); p.line([(162, 28), (210, 37), (250, 30)], 1.3, D, (1, 1), pane); p.line([(20, 34), (90, 45), (162, 34)], 1.1, D, (1, 1), pane); p.line([(162, 34), (210, 43), (250, 37)], 1.1, D, (1, 1), pane)
    p.thing(loop([(155, 170, 1), (157, 14, 1), (167, 14, 1), (169, 170, 1)]), D, D2, .3, 1.6, clip=pane, ink='#1c2438'); p.thing(spin(box(112, 26, 100, 7), 162, 30, -2), D, D2, .3, 1.6, clip=pane, ink='#1c2438')
    for x in (118, 134, 190, 206): p.thing(loop([(x - 3.4, 27), (x - 2.6, 19), (x + 2.6, 19), (x + 3.4, 27)]), '#54688a', D2, .1, 1.1, clip=pane, ink='#1c2438')
    p.line([(136, 33), (158, 52)], 3, D, (1, 1), pane); p.line([(188, 33), (166, 52)], 3, D, (1, 1), pane)
    # somebody sits up there, over the bar, the head down: a shape, a red tie, a case still in the hand
    F, F2 = '#2a3450', '#1f2740'
    p.line([(170, 72), (167, 87), (169, 103)], 7, F, (1, .8), pane); p.line([(181, 72), (184, 88), (181, 104)], 7, F, (1, .8), pane)
    p.lay(loop([(164, 104), (169, 101), (175, 105), (174, 109), (165, 109)]), F2, pane); p.lay(loop([(177, 105), (182, 102), (188, 106), (187, 110), (178, 110)]), F2, pane)
    p.thing(loop([(163, 76, 1), (164, 58), (161, 44), (167, 37), (178, 35), (189, 40), (191, 50), (187, 62), (188, 77, 1)]), F, F2, .3, 1.4, clip=pane, ink='#1a2136')
    p.line([(188, 43), (199, 58), (198, 74)], 5.4, F, (1, .8), pane); p.line([(165, 42), (155, 53), (156, 67)], 5.4, F, (1, .8), pane)
    p.thing(box(189, 76, 19, 14), F2, None, .3, 1.3, clip=pane, ink='#1a2136'); p.line([(194, 76), (195, 72.6), (202, 72.6), (203, 76)], 1.6, '#1a2136', (1, 1), pane, 0)
    p.thing(oval(173, 29, 8.2, 9, 20), F, F2, .3, 1.4, clip=pane, ink='#1a2136')
    p.thing([(171.6, 39), (177, 39), (176, 43.4), (179.4, 61), (176, 67), (172, 61), (172.8, 43.4)], '#e0303a', '#a01c30', .1, 1.2, clip=pane, ink='#4a1024', dx=1.2, dy=1.2); p.line([(172.6, 43), (176.2, 43)], 1, '#7a1828', (1, 1), pane, 0)
    # fog in front of him, in bands
    for i, (x, y, a, b) in enumerate(((96, 108, 70, 9), (214, 122, 76, 11), (60, 84, 58, 7), (240, 104, 30, 5), (140, 134, 120, 12), (30, 50, 46, 6))): p.lay(oval(x, y, a, b), ('#b6c8d1', '#c4d3d9', '#aabfca')[i % 3], pane)
    p.lay(oval(116, 92, 38, 4.4), '#c4d3d9', pane)
    for i in range(9):                                                                       # damp running down the glass
        x, y = 26 + 114 * r.random() + (92 if i % 4 == 3 else 0), 14 + 60 * r.random(); L = 14 + 26 * r.random(); p.line([(x, y), (x + 1, y + L * .5), (x - .4, y + L)], 1.0, '#cddae1', (.2, .9), pane)
    # the frame, somebody's hand flat on the glass
    for q in (box(-6, -6, 276, 19), box(-6, 134, 276, 42), box(-6, 0, 27, 170), box(243, 0, 30, 170)): p.lay(q, '#3d7d78')
    p.rim(box(20, 12, 224, 124), 3, INK, .8); p.line([(16, 9), (246, 9)], 1.8, '#74b8a4', (1, 1)); p.line([(17, 10), (17, 138)], 1.6, '#74b8a4', (1, 1)); p.thing(box(-6, 146, 276, 9), '#2f625f', '#234b4a', .2, 1.5, dx=0, dy=3)
    for x in (10, 254): p.lay(oval(x, 26, 2.4, 2.4), '#234b4a'); p.lay(oval(x, 128, 2.4, 2.4), '#234b4a')
    tay.hand(p, {**tay.FLAT, 'index': (6, 8, 4), 'middle': (4, 8, 4), 'ring': (6, 8, 4), 'pinky': (8, 10, 6)}, (8, 14, 18), 78, (62, 166), sleeve=('#58a878', '#2f7a5a', '#f0e0b0'), under=(4, 5, '#7f97a8'), arm=22)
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


NAMES = ['bongkinh', 'cotdien', 'duoiban', 'bensuong', 'quaybong', 'chuma', 'somo', 'apmat', 'mecon', 'codieu']
