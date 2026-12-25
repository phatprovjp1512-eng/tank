"""Five things one finds in the guesthouse (dist/hotel.js: DOCS with `pic`): a ticket in wax crayon, a note with a bear on it,
the photograph out of the safe, the one that was taken at night, and a wall full of boats. Drawn like bay_anh.py."""
from math import cos, pi, sin

from bay_anh import H, PAPER, PAPERD, SEPIA, W, _boat, _child, _figure, _hole, boards, sheet
from chu import KID, PRINT, write
from net import INK, Page, box, loop, mix, oval, spin


def vesap():
    """A ticket somebody of six has made, because the real one was given away."""
    p = Page(W, H, '#8a5c3c', 41); boards(p, '#94663e', '#6a4430', 38, True, 3)
    p.lay(spin(box(26, 34, 216, 112), 134, 88, -3), '#5a3826')
    m, at = sheet(p, 22, 24, 216, 116, -3, '#fff4d8', '#dcc79c', None, .8, 1.9, 0); page = p.clip; p.clip = m; r = p.r
    for k in range(2):                                                   # the edge, twice round, not quite where it was the first time
        q = 10 + k * 3; p.wax([(22 + q, 28 + q), (130, 24 + q + 2 * r.random()), (228 - q, 20 + q), (234 - q, 76), (230 - q, 128 - q), (120, 134 - q), (30 + q, 136 - q), (24 + q, 80), (22 + q, 28 + q)], 3, ('#c8302e', '#f0a03a')[k], m, .2, .8)
    write(p, 52, 76, 'VÉ', 25, '#7a3aa8', KID, 5.0, -4, clip=m, wax=True)
    write(p, 42, 92, 'cho người', 9.6, '#2a68b4', KID, 1.9, -3, clip=m, wax=True); write(p, 42, 106, 'cao cao đã', 9.6, '#2a68b4', KID, 1.9, -3, clip=m, wax=True); write(p, 43, 120, 'nhường vé', 9.6, '#2a68b4', KID, 1.9, -3, clip=m, wax=True)
    write(p, 134, 58, 'TỚI: NHÀ', 12.5, '#c8302e', KID, 2.5, -3, clip=m, wax=True)
    # home, as one draws it at six
    x, y = 186, 98
    for i in range(6):
        p.wax([(x - 19, y - 4 + i * 5), (x + 20, y - 5 + i * 5)], 4.6, '#f0c25a', m, .2, .5)
    p.wax([(x - 26, y - 6), (x, y - 27), (x + 27, y - 8), (x - 26, y - 6)], 3.6, '#c0502e', m, .1, .5); p.wax([(x - 14, y - 9), (x, y - 20), (x + 14, y - 10)], 5, '#c0502e', m, .2, .5)
    p.wax([(x - 4, y + 24), (x - 4, y + 9), (x + 6, y + 8), (x + 6, y + 23)], 3, '#7a3a1c', m, .1, .4); p.wax([(x + 12, y + 3), (x + 12, y + 10), (x + 18, y + 10), (x + 18, y + 3), (x + 12, y + 3)], 2, '#2a68b4', m, .1, .3)
    for i in range(3): p.wax([(x + 15 + 2 * sin(i), y - 26 - i * 6), (x + 19 + 3 * sin(i * 2), y - 30 - i * 6)], 3.4, '#9ab4c8', m, .3, .5)
    p.wax([(36, 128), (90, 126), (160, 124), (226, 122)], 4, '#4aa85a', m, .3, .6)
    p.clip = page
    for x, y, a, c in ((40, 152, 12, '#2a68b4'), (206, 156, -20, '#c8302e')):
        p.thing(spin(box(x - 17, y - 3.6, 30, 7.2), x, y, a), c, mix(c, INK, .3), .3, 1.6, dx=1, dy=2); p.thing(spin(loop([(x + 13, y - 3, 1), (x + 20, y - .8), (x + 20, y + .8), (x + 13, y + 3, 1)]), x, y, a), mix(c, '#fff4d8', .25), None, .2, 1.4)
    return p


