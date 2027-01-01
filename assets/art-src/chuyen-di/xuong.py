"""Nam and Út as jointed figures: shoulder, elbow, wrist, hip, knee, ankle in three dimensions, seen from eight sides.

    python3 -B assets/art-src/chuyen-di/xuong.py                                       writes the two sheets and their entry in the manifest
    python3 -B assets/art-src/chuyen-di/xuong.py --look out.png [--who nam|ut] [--sides E,SE,S] [--poses]      only to look

One sheet each, eight columns. The first eight rows are walking (N NE E SE S SW W NW, eight frames a step); every row after that is one
pose (POSES), its columns the eight sides in the same order.
One skeleton for every side and every pose, so an arm is as long walking away as it is walking towards us, a knee bends one way
only, and nothing changes its width from one frame to the next. Heads and hair are those of the two sheets somebody else drew
(assets/sprites/*-move-8dir.png: read, never written); all from the neck down is drawn here.

Body space: f forward, r to the right hand, z up, in pixels of the sprite; the floor between the feet is (0, 0, 0). a: where the
figure looks, 0 = E, 90 = S (towards us). Screen: x right, y down; what is nearer to us stands PITCH lower."""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'sprites'
CW, CH, AX, AY = 56, 52, 28, 46
DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
ANGLE = dict(zip(DIRS, (270, 315, 0, 45, 90, 135, 180, 225)))
PITCH = .34
LIGHT = np.array([-.50, .58, .64])                                          # from above on the left, a little towards us: (x right, z up, depth to us)
LIGHT = LIGHT / np.linalg.norm(LIGHT)
rgb = lambda s: [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in s.split()]   # noqa: E731

# Ramps: outline, dark, middle, light, top.
TONE = {
    'nam': {
        'ao': rgb('#22090f #43181c #6a3022 #8a4a2c #a9683f'), 'lot': rgb('#241a20 #3c2e30 #5a4440 #7a5a50 #94705e'), 'quan': rgb('#120716 #1f1520 #2e232a #40333a #544650'),
        'giay': rgb('#0e0512 #1a0e18 #2c1c22 #46302e #6a4a3e'), 'da': rgb('#4a1e1c #c08260 #eab98a #ffd9a4 #ffe8c0'), 'khan': rgb('#2c0812 #5e1626 #8e2632 #b83c40 #d45a52'),
        'dai': rgb('#120716 #2a1a1c #4a2e24 #6a4430 #8a6040')},
    'ut': {
        'ao': rgb('#14102a #241e38 #363250 #4a4868 #62607e'), 'vay': rgb('#14102a #262240 #383858 #4e5074 #666a8e'), 'tay': rgb('#3a2a48 #b9b4cc #dcdcec #f4f2fa #ffffff'),
        'da': rgb('#4a2c40 #d0a098 #ecd0c0 #fdecd8 #fff6ea'), 'giay': rgb('#0e0818 #1c142a #2c223c #42385a #5c5276'), 'dai': rgb('#1c0e1e #3c2434 #5a3844 #7c5458 #a07c70'), 'no': rgb('#14102a #32304e #52506e #7c7a94 #a8a6ba')}}


class Body:
    """Measures, from the floor up."""
    def __init__(self, **k): self.__dict__.update(k)


NAM = Body(name='nam', hip=11.6, hips=2.5, thigh=4.9, shin=4.8, neck=20.9, sho=19.3, shoW=5.3, arm=4.9, fore=4.6, chest=(5.5, 4.4), waist=(5.1, 4.1), hem=11.0, legR=(2.15, 1.75), armR=(1.72, 1.45), hand=1.62, foot=(1.4, 3.0))
UT = Body(name='ut', hip=11.2, hips=2.3, thigh=4.7, shin=4.6, neck=20.8, sho=18.6, shoW=4.5, arm=4.5, fore=4.3, chest=(4.5, 3.4), waist=(4.0, 3.1), hem=12.4, legR=(1.75, 1.65), armR=(1.5, 1.25), hand=1.42, foot=(1.3, 2.7))


