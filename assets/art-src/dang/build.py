"""The people of the trips, three sides each: writes assets/sprites/chuyen-nguoi.png and its entry in the manifest.
Then run embed_sprites.mjs. Every point is placed by dang.py, dau.py (heads), nguoi.py (bodies), vai.py (who they are).

    python3 -B assets/art-src/dang/build.py
    python3 -B assets/art-src/dang/xem.py out.png [zoom] [names]      only look

Columns: front idle 2, walk 6, work 4, glad 2, scared, sit; side idle 2, walk 6, sit; back idle 2, walk 6.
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
from dang import AX, AY, H, W  # noqa: E402

POSES = [('truoc', act, k) for act, n in (('dung', 2), ('di', 6), ('lam', 4), ('vui', 2), ('so', 1), ('ngoi', 1)) for k in range(n)] \
    + [('ben', act, k) for act, n in (('dung', 2), ('di', 6), ('ngoi', 1)) for k in range(n)] + [('sau', act, k) for act, n in (('dung', 2), ('di', 6)) for k in range(n)]
NAMES = {'dung': 'idle', 'di': 'walk', 'lam': 'work', 'vui': 'glad', 'so': 'scared', 'ngoi': 'sit'}
SIDES = {'truoc': '', 'ben': 'side-', 'sau': 'back-'}


def main():
    sheet = Image.new('RGBA', (W * len(POSES), H * len(vai.PEOPLE)))
    for r, who in enumerate(vai.PEOPLE):
        for c, (view, act, k) in enumerate(POSES):
            sheet.paste(who(view, act, k).image(), (c * W, r * H))
    file = 'chuyen-nguoi.png'
    sheet.save(os.path.join(OUT, file), optimize=True)
    path = os.path.join(OUT, 'manifest.json')
    text = open(path, encoding='utf8').read()
    data = json.loads(text)
    data['characters']['chuyen']['nguoi'] = {'file': file, 'w': sheet.width, 'h': sheet.height, 'cols': len(POSES), 'rows': len(vai.PEOPLE), 'cellW': W, 'cellH': H, 'anchor': [AX, AY],
                                             'rowOrder': [f.__name__ for f in vai.PEOPLE], 'colOrder': [SIDES[v] + NAMES[a] + str(k) for v, a, k in POSES]}
    with open(path, 'w', encoding='utf8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        if text.endswith('\n'):
            f.write('\n')
    print(file, sheet.size, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB')


if __name__ == '__main__':
    main()