def gau():
    """Na will not come out. Neither will Bear."""
    p = Page(W, H, '#6a4a86', 43)
    for x in range(-10, W, 26): p.lay(box(x, 0, 12, H), '#735292')
    p.lay(spin(box(30, 16, 210, 146), 134, 90, 2), '#4a3262'); m, at = sheet(p, 25, 8, 212, 146, 2, '#fdf6e4', '#d8c9a8', None, .7, 1.9, 15); page = p.clip; p.clip = m
    write(p, 40, 40, 'KHÔNG RA!', 17, '#c8302e', KID, 3.4, 1, clip=m, wax=True)
    for i, t in enumerate(('Gấu mất một', 'mắt rồi.', 'Chừng nào Gấu', 'có đủ hai mắt', 'thì con ra.')): write(p, 38, 60 + i * 15.6, t, 9.6, '#2a68b4', KID, 1.9, 2, clip=m, wax=True)
    write(p, 42, 143, 'Na', 12, '#7a3aa8', KID, 2.6, 2, clip=m, wax=True)
    x, y, c = 194, 94, '#a8683c'; r = p.r
    for q in (-1, 1):
        p.wax([(x + q * 22 + 6 * cos(t), y - 27 + 6 * sin(t)) for t in range(7)], 5, c, m, .1, .4)
        p.wax([(x + q * 20, y + 28), (x + q * 31, y + 22), (x + q * 33, y + 14)], 8, c, m, .1, .4); p.wax([(x + q * 10, y + 46), (x + q * 14, y + 56)], 9, c, m, .1, .4)
    for k in range(8):
        a = k / 8; p.wax([(x + (23 - 21 * a) * cos(t * .5), y - 10 + (20 - 18 * a) * sin(t * .5)) for t in range(14)], 6, c, m, .08, .4)
    for k in range(6):
        a = k / 6; p.wax([(x + (17 - 15 * a) * cos(t * .5), y + 30 + (20 - 18 * a) * sin(t * .5)) for t in range(14)], 6, c, m, .08, .4)
    p.wax([(x - 7 * cos(t * .6), y - 2 + 4.6 * sin(t * .6)) for t in range(11)], 4, '#f0d0a0', m, .05, .3); p.lay(oval(x, y - 4, 3.4, 2.6), '#3a2030', m); p.line([(x - 6, y + 2), (x, y + 5), (x + 6, y + 2)], 1.8, '#3a2030', (.6, .6), m)
    p.lay(oval(x - 9, y - 14, 4.2, 4.6), '#3a2030', m); p.lay(oval(x - 10.4, y - 16, 1.3, 1.4), '#fdf6e4', m)
    for u, v in (((4, -19), (14, -9)), ((14, -19), (4, -9))): p.wax([(x + u[0], y + u[1]), (x + v[0], y + v[1])], 2.6, '#c8302e', m, .05, .3)     # the eye it has lost
    p.wax([(x + 11, y - 4), (x + 12, y + 3)], 2.4, '#4a9ad8', m, .1, .3)
    p.clip = page
    for x, y, a in ((60, 12, -8), (212, 16, 10)): p.thing(spin(box(x - 17, y - 6, 34, 12), x, y, a), '#e8d28a', '#c0a45a', .5, 1.3, dx=1, dy=1.6)
    return p


def _wings(p, x, y, k, c, m=None):
    for q in (-1, 1):
        for i in range(3): p.line([(x + q * 1.5 * k, y + i * 1.4 * k), (x + q * (8 - i * 1.6) * k, y + (i * 1.5 - 1.4) * k)], 1.5 * k, c, (.8, .3), m)
    p.lay(oval(x, y + 1 * k, 1.9 * k, 2.2 * k), c, m)


