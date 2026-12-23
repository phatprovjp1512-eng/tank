"""Nấm Mẹ. Một ý: bà mẹ nấm khó tính, đội cái mũ to như tán ô, tay cầm muôi gỗ, đàn con mọc trên mũ."""
from sculpt import *

MATS = {
    'mu': Mat('#7436a8 #a552d2 #cf7bea #f0b0f7', cuts=[.36, .58, .86]),
    'dom': Mat('#e0a94e #ffe07a #fff6c4', cuts=[.38, .66]),
    'phien': Mat('#a35a86 #e59ab0 #ffd0c8', cuts=[.36, .62]),
    'than': Mat('#cf9a7c #f3d3a4 #fff0cc', cuts=[.36, .60]),
    'ma': Mat('#e8877c #ff9f92 #ffb3a4'),
    'la': Mat('#2c7a45 #4fb04a #9bdc5a', cuts=[.40, .72]),
    'go': Mat('#7d4630 #bb7a42 #ecb56c', cuts=[.40, .72]),
    're': Mat('#8d5a48 #c78b62 #efbf8a', cuts=[.40, .72]),
    'cam': Mat('#c4502c #f58a34 #ffc258', cuts=[.40, .72]),
    'con': Mat('#c43f63 #f26d7e #ffa79d', cuts=[.40, .72]),
    'bui': Mat('#b48ad6 #e2c6f4 #fdf2ff', cuts=[.34, .58]),
}
K = {'k': '#120d18', 'w': '#ffffff', 'p': '#a552d2', 'q': '#cf7bea', 'r': '#e0526a', 'd': '#7a1f3c', 't': '#fff3cf', 'l': '#ff9f92', 'e': '#5b2b80'}
EYE = {  # mắt bên trái hình; mat_phai() lật cho bên kia, giữ đốm sáng cùng phía
    'nghiem': ['k...........', '.kk.kkkkkk..', '..kkpppppqk.', '.kpppppppqqk', 'kkkkkkkkkkkk', '..kkkkkkkkk.', '..kkwwkkkkk.', '..kkwwkkkkk.', '..kkkkkkeek.', '..kkkkkeeek.', '...kkkkkkk..'],
    'gian': ['.kkk........', 'k.kkkkk.....', '.kkpppkkk...', '..kpppppkkk.', '..kkkppppqqk', '..kkkkkkpqqk', '..kkkkkkkkkk', '..kkwwkkkkk.', '..kkwwkkkkk.', '..kkkkkeeek.', '...kkkkkkk..'],
    'nham': ['............', '............', '....kkkkkk..', '..kkpppppqk.', '.kpppppppqqk', '.kppppppppqk', '..kkppppppk.', 'kk.kkkkkkk..', '.kk.k..k.k..', '............', '............'],
    'xiu': ['............', '............', '..kkk...kkk.', '...kkk.kkk..', '....kkkkk...', '.....kkk....', '....kkkkk...', '...kkk.kkk..', '..kkk...kkk.', '............', '............'],
}
MOUTH = {
    'mim': ['...kkkkk...', '.kkkrrrkkk.', 'kkk.....kkk', 'k.........k'],
    'chum': ['..kkkkk..', '.krrrrrk.', 'krrkkkrrk', 'krrkkkrrk', '.krrrrrk.', '..kkkkk..'],
    'la': ['...kkkkkkkkk...', '.kkkdddddddkkk.', 'kkddttttttttdkk', 'kdddddddddddddk', 'kdddddddddddddk', 'kddddllllldddk.', '.kddlllllllddk.', '..kkkkkkkkkkk..'],
    'xiu': ['..kk...kk..', '.kkkk.kkkk.', 'kk..kkk..kk', '....klllk..', '....klllk..', '.....kkk...'],
}


def mat_phai(rows):
    out = []
    for r in rows:
        n = r.count('w'); q = r.replace('w', 'k')[::-1]
        if n: i = q.index('k') + 2; q = q[:i] + 'w' * n + q[i + n:]
        out.append(q)
    return out


