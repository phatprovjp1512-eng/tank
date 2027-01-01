"""The hall of Quán Trọ Miệng Hầm itself: floor and walls in one picture (quan-tro-san.png), the rug, the mats and the small
things people bring back from a job (quan-tro-nho.png). Where rooms, yard, fire, gate and lamps are is read from dist/camp.js,
so moving something there only asks for `build.py quan` again.

A floor is looked at for hours and everybody stands on it: it is quiet (values stay close together), what differs is the
material. Boards run the length of the house and end somewhere; clay tiles are each a little off; flags are laid by size; where
people walk from the door to the fire to the gate everything is paler and smoother."""
import json
import os
import subprocess
from math import cos, pi, sin

import numpy as np

import brush
from bay import RED, SEA
from brush import FINE, SOFT, Ramp
from quan import BRICK, CLAYR, CREAM, DARKW, EARTH, GOLD, INN, IRON, JADE, LACQ, LEATH, LINEN, NAVY, OCHRE, OLDB, PAPER, PLUM, SKY, SOOT, STEEL, STONEG, STRAW, STRW, TEAL, WINE, Q, beam, block, jar, nail, post, stone, strap, wood, worn
from stuff import *  # noqa: F401,F403
from stuff import Easel, rnd, step

HERE = os.path.dirname(os.path.abspath(__file__))
FLOOR = Ramp('2e1a16 4b2b20 693e29 7f4d31 98633f b4804f')
TILE = Ramp('3c1e1e 64322a 8a4a38 a25c42 b97250 d09268')
FLAG = Ramp('25222f 3d3a4a 545163 696679 827f90 a19ca4')
NIGHTF = Ramp('1c1a2a 2f2c42 413e58 524f6c 67647f 888498')
DIRT = Ramp('2c1c16 46301f 62452c 78573a 92704c b08f64')
SAND = Ramp('5c4028 86623a aa8350 c09a62 d4b47c e8cf9c')
PLAS = Ramp('4c3a30 7a5f48 9c7e5e b4966f c8ac84 dcc6a0')
ROCKW = Ramp('1a1826 2f2c3e 474458 5f5c72 7c798c a19ca4')


def camp():
    js = "for (const f of ['engine', 'dungeon', 'journey', 'quests', 'camp']) require(process.argv[1] + '/' + f + '.js'); const {W, H, WALL, DOOR, GATE, ROOMS, YARD, TROPHIES, FIRE, DUMMIES, JOBS, THINGS, PEN} = Camp; console.log(JSON.stringify({W, H, WALL, DOOR, GATE, ROOMS, YARD, TROPHIES, FIRE, DUMMIES, JOBS, THINGS, PEN}))"
    return json.loads(subprocess.run(['node', '-e', js, os.path.join(HERE, '..', '..', '..', 'dist')], check=True, capture_output=True, text=True).stdout)