def cha():
    """A man with a child on his shoulders. Somebody has scratched his face away; the cap was left."""
    s0, s1, s2, s3, s4, s5 = SEPIA; p = Page(W, H, '#39474e', 44); p.lay(loop([(-6, 100), (130, 86), (270, 104), (270, 180), (-6, 180)]), '#2c383e')
    for x in range(8, W, 30): p.line([(x, 0), (x, H)], 1.2, '#445660', (1, 1))
    p.lay(spin(box(62, 8, 150, 158), 134, 86, 3), '#1f2a30'); m = p.thing(spin(box(56, 2, 150, 158), 132, 82, 3), '#f3e6c6', '#cdb98e', .3, 2.0); p.clip = m
    ph = p.thing(spin(box(65, 11, 132, 128), 132, 82, 3), s0, None, .2, 1.4); p.clip = ph
    p.lay(loop([(50, 96), (130, 90), (220, 100), (220, 150), (50, 150)]), s1); p.line([(56, 97), (130, 90), (212, 100)], 1.2, s2, (.2, .2)); p.thing(oval(92, 40, 13, 13), '#fff8e4', None, .2, 1.0)
    p.thing(loop([(144, 62), (170, 50), (206, 46), (214, 60), (180, 72)]), s1, s2, .3, 1.5); p.thing(loop([(196, 48), (204, 26), (214, 24), (214, 52)]), s1, None, .3, 1.4)
    # he
    p.thing(loop([(100, 150, 1), (98, 112), (106, 99), (122, 94), (142, 94), (157, 100), (164, 114), (166, 150, 1)]), s4, s5, .3, 2.0, dx=5, dy=2); p.thing(loop([(124, 94), (132, 104), (140, 94)]), s0, None, .2, 1.2); p.line([(132, 102), (131, 118)], 3.4, s5, (.8, .3))
    for y in (112, 121, 130):
        for x in (120, 145): p.lay(oval(x, y, 1.7, 1.7), s1)
    _wings(p, 150, 109, .8, s0)
    p.thing(oval(132, 82, 13, 14), s1, s2, .2, 1.8, dx=2, dy=2); p.thing(loop([(111, 74), (114, 63), (132, 58), (150, 63), (154, 74), (132, 78)]), s4, s5, .3, 1.9, dx=2, dy=3); p.thing(loop([(113, 75), (132, 79), (152, 75), (150, 80), (132, 84), (116, 80)]), s5, None, .1, 1.3); _wings(p, 132, 66, .9, s0)
    # she, up there
    for q in (-1, 1): p.thing(loop([(132 + q * 11, 70, 1), (132 + q * 19, 74), (132 + q * 20, 98), (132 + q * 14, 101), (132 + q * 12, 88)]), s2, s3, .2, 1.6); p.thing(oval(132 + q * 17, 104, 5, 4), s5, None, .2, 1.3)
    p.thing(loop([(119, 64, 1), (117, 48), (124, 39), (140, 39), (147, 48), (146, 64, 1)]), s0, s1, .3, 1.8, dx=2, dy=2)
    for q in (-1, 1): p.thing(loop([(132 + q * 12, 44), (132 + q * 27, 30), (132 + q * 31, 34), (132 + q * 14, 54)]), s0, s1, .2, 1.6); p.thing(oval(132 + q * 30, 30, 3.6, 3.6), s1, None, .1, 1.2)
    for q in (-1, 1): p.thing(oval(132 + q * 14, 25, 5.4, 6.4, q * 24), s5, None, .3, 1.4)
    p.thing(oval(132, 28, 11.6, 11.8), s1, None, .2, 1.7); p.thing(loop([(120, 28), (121, 17), (132, 13), (143, 17), (144, 28), (138, 22), (126, 22)]), s5, None, .3, 1.4)
    for q in (-1, 1): p.lay(oval(132 + q * 4.6, 29, 1.4, 1.8), s5)
    p.line([(127, 33.6), (132, 37), (137, 33.6)], 1.6, s5, (.7, .7), None, 0)
    # his face: not cut out like the others. Scratched, by somebody who knew whose it was.
    r = p.r
    for i in range(34):
        a = -.9 + .5 * r.random() + (i % 2) * 1.7; L = 7 + 8 * r.random(); x, y = 132 + 13 * (r.random() - .5), 86 + 11 * (r.random() - .5); p.line([(x - L * cos(a), y - L * sin(a) * .7), (x + L * cos(a), y + L * sin(a) * .7)], .9 + .8 * r.random(), ('#fffdf2', '#f3e6c6', '#cdb98e')[i % 3], (.3, .3), ph, .4, False)
    p.clip = m; write(p, 72, 152, 'Tháng 5. Trước khi đi.', 8, '#5a4a7a', PRINT, 1.2, 3); p.clip = None
    return p


