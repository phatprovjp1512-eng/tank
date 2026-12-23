"""Look at a painting large, without writing any sheet.

    python3 -B .claude/skills/tank-rush-material/scripts/look.py OUT.png den0,cayda [--scale 4] [--on '#6f9468']
    python3 -B .claude/skills/tank-rush-material/scripts/look.py OUT.png people:man,beti [--cols 0,2,4,6] [--scale 6]

Names without a prefix are things (things.py, small.py). people:, foes: and leaders: paint rows of poses, with the
heroes of the game under them to compare. --list prints every name. --old FILE puts an older picture beside it.
"""
import argparse
import importlib
import os
import sys
import time
from concurrent.futures import ProcessPoolExecutor

sys.dont_write_bytecode = True
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..'))
sys.path.insert(0, os.path.join(ROOT, 'prototypes/hoi-tho-san/sprites'))
from PIL import Image  # noqa: E402

CELL = {'people': (56, 62, 28, 58, 1.0, 'POSES', 'PEOPLE'), 'foes': (72, 64, 36, 58, 1.0, 'COLUMNS', 'FOES'), 'leaders': (120, 108, 56, 100, 1.72, 'COLUMNS', 'LEADERS')}
HEROES = ('lao-thu', 'hiep-si', 'vong-dao', 'ky-su-drone', 'roi-su', 'song-kiem')


def paint(job):
    kind, name, cols = job
    import brush
    start = time.time()
    if kind == 'things':
        import small
        import things
        brush.S = 8 if name in small.SMALL else 4
        im = {**things.THINGS, **small.SMALL}[name]().finish()
        return name, brush.limit(im, 64), time.time() - start
    w, h, ax, ay, k, poses, _ = CELL[kind]
    mod = importlib.import_module(kind)
    poses = getattr(mod, poses)
    cols = cols or range(len(poses))
    strip = Image.new('RGBA', (w * len(cols), h))
    for i, c in enumerate(cols):
        b = brush.Brush(w, h, ax, ay, k)
        getattr(mod, name)(b, *poses[c])
        strip.paste(b.image(), (i * w, 0))
    return name, brush.limit(strip), time.time() - start


def heroes(kind, n):
    w, h, ax, ay = CELL[kind][:4]
    row = Image.new('RGBA', (w * n, h))
    for i, name in enumerate(HEROES[:n]):
        im = Image.open(os.path.join(ROOT, 'assets/sprites', name + '-idle-8dir.png')).convert('RGBA').crop((168, 0, 224, 48))
        row.paste(im, (i * w + ax - 28, ay - 46))
    return row


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('out', nargs='?')
    a.add_argument('names', nargs='?')
    a.add_argument('--scale', type=int, default=4)
    a.add_argument('--on', default='#5f7d56')
    a.add_argument('--cols')
    a.add_argument('--old')
    a.add_argument('--list', action='store_true')
    o = a.parse_args()
    if o.list or not o.names:
        import small
        import things
        print('things:', *things.THINGS, '\nsmall:', *small.SMALL)
        for k, c in CELL.items():
            print(k + ':', *[f.__name__ for f in getattr(importlib.import_module(k), c[6])])
        sys.exit()
    kind, _, names = o.names.rpartition(':')
    kind = kind or 'things'
    cols = [int(c) for c in o.cols.split(',')] if o.cols else None
    with ProcessPoolExecutor(4) as pool:
        done = list(pool.map(paint, [(kind, n, cols) for n in names.split(',')]))
    for name, im, took in done:
        print(name, im.size, f'{took:.1f} s')
    ims = [im for _, im, _ in done]
    if o.old:
        ims.insert(0, Image.open(o.old).convert('RGBA'))
    if kind == 'things':
        W, H, x = sum(i.width + 10 for i in ims) + 10, max(i.height for i in ims) + 20, 10
        sheet = Image.new('RGBA', (W, H), o.on)
        for i in ims:
            sheet.alpha_composite(i, (x, H - 10 - i.height))
            x += i.width + 10
    else:
        if kind != 'leaders':
            ims.append(heroes(kind, min(6, ims[0].width // CELL[kind][0])))
        sheet, y = Image.new('RGBA', (max(i.width for i in ims), sum(i.height for i in ims)), o.on), 0
        for i in ims:
            sheet.alpha_composite(i, (0, y))
            y += i.height
    sheet.resize((sheet.width * o.scale, sheet.height * o.scale), Image.NEAREST).convert('RGB').save(o.out)