def nam(**q):
    g = dict(yaw=7, bob=0, sq=0, roll=0, cap=0, capy=0, caproll=0, flare=0, eye='nghiem', mouth='mim', feet=((-11, 0, 0), (11, 0, 0)),
             handR=(41, 21, 12), spoon=(.25, 1, 0), side=(1, -.25, 0), handL=(-39, 18, 12), sway=0, kid=0, puffs=())
    g.update(q); f = Fig(176, 144, (84, 130), MATS, pitch=8)
    sx, sy = 1 + g['sq'], 1 - g['sq']; root = Ry(g['yaw']); body = root @ T(0, 4 + g['bob'], 0) @ Rz(g['roll']) @ S(sx, sy, sx)

    for i, (x, y, r) in enumerate(g['feet']):   # chân rễ
        ft = f.part('chan%d' % i, 're', root @ T(x, y, 2) @ Rx(-r)); ft.ball((0, 4, 2), (7.4, 5, 7.6)); ft.ball((-4.4 if i == 0 else 4.4, 2.6, 6), (3.4, 2.8, 4), k=1.6)

    # thân: cái cuống phồng ở dưới
    prof = np.vstack([[(0, 2)], curve([(15, 2.5), (22.4, 7), (24.4, 15), (23, 27), (21, 39), (20, 48)], 14), [(0, 48)]])
    def stem(k):
        for s_ in (-1, 1): k.mat[(((k.x - s_ * 15) / 4) ** 2 + ((k.y - 23) / 2.8) ** 2 < 1) & (k.z > 0)] = f.mat('ma')
        k.fix[k.y > 40.5 + 1.6 * g['capy'] + 1.2 * np.cos(k.x * .16)] = 0   # bóng của mũ
    th = f.part('than', 'than', body, stem); th.lathe(prof, rnd=.6)

    # khăn lá quanh cổ dưới, cài hạt dẻ
    for i, u in enumerate((-118, -84, 84, 118, -52, 52, -20, 20)):
        lf = f.part('la%d' % i, 'la', body @ Ry(u) @ T(0, 13.6, 23.4) @ Rx(-20) @ Rz(0))
        leaf = loop([(-7.6, 0), (0, 2), (7.6, 0), (7, -5.4), (0, -11.6), (-7, -5.4)], 30); lf.plate(leaf, .9, warp=(-.03, 0, 0), rnd=.5)
        lf.paint = lambda k: k.fix.__setitem__(np.abs(k.x) < .62, 0)

    # mũ nấm
    F = g['flare']; ch = 27 + g['cap']; cr = 41 + 5 * F - g['cap'] * .35
    ct = body @ T(0, 38.5 + g['capy'], 0) @ Rz(g['caproll'])
    f.part('phien', 'phien', ct, lambda k: k.fix.__setitem__(np.sin(np.arctan2(k.x, k.z) * 26) > .35, 0)).lathe(
        np.vstack([[(0, 8)], [(cr * .86, 7), (cr * .80, 1.5 - 2 * F), (cr * .5, -.6 - 2 * F)], [(0, -1 - 2 * F)]]), rnd=.5)
    top = np.vstack([[(0, 5)], curve([(cr * .9, 3 + 5 * F), (cr, 4.6 + 5 * F), (cr * 1.0, 9 + 5 * F), (cr * .86, ch * .66), (cr * .56, ch * .95), (cr * .22, ch * 1.12), (0, ch * 1.15)], 26)])
    spots = [(-24, 17, 7.4), (6, 23, 8.6), (31, 14, 6.4), (-46, 13, 5.2), (-5, 11.5, 4), (52, 24, 5), (-14, 32, 4.6), (18, 33, 3.6), (72, 13, 5), (-74, 22, 5), (19, 9.4, 2.8)]
    def dots(k):
        for u, y, r in spots:
            y = y * ch / 27; rr = np.interp(y, top[1:, 1], top[1:, 0]) if y < top[-1, 1] else 0; c = np.array([rr * np.sin(np.radians(u)), y, rr * np.cos(np.radians(u))])
            k.mat[np.sqrt((k.x - c[0]) ** 2 + ((k.y - c[1]) * 1.12) ** 2 + (k.z - c[2]) ** 2) < r] = f.mat('dom')
    cap = f.part('mu', 'mu', ct, dots); cap.lathe(top, waves=(5, 1.4, .9, 1.2 + g['sway'], cr), rnd=.8)

    # đàn con mọc trên mũ
    for i, (x, y, z, s, tilt, m_) in enumerate(((-26, ch * .84, 8, 1.0, 20, 'con'), (25, ch * .90, 7, 1.12, -20, 'cam'), (2, ch * 1.12, 0, .86, -3, 'con'))):
        km = ct @ T(x, y + 2.6 + g['kid'] * (1 + .4 * i), z) @ Rz(tilt + g['kid'] * (3 if i % 2 else -3)) @ S(s)
        b_ = f.part('be%d' % i, 'than', km); b_.limb((0, -4, 0), (0, 7, 0), 5, 4.4)
        c_ = f.part('bemu%d' % i, m_, km); c_.lathe(np.vstack([[(0, 8.4)], curve([(7.6, 8), (8.2, 9), (6.8, 12.4), (3.6, 14.6), (0, 15.2)], 12)]), rnd=.5)
        if g['eye'] == 'xiu': f.stamp(km, (0, 4.4, 5), ['k.k'], K, near=20)
        else: f.stamp(km, (0, 4.6, 5), ['k..k', 'k..k'], K, near=20)

    # mặt
    ey = 31.5; ez = 22
    e = EYE[g['eye']]; f.stamp(body, (-10.4, ey, ez), e, K, near=30)
    f.stamp(body, (10.4, ey, ez), mat_phai(e), K, near=30)
    m_ = MOUTH[g['mouth']]; f.stamp(body, (0, 21.4, 24), m_, K, center=((len(m_[0]) - 1) / 2, 2), near=30)

    # tay rễ rời thân
    for s_, key in ((-1, 'L'), (1, 'R')):
        h = np.array(g['hand' + key], float) + (0, g['bob'], 0); inn = unit(at(body, (s_ * 18, 26, 0)) - h)
        c = f.part('cot%d' % s_, 'la', aim(h, inn, (0, 0, 1))); c.lathe([(0, 3), (6.4, 3), (5.4, 7.4), (0, 7.4)], rnd=.8)
        if s_ > 0:
            sp = aim(h - inn, g['spoon'], g['side']); f.part('can', 'go', sp).limb((0, -9, 0), (0, 25, 0), 2.1, 1.9)
            bw = f.part('muoi', 'go', sp @ T(0, 32, 0)); bw.ball((0, 0, 0), (8.6, 10, 4.6)); bw.ball((0, .6, 5.4), (6.2, 7.4, 4.4), op='-', k=.6)
            bw.paint = lambda k: k.fix.__setitem__(((k.x / 6.2) ** 2 + ((k.y - .6) / 7.4) ** 2 < 1) & (k.z > 0), 0)
            hd = f.part('nam', 'than', sp @ T(0, 0, 1.6)); hd.ball((0, 0, 0), (6.8, 5.8, 5.6)); hd.limb((-3, 2, 4), (3.4, 3.4, 4.6), 2.4, 2, k=1)
        else:
            hd = f.part('nam2', 'than', T(*(h - inn * .6))); hd.ball((0, -.6, 0), (7, 6.6, 6)); hd.limb((4, 1, 3), (7.4, 4.4, 4), 2.8, 2.1, k=1.4)
    for i, (x, y, r) in enumerate(g['puffs']):
        b_ = f.part('bui%d' % i, 'bui', T(x, y, 30)); b_.ball((0, 0, 0), r); b_.ball((r * .8, -r * .3, 0), r * .66, k=1); b_.ball((-r * .8, -r * .2, 0), r * .6, k=1)
    return f


