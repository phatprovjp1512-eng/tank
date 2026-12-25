"""What one finds, sees and is given in the last two parts of Chuyến Bay 07 (dist/landing.js): Sáo's drawing of the evening,
the lighthouse through the window of the cockpit (left, ahead, right), and the photograph at the end. Drawn like bay_anh.py."""
from math import cos, pi, sin

from bay_anh import H, PAPER, PAPERD, SEPIA, W, _hole, boards, sheet
from chu import KID, PRINT, write
from ks_anh import _wings
from net import INK, Page, box, loop, mix, oval, spin


def _chute(p, x, y, k, c, m, who=True):
    p.thing(loop([(x - 9 * k, y), (x - 7.4 * k, y - 6 * k), (x, y - 9 * k), (x + 7.4 * k, y - 6 * k), (x + 9 * k, y), (x + 4.5 * k, y - 1.2 * k), (x, y), (x - 4.5 * k, y - 1.2 * k)]), c, mix(c, INK, .25), .3, 1.1, clip=m, dx=1, dy=1.4)
    for q in (-8.4, -3, 3, 8.4): p.line([(x + q * k, y - .4), (x, y + 11 * k)], .7, '#4a4a6a', (.6, .6), m)
    if who: p.lay(oval(x, y + 12 * k, 1.9 * k, 2.1 * k), '#3a3a58', m); p.line([(x, y + 13 * k), (x, y + 17.4 * k)], 2.2 * k, '#3a3a58', (.8, .8), m)


def haimuoidu():
    """A page out of the log of the radio post: he counted them with his pencil, one by one."""
    p = Page(W, H, '#6a4a34', 51); boards(p, '#74523a', '#4e3426', 40, True, 2); p.lay(spin(box(18, 10, 236, 156), 134, 88, 1), '#3a261c')
    m, at = sheet(p, 14, 5, 236, 156, 1, '#fbf3de', '#d8c7a0', None, .6, 1.9, 0); page = p.clip; p.clip = m
    for i in range(6): p.line([(14, 132 + i * 0), (14, 132)], .1, '#fbf3de')
    p.lay(loop([(22, 14), (242, 18), (242, 120), (22, 116)]), '#f4d8a8', m)
    for y, c in ((14, '#e8b48a'), (30, '#efc494'), (46, '#f4d2a0'), (62, '#f8deb0')): p.lay(loop([(22, y), (242, y + 4), (242, y + 26), (22, y + 22)]), c, m)
    p.lay(loop([(22, 100), (120, 96), (242, 102), (242, 121), (22, 117)]), '#7aa88a', m); p.lay(loop([(150, 97), (200, 92), (242, 99), (242, 108), (160, 106)]), '#5c8f78', m)
    p.lay(oval(206, 84, 11, 11), '#ffefc4', m)
    p.rim(loop([(22, 14, 1), (242, 18, 1), (242, 120, 1), (22, 116, 1)]), 1.4, '#7a6a5a', .4, m)
    # the plane, small and going away
    p.thing(loop([(196, 30), (210, 27), (226, 29), (232, 26), (233, 32), (224, 34), (204, 35)]), '#f6efe0', '#c8b8a0', .2, 1.1, clip=m, dx=1, dy=1.4); p.line([(208, 32), (203, 40)], 2, '#8a7a6a', (.8, .4), m)
    spots = [(40, 34), (62, 28), (84, 36), (108, 27), (132, 34), (156, 28), (180, 40), (38, 60), (118, 58), (134, 58), (62, 58), (88, 62), (162, 60), (184, 68), (44, 90), (68, 88), (94, 92), (120, 90), (146, 90), (168, 92)]
    for i, (x, y) in enumerate(spots):
        _chute(p, x, y, .82, ('#e8703a', '#fbf6ea', '#4a9ac0', '#f0b84a')[i * 3 % 4], m)
    for i, (x, y) in enumerate(spots):
        if i not in (8, 9): write(p, x + 7, y - 5.4, str(i + 1), 6, '#5a3a6a', PRINT, 1, 0, clip=m)
    p.line([(118, 70), (126, 73), (134, 70)], 1.4, '#c8302e', (.6, .6), m); p.rim(oval(126, 61, 18, 15.4), 1.3, '#c8302e', .4, m, .6); write(p, 143, 53, '9, 10', 6.6, '#c8302e', PRINT, .9, 0, clip=m)
    write(p, 26, 133, '17:58. Đếm được hai mươi cái dù.', 8.2, '#3a4a7a', PRINT, 1.2, 1, clip=m); write(p, 26, 147, 'Có hai cái cột chung một dây.', 8.2, '#3a4a7a', PRINT, 1.2, 1, clip=m)
    p.clip = page
    p.thing(spin(box(190, 152, 62, 7), 220, 156, -14), '#e8b03a', '#b8802a', .3, 1.5, dx=1, dy=2); p.thing(spin(loop([(190, 152, 1), (180, 155.4), (190, 159, 1)]), 220, 156, -14), '#f4dcb8', None, .2, 1.3)
    return p