# ---- The picture ---------------------------------------------------------------------------------------
class Shot:
    """Everything that is drawn goes in with its depth; what belongs to what is kept, so that edges can be found afterwards."""

    def __init__(self, a, w=CW, h=CH, ax=AX, ay=AY):
        self.a = math.radians(a); self.w, self.h, self.ax, self.ay = w, h, ax, ay
        self.z = np.full((h, w), -1e9); self.id = np.zeros((h, w), int); self.col = np.zeros((h, w, 3), np.uint8); self.edge = np.zeros((h, w, 3), np.uint8); self.n = 0; self.over = []      # over: thin things, one pixel wide and without an outline
        self.X, self.Y = np.meshgrid(np.arange(w) + .5, np.arange(h) + .5)

    def at(self, p):
        """Body point → (x, y, depth)."""
        f, r, z = p; c, s = math.cos(self.a), math.sin(self.a); gx, gy = f * c - r * s, f * s + r * c
        return np.array([self.ax + gx, self.ay - z + gy * PITCH, gy + z * .12])

    def put(self, mask, depth, tone, ramp, same=0):
        """tone: index into the ramp for every pixel."""
        if not same: self.n += 1
        win = mask & (depth > self.z); self.z[win] = depth[win]; self.id[win] = self.n
        R = np.array(ramp, np.uint8); self.col[win] = R[np.clip(tone, 0, len(R) - 1).astype(int)][win]; self.edge[win] = R[0]

    def shade(self, nx, ny, nz, soft=0.0):
        """Normal (screen x, up, towards us) → tone 1..4."""
        v = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2] + soft
        return np.where(v > .90, 4, np.where(v > .58, 3, np.where(v > .12, 2, 1)))

    def limb(self, p, q, r0, r1, ramp, same=0, near=0.0, paint=None, soft=0.0, floor=None):
        """A tapered capsule from p to q (body points)."""
        A, B = self.at(p), self.at(q); dx, dy = B[0] - A[0], B[1] - A[1]; L = dx * dx + dy * dy
        t = np.clip(((self.X - A[0]) * dx + (self.Y - A[1]) * dy) / L, 0, 1) if L > .05 else np.full_like(self.X, .5 if A[2] < B[2] else .5)
        cx, cy, r = A[0] + t * dx, A[1] + t * dy, r0 + (r1 - r0) * t; ex, ey = self.X - cx, self.Y - cy; d = np.hypot(ex, ey); m = d <= r + .08
        if floor is not None: m &= self.Y <= floor
        nz = np.sqrt(np.clip(1 - (d / np.maximum(r, .1)) ** 2, 0, 1)); nx, ny = ex / np.maximum(r, .1), -ey / np.maximum(r, .1)
        tone = self.shade(nx, ny, nz, soft); tone = paint(t, nx, ny, tone) if paint else tone
        self.put(m, A[2] + (B[2] - A[2]) * t + nz * r + near, tone, ramp, same)

    def ball(self, p, r, ramp, same=0, near=0.0, soft=0.0): self.limb(p, p, r, r, ramp, same, near, None, soft)

    def trunk(self, rings, ramp, paint=None, near=0.0, hem=None):
        """A body of ellipses one above the other: rings = [(z, f, r, half width, half depth)] from below. paint(ang, z, u, tone, ramp) → (tone, {ramp name: mask})."""
        Z = [q[0] for q in rings]; c, s = math.cos(self.a), math.sin(self.a); mid = lambda k, z: np.interp(z, Z, [q[k] for q in rings])   # noqa: E731
        z = self.ay - self.Y; f, r, w, d = (mid(k, z) for k in (1, 2, 3, 4)); gx, gy = f * c - r * s, f * s + r * c; z = z + gy * PITCH; f, r, w, d = (mid(k, z) for k in (1, 2, 3, 4)); gx, gy = f * c - r * s, f * s + r * c
        half = np.sqrt((w * s) ** 2 + (d * c) ** 2); u = (self.X - self.ax - gx) / half
        # The lower edge is round, as the edge of a cloth seen a little from above.
        low = Z[0] - np.sqrt(np.clip(1 - u * u, 0, 1)) * PITCH * 2.2; m = (np.abs(u) <= 1) & (z >= low) & (z <= Z[-1]); nz = np.sqrt(np.clip(1 - u * u, 0, 1))
        ang = np.degrees(np.arctan2(nz, u)) - math.degrees(self.a); ang = (ang + 180) % 360 - 180                           # 0: the front of the body, + its right side? see side()
        ny = np.where(z > Z[-1] - 2.0, .5, 0.0); tone = self.shade(u * .9, ny, nz * .9 + .06)
        extra = {}
        if paint: tone, extra = paint(ang, z, u, tone)
        depth = gy + z * .12 + nz * half * .9 + near; self.put(m, depth, tone, ramp)
        for R, k, tn in extra.get('list', ()): self.put(m & k, depth + .01, tn, R, same=1)

    def flat(self, mask, depth, rgbs, edge, same=0):
        if not same: self.n += 1
        win = mask & (depth > self.z); self.z[win] = depth[win]; self.id[win] = self.n; self.col[win] = rgbs[win]; self.edge[win] = edge

    def done(self):
        """Edges: the outline of the whole figure, and a line on the far side wherever one thing stands before another."""
        on = self.id > 0; out = np.zeros((self.h, self.w, 4), np.uint8); out[..., :3] = self.col; out[on, 3] = 255; line = np.zeros_like(on)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            I, Z, O = (np.roll(np.roll(v, dy, 0), dx, 1) for v in (self.id, self.z, on)); line |= on & O & (I != self.id) & (Z > self.z + .9)
        out[line, :3] = self.edge[line]
        ring = np.zeros_like(on); E = np.zeros_like(self.edge)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            O = np.roll(np.roll(on, dy, 0), dx, 1); new = ~on & O & ~ring; ring |= new; E[new] = np.roll(np.roll(self.edge, dy, 0), dx, 1)[new]
        out[ring, :3] = E[ring]; out[ring, 3] = 255
        for (x, y, z), (X, Y, _), tone, dep in self.over:
            n = max(1, int(max(abs(X - x), abs(Y - y)) + .5))
            for i in range(n + 1):
                u, v = int(x + (X - x) * i / n), int(y + (Y - y) * i / n)
                if 0 <= u < self.w and 0 <= v < self.h and self.z[v, u] < dep: out[v, u] = (*tone, 255)
        return out


def bend(p, q, a, b, hint):
    """Two bones of length a and b from p to q: where the joint between them is, on the side of `hint`. Returns (joint, end reached)."""
    p, q, hint = (np.array(v, float) for v in (p, q, hint)); d = q - p; L = np.linalg.norm(d)
    if L > a + b - .05: q = p + d / L * (a + b - .05); d = q - p; L = a + b - .05
    if L < abs(a - b) + .1: L = abs(a - b) + .1
    u = d / max(np.linalg.norm(d), 1e-6); x = (a * a - b * b + L * L) / (2 * L); h = math.sqrt(max(0, a * a - x * x)); n = hint - u * (hint @ u); n = n / max(np.linalg.norm(n), 1e-6)
    return p + u * x + n * h, q


