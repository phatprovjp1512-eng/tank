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

# number in the script (flight.js: ASLEEP): who, the blanket, how far the head has fallen (forward, down), how high the blanket is pulled
GUESTS = {1: ('khachd', 'luc', (1, 1), 0), 2: ('khacha', 'bacha', (2, 2), 1), 3: ('khachb', 'dau', (-2, 0), 0), 4: ('bacu', 'man', (2, 2), 2), 5: ('bena', 'kem', (-1, 1), 0),
          7: ('khache', 'do', (-2, 1), 1), 8: ('khachc', 'bien', (1, 1), 2), 9: ('khachf', 'kaki', (2, 2), 0), 10: ('khachg', 'trang', (-1, 1), 1)}
W, H = 74, 80                                                    # the picture of a seat (chuyen-di/bay.py: seat)
FOOT = 47                                                        # where their shoes are: behind the shell, nobody sees them


def blanket(who, tone, up):
    """Over the knees, seen from the side: it lies flat on the lap and hangs down over the shell, longest at the knees."""
    s, out = Sheet(W, H), {}
    for i in range(29, 65):
        u = (i - 29) / 35
        knee = max(0, u - 0.84) / 0.16                           # past the knees it falls away
        top = 40 - up * 2 + round(1.2 * math.sin(i * 0.5 + who) + 6 * knee ** 2) + (2 if u < 0.06 else 0)
        end = 53 + round(4 * u + 2.0 * math.sin(i * 0.36 + who * 1.7) - 3 * knee ** 2) - (3 if u < 0.1 else 0)
        for j in range(top, end + 1):
            n = 4 if j == top else 3 if j < top + 5 else 1 if j == top + 5 else 2                  # flat on the lap, then over the edge
            if j > top + 5:
                for q, lean in ((0.2, 0.05), (0.5, 0.02), (0.78, -0.03)):
                    d = i - 30 - q * 34 - (j - top) * lean
                    n = max(0, n - 1) if -0.5 <= d < 0.6 else min(3, n + 1) if -1.6 <= d < -0.5 else n
            if j >= end - 1:
                n = 4 if j == end - 1 else 2                                                       # the pale hem
            out[i, j] = ('tam', n)
    s.lay(out, True)
    return s.image({'tam': vai.MAU[tone]})


def guest(n, seat, shell):
    """seat: the picture of the empty one; shell: its near side, which goes over whoever sits. Back comes the seat with somebody asleep in it."""
    who, tone, (dx, dy), up = GUESTS[n]
    kid = who == 'bena'
    p = getattr(vai, who)('ben', 'ngu', 0)
    neck, s = p.n + (1 if who != 'khachf' else 3), Sheet()       # the head has fallen: everything above the neck moves, forward or back, and down
    head, body = {q: m for q, m in p.s.p.items() if q[1] < neck}, {q: m for q, m in p.s.p.items() if q[1] >= neck}
    s.lay(body, False)
    s.lay({(x + dx, y + dy): m for (x, y), m in head.items()}, True)
    if kid:                                                      # the drawing she fell asleep over
        p.o['paint'].update(giay=vai.MAU['trang'], bien=vai.MAU['bien'], san=vai.MAU['vang'])
    im, who_ = seat.copy(), s.image(p.o['paint'])
    box = who_.getbbox()
    layer = Image.new('RGBA', (W, H))
    layer.paste(who_, (37 - round(p.c), FOOT - box[3] - (6 if kid else 0)))
    im.alpha_composite(layer)
    im.alpha_composite(shell)
    im.alpha_composite(blanket(n, tone, up))
    if kid:
        paper = Sheet(W, H)
        paper.lay({(48 + i + j // 4, 32 + j): ('giay', 3 if i < 9 else 2) for i in range(11) for j in range(9)}, True)
        paper.lay({(48 + i + j // 4, 32 + j): ('bien', 2 + ((i + j) % 5 == 0)) for i in range(1, 10) for j in range(5, 8)}, False)
        paper.lay({(48 + i, 32 + j): ('san', 3) for i, j in ((7, 2), (8, 2), (7, 3), (8, 3))}, False)
        im.alpha_composite(paper.image(p.o['paint']))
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
    sheet = Image.open(os.path.join(base, book['file'])).convert('RGBA')
    seat, shell = [sheet.crop((x, y, x + w, y + h)) for x, y, w, h in (book['items'][k] for k in ('ghe070', 'ghe076'))]
    z = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    out = Image.new('RGBA', (78 * 5, 84 * 2), '#2b3a52')
    for k, n in enumerate(GUESTS):
        out.alpha_composite(guest(n, seat, shell), (78 * (k % 5) + 2, 84 * (k // 5) + 2))
    out.resize((out.width * z, out.height * z), 0).convert('RGB').save(sys.argv[1])


if __name__ == '__main__':
    main()