def _window(k):
    """k: -1, 0, 1. Fog, and one lamp that goes round; the instruments are dead."""
    p = Page(W, H, '#1c2030', 60 + k); p.lay(box(10, 8, 244, 112), '#8a9ab0')
    for y, c in ((8, '#76869e'), (34, '#8596ac'), (60, '#96a6b8'), (86, '#a8b6c4')): p.lay(box(10, y, 244, 34), c)
    r = p.r; x, y = 132 + k * 74, 66
    # the beam, then the lamp, then how the fog eats it
    for a, c in ((26, '#a6b0b4'), (18, '#c2c4b4'), (10, '#e6dcae')): p.lay(loop([(x, y - 2, 1), (x - 190, y - 20 - a * 2, 1), (x - 190, y - 30 + a * 2, 1), (x, y + 2, 1)]), c, p.mask(box(10, 8, 244, 112))); p.lay(loop([(x, y - 2, 1), (x + 190, y + 8 - a * 2, 1), (x + 190, y + a * 2, 1), (x, y + 2, 1)]), c, p.mask(box(10, 8, 244, 112)))
    pane = p.mask(box(10, 8, 244, 112))
    for q, c in ((30, '#c8c8b4'), (20, '#ece0a8'), (11, '#fff2bc'), (5.4, '#ffffff')): p.lay(oval(x, y, q, q), c, pane)
    p.thing(loop([(x - 7, 120, 1), (x - 4, y + 8, 1), (x + 4, y + 8, 1), (x + 7, 120, 1)]), '#5c6a80', '#46546a', .2, 1.2, clip=pane, ink='#3a465a'); p.lay(loop([(x - 34, 124), (x - 18, 106), (x + 4, 101), (x + 26, 108), (x + 40, 124)]), '#54647a', pane)
    for i in range(16): u, v = 14 + 236 * r.random(), 14 + 98 * r.random(); p.lay(oval(u, v, 20 + 16 * r.random(), 3 + 2 * r.random()), ('#93a3b5', '#a3b1c0', '#8494a9')[i % 3], p.less(pane, p.mask(oval(x, y, 24, 24))))
    for i in range(10): u, v = 16 + 232 * r.random(), 12 + 96 * r.random(); p.line([(u, v), (u - 3, v + 9)], .9, '#dfe8f0', (.8, .1), pane)
    # frame: three panes, the coaming, needles that lie still
    p.thing(loop([(0, 0, 1), (264, 0, 1), (264, 14, 1), (0, 14, 1)]), '#3a4460', '#2a3248', .2, 1.8, dx=1, dy=3)
    for u in (0, 90, 166, 250): p.thing(box(u, 0, 10 if u in (90, 166) else 14, 124), '#3a4460', '#2a3248', .2, 1.7, dx=2, dy=1)
    p.thing(loop([(-4, 122, 1), (268, 122, 1), (268, 172, 1), (-4, 172, 1)]), '#2a2f42', '#1e2232', .2, 1.9, dx=1, dy=3)
    for i, u in enumerate((34, 76, 188, 230)):
        p.thing(oval(u, 146, 15, 15), '#d8d4c0', '#a8a490', .2, 1.7, dx=2, dy=2); p.line([(u, 146), (u - 9, 153)], 1.8, '#c8302e', (.8, .5))
        for t in range(7): a = pi * (.9 + t * .2); p.line([(u + 11 * cos(a), 146 + 11 * sin(a)), (u + 13.4 * cos(a), 146 + 13.4 * sin(a))], 1.2, '#3a3a4a', (1, 1))
    # both hands of the captain on the wheel: seen from behind, sleeves with four stripes
    p.line([(100, 172), (102, 142), (112, 133)], 6.4, '#14161f', (1, 1)); p.line([(164, 172), (162, 142), (152, 133)], 6.4, '#14161f', (1, 1)); p.line([(100, 154), (164, 154)], 6, '#14161f', (1, 1))
    p.thing(box(120, 146, 24, 16), '#4a5470', '#38415a', .2, 1.6); write(p, 132, 158, '07', 9, '#f0e4b0', PRINT, 1.6, 0, True)
    for q in (-1, 1):
        cx = 132 + q * 32; p.thing(loop([(cx + q * 26, 176, 1), (cx + q * 20, 158), (cx + q * 6, 150), (cx - q * 2, 158), (cx + q * 4, 176, 1)]), '#3f4f7c', '#2a3658', .3, 1.8, dx=2, dy=3)
        for i in range(3): p.line([(cx + q * (5 + i * 4.4) - 2, 151.6 + i * 1.4), (cx + q * (1 + i * 4.4), 161 + i * 2)], 1.7, '#f0c25a', (.9, .9))
        p.thing(loop([(cx + q * 6, 150), (cx + q * 5, 140), (cx - q * 1, 136), (cx - q * 7, 139), (cx - q * 7, 148), (cx - q * 2, 154)]), '#e8b088', '#c08a68', .3, 1.7, dx=2, dy=2)
        for i in range(3): p.line([(cx - q * 6.6, 141.4 + i * 3.4), (cx - q * 1.4, 140.6 + i * 3.4)], 1, '#7a4a3a', (.2, .6))
    return p


