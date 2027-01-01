"""The family of the opening (prototypes/hoi-tho-san/truyen/kich-ban-mo-dau.md), twelve years ago and since. Read at the end of vai.py.
He wears brick red and she wears leaf green: the two guns, and the two children after them. Nam has his mother's brown hair, Út the dark hair of her father."""
from suong import _khach, at
from nguoi import Person
from vai import MAU, R, collar, look, swing, tache, tufts

MAU.update({'huyen': R('12101f 1f1f38 2d2f52 464a78 7378ac'), 'hat': R('1c1014 38221c 583828 7c5238 ae7e54')})                    # the hair of the two heroes


def ba(view, act, k):
    """Sleeves pushed up, a big grin under the moustache, a copper card on a string round the neck."""
    def more(p, x, y):
        tache(p, x, y)
    p = _khach(view, act, k, 'ngan', look('huyen', 'nau', iris='#4a3a2a', a='gach', b='kem', c='kaki', d='da', e='kim'), 12, more if view != 'sau' else None, chan=12, rong=6.4)
    if view == 'truoc' and act != 'vui':
        c, n = p.c, p.n
        p.dots([(c - 2, n + 1), (c - 2, n + 2), (c - 1, n + 3), (c + 3, n + 1), (c + 3, n + 2), (c + 2, n + 3)], ('e', 1))
        p.put(['EE', 'EE'], c, n + 4, seam=True)
    return p


