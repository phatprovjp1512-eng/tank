"""One row for every picture: as drawn, in grey, on a wide phone (what TaleUI.peep leaves of it), and as small as a stamp.
   python3 -B .claude/skills/tank-rush-horror-art/scripts/soi-tranh.py out.png matkinh nhai2 ...      (no names: every still of toi_anh.py)
   Prints how much of each picture is dark, middle and light, and how far apart in lightness the middle of it is from its rim.
   Then `vun` (how often the tone changes per light pixel: blotchy skin counts high) and `nga xanh` (how green the light part is).
   Of a face both must be low: above .85 or +5 it is disgusting rather than frightening. Pictures without a face have no limit."""
import os
import sys
import traceback
from multiprocessing import Pool

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../assets/art-src/chuyen-di'))
import giat_anh  # noqa: E402
import toi_anh  # noqa: E402

FULL = {'hanhlang': 1.06, 'namim': 1.1, **{k: 1.02 for k in giat_anh.NAMES if not k.endswith('2') or k in ('nhai2', 'namim2')}}      # shown over the whole screen, this much larger; the others are held up whole


def one(name):
    try:
        return name, (giat_anh.FRAMES.get(name) or getattr(toi_anh, name))().image().convert('RGB')
    except Exception:
        traceback.print_exc()
        return name, Image.new('RGB', (264, 168), 'red')


def gross(im):
    a = np.asarray(im, np.float32)
    g = a @ np.array([.299, .587, .114])
    lit, edge = g > 60, np.zeros(g.shape)
    edge[:, 1:] += np.abs(np.diff(g, axis=1)) > 8
    edge[1:] += np.abs(np.diff(g, axis=0)) > 8
    return (edge[lit].mean(), (a[..., 1] - (a[..., 0] + a[..., 2]) / 2)[lit].mean()) if lit.any() else (0, 0)


def phone(name, im):
    """844 x 390: the picture is as wide as the screen and loses its top and bottom."""
    if name not in FULL:
        return im
    k, h = FULL[name], round(264 * 390 / 844)
    big = im.resize((round(264 * k), round(168 * k)), 0)
    x, y = (big.width - 264) // 2, (big.height - h) // 2
    return big.crop((x, y, x + 264, y + h))


if __name__ == '__main__':
    out, *names = sys.argv[1:]
    with Pool() as pool:
        got = pool.map(one, names or toi_anh.NAMES, 1)
    rows = Image.new('RGB', (3 * (528 + 6) + 80, len(got) * (336 + 6)), '#666')
    for i, (name, im) in enumerate(got):
        g = np.asarray(im.convert('L'), np.float32) / 255
        y, x = np.mgrid[0:168, 0:264]
        mid = np.hypot((x - 132) / 80, (y - 84) / 52) < 1
        print('%-9s dark %2d%%  middle %2d%%  light %2d%%   middle of the picture %+.2f against the rim   vun %.2f  nga xanh %+.1f' % (name, 100 * (g < .25).mean(), 100 * ((g >= .25) & (g < .6)).mean(), 100 * (g >= .6).mean(), g[mid].mean() - g[~mid].mean(), *gross(im)))
        X, Y = 0, i * 342
        for v in (im, im.convert('L').convert('RGB'), phone(name, im)):
            rows.paste(v.resize((v.width * 2, v.height * 2), 0), (X, Y))
            X += 534
        rows.paste(im.resize((66, 42), Image.LANCZOS), (X + 4, Y + 4))
    rows.save(out)
