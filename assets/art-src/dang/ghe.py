"""Who sits: the guests asleep in the seats of Chuyến Bay 07 (laid over the empty seat of chuyen-di/bay.py) and the
pilot's chair. chuyen-di/build.py asks for guest(n, seat) when it packs the pictures ghe071 … ghe0710.

    python3 -B assets/art-src/dang/ghe.py out.png [zoom]      look at them
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image  # noqa: E402

import vai  # noqa: E402
from dang import Sheet, stamp  # noqa: E402

# number in the script (flight.js: ASLEEP): who, the blanket, how far the head has fallen (aside, down), hands on top
GUESTS = {1: ('khachd', 'luc', (1, 1), 0), 2: ('khacha', 'bacha', (-2, 1), 1), 3: ('khachb', 'dau', (2, 2), 0), 4: ('bacu', 'man', (-1, 1), 1), 5: ('bena', 'kem', (2, 2), 0),
          7: ('khache', 'do', (-1, 2), 0), 8: ('khachc', 'bien', (2, 1), 0), 9: ('khachf', 'kaki', (1, 2), 1), 10: ('khachg', 'trang', (-2, 1), 0)}


def blanket(p, who, tone, low, hands):
    """From the chest over the knees to the edge of the seat: three folds that hang from the lap, a pale hem."""
    out = {}
    for j in range(low, 60):
        w = 14 + min(3, (j - low) * 0.5) - (0.5 if (j - low) > 14 else 0)
        for i in range(math.floor(p.c - w + 0.5), math.floor(p.c + w + 0.5)):
            u = (i - p.c) / w
            top = low + round(1.4 * math.sin(i * 0.42 + who)) + (2 if abs(u) > 0.8 else 0)
            if j < top or (j > 57 and abs(u) > 0.92):
                continue
            n = 3 if u < -0.45 else 2 if u < 0.45 else 1
            lap = (j - top) / 8
            if lap < 0.9:
                n = min(3, n + 1)                               # the lap lies flat and catches the light
            for q, lean, start, long in ((-0.56, -0.010, 9, 14), (-0.1, 0.004, 12, 20), (0.44, 0.012, 7, 11)):   # folds from the knees down, no two alike
                d, s = (u - q - (j - low) * lean) * w, j - top - start
                if 0 <= s < long:
                    if -0.5 <= d < (1.5 if s > 2 else 0.5):
                        n = max(0, n - 1)
                    elif -1.5 <= d < -0.5:
                        n = min(3, n + 1)
            if j == top:
                n = 4
            elif j == top + 1:
                n = 3
            elif j == top + 2:
                n = 1
            out[i, j] = ('tam', n)
    p.s.lay(out, True)
    p.o['paint']['tam'] = vai.MAU[tone]
    if hands:
        for q in (-1, 1):
            p.s.lay(stamp(['.SS.', 'SSss', 'dssk'], round(p.c + q * 4 - 2 + (q > 0)), low + 3 + (q > 0)), True)


def guest(n, seat):
    """seat: the picture of the empty one, 60 x 76; back comes the same seat with somebody in it."""
    who, tone, (dx, dy), hands = GUESTS[n]
    kid = who == 'bena'
    p = getattr(vai, who)('truoc', 'ngu', 0)
    rise = 5 if kid else p.n - 26                                # in a seat one sits higher than on the ground, long legs or short
    p.s.p = {(x, y - rise): m for (x, y), m in p.s.p.items()}
    p.n -= rise
    # the head has fallen: everything above the neck moves aside, and down
    neck = p.n + (1 if who != 'khachf' else 3)
    s = Sheet()
    up, body = {q: m for q, m in p.s.p.items() if q[1] < neck}, {q: m for q, m in p.s.p.items() if q[1] >= neck}
    s.lay(body, False)
    s.lay({(x + dx, y + dy): m for (x, y), m in up.items()}, True)
    p.s = s
    low = p.n + (9 if kid else 8)
    blanket(p, n, tone, low, hands)
    if kid:                                                      # the drawing she fell asleep over
        p.o['paint'].update(giay=vai.MAU['trang'], bien=vai.MAU['bien'], san=vai.MAU['vang'])
        x0, y0 = round(p.c) - 7, low + 3
        p.s.lay({(x0 + i, y0 + j): ('giay', 3 if i < 12 else 2) for i in range(14) for j in range(10)}, True)
        p.s.lay({(x0 + i, y0 + j): ('bien', 2 + ((i + j) % 5 == 0)) for i in range(1, 13) for j in range(5, 9)}, False)
        p.s.lay({(x0 + i, y0 + j): ('san', 3) for i, j in ((10, 2), (11, 2), (10, 3), (11, 3))}, False)
        p.s.lay({(x0 + i, y0 + j): ('d', 2) for i, j in ((3, 5), (4, 5), (5, 5), (6, 5), (4, 4), (5, 3))}, False)
    if who == 'khachg':                                          # paper handkerchiefs
        p.o['paint'].update(giay=vai.MAU['trang'])
        for i, j in ((-9, 5), (6, 7)):
            p.s.lay(stamp(['.cc.', 'cccv', '.vv.'], round(p.c + i), low + j), True)
    im = seat.copy()
    im.alpha_composite(p.s.image(p.o['paint']), (2, 11))
    return im


def empty_chair():
    """The one beside the pilot: nobody, and no wheel."""
    p = vai.Person({'toc': 'ngan', 'paint': {}}, 'ben', 'ngoi')
    vai.chair(p)
    im = p.s.image(p.o['paint'])
    return im.crop(im.getbbox())


def main():
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../sprites'))
    import json
    base = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../sprites')
    book = json.load(open(os.path.join(base, 'manifest.json'), encoding='utf8'))['characters']['chuyen']['bay']
    x, y, w, h = book['items']['ghe070']
    seat = Image.open(os.path.join(base, book['file'])).convert('RGBA').crop((x, y, x + w, y + h))
    z = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    out = Image.new('RGBA', (64 * 5, 80 * 2), '#2b3a52')
    for k, n in enumerate(GUESTS):
        out.alpha_composite(guest(n, seat), (64 * (k % 5) + 2, 80 * (k // 5) + 2))
    out.resize((out.width * z, out.height * z), 0).convert('RGB').save(sys.argv[1])


if __name__ == '__main__':
    main()
