"""Chữ: letters drawn stroke by stroke, with every Vietnamese mark, in as many hands as a story has writers.

A glyph is 'width | stroke / stroke / ...'; a stroke is points x,y (y upwards: 0 the line, 5 a small letter, 8 a capital);
a point that ends in * stays a corner. Marks are put on top by NFD, so "ề" needs no glyph of its own."""
import os
import unicodedata
from math import cos, hypot, pi, radians, sin

from net import INK, S, even, loop, spin

RAW = {
    'a': '4.3|3.7,4.2 2.6,5 1.1,4.4 .4,2.6 .9,.6 2.1,0 3.7,1.4*/3.9,5 3.7,1.4 4.4,0',
    'b': '4.3|.7,8.2 .6,.2*/.6,3 2.2,5 3.8,3.9 3.9,1.4 2.4,0 .6,.9',
    'c': '3.8|3.6,4 2.4,5 .9,4 .4,2.3 1,.5 2.4,0 3.7,.9',
    'd': '4.4|3.7,4.2 2.4,5 .9,4.1 .4,2.4 .9,.5 2.2,0 3.7,1.3/3.9,8.2 3.7,1.3 4.4,0',
    'e': '4|.6,2.6 3.6,3 3,4.7 1.8,5 .6,3.5 .5,1.5 1.7,0 3.7,.9',
    'g': '4.3|3.7,4.2 2.4,5 .9,4.2 .5,2.5 1.2,.8 2.4,.6 3.7,1.8/3.8,5 3.7,-1.6 2.3,-3 .5,-2',
    'h': '4.4|.7,8.2 .6,0*/.6,3 2.1,5 3.5,4.2 3.6,0*',
    'i': '1.7|.8,5 .7,1 1.5,0/.9,7 1,6.7',
    'k': '4|.7,8.2 .6,0*/3.4,4.8 .8,2.3* 3.7,0*',
    'l': '1.8|.8,8.2 .7,1.2 1.6,0',
    'm': '6.8|.6,5 .6,0*/.6,3.2 1.9,5 3.2,4 3.2,0*/3.2,3.2 4.6,5 6,4.1 6,0*',
    'n': '4.4|.6,5 .6,0*/.6,3.1 2.1,5 3.5,4.2 3.6,0*',
    'o': '4.2|2.2,5 .7,4.1 .4,2.2 1.2,.2 2.7,.1 3.8,1.8 3.5,4.1 2,5',
    'p': '4.3|.7,5 .6,-3*/.6,3.2 2.2,5 3.8,3.9 3.8,1.4 2.3,0 .6,1',
    'q': '4.4|3.7,4.2 2.4,5 .9,4.1 .4,2.4 1,.5 2.3,.1 3.7,1.5/3.8,5 3.7,-3*',
    'r': '3|.6,5 .6,0*/.6,3 1.6,4.8 2.9,4.8',
    's': '3.5|3.2,4.3 1.9,5 .6,4 1.4,2.8 2.8,2 3,.8 1.7,0 .3,.7',
    't': '3|1.3,7.2 1.1,1 1.9,0 2.9,.5/.2,4.8 2.8,5',
    'u': '4.3|.6,5 .5,1.6 1.6,0 3.6,1.6/3.7,5 3.6,1.4 4.3,0',
    'v': '3.9|.4,5 1.8,0* 3.6,5',
    'w': '5.6|.3,5 1.5,0* 2.8,4* 4,0* 5.3,5',
    'x': '3.8|.4,5 3.5,0/3.5,5 .3,0',
    'y': '4.2|.5,5 .6,2.2 1.8,.9 3.6,2.4/3.7,5 3.6,-1.4 2.2,-3 .6,-2.1',
    'z': '3.8|.4,4.8 3.4,4.9* .4,.1* 3.6,.2',
    'A': '5.6|.3,0 2.8,8.2* 5.3,0/1.2,2.8 4.6,2.9', 'B': '5|.7,8 .7,0*/.7,8 3.2,8 4.2,6.3 3,4.4 .8,4.3*/.8,4.3 3.6,4.1 4.6,2.2 3.3,.1 .7,0*',
    'C': '5.4|5,6.7 3.4,8.1 1.4,7.2 .5,4.2 1.3,1 3.3,-.1 5.1,1.2', 'D': '5.5|.7,8 .7,0*/.6,8 3.3,7.8 5,5.4 4.8,2.4 3,.2 .7,0',
    'E': '4.7|4.3,7.9 .7,8* .7,0* 4.4,.1/.8,4.2 3.7,4.3', 'G': '5.6|5,6.8 3.4,8.1 1.4,7.1 .5,4.1 1.4,.9 3.4,-.1 5,1.1* 5,3.6* 3.2,3.6',
    'H': '5.4|.7,8.1 .7,0/4.7,8.1 4.7,0/.7,4.1 4.7,4.2', 'I': '1.8|.9,8.1 .9,0', 'J': '4|3.2,8 3.2,1.8 2,0 .4,1.2',
    'K': '5.1|.7,8.1 .7,0/4.5,8 .9,3.7* 4.7,0', 'L': '4.4|.7,8.1 .7,.1* 4.2,.2', 'M': '6.6|.6,0 .9,8* 3.3,2.6* 5.7,8* 6,0',
    'N': '5.6|.7,0 .7,8* 4.8,.2* 4.8,8.1', 'O': '6|3.1,8.1 1.2,7 .4,4.1 1.3,1 3.1,-.1 4.9,1 5.6,4.1 4.7,7.1 2.9,8.1',
    'P': '4.9|.7,8.1 .7,0/.7,8 3.4,8 4.5,6 3.4,3.9 .7,3.8', 'Q': '6|3.1,8.1 1.2,7 .4,4.1 1.3,1 3.1,-.1 4.9,1 5.6,4.1 4.7,7.1 2.9,8.1/3.6,2 5.6,-.6',
    'R': '5.2|.7,8.1 .7,0/.7,8 3.4,8 4.5,6.1 3.4,4.2 .8,4.1* 4.8,0', 'S': '4.8|4.3,6.9 2.8,8.1 .9,7 1.3,4.9 3.5,3.7 4.3,1.7 2.7,-.1 .4,1.1',
    'T': '5|.2,8 4.8,8/2.5,8 2.5,0', 'U': '5.4|.7,8.1 .6,2.4 1.7,.1 3.6,.1 4.7,2.2 4.7,8.1', 'V': '5.3|.3,8.1 2.6,0* 5,8.1',
    'X': '5|.5,8.1 4.6,0/4.6,8.1 .4,0', 'Y': '5|.4,8.1 2.5,4.2* 4.6,8.1/2.5,4.2 2.5,0', 'Z': '4.8|.5,8 4.4,8* .4,.1* 4.6,.1',
    '0': '4.6|2.4,8 .9,6.6 .5,3.8 1.2,.9 2.4,0 3.8,1.4 4.1,4.2 3.4,7.1 2.2,8', '1': '3|.5,6.4 1.9,8* 1.8,0', '2': '4.5|.6,6.4 2,8 3.7,7 3.6,5 .5,.2* 4.2,.2',
    '3': '4.4|.7,7.3 2.4,8 3.7,6.4 1.8,4.4* 3.8,3.3 3.6,1 1.8,0 .4,1', '4': '4.7|3.1,8 .4,2.5* 4.5,2.6/3.3,5 3.2,0', '5': '4.4|3.9,8 1.2,7.9* .9,4.6* 2.6,5 4,3 3.2,.7 1.6,0 .4,.8',
    '6': '4.4|3.5,7.8 1.4,6 .5,2.7 1.7,0 3.4,.6 3.8,2.8 2.3,4.3 .7,3', '7': '4.4|.5,7.9 4,8* 1.7,0', '8': '4.5|2.3,4.3 .8,5.9 2.2,8 3.7,6.4 2.3,4.3 .6,2.2 2.1,0 3.9,1.9 2.3,4.3',
    '9': '4.4|3.7,5.4 2,4 .7,5.8 1.9,8 3.5,7.4 3.7,5 3.2,0', '.': '1.5|.7,.4 .9,.1', ',': '1.5|.9,.5 .4,-1.2', ':': '1.6|.8,3.9 .9,3.6/.8,.5 .9,.2',
    '!': '1.8|1,8 .8,2.4/.8,.5 .9,.2', '?': '4|.5,6.6 1.9,8 3.4,6.7 2.9,5 1.8,3.8 1.8,2.3/1.8,.5 1.9,.2', '-': '3.4|.5,2.8 2.9,2.9', '=': '4.6|.6,3.9 4.1,4/.6,2 4.1,2.1',
    '·': '2.2|1,3.6 1.2,3.3', '×': '4.4|.8,4.9 3.7,1.4/3.7,4.9 .7,1.4', '/': '3.4|3.1,8.4 .3,-.6', '“': '2.6|.8,8.2 .5,7/1.9,8.2 1.6,7', '”': '2.6|.9,8.4 .5,7.1/2,8.4 1.6,7.1', '…': '4.4|.6,.4 .8,.1/2.1,.4 2.3,.1/3.6,.4 3.8,.1', '(': '2|1.7,8.4 .6,4 1.7,-.6', ')': '2|.4,8.4 1.5,4 .4,-.6',
}
# Marks: strokes from the middle of the letter (x) and the top of it (y).
MARK = {'\u0301': '-.5,.7 1,2.2', '\u0300': '-1,2.2 .5,.7', '\u0309': '-.6,1.9 .4,2.6 .8,1.8 .1,.8', '\u0303': '-1.5,1 -.6,1.8 .5,1.2 1.4,2',
        '\u0302': '-1.5,.7 0,2.2* 1.5,.7', '\u0306': '-1.4,2.1 -.7,1 .6,1 1.4,2.1', '\u0323': '-.1,.1 .1,-.2'}