def hall():
    """Floor and walls."""
    C = camp(); brush.S = 2
    W, H, T, D = C['W'], C['H'], C['WALL'], C['DOOR']
    e = Easel(W, H); X, Y = e.X, e.Y
    foot = lambda n: next(q[1:3] for q in C['THINGS'] if q[0] == n)
    fx, fy = C['FIRE']['x'], C['FIRE']['y']

    def lay(m, R, l, tex, soft=1, form=0.0, **o):
        return e.put(m, R, l, soft=soft, form=form, **{**dict(tex=np.asarray(tex, np.float32), edge=0, cast=0), **o})

    # ---- boards, worn from the door to the fire and from the fire to the way down
    walked = np.maximum.reduce([step(74, 18, np.abs(X - D)) * step(T - 10, T + 40, Y) * step(560, 430, Y), step(52, 12, np.abs(Y - C['GATE'][1] - 6)) * step(fx, fx - 160, X), 0.8 * step(40, 10, np.abs(X - 292)) * step(T, T + 60, Y) * step(520, 380, Y), step(190, 90, np.hypot(X - fx, (Y - fy) * 1.7))])
    grain = e.boards(Y, X, 18, 5, gap=0.55, deep=0.50, vary=0.055, grain=0.15, long=150, bevel=0.08, nails=1)
    lay(e.rect(0, 0, W, H), FLOOR, 0.49, grain * (1 - 0.28 * walked) + 0.055 * walked + 0.035 * e.at(SOFT, X, Y, 60) + 0.03 * e.at(SOFT, X * 0.25, Y, 9))
    for k in range(26):         # what has been spilled and scrubbed
        x, y = 300 + 560 * rnd(k, 1, 2), 220 + 440 * rnd(k, 2, 2); m = e.ell(x, y, 9 + 16 * rnd(k, 3, 2), 4 + 5 * rnd(k, 4, 2)); e.wash(m, '#3a2118' if k % 3 else '#c29260', 0.13, 2.4)
    for k in range(16):         # cracks along the grain
        x, y = 300 + 560 * rnd(k, 5, 4), T + 20 + 18 * int(28 * rnd(k, 6, 4)) + 7; e.line([(x, y), (x + 14, y + 1), (x + 26 + 20 * rnd(k, 7, 4), y)], 0.9, '#2e1a16', 0.7)

    # ---- the kitchen: fired tiles, laid by eye
    b = C['ROOMS']['bep']; u, v = X - b['x'], Y - b['y']; cu, cv = np.floor(u / 28), np.floor(v / 28); fu, fv = u - cu * 28 + (rnd(cv, 1, 9) - 0.5) * 1.2, v - cv * 28 + (rnd(cu, 2, 9) - 0.5) * 1.2
    d = np.minimum(np.minimum(fu, 28 - fu), np.minimum(fv, 28 - fv)); round_ = 2.6 - np.hypot(np.clip(3.4 - np.minimum(fu, 28 - fu), 0, 9), np.clip(3.4 - np.minimum(fv, 28 - fv), 0, 9)) * 0.8
    d = np.minimum(d, round_ + 0.6)
    tx = np.where(d < 0.9, -0.34, 0.05 * ((cu + cv) % 2 * 2 - 1) + 0.16 * (rnd(cu, cv, 7) - 0.5) + 0.07 * step(3.2, 1, np.minimum(fu, fv)) - 0.08 * step(3.4, 1, np.minimum(28 - fu, 28 - fv)) + 0.05 * e.at(FINE, X, Y, 5) + 0.05 * e.at(SOFT, X, Y, 14))
    kit = lay(e.rect(b['x'], b['y'], b['w'], b['h']), TILE, 0.46, tx)
    for k in range(9):
        i, j = int(10 * rnd(k, 1, 31)), int(8 * rnd(k, 2, 31)); x, y = b['x'] + i * 28 + 5, b['y'] + j * 28 + 6
        if x < b['x'] + b['w'] - 24: e.crack([(x, y + 4), (x + 7, y + 7), (x + 11, y + 13), (x + 19, y + 15)], kit, 0.9)
    e.wash(e.ell(*[a + c for a, c in zip(foot('bepnau'), (0, 20))], 84, 24), '#1a1014', 0.30, 9, kit); e.wash(e.ell(foot('quay')[0], foot('quay')[1] - 34, 100, 14), '#e0a878', 0.16, 6, kit)

    # ---- the workshop: flags, black near the forge
    w = C['ROOMS']['tho']; m = e.rect(w['x'], w['y'], w['w'], w['h']); lay(m, FLAG, 0.47, e.stones(X, Y - w['y'], 46, 30, 21, wob=1.1, joint=0.9, deep=0.34, vary=0.09, face=0.08) + 0.04 * e.at(SOFT, X, Y, 12))
    for k in range(8): x, y = w['x'] + 14 + 200 * rnd(k, 1, 41), w['y'] + 20 + 220 * rnd(k, 2, 41); e.crack([(x, y), (x + 8, y + 5), (x + 12, y + 13), (x + 22, y + 17)], m, 0.8)
    lx, ly = foot('loren'); e.wash(e.ell(lx, ly + 14, 96, 42), '#120c14', 0.50, 12, m)
    for k in range(70): a, q = rnd(k, 1, 51) * 2 * pi, rnd(k, 2, 51) ** 0.6; x, y = lx + cos(a) * q * 92, ly + 24 + sin(a) * q * 36; e.put(e.ell(x, y, 1.6 + rnd(k, 3, 51), 1.2), SOOT, 0.34, soft=0.5, form=0.4, edge=0.3, cast=0, clip=m)
    e.wash(e.ell(foot('banmay')[0], foot('banmay')[1] + 24, 60, 16), '#c8c2c0', 0.12, 6, m)

    # ---- the pen: trodden earth with a ragged edge, straw, grass where nobody treads
    t = C['ROOMS']['thu']; u = np.minimum(np.minimum(t['x'] + t['w'] - X, Y - t['y']), t['y'] + t['h'] - Y)
    m = e.mask((u + 7 * e.at(SOFT, X, Y, 16) + 3 * e.at(FINE, X, Y, 6) > 9) & (X > t['x'])); lay(m, DIRT, 0.46, 0.09 * e.at(SOFT, X, Y, 18) + 0.09 * e.at(FINE, X, Y, 5) + 0.05 * e.at(SOFT, X, Y * 2, 40), soft=3, form=0.16, edge=0.55)
    for k in range(40): x, y = t['x'] + 10 + (t['w'] - 30) * rnd(k, 1, 61), t['y'] + 16 + (t['h'] - 34) * rnd(k, 2, 61); e.put(e.ell(x, y, 1.4 + 1.6 * rnd(k, 3, 61), 1.1 + rnd(k, 4, 61)), ROCK, 0.5, soft=0.6, form=0.45, edge=0.4, cast=0.3)
    for k in range(230):
        x, y = t['x'] + 6 + (t['w'] - 24) * rnd(k, 5, 61), t['y'] + 14 + (t['h'] - 28) * rnd(k, 6, 61); a = rnd(k, 7, 61) * pi; L = 3 + 6 * rnd(k, 8, 61); e.line([(x, y), (x + cos(a) * L, y + sin(a) * L * 0.6)], 1, ('#d9b868', '#b08c48', '#7c5a30')[k % 3], 0.9)
    for k in range(9): e.tufts(int(t['x'] + 8 + (t['w'] - 40) * rnd(k, 1, 71)), int(t['x'] + 30 + (t['w'] - 40) * rnd(k, 1, 71)), int(t['y'] + (16 if k % 2 else t['h'] - 4)), seed=k, n=7, tall=6)
    for k in range(4): e.tufts(t['x'] + t['w'] - 16, t['x'] + t['w'] - 2, int(t['y'] + 30 + k * 38), seed=30 + k, n=6, tall=6)

    # ---- the yard: raked sand in a frame of beams, rings scratched under the straw men, a rail
    y_ = C['YARD']; yx, yy, yw, yh = y_['x'], y_['y'], y_['w'], y_['h']; m = e.rect(yx, yy, yw, yh); rake = 0.07 * np.sin((Y + 5 * np.sin(X * 0.03) + 3 * e.at(SOFT, X, Y, 50)) * 1.25)
    lay(m, SAND, 0.50, rake + 0.08 * e.at(FINE, X, Y, 4) + 0.06 * e.at(SOFT, X, Y, 24)); e.wash(e.rect(yx, yy, yw, 6), '#4a3020', 0.5, 2, m); e.wash(e.rect(yx, yy, 5, yh), '#4a3020', 0.4, 2, m)
    for i, (x, y) in sorted(enumerate(C['DUMMIES']), key=lambda q: q[0] == 1):
        if i == 1:
            e.put(e.rect(x - 78, y + 17, 156, 8), DARKW, 0.5, soft=1, form=0.3, tex='lie', grain=0.13, edge=0.9, cast=0.4); e.wash(e.rect(x - 76, y + 20, 152, 2.6), '#1a1016', 0.8, 0.3)
            for q in (-80, 72): e.put(e.rect(x + q, y + 13, 8, 15), IRON, 0.5, soft=1, form=0.45, edge=1, cast=0.4)
            continue
        for r, c in ((38, '#f0dcae'), (26, '#a8402f')):
            for q in range(70):
                if rnd(q, r, 8) < 0.82: a = q / 70 * 2 * pi; e.wash(e.ell(x + cos(a) * r, y + 20 + sin(a) * r * 0.42, 1.9, 1.1), c, 0.85, 0.2, m)
        e.wash(e.ell(x, y + 24, 20, 7), '#7a5632', 0.4, 3, m)
    beam(e, yx - 7, yy - 8, yw + 14, 8, 0.56, INN, 3); beam(e, yx - 7, yy + yh, yw + 14, 7, 0.44, INN, 4); post(e, yx - 7, yy - 8, yy + yh + 7, 7, 0.5, INN, 5); post(e, yx + yw, yy - 8, yy + yh + 7, 7, 0.42, INN, 6)

    # ---- where the statues stand: dark flags with a thread of gold let into them
    s = C['TROPHIES']; m = e.rect(s['x'], s['y'], s['w'], s['h']); lay(m, NIGHTF, 0.46, e.stones(X - s['x'], Y - s['y'], 58, 34, 33, wob=0.5, joint=0.8, deep=0.30, vary=0.08, face=0.07) + 0.05 * e.at(SOFT, X, Y, 14))
    for x, y, a, c in ((s['x'] - 5, s['y'] - 5, s['w'] + 5, 5), (s['x'] - 5, s['y'] + s['h'], s['w'] + 5, 5), (s['x'] - 5, s['y'] - 5, 5, s['h'] + 10)): e.put(e.rect(x, y, a, c), OLDB, 0.46, soft=1, form=0.4, tex=0.12 * e.at(SOFT, X, Y, 9), edge=0.95, cast=0.3)

    # ---- the sills of both workrooms
    wx = b['x'] + b['w']; beam(e, b['x'], b['y'] + b['h'], b['w'] + 7, 7, 0.52, INN, 7); post(e, wx, b['y'], b['y'] + b['h'] + 7, 7, 0.5, INN, 8); beam(e, w['x'] - 7, w['y'] + w['h'], w['w'] + 7, 7, 0.52, INN, 9); post(e, w['x'] - 7, w['y'], w['y'] + w['h'] + 7, 7, 0.5, INN, 10)

    # ---- earth under the fire
    m = e.mask(np.hypot((X - fx) / 70, (Y - fy) / 35) + 0.10 * e.at(SOFT, X, Y, 14) < 1); lay(m, DIRT, 0.36, 0.10 * e.at(SOFT, X, Y, 12) + 0.10 * e.at(FINE, X, Y, 5), soft=4, form=0.12, edge=0.5); e.wash(e.ell(fx, fy, 44, 20), '#140c10', 0.5, 9, m)
    for k in range(40): a, q = rnd(k, 1, 81) * 2 * pi, 0.7 + 0.3 * rnd(k, 2, 81); e.put(e.ell(fx + cos(a) * q * 68, fy + sin(a) * q * 33, 1.8, 1.3), ROCK, 0.46, soft=0.6, form=0.4, edge=0.4, cast=0.2)

    # ==== the back wall ====
    wall = e.rect(0, 0, W, T); lay(wall, PLAS, 0.47, 0.06 * e.at(SOFT, X, Y, 22) + 0.05 * e.at(FINE, X * 0.5, Y, 6) + 0.05 * e.at(SOFT, X * 0.4, Y * 1.4, 60)); e.wash(e.rect(0, 0, W, 34), '#3a2620', 0.5, 12, wall)
    for k in range(11):         # plaster has come off: laths behind it
        x, y = 60 + (W - 140) * rnd(k, 1, 91), 32 + 36 * rnd(k, 2, 91)
        if abs(x - D) < 170 or x > w['x'] - 20: continue
        p = e.mask(np.hypot((X - x) / (12 + 12 * rnd(k, 3, 91)), (Y - y) / (7 + 6 * rnd(k, 4, 91))) + 0.34 * e.at(SOFT, X, Y, 8) < 1); e.put(p, DARKW, 0.42, soft=1, form=-0.2, tex=(0.24 * np.sign(np.sin(Y * 1.0))).astype(np.float32), edge=0.7, cast=0); e.crack([(x + 16, y + 2), (x + 26, y + 7), (x + 31, y + 16), (x + 42, y + 20)], wall, 0.8)
    lay(e.rect(0, 88, W, T - 88), INN, 0.38, e.boards(X, Y, 26, 12, gap=0.7, deep=0.46, vary=0.09, grain=0.17, bevel=0.10)); e.wash(e.rect(0, T - 18, W, 18), '#150c10', 0.45, 6, wall); beam(e, 0, 82, W, 8, 0.56, INN, 11)
    for x in range(40, W, 176): post(e, x, 12, 83, 14, 0.44, INN, x)
    f = e.rect(w['x'], 12, W - w['x'], T - 12); lay(f, STONEG, 0.38, e.stones(X, Y, 28, 14, 51, vary=0.14, deep=0.36, wob=1.1)); e.wash(e.ell(lx, 70, 70, 90), '#0e0a12', 0.55, 16, f); e.moss(f, 0.03, 3, 8); e.streak(w['x'] + 24, 20, 60, 6, '#15121c', 0.4, f, 2); e.streak(w['x'] + 92, 16, 70, 5, '#15121c', 0.4, f, 3)
    post(e, w['x'] - 6, 12, T, 12, 0.46, INN, 13)
    # the rock the house leans on
    half = 142 + 9 * e.at(SOFT, Y, Y * 0, 20) + 6 * e.at(SOFT, X, Y, 9); m = e.mask((np.abs(X - D) < half) & (Y < T)); d1, d2, cid, dx, dy = e.cells(X + 5 * e.at(SOFT, X, Y, 20), Y * 1.35, 27, 17)
    lay(m, ROCKW, 0.42, np.where(d2 - d1 < 1.5, -0.34, 0.26 * (rnd(cid, 5, 17) - 0.5) - 0.022 * (dx * 0.8 + dy) + 0.06 * e.at(FINE, X, Y, 6)), soft=3, form=0.2, edge=1, cast=0.5); e.moss(m, 0.10, 11, 12); e.wash(e.ell(D, 90, 120, 90), '#0c0a14', 0.35, 20, m)
    for k in range(16):
        x, y = D + (-1) ** k * (108 + 34 * rnd(k, 1, 97)), 18 + 74 * rnd(k, 2, 97)
        for j in range(3 + int(6 * rnd(k, 3, 97))): e.put(e.ell(x + 2.2 * sin(j * 1.5 + k), y + j * 3.6, 2.6, 1.9, 40 * (-1) ** j), LEAFR, 0.48 + 0.14 * (rnd(k, j, 98) - 0.5), soft=0.8, form=0.4, edge=0.8, cast=0.3)
    # the beam under the ceiling, and the joists that end on it
    for x in range(18, W, 88): post(e, x, 0, 22, 20, 0.34, INN, x + 3); e.put(e.rect(x + 2, 15, 16, 7), INN, 0.56, soft=1, form=0.1, tex=(0.1 * np.sin(np.hypot(X - x - 10, Y - 19) * 1.5)).astype(np.float32), edge=0.9, cast=0.3)
    beam(e, -4, 0, W + 8, 13, 0.50, INN, 14); e.wash(e.rect(0, 13, W, 5), '#0e080e', 0.45, 2); e.wash(e.rect(0, T - 1, W, 22), '#0c0810', 0.42, 7, e.rect(0, T, W, 60))

    # the other walls from above: the top of a log wall
    for x, y, a, c, up in ((0, T, 14, H - T, True), (W - 14, T, 14, H - T, True), (0, H - 14, W, 14, False)):
        m = e.rect(x, y, a, c); q = np.clip((X - x - a / 2) / (a / 2) if up else (Y - y - c / 2) / (c / 2), -1, 1); e.put(m, DARKW, 0.46, soft=1, form=0.1, tex=((e.boards(X - x, Y, 15, 7, grain=0.2, long=170, bevel=0) if up else e.boards(Y - y, X, 15, 8, grain=0.2, long=170, bevel=0)) + e.round_(q, 0.3)).astype(np.float32), edge=1, cast=0)
    e.wash(e.rect(14, T, 9, H - T), '#0c0810', 0.35, 3, e.rect(14, T, 30, H - T))
    # the door of the house: night outside, a lintel, the open leaf, a mat
    g = C['GATE'][1]; n = e.rect(0, g - 40, 15, 64); e.put(n, Ramp('0c1020 141b38 1f2a52 31406e 4a5c8c 7c90b4'), 0.40, soft=1, form=0, fall=-0.3, edge=1, cast=0)
    for q in range(5): e.px(3 + int(9 * rnd(q, 1, 99)), g - 36 + int(40 * rnd(q, 2, 99)), '#dfe8fa')
    for y in (g - 46, g + 22): beam(e, -2, y, 24, 8, 0.52, INN, y)
    lf = e.put(e.rect(14, g - 45, 28, 8), INN, 0.52, soft=1, form=0.3, tex='lie', grain=0.14, edge=1, cast=0.55); e.put(e.ell(37, g - 41, 1.9, 1.7), OLDB, 0.66, soft=0.5, form=0.4, edge=1, cast=0); strap(e, 18, g - 43.6, 4, 5)
    mt = e.put(e.rect(19, g - 12, 46, 28), STRW, 0.40, soft=1, form=0.08, tex=(0.14 * np.sin(X * 1.55) * np.sign(np.sin(Y * 1.05)) + 0.05 * e.at(SOFT, X, Y, 8)).astype(np.float32), edge=1, cast=0.5)
    for x in (22, 61): e.line([(x, g - 11), (x, g + 15)], 2, '#7a3a30', 0.8, mt)
    from brush import limit
    return limit(e.finish(sharp=0.35), 96)


