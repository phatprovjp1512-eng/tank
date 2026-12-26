"""How mau/dau-nguoi.npz was made: the head, neck and shoulders of the MakeHuman base mesh and a few of its targets
(github.com/makehumancommunity/makehuman, commit a8bc2d54ff0a; mesh and targets are CC0, see LICENSE-dau-nguoi). Only needed to add a target:

    python3 -I assets/art-src/chuyen-di/mau/lay_dau.py <makehuman/makehuman/data> assets/art-src/chuyen-di/mau/dau-nguoi.npz"""
import sys

import numpy as np

ROOT, OUT = sys.argv[1:3]
PARTS = {'body': 0, 'helper-l-eye': 1, 'helper-r-eye': 1, 'helper-upper-teeth': 2, 'helper-lower-teeth': 2, 'helper-tongue': 3}
TARGETS = {'nu': 'macrodetails/asian-female-young', 'nam': 'macrodetails/asian-male-young', 'nugia': 'macrodetails/asian-female-old', 'namgia': 'macrodetails/asian-male-old', 'be': 'macrodetails/asian-female-child',
           'nuom': 'macrodetails/universal-female-young-averagemuscle-minweight', 'namom': 'macrodetails/universal-male-young-averagemuscle-minweight', 'nugiaom': 'macrodetails/universal-female-old-averagemuscle-minweight', 'namgiaom': 'macrodetails/universal-male-old-averagemuscle-minweight',
           'daugay': 'head/head-fat-decr', 'daudai': 'head/head-scale-vert-incr', 'dauhep': 'head/head-scale-horiz-decr', 'codai': 'neck/neck-scale-vert-incr', 'cogay': 'neck/neck-scale-horiz-decr',
           'miengrong': 'mouth/mouth-scale-horiz-incr', 'hamdai': 'chin/chin-height-incr', 'thaiduong': 'forehead/forehead-temple-decr'}
for side in 'lr':
    for k, f in {'mahop': 'cheek/%s-cheek-inner-decr', 'gomacao': 'cheek/%s-cheek-bones-incr', 'maxep': 'cheek/%s-cheek-volume-decr', 'bongmat': 'eyes/%s-eye-bag-incr', 'matto': 'eyes/%s-eye-scale-incr', 'matnho': 'eyes/%s-eye-scale-decr', 'matsau': 'eyes/%s-eye-push1-in'}.items():
        TARGETS[k + side] = f % side
for f in ('eye-left-closure', 'eye-right-closure', 'eye-left-opened-up', 'eye-right-opened-up', 'eye-left-slit', 'eye-right-slit', 'eyebrows-left-inner-up', 'eyebrows-right-inner-up', 'eyebrows-left-down', 'eyebrows-right-down', 'eyebrows-left-up', 'eyebrows-right-up',
          'mouth-open', 'mouth-corner-puller', 'mouth-retraction', 'mouth-parling', 'mouth-compression', 'mouth-depression', 'mouth-elevation', 'mouth-eversion', 'mouth-upward-retraction', 'neck-platysma'):
    TARGETS[f] = 'expression/units/asian/' + f

P, F, G, g = [], [], [], None
for line in open(ROOT + '/3dobjs/base.obj', encoding='utf8'):
    if line.startswith('v '): P.append([float(x) for x in line.split()[1:4]])
    elif line.startswith('g '): g = line.split()[1]
    elif line.startswith('f ') and g in PARTS: F.append([int(x.split('/')[0]) - 1 for x in line.split()[1:]]); G.append(PARTS[g])
P, F, G = np.array(P), np.array(F), np.array(G)
keep = (P[F][..., 1].min(1) > 4.55) & (np.abs(P[F][..., 0]).max(1) < 2.3); F, G = F[keep], G[keep]
used, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 4); where = np.full(len(P), -1); where[used] = np.arange(len(used))
out = {'P': P[used].astype(np.float32), 'F': F.astype(np.uint16), 'G': G.astype(np.uint8)}
for name, path in TARGETS.items():
    rows = [q.split() for q in open(ROOT + '/targets/' + path + '.target', encoding='utf8') if q.strip() and q[0] != '#']; i = where[[int(q[0]) for q in rows]]; d = np.array([[float(x) for x in q[1:4]] for q in rows], np.float32)
    out['i_' + name], out['d_' + name] = i[i >= 0].astype(np.uint16), np.round(d[i >= 0], 4).astype(np.float16)
np.savez_compressed(OUT, **out); print(len(used), 'points', len(F), 'faces', len(TARGETS), 'targets')