def _pts(s):
    out = []
    for p in s.split():
        k = p.endswith('*'); x, y = p.rstrip('*').split(','); out.append((float(x), float(y), 1) if k else (float(x), float(y)))
    return out


GLYPH = {}
for _k, _v in RAW.items():
    _w, _s = _v.split('|', 1)
    GLYPH[_k] = (float(_w), [_pts(q) for q in _s.split('/') if q.strip()])


class Hand:
    """Somebody's handwriting. lean: slope to the right; loose: how much letters differ; wide, gap: letter and space; nib: how much the pen presses going down."""

    def __init__(self, lean=0.12, loose=0.35, wide=1.0, gap=0.9, nib=0.35, high=1.0, bounce=0.25):
        self.lean, self.loose, self.wide, self.gap, self.nib, self.high, self.bounce = lean, loose, wide, gap, nib, high, bounce


PRINT = Hand(0, 0.10, 1.08, 1.15, 0.08, 1.0, 0.0)         # a painted sign, a printed form: steady, but by hand
NOTE = Hand(0.16, 0.34, 0.98, 0.85)                       # a quick, friendly note
FIRM = Hand(0.05, 0.22, 0.94, 1.0, 0.3, 1.05, 0.12)       # somebody who writes logs
KID = Hand(-0.04, 0.9, 1.22, 1.3, 0.05, 1.05, 0.9)