def rug():
    """Woven in bands, no picture of anything: reds, indigo and straw; threads show, the edge is worn."""
    brush.S = 4; e = Easel(434, 236); X, Y = e.X - 217, e.Y - 114; r = np.hypot(X / 206, Y / 108); a = np.arctan2(Y / 108, X / 206)
    e.lies([(217 + 210 * cos(t / 20 * pi), 118 + 110 * sin(t / 20 * pi)) for t in range(40)])
    fr = 0.007 * e.at(FINE, e.X, e.Y, 4)
    for s in (-1, 1):                                                       # fringe at both ends
        for y in range(-52, 53, 4): x = 206 * (1 - (y / 108) ** 2) ** 0.5; e.line([(217 + s * (x - 3), 114 + y), (217 + s * (x + 8 + 2 * rnd(y, s, 3)), 115 + y + 2 * rnd(y, 4, 3))], 1.4, '#c2ab80' if y % 8 else '#9c8460')
    weave = 0.06 * np.sin(e.X * 1.57) * np.sin(e.Y * 1.57) + 0.035 * np.sin(e.Y * 0.8) + 0.05 * e.at(SOFT, e.X, e.Y, 26) - 0.06 * step(0.2, 0.9, np.abs(np.sin(e.at(SOFT, e.X, e.Y, 70) * 3)))
    full = e.mask(r + fr < 1)
    zig = 0.018 * np.sign(np.sin(a * 44))
    for k, R, l in ((1, WINE, 0.26), (0.972, OCHRE, 0.38), (0.935, WINE, 0.38), (0.80 , NAVY, 0.34), (0.765, STRAW, 0.38), (0.735, WINE, 0.43), (0.53, NAVY, 0.34), (0.497, OCHRE, 0.38), (0.465, WINE, 0.34)):
        e.put(e.mask(r + fr + (zig if k in (0.80, 0.765) else 0) < k), R, l, soft=0.7, form=0.05, tex=weave.astype(np.float32), edge=0.9 if k == 1 else 0.3, cast=0.3 if k == 1 else 0)
    for q in range(36):
        t = q / 36 * 2 * pi; x, y = 217 + cos(t) * 206 * 0.868, 114 + sin(t) * 108 * 0.868; s = 4.4
        for p, c in (((0, 0), 0), ((-s, 0), 0), ((s, 0), 0), ((0, -s), 0), ((0, s), 0)): e.put(e.rect(x + p[0] - 2.2, y + p[1] - 2.2, 4.4, 4.4), (STRAW, LACQ)[q % 2], (0.46, 0.38)[q % 2], soft=0.6, form=0.05, tex=weave.astype(np.float32), edge=0.25, cast=0, clip=full)
    for q in range(22): t = q / 22 * 2 * pi; x, y = 217 + cos(t) * 206 * 0.635, 114 + sin(t) * 108 * 0.635; e.put(e.poly([(x - 8, y - 3), (x + 8, y - 3), (x, y + 5)], False), (STRAW, OCHRE)[q % 2], 0.40, soft=0.6, form=0.05, tex=weave.astype(np.float32), edge=0.3, cast=0, clip=full)
    e.wash(e.ell(217, 128, 120, 52), '#e6c08a', 0.07, 20, full)
    for k in range(7): x, y = 60 + 320 * rnd(k, 1, 5), 40 + 150 * rnd(k, 2, 5); e.wash(e.ell(x, y, 10, 5), '#1c0e14', 0.2, 3, full)
    return e, 217, 114


