"""The people of the bus in the fog (prototypes/hoi-tho-san/truyen/chuyen-xe-khong-diem-den.md): who sat in it, who waits at
the wharf. Read at the end of vai.py, which lends the cloth and the hats."""
import math

from nguoi import Person
from vai import MAU, R, collar, glasses, look, phones, swing, tache, tops, tufts

MAU.update({
    'xanh': R('16324e 235a86 3a86b8 6cb4da b4e0f0'), 'cam': R('6a2418 b0441e e8722c fb9c4a ffd08a'), 'navy': R('14142c 22264a 343c6a 4c588e 7482b4'),
    'tuoi': R('5e1020 a81c2c e2323a f8604e ffa088'), 'non': R('6a4a2a a8804a dcb878 f4dca4 fff4d0'), 'reu': R('1e2c22 34483a 50684e 748c66 a4b88c'),
    'duong': R('2a4660 4a7ca0 78aecc a8d4e6 dcf2f8'), 'tim': R('2c1c48 4c3478 7454a8 a080d0 d0b8f0'),
})


def at(v):
    """To the nearest point, halves always the same way: no stripes in a box."""
    return math.floor(v + 0.5)


def pants(p, m='c', shoe='d', bare=None, r=5):
    p.legs(m, shoe, bare=bare, r=min(r, 5))


def coat(p, long=12, w=None, flare=0.0, m='a', folds=None):
    """A top or a coat: straight to the hip, a little wider below it."""
    w = w or p.wide
    s = swing(p)
    f = lambda j: max(0, j - 9) * flare                                                           # noqa: E731
    p.cloth(m, p.n + 1, long, (lambda j: (w - 1.4 + f(j) + s * 0.6 * (j > 9), w - 1.1 + f(j) - s * 0.6 * (j > 9))) if p.view == 'ben' else (lambda j: (w + f(j), w + f(j))),
            folds=folds if folds is not None else [(-3, 6, long, 2), (4, 6, long - 1, 1)])