def dentrai(): return _window(-1)
def dentruoc(): return _window(0)
def denphai(): return _window(1)


def _face(p, x, y, k, skin, hair, coat, m, kind='', smile=True):
    """Somebody in a photograph, from the chest up."""
    dark = mix(coat, INK, .3); p.thing(loop([(x - 11 * k, y + 27 * k, 1), (x - 9.4 * k, y + 13 * k), (x - 4 * k, y + 9.4 * k), (x + 4 * k, y + 9.4 * k), (x + 9.4 * k, y + 13 * k), (x + 11 * k, y + 27 * k, 1)]), coat, dark, .2, 1.4, clip=m, dx=2, dy=1)
    if kind == 'na':
        for q in (-1, 1): p.thing(oval(x + q * 8.6 * k, y - 4.4 * k, 3.7 * k, 4.4 * k, q * 20), hair, None, .2, 1.2, clip=m)
    p.thing(oval(x, y, 7.4 * k, 8 * k), skin, mix(skin, '#7a3a2a', .3), .2, 1.4, clip=m, dx=1.6, dy=1.4)
    if kind in ('mu', 'soatve'):
        p.thing(loop([(x - 10 * k, y - 6 * k), (x - 8 * k, y - 11.4 * k), (x, y - 13 * k), (x + 8 * k, y - 11.4 * k), (x + 10 * k, y - 6 * k), (x, y - 4 * k)]), '#3f55a0' if kind == 'soatve' else '#3a4a78', '#28345c', .2, 1.4, clip=m, dx=1, dy=2); p.line([(x - 8 * k, y - 5 * k), (x, y - 3.4 * k), (x + 8 * k, y - 5 * k)], 2, '#1a1a2a', (.4, .4), m); p.lay(oval(x, y - 9 * k, 2 * k, 1.6 * k), '#f0c25a', m)
    elif kind == 'non':
        p.thing(loop([(x - 13 * k, y - 4 * k), (x, y - 14 * k), (x + 13 * k, y - 4 * k), (x, y - 2.4 * k)]), '#ecd08a', '#c8a45a', .2, 1.4, clip=m, dx=1, dy=2)
    else:
        p.thing(loop([(x - 7.6 * k, y + (3 if kind == 'dai' else -1) * k), (x - 8 * k, y - 6 * k), (x - 2 * k, y - 10 * k), (x + 5 * k, y - 9.4 * k), (x + 8 * k, y - 5 * k), (x + 7.6 * k, y + (3 if kind == 'dai' else -1) * k), (x + 5 * k, y - 4 * k), (x - 4 * k, y - 4.6 * k)]), hair, None, .3, 1.3, clip=m)
    if kind == 'soatve':                                          # two lights in the shadow of the collar, as ever. This time they are bent like a smile
        p.lay(oval(x, y + .6 * k, 6.6 * k, 6.4 * k), '#1a1428', m)
        for q in (-1, 1): p.line([(x + q * 3 * k - 1.9 * k, y + 1.4 * k), (x + q * 3 * k, y - .6 * k), (x + q * 3 * k + 1.9 * k, y + 1.4 * k)], 1.7, '#fff0a8', (.8, .8), m, 0)
        return
    for q in (-1, 1): p.lay(oval(x + q * 2.7 * k, y + .6 * k, 1.0 * k, 1.3 * k), '#2a1a28', m)
    p.line([(x - 2.4 * k, y + 3.8 * k), (x, y + (5.4 if smile else 3.8) * k), (x + 2.4 * k, y + 3.8 * k)], 1.1, '#8a3a34', (.6, .6), m, 0)