def mat(w, h, R, E, l=0.46):
    brush.S = 4; e = Q(w, h, 3, 2, 5, 5); X, Y = e.X, e.Y; e.lies([(3, 4), (w + 3, 4), (w + 3, h + 3), (3, h + 3)], False)
    weave = (0.10 * np.sin(X * 1.3) * np.sign(np.sin(Y * 1.57)) + 0.05 * e.at(SOFT, X, Y, 9)).astype(np.float32)
    m = e.put(e.poly([(0, 0.6), (w * .5, 0), (w, 0.8), (w - .6, h * .5), (w, h - .4), (w * .5, h), (0.4, h - .6), (0, h * .5)], False), E, 0.5, soft=1, form=0.1, tex=weave, edge=1, cast=0); e.put(e.rect(3.4, 2.6, w - 6.8, h - 5.2), R, l, soft=0.8, form=0.04, tex=weave, edge=0.5, cast=0)
    e.put(e.cut(e.rect(6.4, 5, w - 12.8, h - 10), e.rect(7.8, 6.2, w - 15.6, h - 12.4)), E, 0.5, soft=0.5, tex=weave, edge=0, cast=0); e.wash(e.ell(w * .5, h * .55, w * .3, h * .3), '#f0d8b0', 0.10, 4, m); return e, 0, 0


