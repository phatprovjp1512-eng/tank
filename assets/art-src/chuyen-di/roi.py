"""Anh Hai and Út falling (dist/school.js: ROI, GIENG): one sheet each, drawn pixel by pixel like the rest of them.

    python3 -B assets/art-src/chuyen-di/roi.py [--look out.png]

The head and the body come from their own sheets (read, never written); arms, legs, scarf and plaits are drawn here, joint by
joint, because everything loose streams upwards in a fall. Row "roi": eight frames, one arm flung back and one hand out to whoever is beside them (to the
right; the game turns the picture over for the left). Row "nam": six frames, that hand held: it stays on the same pixel (HAND) while the rest swings."""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'sprites'
N, C = 72, 36                      # the cell, and its middle; the middle of the body lies there
DX, DY = 8, 14                     # where the old cell (56 x 48) lies in the new one
HAND = (18, 5)                     # the hand that is held, from the middle of the cell
INK = '#1d1220'
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
P = lambda x, y: (x + DX, y + DY)


def cell(file, info, row, col):
    w, h = info['cellW'], info['cellH']; r = info['rowOrder'].index(row)
    a = np.asarray(Image.open(OUT / file).convert('RGBA'))[r * h:(r + 1) * h, col * w:(col + 1) * w]
    o = np.zeros((N, N, 4), np.uint8); o[DY:DY + h, DX:DX + w] = a; return o


def turn(a, deg):
    """Turned by three shears: every pixel only moves, none is lost or doubled."""
    if not deg: return a.copy()
    t = math.radians(deg); p, q = -math.tan(t / 2), math.sin(t); m = C - .5
    def sx(b, k):
        o = np.zeros_like(b)
        for y in range(N): o[y] = np.roll(b[y], round(k * (y - m)), 0)
        return o
    def sy(b, k):
        o = np.zeros_like(b)
        for x in range(N): o[:, x] = np.roll(b[:, x], round(k * (x - m)), 0)
        return o
    return sx(sy(sx(a, p), q), p)


def spin(pt, deg):
    t = math.radians(deg); m = C - .5; x, y = pt[0] - m, pt[1] - m
    return (m + x * math.cos(t) - y * math.sin(t), m + x * math.sin(t) + y * math.cos(t))


def limb(a, pts, parts, edge=INK, over=None):
    """A bent limb. pts: joints; parts: one (radius at its start, at its end, light, middle, dark) per piece. The rim is ink outside the body, `over` on top of it."""
    under = a.copy(); best = {}
    for (p, q), (r0, r1, *tone) in zip(zip(pts, pts[1:]), parts):
        vx, vy = q[0] - p[0], q[1] - p[1]; L = vx * vx + vy * vy or 1
        for y in range(max(0, int(min(p[1], q[1]) - 5)), min(N, int(max(p[1], q[1]) + 6))):
            for x in range(max(0, int(min(p[0], q[0]) - 5)), min(N, int(max(p[0], q[0]) + 6))):
                k = min(1, max(0, ((x - p[0]) * vx + (y - p[1]) * vy) / L)); ox, oy = x - p[0] - k * vx, y - p[1] - k * vy; d = math.hypot(ox, oy) - (r0 + (r1 - r0) * k)
                if d < 1.02 and ((x, y) not in best or d <= best[x, y][0]): best[x, y] = (d, -.45 * ox - .9 * oy, tone)
    for (x, y), (d, lit, tone) in best.items():
        if d <= .02: a[y, x] = (*rgb(tone[0] if lit > .55 else tone[2] if lit < -.75 else tone[1]), 255)
        elif not under[y, x, 3]: a[y, x] = (*rgb(edge), 255)
        elif over: a[y, x] = (*rgb(over), 255)


def dots(a, tone, *pts):
    for x, y in pts:
        if 0 <= round(x) < N and 0 <= round(y) < N: a[round(y), round(x)] = (*rgb(tone), 255)


def along(p, deg, n): t = math.radians(deg); return (p[0] + math.cos(t) * n, p[1] + math.sin(t) * n)


def hand(a, p, deg, tones, spread=True, thumb=1):
    """A palm two and a half pixels across, the fingers a little beyond it, the thumb to one side."""
    q = along(p, deg, 1.5); limb(a, [p, q], [(1.35, 1.35, *tones)])
    if spread:
        for off in (-24, 24): f = along(p, deg + off, 3.15); dots(a, tones[0] if off < 0 else tones[1], f)
    t = along(p, deg - 95 * thumb, 2.0); dots(a, tones[1], t)


def stream(a, root, deg, n, wide, tones, wave, way=1):
    """Hair or cloth in the wind: it leaves the root, bends, and thins out."""
    pts = [root]; k = 5
    for i in range(k): pts.append(along(pts[-1], deg + way * 15 * math.sin(wave + i * 1.1) * (i + 1) / k * 1.6, n / k))
    limb(a, pts, [(wide * (1 - i / k * .62), wide * (1 - (i + 1) / k * .62), *tones) for i in range(k)])
    return pts


