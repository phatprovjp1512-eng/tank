"""Small people for the trips, placed point by point: three sides (front, side, back), six steps, and what they do
with their hands. A figure is a few flat patches of colour in stamps of letters; everything between the stamps
(limbs, the swing, the outline, the dark seam where one part lies on another) is worked out here.

    letters     12345 hair   kdsS skin   qwert first cloth   yuiop second   zxcvb third   67890 fourth   QWERT fifth
                # eye   @ glint   % iris   + blush   - mouth   . nothing
    a row of letters runs from the deepest tone to the lightest.
"""
import math
from PIL import Image

W, H, AX, AY = 56, 62, 28, 58
KEYS = {}
for name, row in (('hair', '12345'), ('skin', 'kdsS'), ('a', 'qwert'), ('b', 'yuiop'), ('c', 'zxcvb'), ('d', '67890'), ('e', 'QWERT')):
    for n, ch in enumerate(row):
        KEYS[ch] = (name, n)
KEYS.update({'#': ('eye', 0), '@': ('eye', 1), '%': ('eye', 2), '+': ('skin', 4), '-': ('eye', 3), 'f': ('f', 3), 'g': ('g', 3)})


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[k:k + 2], 16) for k in (0, 2, 4))


def mix(a, b, k):
    return tuple(round(x + (y - x) * k) for x, y in zip(a, b))


def ramp(base, deep=None, light=None):
    """Five tones round one colour. Shade leans to violet, light to straw: never the same colour with black in it."""
    b = rgb(base)
    dk, lt = rgb(deep) if deep else mix(b, (46, 20, 58), 0.66), rgb(light) if light else mix(b, (255, 240, 196), 0.55)
    return [dk, mix(b, dk, 0.5), b, mix(b, lt, 0.5), lt]


SKIN = {'sang': ['#8e4a3f', '#cf8560', '#f3b98a', '#fbdcb0', '#f0967c'], 'nau': ['#6d3a34', '#a8643f', '#d3935f', '#ecbd87', '#d8785c'], 'gia': ['#865046', '#c48a68', '#ebbd97', '#f8dcbd', '#e59a80']}


class Sheet:
    """What one picture is made of: at every point a cloth and how light it is."""
    def __init__(self, w=W, h=H):
        self.p, self.w, self.h = {}, w, h

    def put(self, x, y, m):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.p[x, y] = m

    def lay(self, cells, seam=True, free=()):
        """A part on top of what is there. seam: what it touches goes one or two tones darker along its edge, except beside the rows `free`."""
        if seam:
            for (x, y) in cells:
                if y in free:
                    continue
                for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if q not in cells and q in self.p:
                        m, n = self.p[q]
                        if m != 'eye':
                            self.p[q] = (m, 0 if n < 3 else 1)
        self.p.update({q: m for q, m in cells.items() if 0 <= q[0] < self.w and 0 <= q[1] < self.h})

    def image(self, paint):
        im = Image.new('RGBA', (self.w, self.h))
        px = im.load()
        for (x, y), (m, n) in self.p.items():
            px[x, y] = tuple(paint[m][min(n, len(paint[m]) - 1)]) + (255,)
        ink = (30, 16, 30)
        for y in range(self.h):
            for x in range(self.w):
                if (x, y) in self.p:
                    continue
                near = [self.p[q] for q in ((x, y + 1), (x, y - 1), (x + 1, y), (x - 1, y)) if q in self.p]
                if near:
                    m = near[0][0]
                    px[x, y] = mix(tuple(paint[m][0]), ink, 0.62) + (255,)
        return im


def stamp(rows, x0, y0, flip=False):
    """Letters to points; (x0, y0) is where the upper left letter goes."""
    out = {}
    for j, row in enumerate(rows):
        for i, ch in enumerate(row[::-1] if flip else row):
            if ch not in '. ':
                out[x0 + i, y0 + j] = KEYS[ch]
    return out


def limb(pts, wide, cloth, base=2, light=-1):
    """A sleeve or a trouser leg: a thick line through the points, lit from the upper left."""
    out = {}
    r = (wide - 1) / 2
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(max(abs(x1 - x0), abs(y1 - y0)) * 2))
        flat = abs(x1 - x0) > abs(y1 - y0)
        for k in range(n + 1):
            u = k / n
            cx, cy = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
            for w in range(wide):
                o = w - r
                q = (math.floor(cx + 0.5), math.floor(cy + o + 0.5)) if flat else (math.floor(cx + o + 0.5), math.floor(cy + 0.5))
                out[q] = (cloth, base + 1 if w == 0 else base - 1 if w == wide - 1 and wide > 2 else base)
    return out


def sleeve(pts, wide, cloth, base=2):
    """An arm through its joints: everything nearer than half its width to the line from joint to joint. One width all the way, round at
    the joints, lit from the upper left. An upright part wants its middle on a whole point if it is 3 wide, between two if it is 4."""
    r = wide / 2 - 0.2
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    out = {}
    for y in range(math.floor(min(ys) - r), math.ceil(max(ys) + r) + 1):
        for x in range(math.floor(min(xs) - r), math.ceil(max(xs) + r) + 1):
            best = None
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                dx, dy = x1 - x0, y1 - y0
                u = max(0.0, min(1.0, ((x - x0) * dx + (y - y0) * dy) / ((dx * dx + dy * dy) or 1)))
                nx, ny = x - x0 - dx * u, y - y0 - dy * u
                far = math.hypot(nx, ny)
                if best is None or far < best[0]:
                    best = far, nx, ny
            far, nx, ny = best
            if far <= r + 1e-6:
                v = -(0.75 * nx + 0.66 * ny) / r
                out[x, y] = (cloth, base + 1 if v > 0.5 else base - 1 if v < -0.5 else base)
    return out


def shift(cells, dx, dy):
    return {(x + dx, y + dy): m for (x, y), m in cells.items()}
