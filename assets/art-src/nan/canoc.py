"""Thuyền Trưởng Cá Nóc. Một ý: con cá nóc tròn vo mặc áo thuyền trưởng, càng giận càng phồng. Tay rời thân."""
from sculpt import *

MATS = {
    'da': Mat('#1f7a96 #2fafae #58d6b6 #a2f3c8', cuts=[.36, .56, .84]),
    'dom': Mat('#175a7c #1f8296 #35aaa3'),
    'bung': Mat('#d9a27c #f6d7a0 #fff1c9'),
    'gai': Mat('#c9966f #f8e0ac #fffbe4'),
    'ao': Mat('#8c1d3a #cc3040 #f2584a', cuts=[.45, .72]),
    'vang': Mat('#b0621f #f0a52c #ffdc62', cuts=[.42, .72]),
    'mu': Mat('#26265c #38408a #5667b8', cuts=[.42, .74]),
    'long': Mat('#b0243c #f0483e #ff8a56', cuts=[.42, .72]),
    'thep': Mat('#6f86ad #b0c8de #f2fbff', cuts=[.4, .7]),
    'dai': Mat('#4c2630 #7d4336 #b56f42', cuts=[.42, .74]),
    'go': Mat('#7a4631 #b87842 #e6ae66', cuts=[.42, .74]),
    'vay': Mat('#c9502c #f58a34 #ffc258', cuts=[.42, .74]),
    'vet': Mat('#8fc4ee #d4f0ff #ffffff', glow=True),
}
K = {'k': '#120d18', 'w': '#ffffff', 'g': '#c9d6e6', 'r': '#e8545a', 'd': '#7a1f3c', 't': '#fff3cf', 'y': '#ffdc62', 'l': '#f58f7a', 's': '#1d6f8e', 'e': '#4a4560', 'u': '#e3c391'}
EYE = {
    'gian': ['kkk..........', 'kkkkkk.......', 'kwwkkkkkk....', 'kwwwwwkkkkkk.', 'kwwwwwwkkkkkk', 'kwwwwkkkkkwwk', 'kwwwwkwkkkwwk', 'kwwwwkkkkkwwk', '.kwwwwkkkwwk.', '..kggggggkk..', '...kkkkkk....'],
    'to': ['...kkkkkkk...', '..kwwwwwwwk..', '.kwwwwwwwwwk.', 'kwwwwwwwwwwwk', 'kwwwwwkkwwwwk', 'kwwwwwkkwwwwk', 'kwwwwwwwwwwwk', '.kwwwwwwwwwk.', '..kggggggggk.', '...kkkkkkk...'],
    'xiu': ['.kkk.....kkk.', '..kkk...kkk..', '...kkk.kkk...', '....kkkkk....', '.....kkk.....', '....kkkkk....', '...kkk.kkk...', '..kkk...kkk..', '.kkk.....kkk.'],
}
PATCH = ['..kkkkkkkkk..', '.kkkkkkkkkkk.', 'kkkeekkkkkkkk', 'kkeekkkkkkkkk', 'kkkkkkkkkkkkk', 'kkkkkkkkkkkkk', '.kkkkkkkkkkk.', '..kkkkkkkkk..', '...kkkkkkk...', '....kkkkk....']
MOUTH = {
    'cuoi': ['.kkkk...........kkkk.', 'krrrrkkkkkkkkkkkrrrrk', 'krkkkttttktttttkkkkrk', '.krkkttttktttttkkkrk.', '.krrkttttktttttkkrrk.', '..krruuuukuuuuukrrk..', '...kkrrrrrrrrrrrkk...', '.....kkkkkkkkkkk.....'],
    'gao': ['...kkkkkkkkkkkkkkk...', '.kkrrrrrrrrrrrrrrrkk.', 'krrkkttttktttttkkkrrk', 'krkkkttttktttttkkkkrk', 'krkddttttktttttdddkrk', 'krkdduuuukuuuuudddkrk', 'krkddddddddddddddkkrk', 'krkddddllllllldddkkrk', '.krkddllllllllldkkrk.', '.krrkkkkkkkkkkkkkrrk.', '..kkrrrrrrrrrrrrrkk..', '....kkkkkkkkkkkkk....'],
    'phong': ['.....kkkkkkk.....', '...kkrrrrrrrkk...', '..krrrkkkkkrrrk..', '..krrkttkttkrrk..', '..krrkuukuukrrk..', '..krrrkkkkkrrrk..', '...kkrrrrrrrkk...', '.....kkkkkkk.....'],
    'xiu': ['..kkkk.......kkkkk...', '.krrrrkkkkkkkrrrrrk..', 'krrkkttttkttttkkkrrk.', '.kkkkttttkttttkllkkk.', '..krkkuuukuuukllllk..', '...krrrkkkkkkllllk...', '....kkkrrrrrkllllk...', '.......kkkkkkllllk...', '.............kkkk....'],
}
HAT = loop([(-27, 3), (-23, 7), (-13, 14), (0, 19), (13, 14), (23, 7), (27, 3), (19, -1), (9, -3), (0, -3.5), (-9, -3), (-19, -1)], 48)
BLADE = np.vstack([curve([(-3.2, 0), (-3.6, 11), (-2, 22), (3, 30), (9, 35)], 14), curve([(9, 35), (8.4, 25), (6, 14), (4, 0)], 14)[1:]])