def body(who, man):
    """Head and trunk without arms, legs, plaits, scarf ends: what does not move against itself."""
    t = man[{'nam': 'nam-sung-luc', 'nu': 'nu-tieu-lien'}[who]]['taykhong']; s, h = cell(t['file'], t, 'yen', 0), cell(t['file'], t, 'SE', 2)
    trunk, head = np.zeros_like(s), np.zeros_like(h)
    if who == 'nam':
        for y in range(24, 37):
            for x in range(24, 35): X, Y = P(x, y); trunk[Y, X] = s[Y, X]
        for y in range(0, 24):
            for x in range(18, 41):
                X, Y = P(x, y); p = h[Y, X]
                if y > 20 and x < 24: continue                                             # the scarf's ends
                if p[3]: head[Y, X] = p
    else:
        for y in range(24, 39):
            for x in range(23, 36):
                if y < 32 and not 26 <= x <= 31: continue                                  # the sleeves
                X, Y = P(x, y); trunk[Y, X] = s[Y, X]
        for y in range(26, 32): dots(trunk, INK, P(25, y), P(32, y))
        for y in range(0, 25):
            for x in range(14, 43):
                X, Y = P(x, y)
                if y >= 10 and not 22 <= x <= 36: continue                                 # the plaits
                if h[Y, X, 3]: head[Y, X] = h[Y, X]
    return trunk, head


def plaits(man):
    """Her two plaits as they are in her own sheet, turned upside down: that is how they stand in the wind. Each with the pixel it hangs by."""
    t = man['nu-tieu-lien']['taykhong']; h = cell(t['file'], t, 'SE', 2); out = []
    for x0, x1, y0, y1, root in ((14, 21, 10, 24, (23, 14)), (37, 42, 11, 24, (35, 15))):
        X, Y = P(x0, y0); b = h[Y:Y + y1 - y0 + 1, X:X + x1 - x0 + 1].copy()
        for y in range(4 if x0 < 30 else 3):                                               # the brim of the beret is not hair
            for x in range(b.shape[1]):
                if x0 < 30 and x > 4 + y or x0 > 30 and y < 2: b[y, x] = 0
        out.append((b[::-1], -6 if x0 < 30 else 0, root))
    return out


def plait(a, piece, at, wave, out):
    """Row by row from the root up, each row a little further along the wave."""
    b, dx, _ = piece; h = len(b)
    for i in range(h):                                                                      # i: how far from the root
        k = i / h; X = round(at[0] + dx + out * k * 5 + math.sin(wave - k * 2.6) * k * 2.2); y = round(at[1] + 1) - i
        for x in range(b.shape[1]):
            if b[h - 1 - i, x, 3] and 0 <= y < N and 0 <= X + x < N: a[y, X + x] = b[h - 1 - i, x]


NAM = dict(sleeve=('#b8764a', '#94582f', '#5a2420'), skin=('#ffe3b8', '#ffd09a', '#cf8f6c'), leg=('#4b3a40', '#33262c', '#21171d'), boot=('#5b463e', '#3a2a28', '#241a1c'), scarf=('#c8404a', '#9c2834', '#64182a'), hair=('#6a4a3c', '#4c3430', '#2e2028'))
NU = dict(sleeve=('#ffffff', '#e6e2f0', '#b4aecb'), skin=('#fff4e4', '#f6dccb', '#cf9f98'), leg=('#fff0e0', '#eccabc', '#b98a88'), sock=('#3e3a5a', '#2b2742', '#1c182e'), boot=('#4a4468', '#2a2540', '#1a162a'), hair=('#565680', '#3f3f64', '#2a2848'))


def legs(a, who, hips, deg, wave, spread=1):
    """Kicking at nothing: one knee comes up while the other leg goes down."""
    for i, h in enumerate(hips):
        s = math.sin(wave + i * math.pi); side = -1 if i == 0 else 1; dn = 90 + deg
        knee = along(h, dn - side * (20 + 9 * s) * spread, 5.2); foot = along(knee, dn + 24 + 24 * s * -side * .6 + (8 if side < 0 else -6), 4.8); toe = along(foot, dn - 52 + 16 * s, 2.0)
        if who == 'nam': limb(a, [h, knee, foot], [(1.6, 1.5, *NAM['leg']), (1.5, 1.4, *NAM['leg'])]); limb(a, [foot, toe], [(1.5, 1.2, *NAM['boot'])])
        else: limb(a, [h, knee], [(1.4, 1.35, *NU['leg'])]); limb(a, [along(h, dn - side * (20 + 9 * s) * spread, 4.4), knee, foot], [(1.4, 1.35, *NU['sock']), (1.35, 1.3, *NU['sock'])]); limb(a, [foot, toe], [(1.45, 1.2, *NU['boot'])])


