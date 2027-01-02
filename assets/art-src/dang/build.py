"""The people of the trips, three sides each: writes assets/sprites/chuyen-nguoi.png and its entry in the manifest.
Then run embed_sprites.mjs. Every point is placed by dang.py, dau.py (heads), nguoi.py (bodies), vai.py (who they are).

    python3 -B assets/art-src/dang/build.py
    python3 -B assets/art-src/dang/xem.py out.png [zoom] [names]      only look

Columns: front idle 2, walk 8, work 4, glad 2, scared, sit; side idle 2, walk 8, sit; back idle 2, walk 8, sit; side kneel.
A second sheet (chuyen-nguoi-tay.png) has those who carry something, without the arm they carry it with: the game draws that arm
from the shoulder to the thing (trek-art.js: armOf). Where the shoulder is and what the sleeve looks like stands in the manifest.
A third one (chuyen-xedap.png) has the two children on their bicycle: xedap.py.
Needs Pillow. Drawn from scratch for this game.
"""
import json
import os
import sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, '../../sprites'))
sys.path.insert(0, HERE)
from PIL import Image  # noqa: E402

import vai  # noqa: E402
import xedap  # noqa: E402
from dang import AX, AY, H, W  # noqa: E402
from nguoi import STEP, Person  # noqa: E402

POSES = [('truoc', act, k) for act, n in (('dung', 2), ('di', STEP), ('lam', 4), ('vui', 2), ('so', 1), ('ngoi', 1)) for k in range(n)] \
    + [(view, act, k) for view in ('ben', 'sau') for act, n in (('dung', 2), ('di', STEP), ('ngoi', 1)) for k in range(n)] + [('ben', 'cui', 0)]
HANDS = 'ba ma ngoai namnho namlon utnho utlop utmuoimot thoanh man mantre chutu vinh hien'.split()
NAMES = {'dung': 'idle', 'di': 'walk', 'lam': 'work', 'vui': 'glad', 'so': 'scared', 'ngoi': 'sit', 'cui': 'kneel'}
SIDES = {'truoc': '', 'ben': 'side-', 'sau': 'back-'}


def sheet_of(people, file):
    sheet = Image.new('RGBA', (W * len(POSES), H * len(people)))
    for r, who in enumerate(people):
        for c, (view, act, k) in enumerate(POSES):
            sheet.paste(who(view, act, k).image(), (c * W, r * H))
    sheet.save(os.path.join(OUT, file), optimize=True)
    print(file, sheet.size, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB')
    return {'file': file, 'w': sheet.width, 'h': sheet.height, 'cols': len(POSES), 'rows': len(people), 'cellW': W, 'cellH': H, 'anchor': [AX, AY],
            'rowOrder': [f.__name__ for f in people], 'colOrder': [SIDES[v] + NAMES[a] + str(k) for v, a, k in POSES]}


def sleeve(who):
    """Where the arm that is missing starts, seen from each side, and its four tones; the skin's too."""
    out = {}
    for view, name in (('truoc', 'truoc'), ('ben', 'ben'), ('sau', 'sau')):
        p = who(view, 'dung', 0)
        if not p.note:
            continue
        sx, sy, m, short, w, glove = p.note
        hexa = lambda c: '#%02x%02x%02x' % tuple(c)  # noqa: E731
        rim = lambda t: tuple(round(a + (b - a) * 0.62) for a, b in zip(t, (30, 16, 30)))  # noqa: E731
        ao, da = p.o['paint'][m], p.o['paint'][glove or 'skin']
        out[name] = [round(sx - AX, 1), round(sy - AY, 1)]
        out.update(ao=[hexa(rim(ao[0]))] + [hexa(c) for c in ao[1:4]], da=[hexa(rim(da[0]))] + [hexa(c) for c in da[1:4]], ngan=int(bool(short)), w=w, dai=round(p.tall - 1.6, 1))
    return out


def on_bicycle():
    """chuyen-xedap.png: the two on their way to school (xedap.py), eight steps of the pedals."""
    rows, file = xedap.rows(), 'chuyen-xedap.png'
    sheet = Image.new('RGBA', (W * xedap.TURNS, H * len(rows)))
    for r, row in enumerate(rows.values()):
        for c, p in enumerate(row):
            sheet.paste(p.image(), (c * W, r * H))
    sheet.save(os.path.join(OUT, file), optimize=True)
    print(file, sheet.size)
    return {'file': file, 'w': sheet.width, 'h': sheet.height, 'cols': xedap.TURNS, 'rows': len(rows), 'cellW': W, 'cellH': H, 'anchor': [AX, xedap.SEAT],
            'rowOrder': list(rows), 'colOrder': ['buoc' + str(k) for k in range(xedap.TURNS)]}


def main():
    people = sheet_of(vai.PEOPLE, 'chuyen-nguoi.png')
    Person.ONE, some = True, [f for n in HANDS for f in vai.PEOPLE if f.__name__ == n]
    hands = sheet_of(some, 'chuyen-nguoi-tay.png')
    Person.ONE = False
    hands['tay'] = {f.__name__: sleeve(f) for f in some}
    path = os.path.join(OUT, 'manifest.json')
    text = open(path, encoding='utf8').read()
    data = json.loads(text)
    data['characters']['chuyen'].update(nguoi=people, nguoitay=hands, xedap=on_bicycle())
    with open(path, 'w', encoding='utf8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        if text.endswith('\n'):
            f.write('\n')


if __name__ == '__main__':
    main()