def lam():
    """What the flash caught at night: a tray of towels, four gold stripes, and a sign over a wall."""
    p = Page(W, H, '#3a0f14', 45); p.lay(loop([(-6, 120), (120, 108), (270, 124), (270, 180), (-6, 180)]), '#2a0a10')
    for x in (40, 132, 224): p.line([(x, 0), (x + 2, 10)], 1.4, '#6a2028', (1, 1))
    p.line([(-4, 9), (130, 13), (268, 8)], 1.8, '#7a2a30', (.5, .5)); p.lay(spin(box(28, 20, 214, 142), 134, 90, -2), '#1a060a')
    m = p.thing(spin(box(24, 13, 214, 142), 132, 84, -2), '#e6e6ea', '#b4b8c4', .2, 2.0); p.clip = m; ph = p.thing(spin(box(32, 21, 198, 126), 132, 84, -2), '#2c3242', None, .2, 1.4); p.clip = ph
    for x, y, a in ((56, 16, 0), (208, 11, 0)): p.thing(box(x - 9, y - 3, 18, 14), '#c8302e' if x < 99 else '#c8302e', '#8a1e26', .3, 1.5, dx=1, dy=2)
    # the corridor, and the light of the flash on it
    p.lay(loop([(20, 130), (130, 116), (246, 128), (246, 160), (20, 160)]), '#1b2030')
    for i in range(9): p.line([(38 + i * 24, 16), (38 + i * 24, 124)], 5, '#333a4e', (1, 1))
    p.lay(oval(134, 92, 78, 66), '#4a5468'); p.lay(oval(134, 92, 54, 52), '#66728a')
    # wall paper with a seam, where there ought to be a door
    p.thing(box(98, 44, 74, 78), '#7c88a0', '#66728a', .3, 1.0); p.line([(98, 40), (97, 124)], 1.6, '#3a4256', (.6, .6)); p.line([(172, 40), (173, 124)], 1.6, '#3a4256', (.6, .6))
    for i in range(3):
        for j in range(3): p.lay(oval(112 + i * 23, 56 + j * 26, 4, 5), '#939fb6')
    p.thing(box(96, 25, 78, 17), '#2a8a4a', '#1c5c34', .3, 1.8, dx=1, dy=3); write(p, 135, 38.4, 'LỐI RA', 12.5, '#f2fff0', PRINT, 2.4, 0, True)
    # he turns round, too late
    c, d = '#c4ccdc', '#8a96ae'
    p.thing(loop([(104, 152, 1), (103, 104), (110, 88), (126, 83), (144, 83), (158, 89), (166, 106), (168, 152, 1)]), '#46557e', '#2c3654', .3, 2.0, dx=5, dy=2); p.thing(loop([(127, 83), (135, 94), (143, 83)]), '#eef2fa', None, .2, 1.2); p.line([(135, 92), (134, 106)], 3.2, '#1b2030', (.8, .4)); _wings(p, 152, 99, .8, '#f0c25a')
    p.thing(oval(135, 69, 13, 13.4), '#e8d4c8', '#b8a49c', .2, 1.7, dx=3, dy=2); p.thing(loop([(121, 70), (122, 78), (127, 84), (126, 74)]), '#8c93a6', None, .2, 1.1); p.thing(loop([(149, 70), (148, 78), (143, 84), (144, 74)]), '#8c93a6', None, .2, 1.1)
    p.thing(loop([(112, 60), (116, 49), (135, 44), (154, 49), (159, 60), (135, 64)]), '#46557e', '#2c3654', .3, 1.9, dx=2, dy=3); p.thing(loop([(116, 60), (135, 64), (155, 60), (154, 65), (135, 69), (117, 65)]), '#1b2030', None, .1, 1.3); _wings(p, 135, 52, .9, '#f0c25a')
    for q in (-1, 1): p.thing(oval(135 + q * 5.4, 72, 3, 2.6), '#ffffff', None, .1, .9); p.lay(oval(135 + q * 5.4 + .4, 72.2, 1.2, 1.4), INK)
    p.line([(131, 79), (135, 78), (139, 79.4)], 1.5, '#7a4a4a', (.6, .6), None, 0)
    for q in (-1, 1):
        p.thing(loop([(135 + q * 25, 93), (135 + q * 37, 104), (135 + q * 34, 120), (135 + q * 22, 124), (135 + q * 21, 114), (135 + q * 26, 108)]), '#46557e', '#2c3654', .3, 1.7, dx=2, dy=2)
        for i in range(4): p.line([(135 + q * (29.5 - i * 1.6) - 3, 113.4 + i * 2.6 - 2), (135 + q * (29.5 - i * 1.6) + 4, 115.4 + i * 2.6 - 1)], 1.5, '#f0c25a', (.8, .8))
    p.thing(loop([(84, 122), (186, 120), (190, 127), (80, 129)]), c, d, .2, 1.9, dx=1, dy=4)
    for i in range(5): p.thing(loop([(90 + i * 19, 121), (90 + i * 19, 111), (106 + i * 19, 110), (107 + i * 19, 121)]), '#f4f7ff', '#b8c4da', .3, 1.5, dx=2, dy=3); p.line([(95 + i * 19, 109), (97 + i * 19, 103), (95 + i * 19, 98)], 1.6, '#aab6cc', (.4, .1))
    p.clip = None
    return p