def arm(a, who, s, elbow, wrist, deg, spread=True, thumb=1):
    c = NAM if who == 'nam' else NU; over = '#4a2018' if who == 'nam' else '#8d86ad'
    if who == 'nam': limb(a, [s, elbow, wrist], [(1.6, 1.5, *c['sleeve']), (1.5, 1.35, *c['sleeve'])], over=over)
    else: limb(a, [s, elbow, wrist], [(1.3, 1.15, *c['skin']), (1.15, 1.05, *c['skin'])]); limb(a, [s, along(s, math.degrees(math.atan2(elbow[1] - s[1], elbow[0] - s[0])), 2.7)], [(1.7, 1.75, *c['sleeve'])], over=over)
    hand(a, wrist, deg, c['skin'], spread, thumb)


def frame(who, parts, k, n, held):
    trunk, head = parts; w = 2 * math.pi * k / n; a = np.zeros((N, N, 4), np.uint8); c = NAM if who == 'nam' else NU
    tilt = (7 + 3 * math.sin(w)) if held else (14 + 8 * math.sin(w)) if who == 'nam' else (9 + 9 * math.sin(w + 1.2)); at = lambda x, y: spin(P(x, y), tilt)
    # Behind the head: what the wind pulls upwards.
    if who == 'nam':
        stream(a, at(24, 25), 243 + 5 * math.sin(w), 19, 1.7, c['scarf'], w); stream(a, at(23, 25), 224 + 6 * math.sin(w + 1), 15, 1.5, c['scarf'], w + 1.6, -1)
    else:
        for q, u, o in zip(HERS, (0, 1.1), (-.7, .9)): plait(a, q, at(*q[2]), w + u, o)
    legs(a, who, (at(26.4, 35), at(32, 35)) if who == 'nam' else (at(26.6, 37), at(31.6, 37)), tilt + (6 if held else 0), 2 * w if not held else w)
    b = turn(trunk, tilt); m = b[..., 3] > 0; a[m] = b[m]
    # The arm on the far side from whoever is beside them, then the one that goes out to them.
    left, right = (at(24.6, 27.5), at(33.6, 27.5)) if who == 'nam' else (at(25.2, 27.4), at(32.2, 27.4))
    f, g = (183 + 10 * math.sin(2 * w + .6), 24) if who == 'nam' else (196 + 11 * math.sin(2 * w + 2.2), 30)
    e = along(left, f, 5.4); g += f + 10 * math.sin(2 * w + (0 if who == 'nam' else 1.7)); arm(a, who, left, e, along(e, g, 4.8), g, thumb=-1)
    if held: tip = (C + HAND[0] - 1.6, C + HAND[1]); deg = math.degrees(math.atan2(tip[1] - right[1], tip[0] - right[0])); mid = ((right[0] + tip[0]) / 2, (right[1] + tip[1]) / 2 + .7); arm(a, who, right, mid, tip, deg, spread=False)
    else: f = (-14 if who == 'nam' else -8) + 9 * math.sin(w + 2); e = along(right, f + 8, 5.4); arm(a, who, right, e, along(e, f - 7, 5.2), f - 7)
    b = turn(head, tilt); m = b[..., 3] > 0; a[m] = b[m]
    return a


HERS = []


def sheet(who, man):
    HERS[:] = plaits(man); parts = body(who, man); o = np.zeros((2 * N, 8 * N, 4), np.uint8)
    for k in range(8): o[:N, k * N:(k + 1) * N] = frame(who, parts, k, 8, False)
    for k in range(6): o[N:, k * N:(k + 1) * N] = frame(who, parts, k, 6, True)
    return Image.fromarray(o)


if __name__ == '__main__':
    path = OUT / 'manifest.json'; man = json.loads(path.read_text()); look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else ''
    made = {key: sheet(who, man['characters']) for key, who in (('nam-sung-luc', 'nam'), ('nu-tieu-lien', 'nu'))}
    if look:
        k = 5; o = Image.new('RGB', (4 * N * k, 6 * N * k), '#2a2450')
        for i, im in enumerate(made.values()):
            for f in range(8): q = im.crop((f * N, 0, f * N + N, N)).resize((N * k, N * k), 0); o.paste(q, (f % 4 * N * k, (i * 2 + f // 4) * N * k), q)
        a, b = made.values()
        for f in range(4):                            # held: she on the left, he on the right, turned over
            y = 4 * N * k + (f // 2) * N * k; x = f % 2 * 2 * N * k + 120; d = 2 * HAND[0] - 2
            for im, X, back in ((b, x, False), (a, x + d * k, True)): q = im.crop((f * N, N, f * N + N, 2 * N)); q = q.transpose(0) if back else q; q = q.resize((N * k, N * k), 0); o.paste(q, (X, y), q)
        o.save(look)
    else:
        for key, im in made.items():
            file = key + '-roi.png'; im.save(OUT / file, optimize=True); man['characters'][key]['roi'] = {'file': file, 'w': im.width, 'h': im.height, 'cols': 8, 'rows': 2, 'cellW': N, 'cellH': N, 'anchor': [C, C], 'rowOrder': ['roi', 'nam'], 'hand': list(HAND)}; print(file, im.size)
        path.write_text(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