# ---- Heads ---------------------------------------------------------------------------------------------
# Cut from the frame in which the figure stands straightest. Down to where the face ends; what belongs to the scarf or the shoulders stays behind.
CUT = {'nam': {'N': 21, 'NE': 22, 'E': 24, 'SE': 23, 'S': 22}, 'ut': {'N': 22, 'NE': 22, 'E': 23, 'SE': 24, 'S': 23}}
FILE = {'nam': 'nam-sung-luc-move-8dir.png', 'ut': 'nu-tieu-lien-move-8dir.png'}


# Where the eyes are in those heads: x from, x to, y of the lid, y to. Shut: the face below the brow is skin, with the lid as a line on it.
EYES = {'nam': {'E': [(30, 32, 20, 21)], 'SE': [(28, 30, 20, 21), (33, 34, 19, 20)], 'S': [(25, 27, 19, 20), (30, 32, 19, 20)]}, 'ut': {'E': [(32, 33, 17, 19)], 'SE': [(27, 28, 18, 20), (33, 34, 18, 20)], 'S': [(24, 25, 18, 20), (30, 31, 18, 20)]}}


def sway(im, u, d, amp=1.0):
    """Her two tails swing, the more the further down: u = where in the step."""
    out = im.copy(); ys, xs = np.nonzero(im[..., 3]); left = xs < (20 if d != 'E' else 22); right = xs > (33 if d in ('N', 'S') else 34 if d in ('SE', 'NE') else 99)
    for side in (left, right):
        tail = side & (ys >= 12); Y, X = ys[tail], xs[tail]; px = im[Y, X].copy(); out[Y, X] = 0
        far = np.clip((Y - 11) / 11, 0, 1); dx = np.round(amp * math.sin(2 * math.pi * u) * far * 1.5).astype(int) if d != 'E' else 0; dy = np.round(amp * math.sin(4 * math.pi * u + 1.2) * np.clip((21 - X) / 9, 0, 1) * 1.4).astype(int) if d == 'E' else np.round(amp * .6 * math.sin(4 * math.pi * u + 1) * far).astype(int)
        for y, x, v in zip(Y + dy, X + dx, px): out[y, x] = v
        # A swing leaves pinholes where the tail joins; the hair next to them fills them.
        for y, x in zip(Y, X):
            if not out[y, x, 3] and 0 < y < 47 and sum(out[y + j, x + i, 3] > 0 for j, i in ((1, 0), (-1, 0), (0, 1), (0, -1))) >= 3: out[y, x] = px[(Y == y) & (X == x)][0]
    return out


def heads(who):
    sheet = np.asarray(Image.open(OUT / FILE[who]).convert('RGBA')); out = {}; CH = 48
    for d in ('N', 'NE', 'E', 'SE', 'S'):
        r = DIRS.index(d); f = sheet[r * CH:(r + 1) * CH, 2 * CW:3 * CW].copy().astype(int); y, x = np.mgrid[0:CH, 0:CW]; low = CUT[who][d]; R, G, B = f[..., 0], f[..., 1], f[..., 2]
        keep = (f[..., 3] > 0) & (y <= low)
        if who == 'nam':
            keep &= ~((y >= 21) & (R > 2.0 * G) & (R > 50)) & ~((y >= 21) & ((x < 21) | (x > 37)))
        else:
            tail = (y <= 26) & ((x < 20 if d != 'E' else x < 22) | (x > (33 if d in ('N', 'S') else 34 if d == 'SE' else 99))) & (f[..., 3] > 0); keep |= tail
        f[~keep] = 0; out[d] = f.astype(np.uint8)
    for d, m in (('SW', 'SE'), ('W', 'E'), ('NW', 'NE')): g = np.zeros_like(out[m]); g[:, 1:] = out[m][:, ::-1][:, :-1]; out[d] = g
    return out


HEADS = {}
BAT, DUA = rgb('#1a2036 #7a90b8 #b8c8e0 #e8eef8 #ffffff'), rgb('#3a2018 #7a4a2a #a86c3c #c88a52 #e0aa70')


# ---- The figure -----------------------------------------------------------------------------------------
def stand(B):
    """Standing at ease: what every other pose starts from."""
    return {'stiff': 1.012, 'hip': (0, 0, 0), 'lean': 0.0, 'side': 0.0, 'turn': 0.0, 'foot': {'R': (.2, 2.9, 0, 0), 'L': (-.2, -2.9, 0, 0)}, 'hand': {'R': (.9, B.shoW + 1.1, B.sho - 8.9), 'L': (.9, -B.shoW - 1.1, B.sho - 8.9)}, 'head': (0, 0, 0), 'wind': 0.0, 'flow': .25}


