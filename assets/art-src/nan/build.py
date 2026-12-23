"""Vẽ bộ 12 khung của các trùm nặn khối.

    python3 -B assets/art-src/nan/build.py <thư mục ra> [canoc|namme]

Mỗi con ra một dải ngang <tên>.png: 12 ô 176 x 144, điểm chân (84, 130), thứ tự như COLS. Chưa ghi vào assets/sprites:
hình mới chỉ vào game khi chủ dự án đã xem và gật.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from xem import frames
from PIL import Image
import canoc, namme

CAST = {'canoc': (canoc.noc, canoc.poses), 'namme': (namme.nam, namme.poses)}
COLS = ['move%d' % i for i in range(6)] + ['wind0', 'wind1', 'wind2', 'strike0', 'strike1', 'stun']

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for name in sys.argv[2:] or CAST:
        make, poses = CAST[name]; ims = frames(make, poses(), COLS); W, H = ims[0].size; strip = Image.new('RGBA', (W * 12, H))
        for i, im in enumerate(ims):
            b = im.getbbox(); assert b[0] > 0 and b[1] > 0 and b[2] < W and b[3] < H, '%s: khung %s chạm mép ô %s' % (name, COLS[i], b)
            strip.paste(im, (i * W, 0))
        strip.save(os.path.join(out, name + '.png')); print(name, strip.size, len(strip.getcolors(9999)), 'màu')
