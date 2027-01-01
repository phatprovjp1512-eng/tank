"""Who they are: colours, clothes, what they carry. One function each; build.py asks for a pose at a time."""
import math
from dang import SKIN, limb, rgb, stamp
from nguoi import Person

R = lambda s: [rgb(c) for c in s.split()]                                    # noqa: E731
MAU = {k: R(v) for k, v in {
    'xanhtoc': '1a1830 2b2c50 3f4474 5f6eaa 94a8dc', 'nautoc': '3a1c22 5e2f2a 874a30 b4703c dca05a', 'dentoc': '17131f 2a2438 3f3652 5e5274 8c7e9c',
    'bactoc': '4a4458 77708a a8a2b4 d2cdd6 f8f4ee', 'vang': '6e3a24 b06c2a e8a63a f9cc5e ffeca4', 'cham': '161a34 27305a 3a4a80 5468a8 7f96cc',
    'do': '4a1428 86232f c23c3a e2604a f69a6a', 'bien': '1c3a6e 2b66a8 3f95dc 70c0f2 b8e8fb', 'hong': '6e2444 b04266 e6708a f79aa4 ffd0c8',
    'kem': '7a5a56 bd9a84 ecd6b0 fbeed0 fffbee', 'gach': '5a1e22 943428 cf5534 ec8248 fbb878', 'kaki': '3e2c2a 6a4c38 9a7650 c29c68 e2c48e',
    'da': '2e1a20 55302a 84502f b0753f d8a263', 'ung': '23151c 432530 6b3c38 91594a b57e62', 'luc': '12303c 1c5058 2f7c78 55a894 94d4b4',
    'man': '2c1636 4c2758 753f7c a062a0 cc94c4', 'xam': '1e1e2c 343648 50546a 747a92 a0a8bc', 'trang': '545670 9298b0 d0d4de f0f2f2 ffffff',
    'kim': '5e3420 a4662a e0a23a f7cf60 fff0a8', 'dau': '5a3418 946020 cf9426 edba42 ffe084', 'hoaca': '463a7a 7668b4 a79ae0 cfc8f4 f4f0ff',
    'la': '18302c 2a5038 467a44 6fa556 a8cf7c', 'bacha': '14463e 24766a 3fae92 7cd8b4 c4f4d8', 'thep': '2a2e40 545c74 8c96ac c4ccd8 f2f6fa',
}.items()}


def look(hair, skin='sang', iris='#4f6d8c', **cloth):
    out = {'hair': MAU[hair], 'skin': [rgb(c) for c in SKIN[skin]], 'eye': [rgb('#2a1a2c'), rgb('#ffffff'), rgb(iris), rgb('#a4504a')]}
    out.update({k: MAU[v] for k, v in cloth.items()})
    return out


# ---- things on heads --------------------------------------------------------------------------------------
def tops(st):
    n = len(st[0])
    return {c: min(j for j, row in enumerate(st) if row[c] != '.') for c in range(n) if any(row[c] != '.' for row in st)}


def phones(p, x, y, st):
    """Headphones too large for her: a hoop over the hair, a cup on each ear. Cloth b, the cushion cloth d."""
    t = tops(st)
    if p.view == 'ben':
        hoop = {(x + 9 + i + (1 if j < 2 else 0), y - 1 + j): ('b', (3, 2, 1)[i]) for i in range(3) for j in range(11)}
        p.lay(hoop, True)
        p.put(['.iioo..', 'iooooi.', 'io777oi', 'uo767ou', 'uo676iu', 'ui666iu', '.uiiiy.', '..uyy..'], x + 7, y + 8, seam=True)
        return
    hoop = {}
    for c in range(3, 21):
        hoop[x + c, y + t[c] - 1] = ('b', 4 if 7 < c < 11 else 3)
        hoop[x + c, y + t[c]] = ('b', 2 if c < 15 else 1)
    for c, cc in ((2, 0), (21, 23)):
        for j in range(t[3] + 1, 10):
            hoop[x + (1 if c == 2 else 21), y + j] = ('b', 3 if c == 2 else 1)
            hoop[x + (2 if c == 2 else 22), y + j] = ('b', 2 if c == 2 else 1)
    p.lay(hoop, True)
    p.put(['.oi7', 'pooi', 'poi7', 'ooi7', 'oii7', 'iiu7', '.uy.'], x - 1, y + 8, seam=True)
    p.put(['7iu.', 'uiiu', '7iiu', '7iuy', '7uuy', '7uyy', '.yy.'], x + 21, y + 8, seam=True)


def mask(p, x, y, down=False):
    """A sleeping mask with two closed eyes stitched on it: pushed up on the hair, or where it belongs. Cloth e."""
    y += 7 if down or p.act == 'ngu' else 0
    if p.view == 'truoc':
        p.put(['...WETTTTTTTTTTTTEW...', '..WERTTTTTTTTTTTRREW..', '..WE#TT#RTTTR#TT#REW..', '..WER##RRTTRRR##REEW..', '...WEEEEEW..WEEEEEW...'], x + 1, y + 3, seam=True)
    elif p.view == 'ben':
        p.put(['WWWWWWWWWWWERTTTE.', 'EEEEEEEEEEERTTTTRE', '..........WR#TT#RE', '..........WER##REW', '...........WEEEEW.'], x + 3, y + 4, seam=True)
    else:
        p.put(['WEEEEEEEEEEEEEEEEWWW', 'QWWWWWWWWWWWWWWWWQQQ'], x + 2, y + 5, seam=True)


def collar(p, m, w=4):
    """A scarf or a wide collar round the neck."""
    if p.view == 'ben':
        p.lay({(round(p.c - 3 + i), p.n + j): (m, (3 if i < 3 else 2) - (1 if j == 2 else 0)) for i in range(8) for j in range(3) if not (j == 2 and i in (0, 7))}, True)
    else:
        p.lay({(round(p.c - w + i + 0.5), p.n + j): (m, (3 if i < w else 2) - (1 if j == 2 else 0)) for i in range(2 * w) for j in range(3) if not (j == 2 and i in (0, 2 * w - 1))}, True)


def swing(p):
    """How far cloth hangs behind the walk, -1..1."""
    return math.sin(2 * math.pi * (p.k + 1) / 8) if p.act == 'di' else 0