def chupchung():
    """The photograph Phát took at last: everybody of flight 07 before the plane, on the ground, and nobody missing."""
    p = Page(W, H, '#5a7a8a', 71)
    for x in range(-6, W, 28): p.lay(box(x, 0, 13, H), '#62849a')
    p.lay(spin(box(14, 9, 242, 156), 134, 88, -1), '#2c3f4c'); m = p.thing(spin(box(9, 3, 242, 156), 131, 82, -1), '#fdf8ea', '#d8cdb0', .3, 2.0); p.clip = m
    ph = p.thing(spin(box(17, 10, 226, 126), 131, 82, -1), '#ffd6a0', None, .2, 1.4); page = p.clip; p.clip = ph
    for y, c in ((8, '#f0a07a'), (26, '#f8b888'), (44, '#fccc98'), (60, '#ffe0ae')): p.lay(box(10, y, 246, 22), c)
    p.lay(oval(214, 52, 13, 13), '#fff2c4'); p.lay(loop([(10, 76), (90, 72), (180, 74), (256, 72), (256, 150), (10, 150)]), '#7ab06a'); p.lay(loop([(60, 84), (210, 82), (256, 100), (256, 140), (10, 140)]), '#8d949c')
    # the plane, its nose to us
    for q in (-1, 1):
        p.thing(loop([(128 + q * 22, 62), (128 + q * 104, 54), (128 + q * 108, 60), (128 + q * 22, 74)]), '#e2ebee', '#a8bcc6', .2, 1.7, dx=1, dy=4); p.thing(oval(128 + q * 58, 66, 12, 11), '#c6d6dc', '#93a8b4', .2, 1.6); p.lay(oval(128 + q * 58, 66, 7, 6.4), '#3a3f52'); p.line([(128 + q * 58 - 16, 60), (128 + q * 58 + 16, 72)], 2.4, '#2a2f42', (.5, .5)); p.lay(oval(128 + q * 58, 66, 3, 3), '#c8402e')
    p.thing(loop([(120, 30), (124, 11), (133, 11), (137, 30)]), '#d8402e', '#a42c22', .2, 1.6); p.thing(oval(128, 58, 35, 35), '#eef4f4', '#b4c6ce', .2, 2.0, dx=6, dy=4); p.lay(loop([(94, 62), (162, 62), (160, 72), (96, 72)]), '#d8402e', p.mask(oval(128, 58, 34, 34)))
    for q in (-1, 1): p.thing(loop([(128 + q * 3, 38), (128 + q * 22, 41), (128 + q * 26, 53), (128 + q * 3, 53)]), '#6ab0cc', '#4a8aa8', .2, 1.6, dx=1, dy=2)
    write(p, 128, 71, '07', 9, '#fff4d8', PRINT, 1.8, 0, True)
    # rows: the ones behind stand on the crate nobody needs any more
    S0, S1, S2 = '#f4c8a0', '#e0a880', '#c89070'
    back = [(30, '#5a3a2a', '#c8503a', ''), (54, '#2a2030', '#4a8a78', 'dai'), (78, '#8a8a96', '#7a5a9a', ''), (102, '#3a2a28', '#e0a03a', ''), (154, '#4a3428', '#4a72a8', ''), (178, '#2a2030', '#b85a7a', 'dai'), (202, '#a8a4a8', '#5a8a4a', ''), (227, '#3a2a28', '#c87a3a', 'non')]
    for i, (x, h, c, k) in enumerate(back): _face(p, x, 86 + (i % 2) * 2, .92, (S0, S1, S2)[i % 3], h, c, ph, k)
    front = [(22, '#8a8a96', '#6a7a4a', ''), (47, '#2a2030', '#d86a4a', 'dai'), (71, '#5a3a2a', '#3a7a9a', ''), (188, '#2a2030', '#8a6ab0', ''), (212, '#c8c4c8', '#a85a4a', ''), (237, '#5a3a2a', '#4a9a6a', 'dai')]
    for i, (x, h, c, k) in enumerate(front): _face(p, x, 108 + (i % 2) * 2, 1.02, (S1, S0, S2)[i % 3], h, c, ph, k)
    _face(p, 164, 103, 1.12, S1, '#3a2a28', '#3f55a0', ph, 'soatve'); _face(p, 97, 104, 1.1, S0, '#c8c4c8', '#8a5a7a', ph, 'dai')
    _face(p, 131, 100, 1.2, S0, '#9a94a0', '#3a4a78', ph, 'mu'); _wings(p, 131, 89, .5, '#f0c25a', ph)
    p.line([(120, 116), (116, 126), (124, 130)], 7, '#3a4a78', (1, 1)); _face(p, 128, 121, .98, S0, '#5a3020', '#f0b03a', ph, 'na')
    p.line([(119, 128), (112, 120), (111, 113)], 3.4, S0, (1, .8)); p.line([(111, 113), (108, 108)], 2, S0, (1, .6)); p.line([(111, 113), (113.6, 107.4)], 2, S0, (1, .6))
    p.clip = m; write(p, 28, 150, 'Chuyến 07. Tới nơi 18:06.', 8.6, '#5a4a7a', PRINT, 1.3, -1); write(p, 184, 149, 'Đủ hết!', 9.4, '#c8302e', KID, 1.7, -2); p.clip = None
    return p


