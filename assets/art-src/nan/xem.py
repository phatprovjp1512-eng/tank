"""Xem nhanh một hình: python3 -B canoc.py <ảnh ra> [tư thế,tư thế]. Một tư thế thì phóng to, nhiều thì xếp lưới."""
import os, sys, time
os.environ.setdefault('OMP_NUM_THREADS', '1')
from multiprocessing import Pool
from PIL import Image


def one(job): make, pose = job; return Image.fromarray(make(**pose).render())


def frames(make, P, want=None):
    """Vẽ nhiều tư thế cùng lúc, mỗi nhân một khung."""
    with Pool(min(4, os.cpu_count() or 1)) as p: return p.map(one, [(make, P[w]) for w in want or P], chunksize=1)


def grid(ims, cols=6, z=2, back=(92, 104, 120, 255)):
    W, H = ims[0].size; cols = min(cols, len(ims)); bg = Image.new('RGBA', (cols * W, -(-len(ims) // cols) * H), back)
    for i, im in enumerate(ims): bg.alpha_composite(im, (i % cols * W, i // cols * H))
    return bg.resize((bg.width * z, bg.height * z), 0)


def main(make, P):
    want = sys.argv[2].split(',') if len(sys.argv) > 2 else list(P); t = time.time(); ims = frames(make, P, want)
    grid(ims, z=6 if len(ims) == 1 else 5 if len(ims) == 2 else 2).save(sys.argv[1])
    b = [im.getbbox() for im in ims]; print('%.1fs, vùng có hình:' % (time.time() - t), [f(v) for f, v in zip((min, min, max, max), zip(*b))], 'trong', ims[0].size)