def figure(B, d, P, size=(CW, CH, AX, AY)):
    """One picture. d: a side (DIRS). P: see stand()."""
    T = TONE[B.name]; S = Shot(ANGLE[d], *size); hf, hr, hz = P['hip']; lean, side = P['lean'], P['side']; tw = math.radians(P['turn']); nam = B.name == 'nam'
    up = lambda z: max(0.0, (z - B.hip) / (B.neck - B.hip))                                                                 # noqa: E731
    tor = lambda f, r, z: (hf + f + lean * up(z), hr + r + side * up(z), z + hz)                                            # a point of the upper body as it leans
    # Legs: the far one first does not matter, depth sorts it.
    for s, k in (('R', 1), ('L', -1)):
        f, r, z, pitch = P['foot'][s]; c, n = math.cos(math.radians(pitch)), math.sin(math.radians(pitch)); ankle = (f - .3, r, z + 2.1 + max(0, n) * 1.6)
        hip = (hf, hr + k * B.hips, B.hip + hz - .5); hint = P.get('knee', {}).get(s, (1, k * .12, .1)); far = math.dist(hip, ankle); q = min(1.0, P.get('stiff', 9) * far / (B.thigh + B.shin)); knee, ankle = bend(hip, ankle, B.thigh * q, B.shin * q, hint); r0, r1 = B.legR
        heel, toe = ankle + np.array([-.7 * c, 0, -.75 + .7 * n]), ankle + np.array([B.foot[1] * c, k * .25, -.75 - B.foot[1] * n])
        sole = max(S.at(heel)[1], S.at(toe)[1]) + .75      # never a pointed toe: the sole is flat
        if nam:
            S.limb(hip, knee, r0, r0 - .1, T['quan'], soft=-.04 if k < 0 else 0); S.limb(knee, ankle, r0 - .1, r1, T['quan'], same=1); S.limb(heel, toe, 1.6, 1.45, T['giay'], near=.25, floor=sole)
        else:
            S.limb(hip, knee, r0, r0 - .2, T['da']); top = knee + (ankle - knee) * .42; S.limb(knee, top, r0 - .2, r1, T['da'], same=1); S.limb(top, ankle, r1 + .2, r1 + .05, T['giay'], near=.2); S.limb(heel, toe, 1.55, 1.35, T['giay'], same=1, near=.2, floor=sole)
    # The trunk.
    cw, cd = B.chest; ww, wd = B.waist; rg = lambda z, w, dd: (z + hz, *tor(0, 0, z)[:2], w, dd)                            # noqa: E731
    if nam:
        S.trunk([rg(B.hip - 2.2, 4.3, 3.2), rg(B.hip + 1, 4.9, 3.6)], T['quan'])
        def jacket(ang, z, u, tone):
            z = z - hz; back = np.abs(ang) > 150; open_ = np.abs(ang) < 15 + (z - B.hem) * 1.0; lapel = ~open_ & (np.abs(ang) < 27 + (z - B.hem) * 1.2); hem = z < B.hem + 1.0
            tone = np.where(hem, np.maximum(1, tone - 1), tone); tone = np.where(lapel & ~hem, 4, tone)
            fold = ((np.abs(ang - 62) < 9) | (np.abs(ang + 62) < 9)) & (z > B.hem + 1.5) & (z < B.hem + 4.5); tone = np.where(fold, np.maximum(1, tone - 1), tone)
            seam = back & (np.abs(np.abs(ang) - 180) < 7) & (z < B.neck - 3); tone = np.where(seam, np.maximum(1, tone - 1), tone); yoke = (np.abs(ang) > 100) & (np.abs(z - (B.neck - 4.2)) < .5); tone = np.where(yoke, np.minimum(4, tone + 1), tone)
            return tone, {'list': [(T['lot'], open_, np.where(z < B.hem + 1.6, 1, np.where(u < 0, 3, 2)))]}
        S.trunk([rg(B.hem, ww, wd), rg(B.hem + 3.4, ww - .25, wd), rg(B.sho - 1.6, cw, cd), rg(B.sho + .4, cw - .5, cd - .3), rg(B.neck - .4, cw - 2.3, cd - 1.2)], T['ao'], jacket, near=.35)
    else:
        def pleats(ang, z, u, tone):
            k = np.floor((ang + 7) / 24) % 2; t = np.where(k > 0, np.maximum(1, tone - 1), tone); return np.where(z - hz < 9.0, np.maximum(1, t - 1), t), {}
        fl = P.get('skirt', 0.0); S.trunk([rg(8.1, 6.1 + fl * .3, 5.0 + fl), rg(10.2, 5.3, 4.3 + fl * .5), rg(13.6, 4.2, 3.3)], T['vay'], pleats, near=1.1)
        def vest(ang, z, u, tone):
            z = z - hz; zip_ = np.abs(ang) < 9; collar = z > B.neck - 1.7; pouch = (np.abs(np.abs(ang) - 42) < 15) & (z > 15.2) & (z < 17.4); tone = np.where(pouch, np.minimum(4, tone + 1), tone); tone = np.where((np.abs(np.abs(ang) - 42) < 15) & (np.abs(z - 15.0) < .55), 1, tone); tone = np.where(zip_, 1, tone)
            strap = np.abs(np.abs(ang) - 145) < 8; tone = np.where(strap & (z > 14), np.maximum(1, tone - 1), tone)
            return tone, {'list': [(T['no'], collar & (np.abs(ang) > 12) & (np.abs(ang) < 60), np.full_like(tone, 3))]}
        S.trunk([rg(12.8, ww, wd), rg(14.6, ww - .2, wd), rg(B.sho - 1.2, cw, cd), rg(B.sho + .6, cw - .5, cd - .3), rg(B.neck - .2, cw - 2.1, cd - 1.1)], T['ao'], vest, near=1.3)
        def belt(ang, z, u, tone):
            bag = np.abs(np.abs(ang) - 78) < 24; buckle = np.abs(ang) < 12; return np.where(buckle, 4, np.where(bag, np.where(z - hz > 13.2, 3, 2), np.maximum(1, tone - 1))), {}
        S.trunk([rg(12.0, ww + .35, wd + .35), rg(13.9, ww + .3, wd + .3)], T['dai'], belt, near=1.7)
    # Neck and, for him, the scarf round it.
    S.limb(tor(0, 0, B.neck - 1.5), tor(.3, 0, B.neck + 1.5), 1.9, 1.8, T['da'], near=.6)
    if nam:
        def cloth(ang, z, u, tone): z = z - hz; return np.where(np.abs(z - (B.neck - .2 + np.sin(np.radians(ang * 2)) * .5)) < .42, np.maximum(1, tone - 2), tone), {}
        S.trunk([rg(B.neck - 2.3, 3.0, 3.0), rg(B.neck - 1.2, 4.0, 3.7), rg(B.neck + 1.2, 3.8, 3.5), rg(B.neck + 2.0, 3.2, 2.9)], T['khan'], cloth, near=1.0)
        w, flow = P['wind'], P['flow']
        for j, (L, ph, dz) in enumerate(((6.6, 0, .2), (5.2, 1.5, -1.5))):                                                   # its two ends: out behind when walking, down the back when not
            pts = []; f, r, z = -2.9, 1.6 + j * .5, B.neck - .6 + dz
            for i in range(5):
                pts.append(tor(f, r, z)); g = L / 4; wave = math.sin(w * 2 * math.pi - i * 1.15 + ph)
                f -= g * (.30 + .62 * flow); r += g * (.42 + .10 * flow) * (1 if j == 0 else .8); z += g * (-.85 * (1 - flow) + wave * (.24 + .46 * flow) - .05)
            for i in range(4): S.limb(pts[i], pts[i + 1], 1.15 - .08 * i, 1.10 - .08 * i, T['khan'], same=int(i > 0), soft=.12 if i % 2 else -.05)
    # The head.
    if d not in HEADS.setdefault(B.name, {}): HEADS[B.name] = heads(B.name)
    base = {'SW': 'SE', 'W': 'E', 'NW': 'NE'}.get(d, d); im = HEADS[B.name][base].copy()
    if P.get('shut'):
        for x0, x1, y0, y1 in EYES[B.name].get(base, ()): im[y0:y1 + 1, x0:x1 + 1] = (*T['da'][3], 255); im[y1, x0:x1 + 1, :3] = (122, 70, 50) if nam else (74, 58, 88)
    if not nam: im = sway(im, P['wind'], base, P.get('sway', .5))
    if base != d: g = np.zeros_like(im); g[:, 1:] = im[:, ::-1][:, :-1]; im = g
    n = S.at(tor(0, 0, B.neck)); o = S.at((0, 0, B.neck)); df, dr, dz = P['head']; m = S.at((df, dr, 0)) - S.at((0, 0, 0)); X, Y = int(round(n[0] - o[0] + m[0])), int(round(n[1] - o[1] + m[1] - dz))
    X += size[2] - AX; Y += size[3] - AY; big = np.zeros((S.h, S.w, 4), np.uint8); ys, xs = np.nonzero(im[..., 3]); ok = (ys + Y >= 0) & (ys + Y < S.h) & (xs + X >= 0) & (xs + X < S.w); big[ys[ok] + Y, xs[ok] + X] = im[ys[ok], xs[ok]]
    S.flat(big[..., 3] > 0, np.full((S.h, S.w), n[2] + P.get('near', 2.6)), big[..., :3], (24, 14, 30))
    # Arms: from the shoulder over an elbow to a hand.
    for s, k in (('R', 1), ('L', -1)):
        co, si = math.cos(tw), math.sin(tw); sh = tor(-si * k * B.shoW, co * k * B.shoW, B.sho + P.get('rise', 0)); hint = P.get('elbow', {}).get(s, (-.9, k * .55, -.25)); elbow, hand = bend(sh, P['hand'][s], B.arm, B.fore, hint); r0, r1 = B.armR; near = P.get('armnear', {}).get(s, .5)
        wrist = hand + (elbow - hand) * .16
        if nam: S.limb(sh, elbow, r0, r0 - .1, T['ao'], near=near); S.limb(elbow, wrist, r0 - .1, r1, T['ao'], same=1, near=near)
        else: S.limb(sh, sh + (elbow - sh) * .92, r0 + .32, r0 + .22, T['tay'], near=near); S.limb(elbow, wrist, r1, r1 - .05, T['da'], near=near)
        S.limb(hand, hand + (hand - wrist) * .25, B.hand, B.hand - .1, T['da'], near=near + .35, soft=.10)
        if not nam: S.limb(wrist + (elbow - wrist) * .28, wrist + (elbow - wrist) * .30, r1 + .05, r1 + .05, T['dai'], same=1, near=near + .3, soft=.2)
        if P.get('bat') == s: c = hand + np.array([1.5, 0, .9]); S.limb(c + np.array([0, -.9 * k, .5]), c + np.array([0, .9 * k, .5]), 2.5, 2.5, BAT, near=near + 1.2, paint=lambda t, x, y, tone: np.where(y > .45, 4, tone), floor=S.at(c)[1] + 1.3)
        if P.get('dua') == s:
            for q, tone in ((0, '#7a4428'), (2, '#d89a5a')): a = hand + np.array([0, 0, .2 + q]); S.over.append((S.at(a), S.at(a + np.array([6.2, -1.4 * k, (1.2 if P['hand'][s][2] > B.sho - 4 else -1.0) - q * .2])), rgb(tone)[0], S.at(a)[2] + 1.5))
        if P.get('ngon') == s: S.limb(hand + np.array([.3, 0, 1.0]), hand + np.array([.7, 0, 3.0]), .75, .6, T['da'], same=1, near=near + 1)
    return S.done()