def layout(text, hand, rnd):
    """Strokes in letter units, and how long the line is."""
    x, out = 0.0, []
    for ch in text:
        if ch == ' ':
            x += 2.7 * hand.wide; continue
        bar = ch in 'đĐ'; parts = unicodedata.normalize('NFD', {'đ': 'd', 'Đ': 'D'}.get(ch, ch)); base, marks = parts[0], parts[1:]
        if base not in GLYPH:
            raise KeyError('no glyph for ' + repr(ch) + ' in ' + text)
        w, strokes = GLYPH[base]; j = hand.loose; up = (rnd() - .5) * hand.bounce * 2; k = 1 + (rnd() - .5) * j * .22; big = base.isupper() or base.isdigit()
        if marks and base == 'i':
            strokes = strokes[:1] if any(m != '\u0323' for m in marks) else strokes
        rows = [[(p[0] + (rnd() - .5) * j * .8, p[1] * k * hand.high + (rnd() - .5) * j * .7, *p[2:]) for p in s] for s in strokes]
        top = (8.2 if big or base in 'bdhkl' else 5) * hand.high; mid = w / 2 + (.2 if big else 0)
        if '\u031b' in marks:                                                         # the horn of ơ, ư
            e = w - (.7 if base in 'oO' else .5); rows.append([(e, top - .6), (e + 1.0, top + .1), (e + .9, top + 1.3)]); w += .7
        if bar:
            rows.append([(1.7, 6.6), (4.9, 6.7)] if not big else [(-.4, 4.1), (2.6, 4.2)])
        hat = [m for m in marks if m in '\u0302\u0306']; tone = [m for m in marks if m in '\u0301\u0300\u0309\u0303']
        for m in hat:
            rows.append([(mid + p[0], top + p[1], *p[2:]) for p in _pts(MARK[m])])
        for m in tone:
            dx, dy = (1.5, 1.0) if hat else (0, 0); rows.append([(mid + dx + p[0], top + dy + p[1], *p[2:]) for p in _pts(MARK[m])])
        if '\u0323' in marks:
            rows.append([(mid + p[0], (-1.5 if base != 'y' else -1) + p[1]) for p in _pts(MARK['\u0323'])])
        out += [[((x + p[0]) * hand.wide + (p[1] + up) * hand.lean, p[1] + up, *p[2:]) for p in s] for s in rows]
        x += w + hand.gap * (1 + (rnd() - .5) * j * .6)
    return out, x * hand.wide


