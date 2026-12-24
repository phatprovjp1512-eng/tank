"""Pictures of a story side by side, enlarged, without building the sheet.
   python3 -B .claude/skills/tank-rush-painting/scripts/xem-tranh.py out.jpg 4 2 ve phieu ...
   out, how much larger, how many in a row, names (none: all). --module bay_anh: whose pictures."""
import importlib
import os
import sys
from multiprocessing import Pool

from PIL import Image

SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../assets/art-src/chuyen-di')
sys.path.insert(0, SRC)
args = sys.argv[1:]
WHERE = args.pop(args.index('--module') + 1) if '--module' in args else 'bay_anh'
args = [a for a in args if a != '--module']


def one(name):
    return getattr(importlib.import_module(WHERE), name)().image()


if __name__ == '__main__':
    out, k, cols = args[0], int(args[1]), int(args[2])
    names = args[3:] or importlib.import_module(WHERE).NAMES
    with Pool() as pool:
        got = pool.map(one, names, 1)
    w, h, g = got[0].width * k, got[0].height * k, 6
    sheet = Image.new('RGB', (cols * (w + g), (len(names) + cols - 1) // cols * (h + g)), '#888')
    for i, im in enumerate(got):
        sheet.paste(im.resize((w, h), 0), (i % cols * (w + g), i // cols * (h + g)))
    sheet.save(out, quality=92)
