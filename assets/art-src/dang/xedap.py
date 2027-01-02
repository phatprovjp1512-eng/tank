"""Two children on one bicycle, seen from the side: he sits on the saddle and pedals, she sits on the rack behind him and holds on to his shirt.
The bicycle itself is drawn by the game (dist/childhood-art.js: bike); SADDLE, CRANK, GRIP, RACK, PEG are the same places there and here, counted
from the ground under the middle of the frame. Whoever moves one of them moves it in both files.

    python3 -B assets/art-src/dang/xedap.py out.png [zoom]      only look: eight steps of the pedals, without the bicycle

Rows of the sheet (chuyen-xedap.png, written by build.py): nam = he without what is on the far side, namxa = his far leg and arm, ut = she,
utlon = she at eleven, alone on the saddle after he has let it down (LOW), one foot on the ground; then her far leg and arm.
Every picture hangs on the point where they sit (anchor). An arm is as long as when they stand, a leg as long as when they sit on a chair.
"""
import math
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image  # noqa: E402

from dang import AX, H, W, sleeve, stamp  # noqa: E402
from dau import HAIR  # noqa: E402
from nguoi import Person  # noqa: E402
from vai import look, tufts  # noqa: E402

SADDLE, CRANK, ARM, GRIP, RACK, PEG = (-3, -23), (1, -10), 3.5, (7, -26), (-18, -22), (-17, -11)
LOW, NEAR = (-1, -16), (7, -22)
TURNS, SEAT = 8, 43                                                        # steps of the pedals in one turn; the row they sit on


class Rider(Person):
    def __init__(self, spec, k=0, lean=0):
        super().__init__(spec, 'ben', 'ngoi', k)
        self.h, self.dy = SEAT - 1, 0                                       # the last row of the shirt lies on the seat
        self.n, self.tilt = self.h - self.tall + 1, lean

    def at(self, place, seat):
        """A place on the bicycle, from the middle of the hips."""
        return self.c + place[0] - seat[0], SEAT + place[1] - seat[1]

    def shirt(self, m, back, front, folds=()):
        """The chest leans forward: every row a little further than the one below it, the hem straight on the seat."""
        out, rows = {}, self.h - self.n
        for j in range(rows):
            x = self.c + self.tilt * (1 - j / (rows - 1)) ** 0.8
            x0, x1 = round(x - back + 0.5), round(x + front - 0.5)
            for i in range(x0, x1 + 1):
                u = (i - x0 + 0.5) / (x1 - x0 + 1)
                out[i, self.n + 1 + j] = (m, max(0, (3 if u < 0.24 else 2 if u < 0.68 else 1) + (1 if j == 0 and u < 0.5 else 0) - (1 if j == rows - 1 else 0)))
        for dx, a, b, n in folds:
            for j in range(a, b):
                q = (round(self.c + self.tilt * (1 - j / (rows - 1)) ** 0.8 + dx), self.n + 1 + j)
                if q in out:
                    out[q] = (m, n)
        self.lay(out, True)

    def reach(self, place, seat, far, half, m='a'):
        """A short sleeve and a bare arm to a place on the bicycle; the elbow hangs a little under the line from shoulder to hand."""
        sx, sy = self.c + self.tilt * 0.85 + (1.5 if far else 0.5), self.n + 3
        hx, hy = self.at(place, seat)
        d = math.hypot(hx - sx, hy - sy)
        most = 2 * half * 1.08
        if d > most:
            hx, hy, d = sx + (hx - sx) * most / d, sy + (hy - sy) * most / d, most
        give = math.sqrt(max(0.0, half * half - d * d / 4))
        ex, ey = (sx + hx) / 2 - (hy - sy) / d * give, (sy + hy) / 2 + (hx - sx) / d * give
        n = 1 if far else 2
        self.lay(sleeve([(ex, ey), (hx, hy)], 3, 'skin', n), True)
        self.lay(sleeve([(sx, sy), (sx + (ex - sx) * 0.95, sy + (ey - sy) * 0.95)], 4, m, n), True, (self.n + 1, self.n + 2))
        self.palm(hx, hy, 'skin', -1 if far else 0, 1, False)
        return d / (2 * half)

    def bend(self, foot, far, thigh, shin, cloth, bare, wide=4, long=False):
        """Hip, knee, ankle: the knee always in front. foot = the sole. Cloth down to `bare` of the thigh; long: to the ankle."""
        hx, hy = self.c + (0.6 if far else -0.4), SEAT - 1.5
        ax, ay = foot[0] - 0.8, foot[1] - 2.6
        dx, dy = ax - hx, ay - hy
        d = min(math.hypot(dx, dy), thigh + shin - 0.02)
        a = math.acos(max(-1, min(1, (thigh * thigh + d * d - shin * shin) / (2 * thigh * d))))
        t = math.atan2(dy, dx) - a
        kx, ky = hx + math.cos(t) * thigh, hy + math.sin(t) * thigh
        n = 1 if far else 2
        self.lay(sleeve([(kx, ky), (ax, ay)], 4 if long else 3.4, cloth if long else 'skin', n), True)
        self.lay(sleeve([(hx, hy), (kx, ky)], 3.8, 'skin', n), False)
        self.lay(sleeve([(hx, hy), (hx + (kx - hx) * bare, hy + (ky - hy) * bare)], wide + 0.8, cloth, n), True)
        x0, y0 = round(ax) - 2, round(foot[1]) - 2
        tone = {'y': 0, 'u': 2, 'i': 3}
        self.lay({(x0 + i, y0 + j): ('d', max(0, tone[ch] - far)) for j, row in enumerate(['uiu  ', 'uuuiu', 'yyyyy']) for i, ch in enumerate(row) if ch != ' '}, True)
        return (kx, ky), (thigh + shin - 0.02 - math.hypot(dx, dy))

    def face(self, back=False, low=0):
        """The head of the chest, a point further forward; back: turned to look behind her."""
        self.c += self.tilt
        x, y = self.spot()
        self.n += low
        rows = HAIR[self.o['toc']]['ben']
        x, y = (x if not back else round(self.c * 2 - x - len(rows[0]) + 1)), y + low
        self.lay(stamp(rows, x, y, back), True)
        self.c -= self.tilt
        self.n -= low
        return x, y