def tranh7():
    """Seven rows, one for each year, every one the same boat. The hand that draws them has grown up."""
    p = Page(W, H, '#4c3f78', 46)
    for x in range(-8, W, 34): p.lay(box(x, 0, 15, H), '#554785')
    p.line([(-4, 3), (268, 4)], 2, '#352b58', (1, 1)); r = p.r
    skies = ('#cfe8f4', '#ffe0b0', '#d8d4f4', '#cdeed8')
    for j in range(5):                                       # five rows are seen, the oldest above
        n = 7 if j < 2 else 6; w, h = 262 / n, 31 if j else 28
        for i in range(n):
            x, y = 3 + i * w + 1.4 * (r.random() - .5), 6 + j * 32.6 + 2 * (r.random() - .5); a = 5 * (r.random() - .5); q = spin(box(x, y, w - 4, h - 2), x + w / 2, y + h / 2, a)
            p.lay(spin(box(x + 2, y + 2.4, w - 4, h - 2), x + w / 2, y + h / 2, a), '#332a54'); m = p.thing(q, '#fdf6e4' if j else '#f0dfb8', None, .3, 1.3); cx, cy = x + w / 2 - 2, y + h * .62
            if j == 0:                                        # a scrawl that wants to be a boat
                p.wax([(cx - 12, cy), (cx - 4, cy + 6), (cx + 6, cy + 5), (cx + 12, cy - 1), (cx - 10, cy + 1), (cx + 5, cy + 3)], 2.6, ('#c0502e', '#2a8a4a', '#7a3aa8')[i % 3], m, .2, 1.4); p.wax([(cx + 3 * cos(t * .9), cy - 7 + 3 * sin(t * .9)) for t in range(7)], 1.7, '#3a2030', m, .1, .8); p.wax([(x + 4, cy + 9), (x + w * .5, cy + 7), (x + w - 9, cy + 9)], 2, '#3f8ed8', m, .3, 1)
            elif j == 1:
                p.wax([(x + 3, cy + 7), (x + w - 8, cy + 7)], 3.4, '#3f8ed8', m, .3, .7); _boat(p, cx, cy + 1, .58, ('#c0502e', '#e0902a', '#2a8a4a')[i % 3], m, 2)
            else:                                             # sky, sea, a boat with boards, people with five fingers
                k = (.62, .7, .78)[j - 2]; sea = y + h * .62; p.lay(spin(box(x, y, w - 4, h - 2), x + w / 2, y + h / 2, a), skies[(i + j) % 4], m); p.lay(p.both(m, p.mask(box(x - 4, sea, w + 8, h))), ('#5aa0dc', '#4a90d0', '#3a80c4')[j - 2], m)
                for v in range(3): p.line([(x + 2, sea + 3 + v * 3.6), (x + w * .5, sea + 2 + v * 3.6), (x + w - 6, sea + 3.4 + v * 3.6)], .9, '#cfeaf8', (.2, .2), m)
                p.lay(oval(x + w - 11, y + 7, 3.4, 3.4), '#ff9d1e', m); bx = cx; by = sea + 1
                p.thing(loop([(bx - 16 * k, by - 2 * k, 1), (bx + 17 * k, by - 3 * k, 1), (bx + 12 * k, by + 8 * k), (bx - 11 * k, by + 8 * k)]), ('#c0502e', '#2a8a4a', '#e0902a')[(i + j) % 3], '#5a2a1c', .2, 1.2, clip=m, dx=1, dy=3); p.line([(bx - 13 * k, by + 2 * k), (bx + 14 * k, by + 1.4 * k)], .7, '#5a2a1c', (.4, .4), m)
                for u in range(3):
                    fx = bx + (u - 1) * 9.4 * k; fc = ('#7a3aa8', '#f0b03a', '#c8302e')[(u + i) % 3]; p.thing(loop([(fx - 3.4 * k, by - 2 * k, 1), (fx - 2.4 * k, by - 8 * k), (fx + 2.4 * k, by - 8 * k), (fx + 3.4 * k, by - 2 * k, 1)]), fc, None, .1, .9, clip=m); p.thing(oval(fx, by - 11 * k, 3.2 * k, 3.4 * k), '#f2b48c', None, .1, .9, clip=m); p.lay(loop([(fx - 3.4 * k, by - 11 * k), (fx, by - 15 * k), (fx + 3.4 * k, by - 11 * k), (fx, by - 13 * k)]), '#3a2030', m)
                    if j == 4: p.line([(fx + 2.4 * k, by - 7 * k), (fx + 5.6 * k, by - 12 * k)], 1.3 * k, '#f2b48c', (1, 1), m, 0)
            p.lay(oval(x + w / 2 - 2, y + 1.4, 1.5, 1.5), ('#c8302e', '#f0c25a')[(i + j) % 2])
    return p


NAMES = ['vesap', 'gau', 'cha', 'lam', 'tranh7']
