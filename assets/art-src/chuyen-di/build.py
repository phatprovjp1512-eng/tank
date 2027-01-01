"""The people of the trips (Hội Thợ Săn) and the places they live in, painted large and brought down to
pixels by brush.py. Writes assets/sprites/chuyen-*.png and their entry in the manifest; no other sheet is touched.
Then run embed_sprites.mjs.

    python3 -B assets/art-src/chuyen-di/build.py                   write every sheet
    python3 -B assets/art-src/chuyen-di/build.py bay dau           only these
    python3 -B assets/art-src/chuyen-di/build.py --look DIR        only big pictures to look at

vat (things.py, small.py, gates.py): one picture that holds every thing and building; "items" says where: x, y, w, h.
The people themselves (chuyen-nguoi.png) are placed point by point in ../dang and have their own build.py; from there
come also the guests asleep in the seats of the plane, the pilot's empty chair and Người Soát Vé.
giac (small foes, foes.py) and dau (captains, leaders.py) and quy (ghosts, suong_quy.py): the twelve columns of the monsters.
anh (bay_anh.py, noi_anh.py, ks_anh.py, dao_anh.py, suong_anh.py): the exhibits of the stories, truyen-anh.png. The frightening ones among
them are in toi_anh.py, drawn with toi.py: a head in three dimensions and one lamp in the dark.
giat (giat_anh.py): the frames of what jumps, and the second look at some of the pictures, truyen-giat.png.
With anh goes truyen-chu.png (chu_anh.py): the words of those pictures, three times as fine, laid over them by the game.
tay (tay_anh.py): the hands that lie over the pictures which the game paints itself, truyen-tay.png.
quan (quan.py, quan_san.py): everything in Quán Trọ Miệng Hầm but its people, animals and statues: quan-tro-do.png, quan-tro-nho.png, quan-tro-san.png;
quan_san.py asks node for the places in dist/camp.js.
bay.py, ks.py (the whole guesthouse), dao.py (the island seven years later), bay_nguoi.py (the paper bird), bay_anh.py belong to one story: Chuyến Bay 07; noi_anh.py to all the other jobs.
Needs Pillow and numpy. Everything is drawn from scratch for this game.
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, '../../sprites'))
sys.path[:0] = [HERE, os.path.join(HERE, '../dang')]
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

import bay  # noqa: E402
import bay_anh  # noqa: E402
import bay_nguoi  # noqa: E402
import dao  # noqa: E402
import dao_anh  # noqa: E402
import dao_quai  # noqa: E402
import foes  # noqa: E402
import ghe  # noqa: E402
import gates  # noqa: E402
import giat_anh  # noqa: E402
import ham  # noqa: E402
import ks  # noqa: E402
import leaders  # noqa: E402
import noi_anh  # noqa: E402
import quan  # noqa: E402
import quan_san  # noqa: E402
import small  # noqa: E402
import soatve  # noqa: E402
import ks_anh  # noqa: E402
import ks_quai  # noqa: E402
import suong_anh  # noqa: E402
import suong_quai  # noqa: E402
import suong_quy  # noqa: E402
import tay_anh  # noqa: E402
import things  # noqa: E402
import toi_anh  # noqa: E402
import brush  # noqa: E402
import chu_anh  # noqa: E402
from brush import Brush, limit  # noqa: E402

FOE_COLS = ['move0', 'move1', 'move2', 'move3', 'move4', 'move5', 'wind0', 'wind1', 'wind2', 'strike0', 'strike1', 'stun']
SHEETS = {   # cell, where the feet are, how large, colours in one row
    'giac': (72, 64, 36, 58, 1.0, 44, foes.FOES + bay_nguoi.FOES + ks_quai.GIAC + dao_quai.GIAC + suong_quai.GIAC, foes.COLUMNS, FOE_COLS),
    'dau': (120, 108, 56, 100, leaders.K, 60, leaders.LEADERS + [soatve.soatve] + ks_quai.DAU + dao_quai.DAU, foes.COLUMNS, FOE_COLS),
    'quy': (suong_quy.W, suong_quy.H, suong_quy.AX, suong_quy.AY, 1.0, 64, [suong_quy.nhai], foes.COLUMNS, FOE_COLS),      # the ghosts of the deep stories: nearly three times as tall as a hero
}


def row(job):
    key, r = job
    w, h, ax, ay, k, colours, kinds, poses, _ = SHEETS[key]
    strip = Image.new('RGBA', (w * len(poses), h))
    ready = {soatve.soatve: soatve.image, dao_quai.xelam: dao_quai.xelam, suong_quy.nhai: suong_quy.nhai}.get(kinds[r])      # these come as finished pictures
    if ready:
        for c in range(len(poses)):
            strip.paste(ready(c), (c * w, 0))
        return limit(strip, 64) if kinds[r] is suong_quy.nhai else strip
    for c, (act, q) in enumerate(poses):
        b = Brush(w, h, ax, ay, k)
        kinds[r](b, act, q)
        strip.paste(b.image(), (c * w, 0))
    return limit(strip, colours)


FINER = {**small.SMALL, **bay.SMALL, **gates.GATES, **ks.SMALL, **dao.SMALL}
# One sheet and one palette for the trips, one for each long story: a new story leaves the old colours alone.
ATLAS = {'vat': {**things.THINGS, **small.SMALL, **gates.GATES}, 'bay': {**bay.THINGS, **bay.SMALL}, 'ks': {**ks.THINGS, **ks.SMALL}, 'dao': {**dao.THINGS, **dao.SMALL}}
THINGS = {k: f for part in ATLAS.values() for k, f in part.items()}
WIDE = 1200


def thing(name):
    if name == 'ghelai':
        return ghe.empty_chair()
    if name[:5] == 'ghe07' and int(name[5:]) in ghe.GUESTS:
        return ghe.guest(int(name[5:]), thing('ghe070'), thing('ghe076'))
    brush.S = 8 if name in FINER else 4          # small things need the finer brush
    im = THINGS[name]().finish()
    return limit(im, 56 if im.width * im.height > 12000 else 40)


EXHIBITS = [*bay_anh.NAMES, *noi_anh.NAMES, *ks_anh.NAMES, *dao_anh.NAMES, *suong_anh.NAMES]
COLUMN = {'anh': EXHIBITS, 'giat': giat_anh.NAMES}         # one picture below the other: truyen-anh.png, truyen-giat.png


def exhibit(name):
    """Drawn with net.py (line and flat colour) or, at night, with toi.py; not with brush. With it its words, cut out fine (chu_anh.py)."""
    if name in giat_anh.FRAMES:
        return giat_anh.FRAMES[name]().image(), []
    book = next(m for m in (toi_anh, suong_anh, dao_anh, noi_anh, ks_anh, bay_anh) if name in m.NAMES)      # toi_anh first: the older books only keep the place of those names
    return chu_anh.cut(getattr(book, name))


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
    return out, bytes([0, int(a[shadow][:, 3].max(initial=0))] + [255] * colours)


def main():
    args = sys.argv[1:]
    look = args[args.index('--look') + 1] if '--look' in args else ''
    manifest = os.path.join(OUT, 'manifest.json')
    want = [a for a in args if a in SHEETS or a in ATLAS or a in COLUMN or a in ('tay', 'quan', 'ham')] or [*SHEETS, *ATLAS, *COLUMN, 'tay', 'quan', 'ham']
    parts, columns = [a for a in ATLAS if a in want], {} if look else {a: COLUMN[a] for a in COLUMN if a in want}
    hands, hall, deep = 'tay' in want, 'quan' in want, 'ham' in want
    want = [a for a in want if a in SHEETS]
    entry = {}
    with ProcessPoolExecutor() as pool:
        jobs = [(k, r) for k in want for r in range(len(SHEETS[k][6]))]
        done = dict(zip(jobs, pool.map(row, jobs)))
        wanted = [k for a in parts for k in ATLAS[a]]
        pictures = dict(zip(wanted, pool.map(thing, wanted)))
        columns = {a: list(pool.map(exhibit, names)) for a, names in columns.items()}
        hands = hands and dict(zip(tay_anh.NAMES, pool.map(tay_anh.cut, tay_anh.NAMES)))
        inn = hall and [dict(zip(names, pool.map(f, names))) for f, names in ((quan.picture, list(quan.THINGS)), (quan_san.small, list(quan_san.SMALL)))] + [pool.submit(quan_san.hall).result()]
        deep = deep and dict(zip(ham.THINGS, pool.map(ham.picture, list(ham.THINGS))))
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
        sheet.save(os.path.join(OUT, file), optimize=True)
        entry[key] = {'file': file, 'w': sheet.width, 'h': sheet.height, 'cols': len(poses), 'rows': len(kinds), 'cellW': w, 'cellH': h,
                      'anchor': [ax, ay], 'rowOrder': [f.__name__ for f in kinds], 'colOrder': names}
        print(file, sheet.size, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB')
    for part in parts:
        sheet, at = pack({k: pictures[k] for k in ATLAS[part]})
        if look:
            big = Image.new('RGBA', sheet.size, '#5f7d56')
            big.alpha_composite(sheet)
            big.convert('RGB').save(os.path.join(look, 'chuyen_' + part + '.png'))
        else:
            file = 'chuyen-' + part + '.png'
            flat, clear = slim(sheet)
            flat.save(os.path.join(OUT, file), optimize=True, transparency=clear)
            entry[part] = {'file': file, 'w': sheet.width, 'h': sheet.height, 'items': at}
            print(file, sheet.size, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB')
    if deep:                                     # the things of Hầm Ngục: x, y, w, h and the point that stands
        sheet, at = pack({k: q[0] for k, q in deep.items()})
        if look:
            big = Image.new('RGBA', sheet.size, '#4a5378')
            big.alpha_composite(sheet)
            big.convert('RGB').save(os.path.join(look, 'chuyen_ham.png'))
        else:
            flat, clear = slim(sheet)
            flat.save(os.path.join(OUT, 'chuyen-ham.png'), optimize=True, transparency=clear)
            entry['ham'] = {'file': 'chuyen-ham.png', 'w': sheet.width, 'h': sheet.height, 'items': {k: [*at[k], round(deep[k][1]), round(deep[k][2])] for k in at}}
            print('chuyen-ham.png', sheet.size, os.path.getsize(os.path.join(OUT, 'chuyen-ham.png')) // 1024, 'KB')
    book = {}
    for a, shown in columns.items():             # what one holds up to the light (saga.js), and what jumps: one column, each picture with its own few colours
        bands = {(COLUMN[a][r], i): q for r, (_, some) in enumerate(shown) for i, q in enumerate(some)}
        shown = [im for im, _ in shown]
        w, h = shown[0].size
        sheet = Image.new('RGB', (w, h * len(shown)))
        for r, im in enumerate(shown):
            sheet.paste(im, (0, r * h))
        file = 'truyen-' + a + '.png'
        sheet.save(os.path.join(OUT, file), optimize=True)      # each picture keeps its own 44 colours: one palette for all of them would turn the violet paper grey
        book[a] = {'file': file, 'w': w, 'h': h * len(shown), 'cols': 1, 'rows': len(shown), 'cellW': w, 'cellH': h, 'rowOrder': COLUMN[a]}
        print(file, sheet.size, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB')
        if bands:
            sheet, at = pack({k: q[0] for k, q in bands.items()})
            flat, clear = slim(sheet, 200)
            flat.save(os.path.join(OUT, 'truyen-chu.png'), optimize=True, transparency=clear)
            items = {}
            for k, (_, dx, dy) in bands.items():
                items.setdefault(k[0], []).append([*at[k], dx, dy])
            book['chu'] = {'file': 'truyen-chu.png', 'w': sheet.width, 'h': sheet.height, 'times': chu_anh.Z, 'items': items}
            print('truyen-chu.png', sheet.size, os.path.getsize(os.path.join(OUT, 'truyen-chu.png')) // 1024, 'KB')
    if hands:
        sheet, at = tay_anh.sheet(hands)
        if look:
            big = Image.new('RGBA', sheet.size, '#5f7d56')
            big.alpha_composite(sheet)
            big.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).convert('RGB').save(os.path.join(look, 'truyen_tay.png'))
        else:
            flat, clear = slim(sheet, 200)
            flat.save(os.path.join(OUT, 'truyen-tay.png'), optimize=True, transparency=clear)
            book['tay'] = {'file': 'truyen-tay.png', 'w': sheet.width, 'h': sheet.height, 'items': at}
            print('truyen-tay.png', sheet.size, os.path.getsize(os.path.join(OUT, 'truyen-tay.png')) // 1024, 'KB')
    rooms = {}
    if hall:                                     # the inn: things that stand (do), small things (nho), floor and walls (san); `rects`: x, y, w, h and the point that stands
        for key, pictures in (('do', inn[0]), ('nho', inn[1])):
            sheet, at = pack({k: q[0] for k, q in pictures.items()})
            if look:
                big = Image.new('RGBA', sheet.size, '#7d4a2e')
                big.alpha_composite(sheet)
                big.convert('RGB').save(os.path.join(look, 'quan_' + key + '.png'))
                continue
            file = 'quan-tro-' + key + '.png'
            flat, clear = slim(sheet)
            flat.save(os.path.join(OUT, file), optimize=True, transparency=clear)
            rooms[key] = {'file': file, 'w': sheet.width, 'h': sheet.height, 'cols': 1, 'rows': 1, 'cellW': sheet.width, 'cellH': sheet.height, 'anchor': [0, 0], 'rowOrder': [key], 'rects': {k: [*at[k], round(pictures[k][1]), round(pictures[k][2])] for k in pictures}}
            print(file, sheet.size, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB')
        if look:
            inn[2].convert('RGB').save(os.path.join(look, 'quan_san.png'))
        else:
            flat, clear = slim(inn[2], 96)
            flat.save(os.path.join(OUT, 'quan-tro-san.png'), optimize=True)
            w, h = inn[2].size
            rooms['san'] = {'file': 'quan-tro-san.png', 'w': w, 'h': h, 'cols': 1, 'rows': 1, 'cellW': w, 'cellH': h, 'anchor': [0, 0], 'rowOrder': ['san']}
            print('quan-tro-san.png', (w, h), os.path.getsize(os.path.join(OUT, 'quan-tro-san.png')) // 1024, 'KB')
    if entry or book or rooms:
        with open(manifest, encoding='utf8') as f:
            text = f.read()
        data = json.loads(text)
        data['characters'].setdefault('chuyen', {'id': 'trip', 'name': 'Người Trên Đường'}).update(entry)
        if book:
            data['characters'].setdefault('truyen', {'id': 'story', 'name': 'Vật Chứng'}).update(book)
        if rooms:
            data['characters']['quantro'].update(rooms)
        with open(manifest, 'w', encoding='utf8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            if text.endswith('\n'):
                f.write('\n')


if __name__ == '__main__':
    main()