# ---- Sáo: a radio on her back, a yellow raincoat mended with a mint patch ----------------------------------
def _sao(view, act, k, long=False):
    p = Person({'toc': 'bob', 'paint': look('xanhtoc', iris='#3a9c8c', a='vang', b='gach', c='bacha', d='xam', e='trang', quan='cham', giay='do', may='la')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    st = __import__('dau').BOB[view]
    x, y = p.spot()

    def hairdown():                                         # seven years of hair, down to the knees
        if view == 'ben':
            out = p.cloth('hair', n - 4, 23, lambda j: (8.2 + j * 0.10 + max(0, s) * j * 0.10, 0.5 - max(0, j - 14) * 0.6), folds=[(-7, 2, 22, 3), (-5, 6, 23, 1), (-3, 1, 19, 3), (-2, 4, 21, 1), (0, 1, 15, 1)], hem=False)
        else:
            sway = swing(p) * 0.16                            # the ends swing with the step
            out = p.cloth('hair', n - 4, 23, lambda j: (10.2 - (0.8 if j < 3 else 0) - max(0, j - 17) * 0.4 + max(0, j - 7) * sway, 10.2 - (0.8 if j < 3 else 0) - max(0, j - 17) * 0.4 - max(0, j - 7) * sway), folds=[(-8, 0, 20, 3), (-6, 4, 23, 1), (-4, 0, 17, 4 if view == 'sau' else 3), (-3, 3, 22, 3), (-1, 5, 23, 1), (1, 0, 18, 3), (3, 4, 23, 1), (5, 0, 20, 2), (7, 2, 23, 0)], hem=False)
        low = max(y for _, y in out)                         # the ends are not cut with a ruler
        for (x_, y_) in out:
            if y_ > low - 3 + (x_ * 7 % 4) - (1 if x_ % 3 else 0):
                p.s.p.pop((x_, y_), None)

    def radio():
        if view == 'ben':
            p.cloth('may', n + 1, 11, [(3, 3)], x=c - 6.5); aerial(c - 9)
        elif view == 'sau':
            p.cloth('may', n + 1, 12, [(5, 5)]); aerial(c - 5)
            p.lay({(round(c - 3) + i, n + 4 + j): ('d', 0) for i in range(5) for j in (0, 2, 4)}, False)
            p.dots([(c + 3, n + 4)], ('b', 4)); p.dots([(c + 3, n + 7)], ('a', 4))
        else:
            aerial(c - 9)

    def aerial(ax):
        p.lay({(round(ax), q): ('e', 2 if q % 5 else 1) for q in range(n - 14, n + 3)}, False)
        p.lay({(round(ax) + i, n - 16 + j): ('b', 3 - j) for i in (0, 1) for j in (0, 1)}, False)

    if view != 'sau':
        if long and view != 'ben':
            hairdown()
        radio()
        if long and view == 'ben':
            hairdown()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('quan', 'giay', bare=5, r=5)
    wide = (lambda j: (4.6 + j * 0.16 + max(0, s), 4.6 + j * 0.14 + max(0, -s))) if view == 'ben' else (lambda j: (5.6 + max(0, j - 6) * 0.22, 5.6 + max(0, j - 6) * 0.22))
    p.cloth('a', n + 1, 15, wide, folds=[(0 if view == 'truoc' else 3 if view == 'ben' else 99, 2, 15, 1), (-3, 9, 15, 2), (3, 8, 14, 1)])
    if view == 'truoc':
        p.dots([(c + 1, n + 5), (c + 1, n + 9)], ('c', 3))
        p.put(['cvv', 'vcv', 'xvv'], c - 5, n + 11)                     # the mint patch
        p.dots([(c - 2, n + 1), (c + 2, n + 1)], ('a', 4))
    if view == 'sau':
        p.arms(m='a')
    collar(p, 'c')
    if view == 'sau':
        radio()
        if long:
            hairdown()
    talk = act == 'lam'
    if view == 'truoc':
        if talk:
            p.arm(-1, m='a')
            p.head(); phones(p, x, y, st)
            u = k % 2
            p.put(['.789.', '78899', '68889', '.678.', '..67.', '..67.', '..67.'], c + 2.4, n - 5 + u, seam=True)      # the handset, held to her mouth
            p.arm(1, (5.4, 3.6 + u), bend=-2.6, m='a')
        else:
            p.arms(m='a'); p.head(); phones(p, x, y, st)
    else:
        p.head(); phones(p, x, y, st)
        if view == 'ben':
            p.arm(-1, m='a')
    if long and view == 'truoc':                              # two locks before the shoulders, one gone grey
        for q, m in ((-1, 'hair'), (1, 'hair')):
            p.cloth(m, n - 1, 14, lambda j: (1.6 - max(0, j - 10) * 0.4, 1.6 - max(0, j - 10) * 0.4), x=c + q * 8.0, seam=True)
        p.lay({(round(c + 7.5), n + j): ('e', 3 if j < 9 else 2) for j in range(0, 12)}, False)
    return p


def sao(view, act, k):
    return _sao(view, act, k)


def saodai(view, act, k):
    return _sao(view, act, k, True)


# ---- Bé Na of seat 9 ---------------------------------------------------------------------------------------
def bena(view, act, k):
    p = Person({'toc': 'bob', 'than': 8, 'chan': 8, 'rong': 4.8, 'paint': look('nautoc', iris='#5a4a6a', a='hong', b='bien', c='kem', d='do', e='hoaca')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a', short=True, w=3)
    p.legs('c', 'd', bare=0, r=4)
    p.cloth('a', n + 1, 11, (lambda j: (3.4 + j * 0.34 + s * 0.6, 3.4 + j * 0.34 - s * 0.6)) if view == 'ben' else (lambda j: (4.6 + max(0, j - 4) * 0.55, 4.6 + max(0, j - 4) * 0.55)), folds=[(-2, 6, 11, 2), (1, 6, 11, 1), (4, 7, 11, 1)])
    w = 6 if view == 'ben' else 8                                 # a wave along the hem
    p.dots([(c + i, n + 9 + (1 if (i % 4) < 2 else 0)) for i in range(-w, w + 1)], ('c', 3))
    if view == 'truoc':
        p.put(['cc', 'vv'], c - 3, n + 1); p.put(['cc', 'vv'], c + 2, n + 1)
    paper = act in ('dung', 'lam', 'di', 'ngoi') and view == 'truoc'
    if paper:
        u = (k % 2) if act == 'lam' else 0
        p.head(); mask(p, x, y)
        p.put(['zccccccccx', 'cvvvvrrvvx', 'cviivvvvvx', 'cuuuuuuuux', 'zxxxxxxxxz'], c - 5, n + 4, seam=True)
        p.dots([(c + 2, n + 5), (c + 3, n + 5)], ('d', 3))
        p.arm(-1, (-4.8, 6.6), m='a', short=True, w=3, bend=1.2); p.arm(1, (4.6 - u * 2, 6.6 - u), m='a', short=True, w=3, bend=1.2)
    else:
        if view == 'truoc':
            p.arms(m='a', short=True, w=3)
        elif view == 'sau':
            p.arms(m='a', short=True, w=3)
        p.head(); mask(p, x, y)
        if view == 'ben':
            p.arm(-1, m='a', short=True, w=3)
    for q in ((-1, 1) if view != 'ben' else (0,)):                    # two bunches of hair
        bx = c + q * 11.5 if q else c - 9.5
        p.put(['.uu.', '2332', '3443', '2343', '2332', '.22.', '..1.'], bx - 1.5, y + 9 + (1 if s > 0.5 else 0), flip=q > 0, seam=True)
    return p


# ---- two guests ----------------------------------------------------------------------------------------------
def _hoa(p, m, m2, spots):
    """The pattern of a holiday: small flowers that follow the cloth."""
    for i, (dx, dy) in enumerate(spots):
        x, y, q = round(p.c + dx), p.n + dy, m2 if i % 2 else m
        p.dots([(x, y), (x + 1, y), (x, y + 1)], (q, 3)); p.dots([(x + 1, y + 1)], (q, 1))


# ---- what stands out above a head: five guests in the same holiday shirt must not have the same black shape ----
def behind(p, cells):
    """Hair that goes behind everything that is already there."""
    p.s.p.update({q: m for q, m in cells.items() if q not in p.s.p and 0 <= q[0] < p.s.w and 0 <= q[1] < p.s.h})


def curls(p, x, y):
    """A round head of curls, as wide as the shoulders."""
    cx, cy, out = x + 11.5 + (-1.5 if p.view == 'ben' else 0), y + 7.5, {}
    for j in range(-14, 9):
        for i in range(-15, 16):
            a = math.atan2(j, i)
            r = math.hypot(i / 1.05, j) + 0.9 * math.cos(a * 11)                # the edge goes in and out, curl by curl
            if r < 12.4 and not (p.view == 'ben' and i > 8 and j > 1):
                lit = -i * 0.5 - j
                out[math.floor(cx + i + 0.5), math.floor(cy + j + 0.5)] = ('hair', 3 if lit > 9 and (i + j) % 4 < 2 else 2 if lit > 0 else 1)
    behind(p, out)


def knot(p, x, y):
    """Hair tied up on the crown."""
    at = x + (9 if p.view == 'truoc' else 5 if p.view == 'ben' else 9)
    p.s.lay(stamp(['..332..', '.34332.', '.33321.', '..222..', '..ddd..'], at, y - 5), True)


def tufts(p, x, y):
    """Nobody told him about combs."""
    rows = ['....3......3....', '.3..33..3.33..3.', '.33.333333332.33', '..33333333322222'] if p.view != 'ben' else ['..3....3......', '.333..33..3...', '..3333333333..', '..33333333332.']
    p.s.lay(stamp(rows, x + (4 if p.view != 'ben' else 3), y - 3), False)


def bow(p, x, y, m='d'):
    """A ribbon over the ear."""
    at = (x + 15, y - 1) if p.view == 'truoc' else (x + 2, y) if p.view == 'ben' else (x + 1, y - 1)
    key = {'d': '67890'}[m]
    p.s.lay(stamp([r.translate(str.maketrans('01234', key)) for r in ['.33...33', '34433443', '.3321233', '..32.123', '.32...12']], *at), True)


def _ao(view, act, k, toc='dai', paint=None, more=None, long=17, **shape):
    p = Person({'toc': toc, 'rong': 5.2, 'paint': paint, **shape}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a', short=True, w=3)
    p.legs('c', 'b', bare=0, r=4)
    p.cloth('a', n + 1, long, (lambda j: (3.6 + max(0, j - 8) * 0.34 + s * 0.8, 3.8 + max(0, j - 8) * 0.34 - s * 0.8)) if view == 'ben' else (lambda j: (5.2 - (0.7 if 7 < j < 11 else 0) + max(0, j - 10) * 0.5, 5.2 - (0.7 if 7 < j < 11 else 0) + max(0, j - 10) * 0.5)),
            folds=[(-3, 11, 17, 2), (0, 11, 17, 1), (3, 12, 17, 1)])
    p.dots([(c + i, n + 9) for i in range(-6, 7)], ('d', 2))                                                         # a cord round the waist
    _hoa(p, 'c', 'd', [(-4, 4), (2, 5), (-2, 12), (3, 13), (-6, 14), (0, 15)] if view != 'ben' else [(-2, 5), (1, 12), (-3, 14)])
    if view == 'truoc':
        p.put(['.SS.', 'dSSd'], c - 1.5, n + 1)
    if view != 'ben':
        if act == 'lam':
            p.arm(-1, m='a', short=True, w=3); p.head(eyes='nham'); more and more(p, x, y); mask(p, x, y); p.arm(1, (6.0, -3.6 + k % 2), m='a', short=True, w=3, bend=-3)
            return p
        p.arms(m='a', short=True, w=3)
    p.head(); more and more(p, x, y); mask(p, x, y)
    if view == 'ben':
        p.arm(-1, m='a', short=True, w=3)
    return p


def _somi(view, act, k, toc='ngan', paint=None, face=None, more=None, belly=0, **shape):
    p = Person({'toc': toc, 'rong': 6.2, 'paint': paint, **shape}, view, act, k)
    w = p.wide
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a', short=True)
    p.legs('f', 'b', bare=5 if p.leg > 10 else 3, r=5)
    fat = lambda j: belly * math.sin(math.pi * min(1, max(0, j - 2) / (p.tall - 1))) if belly else -(0.6 if j > 5 else 0)   # noqa: E731
    p.cloth('a', n + 1, p.tall + 1, (lambda j: (w - 1.4, w - 1.2 + (fat(j) * 1.3 if belly else 0))) if view == 'ben' else (lambda j: (w + fat(j), w + fat(j))), folds=[(1 if view == 'truoc' else 99, 2, 12, 0), (-3, 7, 12, 2), (4, 6, 11, 1)])
    _hoa(p, 'c', 'd', [(-5, 4), (3, 4), (-3, 8), (4, 9)] if view != 'ben' else [(-3, 4), (1, 7), (-2, 10)])
    if view == 'truoc':
        p.put(['TSSSST', '.dSSd.', '..dd..'], c - 2.5, n + 1)
        p.dots([(c - 3, n + 1), (c - 2, n + 2), (c + 3, n + 1), (c + 3, n + 2)], ('a', 4))
    if view != 'ben':
        if act == 'lam':
            p.arm(-1, m='a', short=True); p.head(eyes='nham'); more and more(p, x, y); mask(p, x, y); face and face(p, x, y); p.arm(1, (6.0, -3.4 + k % 2), m='a', short=True, bend=-3)
            return p
        p.arms(m='a', short=True)
    p.head(); more and more(p, x, y)
    if act == 'ngu' and face:                              # asleep the mask lies over whatever grows on the face
        face(p, x, y)
    mask(p, x, y)
    if act != 'ngu' and face:
        face(p, x, y)
    if view == 'ben':
        p.arm(-1, m='a', short=True)
    return p


def khacha(view, act, k):
    return _ao(view, act, k, 'dai', look('nautoc', iris='#7a5638', a='bien', b='kem', c='kem', d='kim', e='hoaca'))


def khachb(view, act, k):
    """Broad, with a head of curls."""
    return _somi(view, act, k, 'ngan', look('dentoc', 'nau', iris='#5a3a2c', a='gach', b='da', c='kem', d='kim', e='hoaca', f='kaki'), more=curls, rong=7)


def khachc(view, act, k):
    """Short dark hair with a yellow bow, a long rose dress."""
    return _ao(view, act, k, 'bob', look('dentoc', iris='#5a4a7a', a='hong', b='trang', c='kem', d='vang', e='hoaca'), more=bow, long=20)


def khachd(view, act, k):
    """A brown moustache and a mulberry shirt, tight over the belly."""
    return _somi(view, act, k, 'ngan', look('nautoc', iris='#4a6a5a', a='man', b='da', c='kim', d='hong', e='hoaca', f='cham'), lambda p, x, y: tache(p, x, y), belly=2.4, chan=10, than=12)


def khache(view, act, k):
    """Long and thin, a knot of hair on the crown, a short beard, a teal shirt."""
    return _somi(view, act, k, 'ngan', look('dentoc', 'nau', iris='#3a5a6a', a='luc', b='da', c='bacha', d='kem', e='hoaca', f='kaki'), lambda p, x, y: beard(p, x, y, 5, 6), more=knot, chan=14, than=12, rong=5.4)


def khachf(view, act, k):
    """The oldest one, and the shortest: white hair, a white beard, a navy shirt."""
    return _somi(view, act, k, 'ngan', look('bactoc', 'gia', iris='#5a6a8a', a='cham', b='ung', c='bien', d='kem', e='hoaca', f='xam'), lambda p, x, y: beard(p, x, y, 8, 6), chan=9, than=10, rong=6)


def khachg(view, act, k):
    """Seat 12, who had a cold: a red scarf in July."""
    return _somi(view, act, k, 'ngan', look('nautoc', iris='#5a6a4a', a='dau', b='da', c='kem', d='gach', e='hoaca', f='cham', g='do'), scarf, more=tufts, chan=11, rong=5.8)


def scarf(p, x, y):
    paint = p.o['paint']; paint['g'] = MAU['do']
    collar(p, 'g', 5)
    if p.view != 'sau':
        p.cloth('g', p.n + 3, 7, [(1.6, 1.6)], x=p.c + (3 if p.view == 'truoc' else 2), folds=[(1, 0, 7, 1)])


# ---- the old lady with the knitting --------------------------------------------------------------------------
def bacu(view, act, k):
    p = Person({'toc': 'bui', 'than': 10, 'chan': 9, 'rong': 5.6, 'cui': 1, 'paint': look('bactoc', 'gia', iris='#5a5a78', a='man', b='bien', c='kim', d='xam', e='thep')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('d', 'd', r=4)
    p.cloth('a', n + 1, 16, (lambda j: (4.6 + max(0, j - 7) * 0.2 + s * 0.6, 4.6 + max(0, j - 7) * 0.2 - s * 0.6)) if view == 'ben' else (lambda j: (5.6 + max(0, j - 7) * 0.24, 5.6 + max(0, j - 7) * 0.24)), folds=[(-3, 9, 16, 2), (0, 9, 16, 1), (4, 9, 15, 1)])
    knit = view == 'truoc' and act in ('dung', 'lam', 'ngoi')   # asleep: her hands lie still
    # a shawl, its point in front
    if view == 'ben':
        p.cloth('b', n + 1, 8, lambda j: (5.6 - max(0, j - 4) * 1.0, 5.4 - max(0, j - 3) * 1.2), folds=[(-2, 2, 7, 1)])
    else:
        p.cloth('b', n + 1, 10, lambda j: (7.0 - max(0, j - 4) * 1.15, 7.0 - max(0, j - 4) * 1.15), folds=[(-4, 2, 6, 2), (0, 3, 10, 1), (3, 2, 7, 1)])
        p.dots([(c + q * (6.6 - max(0, j - 4) * 1.15), n + 1 + j) for j in range(4, 10) for q in (-1, 1)], ('b', 4))
    if knit:
        u = k % 2 if act == 'lam' else 0
        p.lay({(round(c - 4) + i, n + 9 + j): ('c', (3, 2, 2, 1)[(i + j) % 2 + (0 if i < 5 else 1)] if j < 6 else 1) for i in range(8) for j in range(7)}, True)
        for q in (-1, 1):
            p.lay({(round(c + q * (5.5 - i)), n + 6 + i + (u if q > 0 else 1 - u)): ('e', 3) for i in range(6)}, False)
        p.arm(-1, (-4.6, 8.4 + u * 0.8), m='a', bend=1.6); p.arm(1, (4.6, 8.4 + (1 - u) * 0.8), m='a', bend=1.6)
    elif view != 'ben':
        p.arms(m='a')
    p.head(eyes='nham' if act in ('lam', 'ngu') else None)
    if act == 'ngu':
        p.o['paint']['e'] = MAU['hoaca']
        mask(p, x, y)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


# ---- the pilot's chair, from the side: a tall back, a cushion, one leg on a rail ---------------------------------
CHAIR = ['..tee.......................', '.teeew......................', '.trreew.....................', '.trreew.....................', '.trreew.....................', '..ewww......................', '..teeew.....................',
         '.trreeew....................', '.trreeew....................', '.trreeeww...................', '.trreeeww...................', '.trreeeww...................', '.trreeeeww..................', '.trreeeeww..................',
         '.trreeeeww..................', '.trreeeeww..................', '.treeeeeeww.................', '.treeeeeeewttttttttttte.....', '.reeeeeeeettrrrrrrrrrrrew...', '..eeeeeeeeeeeeeeeeeeeeeew...', '..wwwwwwwwwwwwwwwwwwwwwww...',
         '...qqqqqqqqqqqqqqqqqqqqq....', '........ziiiuuyz............', '........ziiiuuyz............', '.....iiiiiiuuuuuuuyy........', '....uuuuuuuuuuuuuuyyyy......']


def chair(p):
    cells = {q: ({'a': 'ghe', 'b': 'chan', 'c': 'chan'}[m], n) for q, (m, n) in stamp(CHAIR, round(p.c) - 12, 58 - len(CHAIR) - 2).items()}
    p.o['paint'].update(ghe=MAU['bien'], chan=MAU['thep'])
    p.s.lay(cells, False)


# ---- the pilot ------------------------------------------------------------------------------------------------
def phicong(view, act, k):
    """A leather jacket, a leather cap with goggles pushed up, a white scarf that lifts behind."""
    p = Person({'toc': 'ngan', 'rong': 6, 'paint': look('nautoc', iris='#4a7a6a', a='da', b='trang', c='la', d='xam', e='hoaca', f='ung', g='thep')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    seat = act in ('ngoi', 'lam')
    if view == 'ben' and act == 'ngoi':
        chair(p)
    if view != 'sau':                                                              # the tail of the scarf
        w = k % 2 if act != 'di' else (1 if s > 0 else 0)
        p.lay(limb([(c - 3, n + 2), (c - 8 - w, n + 4 + w), (c - 11 - w, n + 9)], 4, 'b', 2), True)
    if view == 'ben':
        p.arm(1, (8.6, 5.6) if seat else None, m='a', bend=-1.0, glove='d')
    p.legs('c', 'f', r=5)
    p.cloth('a', n + 1, 12, [(4.8, 5.0)] if view == 'ben' else (lambda j: (6.2 - (0.6 if 6 < j < 10 else 0), 6.2 - (0.6 if 6 < j < 10 else 0))), folds=[(0 if view == 'truoc' else 99, 2, 12, 0), (-3, 5, 11, 2), (4, 5, 10, 1)])
    if view == 'truoc':
        p.dots([(c + 1, n + 5), (c + 1, n + 8)], ('g', 3)); p.dots([(c - 4, n + 8), (c - 3, n + 8), (c + 3, n + 8), (c + 4, n + 8)], ('a', 0))
    if view != 'ben':
        p.arms(m='a', glove='d')
    collar(p, 'b')
    p.head()
    flyer(p, x, y)
    if view == 'ben':
        if act == 'ngoi':                                                          # at the wheel, and asleep
            mask(p, x, y, down=True)
        p.arm(-1, (8.2, 6.0) if seat else None, m='a', bend=-1.0, glove='d')
    return p


def flyer(p, x, y):
    if p.view == 'truoc':
        p.put(['......tteeeew.......', '....ttrteeeeeww.....', '...trrteeeeeeeww....', '..ttrreeeeeeeeeww...', '..trreeeeeeeeeewww..', '.tdee67788ee67788wq.', '.tee6iop86w6iop86wq.', '.tee6uip86w6uip86wq.', '.ree.66666..66666wq.', '.ree.............wq.', '.ree.............wq.', '.rew.............qq.', '.rew.............qq.', '.eew.............qq.', '..ew.............q..'], x + 2, y - 1, seam=True)
    elif p.view == 'ben':
        p.put(['......tteeew.......', '....ttrrteeeww.....', '...trrrteeeeeww....', '..ttrrreeeeeeeww...', '..trrreeeeeeeeeww..', '..trreeeeeee667788.', '..rrree666666iop86.', '..rreeeeeeee6uip86.', '..reeeeeeew..6666..', '..reeeeeew.........', '..eeeeeeew.........', '..eeewwwew.........', '...eew.ww..........', '...ww..............'], x + 2, y - 1, seam=True)
    else:
        p.put(['......tteeeew.......', '....ttrteweeeww.....', '...trrtewweeeeww....', '..ttrreewweeeeeww...', '..trreeewweeeeewww..', '.67777778888877766..', '.eeeeeeewweeeeeewwq.', '.reeeeeewweeeeeewwq.', '.reeeeeewweeeeeewwq.', '.reeeeeewweeeeeewwq.', '.reeeeeewweeeeewwqq.', '..reeeeewweeeewwwq..', '...eeeeewweeewwww...', '....wwwwwwwwwww.....'], x + 2, y - 1, seam=True)


# ---- Cô Mận at the desk of the guild ---------------------------------------------------------------------------
def man(view, act, k):
    """A loose bun with a pencil in it, round glasses, a waistcoat, a list for everything."""
    p = Person({'toc': 'bun', 'rong': 5.4, 'nhin': 'xuong', 'paint': look('dentoc', iris='#7a4a5e', a='kem', b='luc', c='man', d='da', e='kim')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('c', 'd', r=4)
    p.cloth('c', n + 9, 11, (lambda j: (4.0 + j * 0.24 + s * j * 0.08, 4.0 + j * 0.24 - s * j * 0.08)) if view == 'ben' else (lambda j: (5.0 + j * 0.3, 5.0 + j * 0.3)), folds=[(-3, 2, 11, 3), (-1, 3, 11, 1), (2, 2, 11, 1), (4, 4, 11, 1)])
    p.cloth('a', n + 1, 9, [(4.0, 4.2)] if view == 'ben' else [(5.4, 5.4)])
    p.cloth('b', n + 2, 9, [(4.2, 3.6)] if view == 'ben' else (lambda j: (4.8, 4.8)), folds=[(0 if view == 'truoc' else 99, 3, 9, 0), (-3, 4, 9, 2)])
    if view == 'truoc':
        p.put(['TT.TT', '.TRT.', '..W..'], c - 2, n + 2); p.dots([(c - 2, n + 2), (c - 1, n + 2), (c + 1, n + 2), (c + 2, n + 2), (c - 1, n + 3), (c, n + 3), (c + 1, n + 3), (c, n + 4)], ('a', 4))
        p.put(['QE', 'EQ'], c - 0.5, n + 1)
    book = view == 'truoc' and act in ('lam', 'dung')
    if view != 'ben' and not book:
        p.arms(m='a')
    p.head()
    glasses(p, x, y)
    if view == 'truoc':
        p.lay({(x + 3 + i, y + 5 - i // 2): ('e', 3 if i < 9 else 4) for i in range(0, 4)} | {(x + 14 + i, y + 1 - i // 2): ('e', 3) for i in range(0, 4)}, True)
    if view == 'ben':
        p.lay({(x + 1 + i, y - 1 + i // 2): ('e', 3) for i in range(0, 3)} | {(x + 9 + i, y + 3 + i // 2): ('e', 3) for i in range(0, 3)}, True)
    if book:
        u = (k % 4) if act == 'lam' else 0
        p.arm(-1, (-4.4, 8.6), m='a', bend=1.8)
        p.put(['89777798', '8vccccv8', '8ccccxc8', '8cxxxcc8', '8ccccxc8', '8cxxccc8', '67777776'], c - 4.6, n + 5, seam=True)
        p.dots([(c - 4.6 + i, n + 5 + j) for i in range(8) for j in range(7) if i in (0, 7) or j in (0, 6)], ('d', 2))
        p.dots([(c - 3.6 + i, n + 6 + j) for i in range(6) for j in range(5)], ('a', 4))
        p.dots([(c - 2.6 + i, n + 7 + j) for i in range(4 - (1 if u < 2 else 0)) for j in (0, 2)], ('a', 1))
        hx, hy = p.arm(1, (3.2 + (u in (1, 2)) * 1.0, 8.4 - (u > 1)), m='a', bend=2.4)
        p.lay({(round(hx - 1 + i), round(hy - 1 - i)): ('e', 3 if i < 4 else 4) for i in range(6)}, True)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


def glasses(p, x, y):
    """Thin gold rings round the eyes."""
    r = 12
    for x0 in ((6, 13) if p.view == 'truoc' else (15,) if p.view == 'ben' else ()):
        ring = [(i, j) for i in range(5) for j in range(5) if (i in (0, 4)) != (j in (0, 4))]
        for i, j in ring:
            q = (x + x0 + i, y + r - 1 + j)
            if q in p.s.p and p.s.p[q][0] in ('skin', 'hair') and not (j == 0):
                p.s.p[q] = ('e', 2)
    if p.view == 'truoc':
        p.dots([(x + 11, y + r + 1), (x + 12, y + r + 1)], ('e', 2))


# ---- Chú Tư, who drives the cart --------------------------------------------------------------------------------
def chutu(view, act, k):
    """Wiry bare arms, an open waistcoat, a checked scarf wound round the forehead, a moustache."""
    p = Person({'toc': 'ngan', 'rong': 6.2, 'paint': look('dentoc', 'nau', iris='#4a3028', a='kaki', b='trang', c='do', d='ung', e='thep', f='da')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='skin')
    p.legs('d', 'f', bare=8, r=5)
    p.cloth('skin', n + 1, 11, [(4.6, 4.8)] if view == 'ben' else [(6, 6)])
    if view == 'truoc':
        for q, a in ((-1, 3), (1, 2)):
            p.cloth('a', n + 1, 11, [(1.8, 1.8)], x=c + q * 4.4)
        p.dots([(c, n + j) for j in (4, 5, 8)], ('skin', 1))
    else:
        p.cloth('a', n + 1, 11, [(4.8, 2.4)] if view == 'ben' else [(6, 6)], folds=[(0, 3, 11, 1)])
    p.cloth('c', n + 11, 2, [(4.8, 5)] if view == 'ben' else [(6, 6)])
    if view != 'sau':
        p.put(['io', 'ui', 'u.'], c - 4, n + 12); p.lay({(round(c - 4 + i), n + 13 + j): ('c', 2 - i) for i in range(2) for j in range(4)}, True)
    if act == 'lam' and view == 'truoc':
        p.arm(-1, (-2.4, 7.6), m='skin', bend=1.8)
    elif view != 'ben':
        p.arms(m='skin')
    p.head()
    tache(p, x, y)
    # the scarf: three turns, a knot at the side
    if view == 'truoc':
        p.put(['..uuooppoouuooii..', '.uooiooiooiooiiuu.', 'uoioiooiooiioiiuuy', 'yuiiuiiuiiuiiuuuyy'], x + 3, y + 5, seam=True)
        p.put(['.oo.', 'ooii', 'iiu.', 'oii.', '.oiu', '.iu.'], x - 1, y + 7 + (1 if s > 0.5 else 0), seam=True)
    elif view == 'ben':
        p.put(['.uuooppoouuooiiu.', 'uooiooiooiooiiuu.', 'uoioiooiooiioiuuy', 'yuiiuiiuiiuiiuuy.'], x + 4, y + 5, seam=True)
        p.put(['.oo.', 'ooii', 'oiu.', '.oiu', '.iu.'], x, y + 8 + (1 if s > 0.5 else 0), seam=True)
    else:
        p.put(['..uuooppoouuooii..', '.uooiooiooiooiiuu.', 'uoioiooiooiioiiuuy', 'yuiiuiiuiiuiiuuuyy'], x + 3, y + 5, seam=True)
        p.put(['.ooi.', 'ooiiu', '.oiu.', 'oi.iu', 'iu.uu'], x + 9, y + 7, seam=True)
    if act == 'lam' and view == 'truoc':                                              # a hammer, up and down
        u = (0, 8, 5, 0)[k % 4]
        hx, hy = p.arm(1, (8.0, 5.4 - u), m='skin', bend=1.8)
        p.lay({(round(hx + i), round(hy - 6 + j)): ('f', 3 if i else 2) for i in (0, 1) for j in range(8)}, True)
        p.put(['TTRRE', 'RREEW', 'EWWWQ'], hx - 2, hy - 8, seam=True)
    if view == 'ben':
        p.arm(-1, m='skin')
    return p


def tache(p, x, y, m='hair', n=1):
    if p.view == 'truoc':
        r = y + 14
        p.dots([(x + i, r) for i in range(9, 15)] + [(x + 8, r + 1), (x + 15, r + 1), (x + 9, r + 1), (x + 14, r + 1)], (m, n))
    elif p.view == 'ben':
        p.dots([(x + i, y + 14) for i in range(18, 21)] + [(x + 17, y + 15), (x + 18, y + 15)], (m, n))


def beard(p, x, y, rows, w, m='hair'):
    """A long beard, from cheek to chest."""
    if p.view == 'truoc' and rows < 7:
        p.put(['34........34', '333.3443.333', '3333333333322', '.2333--3322.', '..22333221..', '....2211....'], x + 6, y + 13, seam=False)
        return
    if p.view == 'truoc':
        out = p.cloth(m, y + 14, rows, lambda j: (max(1, w - max(0, j - 3) * (w - 1) / max(1, rows - 4)), max(1, w - max(0, j - 3) * (w - 1) / max(1, rows - 4))), folds=[(-3, 2, rows, 3), (-1, 1, rows, 1), (1, 3, rows, 3), (3, 2, rows, 1)])
        p.dots([(x + 11, y + 15), (x + 12, y + 15)], ('eye', 3))
        return out
    if p.view == 'ben':
        return p.cloth(m, y + 14, rows, lambda j: (3.6 - max(0, j - 3) * 0.3, 3.4 - max(0, j - 3) * 0.3), x=p.c + 6 + p.lean, folds=[(-2, 1, rows, 3), (0, 2, rows, 1)])


# ---- the gentleman in grey --------------------------------------------------------------------------------------
def aoxam(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 6, 'paint': look('dentoc', iris='#8a94a8', a='xam', b='do', c='cham', d='ung', e='kim', f='trang')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a', glove='d')
    p.legs('c', 'd', r=5)
    p.cloth('a', n + 1, 18, (lambda j: (4.8 + max(0, j - 9) * 0.16 + s * 0.8 * (j > 9), 5.0 + max(0, j - 9) * 0.16 - s * 0.8 * (j > 9))) if view == 'ben' else (lambda j: (6.2 + max(0, j - 9) * 0.14, 6.2 + max(0, j - 9) * 0.14)),
            folds=[(1 if view == 'truoc' else 99, 2, 18, 0), (-4, 10, 18, 2), (4, 10, 18, 1), (0 if view == 'sau' else 99, 11, 18, 0)])
    if view == 'truoc':
        p.dots([(c + 2, n + 5), (c + 2, n + 8), (c + 2, n + 11)], ('e', 3))
    watch = act == 'lam' and view == 'truoc'
    if watch:
        p.arm(-1, m='a', glove='d')
    elif view != 'ben':
        p.arms(m='a', glove='d')
    p.head()
    if view != 'sau':                                                                # the collar turned up to the nose
        if view == 'truoc':
            p.put(['.rr..........ee.', 'trre.ooiiiu.eeew', 'trreooiiiiuueeww', 'rreeoiiiiuuyeeww', '.reeeiiiuuyyeew.'], x + 4, y + 14, seam=True)
        else:
            p.put(['rre.....ii.', 'rreeeoiiiu.', 'reeeeoiiuuy', '.eeewwiuuy.'], x + 9, y + 15, seam=True)
    else:
        p.put(['.rreeeeeeeeeew..', 'trreeeeeeeeeeeww', 'rreeeeeeeeeeewww'], x + 4, y + 15, seam=True)
    fedora(p, x, y)
    if watch:
        hx, hy = p.arm(1, (5.0, 4.2 + (k % 4 > 1)), m='a', bend=2.6, glove='d')
        p.put(['.TT.', 'TffT', 'RffE', '.EE.'], hx - 2, hy - 4, seam=True); p.dots([(hx - 1, hy - 3), (hx, hy - 3), (hx - 1, hy - 2), (hx, hy - 2)], ('f', 4)); p.dots([(hx, hy - 3)], ('d', 0))
    if view == 'ben':
        p.arm(-1, m='a', glove='d')
    return p


def fedora(p, x, y):
    p.shave(x, y, 7)
    if p.view != 'ben':
        p.put(['.......re...ew........', '.....rrteeeeeeew......', '....rrteeewweeeeww....', '....rreeeewweeeeww....', '....reeeeeeeeeeeww....', '....uiiiiiiiiiiuuy....', '....uuuuuuuuuuuuyy....', '.trrreeeeeeeeeeewwwww.', 'trrreeeeeeeeeeeeewwwww', '.wwwwwwwwwwwwwwwwwqqq.'], x + 1, y - 1, seam=True)
    else:
        p.put(['......rree..ew.......', '....rrteeeeeeeww.....', '....rreeeeewweww.....', '....reeeeeeeeeww.....', '....uiiiiiiiiuuy.....', '....uuuuuuuuuuyy.....', '.trreeeeeeeeeewwwww..', 'trrreeeeeeeeeeeewwwww', '.wwwwwwwwwwwwwwwwqqq.'], x + 2, y, seam=True)


# ---- the rich boy ------------------------------------------------------------------------------------------------
def cauam(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 5.4, 'than': 10, 'chan': 10, 'paint': look('dentoc', iris='#6a4a4a', a='kim', b='cham', c='do', d='xam', e='bacha')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('b', 'd', r=4)
    p.cloth('a', n + 1, 15, (lambda j: (4.2 + max(0, j - 7) * 0.2 + s * 0.6 * (j > 8), 4.4 + max(0, j - 7) * 0.2 - s * 0.6 * (j > 8))) if view == 'ben' else (lambda j: (5.6 + max(0, j - 7) * 0.2, 5.6 + max(0, j - 7) * 0.2)), folds=[(-3, 9, 15, 2), (3, 8, 15, 1)])
    for dx, dy in ((-3, 5), (1, 8), (-2, 12), (3, 13)):                               # small knots woven into the silk
        p.dots([(c + dx, n + dy), (c + dx + 1, n + dy + 1), (c + dx + 1, n + dy)], ('c', 2))
    if view == 'truoc':
        p.dots([(c + i, n + 2 + i) for i in range(0, 4)] + [(c + 3, n + 6), (c + 3, n + 7)], ('b', 2))
    collar(p, 'b', 3)
    point = act == 'lam' and view == 'truoc'
    if point:
        p.arm(-1, (-4.6, 7.6), m='a', bend=2.2)
    elif view != 'ben':
        p.arms(m='a')
    p.head()
    p.shave(x, y, 4)
    if view == 'ben':
        p.put(['......yccuy.......', '....uuiiiiuuy.....', '...uiioiiiiiuuy...', '..uiiooiiiiiiuuy..', '..uiiiiiiiiiiiuy..', '..trrreeeeeeeeww..', '..wwwwwwwwwwwwqq..'], x + 3, y - 1, seam=True)
    else:
        p.put(['.......cvvc.........', '......uuiiuu........', '....uuiiiiiiuuy.....', '...uiiooiiiiiiuuy...', '..uiiooiiiiiiiiuuy..', '..uiiiiiiiiiiiiuuy..', '..trrreeeeeeeeeewww.', '..wwwwwwwwwwwwwwqqq.'], x + 2, y - 2, seam=True)
        if view == 'truoc':
            p.put(['TT', 'RE'], x + 11, y + 2, seam=True)
    if point:
        u = 1 if k % 4 > 1 else 0
        hx, hy = p.arm(1, (10.0, 1.6 + u), m='a', bend=0.8)
        p.lay({(round(hx + 2 + i), round(hy - 1)): ('skin', 3 - i // 2) for i in range(3)}, True)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


# ---- the musician with the moon lute ------------------------------------------------------------------------------
def nhaccong(view, act, k):
    p = Person({'toc': 'dai', 'rong': 5.6, 'paint': look('nautoc', iris='#4a7a5e', a='luc', b='do', c='kem', d='ung', e='da', f='kim')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('d', 'e', r=5)
    p.cloth('a', n + 1, 13, (lambda j: (4.4 + max(0, j - 8) * 0.2, 4.6 + max(0, j - 8) * 0.2)) if view == 'ben' else (lambda j: (5.8 + max(0, j - 8) * 0.2, 5.8 + max(0, j - 8) * 0.2)), folds=[(-3, 9, 13, 2), (3, 9, 13, 1)])
    p.cloth('b', n + 9, 2, [(4.6, 4.8)] if view == 'ben' else [(5.8, 5.8)], seam=False)
    if view == 'truoc':
        p.put(['cccvv', '.ccv.', '..c..'], c - 2, n + 1)
    lute = view == 'truoc' and act in ('dung', 'lam', 'di')
    if view != 'ben' and not lute:
        p.arms(m='a')
    p.head(eyes='nham' if act == 'lam' else None)
    if view == 'ben':
        p.put(['.....uuiiuu......', '..uuiioiiiiuuu...', '.uiiooiiiiiiiuuy.', 'uiiooiiiiiiiiiuuy', 'yuuuuuuuuuuuuuyyy'], x + 3, y - 1, seam=True)
        p.lay(limb([(x + 6, y + 1), (x + 1, y - 2), (x - 2, y - 1)], 2, 'f', 3), True)
    else:
        p.put(['......uuuiiuuu......', '...uuiiooiiiiiuuu...', '..uiiooooiiiiiiiuuy.', '.uiioooiiiiiiiiiiuuy', '.uiiiiiiiiiiiiiiuuuy', '..yyyyyyyyyyyyyyyyy.'], x + 1, y - 2, seam=True)
        p.lay(limb([(x + 5, y + 1), (x + 0, y - 3), (x - 3, y - 2)], 2, 'f', 3), True)
    if lute:
        u = (0, 1, 0, -1)[k % 4] if act == 'lam' else 0
        p.lay(limb([(c + 3, n + 7), (c + 13, n + 3)], 2, 'e', 3), True); p.lay({(round(c + 13 + i), n + 1 + j): ('e', 1 + j) for i in range(3) for j in range(3)}, True)
        disc = {(round(c - 0.5) + i, n + 8 + j): ('f', 3 if i + j < -2 else 2 if i + j < 4 else 1) for i in range(-5, 6) for j in range(-5, 6) if i * i + j * j <= 27}
        p.lay(disc, True)
        p.dots([(c, n + 7), (c + 1, n + 7), (c, n + 8), (c + 1, n + 8)], ('d', 0)); p.dots([(c - 3 + i, n + 10 - i) for i in range(0, 8)], ('c', 4))
        p.arm(-1, (-2.4 + u * 0.8, 8.6 + abs(u)), m='a', bend=2.6); p.arm(1, (9.4, 5.0), m='a', bend=1.6)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


# ---- the first mate --------------------------------------------------------------------------------------------------
def thuypho(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 6.2, 'paint': look('nautoc', iris='#4a6a94', a='trang', b='trang', c='cham', d='xam', e='kim', f='da')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('c', 'd', r=5)
    p.cloth('a', n + 1, 12, [(4.8, 5.0)] if view == 'ben' else (lambda j: (6.2, 6.2)), folds=[(0 if view == 'truoc' else 99, 5, 12, 0), (-4, 6, 11, 2)])
    if view == 'truoc':
        p.put(['vcv.vvx', '.vcvvx.', '..vvx..', '..vx...'], c - 3, n + 1)
        p.dots([(c - 2, n + 6), (c - 2, n + 9), (c + 3, n + 6), (c + 3, n + 9)], ('e', 3))
    p.cloth('f', n + 10, 2, [(4.8, 5)] if view == 'ben' else [(6.0, 6.0)], seam=False)
    glass = act == 'lam' and view == 'truoc'
    if glass:
        p.arm(-1, m='a')
    elif view != 'ben':
        p.arms(m='a')
        for q in (-1, 1):
            p.dots([(c + q * 6, n + 2), (c + q * 7, n + 2), (c + q * 5, n + 2)], ('e', 3))
    p.head()
    pilotcap(p, x, y, 'trang')
    if glass:
        u = k % 4 > 1
        p.lay(limb([(x + 16, y + 12), (x + 21, y + 11)], 2, 'f', 2), True); p.lay(limb([(x + 21, y + 11), (x + 28, y + 9 + u)], 4, 'e', 2), True)
        p.arm(1, (8.4, -3.4), m='a', bend=3.0)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


def pilotcap(p, x, y, top=None):
    """A peaked cap: cloth b (the crown), c the band, d the peak, e the badge."""
    if p.view == 'truoc':
        p.put(['.....iiooooooii......', '..iiooopppooooooiiu..', '.iioooooooooooooiiuu.', 'uiiioooooooooooiiiuuu', '.xzxxxccxxxxxxxxzzz..', '.xzxxxxxxxxxxxxxzzz..', '..6777888887777666...', '...66666666666666....'], x + 1, y - 2, seam=True)
        p.dots([(x + 11, y + 1), (x + 12, y + 1), (x + 11, y + 2), (x + 12, y + 2), (x + 10, y + 1), (x + 13, y + 1)], ('e', 3))
    elif p.view == 'ben':
        p.put(['....iiooooiii.....', '..iiooopppooooii..', '.iioooooooooooooi.', 'uiiioooooooooiiiu.', 'zxxxxxxxxxxxxxxxz.', 'zxxxxxxxxxxxxxcxz.', '............677788', '..............6666'], x + 3, y - 2, seam=True)
    else:
        p.put(['.....iiooooooii......', '..iiooopppooooooiiu..', '.iioooooooooooooiiuu.', 'uiiioooooooooooiiiuuu', '.xxxxxxxxxxxxxxxxzzz.', '.zxxxxxxxxxxxxxxxzzz.'], x + 1, y - 2, seam=True)


# ---- the village elder --------------------------------------------------------------------------------------------------
def truonglang(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 5.8, 'than': 11, 'chan': 10, 'cui': 1, 'paint': look('bactoc', 'nau', iris='#5a4038', a='kaki', b='man', c='kem', d='ung', e='da')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('c', 'd', r=4)
    p.cloth('a', n + 1, 18, (lambda j: (4.8 + max(0, j - 9) * 0.18 + s * 0.6 * (j > 9), 5.0 + max(0, j - 9) * 0.18 - s * 0.6 * (j > 9))) if view == 'ben' else (lambda j: (6 + max(0, j - 9) * 0.18, 6 + max(0, j - 9) * 0.18)), folds=[(-3, 10, 18, 2), (3, 9, 18, 1), (0 if view == 'sau' else 99, 4, 18, 1)])
    stick = act not in ('vui', 'so', 'ngoi') and view == 'truoc'
    if stick:
        p.arm(-1, m='a')
    elif view != 'ben':
        p.arms(m='a')
    p.head()
    beard(p, x, y, 12, 5)
    turban(p, x, y, 'b')
    if stick:
        u = (0, 1, 2, 1)[k % 4] if act == 'lam' else 0
        sx = c + 10
        p.lay({(round(sx + (i if j > 2 else i)), n - 6 - u + j): ('e', 3 if i == 0 else 1) for i in (0, 1) for j in range(1, 57 - n + 6)}, True)
        p.lay({(round(sx + i), n - 7 - u + j): ('e', 3 if j == 0 else 2) for i, j in ((0, 0), (1, 0), (2, 0), (3, 0), (4, 1), (4, 2), (3, 3), (0, 1), (1, 1))}, True)
        p.arm(1, (9.6, 5.4 - u), m='a', bend=1.4)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


def turban(p, x, y, m, gem=None):
    """Three turns of cloth, each lying on the one below."""
    p.shave(x, y, 6)
    for i, (yy, w) in enumerate(((5, 9.4), (2, 9.0), (-1, 7.0))):
        p.cloth(m, y + yy, 4, lambda j, w=w: (w - (1 if j in (0, 3) else 0), w - (1 if j in (0, 3) else 0)), x=p.c + (1 if p.view == 'ben' else 0) - (0.5 if p.view == 'ben' else 0) + (p.lean if p.view == 'ben' else 0), folds=[(-5 + 3 * i, 1, 3, 4), (3 - 2 * i, 1, 3, 1)])
    if gem and p.view == 'truoc':
        p.put(['.TT.', 'TyuR', 'RyyE', '.EE.'], p.c - 1.5, y + 2, seam=True); p.dots([(p.c - 0.5, y + 3), (p.c + 0.5, y + 3), (p.c - 0.5, y + 4), (p.c + 0.5, y + 4)], (gem, 3))


# ---- Bé Tí: seven years old, two tufts of hair ------------------------------------------------------------------------------
def beti(view, act, k):
    p = Person({'toc': 'ngan', 'than': 8, 'chan': 8, 'rong': 4.8, 'paint': look('dentoc', iris='#5a3a3a', a='gach', b='cham', c='kim', d='da', e='do')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a', short=True, w=3)
    p.legs('b', 'd', bare=3, r=4)
    p.cloth('a', n + 1, 9, [(4.0, 4.2)] if view == 'ben' else [(5, 5)], folds=[(-2, 4, 9, 2), (3, 4, 9, 1)])
    p.put(['bbc', 'bcv', 'ccv'], c - 4, n + 6)                                              # a patch
    call = act == 'lam' and view == 'truoc'
    if view != 'ben' and not call:
        p.arms(m='a', short=True, w=3)
    for q in ((-1, 1) if view != 'ben' else (0,)):
        bx = c + q * 7.5 if q else c - 3
        u = 1 if s > 0.5 else 0
        p.put(['.22.3', '23342', '.3431', '..321', '..EE.'] if q <= 0 else ['3.22.', '24332', '1343.', '123..', '.EE..'], bx - 2, y - 4 + u, seam=True)
    p.head()
    if call:                                                                                   # both hands round the mouth
        p.put(['---', '---', '.-.'], x + 10, y + 14)
        for q in (-1, 1):
            p.arm(q, (q * (4.6 + k % 2), -1.6), m='a', short=True, w=3, bend=-2.0)
    if view == 'ben':
        p.arm(-1, m='a', short=True, w=3)
    return p


# ---- Bá Hộ -------------------------------------------------------------------------------------------------------------------
def baho(view, act, k):
    """The richest man of the district: a belly in brocade, two chins, a very small moustache."""
    p = Person({'toc': 'ngan', 'rong': 8.4, 'paint': look('dentoc', iris='#5a3a3a', a='do', b='cham', c='kim', d='xam', e='kim', f='da', g='bacha')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a', w=5)
    p.legs('d', 'd', r=5)
    belly = (0, .5, 1, 1.4, 1.8, 2.2, 2.6, 2.8, 2.8, 2.6, 2.4, 2, 2, 2, 2, 2)
    p.cloth('a', n + 1, 16, (lambda j: (5.6 + belly[j] * 0.4, 5.4 + belly[j] * 1.4)) if view == 'ben' else (lambda j: (7.0 + belly[j] * 0.9, 7.0 + belly[j] * 0.9)), folds=[(1 if view == 'truoc' else 99, 2, 16, 1), (-5, 12, 16, 2), (5, 11, 16, 1)])
    for dx, dy in ((-5, 4), (-2, 7), (4, 5), (6, 9), (-6, 9), (-4, 13), (3, 14), (0, 3)):
        p.dots([(c + dx, n + dy), (c + dx - 1, n + dy + 1), (c + dx + 1, n + dy + 1), (c + dx, n + dy + 2)], ('c', 2))
    p.cloth('c', n + 11, 2, (lambda j: (6.6, 8.6)) if view == 'ben' else (lambda j: (9.4, 9.4)))
    if view == 'truoc':
        p.put(['TRRE', 'RggE', 'REEW'], c - 1.5, n + 10, seam=True); p.dots([(c - 0.5, n + 11), (c + 0.5, n + 11)], ('g', 3))
    collar(p, 'c', 5)
    purse = view == 'truoc' and act in ('dung', 'lam')
    if purse:
        u = (0, 2, 3, 1)[k % 4] if act == 'lam' else 0
        p.arm(-1, (-10.4, 10.4), m='a', w=5, bend=1.6)
        hx, hy = p.arm(1, (11.0, 7.4 - u), m='a', w=5, bend=2.0)
        p.lay({(round(hx + i), round(hy + 2 + j)): ('f', (3 if i < 0 else 2) - (1 if i > 1 or j > 4 else 0)) for i in range(-3, 4) for j in range(0, 7) if abs(i) <= (1, 2, 3, 3, 3, 3, 2)[j]}, True)
        p.dots([(hx + i, hy + 3) for i in range(-2, 3)], ('c', 3))
    elif view != 'ben':
        p.arms(m='a', w=5)
    p.head()
    if view == 'truoc':                                                                        # the second chin, the small moustache
        p.put(['.dssssssssd.', '..kddddddk..'], x + 6, y + 17, seam=False)
        p.dots([(x + i, y + 14) for i in (9, 10, 13, 14)] + [(x + 8, y + 13), (x + 15, y + 13)], ('hair', 1))
    turban(p, x, y, 'b', 'g')
    if view == 'ben':
        p.arm(-1, m='a', w=5)
    return p


# ---- the keeper of the light ----------------------------------------------------------------------------------------------------
def gacden(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 6.4, 'paint': look('bactoc', 'nau', iris='#4a7a94', a='dau', b='dau', c='kim', d='cham', e='ung', f='thep')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('d', 'e', r=5)
    p.cloth('a', n + 1, 16, (lambda j: (5 + max(0, j - 8) * 0.24 + s * 0.6 * (j > 9), 5.2 + max(0, j - 8) * 0.24 - s * 0.6 * (j > 9))) if view == 'ben' else (lambda j: (6.6 + max(0, j - 8) * 0.24, 6.6 + max(0, j - 8) * 0.24)), folds=[(1 if view == 'truoc' else 99, 2, 16, 0), (-4, 9, 16, 2), (4, 9, 16, 1)])
    if view == 'truoc':
        p.dots([(c + 3, n + 8), (c + 3, n + 11)], ('e', 1))
    lamp = view == 'truoc' and act not in ('vui', 'so', 'ngoi')
    if lamp:
        p.arm(-1, m='a')
    elif view != 'ben':
        p.arms(m='a')
    p.head()
    beard(p, x, y, 9, 6)
    p.shave(x, y, 9)
    if view == 'ben':
        p.put(['.....iiooiiu......', '...iiooooiiiuu....', '..iiooooiiiiiuu...', '..iioooiiiiiiiuu..', '.uiiiiiiiiiiiiuuu.', 'iioooiiiiiiiiiiiuuu', 'iiiiuuuuuuuuuuuuuyy', 'iiuuu..............', '.uu................'], x + 1, y + 2, seam=True)
    else:
        p.put(['......iiooiiiu......', '....iiooooiiiiuu....', '...iiooooiiiiiiuu...', '...iioooiiiiiiiuu...', '..iiiiiiiiiiiiiiuu..', '.iiooooiiiiiiiiiiuu.', 'iiooooiiiiiiiiiiiiuu', 'iiiuuuuuuuuuuuuuuuuy', '.uu..............yy.'], x + 2, y + 1, seam=True)
    if lamp:
        u = (0, 1, 1, 0)[k % 4] if act == 'lam' else 0
        hx, hy = p.arm(1, (9.4, 0.8) if act == 'lam' else (8.8, 8.0), m='a', bend=1.6)
        lx = hx + u
        p.lay({(round(lx + i), round(hy + 1 + j)): ('f', q) for i, j, q in ((-2, 2, 1), (-1, 1, 2), (0, 0, 2), (1, 1, 2), (2, 2, 1))}, True)
        p.put(['.QWWWQ.', '.cbbcc.', '.cbbbc.', '.cbbcc.', '.ccccv.', 'QWEEWQQ'], lx - 3, hy + 4, seam=True)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


# ---- the captain of flight 07, and who he is at night ----------------------------------------------------------
def _lam(view, act, k, night):
    """A long navy coat, four gold stripes on each sleeve, a peaked cap. At night: an oxygen mask over the mouth and a storm lamp in the hand."""
    p = Person({'toc': 'ngan', 'than': 11, 'rong': 6.2, 'chan': 11, 'paint': look('bactoc' if not night else 'xanhtoc', iris='#5a7a9a', a='cham', b='cham', c='kim', d='xam', e='trang', f='thep', g='kem')}, view, act, k)
    c, n, h, s = p.c, p.n, p.h, swing(p)
    x, y = p.spot()

    def cuffs(hx, hy, q=1):
        p.dots([(hx + i, hy - 3 + j) for j in (0, 2) for i in (-1, 0, 1)], ('c', 3))
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('d', 'd', r=4)
    p.cloth('a', n + 1, 17, (lambda j: (5 + max(0, j - 8) * 0.22 + s * 0.8 * (j > 9), 5.2 + max(0, j - 8) * 0.22 - s * 0.8 * (j > 9))) if view == 'ben' else (lambda j: (6.6 + max(0, j - 8) * 0.22, 6.6 + max(0, j - 8) * 0.22)), folds=[(0 if view == 'truoc' else 99, 5, 17, 0), (-4, 9, 17, 2), (4, 9, 17, 1)])
    if view == 'truoc':                                                                 # shirt, tie, two rows of buttons
        p.lay({(round(c - 1.5) + i, n + 1 + j): ('g', 4 if i < 2 else 3) for j in range(4) for i in range(4) if abs(i - 1.5) <= 2 - j * 0.45}, True)
        p.dots([(c - 0.5 + (0 if j else i), n + 2 + j) for j in range(3) for i in (0, 1)], ('d', 1))
        p.dots([(c + q * 3, n + j) for q in (-1, 1) for j in (6, 9, 12)], ('c', 3))
        p.dots([(c + 4, n + 4), (c + 5, n + 4), (c + 3, n + 4)], ('c', 4))                                          # the wings on his chest
    lamp = night and view == 'truoc' and act not in ('ngoi',)
    if lamp:
        a = p.arm(-1, m='a')
        cuffs(*a)
    elif view != 'ben':
        for q in (-1, 1):
            a = p.arm(q, m='a')
            cuffs(*a)
    p.head(eyes='nham' if act == 'ngu' else None)
    if night and view == 'truoc':                                                       # the mask, its hose down to the coat
        p.lay(limb([(x + 11, y + 17), (x + 13, n + 6), (x + 15, n + 10)], 2, 'f', 1), True)
        p.put(['.SDFFFDS.', 'SDFGGFFDS', 'SDFFFFFDS', '.SDDDDDS.', '..SAAAS..'], x + 7, y + 13, seam=True) if False else p.lay({(x + 7 + i, y + 13 + j): ('f', (3 if j == 0 else 2) + (1 if 2 < i < 5 and j < 3 else 0) - (1 if i > 6 or j > 3 else 0)) for j in range(5) for i in range(10) if not (j in (0, 4) and i in (0, 9)) and not (j == 4 and i in (1, 8))}, True)
        p.dots([(x + 10, y + 15), (x + 13, y + 15), (x + 10, y + 16), (x + 13, y + 16)], ('f', 0))
    elif night and view == 'ben':
        p.lay({(x + 13 + i, y + 13 + j): ('f', 3 - (1 if j > 2 else 0) - (1 if i < 1 else 0)) for j in range(5) for i in range(5) if not (j in (0, 4) and i == 4)}, True)
        p.lay(limb([(x + 15, y + 18), (x + 14, n + 6), (x + 10, n + 9)], 2, 'f', 1), True)
    # the cap: a wide crown, a white band when he is himself, a dark peak
    band = 'e' if not night else 'd'
    if view == 'ben':
        p.put(['....iioooiiuu......', '..iioooooiiiiuuu...', '.iiooooiiiiiiiuuuu.', '.uiiiiiiiiiiiiiuuuu', '..uuuuuuuuuuuuuuuy.'], x + 1, y + 1, seam=True)
        p.lay({(x + 3 + i, y + 6 + j): (band, 3 - j) for j in range(2) for i in range(15)}, True)
        p.lay({(x + 14 + i, y + 8 + j): ('d', 1 - j) for j in range(2) for i in range(7 - j)}, True)
        p.dots([(x + 16, y + 4), (x + 17, y + 4), (x + 16, y + 5)], ('c', 3))
    elif view == 'truoc':
        p.put(['......iiooooiiiu......', '...iiiooooooiiiiuuu...', '.iiioooooiiiiiiiiuuuu.', 'iiiooooiiiiiiiiiiiuuuu', '.uuiiiiiiiiiiiiiiiuuy.', '...uuuuuuuuuuuuuuuu...'], x + 1, y + 0, seam=True)
        p.lay({(x + 4 + i, y + 6 + j): (band, 3 - j) for j in range(2) for i in range(16)}, True)
        p.lay({(x + 4 + i, y + 8 + j): ('d', (1, 0)[j]) for j in range(2) for i in range(16) if not (j and i in (0, 1, 14, 15))}, True)
        p.dots([(x + 9 + i, y + 3 + abs(i - 2.5) // 2) for i in range(6)], ('c', 3)); p.dots([(x + 11, y + 4), (x + 12, y + 4)], ('c', 4))
    else:
        p.put(['......iiooooiiiu......', '...iiiooooooiiiiuuu...', '.iiioooooiiiiiiiiuuuu.', 'iiiooooiiiiiiiiiiiuuuu', '.uuiiiiiiiiiiiiiiiuuy.', '...uuuuuuuuuuuuuuuu...'], x + 1, y + 0, seam=True)
        p.lay({(x + 4 + i, y + 6 + j): (band, 3 - j) for j in range(2) for i in range(16)}, True)
    if lamp:
        u = (0, 1, 1, 0)[k % 4] if act in ('lam', 'di') else 0
        hx, hy = p.arm(1, (9.6, 1.2) if act == 'lam' else (9.0, 7.0), m='a', bend=1.4)
        cuffs(hx - 1, hy)
        lx = hx + u
        p.lay({(round(lx + i), round(hy + 1 + j)): ('f', q) for i, j, q in ((-2, 2, 1), (-1, 1, 2), (0, 0, 2), (1, 1, 2), (2, 2, 1))}, True)
        p.put(['.QWWWQ.', '.cbbcc.', '.cbbbc.', '.cbbcc.', '.ccccv.', 'QWEEWQQ'], lx - 3, hy + 4, seam=True)
    if view == 'ben':
        a = p.arm(-1, m='a')
        cuffs(*a)
    return p


def camden(view, act, k):
    return _lam(view, act, k, True)


def colam(view, act, k):
    return _lam(view, act, k, False)


PEOPLE = [man, chutu, aoxam, bacu, cauam, nhaccong, thuypho, truonglang, beti, baho, phicong, gacden, sao, saodai, bena, khacha, khachb, khachc, khachd, khache, khachf, khachg, camden, colam]

import suong  # noqa: E402  the people of the bus in the fog
PEOPLE += suong.PEOPLE
import nha  # noqa: E402  the family of the opening
PEOPLE += nha.PEOPLE