# ---- what lies on Cô Mận's desk
def desk(kind):
    brush.S = 8; w, h = {'so': (44, 18), 'chuong': (24, 20), 'muc': (16, 28), 'den': (18, 30), 'manh': (12, 10)}[kind]; e = Q(w, h, 2, 2, 3, 3); X, Y = e.X, e.Y
    if kind == 'so':
        e.put(e.poly([(1, 4), (43, 4), (44, 17), (0, 17)], False), LEATH, 0.42, soft=1, form=0.3, edge=1, cast=0.3)
        for s in (0, 1): p = e.put(e.poly([(2.6, 3), (21.6, 4), (21.6, 15), (1.6, 14.6)] if not s else [(22.4, 4), (41.4, 3), (42.4, 14.6), (22.4, 15)], False), PAPER, 0.74, soft=2.4, form=0.24, edge=0.9, cast=0.2); [e.line([(4.4 + s * 20, 6 + j * 2.4), (4.4 + s * 20 + 9 + 5 * rnd(j, s, 3), 6.2 + j * 2.4)], 0.9, '#7a5f48', 0.8, p) for j in range(4)]
        e.put(e.limb([(27, 12, 0.8), (40, 4, 0.7), (43, 1, 1.4)]), CREAM, 0.7, soft=0.6, form=0.3, edge=0.9, cast=0.4)
    if kind == 'chuong':
        e.put(e.ell(12, 17, 11, 2.6), INN, 0.5, soft=0.8, form=0.4, edge=1, cast=0.4); u = e.round_(np.clip((X - 12) / 8, -1, 1), 0.34); e.put(e.poly([(4, 15), (5, 9), (8.4, 5.4), (15.6, 5.4), (19, 9), (20, 15), (12, 17)]), OLDB, 0.58, soft=1.6, form=0.24, tex=u, edge=1, cast=0.5); e.put(e.ell(12, 4, 2, 1.9), OLDB, 0.66, soft=0.6, form=0.4, edge=1, cast=0.2); e.line([(5.4, 12.6), (12, 14), (18.6, 12.6)], 0.9, '#5c4428', 0.7)
    if kind == 'muc':
        e.put(e.limb([(9, 18, 0.8), (11, 8, 0.8)]), CREAM, 0.7, soft=0.4, form=0.3, edge=0.9, cast=0); e.put(e.poly([(10.4, 12), (8.4, 6), (10.6, 0), (14, 1.4), (13.4, 7), (11.6, 12)]), LINEN, 0.76, soft=1, form=0.3, tex=(0.14 * np.sin((X + Y) * 2.2)).astype(np.float32), edge=0.95, cast=0.2); e.put(e.poly([(2, 18), (13, 18), (14, 26), (1, 26)]), SKY, 0.40, soft=1.4, form=0.44, edge=1, cast=0.4); e.put(e.rect(4, 15.6, 7, 3), SOOT, 0.34, soft=0.5, form=0.4, edge=1, cast=0.2)
    if kind == 'den':
        e.put(e.rect(1, 25, 16, 4), OLDB, 0.46, soft=1, form=0.4, edge=1, cast=0.4); g = e.put(e.rect(3, 8, 12, 17), Ramp('7a3a1a a85a22 d88a34 f4b452 ffd888 fff4cc'), 0.56, soft=2, form=0.1, edge=0.8, cast=0); e.wash(e.ell(9, 18, 3.6, 5.6), '#fff2b8', 0.95, 1, g)
        for x in (2, 8.4, 14.6): e.put(e.limb([(x, 7, 0.8), (x, 26, 0.8)]), OLDB, 0.42, soft=0.4, form=0.4, edge=0.95, cast=0)
        e.put(e.poly([(1, 8), (5, 3), (13, 3), (17, 8)]), OLDB, 0.52, soft=1, form=0.4, edge=1, cast=0.4); e.put(e.cut(e.ell(9, 3, 3.4, 3), e.ell(9, 3, 2, 1.7)), OLDB, 0.5, soft=0.4, form=0.3, edge=1, cast=0)
    if kind == 'manh':
        e.put(e.poly([(0.6, 2), (6, 0.4), (11, 2.6), (9.6, 6), (11, 8.6), (4, 9.6), (1.6, 7)], False), Ramp('2a1648 4c2c80 7a4cc0 a87cf0 ceb0ff eee0ff'), 0.60, soft=1, form=0.2, edge=1, cast=0.4); e.line([(3, 4), (8, 3.6)], 0.9, '#3a2068', 0.7); e.line([(3.4, 6.4), (7.4, 6)], 0.9, '#3a2068', 0.7)
    return e, w / 2, h