def pdist(poly, x, y):
    d = np.full(x.shape, 1e9)
    for a, b in zip(poly, np.roll(poly, -1, 0)):
        e = b - a; t = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (e @ e + 1e-9), 0, 1)
        d = np.minimum(d, np.hypot(x - a[0] - e[0] * t, y - a[1] - e[1] * t))
    return d


def noc(**q):
    g = dict(yaw=9, bob=0, sq=0, roll=0, lean=0, puff=0, eye='gian', mouth='cuoi', look=(0, 0), dip=0,
             feet=((-10, 0, 0), (10, 0, 0)), hat=0, hatlift=0, tail=0, handR=(42, 25, 10), blade=(.30, 1, 0), edge=(-1, .3, 0),
             handL=(-41, 25, 10), hook=(-.35, 1, 0), swipe=None)
    g.update(q); f = Fig(176, 144, (84, 130), MATS, pitch=8)
    P = g['puff']; R = 26 * (1 + .22 * P); sx, sy = 1 + g['sq'], 1 - g['sq']
    root = Ry(g['yaw']); cy = 7 + R * .97
    body = root @ T(0, cy + g['bob'], 0) @ Rz(g['roll']) @ Rx(g['lean']) @ S(sx, sy, sx)
    on = lambda u, v, e=0: (R + e) * np.array([np.sin(np.radians(u)) * np.cos(np.radians(v)), np.sin(np.radians(v)), np.cos(np.radians(u)) * np.cos(np.radians(v))])

    # đuôi cá phía sau
    tl = f.part('duoi', 'vay', body @ T(-R * .66, -R * .50, -R * .5) @ Rz(74 + g['tail']))
    fan = loop([(-3, -4), (3, -4), (5, 6), (13, 17), (6, 16), (0, 20), (-6, 16), (-13, 17), (-5, 6)], 40)
    tl.plate(fan * 1.35, 1.6, rnd=.6); 
    def ray(k): w = np.arctan2(k.x, k.y + 9); q_ = np.abs((w * 5.2 + .5) % 1 - .5) * np.hypot(k.x, k.y + 9) / 5.2; k.fix[:] = np.where(q_ < .75, 0, np.where(k.y > 15, 2, 1))
    tl.paint = ray

    # chân: một ủng, một chân gỗ
    (ax, ay, ar), (bx, by, br_) = g['feet']
    b = f.part('ung', 'dai', root @ T(ax, ay, 2) @ Rx(-ar)); b.limb((0, 11, -1), (0, 5, 0), 5, 5.4); b.ball((0, 3.4, 3.4), (6.8, 4.4, 8), k=2)
    f.part('co', 'vang', root @ T(ax, ay, 2) @ Rx(-ar), seam='ung').ring((0, 8, -.6), 4.4, 1.5, 1.6)
    w = f.part('go', 'go', root @ T(bx, by, 2) @ Rx(-br_)); w.limb((0, 12, 0), (0, 2, 0), 4.4, 3)
    f.part('co2', 'vang', root @ T(bx, by, 2) @ Rx(-br_), seam='go').ring((0, 6.6, 0), 3.8, 1.6, 1.8)

    # gai quanh thân, nằm sau thân
    L = 7 + 6 * P
    for i, a in enumerate((-66, -44, -22, 4, 27, 50, 130, 153, 176, 202, 224, 246)):
        r = np.radians(a); d = np.array([np.cos(r), np.sin(r), -.05]); f.part('gai%d' % i, 'gai', body).limb(d * (R - 3), d * (R + L), 4.4, .4)

    y0 = -R * .64; r0 = np.sqrt(R * R - y0 * y0)
    def skin(k):
        n = np.stack([k.x, k.y, k.z], -1) / R
        belly = n[:, 1] < .04 - .55 * n[:, 0] ** 2 - .9 * np.clip(.25 - n[:, 2], 0, 1)
        k.mat[belly] = f.mat('bung'); k.mat[k.y < y0] = f.mat('mu')   # dưới thắt lưng là quần xanh
        for u, v, r in ((-60, 22, 4.4), (-78, 44, 3.4), (62, 24, 4.4), (82, 42, 3.4), (0, 34, 2.6)):
            k.mat[(np.linalg.norm(n * R - on(u, v), axis=-1) < r) & ~belly] = f.mat('dom')
        strap = np.abs(n[:, 1] - (.32 + .42 * n[:, 0]))   # dây bịt mắt vắt chéo
        k.mat[(strap < .045) & (n[:, 2] > 0)] = f.mat('dai'); k.fix[(strap < .045) & (n[:, 2] > 0)] = 0
    th = f.part('than', 'da', body, skin); th.ball((0, 0, 0), R)
    if P > .3:
        for i, (u, v) in enumerate(((-34, -46), (34, -46), (-14, -60), (14, -60), (-52, -20), (52, -20))):
            f.part('gait%d' % i, 'gai', body).limb(on(u, v, -1), on(u, v, L * .8), 2.8, .5)

    # áo: vỏ đỏ ôm hai bên, hở bụng, viền vàng
    def coat(k):
        fr = np.abs(np.arctan2(k.x, k.z)); k.mat[(fr < .84) | (k.y > R * -.20 - 2.2)] = f.mat('vang')
    ao = f.part('ao', 'ao', body, coat); ao.ball((0, 0, 0), R + 1.9, shell=1.1)
    ao.box((0, R * -.20 + 60, 0), (90, 60, 90), 0, op='-')
    ao.box((0, y0 - 60, 0), (90, 60, 90), 0, op='-')
    ao.plate([(0, 0), (90 * np.sin(.72), 90 * np.cos(.72)), (0, 140), (-90 * np.sin(.72), 90 * np.cos(.72))], 90, m=Rx(90), op='-')
    f.part('dai', 'dai', body).lathe([(r0 - 3, y0 - 2.6), (r0 + 2.4, y0 - 2.6), (r0 + 3.4, y0 + 2.4), (r0 - 3, y0 + 2.4)], rnd=.5)
    kh = f.part('khoa', 'vang', body @ T(0, y0, r0 + 3.4)); kh.box((0, 0, 0), (5.4, 4.6, 1.4), 1); kh.box((0, 0, 2), (2.4, 1.7, 3), .2, op='-')
    # cầu vai
    for s_ in (-1, 1):
        e = f.part('vai%d' % s_, 'vang', body @ T(s_ * (R * .95), -R * .10, 5) @ Rz(-s_ * 24)); e.ball((0, 0, 0), (7, 3.4, 6.4))
        for a in np.linspace(-60, 240, 9): e.limb((5.4 * np.cos(np.radians(a)), -1, 5 * np.sin(np.radians(a))), (6.4 * np.cos(np.radians(a)), -5, 6 * np.sin(np.radians(a))), 1.5, 1.2)

    # mặt
    lx, ly = g['look']; ez = on(-22, 17); pz = on(25, 17); mz = on(0, -13)
    f.stamp(body, ez + (lx, ly, 2), EYE[g['eye']], K, near=30)
    f.stamp(body, pz + (0, 0, 2), PATCH, {'k': '#120d18'}, near=30)
    m_ = MOUTH[g['mouth']]; f.stamp(body, mz + (0, -g['dip'], 2), m_, K, center=((len(m_[0]) - 1) / 2, 3.5), near=30)

    # mũ
    ht = body @ T(0, R * .80 + g['hatlift'], 0) @ Rz(g['hat']) @ Rx(-4)
    f.part('chop', 'mu', ht).ball((0, 4, -2), (15, 14, 14))
    def brim(k): k.mat[pdist(HAT, k.x, k.y) < np.where(k.y > 1, 2.8, 1.5)] = f.mat('vang')
    bk = f.part('vanhsau', 'mu', ht @ T(0, 3, -10), brim); bk.plate(HAT * (.96, 1.08), 1.2, rnd=.6)
    fr = f.part('vanh', 'mu', ht @ T(0, 0, 13), brim); fr.plate(HAT, 1.3, warp=(-.016, .006, 0), rnd=.6)
    f.stamp(ht @ T(0, 0, 13), (0, 7.6, 3), ['.www.....w.', 'wwwww.w.wwk', 'wkwwwwwwww.', 'wwwww.w.wwk', '.www.....w.'], {'w': '#fff3cf', 'k': '#38408a'}, near=30)
    fe = f.part('long', 'long', ht @ T(-17, 8, 4))
    sp = curve([(0, -4, 0), (-2, 8, 0), (-9, 17, 0), (-19, 19, 0), (-28, 12, 0)], 60); n_ = len(sp)
    side = lambda i, w: sp[i] + np.array([-(sp[min(i + 2, n_ - 1)] - sp[max(i - 2, 0)])[1], (sp[min(i + 2, n_ - 1)] - sp[max(i - 2, 0)])[0], 0]) / np.linalg.norm(sp[min(i + 2, n_ - 1)] - sp[max(i - 2, 0)]) * w
    wd = lambda i: 7.4 * np.sin(np.pi * (.10 + .84 * i / (n_ - 1))) ** .7
    saw = lambda i: 1 - .55 * ((i % 12) / 12)
    out = [side(i, -wd(i) * saw(i + 3)) for i in range(0, n_)] + [side(i, wd(i) * saw(i)) for i in range(n_ - 1, -1, -1)]
    fe.plate(np.array(out)[:, :2], 1.2, rnd=.5)
    def plume(k):
        d = np.stack([np.hypot(k.x - s_[0], k.y - s_[1]) for s_ in sp[::3]], -1); i = d.argmin(-1); near = d.min(-1); c = sp[::3][i]; up = (k.y - c[:, 1]) + .3 * (c[:, 0] - k.x) > 0
        k.fix[:] = np.where(near < .8, 2, np.where(up, 1, 0)); k.fix[up & (near > 2.6) & (i % 5 < 3)] = 2
    fe.paint = plume

    # tay rời
    for s_, key in ((-1, 'L'), (1, 'R')):
        h = np.array(g['hand' + key], float) + (0, g['bob'], 0); inn = unit(at(body, (s_ * R * .8, 0, 0)) - h)
        c = f.part('cotay%d' % s_, 'ao', aim(h, inn, (0, 0, 1)), lambda k: k.mat.__setitem__(k.y < 4.4, f.mat('vang')))
        c.lathe([(0, 1.6), (6.2, 1.6), (6.4, 4), (5, 9.4), (0, 9.4)], rnd=.8)
        if s_ < 0:
            hk = f.part('moc', 'thep', aim(h - inn * .5, g['hook'], (1, 0, 0))); hk.tube([(0, -1, 0), (0, 4, 0), (-1.6, 8.5, 0), (2, 13, 0), (7.4, 12, 0), (8.6, 7, 0)], (2.3, 2.3, 2.3, 2.2, 1.9, .6), n=12)
            f.part('de', 'dai', aim(h, inn, (0, 0, 1))).ball((0, 0, 0), (4.6, 2.6, 4.6))
        else:
            sw = aim(h - inn * 2.4, g['blade'], g['edge'])
            f.part('chuoi', 'dai', sw).limb((0, -5, 0), (0, 4, 0), 2)
            B_ = BLADE * (1.15, 1); bl = f.part('luoi', 'thep', sw @ T(0, 6, 0)); bl.plate(B_, 1.4, rnd=.3)
            mid = lambda y: np.interp(y, [0, 12, 22, 30, 36], [.4, .4, 2, 6, 11]) * 1.15
            bl.paint = lambda k: k.fix.__setitem__(slice(None), np.where(k.x < mid(k.y) - 1.8, 2, np.where(k.x < mid(k.y) + 1.6, 1, 0)))
            gd = f.part('chan', 'vang', sw); gd.ball((0, 5.4, 0), (6.6, 2, 3.6)); gd.ball((0, -6, 0), 2.5)
            f.part('nam', 'da', sw @ T(0, 0, 1.6)).ball((0, -.4, 0), (5.8, 5.2, 4.8))
    if g['swipe']:
        c, r0_, r1, a0, a1 = g['swipe']; aa = np.radians(np.linspace(a0, a1, 26)); w_ = np.sin(np.linspace(0, .5, 26) * np.pi) ** .9
        P_ = np.vstack([np.c_[np.cos(aa), np.sin(aa)] * r1, (np.c_[np.cos(aa), np.sin(aa)] * (r1 - (r1 - r0_) * w_)[:, None])[::-1]])
        sm = f.part('vet', 'vet', np.linalg.inv(f.cam) @ T(*c)); sm.plate(P_, .6)
        sm.paint = lambda k: k.fix.__setitem__(slice(None), np.where((r1 - np.hypot(k.x, k.y)) / (r1 - r0_) < .34, 2, np.where((r1 - np.hypot(k.x, k.y)) / (r1 - r0_) < .7, 1, 0)))
    return f


