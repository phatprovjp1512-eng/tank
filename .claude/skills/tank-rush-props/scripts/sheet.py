"""Things of the game on one sheet, painted from their source: nothing is written to assets/.

    python3 -B .claude/skills/tank-rush-props/scripts/sheet.py OUT.png den0 tuong guong0 [--scale 3] [--wide 560]
    python3 -B .claude/skills/tank-rush-props/scripts/sheet.py OUT.png ks:              everything of a part
    python3 -B .claude/skills/tank-rush-props/scripts/sheet.py OUT.png ks: --old        the same out of the sheets in assets/sprites

Parts: vat bay ks dao (the trips), quan (the inn), ham (the dungeon). --list PART prints its names.
Look at the picture at --scale 3: cover everything but one square of 16 x 16 pixels; it must still say what it is made of.
"""
import argparse
import json
import os
import sys
import traceback
from concurrent.futures import ProcessPoolExecutor

sys.dont_write_bytecode = True
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..'))
ART = os.path.join(ROOT, 'assets/sprites')
sys.path[:0] = [os.path.join(ROOT, 'assets/art-src', d) for d in ('chuyen-di', 'dang')]
from PIL import Image  # noqa: E402
import build  # noqa: E402

ROOMS = ('quan', 'ham')


def names(part):
    if part in ROOMS:
        return list(__import__(part).THINGS)
    return list(build.ATLAS[part])


def draw(job):
    part, name = job
    try:
        im = __import__(part).picture(name)[0] if part in ROOMS else build.thing(name)
        return name, im
    except Exception:
        traceback.print_exc()
        return name, None


def old(part, name):
    """The same thing out of the sheet that the game has now."""
    top = json.load(open(os.path.join(ART, 'manifest.json')))['characters']
    for box in (top['chuyen'].values() if part != 'quan' else top['quantro'].values()):
        if isinstance(box, dict) and name in box.get('items', {}):
            x, y, w, h = box['items'][name][:4]
            return name, Image.open(os.path.join(ART, box['file'])).convert('RGBA').crop((x, y, x + w, y + h))
    return name, None


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('out', nargs='?')
    a.add_argument('names', nargs='*')
    a.add_argument('--scale', type=int, default=3)
    a.add_argument('--wide', type=int, default=560)
    a.add_argument('--on', default='#4a5378')
    a.add_argument('--old', action='store_true')
    a.add_argument('--list')
    a = a.parse_args()
    if a.list:
        print(' '.join(names(a.list)))
        sys.exit()
    where = {n: p for p in (*build.ATLAS, *ROOMS) for n in names(p)}
    jobs = []
    for n in a.names:
        if n.endswith(':'):
            jobs += [(n[:-1], q) for q in names(n[:-1])]
        elif n in where:
            jobs.append((where[n], n))
        else:
            sys.exit('no thing called ' + n + ' (see --list vat|bay|ks|dao|quan|ham)')
    if not a.out or not jobs:
        sys.exit(__doc__)
    if a.old:
        done = [old(*j) for j in jobs]
    else:
        with ProcessPoolExecutor() as p:
            done = list(p.map(draw, jobs))
    done = sorted((q for q in done if q[1]), key=lambda q: -q[1].height)
    wide = max(a.wide, max(im.width for _, im in done))
    x = y = tall = 0
    at = []
    for _, im in done:
        if x + im.width > wide:
            x, y, tall = 0, y + tall + 3, 0
        at.append((im, x, y))
        x += im.width + 3
        tall = max(tall, im.height)
    s = Image.new('RGBA', (wide, y + tall), a.on)
    for im, x, y in at:
        s.alpha_composite(im, (x, y))
    s.resize((s.width * a.scale, s.height * a.scale), 0).convert('RGB').save(a.out)
    print(len(done), 'of', len(jobs), 'things, left to right:', ' '.join(n for n, _ in done))