# ---- Poses ------------------------------------------------------------------------------------------------
def walk(B, k, n=8):
    """A step of the walk: heel down ahead, weight sinks, the other leg swings through with its knee up, heel lifts behind. Arms go against the legs."""
    P = stand(B); P['stiff'] = 9; u = k / n; span = 5.4 if B.name == 'nam' else 5.0
    for s, off in (('R', 0), ('L', .5)):
        v = (u + off) % 1; w = 2.1 if s == 'R' else -2.1
        if v < .5: q = v / .5; f = span * (1 - 2 * q); z = 0 if q < .8 else (q - .8) * 3.5; pitch = -22 * max(0, 1 - q * 5) + 42 * max(0, (q - .72) / .28)
        else: q = (v - .5) / .5; e = q * q * (3 - 2 * q); f = -span + 2 * span * e; z = .7 + 3.3 * math.sin(math.pi * min(1, q * 1.12 + .06)) ** 1.2 if q < .9 else .5; pitch = 42 * max(0, 1 - q * 1.9) - 22 * max(0, (q - .6) / .4)
        P['foot'][s] = (f, w, z, pitch)
        swing = -math.cos(2 * math.pi * v); k2 = 1 if s == 'R' else -1                                                       # +1: this arm is as far ahead as it goes
        reach = 29 * swing + 2; th = math.radians(reach); bent = math.radians(22 + 22 * max(0, swing)); ua, fa = B.arm, B.fore
        el = np.array([math.sin(th) * ua, k2 * (B.shoW + .55), B.sho - math.cos(th) * ua]); P['hand'][s] = tuple(el + np.array([math.sin(th + bent) * fa, k2 * (-.35 * max(0, swing)), -math.cos(th + bent) * fa])); P.setdefault('elbow', {})[s] = (-1, k2 * .3, -.3)
    dip = math.cos(4 * math.pi * (u - .10)); P['hip'] = (0, 0, -.55 - .55 * dip); P['lean'] = 1.0; P['turn'] = 9 * math.cos(2 * math.pi * u); P['head'] = (.5, 0, .25 if dip < 0 else -.25); P['wind'] = u; P['flow'] = .92; P['skirt'] = .5; P['sway'] = 1.0
    return P


