"""What one looks at closely in the opening (prototypes/hoi-tho-san/truyen/chuyen-xe-khong-diem-den.md): the wharf at
dawn, the family's stall, two lines in one handwriting, a photograph. Drawn like bay_anh.py: line, flat colour, 264 x 168.
What happens at night (the poles in the fog, the face at the window, the child under the floor, she) is in bong_anh.py."""
from math import cos, sin

from bay_anh import H, W, boards
from chu import NOTE, PRINT, Hand, write
from net import INK, Page, box, loop, mix, oval, spin

MA = Hand(lean=.16, wide=.92, high=1.0, loose=.55, bounce=.32, gap=.5, nib=.5)         # her writing, on the rules and in the ledger: whoever looks can tell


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


NAMES = ['cotdien', 'matkinh', 'duoiban', 'bensuong', 'quaybong', 'chuma', 'somo', 'apmat', 'mecon', 'codieu']
