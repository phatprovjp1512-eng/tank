"""Six exhibits of the other jobs: the things that tie them together (prototypes/hoi-tho-san/truyen/the-gioi.md).
One round red seal comes back on the lid of a jar, a delivery slip, the back of a sea chart, the butt of a torch and in a
ledger: PHỦ BÁ HỘ. It is the same seal as in bay_anh.py: hopdong. Drawn like those: line, flat colour, 264 x 168."""
from math import cos, pi, radians, sin

from bay_anh import BLUE, H, PAPER, PAPERD, RED, W, boards, sheet
from chu import FIRM, NOTE, PRINT, Hand, write
from net import INK, Page, box, loop, mix, move, oval, spin

SEAL = '#cc3636'


def seal(p, x, y, k=1.0, rot=11, m=None, colour=SEAL, worn='#f3e4c2', n=46):
    """The seal of the house, about (x, y); m: what it is stamped on; worn: the paper that shows through."""
    for r, w in ((23, 2.6), (18.4, 1.2)):
        p.line(oval(x, y, r * k, r * k, 0, 60) + [(x + r * k, y)], w * k, colour, (1, 1), m, .25)
    a, b = spin([(x, y - 1 * k), (x - 1 * k, y + 11 * k)], x, y, rot - 11)
    write(p, *a, 'PHỦ', 10 * k, colour, PRINT, 2.0 * k, rot, True, m); write(p, *b, 'BÁ HỘ', 7.8 * k, colour, PRINT, 1.6 * k, rot, True, m)
    if n:
        p.specks(oval(x, y, 24 * k, 24 * k), worn, n, (.5, 1.5), m)


def nhan():
    """The lid of the jar, already labelled. The one who was inside looks at it too."""
    p = Page(W, H, '#d98a6a', 31); boards(p, '#c9785a', '#9a5044', 40, True, 2)
    p.lay(loop([(-6, 116), (120, 104), (270, 120), (270, 180), (-6, 180)]), '#8c4a48')
    # the jar, cut off by the left edge, and what climbs out of it
    p.lay(loop([(4, 150), (60, 142), (126, 150), (130, 176), (-6, 178)]), '#5c2c38')
    jar = p.thing(loop([(-14, 74, 1), (-18, 92), (-18, 160), (-10, 174), (74, 174), (84, 160), (84, 92), (78, 74, 1)]), '#f2b0a0', '#c4606c', .3, 2.4, dx=6, dy=2)
    p.lay(loop([(-20, 104), (20, 98), (50, 106), (90, 100), (90, 180), (-20, 180)]), '#d8405c', jar); p.lay(loop([(-20, 128), (30, 122), (90, 130), (90, 180), (-20, 180)]), '#b02c50', jar)
    for x, y, r in ((12, 118, 5), (58, 126, 4), (34, 146, 6), (66, 152, 4)):
        p.lay(oval(x, y, r, r * .9), '#f07c88', jar)
    p.line([(66, 84), (71, 104), (70, 136)], 4.2, '#ffe4d8', (.3, .3), jar)
    p.thing(oval(32, 74, 47, 11), '#e08a84', '#a84a5c', .2, 2.2)
    goo = p.thing(loop([(-2, 74), (2, 50), (10, 30), (32, 22), (56, 30), (66, 50), (70, 72), (80, 88), (74, 104), (66, 92), (56, 80), (44, 82), (36, 98), (26, 100), (22, 82), (8, 80)]), '#62c0c8', '#2f7c98', .3, 2.4, dx=4, dy=6)
    p.line([(14, 42), (22, 32), (36, 28)], 3.6, '#c8f2ea', (.3, .3), goo)
    for x, r in ((30, 6.6), (52, 7.2)):
        p.thing(oval(x, 50, r, r * 1.16), '#fffaf0', None, .1, 1.8); p.lay(oval(x + 2.6, 51.5, 2.9, 3.5), INK); p.lay(oval(x + 1.6, 49.8, 1.0, 1.0), '#fffaf0')
    p.line([(36, 66), (43, 63.4), (50, 66)], 2.0, '#1c4a66', (.7, .7)); p.line([(24, 41), (30, 38.6), (35, 39.8)], 1.8, '#1c4a66', (.5, .5)); p.line([(48, 39.4), (54, 38), (60, 40.6)], 1.8, '#1c4a66', (.5, .5))
    # the lid, leaning against the jar
    x, y = 176, 88; p.lay(move(oval(x, y, 78, 76), 8, 9), '#5c2c38')
    p.thing(oval(x, y, 78, 76), '#b8c2cc', '#6c7894', .3, 2.4, dx=6, dy=7); t = p.thing(oval(x, y - 1, 67, 65), '#dfe4e2', '#9aa6b8', .2, 1.6, dx=-3, dy=-4)
    for i in range(44):
        a = i * 2 * pi / 44; p.line([(x + 71 * cos(a), y + 69 * sin(a)), (x + 76 * cos(a), y + 74 * sin(a))], 1.3, '#5a6684', (1, 1), None, 0)
    p.line(oval(x, y - 1, 60, 58, a0=190, a1=262), 3, '#ffffff', (.2, .2), t)
    m, at = sheet(p, 118, 44, 116, 84, -5, '#fbedc8', '#dcc08c', (3, 4, '#8a96aa'), .4, 1.7)
    write(p, *at(9, 22), 'MỨT NHỚT', 12, '#8a2f4c', PRINT, 2.4, -5); p.line([at(8, 28), at(106, 28)], 1.5, '#8a2f4c', (1, 1))
    write(p, *at(9, 43), 'Hũ 88 trên 100', 8.4, '#4a3458', NOTE, 1.35, -5); write(p, *at(9, 57), 'Giao cho:', 7.6, '#6a4a3c', PRINT, 1.2, -5); write(p, *at(9, 74), 'nhà lính', 9.6, BLUE, FIRM, 1.5, -5)
    seal(p, *at(87, 58), .90, 6, m, worn='#fbedc8')
    for a, b, r in ((228, 134, 5), (238, 122, 3.4), (150, 150, 4)):          # drops of him
        p.thing(oval(a, b, r * 1.2, r), '#62c0c8', '#2f7c98', .2, 1.5, dx=1, dy=1.4)
    return p


