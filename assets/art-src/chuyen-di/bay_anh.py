"""The exhibits of Chuyến Bay 07: what one sees when a thing is held up to the light (saga.js: look).
Pictures of 264 x 168 for assets/sprites/truyen-anh.png, in the order of NAMES, drawn with net.py (line and flat colour),
chu.py (handwriting) and tay.py (hands). Every clue of the story is really in its picture, so somebody who looks before
reading may find it first. No two are composed alike: say for each where the eye lands, and what is cut off by the edge."""
from math import cos, pi, radians, sin

import numpy as np

import chu
import tay
from chu import FIRM, KID, NOTE, PRINT, Hand, fit, typeset, write
from net import INK, Page, box, loop, mix, move, oval, spin

W, H = 264, 168
PAPER, PAPERD = '#f6e8c6', '#d8bd8a'
BLUE, RED, GREEN = '#2a3a8c', '#b8293a', '#2f6e58'


# ==== Things that come back ==================================================================================
def boards(p, flat, dark, gap=34, lie=True, seed=0, lean=0.0, w=1.3):
    """A table top or a wall of boards: joints, a few grains, a knot or two."""
    p.lay(box(-4, -4, W + 8, H + 8), flat); r = p.r; n = (H if lie else W) // gap + 2; line = mix(dark, INK, .55)
    for i in range(n):
        v = i * gap - 9 + (i * 7 + seed) % 5
        f = (lambda a, b: (a, b + lean * a)) if lie else (lambda a, b: (b + lean * a, a)); L = W if lie else H
        if (i + seed) % 3 == 1:
            p.lay([f(-4, v), f(L + 4, v), f(L + 4, v + gap), f(-4, v + gap)], mix(flat, dark, .30))
        for k in range(3):
            a = r.random() * L * .8; b = v + gap * (.2 + .25 * k + .1 * r.random()); p.line([f(a, b), f(a + 24, b + 1.4), f(a + 50 + 60 * r.random(), b - .6)], 1.0, dark, (.1, .1))
        if (i * 5 + seed) % 4 == 0:
            a, b = L * (.15 + .7 * r.random()), v + gap * .5; q = f(a, b); p.line(oval(q[0], q[1], 6 if lie else 3, 3 if lie else 6, a0=20, a1=330), 1.0, dark, (.4, .1)); p.lay(oval(q[0], q[1], 2.4 if lie else 1.4, 1.4 if lie else 2.4), line)
        p.line([f(-4, v), f(L * .5, v + .6), f(L + 4, v)], w * 1.3, line, (1, 1)); p.line([f(-4, v + 1.8), f(L + 4, v + 1.8)], .7, mix(flat, '#ffffff', .22), (1, 1))


def sheet(p, x, y, w, h, rot=0, flat=PAPER, dark=PAPERD, cast=None, by=.35, edge=1.7, corner=0):
    """A sheet of paper lying there; corner: how far its lower right corner curls up."""
    q = [(x, y), (x + w, y), (x + w, y + h - corner), (x + w - corner, y + h), (x, y + h)] if corner else box(x, y, w, h); cx, cy = x + w / 2, y + h / 2
    m = p.thing(spin(q, cx, cy, rot), flat, dark, by, edge, cast, 2.2, 2.6)
    if corner:
        c = corner; p.thing(spin(loop([(x + w, y + h - c, 1), (x + w - c * .8, y + h - c * .85, 1), (x + w - c, y + h, 1)]), cx, cy, rot), mix(flat, '#ffffff', .4), dark, .1, 1.4, dx=1, dy=1)
    return m, lambda u, v: spin([(x + u, y + v)], cx, cy, rot)[0]


def cloud(p, x, y, k, colour, w=1.4):
    """The mark of the airline: a small kind cloud."""
    p.line([(x - 9 * k, y), (x - 8 * k, y - 5 * k), (x - 3.4 * k, y - 4.6 * k), (x - 1 * k, y - 9 * k), (x + 5 * k, y - 7 * k), (x + 6 * k, y - 3.4 * k), (x + 10 * k, y - 2 * k), (x + 9 * k, y), (x - 9 * k, y)], w, colour, (.9, .9), None, .1)


def ticket(p, x, y, w, rot, note=None, guest=None, flat='#f7dfae', dark='#d9ab68', cast=None, holes=(), last=False):
    """A ticket of the 07, w wide, about (x, y)."""
    h = w * .5; x0, y0 = x - w / 2, y - h / 2; n = h * .10; q = [(x0, y0)]; T = lambda pts: spin(pts, x, y, rot)
    q += [(x0 + w, y0), (x0 + w, y - n), (x0 + w - n * .9, y - n * .5), (x0 + w - n * .9, y + n * .5), (x0 + w, y + n), (x0 + w, y0 + h), (x0, y0 + h), (x0, y + n), (x0 + n * .9, y + n * .5), (x0 + n * .9, y - n * .5), (x0, y - n)]
    m = p.thing(T(q), flat, dark, .22, 1.8, cast, 2.2, 2.6)
    p.lay(p.mask(T(box(x0 + 1, y0 + 1, w - 2, h * .27))), '#2f7a72', m); p.lay(p.mask(T(box(x0 + 1, y0 + h * .25, w - 2, h * .035))), '#1f5350', m)
    p.rim(p.shaky(T(q), .1), 1.7, INK, .6)
    def at(u, v):
        return T([(x0 + w * u, y0 + h * v)])[0]
    write(p, *at(.055, .205), 'CHUYẾN BAY 07', h * .135, '#fff3d6', PRINT, h * .026, rot); cloud(p, *at(.86, .20), h * .012, '#fff3d6', 1.1)
    for i in range(9):
        a, b = at(.755, .33 + i * .073), at(.755, .365 + i * .073); p.line([a, b], 1.1, dark, (1, 1), m, 0)
    if last:                              # the round field for the last punch
        a = at(.862, .60); p.line(oval(*a, h * .20, h * .215), 1.5, '#c07a3c', (.9, .9)); write(p, *at(.862, .545), 'TỚI', h * .100, '#a85f2a', PRINT, h * .024, rot, True); write(p, *at(.862, .700), 'NƠI', h * .100, '#a85f2a', PRINT, h * .024, rot, True)
    else:
        write(p, *at(.88, .70), '07', h * .26, '#c07a3c', PRINT, h * .05, rot, True)
    write(p, *at(.06, .43), '7 THÁNG 7 · ĐỦ CHỖ', h * .088, '#6a4634', PRINT, h * .018, rot)
    if note:
        write(p, *at(.065, .74), note, fit(note, h * .165, w * .665, NOTE, h * .027), BLUE, NOTE, h * .027, rot - 2); a, b, c = at(.08, .87), at(.36, .83), at(.66, .80); p.line([a, b, c], 1.5, BLUE, (.6, .05))
    if guest:
        write(p, *at(.06, .68), 'Khách:', h * .10, '#6a4634', PRINT, h * .018, rot); write(p, *at(.15, .87), guest, h * .130, BLUE, FIRM, h * .024, rot)
    for u, v in holes:
        a = at(u, v); p.thing(oval(*a, h * .055, h * .055), INK, None, .05, 1)
    return m


def cup(p, x, y, k=1.0, tea='#a85a24'):
    """A tea cup from above, cut off by the edge if you like."""
    p.lay(oval(x + 5 * k, y + 7 * k, 34 * k, 30 * k), mix(p.under(x, y), INK, .45)); p.thing(oval(x, y, 33 * k, 29 * k), '#f4efe4', '#b8b0c8', .3, 1.8, dx=3 * k, dy=4 * k); p.line(oval(x, y, 27 * k, 23.4 * k, a0=200, a1=320), 1.1, '#2f7a72', (.3, .3))
    p.thing(oval(x, y - 1, 20 * k, 17.6 * k), '#fbf7ee', '#c9c0d4', .3, 1.7, dx=2 * k, dy=3 * k); p.thing(oval(x, y, 16 * k, 13.6 * k), tea, mix(tea, INK, .35), .2, 1.3, dx=-2 * k, dy=-3 * k); p.line(oval(x + 1, y + 1, 11 * k, 8.6 * k, a0=30, a1=110), 1.4, mix(tea, '#ffe2b0', .6), (.2, .2))


def steam(p, x, y, high, colour, k=1.0, w=5.0, lean=0):
    """Steam as somebody draws it: one ribbon that turns over itself and ends in a hook."""
    q = [(x, y), (x - 6 * k, y - high * .2), (x + 5 * k + lean * .3, y - high * .42), (x - 4 * k + lean * .6, y - high * .66), (x + 6 * k + lean, y - high * .86), (x + 13 * k + lean, y - high * .80), (x + 9 * k + lean, y - high * .70)]
    p.line(q, w, colour, (.35, .2), None, .4)


def dial(p, x, y, r, hour, minute, flat='#f6efd8', ink=INK, w=1.8, rim='#8a94a8'):
    """A clock. hour, minute: where its hands stand."""
    p.thing(oval(x, y, r, r), rim, mix(rim, INK, .4), .3, w); m = p.thing(oval(x, y, r * .82, r * .82), flat, mix(flat, '#6a5a8a', .28), .2, w * .7, dx=-r * .10, dy=-r * .12)
    for i in range(12):
        a = i * pi / 6; b = .60 if i % 3 == 0 else .68; p.line([(x + r * b * sin(a), y - r * b * cos(a)), (x + r * .75 * sin(a), y - r * .75 * cos(a))], (1.8 if i % 3 == 0 else 1.0) * max(.7, r / 26), ink, (1, 1), None, 0)
    for v, L, t in (((hour % 12 + minute / 60) * pi / 6, .42, 2.6), (minute * pi / 30, .64, 1.7)):
        p.line([(x - r * .10 * sin(v), y + r * .10 * cos(v)), (x + r * L * sin(v), y - r * L * cos(v))], t * max(.7, r / 26), ink, (1, .5), None, 0)
    p.lay(oval(x, y, r * .075, r * .075), RED); return m


def _under(self, x, y):
    from net import S
    r, g, b = self.im.getpixel((min(self.im.width - 1, max(0, int(x * S))), min(self.im.height - 1, max(0, int(y * S))))); return '#%02x%02x%02x' % (r, g, b)


Page.under = _under


# ==== Phòng Số 4 =============================================================================================
def ve():
    """Lying in bed, holding up what was in one's own pocket."""
    p = Page(W, H, '#35707c', 3)
    for q in ([(-6, 30), (60, 10), (150, 22), (270, -10), (270, -20), (-6, -20)], [(-6, 120), (70, 104), (140, 128), (270, 96), (270, 180), (-6, 180)]):
        p.lay(loop(q), '#295a68' if q[0][1] > 60 else '#4a8c92')
    for q in ([(-4, 66), (40, 54), (96, 58), (150, 40)], [(30, 168), (60, 140), (120, 136), (170, 150)], [(180, 8), (214, 30), (268, 34)], [(-4, 128), (30, 118), (58, 124)]):
        p.line(q, 1.7, '#1d4552', (.2, .05))
    for x, y in ((24, 20), (238, 60), (16, 92), (222, 14)):
        cloud(p, x, y, .8, '#5c9ea0', 1.2)
    tay.grip(p, 176, 92, lambda: ticket(p, 116, 66, 186, -6, 'Đi chơi vui vẻ nhé.', cast=(5, 7, '#1d4552'), last=True), 104, shade='#cf9a55')
    return p


def khan():
    """Three warm towels on a tray, and the flower that has no business to bloom in this season."""
    p = Page(W, H, '#214a50', 4); p.lay(loop([(-6, 58), (120, 40), (270, 62), (270, 180), (-6, 180)]), '#1a3a44')
    for x, y, h, k, c in ((70, 74, 62, 1.0, '#6f6aa8'), (124, 62, 60, 1.2, '#8f88c8'), (168, 74, 66, .9, '#6f6aa8')):
        steam(p, x, y, h, c, k, 8.5)
    p.lay(loop([(14, 108), (108, 72), (232, 104), (246, 118), (140, 172), (6, 124)]), '#102730')
    p.thing(loop([(8, 100, 1), (104, 66, 1), (232, 96, 1), (134, 146, 1)]), '#9fb0bf', '#64748c', .4, 2.2, dx=2, dy=5); p.thing(loop([(26, 101, 1), (104, 74, 1), (214, 98, 1), (132, 136, 1)]), '#7d90a6', None, .3, 1.2); p.lay(loop([(34, 101), (104, 78), (130, 84), (60, 108)]), '#93a6b8')
    p.line([(8, 101), (8, 108), (134, 155), (232, 104), (232, 97)], 2.2, INK, (1, 1), None, .2, False)

    def roll(x, y, L, r, seam):
        """A rolled towel lying away to the upper right; its end shows how it is rolled."""
        ux, uy = .90, -.43; f = lambda a, b: (x + a * ux - b * .34, y + a * uy + b)
        p.lay(loop([f(4, r + 1), f(L, r - 2), f(L + 8, r + 4), f(10, r + 9)]), '#56677e')
        p.thing(loop([f(0, -r), f(L * .5, -r - 1.5), f(L, -r), f(L + r * .5, 0), f(L, r), f(L * .5, r + .8), f(0, r)]), '#fdf6e6', '#c5b6cf', .5, 2.0, dx=0, dy=6)
        for t in (.72, .82):
            p.line([f(L * t, -r - .8), f(L * t + 4.6, 0), f(L * t, r)], 2.4, '#3f9486', (.8, .8), None, .1)
        e = p.thing(oval(x, y, r * .62, r * 1.02, 0), '#f3e6da', '#c5b6cf', .3, 1.9, dx=2, dy=3)
        p.line([(x + r * (.50 - t * .043) * cos(t * .62) * .9, y + r * (.86 - t * .060) * sin(t * .62)) for t in range(14)], 1.4, '#7c6a8c', (.9, .3), e, .1); p.line([f(L * .10, seam), f(L * .36, seam + .6), f(L * .62, seam)], 1.1, '#9a8aa8', (.2, .1))
    roll(94, 90, 54, 17, 3); roll(62, 106, 54, 18, 5); roll(116, 121, 56, 18, 6)
    # hoa sữa: leaves in a ring, a ball of small flowers
    p.line([(262, 156), (236, 140), (214, 118)], 3.6, '#2f5a3a', (1, .7)); p.line([(262, 156), (236, 140), (214, 118)], 1.4, '#6f9a4e', (1, .4))
    for a, L in ((200, 46), (150, 40), (100, 38), (40, 34), (-8, 40), (-60, 34)):
        c, s = cos(radians(a)), sin(radians(a)) * .8; g = lambda u, v: (216 + c * u - s * v, 118 + s * u + c * v)
        p.thing(loop([g(4, 0, ), g(L * .4, -7), g(L * .8, -5), g(L, 0, ), g(L * .8, 5), g(L * .4, 7)]), '#3d7a48', '#275238', .3, 1.7, dx=1, dy=3); p.line([g(6, 0), g(L * .9, 0)], .9, '#8cb868', (.8, .1))
    for i, (x, y) in enumerate(((204, 106), (218, 99), (231, 107), (209, 119), (224, 118), (238, 119), (215, 109), (227, 128), (212, 130))):
        for j in range(5):
            a = j * 2 * pi / 5 + i; p.thing(oval(x + 4.4 * cos(a), y + 4 * sin(a), 3.4, 2.5, a * 57.3), '#fbf8e4', '#cfd0a8', .1, 1.0, dx=.6, dy=1)
        p.lay(oval(x, y, 1.5, 1.4), '#9cb83e')
    for x, y, r in ((40, 148, 20), (180, 152, -30), (56, 60, 60)):
        for j in range(4):
            a = j * pi / 2 + r; p.thing(oval(x + 3.2 * cos(a), y + 2.6 * sin(a), 2.8, 1.9, a * 57.3), '#f1efd6', None, .1, .9)
    return p