def run(B, k, n=8):
    """The run: both feet off the ground between two steps, knee driven up in front, heel thrown up behind, elbows bent and close."""
    P = stand(B); P['stiff'] = 9; u = k / n; span = 6.9 if B.name == 'nam' else 6.3; duty = .38
    for s, off in (('R', 0), ('L', .5)):
        v = (u + off + .06) % 1; k2 = 1 if s == 'R' else -1; w = 1.7 * k2
        if v < duty: q = v / duty; f = span * (.82 - 1.82 * q); z = 0 if q < .72 else (q - .72) * 5; pitch = -14 * max(0, 1 - q * 5) + 50 * max(0, (q - .62) / .38)
        else: q = (v - duty) / (1 - duty); e = q * q * (3 - 2 * q); f = -span + 1.82 * span * e; z = 1.4 + 5.0 * math.sin(math.pi * min(1, q * .86 + .1)) ** 1.1; pitch = 62 * max(0, 1 - q * 1.5) - 14 * max(0, (q - .7) / .3)
        P['foot'][s] = (f, w, max(0, z), pitch); P.setdefault('knee', {})[s] = (1, k2 * .1, .15)
        swing = -math.cos(2 * math.pi * (v - .06)); th = math.radians(36 * swing - 4); bent = math.radians(74 + 14 * swing); ua, fa = B.arm, B.fore
        el = np.array([math.sin(th) * ua, k2 * (B.shoW + .7), B.sho - math.cos(th) * ua]); P['hand'][s] = tuple(el + np.array([math.sin(th + bent) * fa, k2 * (-.3 - .9 * max(0, swing)), -math.cos(th + bent) * fa])); P.setdefault('elbow', {})[s] = (-1, k2 * .35, -.3)
    up = math.cos(4 * math.pi * (u - .47 + .06)); P['hip'] = (.4, 0, -.35 + .95 * up); P['lean'] = 2.5; P['turn'] = 13 * math.cos(2 * math.pi * u); P['head'] = (.9, 0, -.2 if up > 0 else .1); P['wind'] = u; P['flow'] = 1.0; P['skirt'] = .8; P['sway'] = 1.3
    return P


def carry(B, k, n=8):
    """The same step with both hands round something held before the chest."""
    P = walk(B, k, n); P['lean'] = .3
    for s, q in {'R': 1, 'L': -1}.items(): P['hand'][s] = (6.3, q * 2.9, B.sho - 5.6 + P['hip'][2] * .5); P.setdefault('elbow', {})[s] = (-.7, q * 1, -.5)
    return P


def breathe(B, k, n=4):
    """At ease, and breathing: the head and the shoulders a pixel up, then down again."""
    P = stand(B); P['wind'] = k / n; P['flow'] = .16; P['sway'] = .35
    if k in (1, 2): P['head'] = (0, 0, 1 if k == 1 else .6); P['rise'] = .45
    return P


near = lambda d: 'L' if math.cos(math.radians(ANGLE[d])) < -.1 else 'R'                                                     # noqa: E731  the arm on our side
other = {'R': 'L', 'L': 'R'}
side = {'R': 1, 'L': -1}


def arm_to(P, s, f, r, z, elbow=None):
    """A hand somewhere. r: how far out on its own side."""
    P['hand'][s] = (f, side[s] * r, z)
    if elbow: P.setdefault('elbow', {})[s] = (elbow[0], side[s] * elbow[1], elbow[2])


