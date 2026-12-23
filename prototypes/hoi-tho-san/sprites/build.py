"""The people of the trips (Hội Thợ Săn) and the places they live in, painted large and brought down to
pixels by brush.py. Writes the chuyen-*.png sheets beside this file. The game's own sheets are never touched.

    python3 -B prototypes/hoi-tho-san/sprites/build.py                   write every sheet
    python3 -B prototypes/hoi-tho-san/sprites/build.py nguoi dau         only these
    python3 -B prototypes/hoi-tho-san/sprites/build.py --look DIR        only big pictures to look at
    python3 -B prototypes/hoi-tho-san/sprites/build.py --manifest FILE   also put the entries into that manifest

vat (things.py, small.py): one picture that holds every thing and building; "items" says where: x, y, w, h.
nguoi (people, people.py), 56 x 62: idle0-1, walk0-3, work0-3, glad0-1, scared; looking right.
giac (small foes, foes.py) and dau (captains, leaders.py): the twelve columns of the monsters.
Needs Pillow and numpy. Everything is drawn from scratch for this game.
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

import foes  # noqa: E402
import leaders  # noqa: E402
import people  # noqa: E402
import small  # noqa: E402
import things  # noqa: E402
import brush  # noqa: E402
from brush import Brush, limit  # noqa: E402

FOE_COLS = ['move0', 'move1', 'move2', 'move3', 'move4', 'move5', 'wind0', 'wind1', 'wind2', 'strike0', 'strike1', 'stun']
FOLK_COLS = [n + str(i) for n, c in (('idle', 2), ('walk', 4), ('work', 4), ('glad', 2)) for i in range(c)] + ['scared']
SHEETS = {   # cell, where the feet are, how large, colours in one row
    'nguoi': (56, 62, 28, 58, 1.0, 44, people.PEOPLE, people.POSES, FOLK_COLS),
    'giac': (72, 64, 36, 58, 1.0, 44, foes.FOES, foes.COLUMNS, FOE_COLS),
    'dau': (120, 108, 56, 100, leaders.K, 60, leaders.LEADERS, foes.COLUMNS, FOE_COLS),
}


def row(job):
    key, r = job
    w, h, ax, ay, k, colours, kinds, poses, _ = SHEETS[key]
    strip = Image.new('RGBA', (w * len(poses), h))
    for c, (act, q) in enumerate(poses):
        b = Brush(w, h, ax, ay, k)
        kinds[r](b, act, q)
        strip.paste(b.image(), (c * w, 0))
    return limit(strip, colours)


THINGS = {**things.THINGS, **small.SMALL}
WIDE = 1200


def thing(name):
    brush.S = 8 if name in small.SMALL else 4          # small things need the finer brush
    im = THINGS[name]().finish()
    return limit(im, 56 if im.width * im.height > 12000 else 40)


def pack(pictures):
    """Rows of pictures, the tall ones first; two empty pixels between any two."""
    at, x, y, tall = {}, 0, 0, 0
    for name, im in sorted(pictures.items(), key=lambda q: (-q[1].height, -q[1].width, q[0])):
        if x + im.width > WIDE:
            x, y, tall = 0, y + tall + 2, 0
        at[name] = [x, y, im.width, im.height]
        x, tall = x + im.width + 2, max(tall, im.height)
    sheet = Image.new('RGBA', (WIDE, y + tall))
    for name, im in pictures.items():
        sheet.paste(im, tuple(at[name][:2]))
    return sheet, at


def slim(sheet, colours=240):
    """The same picture with one palette: nothing, the shadow, and the paints. A third of the size."""
    a = np.asarray(sheet)
    on, shadow = a[..., 3] == 255, (a[..., 3] > 0) & (a[..., 3] < 255)
    q = Image.fromarray(a[on][:, :3].reshape(1, -1, 3), 'RGB').quantize(colours, Image.Quantize.MEDIANCUT, kmeans=4, dither=Image.Dither.NONE)
    i = np.zeros(on.shape, np.uint8)
    i[on], i[shadow] = np.asarray(q).reshape(-1) + 2, 1
    out = Image.fromarray(i, 'P')
    out.putpalette([0, 0, 0, 8, 6, 16] + q.getpalette()[:colours * 3])
    return out, bytes([0, int(a[shadow][:, 3].max())] + [255] * colours)


def main():
    args = sys.argv[1:]
    look = args[args.index('--look') + 1] if '--look' in args else ''
    manifest = args[args.index('--manifest') + 1] if '--manifest' in args else ''
    want = [a for a in args if a in SHEETS or a == 'vat'] or [*SHEETS, 'vat']
    vat = 'vat' in want
    want = [a for a in want if a != 'vat']
    entry = {}
    with ProcessPoolExecutor() as pool:
        jobs = [(k, r) for k in want for r in range(len(SHEETS[k][6]))]
        done = dict(zip(jobs, pool.map(row, jobs)))
        pictures = dict(zip(THINGS, pool.map(thing, THINGS))) if vat else {}
    for key in want:
        w, h, ax, ay, k, _, kinds, poses, names = SHEETS[key]
        sheet = Image.new('RGBA', (w * len(poses), h * len(kinds)))
        for r in range(len(kinds)):
            sheet.paste(done[key, r], (0, r * h))
        if look:
            z = 2 if key != 'dau' else 1
            big = Image.new('RGBA', sheet.size, '#5f7d56')
            big.alpha_composite(sheet)
            big.resize((sheet.width * z, sheet.height * z), Image.NEAREST).convert('RGB').save(os.path.join(look, 'chuyen_' + key + '.png'))
            continue
        file = 'chuyen-' + key + '.png'
        sheet.save(os.path.join(HERE, file), optimize=True)
        entry[key] = {'file': file, 'w': sheet.width, 'h': sheet.height, 'cols': len(poses), 'rows': len(kinds), 'cellW': w, 'cellH': h,
                      'anchor': [ax, ay], 'rowOrder': [f.__name__ for f in kinds], 'colOrder': names}
        print(file, sheet.size, os.path.getsize(os.path.join(HERE, file)) // 1024, 'KB')
    if vat:
        sheet, at = pack(pictures)
        if look:
            big = Image.new('RGBA', sheet.size, '#5f7d56')
            big.alpha_composite(sheet)
            big.convert('RGB').save(os.path.join(look, 'chuyen_vat.png'))
        else:
            file = 'chuyen-vat.png'
            flat, clear = slim(sheet)
            flat.save(os.path.join(HERE, file), optimize=True, transparency=clear)
            entry['vat'] = {'file': file, 'w': sheet.width, 'h': sheet.height, 'items': at}
            print(file, sheet.size, os.path.getsize(os.path.join(HERE, file)) // 1024, 'KB')
    if manifest and entry:
        with open(manifest, encoding='utf8') as f:
            text = f.read()
        data = json.loads(text)
        data['characters'].setdefault('chuyen', {'id': 'trip', 'name': 'Người Trên Đường'}).update(entry)
        with open(manifest, 'w', encoding='utf8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            if text.endswith('\n'):
                f.write('\n')


if __name__ == '__main__':
    main()