def poses():
    o = {}
    for i in range(6):
        a = 2 * np.pi * i / 6; s, c = np.sin(a), np.cos(a); u = abs(s)
        o['move%d' % i] = dict(bob=2.4 * u, sq=.05 * (1 - u) - .02, roll=-4 * s, feet=((-10, 4.5 * max(0, s), -12 * c), (10, 4.5 * max(0, -s), 12 * c)), hatlift=1.6 * abs(np.sin(a - .7)),
                               hat=2.5 * np.sin(a - .8), tail=9 * np.sin(a - .7), handR=(42 + c, 25 + 2 * s, 10), handL=(-41 - c, 25 - 2 * s, 10), blade=(.30 + .08 * c, 1, 0))
    up = dict(eye='gian', mouth='phong', feet=((-11, 0, 0), (11, 0, 0)))
    o['wind0'] = dict(up, puff=.35, bob=1, sq=-.03, roll=4, handR=(40, 42, 8), blade=(-.1, 1, 0), edge=(-1, -.1, 0), handL=(-41, 28, 10), hatlift=2)
    o['wind1'] = dict(up, puff=.8, bob=2, sq=-.02, roll=8, handR=(40, 60, 8), blade=(-.55, 1, 0), edge=(-1, -.55, 0), handL=(-46, 31, 10), hatlift=4, hook=(-.6, 1, 0))
    o['wind2'] = dict(up, puff=1, bob=2.4, sq=-.02, roll=10, handR=(38, 66, 8), blade=(-.8, .9, 0), edge=(-.9, -.8, 0), handL=(-48, 33, 10), hatlift=5, hook=(-.7, 1, 0))
    o['strike0'] = dict(puff=.1, bob=-1, sq=.06, roll=-10, mouth='gao', handR=(42, 22, 20), blade=(1, .1, 0), edge=(0, 1, 0), handL=(-38, 30, 0), hatlift=3, hat=5, tail=-14, feet=((-13, 0, 10), (12, 0, -10)), swipe=((16, 38, 40), 36, 63, 108, -4))
    o['strike1'] = dict(puff=0, bob=-2, sq=.09, roll=-7, mouth='gao', handR=(40, 13, 20), blade=(.9, -.4, 0), edge=(.4, .9, 0), handL=(-39, 27, 2), hat=2, tail=-8, feet=((-13, 0, 8), (12, 0, -8)), swipe=((16, 38, 40), 46, 63, 26, -34))
    o['stun'] = dict(puff=-.15, bob=-1, sq=.13, roll=5, eye='xiu', mouth='xiu', handR=(37, 8, 12), blade=(1, -.12, 0), edge=(.1, 1, 0), handL=(-36, 9, 12), hook=(-1, .1, 0), hat=14, hatlift=0, tail=16)
    return o


if __name__ == '__main__':
    from xem import main
    main(noc, poses())