def bienlai():
    """The slip says dry goods. The box says something else."""
    p = Page(W, H, '#a8703c', 32); boards(p, '#b07a44', '#7c4a2c', 46, False, 1)
    # a gap between two boards, and who sits behind it
    gap = loop([(186, -6, 1), (192, 30), (184, 62), (190, 104), (184, 140), (190, 178, 1), (236, 178, 1), (230, 138), (240, 104), (232, 64), (238, 28), (232, -6, 1)]); g = p.thing(gap, '#241426', None, .8, 2.6)
    p.lay(loop([(190, 44), (212, 28), (246, 40), (250, 120), (216, 134), (188, 116)]), '#6a7a94', g); p.lay(loop([(188, 96), (214, 116), (250, 96), (250, 140), (188, 140)]), '#46526e', g)
    p.line([(194, 50), (208, 40), (226, 42)], 7, '#8a9ab0', (.4, .3), g); p.line([(192, 47), (208, 36), (230, 39)], 2.2, INK, (.6, .4), g)
    e = p.thing(oval(212, 78, 22, 20), '#fff6da', '#e0c890', .2, 2.2, dx=2, dy=3, clip=g); p.lay(oval(208, 80, 12.6, 13.4), '#e08a2c', p.both(g, e)); p.line(oval(208, 80, 12.6, 13.4), 1.5, INK, (1, 1), p.both(g, e)); p.lay(oval(207, 81, 7.6, 9), INK, p.both(g, e)); p.lay(oval(202.6, 74.6, 4, 4.4), '#ffffff', g); p.lay(oval(212, 87, 2, 2), '#ffe2a8', g)
    p.line([(192, 95), (212, 100), (232, 94)], 2.4, '#2c3450', (.3, .3), g)
    for q in ([(200, 100), (196, 114), (199, 124), (204, 114)], [(222, 99), (220, 106), (223, 111), (226, 106)]):
        p.thing(loop(q), '#bfe8f0', '#6ab0cc', .1, 1.4, dx=1, dy=1)
    # rope, twice round
    for q in ([(-6, 150), (80, 143), (170, 146), (270, 140)], [(152, -6), (156, 60), (150, 120), (154, 178)]):
        p.line(q, 11.5, INK, (1, 1), None, .2); p.line(q, 8.6, '#e2c088', (1, 1), None, .2); L = loop(q, False)
        for i in range(2, len(L) - 1, 1):
            (a, b), (c, d) = L[i][:2], L[i + 1][:2]; n = max(1, int(((c - a) ** 2 + (d - b) ** 2) ** .5 / 6))
            for j in range(n):
                u, v = a + (c - a) * j / n, b + (d - b) * j / n; f = abs(c - a) > abs(d - b); p.line([(u - (2 if f else 4), v - (4 if f else -2)), (u + (2 if f else 4), v + (4 if f else -2))], 1.4, '#9a6c40', (.6, .6), None, 0)
    p.thing(oval(152, 145, 12, 10, 20), '#e2c088', '#a87c4c', .3, 2.0); p.line([(144, 140), (152, 146), (161, 151)], 1.5, '#8a5c38', (.3, .3))
    m, at = sheet(p, 14, 16, 126, 120, -4, PAPER, PAPERD, (6, 7, '#6a3c28'), .5, 1.8, 13)
    write(p, *at(10, 23), 'PHIẾU GIAO HÀNG', 9.4, '#54262e', PRINT, 1.9, -4); p.line([at(9, 29), at(117, 29)], 1.5, '#54262e', (1, 1))
    write(p, *at(10, 46), 'Hàng: đồ khô', 9.4, BLUE, NOTE, 1.5, -4); write(p, *at(10, 60), 'Tới: Bến Đá, trước tối', 7.6, BLUE, NOTE, 1.25, -4)
    write(p, *at(10, 77), 'Trễ: đền', 8.6, '#3a3458', PRINT, 1.4, -4); write(p, *at(10, 99), 'MỞ: ĐỀN', 11, RED, PRINT, 2.1, -4); p.line([at(9, 105), at(40, 104), at(64, 105)], 2.0, RED, (.8, .1))
    seal(p, *at(94, 88), .92, 8, m, worn=PAPER)
    p.thing(oval(*at(63, 4), 4.4, 4.2), '#8a94a8', '#4c566c', .1, 1.6, dx=1, dy=1); p.lay(oval(at(62, 3)[0], at(62, 3)[1], 1.2, 1.2), '#dfe6ee')
    return p