def width(text, size, hand=NOTE):
    import numpy as np
    return layout(text, hand, np.random.default_rng(1).random)[1] * size / 8


MUTE = False                                                                  # chu_anh.py: the same picture once more without its words


def _said(fn):
    """A page that is to stay without words: everything is worked out as always (the shaking hand goes on to the same place), then the paper is as it was."""
    def f(page, *a, **k):
        if not MUTE: return fn(page, *a, **k)
        from PIL import ImageDraw
        keep = page.im.copy(); out = fn(page, *a, **k); page.im = keep; page.d = ImageDraw.Draw(keep); return out
    f.__doc__ = fn.__doc__; return f


@_said
def write(page, x, y, text, size, colour=INK, hand=NOTE, w=None, rot=0, mid=False, clip=None, by=0.0, wax=False, back=False):
    """(x, y): the left end of the line letters stand on (or its middle). size: a capital's height in pixels. back: seen through the paper from behind, the wrong way round."""
    from PIL import Image, ImageDraw
    k = size / 8; w = w or size * 0.13; rows, L = layout(text, hand, page.r.random); x0 = x - (L * k / 2 if mid else 0)
    m = Image.new('L', page.im.size, 0); d = ImageDraw.Draw(m)
    for s in rows:
        P = spin([(x0 + (L - p[0] if back else p[0]) * k, y - p[1] * k, *p[2:]) for p in s], x, y, rot); P = loop(P, False, 7) if len(P) > 2 else [p[:2] for p in P]
        if wax:
            page.wax(P, w, colour, clip, by=0.2); continue
        P = page.shaky(P, by, False, 1) if by else even(P, False, 0.8); n = len(P); wide = []
        for i in range(n):
            a, b = P[max(0, i - 1)], P[min(n - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; g = hypot(dx, dy) or 1; t = i / max(1, n - 1)
            wide.append(w * (1 - hand.nib * .5 + hand.nib * abs(dy) / g) * (min(1, .72 + 1.6 * min(t, 1 - t)) if hand.nib > .1 else 1))
        page._stroke(d, P, wide, False); X, Y, r = P[0][0] * S, P[0][1] * S, wide[0] * S / 2; d.ellipse((X - r, Y - r, X + r, Y + r), fill=255)
    if not wax:
        page.lay(m, colour, clip)
    return L * k


FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'font')


@_said
def typeset(page, x, y, text, size, colour=INK, face='Lora-Bold.ttf', rot=0, mid=False, clip=None, gap=0.0, room=0):
    """Real type instead of a hand: what was never written by anybody. (x, y) and size as in write; gap: more air between the letters; room: no wider than this."""
    from PIL import Image, ImageDraw, ImageFont
    f = ImageFont.truetype(os.path.join(FONT, face), 100); cap = f.getbbox('H'); px = size * S * 100 / (cap[3] - cap[1])
    f = ImageFont.truetype(os.path.join(FONT, face), max(4, round(px))); wide = lambda: sum(f.getlength(ch) for ch in text) + gap * S * (len(text) - 1)
    if room and wide() > room * S:
        px *= room * S / wide(); f = ImageFont.truetype(os.path.join(FONT, face), max(4, round(px)))
    L = wide(); m = Image.new('L', page.im.size, 0); d = ImageDraw.Draw(m); u = x * S - (L / 2 if mid else 0)
    for ch in text:
        d.text((u, y * S), ch, font=f, fill=255, anchor='ls'); u += f.getlength(ch) + gap * S
    if rot:
        m = m.rotate(-rot, Image.BICUBIC, center=(x * S, y * S))
    page.lay(m, colour, clip)
    return L / S


def scrawl(page, x, y, w, size, colour=INK, hand=NOTE, thick=None, rot=0, clip=None):
    """A line of real letters nobody has to read: names and words of somebody's own."""
    r = page.r; t = 0
    while t < w - size:
        n = int(r.integers(2, 6)); word = ''.join('aeiounmrtchhlgnuy'[int(r.integers(0, 17))] for _ in range(n)); L = width(word, size, hand)
        if t + L > w:
            break
        a = radians(rot); write(page, x + t * cos(a), y + t * sin(a), word, size, colour, hand, thick, rot, clip=clip); t += L + size * .42


def fit(text, size, room, hand=NOTE, nib=0.0):
    """The largest size up to `size` at which the line still ends on the paper: `room` wide, the pen `nib` thick.
    Every line that stands on something with an edge asks this first; a word that runs off the sheet was a bug once."""
    w = width(text, size, hand) * 1.04 + nib
    return size if w <= room else size * room / w
