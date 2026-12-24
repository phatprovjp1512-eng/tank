"""One hand seen from several sides, to choose how to turn it.
   python3 -B .claude/skills/tank-rush-painting/scripts/xem-tay.py out.png PINCH 0,180,-45 0,160,-45 ...
   PEN: with its pencil. PINCH, LIGHTLY, GRIP: with a card under the thumb. --left: a left hand."""
import os
import sys
from multiprocessing import Pool

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../assets/art-src/chuyen-di'))
import tay  # noqa: E402
from net import Page, box, spin  # noqa: E402

args = [a for a in sys.argv[1:] if a != '--left']
LEFT, OUT, POSE = '--left' in sys.argv, args[0], args[1].upper()


def one(turn):
    p = Page(176, 168, '#efe0c0' if POSE == 'PEN' else '#4f9384')
    pose = getattr(tay, POSE)
    if POSE == 'PEN':
        tay.hand(p, pose, turn, 96, (100, 110), LEFT, things=(tay.pencil(),))
    elif POSE in ('PINCH', 'LIGHTLY', 'GRIP'):
        tay.hand(p, pose, turn, 96, (60 if LEFT else 118, 124), LEFT, held=lambda: p.thing(spin(box(50 if LEFT else 6, 20, 120, 66), 88, 53, -6), '#f6e6c0', '#d9bd8a', .2))
    else:
        tay.hand(p, pose, turn, 96, (88, 124), LEFT)
    return p.image()


if __name__ == '__main__':
    turns = [tuple(float(q) for q in a.split(',')) for a in args[2:]] or [(0, a, -30) for a in (0, 60, 120, 180, 240, 300)]
    with Pool() as pool:
        got = pool.map(one, turns, 1)
    s = Image.new('RGB', (3 * 528, (len(got) + 2) // 3 * 504))
    for i, im in enumerate(got):
        s.paste(im.resize((528, 504), 0), (i % 3 * 528, i // 3 * 504))
    s.save(OUT)