def bando():
    """A chart somebody drew by hand and lost. The corner is turned over: on the back sits the seal of who took it."""
    p = Page(W, H, '#4c6a7c', 33); boards(p, '#8a5c40', '#5c3834', 38, True, 3, .05)
    q = loop([(12, 10, 1), (70, 7), (132, 11), (196, 6), (254, 12, 1), (250, 60), (254, 100, 1), (190, 162, 1), (130, 158), (70, 163), (14, 158, 1), (18, 110), (12, 60)]); m = p.thing(q, '#f4e2b4', '#d4b478', .5, 2.0, (6, 7, '#3c2430'))
    sea = loop([(22, 18), (120, 20), (244, 18), (242, 98), (188, 152), (100, 150), (24, 150), (28, 84)]); p.lay(sea, '#a8d4cc', m); p.rim(p.shaky(sea, .3), 1.1, '#5a9aa0', .8, m)
    for x, y in ((44, 40), (92, 130), (134, 38), (214, 84), (40, 100), (160, 128)):                    # waves, two strokes each
        p.line([(x - 8, y), (x - 4, y - 3), (x, y), (x + 4, y - 3), (x + 8, y)], 1.3, '#5a9aa0', (.4, .4), m, .1)
    for pts, c in (([(52, 60), (70, 50), (90, 56), (96, 70), (80, 80), (60, 78)], '#d8c070'), ([(118, 92), (136, 84), (150, 96), (142, 110), (122, 108)], '#a8bc6c'), ([(178, 42), (200, 34), (222, 42), (224, 60), (204, 70), (184, 62)], '#d8c070')):
        s = p.thing(loop(pts), c, mix(c, '#7a5a3c', .5), .5, 1.8, dx=2, dy=3, clip=m)
        x, y = pts[0][0] + 12, pts[0][1] + 8; p.line([(x, y + 4), (x + 6, y - 5), (x + 12, y + 4)], 1.4, '#6a4a34', (.8, .8), s, .1); p.line([(x + 9, y), (x + 14, y - 5), (x + 19, y + 3)], 1.4, '#6a4a34', (.8, .8), s, .1)
    road = loop([(74, 74), (86, 100), (112, 116), (142, 124), (166, 106), (172, 80), (194, 58)], False)       # the way, in dashes
    pts = [r[:2] for r in road]; run = 0
    for a, b in zip(pts, pts[1:]):
        d = ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** .5; run += d
        if int(run / 5.6) % 2 == 0:
            p.line([a, b], 2.8, RED, (1, 1), m, 0)
    for s in ([(193, 46), (209, 60)], [(209, 45), (194, 61)]):
        p.line(s, 5, RED, (.9, .7), m, .3)
    p.line([(230, 26), (230, 50)], 1.8, '#6a4634', (.4, .4), m); p.line([(220, 38), (240, 38)], 1.8, '#6a4634', (.4, .4), m); p.thing([(230, 22), (234, 37), (230, 34), (226, 37)], '#8a2f3c', None, .1, 1.1)
    write(p, 32, 145, 'C.N.', 14, '#54262e', FIRM, 2.4, -3, clip=m); p.line([(30, 149), (52, 151), (76, 147)], 1.8, '#54262e', (.7, .1), m)
    fish = loop([(97, 36), (101, 27), (111, 23), (121, 27), (124, 32), (131, 27, 1), (130, 42, 1), (124, 39), (119, 46), (109, 48), (100, 44)]); p.thing(fish, '#e8a85a', '#b8703c', .2, 1.6, dx=1, dy=2, clip=m); p.lay(oval(105, 34, 1.7, 1.9), INK); p.line([(98, 39), (101, 40.4), (104, 39.4)], 1.3, INK, (.6, .6))     # his mark: a puffer fish, puffed up
    for a in (-150, -122, -94, -66, -40, 40, 66, 94, 122):
        c, s = cos(radians(a)), sin(radians(a)); p.line([(111 + 13 * c, 35.6 + 12 * s), (111 + 17.6 * c, 35.6 + 16.4 * s)], 1.6, INK, (1, .3), None, 0)
    for a, b in (((132, 11), (130, 158)), ((14, 84), (252, 82))):                               # folded in four for years
        p.line([a, b], 1.6, '#c8a468', (1, 1), m, .3); p.line([(a[0] + 1.6, a[1] + 1.6), (b[0] + 1.6, b[1] + 1.6)], .9, '#fff4d2', (1, 1), m, .3)
    # the corner, turned over
    back = loop([(254, 98, 1), (190, 162, 1), (184, 140), (188, 112), (206, 100), (232, 94)]); p.lay(move(back, -5, -4), '#8a9c8c', m); b = p.thing(back, '#ecd49c', '#c8a468', .4, 2.0, dx=3, dy=3); seal(p, 213, 121, .86, -14, b, worn='#ecd49c')
    return p