# ---- what people bring back: 20 x 26 at most, the foot in the middle of the lower edge
def keep(kind, way=None):
    brush.S = 8; e = Q(24, 28, 2, 2, 3, 3); X, Y = e.X - 12, e.Y - 26; o = e.P; ell = lambda x, y, rx, ry, a=0: e.ell(x + 12, y + 26, rx, ry, a); pol = lambda p, s=True: e.poly([(q[0] + 12, q[1] + 26, *q[2:]) for q in p], s); rec = lambda x, y, w, h: e.rect(x + 12, y + 26, w, h); lim = lambda p: e.limb([(a + 12, b + 26, r) for a, b, r in p]); lin = lambda p, w, c, a=1, clip=None: e.line([(x + 12, y + 26) for x, y in p], w, c, a, clip)
    P = lambda m, R, l=0.54, **k: e.put(m, R, l, **{**dict(soft=1.2, form=0.42, tex=0.07 * e.at(FINE, e.X, e.Y, 4), edge=1, cast=0.4), **k})
    u = lambda x, r: e.round_(np.clip((X - x) / r, -1, 1), 0.34)
    e.lies([(5, 25), (20, 25), (22, 27), (7, 28)], False)
    if kind == 'vua':
        P(pol([(-7, -13), (7, -13), (6, -1), (4, 0.6), (-4, 0.6), (-6, -1)]), CREAM if way != 'chia' else RED, 0.62, form=0.1, tex=u(0, 7)); P(rec(-7.4, -18, 14.8, 5), JADE, 0.5, form=0.2, tex=u(0, 8)); P(pol([(1, -14), (4, -14), (4.6, -6), (3, -4), (1.6, -6)]), JADE, 0.6, cast=0.2)
    if kind == 'nhot':
        P(ell(0, -4, 8.4, 4.6, -6), LEAFR, 0.54, form=0.5); lin([(-7, -4), (7, -4.6)], 1, '#2f5a34', 0.9); P(lim([(6, -6, 1.2), (8, -11, 0.9)]), BARKR, 0.5)
        if way == 'giu': P(ell(-1.4, -10, 4, 3.2), JADE, 0.66, form=0.5); e.px(9, 15, '#1b2a20'); e.px(12, 15, '#1b2a20')
    if kind == 'xe':
        P(rec(-6, -11, 12, 11.4), OLDB, 0.56, form=0.34); P(ell(0, -6, 1.7, 1.7), SOOT, 0.2, cast=0); P(rec(-0.8, -5.6, 1.6, 3.6), SOOT, 0.2, cast=0); P(e.cut(ell(0, -12, 5.4, 7), ell(0, -12, 3, 4.6)) if way != 'mo' else e.cut(ell(-3, -14, 5.4, 7), ell(-3, -14, 3, 4.6)), STEEL, 0.6, form=0.5, clip=rec(-10, -24, 20, 13)); e.streak(10, 16, 7, 2, RUST, 0.5, None, 2)
    if kind == 'kinh':
        P(pol([(-7, -12), (7, -12), (6, 0.4), (-6, 0.4)], False), LINEN if way != 'gia' else JADE, 0.62, form=0.1, tex=u(0, 7)); P(pol([(-7.6, -13), (7.6, -13), (7, -10), (4, -8), (1, -10), (-3, -7.6), (-7, -10)]), CREAM, 0.74, form=0.3); P(ell(0, -15, 3.4, 2.8), LACQ, 0.56, form=0.5); lin([(-4, -4), (4, -4)], 1, '#c0705c')
    if kind == 'pho':
        P(pol([(-9, -3), (-6, -7), (3, -8), (9, -4), (6, 0.4), (-5, 0.6)]), CLAYR, 0.66, form=0.4)
        for x in (-3, 0.5, 4): lin([(x, -7.4), (x - 1.4, 0)], 0.9, '#a85c44', 0.7)
        P(ell(-2, -11, 3.6, 3), CLAYR, 0.74, form=0.5)
    if kind == 'vit':
        P(pol([(-3, -13), (3, -13), (5, -8), (7.4, -2), (-7.4, -2), (-5, -8)]), OLDB, 0.58, form=0.3, tex=u(0, 7)); P(rec(-8.4, -3, 16.8, 2.6), OLDB, 0.5, form=0.4); P(ell(0, 0.2, 1.8, 1.5), OLDB, 0.5); P(e.cut(ell(0, -14.6, 2.8, 2.8), ell(0, -14.6, 1.3, 1.3)), OLDB, 0.5)
        if way == 'coc': P(ell(4, -9, 2.4, 1.8), JADE, 0.62)
    if kind == 'nhen':
        P(rec(-5, -13, 10, 11), LINEN, 0.70, form=0.1, tex=(0.16 * np.sin(Y * 2.6 + X * 0.5) + u(0, 5.4)).astype(np.float32))
        for y in (-14.6, -2): P(ell(0, y + 0.6, 7, 2.2), INN, 0.58, form=0.4)
        lin([(5, -6), (8, -4), (7, 0), (10, 0.6)], 0.9, '#e8e2d4')
    if kind == 'cua':
        P(pol([(-8.6, -2), (-6, -7), (0, -9), (6, -7), (8.6, -2), (4, 0.6), (-4, 0.6)]), SLATE if way == 'mai' else STEEL, 0.56, form=0.5); lin([(-5, -5), (0, -6.8), (5, -5)], 1, '#3e4656', 0.8); lin([(-6, -2.4), (0, -3.6), (6, -2.4)], 1, '#3e4656', 0.7); P(ell(0, -5, 1.2, 1), OLDB, 0.66)
    if kind == 'lo':
        P(pol([(-7, -11), (7, -11), (6, 0.4), (-6, 0.4)], False), INN, 0.52, form=0.06, tex=e.boards(e.X, e.Y, 4, 3, grain=0.16) + u(0, 7)); P(rec(-7.2, -8, 14.4, 2), IRON, 0.52, form=0.4); P(ell(0, -11, 7, 2), SEA, 0.56, form=0.1, cast=0); P(e.cut(ell(0, -11, 7.4, 9), ell(0, -11, 6, 7.6)), IRON, 0.5, clip=rec(-10, -24, 20, 13))
    if kind == 'tau':
        P(ell(0, -3, 10, 3.6), NAVY, 0.44, form=0.4); P(pol([(-6.4, -4), (-5.6, -12), (0, -15), (5.6, -12), (6.4, -4)]), WINE, 0.54, form=0.44); lin([(-6, -4.8), (0, -3.6), (6, -4.8)], 1.8, '#d8a648'); P(ell(0, -9, 2.4, 2.2), LINEN, 0.78); e.px(11, 17, '#2a1a20'); e.px(13, 17, '#2a1a20')
    if kind == 'lang':
        P(pol([(-7, -8), (-4, -10), (4, -10), (7, -8), (6.4, -1), (3, 0.6), (-3, 0.6), (-6.4, -1)]), CLAYR, 0.52, form=0.1, tex=u(0, 7)); P(ell(0, -9.4, 5.4, 1.6), SOOT, 0.24, cast=0); lin([(-6, -5), (6, -5)], 1, '#e8c898', 0.7)
        if way == 'mo': P(lim([(0, -9, 0.8), (0, -14, 0.7)]), LEAFR, 0.56); P(ell(-3, -14.6, 3, 1.7, 30), LEAFR, 0.6); P(ell(3, -15.4, 3, 1.7, -30), LEAFR, 0.66)
    if kind == 'nghe':
        P(lim([(3, -24, 1.1), (0, -9, 1.3)]), INN, 0.58); P(pol([(-4, -10), (5, -10), (8, 0), (5, 0.8), (-4, 0.8), (-7.4, 0)]), STRW, 0.54, form=0.3, tex=e.thatch(e.X, e.Y, 30, 3, strand=1.2, rag=4) * 0.9); P(rec(-4.4, -10.6, 9.4, 2.2), LACQ, 0.54)
    if kind == 'tuong':
        P(pol([(-4, -15), (4, -15), (5, -6), (8, -2), (-8, -2), (-5, -6)]), OLDB, 0.56, form=0.2, tex=u(0, 7)); P(rec(-8.6, -2.6, 17.2, 3), OLDB, 0.48, form=0.4); P(ell(0, -17, 2, 1.8), OLDB, 0.6); lin([(-5, -8), (5, -8)], 0.9, '#5c4428', 0.8)
        if way == 'chuong': e.px(15, 11, '#fffdf0', 2, 2)
    if kind == 'ham':
        b = P(rec(-8, -13, 16, 13.4), LEATH, 0.50, form=0.26); P(rec(-8, -13, 3, 13.4), LEATH, 0.34, cast=0.2); P(rec(-2.6, -10, 8, 3.2), PAPER, 0.74, form=0.1); lin([(6, -12), (6, 0)], 0.8, '#d8b070', 0.5, b); P(rec(7, -11.6, 1.6, 11), PAPER, 0.7, cast=0)
        if way == 'day': P(ell(3, -3.4, 2.2, 2), OLDB, 0.7)
    if kind == 'dao':
        P(lim([(-4.4, -7, 2.2), (-5.4, 0, 2)]), INN, 0.5); P(pol([(-9, -12), (3, -13), (4, -7), (-8, -6.6)]), LACQ, 0.54); P(pol([(3, -13.6), (9.6, -14), (9.6, -8), (4, -7)], False), OLDB, 0.60); P(ell(9.4, -11, 1.4, 2.6), SOOT, 0.2, cast=0)
    if kind == 'phu':
        P(pol([(-9, -4), (9, -4), (6.6, 0.6), (-6.6, 0.6)]), OLDB, 0.5, form=0.4)
        if way == 'dot':
            for x in (-3.4, 0, 3.6): P(ell(x, -4.6, 2.8, 1.7), SOOT, 0.34, form=0.5)
            e.wash(ell(0, -5, 3, 1.6), '#ff8a3a', 0.9, 0.5)
        else: b = P(pol([(-6.6, -14), (5.4, -14.6), (6, -4.4), (-6, -4)], False), WINE, 0.54, form=0.2); P(rec(-2.6, -11.6, 6, 2.4), PAPER, 0.74, cast=0); lin([(4.6, -14), (5, -4.6)], 1.4, '#e8d6ae', 0.9, b)
    if kind == 'guong':
        P(pol([(-4, -19), (0, -21), (4, -19), (6.4, -12), (5, -2), (1, 0.6), (-4, 0), (-6.4, -8)]), PLUM, 0.56, form=0.3); b = P(pol([(-2.6, -17), (1.6, -18), (4, -11), (2.6, -4), (-2, -2.6), (-4, -9)]), Ramp('4a3a78 7a62b0 a88cdc ccb4f4 e6d8ff fbf4ff'), 0.58, form=-0.2, cast=0); lin([(-2, -13), (1, -16)], 1.2, '#ffffff', 0.9, b)
    if kind == 'mo':
        b = P(ell(0, -5.4, 7.4, 6), OCHRE, 0.58, form=0.5)
        for x, y in ((-2, -7), (2.6, -7.6), (1, -3), (-4, -3.6), (4.6, -4)): P(ell(x, y, 1.1, 0.9), LEATH, 0.28, form=-0.2, cast=0, clip=b)
        P(pol([(-7, -7), (-6, -9.6), (-4, -8)]), LINEN, 0.7, cast=0)
    return e, 12, 26