def pedal(k, far):
    a = 2 * math.pi * k / TURNS + (math.pi if far else 0)
    return CRANK[0] + ARM * math.cos(a), CRANK[1] + ARM * math.sin(a)


def nam(k, far=False):
    """His far leg and arm, or the rest of him. The head dips as he pushes, twice in a turn."""
    p = Rider({'toc': 'ngan', 'than': 10, 'chan': 10, 'paint': look('hat', iris='#6a4a2a', a='trang', b='navy', d='ung', e='do')}, k, 2.5)
    x, y = pedal(k, far)
    p.slack = p.bend(p.at((x + 1, y - 0.5), SADDLE), far, 7.9, 7.6, 'b', 0.72)[1]
    if far:
        p.stretch = p.reach((GRIP[0] + 1, GRIP[1] - 0.5), SADDLE, True, 3.9)
        return p
    low = 1 if k % 4 in (0, 1) else 0
    p.shirt('a', 4.8, 4.4, folds=[(-2, 4, 9, 2), (2, 5, 9, 1)])
    x, y = p.face(low=low)
    tufts(p, x, y)
    p.stretch = p.reach(GRIP, SADDLE, False, 3.9)
    return p


def ut(k, far=False):
    """k 0: she looks ahead, past his arm; 1: back, at what they have gone by. A satchel on her back, her feet on the ends of the axle."""
    p = Rider({'toc': 'bob', 'than': 9, 'chan': 8, 'paint': look('huyen', iris='#5a6a9a', a='trang', b='navy', d='ung', e='tuoi', f='gach')}, k, 1)
    foot = p.at((PEG[0] + 4, PEG[1] + 1), RACK)
    if far:
        p.slack = p.bend((foot[0] + 2, foot[1]), True, 6, 5.4, 'b', 1)[1]
        return p
    bag = {}
    for j in range(8):
        for i in range(5):
            if not (i == 0 and j in (0, 7)):
                bag[round(p.c) - 9 + i, p.n + 2 + j] = ('f', 1 if j == 7 else 3 if j == 0 or i < 2 and j < 3 else 2)
    for i in range(5):
        bag[round(p.c) - 9 + i, p.n + 5] = ('f', 1)
    p.slack = p.bend(foot, False, 6, 5.4, 'b', 1)[1]
    skirt = {}                                                              # over the knees, and down on the side that is nearer to us
    for j in range(6):
        for i in range(-5, 7 if j < 4 else 6):
            if j == 0 and i > 4:
                continue
            skirt[round(p.c) + i, SEAT - 3 + j] = ('b', 1 if j == 5 or i == 2 and j > 2 else 3 if j == 1 and i > 0 else 2)
    p.lay(skirt, True)
    p.shirt('a', 4.0, 3.8, folds=[(-1, 4, 8, 2)])
    p.lay(bag, True)
    p.lay({(round(p.c) + q, p.n + 1 + j): ('f', 2) for q, j in ((-3, 1), (-2, 0), (-3, 2), (-3, 3))}, False)
    x, y = p.face(back=bool(k))
    p.put(['TT.TT', 'TRERT', '.R.R.'], x + (3 if not k else 16), y + 3, seam=True)
    p.stretch = p.reach((SADDLE[0] - 6.5, SADDLE[1] - 3), RACK, False, 3.4)
    return p


def utlon(far=False):
    """Both hands on the bars, a foot down on each side: now it reaches."""
    p = Rider({'toc': 'dai', 'than': 9, 'chan': 10, 'paint': look('huyen', iris='#5a6a9a', a='bien', b='navy', d='ung', e='tuoi')}, 0, 0.6)
    p.slack = p.bend(p.at((6, -2) if far else (3.5, 0), LOW), far, 7.6, 7.4, 'b', 1, 4, True)[1]
    if far:
        p.stretch = p.reach((NEAR[0] + 1, NEAR[1] - 0.5), LOW, True, 3.9)
        return p
    p.shirt('a', 4.5, 4.2, folds=[(-2, 4, 8, 2), (2, 5, 8, 1)])
    p.lay({(round(p.c) + i, SEAT + j): ('a', 2 - j) for j in range(2) for i in range(-4, 4 - j)}, True)
    p.face()
    p.stretch = p.reach(NEAR, LOW, False, 3.9)
    return p


def rows():
    return {'nam': [nam(k) for k in range(TURNS)], 'namxa': [nam(k, True) for k in range(TURNS)], 'ut': [ut(0), ut(1), ut(0, True)], 'utlon': [utlon(), utlon(True)]}


if __name__ == '__main__':
    z, all_ = int(sys.argv[2]) if len(sys.argv) > 2 else 5, rows()
    out = Image.new('RGBA', (W * TURNS, H * len(all_)), '#8f8a5e')
    for r, row in enumerate(all_.values()):
        for c, p in enumerate(row):
            out.alpha_composite(p.image(), (c * W, r * H))
            print(r, c, 'leg spare', round(p.slack, 2), 'arm', round(getattr(p, 'stretch', 0), 2))
    out.resize((out.width * z, out.height * z), 0).convert('RGB').save(sys.argv[1])