# ---- He is late, and he is sure of everything: a dark suit, and the one red thing in the whole bus -----------------
def cavat(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 6, 'paint': look('dentoc', iris='#6a5040', a='navy', b='trang', c='navy', d='ung', e='tuoi', f='da')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    case = view != 'sau' and act in ('dung', 'di', 'ngoi')
    if view == 'ben':
        p.arm(1, m='a')
    pants(p)
    coat(p, 13, folds=[(0 if view == 'sau' else 99, 8, 13, 0), (-4, 5, 13, 2), (4, 6, 12, 1)])
    if view == 'truoc':
        p.put(['ioooooi', '.ooeoo.', '.ooeoo.', '..oeo..', '..oeo..', '...e...'], c - 2.5, n + 1)
        p.put(['TTR', '.R.', 'TRE', 'TRE', 'TRE', 'RRE', 'RRE', '.E.'], c - 0.5, n + 1, seam=True)
        p.dots([(c - 3 + i, n + 6 + i) for i in range(0, 3)] + [(c + 4 - i, n + 6 + i) for i in range(0, 3)], ('a', 4))
    elif view == 'ben':
        p.put(['oo', 'TR', 'RE', 'RE', 'RE'], c + 2.6, n + 1, seam=False)
    if view != 'ben':
        p.arms(m='a')
    p.head()
    if view == 'truoc':                                                                                                 # brows that have decided
        p.dots([(x + i, y + 10) for i in (6, 7, 8, 15, 16, 17)] + [(x + 8, y + 11), (x + 15, y + 11)], ('hair', 0))
    if view == 'ben':
        p.arm(-1, m='a')
    if case:
        hx, hy = c + (p.wide + 1.8 if view == 'truoc' else 0.5), n + p.tall + 1
        if act != 'ngoi':
            p.lay({(at(hx - 4 + i), at(hy + 2 + j)): ('f', 3 if j == 0 or i == 0 else 1 if j > 5 or i > 7 else 2) for i in range(9) for j in range(7)}, True)
            p.dots([(at(hx) - 1, at(hy) + 4), (at(hx) + 1, at(hy) + 4)], ('b', 3))
    return p


# ---- Chị Thảo, straight from the office ---------------------------------------------------------------------------------
def hanh(view, act, k):
    p = Person({'toc': 'dai', 'rong': 5.2, 'paint': look('nautoc', iris='#5a4a6a', a='duong', b='xam', c='xam', d='ung', e='tuoi', f='gach')}, view, act, k)
    c, n = p.c, p.n
    s = swing(p)
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('c', 'd', bare=6, r=4)
    p.cloth('b', n + 9, 9, (lambda j: (4.2 + j * 0.12 + s * 0.4, 4.2 + j * 0.12 - s * 0.4)) if view == 'ben' else (lambda j: (5.0 + j * 0.16, 5.0 + j * 0.16)), folds=[(-2, 2, 9, 3), (3, 2, 9, 1)])
    p.cloth('a', n + 1, 9, [(4.0, 4.2)] if view == 'ben' else [(5.4, 5.4)], folds=[(-3, 4, 9, 2), (3, 4, 8, 1)])
    if view == 'truoc':                                                                                               # the card on its ribbon
        p.put(['T...T', '.T.T.', '..T..'], c - 2, n + 1)
        p.put(['iooi', 'oyyo', 'oooi'], c - 1.5, n + 5, seam=True)
    if view != 'ben':
        p.arms(m='a')
    p.head()
    if view == 'ben':
        p.arm(-1, m='a')
    if view == 'truoc' and act in ('dung', 'di', 'lam'):                                                            # her bag
        p.lay({(at(c - 9 + i), at(n + 11 + j)): ('f', 3 if j == 0 else 1 if i > 4 else 2) for i in range(7) for j in range(6)}, True)
    return p


# ---- Bà Năm: a cone of palm leaf, and the tickets she has not sold -----------------------------------------------------
def nonla(p, x, y):
    low = 9
    p.shave(x, y, low - 1)
    m = x + (11.5 if p.view != 'ben' else 11.5)
    out = {}
    for j in range(13):
        w = 1.2 + j * 1.12
        for i in range(at(m - w), at(m + w) + 1):
            u = (i - (m - w)) / (2 * w + 0.01)
            tone = 4 if u < 0.26 else 3 if u < 0.6 else 2 if u < 0.84 else 1
            if j % 3 == 2 and tone > 1:
                tone -= 1
            out[i, y - 4 + j] = ('e', tone)
    w = 1.2 + 12 * 1.12
    for i in range(at(m - w) + 1, at(m + w)):
        out[i, y + 9] = ('e', 1 if i < m else 0)
    p.lay(out, True)


def banam(view, act, k):
    p = Person({'toc': 'bui', 'than': 10, 'chan': 9, 'rong': 5.4, 'cui': 1, 'paint': look('bactoc', 'gia', iris='#5a4a3a', a='tim', b='kaki', c='dentoc', d='da', e='non', f='tuoi', g='vang')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    pants(p, 'c', 'd', bare=2, r=5)
    coat(p, 13, w=5.4, flare=0.3)
    if view == 'truoc':
        p.dots([(c, n + 2), (c, n + 5), (c, n + 8), (c, n + 11)], ('a', 4))
    sell = view == 'truoc' and act in ('dung', 'lam', 'ngoi')
    if view != 'ben' and not sell:
        p.arms(m='a')
    p.head(eyes='nham' if act == 'ngu' else None)
    nonla(p, x, y)
    if sell:                                                                                                              # a fan of lottery tickets
        u = k % 2 if act == 'lam' else 0
        p.arm(-1, (-4.2, 8.0), m='a')
        for q, m in ((-4, 'f'), (-2, 'g'), (0, 'f'), (2, 'g')):
            p.lay({(at(c + q + i * (0.2 + q * 0.12) + v), at(n + 4 - i + u + abs(q + 1) * 0.5)): (m, 3 if v == 0 else 2) for i in range(5) for v in range(3)}, True)
        p.arm(1, (3.6, 7.6 + u), m='a')
    if view == 'ben':
        p.arm(-1, m='a')
    return p


# ---- Khoa: he heard nothing of all this, he had his music on ------------------------------------------------------------
def khoa(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 5.6, 'paint': look('nautoc', iris='#3a6a8a', a='xam', b='bien', c='cham', d='trang', e='bacha', f='la')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    if view == 'ben':
        p.lay({(at(c - 9 + i), n + 2 + j): ('f', 3 if i == 0 or j == 0 else 1 if j > 8 else 2) for i in range(5) for j in range(11)}, True)
        p.arm(1, m='a')
    pants(p)
    coat(p, 12)
    if view == 'truoc':                                                                                                 # a hood, a pocket, the straps of his bag
        p.put(['rre.eew', '.rweww.', '..www..'], c - 3, n + 1, seam=True)
        p.dots([(c - 1, n + 4), (c - 1, n + 5), (c + 2, n + 4), (c + 2, n + 5)], ('d', 4))
        p.put(['.wwwwww.', 'wwwwwwww'], c - 3.5, n + 9)
        p.dots([(c - 5, n + j) for j in range(1, 9)] + [(c + 5, n + j) for j in range(1, 9)], ('f', 3))
    if view == 'sau':
        p.lay({(at(c - 5 + i), n + 2 + j): ('f', 3 if i < 3 or j == 0 else 1 if i > 8 or j > 9 else 2) for i in range(11) for j in range(12)}, True)
        p.lay({(at(c - 3 + i), n + 8 + j): ('f', 3 if j == 0 else 1) for i in range(7) for j in range(4)}, True)
    if view != 'ben':
        p.arms(m='a')
    p.head(); tufts(p, x, y)
    st = __import__('dau').NGAN[view]
    phones(p, x, y, st)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


# ---- Chú Thành: a cap, a whistle, somebody has to be in charge ---------------------------------------------------------------
def cap(p, x, y, m='b', badge='e'):
    p.shave(x, y, 6)
    key = {'b': 'yuiop'}[m]
    t = lambda rows: [r.translate(str.maketrans('01234', key)) for r in rows]                       # noqa: E731
    if p.view == 'ben':
        p.put(t(['.....333332.......', '...33344433221....', '..3334443332221...', '..0111111111110...', '..2222222222111333', '..11111111111.0000']), x + 3, y, seam=True)
    else:
        p.put(t(['......3333332.......', '...33344444333221...', '..3334444433333221..', '.333344433333322211.', '..001111111111110...', '..222222222222211...'] + (['...0000000000000....'] if p.view == 'truoc' else [])), x + 2, y - 1, seam=True)
        if p.view == 'truoc':
            p.put(['.T.', 'TRE', '.E.'], x + 10.6, y + 1, seam=True)


def thanh(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 7, 'paint': look('dentoc', 'nau', iris='#4a3a3a', a='duong', b='navy', c='navy', d='ung', e='kim', f='tuoi')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    belly = (0, .3, .6, .9, 1.2, 1.5, 1.7, 1.8, 1.8, 1.6, 1.2, .8, .6)
    if view == 'ben':
        p.arm(1, m='a')
    pants(p, r=6)
    p.cloth('a', n + 1, 12, (lambda j: (5.6, 5.6 + belly[j])) if view == 'ben' else (lambda j: (7 + belly[j] * 0.5, 7 + belly[j] * 0.5)), folds=[(0 if view == 'truoc' else 99, 2, 12, 1), (-4, 6, 12, 2), (5, 5, 11, 1)])
    p.cloth('b', n + 11, 2, (lambda j: (5.8, 7.2)) if view == 'ben' else (lambda j: (7.8, 7.8)))
    if view == 'truoc':
        p.put(['.TT.', '.EE.'], c - 1.5, n + 11)
        p.put(['iuy', '.u.', '.u.', '.u.', '.y.'], c - 1, n + 1, seam=True)
        p.put(['QQQ', 'TRE'], c - 6, n + 4); p.put(['QQQ', 'QQQ'], c + 4, n + 4)
        p.dots([(c + 3, n + 2), (c + 4, n + 3), (c + 4, n + 4)], ('f', 3)); p.put(['TT', 'TE'], c + 4, n + 6, seam=True)
    if view != 'ben':
        p.arms(m='a', short=True)
    p.head()
    cap(p, x, y)
    if view != 'sau':
        tache(p, x, y)
    if view == 'ben':
        p.arm(-1, m='a', short=True)
    return p


# ---- Tú, who has a parcel to deliver ------------------------------------------------------------------------------------------
def helmet(p, x, y):
    p.shave(x, y, 9)
    if p.view == 'ben':
        p.put(['.......rtttr........', '.....rrttttreee.....', '...rrrttttreeeew....', '..rrrttttrreeeeeww..', '..rrttttrreeeeeeww..', '.rrrtttrreeeeeeeeww.', '.rrrrrrreeeeeeeewww.', '.reeeeeeeeeeewwwwwq.', '.reeeeeewwqqqqqqqqq.', '.reeeeewwq..........', '..eeeewwq...........', '..eewwwq............'], x + 1, y - 2, seam=True)
    elif p.view == 'truoc':
        p.put(['.......rtttr........', '.....rrttttreee.....', '...rrttttttreeeew...', '..rrtttttrrreeeeww..', '.rrtttttrrreeeeeeww.', '.rrttttrrreeeeeeeww.', '.rrrrrrreeeeeeeewww.', '.reeeeeeeeeeewwwwww.', '..qqqqqqqqqqqqqqqq..'], x + 2, y - 2, seam=True)
        p.put(['oiu', 'oiu', 'oiu', 'oiu'], x + 10.6, y - 1)
    else:
        p.put(['.......rtttr........', '.....rrttttreee.....', '...rrttttttreeeew...', '..rrtttttrrreeeeww..', '.rrtttttrrreeeeeeww.', '.rrttttrrreeeeeeeww.', '.rrrrrrreeeeeeeewww.', '.rreeeeeeeeeeewwwww.', '.rreeeeeeeeeeewwwww.', '.reeeeeeeeeewwwwwqq.', '..eeeeeeeeewwwwwqq..'], x + 2, y - 2, seam=True)


def tu(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 5.8, 'paint': look('dentoc', 'nau', iris='#6a4a2a', a='cam', b='kem', c='dentoc', d='do', e='xanh', f='kaki')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()

    def box(x0, y0, w, h):
        p.lay({(at(x0 + i), at(y0 + j)): ('e', 4 if j == 0 else 3 if i < 2 else 1 if i > w - 3 or j > h - 3 else 2) for i in range(w) for j in range(h)}, True)
        p.lay({(at(x0 + 2 + i), at(y0 + h // 2 - 1 + j)): ('b', 3) for i in range(w - 4) for j in range(2)}, False)
    if view == 'ben':
        box(c - 15, n - 3, 11, 16); p.arm(1, m='a')
    if view == 'truoc':
        box(c - 10, n - 4, 22, 13)
    pants(p)
    coat(p, 12, folds=[(0 if view == 'truoc' else 99, 1, 12, 0), (-3, 5, 12, 2), (4, 5, 11, 1)])
    p.cloth('b', n + 7, 2, (lambda j: (p.wide - 1.3, p.wide - 1.0)) if view == 'ben' else (lambda j: (p.wide, p.wide)), seam=False, hem=False, top=False)
    if view == 'truoc':
        p.dots([(c - 4, n + j) for j in range(1, 7)] + [(c + 4, n + j) for j in range(1, 7)], ('e', 1))
    if view != 'ben':
        p.arms(m='a')
    p.head()
    helmet(p, x, y)
    if view == 'sau':
        box(c - 8 + round(swing(p) * 0.9), n - 1, 17, 15)       # it hangs loose: it sways with the walk
    if view == 'ben':
        p.arm(-1, m='a')
    return p


# ---- The one who will not get off: two eyes over a blanket ------------------------------------------------------------------------
def men(view, act, k):
    p = Person({'toc': 'bui', 'rong': 7.4, 'than': 11, 'chan': 8, 'paint': look('nautoc', iris='#6a5a4a', a='hong', b='kem', c='xam', d='xanh', e='vang')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    p.legs('c', 'd', r=4)
    w = lambda j: 5.0 + min(j, 5) * 0.75 + max(0, j - 9) * 0.12                                     # noqa: E731
    p.cloth('a', n - 1, 19, (lambda j: (w(j) - 0.8, w(j) - 0.6)) if view == 'ben' else (lambda j: (w(j), w(j))), folds=[(1 if view == 'truoc' else 99, 3, 19, 0), (-4, 8, 19, 2), (5, 6, 18, 1), (-1, 12, 19, 2)])
    for dx, dy in ((-5, 5), (-2, 9), (3, 6), (6, 11), (-6, 13), (3, 14), (-1, 16), (0, 3)):                      # stars on it
        p.dots([(c + dx, n + dy), (c + dx - 1, n + dy + 1), (c + dx + 1, n + dy + 1), (c + dx, n + dy + 1), (c + dx, n + dy + 2)], ('e', 3))
    p.head(eyes='nham' if act in ('ngu', 'ngoi') else 'cup')
    if view != 'sau':                                                                                                # pulled up to the nose
        a, b, r = (x + 4, x + 20, y + 16) if view == 'truoc' else (x + 9, x + 20, y + 16)
        p.lay({(i, r + j): ('a', 4 if j == 0 else 3 if i < a + 5 else 2) for i in range(a, b) for j in range(4) if not (j == 0 and i in (a, b - 1))}, True)
    if act == 'vui' or act == 'so':
        p.late = None
    return p


# ---- Bác Tài: he does not speak. The scarf hides where the voice was ------------------------------------------------------------------
def bactai(view, act, k):
    p = Person({'toc': 'ngan', 'rong': 6.2, 'paint': look('bactoc', 'gia', iris='#4a6a7a', a='kem', b='reu', c='kaki', d='ung', e='reu', f='tuoi')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    pants(p)
    coat(p, 12)
    p.cloth('b', n + 2, 11, [(4.8, 3.8)] if view == 'ben' else (lambda j: (5.0, 5.0)), folds=[(0 if view == 'truoc' else 99, 0, 11, 0), (-3, 4, 11, 2), (3, 3, 10, 1)])
    if view == 'truoc':
        p.dots([(c + 1, n + 5), (c + 1, n + 8)], ('a', 3)); p.dots([(c - 4, n + 8), (c - 3, n + 8), (c - 2, n + 8)], ('b', 0))
    if view != 'ben':
        p.arms(m='a')
    p.head()
    collar2(p)
    p.shave(x, y, 6)
    if view == 'ben':
        p.put(['.....rrrtte.......', '...rrrttteeeew....', '..rrrtteeeeeeww...', '..rreeeeeeeeewwww.', '..eeeeewwwwwwwqqqq'], x + 3, y + 1, seam=True)
    else:
        p.put(['.....rrttttee.......', '...rrrtttteeeeew....', '..rrrttteeeeeeewww..', '..rreeeeeeeeeewwww..'] + (['...wwwwwwwwwwwwwww..', '....qqqqqqqqqqqqq...'] if view == 'truoc' else ['..eeeeeeewwwwwwwww..']), x + 2, y + 0, seam=True)
    if view != 'sau':
        tache(p, x, y)
    if act == 'lam' and view == 'truoc':                                                                          # he holds up what he has to say
        p.put(['8999999999998', '9ooooooooooi9', '9oyyyoyyoyyo9', '9oooooooooio9', '9oyyoyyyyooi9', '9ooooooooiio9', '8888888888888'], c - 6, n + 4, seam=True)
        p.arm(-1, (-6.4, 9.6), m='a'); p.arm(1, (6.4, 9.6), m='a')
    if view == 'ben':
        p.arm(-1, m='a')
    return p


def collar2(p):
    p.o['paint']['g'] = MAU['tuoi']
    if p.view == 'ben':
        p.lay({(at(p.c - 4 + i), p.n + j): ('f', (3 if i < 3 else 2) - (j > 2)) for i in range(9) for j in range(4) if not (j in (0, 3) and i in (0, 8))}, True)
        p.lay({(at(p.c - 5 - j * 0.3 + i), p.n + 3 + j): ('f', 2 - (i > 1)) for i in range(3) for j in range(6)}, True)
    else:
        p.lay({(at(p.c - 5.5 + i), p.n + j): ('f', (3 if i < 5 else 2) - (j > 2)) for i in range(12) for j in range(4) if not (j in (0, 3) and i in (0, 11))}, True)
        if p.view == 'truoc':
            p.lay({(at(p.c + 2 + i), p.n + 3 + j): ('f', 3 - i) for i in range(3) for j in range(6)}, True)


# ---- Bé Đậu, nine nights under the switchboard: a grown-up's jacket down to the knees, one biscuit left -----------------------------------
def bedau(view, act, k):
    p = Person({'toc': 'bob', 'than': 8, 'chan': 7, 'rong': 5.2, 'paint': look('dentoc', iris='#4a6a3a', a='la', b='kem', c='cham', d='vang', e='dau', f='kem')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    s = swing(p)
    if view == 'ben':
        p.arm(1, m='a', w=5)
    p.legs('c', 'd', bare=3, r=4)
    p.cloth('a', n + 1, 12, (lambda j: (4.4 + j * 0.12 + s * 0.5, 4.6 + j * 0.12 - s * 0.5)) if view == 'ben' else (lambda j: (5.6 + j * 0.14, 5.6 + j * 0.14)), folds=[(0 if view == 'truoc' else 99, 1, 12, 0), (-3, 5, 12, 2), (4, 4, 11, 1)])
    if view == 'truoc':
        p.dots([(c + 1, n + 4), (c + 1, n + 8)], ('d', 3)); p.put(['ww.', 'www'], c - 5, n + 7); p.put(['.ww', 'www'], c + 3, n + 7)
    eat = view == 'truoc' and act in ('dung', 'lam', 'ngoi')
    if view != 'ben' and not eat:
        p.arms(m='a', w=5)
    p.head()
    if eat:
        u = k % 2 if act == 'lam' else 0
        p.arm(-1, (-2.6, 5.2 - u), m='a', w=4); p.arm(1, (2.8, 5.2 - u), m='a', w=4)
        p.put(['.TTR.', 'TERTR', 'TRTE.', '.RE..'], c - 2, n + 2 - u, seam=True)
    if view == 'ben':
        p.arm(-1, m='a', w=5)
    return p


# ---- At the wharf -------------------------------------------------------------------------------------------------------------------------
def chepluat(view, act, k):
    """The guild that writes the rules down: ink on every finger, a hat like the cap of a pen."""
    p = Person({'toc': 'dai', 'rong': 5.4, 'paint': look('dentoc', iris='#4a4a7a', a='tim', b='kem', c='navy', d='ung', e='kim', f='tuoi')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('c', 'd', r=4)
    coat(p, 18, w=5.6, flare=0.22, folds=[(1 if view == 'truoc' else 99, 2, 18, 0), (-4, 9, 18, 2), (4, 9, 17, 1)])
    p.cloth('b', n + 10, 2, (lambda j: (4.6, 4.8)) if view == 'ben' else (lambda j: (5.8, 5.8)))
    if view == 'sau':
        p.arms(m='a')                                                     # under the hair
    p.head(); glasses(p, x, y)
    p.shave(x, y, 5)
    p.put(['.....rt.....', '....rrte....', '...rrrtee...', '..rrrttteew.', '..rrreeeeew.', '.QQEEREEEEQ.', 'wwwwwwwwwwqq'] if view != 'ben' else ['....rt....', '...rrte...', '..rrrtee..', '.rrrttteew', '.rrreeeeew', 'QQEEREEEEQ', 'wwwwwwwwqq'], x + (6 if view != 'ben' else 6), y - 3, seam=True)
    book = view == 'truoc' and act in ('dung', 'lam', 'ngoi')
    if book:
        u = k % 4 if act == 'lam' else 0
        p.arm(-1, (-5, 9), m='a')
        p.lay({(at(c - 6 + i), at(n + 5 + j)): ('d', 2) if i in (0, 12) or j in (0, 8) else ('b', 4 if i != 6 else 2) for i in range(13) for j in range(9)}, True)
        p.dots([(c - 4 + i, n + 7 + j) for i in range(4) for j in (0, 2, 4)] + [(c + 2 + i, n + 7 + j) for i in range(1 + u) for j in (0, 2)], ('c', 1))
        hx, hy = p.arm(1, (4.4 + (u in (1, 2)), 8.8 - (u > 1)), m='a')
        p.lay({(at(hx - 1 + i * 0.6), at(hy - 1 - i)): ('e', 3) for i in range(7)}, True)
    elif view == 'truoc':
        p.arms(m='a')
    if view == 'ben':
        p.arm(-1, m='a')
    return p


def gaccong(view, act, k):
    """The guild that keeps the gates: as broad as one, a key as long as an arm."""
    p = Person({'toc': 'ngan', 'rong': 8, 'than': 12, 'chan': 12, 'paint': look('nautoc', 'nau', iris='#4a5a3a', a='reu', b='thep', c='ung', d='dentoc', e='kim', f='kem')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a', w=5)
    pants(p, r=6)
    coat(p, 14, w=8 if view != 'ben' else 7)
    p.cloth('c', n + 10, 2, (lambda j: (5.8, 6.0)) if view == 'ben' else (lambda j: (8.2, 8.2)))
    if view == 'truoc':
        p.put(['TT', 'EE'], c - 0.5, n + 10)
        p.dots([(c - 6 + i, n + 2 + i) for i in range(8)] + [(c - 5 + i, n + 2 + i) for i in range(8)], ('c', 2))
    if view != 'ben':
        p.arms(m='a', w=5, sides=(-1, 1) if view == 'sau' else (-1,))
        for q in (-1, 1):
            p.lay({(at(c + q * 9.5 + i - 3), n + 1 + j): ('b', 4 if j == 0 else 3 if i < 3 else 1 if j > 2 else 2) for i in range(7) for j in range(4) if not (j == 0 and i in (0, 6))}, True)
    p.head()
    from vai import beard
    if view != 'sau':
        beard(p, x, y, 4, 7)
    if view != 'sau':
        kx = c + (9 if view == 'truoc' else 6)
        p.lay({(at(kx + i), n + 9 + j): ('e', 3 - i) for i in range(2) for j in range(13)}, True)
        p.put(['.TRE.', 'T...E', 'T...E', '.REE.'], kx - 1.5, n + 5, seam=True); p.put(['TRE', '.E.', 'TRE'], kx + 1, n + 18, seam=True)
    if view == 'truoc':
        p.arm(1, (9.4, 10.2), m='a', w=5)                                # he never lets go of it
        p.lay({(at(c + 9.5 + i - 3), n + 1 + j): ('b', 4 if j == 0 else 3 if i < 3 else 1 if j > 2 else 2) for i in range(7) for j in range(4) if not (j == 0 and i in (0, 6))}, True)
    if view == 'ben':
        p.arm(-1, m='a', w=5)
    return p


def laibuon(view, act, k):
    """The house that trades in what the fog leaves behind: three bags, a price for each."""
    p = Person({'toc': 'ngan', 'rong': 6, 'than': 10, 'chan': 10, 'paint': look('dentoc', 'nau', iris='#7a5a2a', a='gach', b='xanh', c='luc', d='ung', e='vang', f='kaki')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    from vai import turban
    if view != 'truoc':
        p.lay({(at(c - (12 if view == 'ben' else 7) + i), n - 1 + j): ('f', 3 if i < 4 or j == 0 else 1 if j > 10 else 2) for i in range(9 if view == 'ben' else 15) for j in range(13)}, True) if view == 'ben' else None
    if view == 'ben':
        p.arm(1, m='a')
    pants(p, r=6)
    coat(p, 14, w=6.2, flare=0.3)
    p.cloth('b', n + 9, 3, (lambda j: (5.2, 5.4)) if view == 'ben' else (lambda j: (6.6, 6.6)), folds=[(3, 0, 3, 1)])
    if view == 'sau':
        p.lay({(at(c - 7 + i), n + 1 + j): ('f', 3 if i < 4 or j == 0 else 1 if j > 10 else 2) for i in range(15) for j in range(13)}, True)
    if view != 'ben':
        p.arms(m='a')
    p.head()
    if view != 'sau':
        tache(p, x, y)
    turban(p, x, y, 'e', None)
    if view == 'truoc':
        for q, m in ((-1, 'f'), (1, 'c')):
            p.lay({(at(c + q * 8.5 - 3 + i), n + 11 + j): (m, 3 if i < 2 else 1 if j > 4 else 2) for i in range(7) for j in range(7) if not (j == 0 and i in (0, 1, 5, 6))}, True)
            p.dots([(at(c + q * 8.5 - 1 + i), n + 11) for i in range(3)], ('e', 3))
    if view == 'ben':
        p.arm(-1, m='a')
    return p


# ---- Four more who came by the same road ----------------------------------------------------------------------------------------------------------
def _khach(view, act, k, toc, paint, long=12, more=None, **shape):
    p = Person({'toc': toc, 'rong': 5.8, 'paint': paint, **shape}, view, act, k)
    if view == 'ben':
        p.arm(1, m='a')
    pants(p, r=5 if long < 16 else 4)
    coat(p, long, flare=0.3 if long > 14 else 0)
    if view == 'truoc':
        p.dots([(p.c, p.n + 3 + i * 3) for i in range(long // 4)], ('b', 3))
    if view != 'ben':
        p.arms(m='a')
    p.head()
    if more:
        more(p, *p.spot())
    if view == 'ben':
        p.arm(-1, m='a')
    return p


def khanrang(p, x, y):
    """A checked scarf over the hair, tied under the chin."""
    p.shave(x, y, 8)
    if p.view == 'ben':
        rows = ['......TTTTTR......', '....TTTTRRREEE....', '...TTTRRREEEEEE...', '..TTTRRREEEEEEEW..', '..TTRRREEEEEEEW...', '..TRRREEEEEEEW....', '..TRREEEEEEWW.....', '..RRREEEEEEW......', '..RREEEEEEWW......', '..RREEEEEEWW......', '...REEEEEWWW......', '...REEEEEEWW......', '....REEEEWWWW.....', '.....EEEEWWWWW....']
    elif p.view == 'truoc':
        rows = ['.......TTTTRR.......', '.....TTTRRRREEE.....', '...TTTRRRRREEEEEE...', '..TTTRRREEEEEEEEEW..', '..TTRREEEEEEEEEEWW..', '.TTRREEEEEEEEEEEEWW.', '.TRREEEEEEEEEEEEEWW.', '.TRREWWWWWWWWWWEEWW.', '.TRW............WWW.', '.TR..............WW.', '.TR..............WW.', '.TR..............WW.', '.TR..............WW.', '.TRE............EWW.', '..RRE..........EWW..', '...RREE......EEWW...', '....RREEEEEEEEWW....', '......REEREEWW......', '.......EE..EW.......']
    else:
        rows = ['.......TTTTRR.......', '.....TTTRRRREEE.....', '...TTTRRRRREEEEEE...', '..TTTRRREEEEEEEEEW..', '..TTRREEEEEEEEEEWW..', '.TTRREEEEEEEEEEEEWW.', '.TRREEEEEEEEEEEEEWW.', '.TRREEEEEEEEEEEEEWW.', '.TRREEEEEEEEEEEEEWW.', '.TRREEEEEEEEEEEEEWW.', '.TRREEEEEEEEEEEEWWW.', '..RREEEEEEEEEEEWWW..', '..RRREEEEEEEEEWWWW..', '...RREEEEEEEEWWWW...', '....RREEEEEWWWWW....', '......REEEWWWW......']
    p.put(rows, x + (2 if p.view != 'ben' else 3), y - 1, seam=True)


def beret(p, x, y):
    p.shave(x, y, 5)
    p.put(['.......W..........', '...RRRTTEEEEEW....', '..RRRTTEEEEEEEWW..', '.RRREEEEEEEEEEWWW.', 'RREEEEEEEEEEEWWWWW', '.WWWWWWWWWWWWWQQQ.'] if p.view != 'ben' else ['.....W..........', '..RRRTTEEEEW....', '.RRRTTEEEEEEWW..', 'RRREEEEEEEEEWWW.', 'RREEEEEEEEEWWWWW', '.WWWWWWWWWWQQQ..'], x + 3, y - 1, seam=True)


def capthe(p, x, y):
    p.o['paint']['b'] = MAU['reu']
    cap(p, x, y)


def hka(view, act, k):
    return _khach(view, act, k, 'bui', look('nautoc', 'gia', iris='#5a4a4a', a='bacha', b='kem', c='dentoc', d='da', e='gach'), 16, khanrang, than=10, chan=9)


def hkb(view, act, k):
    return _khach(view, act, k, 'ngan', look('bactoc', 'gia', iris='#4a5a6a', a='gach', b='kem', c='kaki', d='ung', e='navy'), 13, lambda p, x, y: (beret(p, x, y), tache(p, x, y) if p.view != 'sau' else None))


def hkc(view, act, k):
    return _khach(view, act, k, 'ngan', look('dentoc', 'nau', iris='#5a4030', a='kaki', b='kem', c='navy', d='ung', e='kim'), 12, capthe, chan=13)


def hkd(view, act, k):
    return _khach(view, act, k, 'bob', look('nautoc', iris='#6a4a6a', a='vang', b='kem', c='xanh', d='trang', e='kim'), 11, None, chan=11, rong=5.2)


# ---- Dạ Oanh as she was before that night: white, clean, her hair tied back under the cap --------------------------------------
def oanh(view, act, k):
    p = Person({'toc': 'dai', 'rong': 5.2, 'paint': look('dentoc', iris='#4a3a5a', a='trang', b='duong', c='trang', d='trang', e='tuoi', f='kim')}, view, act, k)
    c, n = p.c, p.n
    x, y = p.spot()
    s = swing(p)
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('c', 'd', bare=6, r=4)
    p.cloth('a', n + 1, 16, (lambda j: (4.0 + max(0, j - 7) * 0.22 + s * 0.4, 4.2 + max(0, j - 7) * 0.22 - s * 0.4)) if view == 'ben' else (lambda j: (5.2 + max(0, j - 7) * 0.24, 5.2 + max(0, j - 7) * 0.24)),
            folds=[(-3, 9, 16, 2), (3, 9, 16, 1)] + ([(0, 2, 16, 1)] if view == 'truoc' else []))
    p.cloth('b', n + 8, 2, [(4.2, 4.4)] if view == 'ben' else [(5.4, 5.4)])
    if view == 'truoc':
        p.put(['uuu', 'fff'], c + 1.5, n + 3)
        p.dots([(c - 3, n + 3), (c - 4, n + 4), (c - 3, n + 4), (c - 2, n + 4), (c - 3, n + 5)], ('e', 3))
    if view != 'ben':
        p.arms(m='a')
    p.head()
    p.shave(x, y, 4)
    if view == 'truoc':                                                                                                 # a folded cap with a red cross on it
        p.put(['..ttttttrr..', '.ttttEErrre.', 'ttttEEEErrre', 'ttrrrEErrree', '.QQQQQQQQQQ.'], x + 6, y - 1, seam=True)
    elif view == 'sau':
        p.put(['..ttttttrr..', '.tttttrrrre.', 'tttttrrrrree', 'ttrrrrrrreee', '.QQQQQQQQQQ.'], x + 6, y - 1, seam=True)
    else:
        p.put(['.tttttrr..', 'ttttEErrre', 'tttEEEErre', 'ttrrEErree', '.QQQQQQQQQ'], x + 6, y - 1, seam=True)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


# ---- Those who stayed at the wharf ----------------------------------------------------------------------------------------------------------
def nonla(p, x, y):
    """A cone of palm leaves, a ribbon under the chin."""
    p.shave(x, y, 5)
    if p.view == 'ben':
        p.put(['.......TT.......', '......TTTR......', '.....TTRRRE.....', '...TTTRRRREE....', '..TTRRRRRREEEE..', '.TTRRRRRRREEEEW.', 'WWWWWWWWWWWWWWWW'], x + 3, y - 4, seam=True)
    else:
        p.put(['.........TT.........', '........TTRR........', '......TTTRRREE......', '....TTTRRRRREEEE....', '..TTTRRRRRRRREEEEW..', '.TTRRRRRRRRRREEEEEW.', 'WWWWWWWWWWWWWWWWWWWW'], x + 2, y - 4, seam=True)


def bachao(view, act, k):
    def more(p, x, y):
        khan(p, x, y)
    p = _khach(view, act, k, 'bui', look('bactoc', 'gia', iris='#5a4a3a', a='luc', b='kem', c='dentoc', d='da', e='gach'), 13, more, than=10, chan=9, rong=6.4)
    if view == 'truoc':
        p.lay({(at(p.c - 4 + i), p.n + 6 + j): ('b', 4 if j == 0 else 3 if i < 6 else 2) for i in range(9) for j in range(9)}, True)
    return p


def khan(p, x, y):
    """A cloth knotted over the hair, the way cooks wear it."""
    p.shave(x, y, 5)
    p.put(['.....TTRRR......', '...TTRRRREEE....', '..TTRRRREEEEE...', '.TRRRRREEEEEEW..', '.WWWWWWWWWWWWWW.'] if p.view != 'ben' else ['....TTRRR.....', '..TTRRRREEE...', '.TRRRRREEEEW..', '.WWWWWWWWWWWWW'], x + 4, y - 1, seam=True)


def benbo(view, act, k):
    return _khach(view, act, k, 'dai', look('dentoc', iris='#4a4a6a', a='duong', b='kem', c='navy', d='da', e='kim'), 11, nonla, chan=11, rong=5.2)


def bencha(view, act, k):
    return _khach(view, act, k, 'ngan', look('dentoc', 'nau', iris='#4a5a4a', a='ung', b='kem', c='reu', d='dentoc', e='gach'), 12, None, chan=13, rong=6.4)


def bengia(view, act, k):
    return _khach(view, act, k, 'bui', look('bactoc', 'gia', iris='#5a4a5a', a='tim', b='kem', c='dentoc', d='da', e='vang'), 17, None, than=10, chan=9)


# ---- Two who sell at the night market, pulled down below while they were loading their goods (ham-nhap-mon.md) ----------------------------------
def _hangcho(p, m, long=9):
    """The apron of a stall: a wide pocket for the small change, its strings round the neck."""
    c, n = p.c, p.n
    if p.view == 'truoc':
        p.lay({(at(c - 4 + i), n + 4 + j): (m, 4 if j == 0 else 3 if i < 5 else 2) for i in range(9) for j in range(long)}, True)
        p.dots([(c - 3, n + 2), (c - 3, n + 3), (c + 4, n + 2), (c + 4, n + 3)], (m, 3))
        p.dots([(c - 3 + i, n + 9) for i in range(8)], (m, 1))
    elif p.view == 'ben':
        p.lay({(at(c + 1 + i), n + 4 + j): (m, 3 if i < 2 else 2) for i in range(4) for j in range(long)}, True)
    else:
        p.dots([(c - 5 + i, n + 8) for i in range(11)], (m, 2)); p.dots([(c, n + 9), (c - 1, n + 10), (c + 1, n + 10), (c + 1, n + 11)], (m, 3))


def vinh(view, act, k):
    def more(p, x, y):
        if p.view != 'sau':
            tache(p, x, y)
    p = _khach(view, act, k, 'ngan', look('dentoc', 'nau', iris='#4a3a2a', a='vang', b='kem', c='cham', d='ung', e='reu'), 12, more, chan=12, rong=6.2)
    _hangcho(p, 'e')
    return p


def hien(view, act, k):
    p = _khach(view, act, k, 'dai', look('dentoc', iris='#6a4a3a', a='hong', b='kem', c='xam', d='ung', e='bacha'), 12, None, chan=11, rong=5.4)
    _hangcho(p, 'e')
    return p


PEOPLE = [cavat, hanh, banam, khoa, thanh, tu, men, bactai, bedau, chepluat, gaccong, laibuon, hka, hkb, hkc, hkd, oanh, bachao, benbo, bencha, bengia, vinh, hien]