def _child(p, x0, y0, w, h, then=False):
    """Bé Na's sea, in wax crayon. then: the second picture, where everybody has a boat."""
    m = p.mask(box(x0 + 2, y0 + 2, w - 4, h - 4)); r = p.r; X = lambda u: x0 + w * u; Y = lambda v: y0 + h * v
    for i in range(13):
        v = .06 + i * .034; p.wax([(X(.02 + .05 * r.random()), Y(v + .02 * r.random())), (X(.5), Y(v + .03 * (r.random() - .5))), (X(.97 - .12 * r.random()), Y(v + .02 * r.random()))], 4.2, '#9ad4ee' if not then or i < 8 else '#ffcf8a', m, .5)
    sea = (.50, .80) if not then else (.46, .97)
    for i in range(int((sea[1] - sea[0]) / .034)):
        v = sea[0] + i * .034; p.wax([(X(.01 + .04 * r.random()), Y(v + .01)), (X(.3), Y(v + .03 * (r.random() - .5))), (X(.7), Y(v + .03 * (r.random() - .5))), (X(.99 - .05 * r.random()), Y(v))], 5.4, ('#2f78c8', '#3f8ed8', '#2a68b4')[i % 3], m, .34)
    if not then:
        for i in range(8):
            v = .82 + i * .025; p.wax([(X(.01), Y(v + .01 * r.random())), (X(.5), Y(v - .012 + .02 * r.random())), (X(.98 - .06 * r.random()), Y(v))], 5, '#f0c25a', m, .3)
    sx, sy = (X(.88), Y(.15)) if not then else (X(.13), Y(.17))
    p.wax([(sx + (1.2 + t * .72) * cos(t * .8), sy + (1.2 + t * .72) * sin(t * .8)) for t in range(18)], 4.4, '#ff9d1e', m, .1)
    for i in range(11):
        a = i * 2 * pi / 11 + .2; q = 17 + 4 * (i % 2); p.wax([(sx + cos(a) * q, sy + sin(a) * q), (sx + cos(a) * (q + 9), sy + sin(a) * (q + 8))], 2.6, '#ff8a1e', m, .2)
    return m, X, Y


def _figure(p, x, y, k, colour, m, up=0, hair='#3a2030', face=True):
    """How a child draws a person: a big head, a triangle or a stick, arms like twigs with fingers. up: 0 down, 1 one arm, 2 both arms up."""
    r = p.r; p.wax([(x + .6 * k * (r.random() - .5), y - 4 * k), (x, y + 5 * k)], 3.8 * k, colour, m, .15, .3)
    for q in (-1, 1):
        p.wax([(x + q * .8 * k, y + 5 * k), (x + q * 2.6 * k, y + 11 * k)], 1.5 * k, colour, m, .1, .3); lift = up == 2 or up == 1 and q > 0
        ax, ay = x + q * (5.6 + r.random()) * k, y + (-9 - 2 * r.random() if lift else 3 * r.random()) * k; p.wax([(x, y - 2 * k), (x + q * 3.6 * k, y - (4 if lift else 0) * k), (ax, ay)], 1.4 * k, colour, m, .1, .3)
    p.wax([(x + 3.1 * k * cos(t * .7) * (1 - t / 22), y - 8.6 * k + 3.1 * k * sin(t * .7) * (1 - t / 22)) for t in range(14)], 2.4 * k, '#f2b48c', m, .02, .2); p.wax([(x - 3.6 * k, y - 9 * k), (x - 1.6 * k, y - 12.4 * k), (x + 2 * k, y - 12.2 * k), (x + 3.8 * k, y - 9.4 * k)], 1.9 * k, hair, m, .1, .3)
    if face:
        for q in (-1, 1):
            p.lay(oval(x + q * 1.3 * k, y - 8.8 * k, .55 * k, .6 * k), '#3a2030')
        p.line([(x - 1.4 * k, y - 7.2 * k), (x, y - 6.5 * k), (x + 1.5 * k, y - 7.3 * k)], .7 * k, '#a83a3a', (.6, .6), m, 0)


def _boat(p, x, y, k, colour, m, crew=4, look=None):
    r = p.r
    for i in range(crew):
        _figure(p, x + (-13 + 26 * (i + .5) / crew) * k, y - 3 * k, .82 * k, (look or ('#c8302e', '#2a8a4a', '#7a3aa8', '#e07a1e'))[i % 4], m, (1, 0, 2, 1)[i % 4])
    for i in range(5):
        v = i * 2.3; p.wax([(x - (17 - v * .9) * k, y + (3 + v) * k), (x + (17.6 - v * .9) * k, y + (2.6 + v + r.random()) * k)], 3 * k, colour, m, .12, .4)
    p.wax([(x - 18.6 * k, y + 2 * k), (x + 19 * k, y + 1.6 * k)], 2 * k, '#5a2a1c', m, .1, .4)


def tranh():
    """The window that is none: curtains, a sill, and between them wax crayon taped over bricks."""
    p = Page(W, H, '#8c4038', 5)
    for j in range(11):
        for i in range(8):
            x, y = i * 40 - 20 * (j % 2) - 8, j * 16 - 4; c = ('#a04c3e', '#93443a', '#ad5846', '#873c36')[(i * 3 + j * 5) % 4]; p.thing(box(x, y, 37, 13.4), c, mix(c, INK, .28), .5, 0, dx=1.4, dy=2)
    p.lay(loop([(54, 8), (232, 14), (226, 148), (50, 142)]), '#4e2028')
    m, at = sheet(p, 44, 6, 176, 130, 1.4, '#fbf3df', '#d9c8a4', None, .7, 1.8, 17); page = p.clip; p.clip = m; c, X, Y = _child(p, 44, 6, 176, 130)
    c = m
    for u, v in ((.10, .60), (.24, .70), (.78, .58), (.90, .71), (.12, .74)):
        x, y = X(u), Y(v); p.wax([(x - 9, y + 1), (x - 5, y - 4), (x - 1, y + 1), (x + 3, y - 4), (x + 8, y + 1)], 2, '#eaf6ff', c, .1)
    _boat(p, X(.46), Y(.555), 1.32, '#c0502e', c)
    row = [(.055 + i * .127, .915 + .012 * (i % 3), .74 + .10 * ((i * 5) % 4)) for i in range(8)] + [(.095 + i * .118 + .012 * (i % 2), .985 - .010 * (i % 3), .84 + .13 * ((i * 3) % 4)) for i in range(8)]      # 4 in the boat, 16 on the shore: whoever counts, knows
    for i, (u, v, k) in enumerate(row):
        _figure(p, X(u), Y(v) - 7, k * .92, ('#454060', '#7a3a3a', '#3a5a4a', '#6a4a86', '#40607a')[i % 5], c, 2)
    write(p, X(.045), Y(.115), 'NA', 11, '#7a3aa8', KID, 2.0, -4, clip=c, wax=True); p.clip = page
    for x, y, a in ((48, 10, -38), (216, 14, 42), (46, 132, 40)):
        p.thing(spin(box(x - 15, y - 5.5, 30, 11), x, y, a), '#e8d28a', '#c0a45a', .5, 1.2, dx=1, dy=1.6)
    # Curtains somebody has hung to either side, for politeness.
    for q in (0, 1):
        f = (lambda a: W - a) if q else (lambda a: a); k = 7 if q else 0
        p.thing(loop([(f(-6), -6, 1), (f(46 - k), -6, 1), (f(40 - k), 40), (f(22), 84), (f(30), 110), (f(34 - k), 150, 1), (f(-6), 150, 1)]), '#c65a78', '#8a3458', .5, 2.2, dx=4 * (1 if not q else -1), dy=3)
        for a, b in ((34, 16), (20, 9), (8, 4)):
            p.line([(f(a), -4), (f(a - 4), 40), (f(b), 82)], 1.6, '#7a2c50', (1, .1)); p.line([(f(b), 88), (f(b + 6), 116), (f(a - 4), 150)], 1.5, '#7a2c50', (.1, .9))
        p.thing(loop([(f(-6), 78), (f(12), 82), (f(27), 80), (f(28), 89), (f(12), 92), (f(-6), 88)]), '#f0c25a', '#b07a30', .2, 1.7, dx=1, dy=2)
    p.thing(box(-6, 148, W + 12, 30), '#a8683c', '#744028', .4, 2.2, dx=0, dy=-12); p.line([(30, 160), (90, 158), (170, 161)], 1.1, '#744028', (.1, .1))
    p.thing(loop([(178, 148), (183, 136), (194, 131), (205, 137), (209, 148, 1)]), '#ffd9c2', '#d88f7c', .3, 1.9, dx=2, dy=2)
    for a in (-52, -26, 0, 26, 52):
        p.line([(194, 147), (194 + 13 * sin(radians(a)), 147 - 13 * cos(radians(a)))], 1.0, '#b8685c', (.9, .2))
    return p


HURRY = Hand(.10, .5, .98, .95, .3, 1.08, .5)             # somebody who had not much time left


def phieu(k=1):
    """Three little boxes. 0: nobody has filled it in yet. 1: the hand is one's own. 2: all three ticked, and something shows through from behind."""
    p = Page(W, H, '#8a5638', 6); boards(p, '#96603c', '#6e4030', 40, True, 1)
    m, at = sheet(p, 18, 5, 170, 178, -3, cast=(6, 7, '#4e2a24')); rot = -3
    p.lay(p.mask(spin(box(18, 5, 170, 27), 103, 94, rot)), '#2f7a72', m); write(p, *at(14, 20), 'PHIẾU GÓP Ý', 13, '#fff3d6', PRINT, 2.4, rot); cloud(p, *at(150, 19), 1.05, '#fff3d6', 1.5)
    if k == 2:                                                # what comes up on the other side: the wrong way round, and under the print
        for i, (t, u, s) in enumerate((('Hãy cẩn thận', 12, 25), ('với hắn!', 26, 34))):
            s = fit(t, s, 146 - 18 * i, HURRY, 4); write(p, *at(u + 1, (87, 141)[i] + 1), t, s + .3, '#f0cfaa', HURRY, 8.0, rot + 2, clip=m, back=True); write(p, *at(u, (87, 141)[i]), t, s, '#e39a80', HURRY, 4.4, rot + 2, clip=m, back=True)
    write(p, *at(14, 44), 'Quý khách vui lòng đánh dấu', 6.6, '#8a6a4c', PRINT, 1.0, rot)
    for i, t in enumerate(('Khăn có đủ ấm?', 'Cửa sổ có đẹp?', 'Đã ký vào sổ?')):
        x, y = at(16, 72 + i * 32); write(p, x, y, t, 11.4, '#4a3428', PRINT, 1.8, rot); x, y = at(138, 72 + i * 32); p.thing(spin(box(x, y - 13, 15, 15), x, y, rot), '#fffaf0', None, .3, 1.6); a, b = at((114, 112, 102)[i], 69 + i * 32), at(134, 69 + i * 32); p.line([a, b], .9, '#c9a878', (1, 1), m)
        if i < (0, 2, 3)[k]:
            p.line([(x + 2.6, y - 6), (x + 6.6, y - .6), (x + 18, y - 17)], 3, BLUE, (.6, .3), None, .1, False)
    if k != 1:
        return p
    p.line([(x + 3, y - 6.4), (x + 7.6, y - 1)], 2.8, BLUE, (.6, 1), None, .05, False)
    tay.writing(p, x + 7.6, y - .6, None, 92, (4, 76, -30), under=(5, 7, '#cbae7c'))
    return p


def phieusau():
    """The other side: written in a hurry, by somebody who had not much time left."""
    p = Page(W, H, '#8a5638', 7); boards(p, '#8a5638', '#643a2e', 40, True, 3)
    m, at = sheet(p, 10, 8, 186, 168, 2.5, '#efdfba', '#cdb07e', cast=(6, 7, '#47261f'), corner=0); rot = 2.5
    for i, u in enumerate((30, 62, 94)):                     # the print of the front, through the paper
        x, y = at(150, u + 34); p.line(spin(box(x, y - 11, 12, 12) + [(x, y - 11)], x, y, rot), 1.0, '#dcc79c', (1, 1), m, .1, False); p.line([at(60, u + 32), at(140, u + 31)], 3.2, '#e2cfa4', (1, 1), m)
    write(p, *at(14, 70), 'Hãy cẩn thận', fit('Hãy cẩn thận', 24, 160, HURRY, 5), RED, HURRY, 4.0, rot - 3, clip=m); write(p, *at(24, 121), 'với hắn!', fit('với hắn!', 32, 140, HURRY, 6), RED, HURRY, 5.2, rot - 3, clip=m)
    p.line([at(22, 135), at(84, 131), at(150, 128)], 4, RED, (.8, .1), m); p.line([at(40, 144), at(92, 141), at(132, 139)], 2.4, RED, (.7, .1), m)
    for x, y, r in ((170, 116, 2.6), (176, 123, 1.3), (164, 126, 1.0), (20, 92, 1.2)):
        p.lay(oval(*at(x, y), r, r * .9), RED, m)
    Q = lambda pts: spin(pts, 236, 96, -62)                       # the pencil lies where it was let go: a red one
    p.lay(move(Q(box(196, 92, 92, 9)), 5, 7), '#47261f'); p.thing(Q([(190, 96), (206, 91.5), (206, 100.5)]), '#f0cf9a', '#c99a62', .3, 1.6, dx=1, dy=1); p.lay(Q([(190, 96), (196, 94.2), (196, 97.8)]), RED)
    b = p.thing(Q(box(206, 91.5, 60, 9)), '#d8434a', '#97262f', .4, 1.7, dx=2, dy=2); p.line(Q([(208, 93.6), (264, 93.6)]), 1.4, '#f08a86', (1, 1), b, 0); p.thing(Q(box(266, 91.5, 6, 9)), '#c9ced8', '#8a90a4', .4, 1.5, dx=1, dy=1); p.thing(Q(box(272, 91.5, 9, 9)), '#f0a8a0', '#c8766e', .3, 1.6, dx=1, dy=1)
    return p