def sit(B, low=-3.3, knees=4.0):
    """On a chair: thighs out over its edge, shins straight down, back upright. How high the seat is under them: see SEAT."""
    P = stand(B); P['hip'] = (-.6, 0, low); P['lean'] = .2; P['flow'] = .1; P['stiff'] = 9; P['skirt'] = .8
    for s, k in side.items(): P['foot'][s] = (knees + .3, k * 2.5, 0, 0); P.setdefault('knee', {})[s] = (1, k * .1, 1.6)
    for s in side: arm_to(P, s, 3.6, 3.2, B.hip + low + 2.1, (-1, .8, -.2))                                                 # the hands rest on the thighs
    return P


def pose(name, B, d, k=0):
    """Every other picture: one for each side. k: which frame of it."""
    n = near(d); o = other[n]; P = stand(B)
    if name == 'thang':                                          # thrown forward after somebody, both hands out
        P['lean'] = 4.6; P['hip'] = (1.0, 0, -1.3); P['foot'] = {n: (-4.6, side[n] * 2.1, .6, 34), o: (4.4, side[o] * 2.1, 0, 0)}; P['head'] = (1, 0, -.4); P['flow'] = .8; P['stiff'] = 9
        arm_to(P, n, 13.2, 2.4, B.sho - 2.2, (-.2, .5, -1)); arm_to(P, o, 12.6, 2.2, B.sho - .6, (-.2, .5, -1))
    elif name == 'keo':                                          # leaning back, heels in, pulling
        P['lean'] = -3.6; P['hip'] = (-1.6, 0, -1.6); P['foot'] = {n: (3.8, side[n] * 2.3, 0, -8), o: (-2.6, side[o] * 2.3, 0, 0)}; P['head'] = (-.4, 0, -.2); P['stiff'] = 9
        arm_to(P, n, 5.4, 1.6, B.sho - 4.0, (-.5, 1, -.6)); arm_to(P, o, 5.0, 1.4, B.sho - 3.2, (-.5, 1, -.6))
    elif name == 'cao': arm_to(P, n, 6.4, 2.2, B.sho + 5.8, (.5, .8, -.8)); P['lean'] = .6     # a hand up to a face
    elif name == 'dua': arm_to(P, n, 9.0, 3.2, B.sho - 1.2, (-.1, .5, -1)); P['lean'] = .5     # an arm straight out: pointing, a hand on a shoulder
    elif name == 'len': arm_to(P, n, 7.6, 3.0, B.sho + 3.8, (.2, .6, -1)); P['lean'] = .6      # a hand up against a wall
    elif name == 'suyt': arm_to(P, n, 4.4, 1.0, B.neck + .9, (.5, 1, -.9)); P['armnear'] = {n: 3.2}; P['ngon'] = n     # a finger on the lips
    elif name == 'ngam': arm_to(P, n, 5.2, 2.2, B.sho - 2.6, (-.4, .9, -1)); arm_to(P, o, 4.0, 1.6, B.sho - 4.6, (-.4, .9, -1)); P['head'] = (.8, 0, -1)     # looking at one's own hand
    elif name in ('quy', 'quytay'):                              # on both knees; one palm on the floor, or something held out in it
        P['hip'] = (-1.4, 0, -6.2); P['stiff'] = 9; P['lean'] = 3.4 if name == 'quy' else 1.2; P['skirt'] = 1.0; P['flow'] = .1
        for s, q in side.items(): P['foot'][s] = (-3.8, q * 2.5, -.6, 70); P.setdefault('knee', {})[s] = (1, q * .2, -.6)
        low = B.sho - 6.2
        if name == 'quy': arm_to(P, n, 6.2, 3.4, 1.6, (-.6, .8, .2)); arm_to(P, o, 4.0, 2.6, low - 7.4, (-.6, .8, .2)); P['head'] = (.8, 0, -1)
        else: arm_to(P, n, 9.6, 2.4, low - .6, (-.3, .6, -1)); arm_to(P, o, 2.6, 3.0, low - 7.6)
    elif name == 'ngoi': P = sit(B)
    elif name == 'ngu':                                          # asleep in a seat: chin on the chest
        P = sit(B); P['lean'] = 1.3 + (.5 if k else 0); P['head'] = (1.6, 0, -1.6 - (.6 if k else 0)); P['shut'] = True
    elif name == 'ban':                                          # at a table, both forearms on it
        P = sit(B); P['lean'] = .9
        for s in side: arm_to(P, s, 6.8, 2.2, B.sho - 3.3 - 5.4, (-.7, 1, -.3))
    elif name == 'an':                                           # eating: the bowl in one hand, chopsticks in the other, up to the mouth and down
        P = sit(B); P['lean'] = 1.1; arm_to(P, o, 5.4, 1.2, B.sho - 3.3 - 3.6, (-.6, 1, -.5)); arm_to(P, n, *((5.6, 2.0, B.sho - 3.3 + .6) if k else (6.4, 2.2, B.sho - 3.3 - 2.2)), (-.4, 1, -.5)); P['bat'] = o; P['dua'] = n; P['armnear'] = {n: 3.0 if k else .5}
    elif name == 'gap':                                          # reaching over the table with them
        P = sit(B); P['lean'] = 2.0; arm_to(P, o, 5.4, 1.4, B.sho - 3.3 - 3.8, (-.6, 1, -.5)); arm_to(P, n, 9.8, 2.4, B.sho - 3.3 - 3.6, (-.4, .8, -.4)); P['bat'] = o; P['dua'] = n
    elif name == 'cam':                                          # something carried before the chest, in both hands
        for s in side: arm_to(P, s, 6.0, 2.6, B.sho - 5.2, (-.7, 1, -.5))
    elif name == 'vay':                                          # waving
        arm_to(P, n, 1.6, 6.0 + (1.9 if k else -.2), B.sho + 7.4 - (.5 if k else 0), (-.2, 1, -.6)); P['armnear'] = {n: 3.0}
    elif name == 'om':                                           # arms round somebody
        P['lean'] = 1.6; P['head'] = (.8, 0, -.6); P['shut'] = True; arm_to(P, n, 6.6, 1.0, B.sho - 2.6, (-.1, 1, -.5)); arm_to(P, o, 6.4, .6, B.sho - 4.6, (-.1, 1, -.5))
    elif name == 'nham': P = stand(B); P['shut'] = True; P['flow'] = .1     # standing, eyes shut: a blink, or somebody laid down
    elif name == 'so':                                           # a start: arms up before the chest, weight back
        P['lean'] = -1.2; P['foot'] = {n: (2.0, side[n] * 2.9, 0, 0), o: (-2.2, side[o] * 2.9, 0, 0)}; P['head'] = (-.6, 0, 0); P['stiff'] = 9
        for s in side: arm_to(P, s, 4.6, 3.2, B.sho - .6, (-.3, 1, -1))
    return P