def poses():
    o = {}
    for i in range(6):
        a = 2 * np.pi * i / 6; s, c = np.sin(a), np.cos(a); u = abs(s)
        o['move%d' % i] = dict(bob=2 * u, sq=.05 * (1 - u) - .02, roll=-4 * s, caproll=-2.4 * np.sin(a - .7), capy=1.3 * abs(np.sin(a - .6)), feet=((-11, 4 * max(0, s), -10 * c), (11, 4 * max(0, -s), 10 * c)),
                               handR=(41 + c, 21 + 2 * s, 12), handL=(-39 - c, 18 - 2 * s, 12), spoon=(.25 + .07 * c, 1, 0), sway=.15 * s, kid=1.2 * max(0, np.sin(2 * a - 1)))
    o['wind0'] = dict(eye='gian', mouth='chum', bob=-1, sq=.06, cap=-3, capy=-1, roll=3, handR=(42, 32, 12), spoon=(.0, 1, 0), side=(1, 0, 0), handL=(-40, 24, 14))
    o['wind1'] = dict(eye='nham', mouth='chum', bob=-1.6, sq=.11, cap=-6, capy=.5, roll=5, handR=(43, 46, 12), spoon=(-.4, 1, 0), side=(1, .4, 0), handL=(-42, 34, 14), kid=-1)
    o['wind2'] = dict(eye='nham', mouth='chum', bob=-2, sq=.14, cap=-8, capy=1, roll=6, handR=(42, 52, 12), spoon=(-.6, 1, 0), side=(1, .6, 0), handL=(-43, 39, 14), kid=-1.6)
    o['strike0'] = dict(eye='gian', mouth='la', bob=3, sq=-.09, cap=5, capy=4, flare=1, roll=-5, handR=(45, 24, 22), spoon=(.95, .35, 0), side=(.35, -.95, 0), handL=(-46, 28, 14), kid=5, feet=((-14, 0, 0), (13, 0, 0)),
                        puffs=((-52, 50, 6), (54, 56, 5), (-60, 66, 4), (-30, 84, 4.4), (36, 86, 5)))
    o['strike1'] = dict(eye='gian', mouth='la', bob=1, sq=-.03, cap=2, capy=2, flare=.6, roll=-4, handR=(44, 16, 22), spoon=(1, .0, 0), side=(0, -1, 0), handL=(-45, 24, 14), kid=2, feet=((-14, 0, 0), (13, 0, 0)),
                        puffs=((-62, 56, 4.4), (64, 62, 3.6), (-68, 76, 3), (-38, 94, 3), (44, 95, 3.4)))
    o['stun'] = dict(eye='xiu', mouth='xiu', bob=-1.5, sq=.12, cap=-3, capy=0, caproll=9, roll=4, handR=(38, 8, 14), spoon=(1, -.1, 0), side=(-.1, -1, 0), handL=(-37, 9, 14), sway=.5)
    return o


if __name__ == '__main__':
    from xem import main
    main(nam, poses())