def sign(p, x, y, w, size, colour, thick, kind, clip=None, rot=0):
    """A signature: a first letter one can almost read, loops that hurry, and a tail. kind: 0-10, each somebody else."""
    r = np.random.default_rng(kind * 7 + 3); h = size; lean = (-.1, .35, .15, .5, 0, .25, .4)[kind % 7]; q = []; n = 3 + kind % 4; u = w / (n + 2.2); X = 0
    first = [[(0, -.1), (.1, -1.15), (.35, -1.2), (.5, .05), (.12, -.45), (.7, -.5)], [(.55, -1.05), (.1, -.9), (.05, -.1), (.5, .08), (.75, -.4)], [(0, -1.1), (.7, -1.15), (.35, -1.1), (.2, .05), (.75, -.2)], [(.1, 0), (.12, -1.2), (.55, -1), (.2, -.6), (.7, -.35), (.3, .1), (.9, -.1)], [(.6, -1.1), (.1, -.8), (.55, -.45), (.05, .05), (.8, -.3)]][kind % 5]
    q += [(a * h * .9, b * h) for a, b in first]; X = h * .75
    for i in range(n):
        a = (.75, .35, .5, .3, .95, .4, .6)[(i * 3 + kind) % 7] * h * (.8 + .4 * r.random()); s_ = u * (.7 + .5 * r.random())
        if (i + kind) % 3 == 1: q += [(X + s_ * .3, -a * .2), (X + s_ * .75, -a), (X + s_ * .45, -a * 1.05), (X + s_ * .45, 0)]
        elif (i + kind) % 3 == 2: q += [(X + s_ * .3, -a * .5), (X + s_ * .6, a * .55), (X + s_ * .3, a * .5), (X + s_ * .8, -a * .15)]
        else: q += [(X + s_ * .35, -a * .55), (X + s_ * .5, 0), (X + s_ * .85, -a * .5)]
        X += s_
    q += [(X + u * .5, -.1 * h), (X + u * 1.5, -.35 * h)] if kind % 2 else [(X + u * .4, .1 * h), (X - w * .4, .42 * h), (X + u * 1.2, .22 * h)]
    p.line(spin([(x + a - b * lean, y + b) for a, b in q], x, y, rot), thick, colour, (.8, .15), clip, .12)


def so():
    """Seven people have written the same day. Under them, one's own name, long dry."""
    p = Page(W, H, '#7a4a34', 8); boards(p, '#7d4c36', '#58332a', 44, True, 2)
    p.lay(loop([(8, 26), (250, 22), (268, 176), (4, 180)]), '#3a1f1c'); p.thing(loop([(2, 14, 1), (130, 20, 1), (258, 8, 1), (268, 172, 1), (132, 176, 1), (-6, 176, 1)]), '#8a2f3c', '#5a1c30', .3, 2.2)
    L = loop([(130, 16, 1), (96, 6), (50, 6), (8, 14, 1), (0, 170, 1), (60, 162), (106, 164), (130, 176, 1)]); R = loop([(130, 16, 1), (162, 5), (208, 2), (250, 7, 1), (260, 166, 1), (214, 160), (160, 164), (130, 176, 1)])
    for k in (3, 1.5):
        p.thing(move(L, -k, k * .8), '#e6d2a4', None, .1, .9); p.thing(move(R, k, k * .8), '#e6d2a4', None, .1, .9)
    ml = p.thing(L, '#f7ebcd', None, .2, 1.8); mr = p.thing(R, '#f2e2be', None, .2, 1.8)
    p.lay(loop([(130, 16, 1), (118, 12), (110, 60), (112, 120), (118, 168), (130, 176, 1)]), '#d9c193', ml); p.lay(loop([(130, 16, 1), (138, 13), (143, 60), (142, 120), (138, 169), (130, 176, 1)]), '#c9ae7e', mr); p.line([(130, 16), (131, 90), (130, 176)], 2, INK, (1, 1), None, .1)
    hands = [Hand(.28, .3, .84, .7, .5, 1.1, .1), Hand(-.12, .5, 1.1, 1.1, .1, .9, .5), Hand(.02, .2, .8, 1.3, .1, 1.1, 0), Hand(.4, .5, 1.05, .6, .5, .95, .3), Hand(.1, .9, 1.2, 1.0, .05, 1.0, .8), Hand(-.2, .25, .9, .8, .4, 1.15, .1), Hand(.18, .4, 1.0, .9, .3, .9, .3)]
    inks = ['#30427e', '#7a3a2a', '#26644e', '#4a2a6a', '#8a5a1e', '#2a2a3a', '#a03a4a']; size = [8.4, 7.6, 9, 9.4, 8.6, 8, 8.8]; thick = [1.0, 1.6, .8, 1.3, 2.0, 1.1, 1.5]
    for i in range(7):
        y = 30 + i * 20; a = 1.5 - i * .25; p.line([(12, y + 4), (60, y + 1.4), (112, y + 2.6)], .8, '#cdb58a', (1, 1), ml); write(p, 14, y, '7 tháng 7', size[i], inks[i], hands[i], thick[i], -a, clip=ml); sign(p, 75, y - .5, 32, size[i] * .86, inks[i], thick[i] * .95, i, ml, a)
    write(p, 150, 27, '7 tháng 7', 11, '#1c1430', FIRM, 1.8, -2, clip=mr)
    for i in range(4):
        y = 58 + i * 28; p.line([(146, y + 6), (196, y + 2), (250, y + 3)], .9, '#b99d6c', (1, 1), mr); sign(p, 154, y + 1, 78, 15, '#1c1430', 2.3, 7 + i, mr, -1)
        if i == 1: p.line([(150, y + 8), (190, y + 5), (238, y + 7)], 1.6, '#1c1430', (.7, .05), mr)
    p.thing(loop([(134, 172, 1), (138, 150), (141, 176, 1)]), RED, None, .1, 1)
    return p


def _hole(p, x, y, r, seed=0):
    """What is outside a hole punched through a door of dark boards: nearly black, with a raw, splintered edge."""
    out = p.less(p.mask(box(-2, -2, W + 4, H + 4)), p.mask(p.shaky(oval(x, y, r, r), .7))); p.lay(out, '#120d18')
    for i in range(4):
        X = 14 + i * 78 + 8 * (i % 2); p.line([(X, -4), (X + 1.6, 80), (X - 1, 172)], 1.6, '#2a2032', (1, 1), out)
    for a in (22, 71, 118, 164, 205, 248, 291, 333):
        q = a + 14 * p.r.random(); c, s = cos(radians(q)), sin(radians(q)); k = 9 + 9 * p.r.random(); p.line([(x + c * (r + 1), y + s * (r + 1)), (x + c * (r + k), y + s * (r + k * .8))], 1.5, '#5a4640', (1, .05), out)
    ring = p.less(p.mask(oval(x, y, r + 5, r + 5)), p.mask(p.shaky(oval(x, y, r, r), .6))); p.lay(ring, '#6a5044'); p.lay(p.both(ring, p.mask(box(-9, -9, W + 18, y + 9 - r * .1))), '#3a2a30'); p.rim(oval(x, y, r, r), 1.8, INK, 1); p.rim(oval(x, y, r + 5, r + 5), 1.2, INK, .8)


def hanhlang():
    """Through the hole: all the doors alike, and a lamp that nobody carries."""
    p = Page(W, H, '#2a1c3c', 9); vx, vy = 148, 74; cx, cy, r = 124, 84, 79
    f = lambda a, b, d: (vx + (a - vx) / d, vy + (b - vy) / d)              # d: how far away
    p.lay([f(-40, -60, 1), f(330, -60, 1), f(330, -60, 9), f(-40, -60, 9)], '#1e1430'); p.lay([f(-40, 214, 1), f(330, 214, 1), f(330, 214, 9), f(-40, 214, 9)], '#4a2a40')
    p.lay([f(-40, -60, 1), f(-40, -60, 9), f(-40, 214, 9), f(-40, 214, 1)], '#4a3452'); p.lay([f(330, -60, 1), f(330, -60, 9), f(330, 214, 9), f(330, 214, 1)], '#38284a')
    p.lay([f(70, 214, 1), f(226, 214, 1), f(226, 214, 9), f(70, 214, 9)], '#8a2f44'); p.lay([f(84, 214, 1), f(96, 214, 1), f(96, 214, 9), f(84, 214, 9)], '#c98a3c'); p.lay([f(200, 214, 1), f(212, 214, 1), f(212, 214, 9), f(200, 214, 9)], '#c98a3c')
    p.lay([f(-40, -60, 9), f(330, -60, 9), f(330, 214, 9), f(-40, 214, 9)], '#120c1c')
    lx, ly = 158, 72                                                         # its light: three flat pools, the nearer the paler
    for k, c, q in ((1.0, '#6a4650', 34), (.64, '#a86c44', 24), (.36, '#e0a24c', 15)):
        p.lay(p.both(p.mask(loop([(lx - q, ly + 4), (lx - q * .7, ly - q * .8), (lx + 2, ly - q), (lx + q * .8, ly - q * .7), (lx + q, ly + 6), (lx + q * .7, ly + q), (lx - q * .6, ly + q)])), p.less(p.mask(box(0, 0, W, H)), p.mask([f(70, 214, 1), f(226, 214, 1), f(226, 214, 9), f(70, 214, 9)]))), c)
    p.lay(loop([(lx - 16, 96), (lx + 2, 92), (lx + 18, 97), (lx + 4, 103), (lx - 12, 102)]), '#f0b45a')
    for side, wall in ((0, -40), (1, 330)):
        for i, (d0, d1) in enumerate(((1.45, 1.95), (2.35, 3.0), (3.6, 4.4), (5.2, 6.2))):
            a, b, c, e = f(wall, 0, d0), f(wall, 0, d1), f(wall, 214, d1), f(wall, 214, d0); flat = ('#3a7a78', '#2f6468')[side]; ajar = side == 1 and i == 1
            p.thing([a, b, c, e], '#0c0812' if ajar else flat, None if ajar else mix(flat, INK, .4), .15, 2.0 / (1 + i * .35), dx=(-1.5 if side else 1.5), dy=2)
            if ajar:
                p.thing([a, (a[0] - 5.5, a[1] + 4), (e[0] - 5.5, e[1] - 4), e], flat, None, .1, 1.3); continue
            mx, my = (a[0] + b[0]) / 2, a[1] + (e[1] - a[1]) * .25; q = 4.6 / (d0 * .62); p.lay(oval(mx, my, q * .8, q), '#0c0812'); p.line(oval(mx, my, q * 1.05, q * 1.3), .9, '#c98a3c', (1, 1), None, 0)
            k = f(wall, 118, d0 + (d1 - d0) * (.85 if side else .2)); p.lay(oval(*k, 2.8 / d0 + .5, 2.8 / d0 + .5), '#f0c25a')
    p.line([(152, 48), (155, 58), (lx, 64)], 1.3, INK, (1, 1)); p.thing([(lx - 6.4, 68), (lx + 5, 66.4), (lx + 7, 81), (lx - 4.6, 82.4)], '#fff0b4', '#f0b440', .1, 1.6, dx=1.5, dy=1.5); p.thing([(lx - 5, 68), (lx + 4, 66.4), (lx, 61.6)], '#3a2a30', None, .1, 1.3); p.line([(lx - 2.6, 71), (lx - 1.4, 81)], 1, '#8a5a2a', (1, 1)); p.line([(lx + 2.6, 70), (lx + 3.6, 80.4)], 1, '#8a5a2a', (1, 1))
    for a in (-26, -13):
        p.line([(lx + 26 * sin(radians(a)) - 2, 70 + 20 * cos(radians(a)) * .5), (lx + 30 * sin(radians(a)) - 2, 58 + 10 * cos(radians(a)))], 1, '#a86c44', (.2, .2))
    _hole(p, cx, cy, r); return p