KEEPS = [('vua', None), ('vua', 'chia'), ('nhot', None), ('nhot', 'giu'), ('xe', None), ('xe', 'mo'), ('kinh', None), ('kinh', 'gia'), ('pho', None), ('vit', None), ('vit', 'coc'), ('nhen', None), ('cua', None), ('cua', 'mai'), ('lo', None), ('tau', None),
         ('lang', None), ('lang', 'mo'), ('nghe', None), ('tuong', None), ('tuong', 'chuong'), ('ham', None), ('ham', 'day'), ('dao', None), ('phu', None), ('phu', 'dot'), ('guong', None), ('mo', None)]
SMALL = {'tham': rug, **{'ban-' + k: (lambda k=k: desk(k)) for k in ('so', 'chuong', 'muc', 'den', 'manh')}, 'chieu-knight': lambda: mat(54, 24, LACQ, OCHRE, 0.40), 'chieu-chakram': lambda: mat(76, 32, TEAL, STRW), 'chieu-blade': lambda: mat(118, 38, NAVY, LINEN, 0.5), 'chieu-puppeteer': lambda: mat(42, 24, PLUM, LINEN),
         **{'giu-' + k + ('-' + w if w else ''): (lambda k=k, w=w: keep(k, w)) for k, w in KEEPS}}


def small(name):
    from brush import limit
    e, x, y = SMALL[name](); im = e.finish()
    return limit(im, 56 if im.width > 200 else 36), x + getattr(e, 'ax', 0), y + getattr(e, 'ay', 0)
