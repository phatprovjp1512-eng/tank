"""Tay trong tranh: the hands that the pictures painted by the game itself need (dist/school-art.js, childhood-art.js, gates-art.js).

A picture drawn with rectangles and discs can do paper, wood, stone and cloth, but not a hand. So the hands come from the jointed
model of tay.py, cut out, with nothing behind them, and the game lays them over its own drawing: truyen-tay.png, `truyen.tay` in
the manifest: name -> [x, y, w, h, ax, ay]; ax, ay: the point of the hand that belongs at the place the picture names (a fingertip,
the pads that pinch, the wrist).

    python3 -B assets/art-src/chuyen-di/build.py tay          # the sheet
    python3 -B assets/art-src/chuyen-di/tay_anh.py look.png   # all of them on one page, three times as large
"""
import sys

import numpy as np
from PIL import Image

import tay
from net import Page, loop, rgb

W, H = 264, 168
SLEEVE = {'nam': ('#54383e', '#33242c', '#c8464a'), 'ut': ('#eceef4', '#b4bacb', '#3a3548'), 'utnho': ('#3a9a72', '#25684c', '#7fd0a4'), 'vang': ('#f0b830', '#b87820', '#ffe07a'), 'lan': ('#2f7a4a', '#1c5034', '#4f9c68'), 'do': ('#e0553a', '#a83a24', '#ffb07a')}
UP = {'index': (4, 6, 4), 'middle': (3, 5, 4), 'ring': (4, 7, 4), 'pinky': (6, 8, 5), 'thumb': (0, 2), 'spread': {'index': 9, 'middle': 1, 'ring': -7, 'pinky': -15}, 'root': {'thumb': (4, -14, 0)}}
POINT = {'index': (4, 6, 4), 'middle': (74, 92, 44), 'ring': (78, 94, 44), 'pinky': (78, 90, 42), 'thumb': (26, 42), 'root': {'thumb': (30, 20, 10)}}
FIST = {'index': (70, 88, 42), 'middle': (74, 92, 44), 'ring': (76, 92, 44), 'pinky': (76, 88, 42), 'thumb': (22, 38), 'root': {'thumb': (34, 26, 12)}}
TWO = {'index': (10, 10, 6), 'middle': (14, 14, 8), 'ring': (66, 84, 40), 'pinky': (72, 86, 40), 'thumb': (18, 30), 'root': {'thumb': (26, 20, 8)}, 'spread': {'index': 4, 'middle': -2}}
REST = {'index': (22, 26, 12), 'middle': (26, 30, 14), 'ring': (30, 34, 16), 'pinky': (34, 36, 16), 'thumb': (8, 14), 'root': {'thumb': (14, 4, 0)}}


def _tip(f):
    """The very tip of a finger: where it touches."""
    def at(H, turn, K, A, left):
        j = tay.khop.START[f] + (3 if f == 'thumb' else 4); at.point = tay.khop.view((H.J[j] @ np.array([0, 0, .035, 1]))[None, :3], turn, K, (0, 0), mirror=left)[0][:2] / tay.S
    return at


def _hold(pts):
    """What the hand holds is painted by the game: here only its place, so that the fingers behind it stay away."""
    return lambda p: (lambda: p.mask(pts))


# name: (at, arguments of tay.hand, [what it holds]); page: how large a sheet it is painted on, where the sleeve needs the room
BIG = (420, 330)
HANDS = {
    'xoe': ((132, 142), dict(pose=UP, turn=(-6, 180, 0), k=128, left=True, sleeve=SLEEVE['nam'], line=2.1), None),
    'xoeut': ((132, 142), dict(pose=UP, turn=(-6, 180, 0), k=112, left=True, tone=tay.KIDS, sleeve=SLEEVE['ut'], thick=.016, line=2.0), None),
    'chi': ((240, 60), dict(pose=POINT, turn=(-12, 14, 34), k=66, tone=tay.KIDS, sleeve=SLEEVE['utnho'], thick=.034, long=.86, pin=_tip('index'), page=BIG, long_arm=2.2), None),
    'namday': ((240, 90), dict(pose=FIST, turn=(10, 96, 30), k=72, tone=tay.KIDS, sleeve=SLEEVE['vang'], thick=.034, long=.86, page=BIG, long_arm=2.2, cuff=(.12, .25, .30)), None),
    'camgiay': ((230, 138), dict(pose=tay.PINCH, turn=(0, 180, -52), k=78, sleeve=SLEEVE['nam'], pin='thumb', page=BIG, long_arm=1.6), [(0, 0), (236, 0), (241, 330), (0, 330)]),
    'camday': ((120, 88), dict(pose=tay.PINCH, turn=(0, 180, -40), k=84, sleeve=SLEEVE['nam'], pin='thumb', page=BIG, long_arm=2.6), [(0, 77), (128, 77), (128, 99), (0, 99)]),
    'haingon': ((180, 120), dict(pose=TWO, turn=(8, 8, 214), k=80, sleeve=SLEEVE['lan'], arm=196, page=BIG, long_arm=.98, cuff=(.04, .24, .27)), None),
    'namngon': ((240, 120), dict(pose=FIST, turn=(20, 100, 60), k=52, tone=tay.KIDS, sleeve=SLEEVE['do'], thick=.034, long=.86, page=BIG, long_arm=2.4), None),
    'tuagoi': ((120, 70), dict(pose=REST, turn=(-36, 6, 96), k=84, sleeve=None), None),
    'cham': ((20, 20), dict(pose=POINT, turn=(-4, 12, -48), k=150, sleeve=None, pin=_tip('index'), line=2.2), None),
}