def _stare(k):
    """Nothing but the eye, as large as the page. 2: it has just come up, the pupil still wide. 3: it has found who looks."""
    p = Page(W, H, '#0d0a16', 60 + k); ex, ey = 136, 86; up = (0, 0, 4, -10)[k]; low = (0, 0, 150, 160)[k]; R = (0, 0, 50, 47)[k]
    for q, c in (([(-20, 60), (40, 20), (132, -8), (226, 14), (290, 56), (290, -30), (-20, -30)], '#241f44'), ([(-20, 110), (52, 152), (134, 176), (216, 156), (290, 104), (290, 200), (-20, 200)], '#241f44')):
        p.lay(loop(q), c)
    for q, w in (([(-6, 48), (54, 10), (130, -10)], 2.4), ([(270, 44), (214, 6), (150, -10)], 2.4), ([(-6, 122), (54, 158), (120, 172)], 2.2), ([(270, 118), (212, 158), (150, 172)], 2.2), ([(10, 134), (60, 166)], 1.4), ([(256, 132), (210, 166)], 1.4)):
        p.line(q, w, '#4c447c', (.1, .1), None, .4)
    lid = loop([(-8, 90, 1), (36, 46 + up * .6), (92, 14 + up), (142, 8 + up), (196, 18 + up), (240, 50 + up * .6), (272, 88, 1), (232, low - 24), (182, low - 4), (134, low + 2), (78, low - 6), (32, low - 28)])
    p.lay(p.less(p.mask(move(lid, -9, -6, 1.06)), p.mask(lid)), '#07050d'); e = p.thing(lid, '#efe4c4', None, .3, 0)
    p.lay(p.less(e, p.slid(e, 0, 15)), '#9d8a92'); p.lay(p.less(e, p.slid(e, 0, -9)), '#cdb99e')
    n = (0, 0, 20, 34)[k]                                       # the veins all run to the middle
    for i in range(n):
        a = 2 * pi * (i + .4 * p.r.random()) / n; c, s = cos(a), sin(a); r0 = R + 3 + 9 * p.r.random(); L = 96 + 40 * p.r.random(); b = (p.r.random() - .5) * 16
        x = lambda t, d=0: (ex + c * (r0 + (L - r0) * t) * 1.25 - s * d, ey + s * (r0 + (L - r0) * t) + c * d); p.line([x(1), x(.66, b), x(.33, -b * .6), x(0)], 1.2 + 1.5 * p.r.random(), ('#c8323c', '#a82834', '#d8606a')[i % 3], (1, .05), e, .5)
        if i % 2: p.line([x(.66, b), x(.5, b + 7), x(.3, b + 9)], .9, '#c8323c', (.9, .05), e, .4)
    i = p.thing(oval(ex, ey, R, R), '#e0b44a', '#8c5a24', .5, 3.4, clip=e, dx=-4, dy=-8); p.lay(p.both(i, p.less(p.mask(oval(ex, ey, R, R)), p.mask(oval(ex, ey, R - 6, R - 6)))), '#6a3a1c')
    for a in range(0, 360, 9):
        c, s = cos(radians(a)), sin(radians(a)); r1 = (0, 0, 27, 12)[k] + 8 * p.r.random(); p.line([(ex + c * (R - 4), ey + s * (R - 4)), (ex + c * r1, ey + s * r1)], 1.7, ('#a8682a', '#f6dc84')[a // 9 % 2], (.9, .1), p.both(i, e), .2)
    q = (0, 0, 25, 8.6)[k]; p.lay(p.shaky(oval(ex, ey, q, q * (1 if k == 2 else 1.25)), .4), '#050309'); p.lay(oval(ex - 17, ey - 20, 9, 7, -24), '#ffffff'); p.lay(oval(ex + 20, ey + 21, 3.4, 2.8), '#fff6d8')
    p.line([(-8, 92), (36, 46 + up * .6), (92, 14 + up), (142, 8 + up), (196, 18 + up), (240, 50 + up * .6), (272, 90)], 10, '#050309', (.4, .4), None, .4); p.line([(-6, 92), (32, low - 28), (78, low - 6), (134, low + 2), (182, low - 4), (232, low - 24), (272, 90)], 5, '#050309', (.3, .3), None, .4)
    return p


mat2, mat3 = (lambda: _stare(2)), (lambda: _stare(3))


def thanhsat():
    """An iron bar, flat at one end like a chisel: the rail of a wardrobe, the slat of a bed. It fits under any door."""
    p = Page(W, H, '#2c2a4c', 71); boards(p, '#3a3560', '#2c284e', 36, True, 3); bar = lambda u, v: (118 + u * .93 + v * .36, 86 - u * .36 + v * .93)
    p.lay(loop([bar(-128, 16), bar(120, 16), bar(132, 24), bar(-124, 28)]), '#17142e')
    def held():
        m = p.thing(loop([bar(-120, -9, ), bar(-124, 0), bar(-120, 9), bar(78, 9), bar(104, 15), bar(134, 12, ), bar(136, -10), bar(106, -14), bar(78, -9)]), '#8d99ae', '#4e5a74', .4, 2.4, dx=0, dy=6)
        p.line([bar(-116, -4), bar(20, -4.6), bar(78, -4.4), bar(104, -8.6), bar(130, -6)], 2.2, '#dce6f0', (.6, .3), m, .2); p.lay(p.both(m, p.mask(loop([bar(112, -16), bar(116, 0), bar(110, 18), bar(140, 18), bar(140, -16)]))), '#b9c6d6'); p.line([bar(113, -13), bar(117, 0), bar(111, 14)], 1.4, '#5e6a84', (.6, .6), m)
        for u, v, r in ((-88, 3, 7), (-46, -2, 5), (40, 4, 6), (66, -3, 4), (-20, 5, 4)): p.lay(p.shaky(oval(*bar(u, v), r, r * .45, -21), .8), '#a35a34', m)
        p.specks(m, '#6e3a26', 26, (.6, 1.8), m); return m
    tay.grip(p, 92, 100, held, 96, 6, True, shade='#3f4a62'); return p


SEPIA = ('#f3e3bd', '#d9bf8e', '#b08f62', '#7c5c42', '#4a332c', '#2a1c1c')


def anh():
    """Twenty guests before the plane, a hole where every face was. Two people were left whole."""
    s0, s1, s2, s3, s4, s5 = SEPIA; p = Page(W, H, '#b9803f', 11)
    for x in range(0, W, 22):
        p.lay(box(x, 0, 11, H), '#c48d4a')
    p.lay(spin(box(16, 14, 244, 156), 132, 84, -1.6), '#6e4226'); f = spin(box(8, 5, 244, 156), 132, 84, -1.6); p.thing(f, '#7c4a30', '#54302a', .3, 2.2, dx=4, dy=5); p.line(spin(box(13, 10, 234, 146) + [(13, 10)], 132, 84, -1.6), 1.2, '#b0704a', (1, 1), None, .2, False)
    ph = spin(box(20, 17, 220, 132), 132, 84, -1.6); m = p.thing(ph, s0, None, .2, 1.9); p.clip = m
    p.lay(loop([(14, 116), (130, 108), (250, 112), (250, 160), (14, 160)]), s1); p.line([(18, 60), (60, 56), (110, 60)], 1.4, s1, (.1, .1)); p.line([(150, 36), (186, 33), (214, 36)], 1.6, s1, (.1, .1))
    # the plane, a good deal too large for the picture
    p.thing(loop([(26, 70), (40, 50), (74, 40), (140, 36), (206, 36), (218, 12, 1), (236, 10, 1), (238, 42), (228, 58), (170, 74), (60, 82), (34, 80)]), s1, s2, .3, 2.0, dx=1, dy=8); p.line([(34, 72), (110, 66), (232, 52)], 1.3, s3, (.4, .4))
    for i in range(8):
        p.thing(oval(84 + i * 15, 51 - i * .5, 3.4, 4), s4, None, .1, 1)
    p.thing(loop([(38, 56, 1), (52, 49), (58, 58, 1), (40, 63)]), s4, None, .1, 1.3); write(p, 212, 31, '07', 13, s4, PRINT, 2.6, -2)
    # two rows; the left man turned his back, the right girl stands half outside
    kid = (1, 4)
    for row, (y, k) in enumerate(((82, 1.0), (100, 1.12))):
        for i in range(10):
            x = 64 + i * 14.6 - row * 5 + 2.4 * (p.r.random() - .5); yy = y + 4 * (p.r.random() - .5); small = (row, i) == kid; z = k * (.70 if small else .92 + .16 * p.r.random()); yy += 13 if small else 0; c = (s2, s3, s4, s1)[(i * 3 + row * 2) % 4]
            p.thing(loop([(x - 6.4 * z, yy + 44), (x - 7.4 * z, yy + 14 * z), (x - 3 * z, yy + 7.4 * z), (x + 3 * z, yy + 7.4 * z), (x + 7.4 * z, yy + 14 * z), (x + 6.6 * z, yy + 44)]), c, mix(c, s5, .4), .3, 1.5, dx=2, dy=1)
            kind = (i * 7 + row * 5) % 5; hx, hy = x, yy
            if kind == 0: p.thing(loop([(hx - 7.4 * z, hy + 9 * z), (hx - 7.4 * z, hy - 4 * z), (hx, hy - 9 * z), (hx + 7.4 * z, hy - 4 * z), (hx + 7.4 * z, hy + 9 * z)]), s4, None, .2, 1.3)
            elif kind == 1: p.thing(loop([(hx - 10 * z, hy - 3 * z), (hx, hy - 6 * z), (hx + 10 * z, hy - 3 * z), (hx, hy - 1 * z)]), s2, None, .2, 1.3); p.thing(loop([(hx - 5.6 * z, hy - 4 * z, 1), (hx - 4 * z, hy - 10 * z), (hx + 4 * z, hy - 10 * z), (hx + 5.6 * z, hy - 4 * z, 1)]), s2, None, .2, 1.3)
            elif kind == 2: p.thing(oval(hx, hy - 9 * z, 3.4 * z, 3 * z), s4, None, .2, 1.2)
            p.thing(oval(hx, hy, 6.2 * z, 6.8 * z), s1, None, .15, 1.4)
            if kind != 1: p.lay(p.both(p.mask(oval(hx, hy, 6 * z, 6.6 * z)), p.mask(loop([(hx - 8 * z, hy - 1.6 * z), (hx - 2 * z, hy - 4 * z), (hx + 8 * z, hy - 2.4 * z), (hx + 8 * z, hy - 10 * z), (hx - 8 * z, hy - 10 * z)]))), s4)
            h = (hx + .6, hy + .4); p.thing(oval(*h, 5.0 * z, 5.0 * z), '#7c4a30', None, .12, 1.3); p.line(oval(*h, 5.0 * z, 5.0 * z, a0=20, a1=130), 1.4, '#fff8e4', (.3, .3), None, 0)
    # He: far too tall, his back to us, a crate in his arms.
    p.thing(loop([(20, 160, 1), (21, 92), (26, 78), (36, 73), (47, 77), (53, 90), (55, 160, 1)]), s4, s5, .3, 2.1, dx=5, dy=2); p.line([(38, 78), (39, 118), (38, 160)], 1.4, s5, (.3, 1)); p.thing(loop([(31, 74, 1), (31, 62), (44, 62), (44, 75, 1)]), s2, s3, .1, 1.4); p.thing(loop([(28, 62), (28, 50), (37, 46), (47, 50), (47, 62), (38, 66)]), s4, None, .2, 1.5); p.thing(loop([(25, 53, 1), (26, 45), (38, 41), (50, 45), (50, 54, 1), (38, 51)]), s3, s5, .2, 1.9, dx=2, dy=3)
    p.thing(spin(box(48, 100, 33, 23), 60, 108, 4), s2, s3, .3, 2.0, dx=3, dy=4)
    for v in (107, 114.6):
        p.line([(49, v), (80, v + 2)], 1.2, s4, (1, 1))
    p.thing(loop([(48, 84), (57, 96), (60, 111), (54, 113), (46, 101)]), s4, None, .2, 1.7); p.thing(loop([(53, 109), (62, 108), (64, 114), (55, 117)]), s0, s1, .1, 1.4)
    # She: nineteen, headphones, the only one who looks at whoever holds the picture.
    p.thing(loop([(212, 162, 1), (212, 108), (219, 101), (229, 101), (236, 109), (238, 162, 1)]), s0, s1, .3, 1.9, dx=3, dy=2); p.line([(219, 104), (224, 110), (229, 104)], 1.2, s4, (.6, .6)); p.thing(loop([(214, 100), (212, 84), (217, 75), (226, 73), (235, 78), (236, 100), (231, 103), (219, 103)]), s5, None, .3, 1.5); p.thing(loop([(217, 86), (219, 82), (231, 82), (233, 88), (231, 96), (225, 100), (219, 96)]), s0, s1, .15, 1.3, dx=1, dy=2)
    p.lay(loop([(216, 88), (219, 82), (226, 85), (233, 84), (234, 79), (224, 75), (216, 80)]), s5); p.lay(oval(221.4, 91, 1.1, 1.5), s5); p.lay(oval(228.6, 91, 1.1, 1.5), s5); p.line([(223, 96.2), (225.4, 96.8), (227.6, 96)], .9, s4, (.6, .6), None, 0)
    p.line([(213, 90), (212, 78), (224, 69.6), (236, 77), (237, 90)], 2.8, s3, (1, 1), None, .1); p.thing(oval(213, 91, 3.6, 5.4), s2, s4, .1, 1.7, dx=1, dy=1.5); p.thing(oval(236.6, 91, 3.4, 5.4), s2, s4, .1, 1.7, dx=1, dy=1.5)
    p.clip = None; p.rim(ph, 1.9, INK, .8)
    for q in ([(120, 14), (131, 44), (126, 62), (140, 92), (136, 120)], [(131, 44), (156, 56), (170, 50)], [(126, 62), (106, 70), (98, 84)]):
        p.line(q, 1.4, '#fffdf2', (.8, .1), m, .5, False)
    return p


def the():
    """A label with one's own name, from a summer long before this one."""
    p = Page(W, H, '#8a3c34', 12); p.lay(loop([(-6, -6), (270, -6), (270, 40), (150, 30), (-6, 46)]), '#9c4a3c')
    p.line([(-4, 128), (80, 120), (268, 130)], 1.8, '#5c2430', (1, 1)); p.line([(-4, 124), (80, 116), (268, 126)], 1.0, '#c07058', (1, 1)); 
    for i in range(19):
        x = 6 + i * 15; p.line([(x, 133 - abs(9 - i) * .3), (x + 7, 132.6 - abs(9 - i) * .3)], 1.5, '#e0b070', (1, 1))
    p.thing(loop([(56, 10, 1), (62, -10), (190, -10), (198, 12, 1), (180, 12, 1), (174, 2), (80, 2), (74, 12, 1)]), '#54302a', '#34191e', .3, 2.2); p.thing(box(98, 8, 58, 34), '#e8b84a', '#a86c2a', .3, 2.0); p.thing(oval(127, 22, 5, 5), '#3a1c20', None, .1, 1.2); p.lay([(125, 23), (129, 23), (130.6, 33), (123.4, 33)], '#3a1c20'); p.line([(103, 13), (112, 12)], 2, '#fff0b4', (.4, .4))
    p.line([(76, 6), (58, 26), (48, 50), (46, 66)], 2.6, '#3a1c20', (1, 1)); p.line([(76, 6), (58, 26), (48, 50), (46, 66)], 1.3, '#f0dcb0', (1, 1))

    def tag():
        q = [(30, 76, 1), (44, 56, 1), (98, 52), (104, 56, 1), (108, 52), (206, 44, 1), (212, 62), (208, 74, 1), (216, 80), (218, 118, 1), (180, 122), (176, 128, 1), (168, 124), (70, 134, 1), (60, 130), (36, 134, 1)]; P = loop(q)
        m = p.thing(P, '#dcb468', '#ae7c3c', .5, 2.0, (5, 7, '#4a1c26')); p.lay(loop([(40, 78), (120, 62), (200, 58), (206, 100), (110, 112), (44, 118)]), '#eacb88', m); p.lay(loop([(24, 120), (54, 118), (70, 128), (62, 140), (24, 140)]), '#c79a54', m); p.specks(P, '#a8702f', 60, (.6, 2.0))
        p.thing(oval(47, 72, 6.4, 6.4), '#e8b84a', None, .1, 1.5); p.thing(oval(47, 72, 3.4, 3.4), '#3a1c20', None, .1, 1.0); write(p, 62, 80, 'CHUYẾN BAY 07', 13, '#8a3a2c', PRINT, 2.4, -4, clip=m); write(p, 60, 96, 'Ngày 7 tháng 7', 9.4, '#6a4030', PRINT, 1.5, -4, clip=m)
        write(p, 58, 115, 'Khách:', 9, '#6a4030', PRINT, 1.4, -4); sign(p, 102, 111, 60, 12.5, '#2a1c38', 2.0, 7, None, -4); p.line([(98, 116), (178, 110)], 1, '#8a5c34', (1, 1)); return m
    tay.grip(p, 190, 104, tag, 84, 0, shade='#a06a34', pose=tay.LIGHTLY, turn=(10, 175, -52))
    for x, y, a, k in ((150, 146, 20, 1.2), (122, 154, 70, .8), (164, 158, 130, .9), (98, 146, 10, .7), (138, 162, 45, .6)):
        p.thing(spin([(x - 4 * k, y - 2 * k), (x + 3 * k, y - 3 * k), (x + 5 * k, y + 1 * k), (x - 1 * k, y + 3.4 * k)], x, y, a), '#dcb468', None, .1, 1.1)
    return p


# ==== Chuyến 07 ==============================================================================================
def luat():
    """The card from the seat pocket; its back was empty until somebody had a long time to think."""
    p = Page(W, H, '#3c4f84', 13)
    for y in range(-6, H, 9):
        for x in range(-6, W, 18):
            p.line([(x + (y // 9 % 2) * 9, y), (x + 6 + (y // 9 % 2) * 9, y + 3)], 1.5, '#4c62a0', (.4, .4), None, 0)
    m, at = sheet(p, 22, 4, 206, 152, -2.4, '#f8f3e6', '#c9c2d2', cast=(6, 8, '#232e5a')); rot = -2.4
    p.lay(p.mask(spin(box(22, 4, 206, 26), 125, 80, rot)), '#c8383a', m); p.rim(spin(box(22, 4, 206, 152), 125, 80, rot), 1.7); write(p, *at(12, 19), 'THẺ AN TOÀN', 12.5, '#fff3dc', PRINT, 2.4, rot)
    x, y = at(180, 13); p.thing(spin(box(x - 9, y - 9, 18, 18), x, y, rot), '#f8f3e6', None, .1, 1.3); p.line([(x - 4, y - 4), (x + 4.6, y + 4.6)], 2.2, '#c8383a', (1, 1)); p.lay(oval(x - .6, y - 4.4, 2, 2), INK); p.line([(x - 1, y - 1), (x - .4, y + 6)], 2.2, INK, (1, 1))
    pen = Hand(.12, .30, .95, .88, .3, 1.0, .25)
    for i, (t, c) in enumerate((('1. Chuông kêu: VỀ GHẾ.', BLUE), ('2. Thiếu người: đi tìm khắp nơi.', BLUE), ('3. Đừng gọi tên. Lay vai thôi.', BLUE), ('4. Khoá = giờ đồng hồ nào cũng chỉ', RED))):
        write(p, *at(11, 54 + i * 24), t, 11.6 if i < 3 else 10.2, c, pen, 1.7, rot - .8 + (i % 2) * .8, clip=m)
    p.line([at(24, 131), at(90, 129.6), at(194, 126)], 1.9, RED, (.7, .1)); p.line([at(100, 59), at(126, 57), at(152, 57.6)], 1.4, BLUE, (.6, .1))
    # the net of the seat pocket, in front of it
    for i in range(-3, 15):
        x = i * 21; p.line([(x, 146), (x + 24, 174)], 1.8, '#1c2448', (1, 1), None, .3); p.line([(x + 24, 146), (x, 174)], 1.8, '#1c2448', (1, 1), None, .3)
    p.line([(-6, 147), (70, 143), (160, 147), (270, 141)], 7.6, INK, (1, 1), None, .3); p.line([(-6, 146.4), (70, 142.4), (160, 146.4), (270, 140.4)], 5, '#6a7ec0', (1, 1), None, .3)
    for x in range(4, W, 15):
        p.line([(x, 143), (x + 4, 148)], 1.2, '#3c4f84', (1, 1), None, 0)
    return p


def nhatky():
    """Every day the same minute. The last stroke runs off the page: that is where he fell asleep."""
    p = Page(W, H, '#46546c', 14); p.lay(loop([(-6, 92), (270, 70), (270, 180), (-6, 180)]), '#36425a')
    p.thing(loop([(158, 6, 1), (270, -4, 1), (270, 96, 1), (164, 102, 1)]), '#5c6c88', '#3a4862', .3, 2.0)
    for x, y in ((166, 14), (170, 94)):
        p.thing(oval(x, y, 2.8, 2.8), '#9fb0c4', None, .1, 1.2); p.line([(x - 1.6, y - 1.4), (x + 1.6, y + 1.4)], 1, INK, (1, 1))
    dial(p, 220, 48, 42, 18, 6, rim='#b8c2d0')
    m, at = sheet(p, 10, 6, 154, 176, -4, '#f4e7c8', '#cdb483', cast=(7, 7, '#1f2840')); rot = -4
    p.lay(p.mask(spin(box(10, 6, 17, 176), 87, 94, rot)), '#c8553c', m)
    for i in range(6):
        x, y = at(8, 18 + i * 28); p.thing(oval(x, y, 3.4, 3.4), '#2a2238', None, .1, 1); p.line(oval(x - 6, y - 1, 7, 4.4, a0=0, a1=250), 1.8, '#c8d0dc', (1, 1), None, 0)
    write(p, *at(26, 21), 'NHẬT KÝ BAY · 07', 10.4, '#2f6460', PRINT, 1.9, rot); p.line([at(24, 28), at(148, 28)], 1.6, '#2f6460', (1, 1), m)
    log = Hand(.10, .25, .92, .85, .35, 1.0, .15)
    for i in range(7):
        y = 45 + i * 18.4; p.line([at(24, y + 5), at(150, y + 5)], .8, '#c9b286', (1, 1), m); a = i / 6; hand = Hand(.10 - a * .3, .2 + a * a * .9, .92, .85, .35, 1.0, .1 + a * a * .9)
        write(p, *at(27, y), '7 tháng 7', 8.8, '#33406e', hand, 1.2, rot + a * a * 2, clip=m); write(p, *at(104, y), '18:06', 11.4, RED if i == 6 else '#33406e', hand, 1.8, rot + a * 1.5, clip=m)
    p.line([at(140, 153), at(147, 158), at(149, 170), at(160, 186)], 1.7, RED, (1, .1), None, .4)
    p.thing(spin(loop([(222, 158, 1), (230, 154), (286, 154), (286, 162), (230, 162)]), 240, 158, -14), '#2a2238', '#120c1c', .1, 1.7, cast=(3, 5, '#1f2840'), dx=0, dy=2); p.lay(p.mask(spin(box(258, 153.6, 4, 8.6), 240, 158, -14)), '#e8b84a')
    _, u = sheet(p, 170, 102, 88, 50, 4, '#ffe08a', '#e0b04e', cast=(4, 6, '#1f2840'), corner=9); k = 4                    # whoever flew it was told to get off
    write(p, *u(6, 13), '17:30', 11.4, RED, NOTE, 1.9, k); write(p, *u(6, 27), 'Khoá tay lái.', 9.6, '#33406e', NOTE, 1.5, k); write(p, *u(6, 40), 'Tôi xuống trước.', 8.9, '#33406e', NOTE, 1.5, k)
    return p


def bunhin():
    """Under the jacket of the pilot: straw, and a tape that is still turning. A glove is tied to the wheel."""
    p = Page(W, H, '#c8703e', 23); p.lay(loop([(-6, -6, 1), (270, -6, 1), (270, 40), (120, 62), (-6, 44)]), '#f0a45a'); p.lay(oval(222, 30, 20, 20), '#ffe6b4')          # the evening behind it
    for x in (62, 190):
        p.lay([(x, -6), (x + 9, -6), (x + 13, 120), (x + 4, 120)], '#3a4862'); p.line([(x, -4), (x + 4, 120)], 1.7, INK, (1, 1)); p.line([(x + 9, -4), (x + 13, 120)], 1.7, INK, (1, 1))
    straw = ('#f0cc62', '#d9a63e', '#fbe597', '#b47e2c'); r = p.r

    def stalks(x, y, a, spread, n, L, clip=None, w=2.0):
        for i in range(n):
            t = radians(a + (r.random() - .5) * spread); l = L * (.6 + .5 * r.random()); x0, y0 = x + (r.random() - .5) * 9, y + (r.random() - .5) * 7; q = [(x0, y0), (x0 + cos(t) * l * .5 + 1, y0 + sin(t) * l * .5), (x0 + cos(t + .12) * l, y0 + sin(t + .12) * l)]
            p.line(q, w + 1.5, INK, (.5, .2), clip); p.line(q, w, straw[i % 4], (.5, .2), clip)
    # the wheel, and what holds it
    p.line(oval(238, 122, 40, 44, a0=60, a1=330), 12.5, INK, (1, 1)); p.line(oval(238, 122, 40, 44, a0=60, a1=330), 9, '#4a3428', (1, 1)); p.line(oval(237, 120, 41, 45, a0=170, a1=290), 1.6, '#8c623c', (.3, .3))
    # the jacket
    coat = p.thing(loop([(-8, 178, 1), (-6, 104), (22, 78), (70, 62), (112, 58), (150, 62), (182, 76), (206, 104), (214, 178, 1)]), '#8a5630', '#5a3422', .42, 2.4, dx=4, dy=3)
    sl = p.thing(loop([(176, 82), (204, 92), (222, 112), (218, 134), (204, 140), (186, 126), (170, 112)]), '#94602f', '#5a3422', .35, 2.2, dx=2, dy=5)
    for q in ([(26, 92), (34, 120), (28, 160)], [(60, 74), (52, 100)], [(196, 104), (188, 116)]):
        p.line(q, 1.5, '#4a2a1c', (.1, .1))
    p.hatch(coat, '#4a2a1c', 64, 6.2, 1.0, (0, .2))
    hole = p.thing(loop([(70, 74, 1), (112, 80), (152, 72, 1), (166, 112), (160, 178, 1), (62, 178, 1), (56, 116)]), '#6a4420', None, .2, 2.2)
    for x, y, a in ((74, 92, 60), (90, 86, 95), (126, 84, 80), (146, 90, 110), (70, 124, 40), (158, 124, 150), (70, 160, -20), (152, 160, 200), (110, 88, 90), (84, 108, 70), (140, 108, 120)):
        stalks(x, y, a, 70, 7, 32, hole)
    for q in ([(70, 74), (60, 96), (56, 116), (62, 178)], [(152, 72), (166, 112), (160, 178)]):      # the lining, turned out
        p.line(q, 6.4, INK, (1, 1), None, .2); p.line(q, 3.8, '#e8d2a0', (1, 1), None, .2)
    # the tape recorder where a heart would be
    R = -5; B = lambda q: spin(q, 112, 126, R)
    p.thing(B(box(72, 100, 80, 52)), '#5c7c88', '#2f4656', .32, 2.2, cast=(4, 6, '#3c2410'), dx=2, dy=5); w = p.thing(B(box(80, 106, 64, 27)), '#26303e', None, .2, 1.6)
    for x, k in ((95, 9.4), (128, 6.4)):
        c = B([(x, 119.5)])[0]; p.thing(oval(*c, k + 2.4, k + 2.4), '#6a4030', None, .1, 1.3); p.thing(oval(*c, 4.6, 4.6), '#efe6d2', None, .1, 1.1)
        for a in (20, 140, 260):
            p.line([c, (c[0] + cos(radians(a)) * 4, c[1] + sin(radians(a)) * 4)], 1.3, INK, (1, 1), None, 0)
        p.line(oval(*c, k + 5.4, k + 5.4, a0=200, a1=265), 1.3, '#9fd0d8', (.2, .1))
    p.lay(p.mask(B(box(77, 137, 48, 11))), '#fff0c8'); p.line(B([(77, 137), (125, 137), (125, 148), (77, 148), (77, 137)]), 1.1, INK, (1, 1)); write(p, *B([(80, 143.2)])[0], 'NHÌN TRÁI', 6.6, RED, PRINT, 1.3, R)
    for i, c in enumerate(('#d8483a', '#e8e0cc', '#e8e0cc')):
        p.thing(B(box(128.4 + i * 7.2, 138.5, 5.4, 8)), c, None, .1, 1.1)
    # the head: a sack of straw in a cap
    stalks(92, 58, 105, 90, 7, 17); stalks(130, 58, 70, 90, 7, 17)
    sack = p.thing(loop([(78, 20), (80, 44), (94, 62), (112, 66), (132, 61), (146, 42), (146, 16)]), '#e8cf9a', '#b8925a', .35, 2.2, dx=4, dy=3); p.line([(100, 56), (106, 58), (112, 56), (118, 58.6), (124, 56)], 1.7, '#7a4a2a', (1, 1))
    for x in (102, 109, 116, 122):
        p.line([(x, 54), (x + .6, 60)], 1.2, '#7a4a2a', (1, 1))
    p.hatch(sack, '#c8a468', 0, 5, .8, (0, .1))
    p.thing(loop([(74, 26), (112, 22), (150, 22), (149, 38), (126, 42), (112, 36), (98, 43), (76, 41)]), '#a892e0', '#6a54a8', .3, 2.0, dx=2, dy=4)
    for x in (84, 122):
        p.line([(x, 32), (x + 8, 37), (x + 16, 31.4)], 2, '#35245a', (.4, .4))
    p.thing(loop([(68, 26), (70, -8), (156, -10), (156, 22), (112, 15)]), '#7a4a26', '#4a2a1c', .35, 2.3, dx=4, dy=5)
    # the glove on the wheel, tied there with string
    stalks(206, 128, 200, 60, 6, 15); g = p.thing(loop([(198, 110), (208, 100), (220, 101), (226, 110), (224, 124), (214, 130), (203, 126)]), '#3c3a4c', '#1f1c2c', .35, 2.2, dx=1, dy=4)
    for i in range(3):
        p.line([(207 + i * 5.6, 101 + i * .6), (209 + i * 5.4, 111)], 1.3, '#15121f', (.6, .2))
    for k in (0, 5, 10):
        p.line([(196, 113 + k), (212, 110 + k), (229, 115 + k)], 3.6, INK, (1, 1), None, .2); p.line([(196, 113 + k), (212, 110 + k), (229, 115 + k)], 2.0, '#f0dca8', (1, 1), None, .2)
    return p


def thung():
    """Rust in the wound: whatever was in here went off years ago."""
    p = Page(W, H, '#2c3448', 15); p.lay(loop([(-6, 120), (270, 104), (270, 180), (-6, 180)]), '#20273a')
    for x in (30, 236):
        p.line([(x, -4), (x + 2, 104)], 2, '#1a2030', (1, 1)); p.line([(x + 5, -4), (x + 7, 104)], 1, '#46526c', (1, 1))
    A, B, C, D = (28, 52), (174, 34), (246, 54), (112, 80); d = 84                      # the lid's corners, the depth of the box
    p.lay(loop([(30, 128, 1), (112, 160, 1), (244, 128, 1), (268, 134, 1), (268, 146), (150, 184, 1), (96, 180, 1)]), '#121724')
    front = [A, D, (D[0] + 1, D[1] + d + 4), (A[0] + 5, A[1] + d - 6)]; side = [D, C, (C[0] - 5, C[1] + d - 10), (D[0] + 1, D[1] + d + 4)]; fm = p.thing(front, '#4c3630', None, .4, 2.2); sm = p.thing(side, '#6a4c3c', None, .4, 2.2)
    for i in range(1, 4):
        t = i / 4; p.line([(A[0] + 5 * t, A[1] + (d - 6) * t), (D[0] + t, D[1] + (d + 4) * t)], 1.7, '#241820', (1, 1), fm); p.line([(D[0] + t, D[1] + (d + 4) * t), (C[0] - 5 * t, C[1] + (d - 10) * t)], 1.7, '#38242a', (1, 1), sm)
    p.hatch(sm, '#4a322e', -14, 4.6, 1.0, (.2, .6)); p.hatch(fm, '#33222a', 18, 5, 1.0, (.2, .6))
    hx, hy = 180, 100; burst = [(136, 92), (150, 88), (146, 72), (162, 78), (172, 60), (180, 76), (200, 64), (200, 82), (224, 78), (212, 94), (228, 108), (208, 112), (208, 130), (192, 122), (182, 138), (172, 122), (152, 128), (156, 112), (134, 108), (148, 100)]
    p.lay(loop([(126, 92), (150, 66), (186, 56), (222, 70), (236, 104), (214, 134), (176, 144), (138, 128)]), '#33242a', sm); p.thing(burst, '#0d0910', None, .5, 2.2)
    for i, (x, y) in enumerate(burst[2::4] + burst[4::4]):                                # boards bent outwards
        a, b = (x - hx) * .30, (y - hy) * .30; n = (-b * .5, a * .5); c = ('#8a6248', '#6a4838')[i % 2]; p.thing([(x - a * .5 + n[0], y - b * .5 + n[1]), (x - a * .5 - n[0], y - b * .5 - n[1]), (x + a * 1.15 - n[0] * .3, y + b * 1.15 - n[1] * .3), (x + a * .9 + n[0] * .2, y + b * .9 + n[1] * .2)], c, '#3a2628', .3, 1.6, dx=1, dy=1.6)
    for q in (([(166, 128), (160, 112), (170, 104)], '#a83c34'), ([(196, 126), (204, 110), (196, 100)], '#3f7a78')):
        p.line(q[0], 3, INK, (1, 1)); p.line(q[0], 1.7, q[1], (1, 1))
    dial(p, 181, 100, 20, 18, 6, '#e2cfa0', rim='#a8704a', w=2.0); p.line([(172, 90), (180, 98), (178, 104), (190, 112)], 1.3, INK, (.8, .1), None, .3, False)
    for x in (168, 194):
        p.thing(oval(x, 80, 5.6, 4.4, -20 if x < 180 else 20), '#a8704a', '#6a3a30', .2, 1.6, dx=1, dy=1)
    lid = [A, B, C, D]; m = p.thing(spin([(A[0] - 6, A[1] - 2), (B[0], B[1] - 7), (C[0] + 6, C[1] - 4), (D[0] - 2, D[1] + 4)], 140, 56, -2.4), '#7c5a48', '#54382e', .5, 2.2, dx=0, dy=3); p.line([(66, 60), (208, 40)], 1.7, '#38242a', (1, 1), m); p.line([(92, 70), (232, 48)], 1.7, '#38242a', (1, 1), m); p.lay(loop([(150, 34), (190, 36), (232, 50), (190, 62), (160, 54)]), '#4a322e', m)
    for a, b, w in (((52, 60), (57, 138), 9), ((92, 74), (95, 160), 9), ((134, 74), (135, 160), 9), ((230, 58), (226, 134), 8)):      # iron, and what seven years do to it
        q = [(a[0] - w / 2, a[1]), (a[0] + w / 2, a[1] + 1.4), (b[0] + w / 2, b[1] + 1.4), (b[0] - w / 2, b[1])]; i = p.thing(q, '#7a828e', '#4c5464', .3, 1.7, dx=2, dy=0); p.lay(loop([(a[0] - 6, a[1] + 16), (a[0] + 6, a[1] + 10), (b[0] + 6, a[1] + 40), (b[0] - 1, a[1] + 60), (b[0] - 6, a[1] + 46)]), '#b0603a', i); p.specks(q, '#8a4028', 14, (.7, 2))
        for v in (.12, .5, .88):
            p.thing(oval(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, 2, 2), '#aab2bc', None, .05, 1)
    p.line([(60, 150), (54, 164)], 1.4, '#46526c', (.2, .2))
    return p


def hopdong():
    """The paper under the crate: a flight that was bought in order not to arrive."""
    p = Page(W, H, '#38242a', 16); boards(p, '#4a322e', '#33222a', 42, True, 1)
    q = loop([(30, 8, 1), (212, 2, 1), (218, 100), (210, 116, 1), (206, 128), (192, 134, 1), (188, 146), (170, 152, 1), (166, 164), (150, 180, 1), (36, 180, 1)]); m = p.thing(q, '#f3e4c2', '#cfb486', .5, 1.9, (7, 7, '#1c1218'))
    burn = loop([(222, 84), (204, 104), (194, 118), (176, 130), (160, 146), (140, 172), (150, 190), (230, 180)]); p.lay(burn, '#b07a48', m); p.lay(move(burn, 6, 6), '#5c342c', m); p.lay(move(burn, 11, 11), '#241418', m); p.rim(q, 1.9)
    rot = -1.8; write(p, 40, 26, 'HỢP ĐỒNG BẢO HIỂM', 12.6, '#54262e', PRINT, 2.4, rot); p.line([(40, 33), (204, 28)], 1.8, '#54262e', (1, 1)); p.line([(40, 36), (204, 31)], .8, '#54262e', (1, 1))
    write(p, 42, 50, 'Máy bay số 07', 9.4, '#4a3428', PRINT, 1.4, rot); write(p, 42, 68, 'Máy bay rơi: được bồi thường.', 9.0, '#3a3458', PRINT, 1.35, rot); write(p, 42, 85, 'Khách phải có người bảo vệ.', 9.0, '#3a3458', PRINT, 1.35, rot); p.line([(42, 90), (110, 88), (190, 85)], 2.2, RED, (.8, .1))
    write(p, 42, 107, 'Ký ngày 30 tháng 6', 10.4, RED, FIRM, 1.7, rot); sign(p, 50, 135, 60, 16, '#1c1430', 2.1, 12, None, -4); 
    # the seal, set down hard and a little askew
    x, y = 112, 140; seal = '#cc3636'
    for r, w in ((23, 2.6), (18.4, 1.2)):
        p.line(oval(x, y, r, r, 0, 60) + [(x + r, y)], w, seal, (1, 1), m, .25)
    write(p, x, y - 1, 'PHỦ', 10, seal, PRINT, 2.0, 11, True, m); write(p, x - 1, y + 11, 'BÁ HỘ', 7.8, seal, PRINT, 1.6, 11, True, m); p.specks(oval(x, y, 24, 24), '#f3e4c2', 46, (.5, 1.5), m)
    p.thing(spin(loop([(30, -4, 1), (30, 14), (34, 20), (38, 14), (38, -4, 1)]), 34, 6, 5), '#9aa4b4', '#5c667c', .2, 1.8, dx=1.4, dy=0); p.line(spin([(34, -4), (34, 12)], 34, 6, 5), 1.2, '#4a5468', (1, 1))
    return p


# ==== Đảo ====================================================================================================
def _tree(p, pts, colour, dark, w=2.0):
    p.thing(loop(pts), colour, dark, .8, w, dx=4, dy=2)


def _leaves(p, x, y, rx, ry, flat, dark, light, seed=0, n=11):
    """A crown as one inked mass: its edge is made of leaves."""
    r = p.r; out = []
    for i in range(n * 2):
        a = i * pi / n + seed; k = 1.0 if i % 2 == 0 else .80; k *= .92 + .16 * r.random(); out.append((x + rx * k * cos(a), y + ry * k * sin(a), 1 if i % 2 else 0))
    m = p.thing(loop(out), flat, dark, .2, 2.0, dx=3, dy=6)
    for i in range(n):
        a, b = x + rx * .74 * (2 * r.random() - 1), y + ry * .6 * (2 * r.random() - 1.2); p.line([(a - 4, b + 2), (a, b - 1.6), (a + 5, b + 1)], 2.0, light, (.2, .1), m)
    return m


def xac():
    """A wreck a tree has grown through: it has lain here for years."""
    p = Page(W, H, '#a8dce0', 17); p.lay(box(-4, 62, W + 8, 40), '#58a8c4'); p.lay(loop([(-6, 58), (60, 50), (110, 60), (180, 48), (270, 60), (270, 70), (-6, 70)]), '#e6f2e6')
    for q in ([(6, 74), (30, 72), (52, 75)], [(206, 78), (232, 76), (262, 79)]):
        p.line(q, 1.7, '#d8f0ec', (.1, .1))
    p.lay(loop([(-6, 96), (80, 88), (180, 90), (270, 82), (270, 180), (-6, 180)]), '#6fae58')
    # fuselage, nose in the ground to the left, tail up to the right
    p.thing(loop([(196, 56, 1), (222, 6, 1), (244, 2, 1), (254, 52, 1), (226, 64)]), '#d9e0e2', '#8a9ab0', .3, 2.2, dx=4, dy=3); p.lay([(219, 13), (244.6, 8), (247, 19), (213, 26)], '#c8483c'); p.rim(p.shaky(loop([(196, 56, 1), (222, 6, 1), (244, 2, 1), (254, 52, 1), (226, 64)]), .1), 2.2); write(p, 232, 49, '07', 14, '#38465c', PRINT, 2.9, -5, True)
    body = p.thing(loop([(-10, 104), (0, 84), (40, 68), (110, 58), (190, 52), (262, 48), (270, 78), (210, 100), (120, 122), (40, 134), (-4, 130)]), '#e4e8e4', '#93a2b4', .4, 2.4, dx=2, dy=13)
    p.lay(loop([(-10, 112), (60, 98), (160, 82), (270, 66), (270, 73), (160, 90), (60, 107), (-10, 122)]), '#c8483c', body)
    for x, y, r in ((22, 88, 7), (46, 81, 7), (176, 65, 6), (198, 62, 6), (219, 59.6, 5.6)):
        p.thing(oval(x, y, r, r * 1.15, -8), '#2a3044', None, .3, 1.9); p.line([(x - 2, y - 3), (x + 2, y + 3)], 1.0, '#7c8ea8', (.2, .2))
    for x, y, L in ((22, 98, 22), (50, 92, 18), (180, 74, 16), (120, 66, 14)):
        p.line([(x, y), (x - 1.4, y + L * .5), (x + 1, y + L)], 2.6, '#a8683c', (.9, .05), body)
    p.lay(loop([(196, 90), (222, 76), (270, 62), (276, 90), (220, 100)]), '#4a4652', body); p.hatch(loop([(170, 92), (206, 74), (250, 66), (270, 70), (262, 88), (206, 102)]), '#2a2430', -30, 4.4, 1.6, (.4, 1))
    door = loop([(78, 116, 1), (76, 76), (84, 68), (106, 65), (114, 72), (116, 108, 1)]); dm = p.thing(door, '#1c1624', None, .3, 2.2)
    # the tree went in by the door and out by the roof
    _tree(p, [(60, 150, 1), (74, 138), (84, 116), (92, 90), (88, 64), (82, 40), (88, 8), (106, -8, 1), (116, -8, 1), (108, 22), (106, 46), (118, 32), (138, 18), (146, 14, 1), (142, 24), (122, 46), (110, 66), (112, 96), (116, 122), (130, 142), (146, 150, 1), (116, 146), (102, 136), (92, 150)], '#8a5c3c', '#5a362c', 2.4)
    for q in ([(98, 4), (94, 34), (99, 60)], [(98, 74), (103, 100), (100, 126)], [(92, 118), (84, 134), (76, 142)], [(108, 118), (116, 134)]):
        p.line(q, 1.4, '#4a2a26', (.2, .1))
    for a in ((150, 14, 32, 17, 0), (66, 12, 36, 20, 1), (108, 2, 40, 16, 2)):
        _leaves(p, a[0], a[1], a[2], a[3], '#4c8c4a', '#2f6440', '#8cc05c', a[4])
    # the sleeping mask, still hanging where somebody jumped
    p.line([(114, 70), (124, 80), (128, 92)], 1.6, INK, (1, 1)); q = move(loop([(-13, -4), (-4, -6.4), (5, -6), (13, -4), (13, 4), (6, 7.4), (1.6, 3.4), (-3, 7.4), (-12, 5)]), 131, 98); mk = p.thing(spin(q, 131, 98, 9), '#9a7ad4', '#6444a0', .2, 1.9, dx=1, dy=2)
    for x in (-7, 6):
        p.line(spin([(131 + x - 3.4, 98), (131 + x, 100.4), (131 + x + 3.4, 98)], 131, 98, 9), 1.3, '#2c1c50', (.6, .6), mk, 0)
    p.line([(143, 100), (150, 110), (147, 118)], 1.4, '#6444a0', (1, .4))
    for x in range(-4, W, 9):                                                              # grass, over everything low
        y = 146 + 6 * sin(x * .05) + 5 * p.r.random(); k = 9 + 9 * p.r.random(); c = ('#3f7f48', '#5a9c50', '#2f6440')[x // 9 % 3]; p.thing(loop([(x - 4, y + 12, 1), (x - 2, y - k * .4), (x + 3 * (p.r.random() - .3), y - k, 1), (x + 2, y), (x + 6, y - k * .5, 1), (x + 6, y + 12, 1)]), c, None, .1, 1.3)
    p.lay(loop([(-6, 154), (60, 150), (150, 157), (270, 150), (270, 180), (-6, 180)]), '#3f7f48')
    for x, y in ((28, 160), (190, 162), (236, 158)):
        for j in range(5):
            a = j * 2 * pi / 5; p.lay(oval(x + 2.6 * cos(a), y + 2.2 * sin(a), 1.7, 1.5), '#fff6da')
        p.lay(oval(x, y, 1.2, 1.1), '#f0b440')
    return p


def ghe12():
    """Somebody with a cold did the sum that would have saved everybody."""
    p = Page(W, H, '#d8b878', 18); p.lay(loop([(-6, 30), (90, 14), (270, 34), (270, -10), (-6, -10)]), '#c49e60'); p.specks(box(0, 0, W, H), '#b08a50', 130, (.6, 1.6)); p.specks(box(0, 0, W, H), '#f0d8a0', 90, (.6, 1.8))
    p.lay(spin(box(18, 14, 196, 160), 112, 90, -4), '#8a6438'); p.thing(spin(box(8, 6, 198, 164), 112, 90, -4), '#8a2f3c', '#5a1c30', .3, 2.2); rot = -4
    m, at = sheet(p, 14, 9, 186, 158, -4, '#f7ecd0', '#d3bd8e', None, .3, 1.6)
    for i in range(9):
        p.line([at(4, 30 + i * 15), at(184, 30 + i * 15)], .7, '#b8cbd8', (1, 1), m, .1)
    cold = Hand(.14, .42, .94, .86, .3, 1.0, .35); write(p, *at(10, 22), 'GHẾ SỐ 12', 12, '#7a3a2a', PRINT, 2.2, rot)
    for i, t in enumerate(('Hôm đó tôi nghẹt mũi…', 'Cả 20 người còn sống!', 'Thuyền có 4 chỗ.')):
        write(p, *at(10, 42 + i * 15), t, 8.6, '#33406e', cold, 1.2, rot, clip=m)

    def row(x, y, n, c):
        p.line([(x - 15, y), (x - 10, y + 7), (x + 9, y + 6.4), (x + 15, y - 1), (x - 15, y)], 1.6, c, (1, .8), None, .4, False)
        for i in range(n):
            a = x - 8.6 + i * 5.8; p.line(oval(a, y - 7.4, 2.1, 2.2, n=12) + [(a + 2.1, y - 7.4)], 1.2, c, (1, 1), None, .1); p.line([(a, y - 5), (a, y - 1)], 1.4, c, (1, 1), None, .1)
    x, y = at(140, 40); row(x, y, 4, BLUE); p.line([(x + 18, y - 2), (x + 28, y - 5), (x + 38, y - 4)], 1.6, BLUE, (.7, 1)); p.line([(x + 33, y - 8), (x + 38.6, y - 4), (x + 33.6, y)], 1.6, BLUE, (.8, .8), None, 0, False)
    x, y = at(152, 66); row(x, y, 0, RED); p.line([(x - 19, y), (x - 28, y + 3), (x - 36, y + 1)], 1.6, RED, (.7, 1)); p.line([(x - 31, y - 3), (x - 36.6, y + 1), (x - 31, y + 5)], 1.6, RED, (.8, .8), None, 0, False)
    write(p, *at(16, 116), '4 × 5 = 20', 25, RED, Hand(.08, .35, 1.0, .9, .3, 1, .25), 4.4, rot); p.line([at(14, 126), at(80, 123), at(150, 124)], 3.2, RED, (.8, .2)); p.line([at(24, 131), at(90, 128), at(140, 130)], 2, RED, (.6, .05))
    write(p, *at(10, 149), 'Nó đi được nhiều chuyến mà!', 9.6, BLUE, cold, 1.5, rot - 1, clip=m)
    for x, y, k in ((226, 122, 1.15), (244, 150, .9)):                                       # the cold
        p.lay(oval(x + 4 * k, y + 10 * k, 17 * k, 9 * k), '#a07c48'); p.thing(loop([(x - 16 * k, y + 6 * k), (x - 12 * k, y - 8 * k, 1), (x - 5 * k, y - 5 * k), (x + 1 * k, y - 15 * k, 1), (x + 6 * k, y - 6 * k), (x + 15 * k, y - 8 * k, 1), (x + 13 * k, y + 3 * k), (x + 17 * k, y + 9 * k, 1), (x + 2 * k, y + 13 * k)]), '#fbf8f2', '#c2bcd2', .3, 1.7, dx=3, dy=4)
        for q in ([(-8, 6), (-2, -2), (1, -10)], [(4, 8), (6, 0), (12, -5)]):
            p.line([(x + a * k, y + b * k) for a, b in q], 1.1, '#8a84a4', (.2, .1))
    B = lambda q: spin(q, 236, 62, 28)                                          # and what one takes against it: dầu gió
    p.lay(move(B(loop([(228, 46, 1), (244, 46, 1), (246, 84, 1), (226, 84, 1)])), 4, 6), '#a07c48'); g = p.thing(B(loop([(230, 50, 1), (242, 50, 1), (246, 56), (246, 82), (243, 85), (229, 85), (226, 82), (226, 56)])), '#3f9a5c', '#256a48', .2, 1.8, dx=2.4, dy=2); p.lay(B(box(227, 62, 18.4, 15)), '#f7ecd0', g); p.rim(B(box(227, 62, 18.4, 15)), 1, INK, .8, g); p.line(B([(230, 66.6), (242, 66.6)]), 1.6, RED, (1, 1)); p.line(B([(231, 71.4), (241, 71.4)]), 1.2, '#8a6a4c', (1, 1)); p.line(B([(229.4, 56), (229.4, 60)]), 1.6, '#bfe8b4', (.6, .6))
    p.thing(B(loop([(230.5, 39, 1), (241.5, 39, 1), (242, 50, 1), (230, 50, 1)])), '#f0c25a', '#b07a30', .15, 1.7, dx=1.6, dy=1.4)
    return p


DUSK = {'flat': '#d88a64', 'dark': '#94504c', 'fold': '#6e3440', 'nail': '#f0b48a', 'ink': INK}      # skin in the last light


def cotloa():
    """A hand on the pole, to feel the voice in the wood. Three times the same words, three times the same break: no person speaks like that."""
    p = Page(W, H, '#e8805a', 19); p.lay(box(-4, -4, W + 8, 44), '#4c3a78'); p.lay(loop([(-6, 34), (70, 30), (150, 38), (270, 30), (270, 74), (-6, 74)]), '#8c4a80'); p.lay(loop([(-6, 62), (90, 58), (180, 66), (270, 58), (270, 100), (-6, 100)]), '#c85e6c')
    p.lay(oval(150, 140, 25, 25), '#ffe0a0'); p.lay(loop([(-6, 144), (90, 140), (270, 147), (270, 180), (-6, 180)]), '#3a2450'); p.lay(box(130, 149, 40, 2.6), '#f0a868'); p.lay(box(138, 156, 24, 2), '#c8705c')
    for q in ([(196, 108), (226, 104), (258, 107)], [(4, 96), (18, 93), (30, 96)]):
        p.line(q, 3, '#f4a070', (.1, .1))
    p.line([(-4, 16), (30, 24), (52, 22)], 1.6, INK, (1, 1)); p.line([(66, 22), (150, 2), (190, -4)], 1.4, INK, (1, 1))
    p.thing(loop([(44, -6, 1), (66, -6, 1), (73, 176, 1), (38, 176, 1)]), '#7c4c38', '#4c2a30', .6, 2.4, dx=8, dy=0)
    for x, y in ((51, 16), (54, 70), (49, 92)):
        p.line([(x, y), (x + 2, y + 12), (x - 1, y + 24)], 1.3, '#4c2a30', (.1, .1))
    p.thing(box(36, 40, 38, 9), '#8c96a8', '#525c74', .3, 1.9); p.thing(oval(42, 44.6, 2, 2), '#d8dce4', None, 0, 1); p.thing(oval(68, 44.6, 2, 2), '#d8dce4', None, 0, 1)
    p.thing(loop([(64, 33, 1), (90, 28), (122, 12), (148, -2, 1), (164, 82, 1), (126, 70), (92, 58), (66, 57, 1)]), '#d8a03c', '#94602c', .4, 2.4, dx=2, dy=12); p.thing(oval(156, 40, 20, 43, -10), '#f0c25a', '#b87a2c', .4, 2.4, dx=-3, dy=-4); p.thing(oval(157, 40.4, 14.6, 34.6, -10), '#2c1a2c', None, .4, 1.9); p.thing(oval(152, 41.6, 6.6, 12, -10), '#a86c34', '#6a3c2c', .2, 1.8)
    p.line([(98, 33), (120, 22), (138, 11)], 2.4, '#ffe49a', (.1, .1)); p.lay(loop([(106, 58), (116, 52), (128, 62), (140, 60), (142, 72), (122, 68)]), '#a8582c')
    word = [(0, 0), (4, -7), (8, 6), (12, -10), (16, 8), (20, -5), (24, 3), (28, 0)], [(41, 0), (45, -9), (49, 9), (53, -6), (57, 5), (61, 0)]      # said, a breath that is missing, said on
    for i in range(3):
        for part in word:
            p.line([(188 + a + i * 1.5, 26 + i * 27 + b * (.95 - i * .08)) for a, b in part], 2.8, '#ffe8b8', (.7, .5), None, 0, False)
        for a in (31.5, 36.5):
            p.lay(oval(188 + a + i * 1.5, 26 + i * 27, 1.2, 1.2), '#e8805a' if i < 2 else '#ffb07a')
    tay.hand(p, {**tay.FLAT, 'index': (6, 8, 4), 'middle': (4, 8, 4), 'ring': (6, 8, 4), 'pinky': (8, 10, 6)}, (10, 24, 34), 84, (30, 160), tone=DUSK, sleeve=('#3f3060', '#2c2044', '#c8484a'), under=(4, 5, '#4c2a30'), arm=28)
    for q in ([(80, 112), (85, 118), (81, 125)], [(87, 106), (94, 117), (88, 129)]):                 # it hums
        p.line(q, 1.8, '#ffe8b8', (.3, .3))
    return p


# ==== Tháp Loa ===============================================================================================
def vetrao():
    """His own ticket, the first of his life. The punch hangs shut on its chain."""
    p = Page(W, H, '#525e9c', 20); p.lay(loop([(-6, 60), (100, 30), (270, 70), (270, -10), (-6, -10)]), '#6c7ab8')
    for a in range(0, 360, 20):
        c, s = cos(radians(a)), sin(radians(a)); p.lay([(132 + c * 60, 66 + s * 40), (132 + cos(radians(a + 5)) * 230, 66 + sin(radians(a + 5)) * 190), (132 + cos(radians(a - 5)) * 230, 66 + sin(radians(a - 5)) * 190)], '#7e8cc8')
    coat = ('#3c4276', '#262a52', '#f0c25a')
    p.line([(132, 176), (128, 158), (132, 140)], 1.6, '#c98a3c', (1, 1))
    p.thing(spin(loop([(116, 134), (120, 126), (146, 126), (152, 132), (152, 140), (146, 145), (120, 144)]), 134, 136, -12), '#b8c0cc', '#6c7690', .2, 1.8, dx=1, dy=4); p.line(spin([(120, 135.4), (150, 135.4)], 134, 136, -12), 1.4, INK, (1, 1)); p.thing(spin(oval(143, 136, 2.6, 2.6), 134, 136, -12), '#2a2848', None, 0, 1)

    def held():
        m = ticket(p, 134, 62, 178, 2, guest='Người Soát Vé', flat='#fff1cc', dark='#e0b878', cast=(4, 7, '#3c4780'), last=True); return m
    m = held(); p.clip = None
    for x, y, f in ((213, 101, False), (62, 92, True)):
        tay.grip(p, x, y, m, 86, 8 if f else -8, f, tay.WHITE, coat, '#c8a070', thick=.028)
    return p


def tranhthu():
    """Everybody has a boat now. The last one waves with something in his hand; behind the paper there is another paper."""
    p = Page(W, H, '#6c8c94', 21); p.lay(loop([(-6, 120), (120, 104), (270, 126), (270, 180), (-6, 180)]), '#54747e'); p.line([(-4, 121), (120, 105), (268, 127)], 1.6, '#3c5862', (.6, .6))
    p.lay(spin(box(196, 12, 58, 74), 220, 48, 15), '#3c5862'); v = p.thing(spin(box(192, 6, 58, 76), 220, 44, 15), '#7a3fb4', '#50257e', .3, 2.0); write(p, 236, 44, '?', 21, '#f0d8ff', NOTE, 3.4, 15, True)

    def paper():
        m, at = sheet(p, 22, 6, 190, 132, -2, '#fdf6e4', '#d8c9a8', cast=(6, 7, '#3c5862')); p.clip = m; c, X, Y = _child(p, 22, 6, 190, 132, True); c = m
        for i, (u, w, k, col) in enumerate(((.20, .52, .84, '#c0502e'), (.52, .47, .74, '#2a8a4a'), (.30, .78, .98, '#e0902a'), (.62, .74, .94, '#7a3aa8'), (.83, .56, .80, '#c83a6a'))):
            _boat(p, X(u), Y(w), k, col, c)
        x, y = X(.90), Y(.86); _figure(p, x - 1, y - 12, 1.35, '#3c4276', c, 1, '#26204a'); p.wax([(x - 6, y - 27.4), (x + 4.6, y - 28)], 3, '#3c4276', c, .1, .2); p.lay(p.mask(spin(box(x + 6, y - 33, 11, 6), x + 8, y - 30, -14)), '#f0c25a', c); p.rim(spin(box(x + 6, y - 33, 11, 6), x + 8, y - 30, -14), 1, '#8a5a2a', 1, c)
        for i in range(3):
            p.wax([(x - 13 + i * 2, y + 2 + i * 2.6), (x + 13 - i * 2, y + 2 + i * 2.6)], 3.2, '#2f6460', c, .1, .3)
        write(p, X(.40), Y(.15), 'VỀ NHÀ', 11, '#c83a6a', KID, 2.0, -2, clip=c, wax=True); p.clip = None; got.append(m); return m
    got = []; pink = ('#f08aa8', '#b85578', '#fff3e4')
    for x, y, f in ((197, 120, False), (37, 124, True)):
        tay.grip(p, x, y, got[0] if got else paper, 56, 14 if f else -14, f, tay.KIDS, pink, '#b8a488', thick=.034, long=.84)
    return p


def cuave():
    """The way out: at arm's length a door, from close by five sheets of drawing paper and a crayon. Its handle is a yellow scribble."""
    p = Page(W, H, '#4a3450', 41); r = p.r
    for i in range(12):
        p.lay(box(i * 24 - 6, -4, 9, H + 8), '#54405c')
    p.lay(box(-4, 140, W + 8, 40), '#5d3b30'); p.line([(-4, 140), (W + 4, 140)], 2.6, INK, (1, 1)); p.line([(-4, 144), (W + 4, 144)], 1.4, '#8a5a44', (1, 1))
    for i in range(7):
        p.line([(i * 42 + 8, 146), (i * 42 + 9, 172)], 1.4, '#3f2622', (1, 1))
    p.lay(box(76, 10, 124, 150), '#2e1d34')
    sheets = ((70, 2, 62, 80, -1.6), (131, 4, 62, 78, 1.2), (72, 78, 60, 76, 1.0), (130, 79, 64, 76, -1.4))
    m = None
    for x, y, w, h, a in sheets:                              # four sheets, overlapping where they please
        q, _ = sheet(p, x, y, w, h, a, '#fbf3df', '#d9c8a4', None, .4, 1.5); m = q if m is None else p.mask(m, q)
    door = p.both(m, p.mask(box(82, 10, 102, 146)))
    for i in range(26):                                       # the door itself, green the way doors are green when one is nine
        x = 84 + i * 3.9; p.wax([(x + 2 * r.random(), 12 + 4 * r.random()), (x - 1 + 2 * r.random(), 84), (x + 2 * r.random(), 152 - 5 * r.random())], 4.6, ('#3f9a8a', '#358a7c', '#4aa894')[i % 3], door, .34)
    for q in ([(82, 154), (81, 11), (185, 10), (184, 154)],):
        for k in (0, 1.6):
            p.wax([(a + k, b + k, 1) for a, b in q], 3.4, '#6a3a22', m, .16)
    p.lay(p.both(m, p.mask(box(98, 24, 70, 44))), '#fbf3df')                    # a pane, and in it what is outside: home
    for i in range(8):
        p.wax([(100, 28 + i * 3.6), (134, 27 + i * 3.6 + r.random() * 2), (166, 28 + i * 3.6)], 3.6, '#9ad4ee', m, .4)
    for i in range(5):
        p.wax([(100, 57 + i * 2.6), (134, 58 + i * 2.6), (166, 57 + i * 2.6)], 3.4, '#7cba5a', m, .3)
    p.wax([(150 + (1 + t * .55) * cos(t * .8), 35 + (1 + t * .55) * sin(t * .8)) for t in range(13)], 3.2, '#ff9d1e', m, .1)
    p.wax([(110, 58, 1), (110, 45, 1), (120, 36, 1), (130, 45, 1), (130, 58, 1), (110, 58, 1)], 2.6, '#c8302e', m, .1); p.wax([(118, 58), (118, 51), (123, 51), (123, 58)], 1.8, '#6a3a22', m, .1)
    for i, (x, k, c) in enumerate(((138, .52, '#7a3aa8'), (146, .42, '#e07a1e'))):
        _figure(p, x, 57, k, c, m, 1)
    p.wax([(98, 24, 1), (168, 24, 1), (168, 68, 1), (98, 68, 1), (98, 24, 1)], 3.0, '#6a3a22', m, .14); p.wax([(133, 25), (133, 67)], 2.2, '#6a3a22', m, .2)
    p.wax([(170 + (1 + t * .5) * cos(t * .9), 98 + (1 + t * .5) * sin(t * .9)) for t in range(15)], 3.6, '#f2b134', m, .06)      # the handle
    p.wax([(163, 90), (176, 91), (178, 104), (166, 107), (162, 98), (164, 90)], 1.8, '#a8621e', m, .1)
    write(p, 96, 106, 'NHÀ', 17, '#fff6dc', KID, 3.6, -4, clip=m, wax=True); p.wax([(97, 118), (122, 116), (152, 117)], 3.2, '#fff6dc', m, .12); p.wax([(141, 109), (153, 117), (142, 125)], 3.0, '#fff6dc', m, .12)
    write(p, 90, 147, 'NA', 11, '#5a1f92', KID, 2.6, 3, clip=m, wax=True)
    for x, y, a in ((72, 8, -40), (190, 8, 38), (190, 150, -40), (72, 150, 42), (194, 80, 88), (70, 80, 92)):
        p.thing(spin(box(x - 13, y - 5, 26, 10), x, y, a), '#e8d28a', '#c0a45a', .5, 1.2, dx=1, dy=1.6)
    # The sign above it is real, and lit.
    p.thing(box(196, -10, 80, 44), '#1f5a44', '#123a30', .2, 2.2); p.lay(box(201, -10, 70, 38), '#3fae7c'); write(p, 206, 22, 'LỐI RA', 11.6, '#f2fff2', PRINT, 2.2)
    for x, y, a, c in ((214, 158, 24, '#3f9a8a'), (232, 152, -30, '#f2b134'), (46, 160, 12, '#c8302e')):     # used up to the paper
        p.thing(spin(loop([(x - 9, y - 3, 1), (x + 6, y - 3, 1), (x + 11, y, 1), (x + 6, y + 3, 1), (x - 9, y + 3, 1)]), x, y, a), c, mix(c, INK, .3), .1, 1.4, (2, 3, '#3a2222'), dx=0, dy=1.6)
    return p


def _creep(p, cx, cy, r, seed, rag=.2, sx=1.25, sy=.9):
    """The front of a stain: a round that runs ahead here and hangs back there."""
    q = np.random.default_rng(seed).random(6) * 2 * pi
    return loop([(cx + sx * r * cos(a) * k, cy + sy * r * sin(a) * k) for i in range(30) for a in (i * 2 * pi / 30,) for k in (1 + rag * (.6 * sin(a * 3 + q[0]) + .5 * sin(a * 7 + q[1]) + .35 * sin(a * 11 + q[2])),)])


def namim():
    """On one's back in the bed, in the dark: the ceiling, the lamp that went out, the door past one's own feet. What comes in under it smells of flowers."""
    p = Page(W, H, '#1a1430', 33); L, R, U, D = 82, 196, 46, 122
    p.lay([(-30, -34), (294, -34), (R, U), (L, U)], '#2c2348'); p.lay([(-30, -34), (L, U), (L, D), (-30, 214)], '#231b3c'); p.lay([(294, -34), (R, U), (R, D), (294, 214)], '#1d1634')
    for i in range(1, 9):                                     # ceiling boards run towards the door
        a, b = -30 + 324 * i / 9, L + (R - L) * i / 9; p.line([(a, -34), (b, U)], 1.3, '#1c1532', (1, 1), None, .1)
        if i % 3 == 1: p.lay([(a, -34), (a + 36, -34), (b + (R - L) / 9, U), (b, U)], '#342a54')
    p.lay(box(L, U, R - L, D - U), '#3a2c56')
    for x in range(L + 6, R, 12): p.lay(box(x, U, 5, D - U), '#43335f')
    p.lay(box(L, U, R - L, 6), '#241b3e'); [p.line(q, 1.8, INK, (1, 1), None, .2) for q in ([(-30, -34), (L, U)], [(L, U), (L, D)], [(294, -34), (R, U)], [(R, U), (R, D)])]; p.line([(L, U), (R, U)], 1.8, INK, (1, 1), None, .2)
    # The door, and light where a door lets light through.
    p.lay(box(110, 119, 58, 9), '#6a4a6a'); p.thing(box(120, 60, 38, 66), '#2f6468', '#24484e', .2, 2.2, dx=2, dy=2)
    p.lay(box(126, 86, 26, 14), '#28545a'); p.lay(box(126, 105, 26, 14), '#28545a'); p.lay(oval(139, 74, 8, 8), '#8a5a34'); p.lay(oval(139, 74, 5.2, 5.2), '#f0b45a'); p.lay(oval(139, 74, 2.8, 2.8), '#fff0b4'); p.lay(oval(152, 96, 2, 2), '#f0c25a')
    p.lay(box(157.4, 62, 1.8, 62), '#c98a3c')
    # The lamp over the bed: out.
    p.line([(98, -8), (100, 8), (99, 20)], 1.8, INK, (1, 1)); s = p.thing(loop([(84, 36), (90, 22), (99, 17, 1), (108, 22), (115, 36), (99, 41)]), '#574a78', '#3a3058', .4, 2.0, dx=3, dy=2); p.line([(90, 26), (87, 34)], 1.6, '#8a7cb0', (.3, .3), s); p.lay(oval(99.5, 38, 7, 3), '#1a1430')
    # What creeps in under the door.
    for q, c in (([(60, 132), (92, 116), (124, 122), (150, 116), (190, 121), (222, 134), (150, 146)], '#5c4c84'), ([(84, 134), (112, 122), (138, 128), (168, 121), (200, 134), (140, 144)], '#7a6aa6')): p.lay(loop(q), c)
    p.lay(box(114, 123, 50, 4), '#c98a3c'); p.lay(box(119, 123.6, 40, 3), '#ffdf90')
    # The blanket: two feet that do not move.
    q = [(-20, 190), (-14, 146), (36, 137), (74, 133), (90, 126), (97, 112), (108, 107), (118, 113), (127, 130), (139, 135), (151, 129), (160, 112), (170, 105), (181, 112), (190, 128), (228, 138), (284, 148), (284, 190)]
    b = p.thing(loop(q), '#3c7a80', '#285a64', .32, 2.4, dx=-2, dy=5)
    for a in (([(99, 116), (95, 136), (76, 160)]), ([(116, 118), (124, 140), (120, 166)]), ([(162, 116), (155, 138), (159, 166)]), ([(180, 116), (190, 138), (210, 162)]), ([(60, 138), (40, 156)]), ([(222, 142), (240, 158)])): p.line(a, 1.6, '#24505a', (.7, .1), b, .4)
    for x, y in ((58, 150), (92, 146), (107, 125), (106, 150), (171, 123), (176, 149), (202, 150), (232, 154), (30, 158)): p.lay([(x - 4, y), (x, y - 3.4), (x + 4, y), (x, y + 3.4)], '#5a9c9a', b)
    p.line([(100, 110.6), (109, 109)], 2, '#8cc4c0', (.4, .2), b); p.line([(163, 108.6), (171, 107.4)], 2, '#8cc4c0', (.4, .2), b)
    m = p.thing(loop([(-20, 190), (-16, 160), (60, 155), (134, 160), (210, 154), (284, 162), (284, 190)]), '#b8acc8', '#8a7ea4', .3, 2.2, dx=0, dy=4)
    for a in ([(40, 158), (52, 168)], [(120, 161), (112, 170)], [(188, 158), (198, 168)]): p.line(a, 1.5, '#7a6e96', (.5, .1), m, .3)
    for x, y, g in ((94, 112, 3.2), (182, 108, 2.8), (74, 98, 2.4), (206, 92, 2.2), (128, 48, 2), (168, 58, 2.6), (62, 122, 2.6)):   # the flowers of the scent
        for k in range(5):
            a = k * 2 * pi / 5 + x; p.lay(oval(x + cos(a) * g, y + sin(a) * g, g * .72, g * .72), '#efe6ff')
        p.lay(oval(x, y, g * .5, g * .5), '#e0b84a')
    return p


def viec(k):
    """One's own job slip, four times in the same hand: the green seal, the seal that runs, violet up to the thumb, and what it says then."""
    p = Page(W, H, ('#2c2140', '#2c1c42', '#2a1546', '#1c0c36')[k], 51); rot = -4.5; x0, y0, w, h = 48, 5, 176, 166; cx, cy = x0 + w / 2, y0 + h / 2
    tone = ('#3a2d50', '#432a5c', '#5a2c80', '#7a3ab8')[k]
    for a in range(0, 360, 20 if k < 3 else 12):              # behind it: the dark of a corridor; in the end light that comes out of the paper
        c, s = cos(radians(a + 7)), sin(radians(a + 7)); R = 104 + 18 * p.r.random(); L = 36 + 90 * p.r.random() if k > 1 else 26 + 30 * p.r.random()
        p.line([(136 + c * R, 86 + s * R * .8), (136 + c * (R + L), 86 + s * (R + L) * .8)], (1.6, 2, 3, 5.4)[k], tone, (.6, .05), None, .3)
    OLD, VIO, VIOD = '#f3e4bd', '#7a42b4', '#4e2386'
    at = lambda u, v: spin([(x0 + u, y0 + v)], cx, cy, rot)[0]
    sx, sy = at(143, 134)

    def paper():
        q = [(x0, y0), (x0 + w, y0), (x0 + w, y0 + h), (x0, y0 + h)]
        m = p.thing(spin(q, cx, cy, rot), OLD if k < 3 else '#5a2c96', '#cfae78' if k < 3 else '#35145e', .5, 2.0, (6, 8, '#150c22'), dx=3, dy=4)
        ink, faint = ('#4a3428', '#8a6a4c') if k < 3 else ('#e2ccff', '#b48ae8')
        if k < 3:
            p.lay(p.mask(spin(box(x0, y0, w, 25), cx, cy, rot)), '#3f8a4e', m); write(p, *at(12, 17), 'HỘI THỢ SĂN', 10, '#f4ffe6', PRINT, 1.9, rot, clip=m); write(p, *at(120, 17), 'CẤP B', 10, '#f4ffe6', PRINT, 1.9, rot, clip=m)
            write(p, *at(12, 48), 'Kỳ Nghỉ Mát Miễn Phí', fit('Kỳ Nghỉ Mát Miễn Phí', 13.5, 150, PRINT, 2), ink, PRINT, 2.0, rot, clip=m)
            p.line([at(12, 56), at(80, 55.4), at(160, 56)], 1.2, '#c9a878', (1, 1), m)
        rows = ('Góp ý khách sạn', 'Bay dã ngoại', 'Bảo vệ khách')
        # The violet comes out of the seal and eats its way across.
        front = (0, 46, 118, 0)[k]
        if front:
            f = p.both(m, p.mask(_creep(p, sx, sy, front, 5 + k))); g = p.both(m, p.mask(_creep(p, sx, sy, front + 7, 5 + k)))
            p.lay(g, '#a8743c'); p.lay(p.both(m, p.mask(_creep(p, sx, sy, front + 3.4, 5 + k))), '#3a1c30'); p.lay(f, VIO); p.lay(p.both(f, p.mask(_creep(p, sx, sy, front * .66, 9 + k))), VIOD)
            for a in range(0, 360, 24):
                R = front * (.5 + .4 * p.r.random()); c, s = cos(radians(a)), sin(radians(a)); p.line([(sx + c * R * .4, sy + s * R * .3), (sx + c * R * .8, sy + s * R * .55), (sx + c * R * 1.15, sy + s * R * .85)], 1.5, '#b98af0', (.1, .6), f, .5)
        if k < 3:
            for i, t in enumerate(rows):
                u, v = at(30, 75 + i * 21); a, b = at(12, 75 + i * 21); drop = (0, 0, (1, 6, 9)[i])[k]; lean = (0, 0, (-5, 3, 9)[i])[k]
                p.thing(spin(box(a, b - 9, 10, 10), a, b, rot + lean), '#fffaf0' if k < 2 else '#d9b8ff', None, .3, 1.4, clip=m)
                write(p, u, v + drop, t, fit(t, 11, 118 - 34 * (i > 1), PRINT, 1.8), ink if k < 2 else '#f0e0ff', PRINT, 1.8, rot + lean, clip=m)
                if k < 2:
                    p.line([(a + 1.6, b - 5), (a + 4.4, b - 1), (a + 13, b - 13)], 2.4, '#2f7a3c', (.6, .3), m, .1, False)
        else:
            for a in range(0, 360, 18):                       # veins that still glow
                c, s = cos(radians(a)), sin(radians(a)); R = 96 + 26 * p.r.random(); p.line([(sx + c * 22, sy + s * 20), (sx + c * R * .5 - 5 * s, sy + s * R * .42), (sx + c * R, sy + s * R * .8)], 2.4, '#8a4ed0', (.8, .1), m, .8)
            # Set in type: nobody of the Guild wrote this. Two words, a line, and what has to be done.
            type_ = lambda v, t, s, c, face='Lora-Bold.ttf', gap=0, room=150, dy=0: typeset(p, *at(w / 2, v + dy), t, s, c, face, rot, True, m, gap, room)
            type_(26, 'NHIỆM VỤ', 10.5, '#dcc0ff', gap=3.2); type_(67, 'BÍ MẬT', 27, '#1c0838', dy=2.4); type_(67, 'BÍ MẬT', 27, '#fdf6ff')
            a, b = at(26, 80), at(w - 26, 80); c = at(w / 2, 80); p.line([a, (c[0] - 9, c[1] + .7)], 1.5, '#d8b0ff', (.2, 1), m, 0); p.line([(c[0] + 9, c[1] - .7), b], 1.5, '#d8b0ff', (1, .2), m, 0); p.lay([(c[0] - 4, c[1]), (c[0], c[1] - 4), (c[0] + 4, c[1]), (c[0], c[1] + 4)], '#fdf6ff', m)
            typeset(p, *at(20, 106), 'Về được', 13.5, '#ffffff', 'Lora-Bold.ttf', rot, False, m); typeset(p, *at(20, 134), 'tới nhà.', 13.5, '#ffffff', 'Lora-Bold.ttf', rot, False, m)
        # The seal.
        g, d, l = (('#4cb452', '#2a7a3c', '#a8ec8c'), ('#4cb452', '#2a7a3c', '#a8ec8c'), ('#8a4ed0', '#4e2386', '#d8b0ff'), ('#a860f4', '#5c22a0', '#ecd0ff'))[k]
        if k == 1:                                            # it runs down the paper, green above, violet where it has got to
            for dx, L, t in ((-15, 30, 6.4), (-3, 44, 8), (10, 24, 6), (19, 36, 5)):
                p.lay(loop([(sx + dx - t, sy + 4), (sx + dx - t * .5, sy + L * .7), (sx + dx - t * .6, sy + L), (sx + dx, sy + L + t * .8), (sx + dx + t * .6, sy + L), (sx + dx + t * .5, sy + L * .7), (sx + dx + t, sy + 4)]), INK); p.lay(loop([(sx + dx - t + 1.6, sy + 2), (sx + dx - t * .5 + 1.4, sy + L * .7), (sx + dx, sy + L + t * .3), (sx + dx + t * .5 - 1.4, sy + L * .7), (sx + dx + t - 1.6, sy + 2)]), g if L < 34 else '#6a7ab4')
        q = loop([(sx + (25 + (2.6, 3.4, 4.4, 2.6)[k] * sin(a * 5 + 1) + 1.6 * sin(a * 9)) * cos(a), sy + (24 + (2.2, 4.2, 4.2, 2.2)[k] * sin(a * 4)) * sin(a)) for i in range(30) for a in (i * 2 * pi / 30,)])
        e = p.thing(q, g, d, .2, 2.0, (2, 3, '#6a4a5a' if k < 1 else '#2a1048'), dx=3, dy=4); p.line(oval(sx, sy, 17, 16.4), 1.6, d, (1, 1), e, .2); p.line(oval(sx, sy, 21, 20, a0=190, a1=290), 2.2, l, (.2, .2), e)
        if k < 2:
            write(p, sx + 1, sy + 9.5, 'B', 19, '#f4ffe6', PRINT, 3.6, rot, True, clip=e)
        else:                                                 # a round hole, as a punch makes it
            p.lay(oval(sx, sy, 9.6, 9.4), l); p.lay(oval(sx, sy, 7.6, 7.4), '#12061f')
        return m

    tay.grip(p, 62, 126, paper, 92, 10, True, shade='#b98a55' if k < 2 else '#35145e')
    smoke = ('#8d84a8', '#a896c8', '#c8a0f8', '#e4c8ff')[k]
    if k < 3:
        for x, y, L, s in ((sx + 2, sy - 27, 30, .8), (sx + 17, sy - 22, 48, 1.0), (sx - 34, sy - 60, 40, .8))[:k + 2 if k else 2]:
            steam(p, x, y, L, smoke, s, 4.2)
    for i in range((3, 12, 30, 34)[k]):                       # sparks: they rise
        a = p.r.random() * 2 * pi; R = (30, 50, 96, 112)[k] * (.5 + .6 * p.r.random()); x, y = sx + R * cos(a) - (30 if k > 1 else 0), sy - abs(R * sin(a)) * .9; g = 1 + 1.8 * p.r.random() ** 2
        if k == 3 and 60 < x < 206 and 14 < y < 146: continue                                  # not on the words
        
        p.lay([(x - g, y), (x, y - g * 1.3), (x + g, y), (x, y + g * 1.3)], ('#c8f0a0', '#ecc8ff', '#f4dcff', '#ffffff')[k] if i % 3 else '#ffd76a')
    return p


phieutrong, phieumo = (lambda: phieu(0)), (lambda: phieu(2))
viec0, viec1, viec2, viec3 = (lambda: viec(0)), (lambda: viec(1)), (lambda: viec(2)), (lambda: viec(3))


NAMES = ['ve', 'khan', 'tranh', 'phieu', 'phieusau', 'so', 'hanhlang', 'mat2', 'mat3', 'thanhsat', 'anh', 'the', 'luat', 'nhatky', 'bunhin', 'thung', 'hopdong', 'xac', 'ghe12', 'cotloa', 'vetrao', 'tranhthu', 'cuave', 'viec0', 'viec1', 'viec2', 'viec3', 'phieutrong', 'phieumo', 'namim']