def duoc():
    """What the beast carried home in its horn: a torch, seen from its handle's end. Somebody marks even what he burns with."""
    p = Page(W, H, '#3a2c44', 34); p.lay(loop([(-6, 54), (60, 44), (150, 56), (270, 40), (270, 180), (-6, 180)]), '#54382e'); p.lay(loop([(-6, 104), (90, 92), (190, 110), (270, 96), (270, 180), (-6, 180)]), '#6a4634')
    p.lay(loop([(-6, 54), (40, 20), (90, 48), (140, 12), (190, 46), (230, 22), (270, 44), (270, -10), (-6, -10)]), '#c8583c'); p.lay(loop([(-6, 30), (40, 2), (90, 30), (140, -6), (190, 28), (230, 4), (270, 22), (270, -10), (-6, -10)]), '#8a3a44')
    for x, h, w in ((14, 58, 6), (52, 66, 8), (212, 62, 7), (246, 70, 9), (168, 50, 5)):           # what is left of the wood
        p.thing([(x - w / 2, 62), (x - w * .3, 62 - h), (x + w * .1, 62 - h * .8), (x + w * .3, 62 - h * 1.05), (x + w / 2, 62)], '#241826', None, .5, 1.6); p.line([(x, 62 - h * .6), (x + w * 1.4, 62 - h * .86)], 2.4, '#241826', (1, .3))
    for x, y, r in ((30, 132, -14), (76, 148, -10), (238, 82, 12), (18, 88, -8)):             # hoof prints, one after the other, all going the same way
        for s in (-1, 1):
            p.lay(spin(loop([(x + s * 1.4, y - 7), (x + s * 8, y - 2), (x + s * 7, y + 7), (x + s * 1.6, y + 6)]), x, y, r), '#3c2630')
    for x, y in ((120, 150), (52, 118), (112, 76), (226, 116), (250, 146)):
        p.line([(x - 5, y + 4), (x - 1, y - 7)], 1.7, '#2c1c28', (1, .2)); p.line([(x, y + 4), (x + 3, y - 9)], 1.7, '#2c1c28', (1, .2)); p.line([(x + 4, y + 4), (x + 9, y - 4)], 1.7, '#2c1c28', (1, .2))
    # the torch: the burnt head far away, the end of the handle close
    p.lay(loop([(70, 66), (110, 82), (164, 140), (214, 176), (120, 176), (80, 110)]), '#3c2630')
    head = p.thing(loop([(48, 34), (66, 22), (88, 28), (106, 48), (104, 68), (86, 76), (64, 66)]), '#2c2230', '#17101c', .8, 2.4); p.hatch(head, '#5a4650', 40, 5, 1.5, (.3, .8))
    for x, y, r in ((62, 44, 5), (78, 36, 4), (74, 56, 6), (90, 58, 3.6)):
        p.lay(oval(x, y, r, r * .7, 30), '#e8602c', head); p.lay(oval(x, y, r * .5, r * .34, 30), '#ffd06a', head)
    for x, y in ((40, 24), (56, 8), (34, 44), (72, 10), (98, 18)):
        p.lay(oval(x, y, 1.7, 1.5), '#ffb04a')
    p.thing(loop([(86, 80, 1), (112, 52, 1), (224, 84), (232, 110), (214, 148), (180, 160), (150, 146)]), '#a8703c', '#6a3e30', .5, 2.5, dx=-3, dy=-7)
    for q in ([(108, 72), (140, 90), (164, 104)], [(116, 62), (160, 76), (190, 84)], [(100, 82), (124, 106), (146, 126)]):
        p.line(q, 1.7, '#6a3e30', (.2, .1))
    for u in (0, 1, 2):                                                               # the rag, tied with wire
        a, b = (92 + u * 7, 84 + u * 6), (116 + u * 9, 52 + u * 3); p.line([a, ((a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 + 4), b], 3.6, INK, (1, 1), None, .2); p.line([a, ((a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 + 4), b], 2.0, '#b8b0b4', (1, 1), None, .2)
    x, y = 188, 114; e = p.thing(oval(x, y, 50, 47, -12), '#e8bc7c', '#b07c48', .6, 2.6, dx=3, dy=4)
    for r in (43, 36):
        p.line(oval(x + 1, y, r, r * .94, -12, a0=20 + r, a1=300 + r), 1.2, '#c08c54', (.2, .2), e)
    for a in (20, 140, 250):
        c, s = cos(radians(a)), sin(radians(a)); p.line([(x + c * 49, y + s * 46), (x + c * 38, y + s * 35)], 1.8, '#7a4a30', (1, .1), e)
    seal(p, x, y - 1, 1.42, 5, e, '#8a2620', '#e8bc7c', 30)
    return p


def sono():
    """Two columns. Everybody is in the first. The second was filled in too, once."""
    p = Page(W, H, '#3c2438', 35); boards(p, '#5c3440', '#3c2030', 44, True, 0); p.lay(loop([(120, -10), (270, -10), (270, 120), (200, 90), (150, 40)]), '#7c4a44')
    p.lay(loop([(4, 26), (130, 30), (256, 20), (268, 176), (134, 180), (0, 176)]), '#24121f')
    p.thing(loop([(6, 14, 1), (132, 22), (254, 10, 1), (262, 172, 1), (132, 184), (2, 176, 1)]), '#7a2a38', '#4c1628', .3, 2.4)
    L = p.thing(loop([(12, 12, 1), (50, 6), (100, 8), (132, 18, 1), (132, 172, 1), (96, 162), (50, 160), (8, 168, 1)]), '#f2dfb4', '#d0ac74', .4, 1.9, dx=5, dy=1)
    R = p.thing(loop([(132, 18, 1), (164, 7), (214, 4), (250, 8, 1), (256, 164, 1), (214, 157), (168, 160), (132, 172, 1)]), '#f8e8c2', '#dcbc84', .4, 1.9, dx=2, dy=3)
    p.lay(loop([(118, 14), (132, 18, 1), (132, 172, 1), (120, 168), (126, 90)]), '#c09a68', L); p.line([(132, 18), (132.6, 90), (132, 172)], 2.4, INK, (1, 1))
    write(p, 24, 29, 'NỢ', 13, '#54262e', PRINT, 2.7, -1, clip=L); write(p, 152, 29, 'ĐÃ TRẢ', 13, '#54262e', PRINT, 2.7, -2, clip=R); p.line([(18, 35), (66, 32), (122, 37)], 1.7, '#54262e', (1, 1), L); p.line([(140, 36), (190, 31), (246, 32)], 1.7, '#54262e', (1, 1), R)
    rows = ('Mận: một con mèo', 'Lính cổng Tây: cơm', 'Làng Dưới: cái rào', 'Cá Nóc: bản đồ', 'Ông thợ: cái lò')
    for i, t in enumerate(rows):
        y = 53 + i * 22; write(p, 18, y, t, 7.6, '#33284c', NOTE, 1.3, -1, clip=L); p.line([(16, y + 6), (66, y + 4), (124, y + 8)], .8, '#c8a878', (1, 1), L, .1); p.line([(140, y + 7), (190, y + 3), (248, y + 3)], .8, '#c8a878', (1, 1), R, .1)
        a = Hand(.05 + .1 * (i % 3), .3, .95, .9, .3, 1, .2); write(p, 150, y - 1, ('trả rồi', 'đã trả đủ', 'trả bốn lần', 'trả rồi mà', 'đã trả, xin về')[i], 8.4, (BLUE, '#2f6e58', '#4a3a7c', '#6a4634', '#3a3458')[i], a, 1.4, -2, clip=R)
        p.line([(144, y - 5 + i % 2), (176, y - 3 - i % 3), (208 + i * 6 % 17, y - 7)], 3.0, RED, (.9, .3), R, .5); p.line([(147, y + 1 - i % 2), (180, y - 1), (204 + i * 9 % 23, y - 2)], 2.2, RED, (.8, .1), R, .5)
    seal(p, 226, 136, .84, 9, R, worn='#f8e8c2')
    # the pen that did it, and the light one reads by
    p.line([(246, 60), (232, 84), (222, 98)], 5.4, INK, (1, .4)); p.line([(246, 60), (232, 84), (223, 96)], 3.2, '#4a5a7c', (1, .5)); p.thing(loop([(262, 10), (270, 30), (256, 54), (244, 66, 1), (240, 56), (246, 34)]), '#e8e0ec', '#a89ac0', .5, 1.9, dx=3, dy=2); p.line([(262, 16), (254, 40), (244, 62)], 1.3, '#8a7ca8', (.3, .5)); p.lay(oval(221.6, 99, 2.4, 1.8, -40), RED)
    return p


def thutim():
    """Three pieces, three jobs, one sheet: a job for the board that nobody has ever read out."""
    p = Page(W, H, '#1c1838', 36); p.lay(loop([(-6, 30), (80, 6), (190, 16), (270, -4), (270, 180), (-6, 180)]), '#262052'); p.lay(loop([(20, 180), (60, 60), (130, 24), (210, 56), (250, 180)]), '#342a6c')
    for x, y, r in ((22, 28, 1.4), (240, 22, 1.6), (252, 96, 1.2), (14, 110, 1.6), (40, 72, 1), (228, 58, 1), (60, 14, 1.1)):
        p.lay(oval(x, y, r, r), '#a898e8')
    PV, PD, IN = '#c9b0f0', '#9474cc', '#3c2468'; rot = -3; T = lambda q: spin(q, 132, 84, rot)
    s1 = [(134, 12), (128, 24), (138, 34), (130, 46), (140, 56), (134, 66), (142, 74)]                    # the tears
    s2 = [(56, 82), (68, 76), (80, 84), (92, 78), (104, 86), (118, 78), (130, 82), (142, 74), (156, 82), (168, 76), (180, 84), (194, 78), (208, 82)]
    k = [(x, y, 1) for x, y in s2]; parts = (
        ([(56, 12, 1)] + [(x, y, 1) for x, y in s1] + k[:7][::-1], (-7, -6), -2.4), ([(208, 14, 1)] + k[7:][::-1] + [(x, y, 1) for x, y in s1[:-1][::-1]], (7, -7), 2.0), (k + [(208, 156, 1), (56, 158, 1)], (0, 5), .8))
    P = []
    for i, (q, (dx, dy), a) in enumerate(parts):
        c = (sum(v[0] for v in q) / len(q), sum(v[1] for v in q) / len(q)); f = (lambda pts, c=c, dx=dx, dy=dy, a=a: T(move(spin(pts, *c, a), dx, dy))); s = loop(f(q)); P.append(f)
        p.lay(move(s, 5, 7), '#17122e'); m = p.thing(s, (PV, '#d4bef4', '#c2a6ec')[i], PD, .4, 1.7, dx=2, dy=3); p.rim(s, 1.8, '#f0e4ff', .9, m); p.rim(p.shaky(s, .3), 1.6); P[-1].m = m
    A, B, C = P
    write(p, *A([(66, 36)])[0], 'CẦN', 14, IN, PRINT, 2.9, rot - 2.4, clip=A.m); write(p, *B([(149, 37)])[0], 'NGƯỜI', 12, IN, PRINT, 2.7, rot + 2, clip=B.m)
    for f, x, y, t, a in ((A, 68, 53, 'để nghe', -2.4), (A, 68, 68, 'mỗi ngày', -2.4), (B, 152, 53, 'em đọc,', 2), (B, 154, 68, 'một lần.', 2)):      # the lines run on over the tear
        write(p, *f([(x, y)])[0], t, 9.4, mix(IN, PV, .12), NOTE, 1.5, rot + a, clip=f.m)
    write(p, *C([(68, 106)])[0], 'Nếu có ai đọc được,', 10.4, IN, NOTE, 1.75, rot + .8, clip=C.m); write(p, *C([(82, 126)])[0], 'làm ơn trả lời.', 12.4, '#7a1f5c', NOTE, 2.1, rot + .8, clip=C.m); p.line(C([(82, 132), (120, 130), (166, 132)]), 2, '#7a1f5c', (.7, .1), C.m)
    x, y = C([(188, 142)])[0]; p.lay(oval(x, y, 9, 7), '#ae90dc', C.m); p.line(oval(x, y, 9, 7), 1.0, PD, (.6, .6), C.m)          # it has been cried on
    x, y = C([(66, 148)])[0]; p.line([(x, y), (x + 9, y - 2), (x + 20, y - .6)], 1.3, IN, (.6, .1), C.m)
    return p


NAMES = ['nhan', 'bienlai', 'bando', 'duoc', 'sono', 'thutim']