def ma(view, act, k):
    """Hair tied up, a pen behind the ear."""
    p = Person({'toc': 'bui', 'rong': 5.4, 'paint': look('hat', iris='#6a4a3a', a='la', b='trang', c='dentoc', d='da', e='kim')}, view, act, k)
    c, n, s = p.c, p.n, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('c', 'd', r=4)
    p.cloth('a', n + 1, 13, (lambda j: (4.2 + max(0, j - 6) * 0.16 + s * 0.6, 4.3 + max(0, j - 6) * 0.16 - s * 0.6)) if view == 'ben' else (lambda j: (5.4 - (0.6 if 5 < j < 9 else 0) + max(0, j - 8) * 0.3, 5.4 - (0.6 if 5 < j < 9 else 0) + max(0, j - 8) * 0.3)),
            folds=[(0 if view == 'truoc' else 99, 2, 13, 1), (-3, 8, 13, 2), (3, 8, 13, 1)])
    if view == 'truoc':
        p.dots([(c, n + 3), (c, n + 6), (c, n + 9)], ('b', 3))
        p.put(['SS'], c - 0.5, n + 1)
    if view != 'ben':
        p.arms(m='a')
    p.head()
    if view != 'sau':                                                                                                     # the pen: a stroke of blue with a white end
        p.lay({(x + (18 if view == 'truoc' else 8) + i, y + 9 - i // 2): ('b' if i > 3 else 'e', 3) for i in range(6)}, True)
    if view == 'ben':
        p.arm(-1, m='a')
    return p


def ngoai(view, act, k):
    """Small, upright, a checked cloth over one shoulder."""
    p = Person({'toc': 'bui', 'than': 10, 'chan': 8, 'rong': 5.4, 'cui': 1, 'paint': look('bactoc', 'gia', iris='#5a4a3a', a='man', b='trang', c='dentoc', d='da', e='do')}, view, act, k)
    c, n, s = p.c, p.n, swing(p)
    if view == 'ben':
        p.arm(1, m='a')
    p.legs('c', 'd', r=4)
    p.cloth('a', n + 1, 13, (lambda j: (4.4 + s * 0.5, 4.6 - s * 0.5)) if view == 'ben' else [(5.6, 5.6)], folds=[(0 if view == 'truoc' else 99, 2, 13, 1), (-3, 7, 13, 2), (4, 6, 12, 1)])
    if view != 'ben':
        p.arms(m='a')
    scarf = {}
    for j in range(9 if view != 'ben' else 8):                                                                                # the cloth, white with red squares
        for i in range(3):
            q = c + (3 if view == 'truoc' else -5 if view == 'sau' else -1) + i
            scarf[at(q), n + 1 + j] = ('e', 2) if (i + j) % 3 == 0 else ('b', 3)
    p.lay(scarf, True)
    p.head()
    if view == 'ben':
        p.arm(-1, m='a')
    return p


def _tre(view, act, k, toc, paint, than, chan, rong, more=None, short=True, skirt=False, bare=3):
    """A child: a shirt, and shorts or a skirt."""
    p = Person({'toc': toc, 'than': than, 'chan': chan, 'rong': rong, 'paint': paint}, view, act, k)
    c, n, s = p.c, p.n, swing(p)
    x, y = p.spot()
    if view == 'ben':
        p.arm(1, m='a', short=short, w=3)
    p.legs('skin' if skirt else 'b', 'd', bare=0 if skirt else bare, r=4)
    p.cloth('a', n + 1, than, [(rong - 1.0, rong - 0.8)] if view == 'ben' else [(rong, rong)], folds=[(-2, 4, than, 2), (3, 4, than, 1)])
    if skirt:
        p.cloth('b', n + than, 5, (lambda j: (rong - 0.8 + j * 0.4 + s * 0.5, rong - 0.6 + j * 0.4 - s * 0.5)) if view == 'ben' else (lambda j: (rong + j * 0.4, rong + j * 0.4)), folds=[(-2, 1, 5, 2), (2, 1, 5, 1)])
    if view != 'ben':
        p.arms(m='a', short=short, w=3)
    p.head()
    if more:
        more(p, x, y)
    if view == 'ben':
        p.arm(-1, m='a', short=short, w=3)
    return p


def namnho(view, act, k):
    """Twelve: the same head of hair as later, a white shirt too large for him, short trousers."""
    def more(p, x, y):
        tufts(p, x, y)
        if view == 'truoc':
            collar(p, 'a')
    return _tre(view, act, k, 'ngan', look('hat', iris='#6a4a2a', a='trang', b='navy', d='ung', e='do'), 9, 10, 5.4, more)


def namlon(view, act, k):
    """Eighteen: a work shirt with rolled sleeves, a rag in the belt."""
    p = _tre(view, act, k, 'ngan', look('hat', iris='#6a4a2a', a='gach', b='cham', d='ung', e='kem'), 11, 12, 5.8, lambda p, x, y: tufts(p, x, y), bare=None)
    if view != 'ben':
        p.lay({(at(p.c + (3 if view == 'truoc' else -5) + i), p.n + 11 + j): ('e', 3 if i == 0 else 2) for i in range(2) for j in range(6)}, True)
    return p


def _no(p, x, y):
    """A small ribbon in the hair."""
    q = (x + 15, y + 1) if p.view == 'truoc' else (x + 3, y + 3) if p.view == 'ben' else (x + 6, y + 1)
    p.put(['TT.TT', 'TRERT', '.R.R.'], *q, seam=True)


def utnho(view, act, k):
    """Five: a round head of dark hair, a green dress, and never still."""
    return _tre(view, act, k, 'bob', look('huyen', iris='#5a6a9a', a='bacha', b='bacha', d='da', e='tuoi'), 7, 7, 4.8, _no, skirt=True)


def utlop(view, act, k):
    """Six, on the first day of school: white shirt, blue skirt."""
    return _tre(view, act, k, 'bob', look('huyen', iris='#5a6a9a', a='trang', b='navy', d='ung', e='tuoi'), 8, 8, 4.8, _no, skirt=True)


def utmuoimot(view, act, k):
    """Eleven: the hair grown long, a shirt that will last another year."""
    return _tre(view, act, k, 'dai', look('huyen', iris='#5a6a9a', a='bien', b='navy', d='ung', e='tuoi'), 9, 10, 5.0, None, bare=None)


def ngan(view, act, k):
    """The daughter of Vinh and Hiền, up long past her bedtime."""
    return _tre(view, act, k, 'bob', look('dentoc', 'nau', iris='#4a3a2a', a='hong', b='hong', d='da', e='kim'), 7, 7, 4.8, _no, bare=4)


def dingan(view, act, k):
    """Her aunt."""
    return _khach(view, act, k, 'dai', look('dentoc', 'nau', iris='#4a3a2a', a='duong', b='kem', c='dentoc', d='da', e='kem'), 12, None, chan=11, rong=5.4)


def thoanh(view, act, k):
    """He takes the photographs: a waistcoat full of pockets."""
    p = _khach(view, act, k, 'ngan', look('dentoc', iris='#4a4a5a', a='kaki', b='trang', c='xam', d='ung', e='ung'), 12, None, chan=12, rong=6)
    if view == 'truoc':
        for q in (-5, 2):
            p.lay({(at(p.c + q + i), p.n + 7 + j): ('a', 4 if j == 0 else 1) for i in range(4) for j in range(3)}, True)
    return p


def mantre(view, act, k):
    """Cô Mận at nineteen: hair down, the right arm bandaged to the elbow, somebody else's raincoat."""
    p = _khach(view, act, k, 'dai', look('dentoc', iris='#6a5030', a='kim', b='trang', c='navy', d='ung', e='man'), 15, None, chan=11, rong=5.4)
    if view == 'truoc' and act in ('dung', 'di', 'lam', 'ngoi'):
        p.arm(-1, (-1.0, 5.6), m='b', bend=1.8)
        p.dots([(p.c - 3 + i, p.n + 6 + (i % 2)) for i in range(4)], ('b', 1))
    return p


def benho(view, act, k):
    """The boy whom somebody once led through the fog by two fingers: he throws spears now."""
    return _tre(view, act, k, 'ngan', look('bacha', 'nau', iris='#3a6a6a', a='kaki', b='ung', d='da', e='kem'), 8, 8, 4.8, lambda p, x, y: tufts(p, x, y))


PEOPLE = [ba, ma, ngoai, namnho, namlon, utnho, utlop, utmuoimot, ngan, dingan, thoanh, mantre, benho]