# A forearm across the picture with the inside of the wrist up, the hand running out on the right: half its width at the wrist, the tones, a left hand or a right one.
ARMS = {'tay34': (34, tay.SKIN, False), 'tay30': (30, tay.SKIN, False), 'tay28': (28, tay.SKIN, False), 'tay26': (26, {**tay.TAN, 'flat': '#e0a068'}, False), 'tay22': (22, tay.KIDS, False), 'taynam': (26, tay.SKIN, False), 'tayut': (22, tay.KIDS, False)}
MID, WRIST = 66, 184                                                          # the middle line of it in its own cut; where the hand begins


def arm(p, R, t, left):
    """The hand of the model from the wrist on; before it an arm, drawn: nearly straight, thicker towards the elbow."""
    k = R * 6.0; whole = tay.hand(p, {**tay.OPEN, 'thumb': (0, 6), 'root': {'thumb': (10, 2, 0)}}, (-4, 180, 90), k, (WRIST - 6, MID), left, t, None, line=2.0); free = Image.fromarray((~whole * 255).astype('u1'))
    up = [(-8, MID - R * 1.16), (70, MID - R * 1.12), (140, MID - R * .98), (WRIST, MID - R * .86), (WRIST + 12, MID - R * .88)]; lo = [(-8, MID + R * 1.16), (70, MID + R * 1.14), (140, MID + R * .98), (WRIST, MID + R * .86), (WRIST + 12, MID + R * .88)]
    m = p.mask(loop([(*up[0], 1), *up[1:-1], (*up[-1], 1), (*lo[-1], 1), *lo[-2:0:-1], (*lo[0], 1)])); p.lay(m, t['flat']); low = [(x, MID + (y - MID) * f) for (x, y), f in zip(lo, (.60, .64, .68, .80, .97))]
    p.lay(p.mask(loop([(*low[0], 1), *low[1:-1], (*low[-1], 1), (*lo[-1], 1), *lo[-2:0:-1], (*lo[0], 1)])), t['dark']); p.line(up, 2.4, t['ink'], (1, 1), free, by=0); p.line(lo, 3.0, t['ink'], (1, 1), free, by=0)
    for x, h in ((WRIST - 1, .62), (WRIST + 6, .5)): p.line([(x - 2, MID - R * h), (x + 2, MID), (x - 2, MID + R * h)], 1.2, t['fold'], (.2, .2), by=0)


def cut(name):
    """Painted on black and on white: where the two agree there is a hand. No half pixels."""
    out = []; W2, H2 = W, H
    for ground in ('#000000', '#ffffff'):
        if name in ARMS: R, t, left = ARMS[name]; at = (0, MID); p = Page(W2, H2, ground, 3); arm(p, R, t, left)
        else:
            at, q, held = HANDS[name]; q = dict(q); pose = q.pop('pose'); turn = q.pop('turn'); k = q.pop('k'); W2, H2 = q.pop('page', (W, H)); p = Page(W2, H2, ground, 3); tay.hand(p, pose, turn, k, at, held=_hold(held)(p) if held else None, shade=ground, **q)
        out.append(np.asarray(p.im.resize((W2, H2), Image.BOX), np.float32))
    a = 1 - (out[1] - out[0]).mean(2) / 255; on = a > .5; c = np.where(on[..., None], out[0] / np.maximum(a, .01)[..., None], 0).clip(0, 255).astype(np.uint8)
    flat = Image.fromarray(c[on].reshape(1, -1, 3)).quantize(14, Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE).convert('RGB'); c[on] = np.asarray(flat)[0]
    im = Image.fromarray(np.dstack([c, on.astype(np.uint8) * 255])); box = im.getbbox(); return im.crop(box), (round(at[0] - box[0]), round(at[1] - box[1]))


NAMES = list(HANDS) + list(ARMS)


def sheet(got):
    """got: {name: cut(name)}."""
    x = y = tall = 0; at = {}
    for n in sorted(NAMES, key=lambda n: -got[n][0].height):
        im, (ax, ay) = got[n]
        if x + im.width > 520: x, y, tall = 0, y + tall + 2, 0
        at[n] = [x, y, im.width, im.height, ax, ay]; x, tall = x + im.width + 2, max(tall, im.height)
    out = Image.new('RGBA', (520, y + tall))
    for n in NAMES: out.paste(got[n][0], tuple(at[n][:2]))
    return out, {n: at[n] for n in NAMES}


if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    want = sys.argv[2:] or NAMES; z = 3
    with ProcessPoolExecutor() as pool: got = list(pool.map(cut, want))
    cols = 4; big = Image.new('RGB', (cols * 480, -(-len(want) // cols) * 420), '#6a6480')
    for i, (im, (ax, ay)) in enumerate(got):
        im2 = im.resize((im.width * z, im.height * z), Image.NEAREST); k = min(1, 476 / im2.width, 416 / im2.height); im2 = im2.resize((int(im2.width * k), int(im2.height * k)), Image.NEAREST); X, Y = i % cols * 480, i // cols * 420; big.paste(im2, (X, Y), im2)
        for d in range(-6, 7): big.putpixel((min(big.width - 1, max(0, int(X + ax * z * k + d))), min(big.height - 1, max(0, int(Y + ay * z * k)))), (255, 0, 0))
    big.save(sys.argv[1]); print(', '.join(want))