def banve07():
    """The plan the captain drew of the small plane in the hangar: white lines on blue, his doubts in red pencil."""
    W1, W2, RED, YEL = '#e8f2fa', '#8fb4d4', '#f07a62', '#ffd77a'
    p = Page(W, H, '#6a4a34', 77); boards(p, '#74523a', '#4e3426', 40, True, 2); p.lay(spin(box(17, 11, 238, 154), 134, 88, -1), '#3a261c')
    m, at = sheet(p, 13, 5, 238, 156, -1, '#2f5f92', '#234a76', None, .6, 1.9, 0); page = p.clip; p.clip = m
    for i in range(14): p.line([(12 + i * 18, 4), (15 + i * 18, 166)], .5, '#3d6fa4', (1, 1), m)
    for i in range(10): p.line([(8, 10 + i * 17), (256, 6 + i * 17)], .5, '#3d6fa4', (1, 1), m)
    # seen from the side, nose to the left
    body = loop([(48, 72), (58, 58), (84, 52), (120, 52), (168, 62), (206, 64), (206, 74), (160, 84), (100, 92), (64, 90), (50, 84)])
    p.lay(body, '#3a6da2', m); p.rim(body, 1.7, W1, .4, m)
    p.rim(loop([(194, 65, 1), (206, 38), (220, 36, 1), (214, 66, 1)]), 1.6, W1, .4, m); p.rim(loop([(182, 70, 1), (222, 67, 1), (222, 73, 1), (184, 77, 1)]), 1.4, W1, .4, m)
    glass = loop([(80, 53, 1), (90, 40), (118, 38), (132, 54, 1)]); p.lay(glass, '#4a82b8', m); p.rim(glass, 1.6, W1, .4, m); p.line([(106, 39), (107, 53)], 1.3, W1, (1, 1), m)
    wing = loop([(88, 74, 1), (146, 72, 1), (152, 78), (96, 82)]); p.lay(wing, '#5a90c4', m); p.rim(wing, 1.5, W1, .4, m)
    p.thing(oval(48, 78, 5, 6), W1, W2, .2, 1.1, clip=m, ink='#1e4068'); p.line([(46, 50), (49, 78), (46, 106)], 2.6, W1, (.4, .4), m)
    # two people fit in: a cap, and two buns
    p.lay(oval(95, 48, 4.6, 4.8), W1, m); p.line([(89, 44.6), (101, 44.6)], 2.6, YEL, (1, 1), m)
    p.lay(oval(119, 50, 3.6, 3.8), W1, m); p.lay(oval(115.4, 46.6, 1.7, 1.7), YEL, m); p.lay(oval(122.8, 46.6, 1.7, 1.7), YEL, m)
    # the wheels, and what is wrong with them
    for x in (78, 152): p.line([(x, 90 if x < 100 else 85), (x, 104)], 2, W1, (1, 1), m); p.rim(oval(x, 108, 6.4, 6.4), 1.8, W1, .4, m); p.lay(oval(x, 108, 1.8, 1.8), W1, m)
    p.rim(oval(78, 104, 15, 14), 1.8, RED, .7, m, .7); p.line([(92, 107), (98, 107)], 1.5, RED, (.8, .5), m)
    # the crank he has not got: drawn, and crossed out with a question
    p.line([(184, 91), (184, 102), (202, 102), (202, 112)], 2.4, W2, (1, 1), m); p.line([(179, 90), (189, 90)], 3, W2, (1, 1), m); write(p, 210, 97, '?', 15, RED, KID, 2, 6, clip=m)
    # measures, as on every plan
    p.line([(46, 32), (222, 29)], 1, W2, (1, 1), m)
    for x, y in ((46, 32), (222, 29)): p.line([(x, y - 4), (x, y + 4)], 1.2, W2, (1, 1), m)
    write(p, 134, 21, 'CHO CON BAY MỘT VÒNG', 7.6, YEL, PRINT, 1.1, -1, True, clip=m)
    write(p, 24, 131, 'Máy: nổ được. Chỗ ngồi: hai.', 7.8, W1, PRINT, 1.1, -1, clip=m); write(p, 100, 107, 'Càng: kẹt', 7.8, RED, PRINT, 1.2, -1, clip=m); write(p, 161, 124, 'Không có tay quay', 7.4, RED, PRINT, 1.1, -1, clip=m)
    write(p, 24, 146, 'Bay một vòng thôi. Trước 18:06 thì xuống.', 8, YEL, PRINT, 1.2, -1, clip=m)
    p.clip = page
    p.thing(spin(box(204, 152, 50, 6.4), 224, 154, 10), '#c8302e', '#8f2020', .3, 1.5, dx=1, dy=2); p.thing(spin(loop([(204, 152, 1), (195, 155.2), (204, 158.4, 1)]), 224, 154, 10), '#f4dcb8', None, .2, 1.1)
    return p


NAMES = ['banve07', 'haimuoidu', 'dentrai', 'dentruoc', 'denphai', 'chupchung']