POSES = [('yen', 0), ('yen', 1)] + [(q, 0) for q in ('nham', 'thang', 'keo', 'cao', 'dua', 'len', 'suyt', 'ngam', 'quy', 'quytay', 'ngoi')] + [('ngu', 0), ('ngu', 1), ('ban', 0), ('an', 0), ('an', 1), ('gap', 0), ('cam', 0), ('vay', 0), ('vay', 1), ('om', 0), ('so', 0)]
ROWS = DIRS + [q + str(k or '') for q, k in POSES] + ['bung' + d for d in DIRS] + ['chay' + d for d in DIRS]


def sheet(B):
    out = np.zeros((len(ROWS) * CH, 8 * CW, 4), np.uint8)
    for j, d in enumerate(DIRS):
        for k in range(8): out[j * CH:(j + 1) * CH, k * CW:(k + 1) * CW] = figure(B, d, walk(B, k))
    for j, (q, k) in enumerate(POSES):
        for i, d in enumerate(DIRS): out[(8 + j) * CH:(9 + j) * CH, i * CW:(i + 1) * CW] = figure(B, d, breathe(B, k) if q == 'yen' else pose(q, B, d, k))
    top = 8 + len(POSES)
    for j, d in enumerate(DIRS):
        for k in range(8): out[(top + j) * CH:(top + j + 1) * CH, k * CW:(k + 1) * CW] = figure(B, d, carry(B, k)); out[(top + 8 + j) * CH:(top + j + 9) * CH, k * CW:(k + 1) * CW] = figure(B, d, run(B, k))
    return Image.fromarray(out)


def look(path, rows, zoom=6, back=(150, 156, 172)):
    h = max(len(r) for r in rows); W, H = h * CW, len(rows) * CH; o = Image.new('RGB', (W, H), back)
    for j, r in enumerate(rows):
        for i, f in enumerate(r): im = Image.fromarray(f); o.paste(im, (i * CW, j * CH), im)
    o.resize((W * zoom, H * zoom), 0).save(path)


def small(im, n=127):
    """The same picture with a palette: a third of the bytes. Nothing between clear and solid."""
    a = np.asarray(im); q = Image.fromarray(a[..., :3]).quantize(n, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE); pal = q.getpalette()[:n * 3]; pal += [0] * (n * 3 - len(pal)); v = np.asarray(q).copy(); v[a[..., 3] == 0] = n
    o = Image.fromarray(v, 'P'); o.putpalette(pal + [0, 0, 0]); o.info['transparency'] = n; return o


if __name__ == '__main__':
    if '--look' in sys.argv:
        path = sys.argv[sys.argv.index('--look') + 1]; who = sys.argv[sys.argv.index('--who') + 1] if '--who' in sys.argv else 'nam'; B = NAM if who == 'nam' else UT
        sides = sys.argv[sys.argv.index('--sides') + 1].split(',') if '--sides' in sys.argv else DIRS
        if '--poses' in sys.argv: look(path, [[figure(B, d, breathe(B, k) if q == 'yen' else pose(q, B, d, k)) for d in sides] for q, k in POSES], 4)
        else: look(path, [[figure(B, d, stand(B))] + [figure(B, d, walk(B, k)) for k in range(8)] for d in sides], int(sys.argv[sys.argv.index('--zoom') + 1]) if '--zoom' in sys.argv else 4)
        raise SystemExit
    path = OUT / 'manifest.json'; man = json.loads(path.read_text())
    for key, B in (('nam-sung-luc', NAM), ('nu-tieu-lien', UT)):
        im = sheet(B); file = key + '-tay-khong.png'; small(im).save(OUT / file, optimize=True, transparency=127); man['characters'][key]['taykhong'] = {'file': file, 'w': im.width, 'h': im.height, 'cols': 8, 'rows': len(ROWS), 'cellW': CW, 'cellH': CH, 'anchor': [AX, AY], 'rowOrder': ROWS}; print(file, im.size, (OUT / file).stat().st_size)
    path.write_text(json.dumps(man, indent=2, ensure_ascii=False) + '\n')
