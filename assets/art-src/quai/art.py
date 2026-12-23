"""A small painter for creatures made of round parts.

Every part (ball, limb, plate) is drawn pixel by pixel with a height and a slope. The slope and
one light from the upper left pick a step of the part's colour ramp, the height decides what is
in front. Afterwards edges between parts get a darker line and the whole figure a dark outline,
the way the heroes are drawn. Pixels are either solid or empty.
"""
import math
import numpy as np
from PIL import Image

LIGHT = np.array([-0.52, -0.66, 0.54])
LIGHT = LIGHT / np.linalg.norm(LIGHT)


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


class Ramp:
    """Colours from dark to light; the first one is only used for outlines and deep lines."""

    def __init__(self, text):
        self.c = [rgb(h) for h in text.split()]


class Art:
    def __init__(self, w, h, ox=0, oy=0):
        """w × h pixels; ox, oy: where the figure's own (0, 0) lies, for some air around it."""
        self.w, self.h, self.ox, self.oy = w, h, ox, oy
        self.mat = np.full((h, w), -1, int)
        self.lum = np.zeros((h, w))
        self.z = np.full((h, w), -1e9)
        self.part = np.zeros((h, w), int)
        self.ramps = []
        self.n = 0
        self.dots = []
        yy, xx = np.mgrid[0:h, 0:w]
        self.X, self.Y = xx + 0.5 - ox, yy + 0.5 - oy
        self.mask = None

    def _ramp(self, r):
        if r not in self.ramps:
            self.ramps.append(r)
        return self.ramps.index(r)

    def _put(self, inside, z, lum, ramp, line=True):
        if self.mask is not None:
            inside = inside & self.mask
        front = inside & (z > self.z)
        self.n += 1
        self.mat[front] = self._ramp(ramp)
        self.lum[front] = lum[front] if hasattr(lum, 'shape') else lum
        self.z[front] = z[front] if hasattr(z, 'shape') else z
        self.part[front] = self.n if line else self.part[front]
        if not line:
            self.part[front] = self.n * 0 + self.part[front]
        return front

    # Light on a slope: about 0.08 in full shade to 1 facing the light.
    @staticmethod
    def _light(nx, ny, nz, gloss=0.0):
        d = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]
        lum = 0.40 + 0.56 * d
        if gloss:
            lum = lum + gloss * np.clip((d - 0.86) / 0.14, 0, 1)
        return np.clip(lum, 0.02, 1.2)

    def ball(self, cx, cy, rx, ry, ramp, z=0, depth=None, rot=0.0, bias=0.0, gloss=0.0, flat=1.0, top=None, bottom=None, line=True):
        """An ellipsoid. rot in degrees; bias lightens or darkens; top/bottom cut it at a row."""
        c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        dx, dy = self.X - cx, self.Y - cy
        u, v = (dx * c + dy * s) / rx, (dy * c - dx * s) / ry
        q = u * u + v * v
        inside = q <= 1
        if top is not None:
            inside = inside & (self.Y > top)
        if bottom is not None:
            inside = inside & (self.Y < bottom)
        nz = np.sqrt(np.clip(1 - q, 0, 1))
        nx, ny = u * c - v * s, u * s + v * c
        k = flat
        lum = self._light(nx * k, ny * k, np.sqrt(np.clip(1 - (nx * k) ** 2 - (ny * k) ** 2, 0, 1)), gloss) + bias
        return self._put(inside, z + nz * (depth if depth is not None else min(rx, ry)), lum, ramp, line)

    def limb(self, pts, ramp, z=0, bias=0.0, gloss=0.0, line=True):
        """A tube through points (x, y, r)."""
        best = np.full((self.h, self.w), 1e9)
        nx = np.zeros((self.h, self.w))
        ny = np.zeros((self.h, self.w))
        rad = np.ones((self.h, self.w))
        for (x0, y0, r0), (x1, y1, r1) in zip(pts, pts[1:]):
            dx, dy = x1 - x0, y1 - y0
            ll = dx * dx + dy * dy or 1e-6
            t = np.clip(((self.X - x0) * dx + (self.Y - y0) * dy) / ll, 0, 1)
            ex, ey = self.X - (x0 + dx * t), self.Y - (y0 + dy * t)
            r = r0 + (r1 - r0) * t
            d = np.hypot(ex, ey) / np.maximum(r, 0.01)
            better = d < best
            best = np.where(better, d, best)
            nx = np.where(better, ex / np.maximum(r, 0.01), nx)
            ny = np.where(better, ey / np.maximum(r, 0.01), ny)
            rad = np.where(better, r, rad)
        inside = best <= 1
        nz = np.sqrt(np.clip(1 - best ** 2, 0, 1))
        return self._put(inside, z + nz * rad, self._light(nx, ny, nz, gloss) + bias, ramp, line)

    def poly(self, pts, ramp, z=0, lum=0.6, slope=(0.0, 0.0), bevel=0.0, line=True):
        """A flat plate. slope: how the light changes over x and y; bevel lights its upper edge."""
        inside = np.zeros((self.h, self.w), bool)
        n = len(pts)
        for i in range(n):
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
            if y0 == y1:
                continue
            cross = ((self.Y >= min(y0, y1)) & (self.Y < max(y0, y1)))
            xi = x0 + (self.Y - y0) * (x1 - x0) / (y1 - y0)
            inside ^= cross & (self.X >= xi)
        cx = sum(p[0] for p in pts) / n
        cy = sum(p[1] for p in pts) / n
        val = lum + slope[0] * (self.X - cx) + slope[1] * (self.Y - cy)
        if bevel:
            up = np.zeros_like(inside)
            up[1:, :] = inside[:-1, :]
            left = np.zeros_like(inside)
            left[:, 1:] = inside[:, :-1]
            down = np.zeros_like(inside)
            down[:-1, :] = inside[1:, :]
            val = val + bevel * (~up | ~left) * inside - bevel * (~down) * inside
        return self._put(inside, np.full((self.h, self.w), float(z)), val, ramp, line)

    def dot(self, x, y, colour, w=1, h=1, only=None):
        """Hand-placed pixels, on top of everything drawn so far."""
        self.dots.append((round(x) + self.ox, round(y) + self.oy, w, h, rgb(colour) if isinstance(colour, str) else colour, only))

    def rows(self, x, y, rows, key, flip=False):
        """Hand-placed pixels from strings; '.' leaves what is there."""
        for j, row in enumerate(rows):
            for i, ch in enumerate(row[::-1] if flip else row):
                if ch != '.' and ch in key:
                    self.dot(x + i, y + j, key[ch])

    def speckle(self, pts, ramp, level):
        for x, y in pts:
            xi, yi = round(x) + self.ox, round(y) + self.oy
            if 0 <= xi < self.w and 0 <= yi < self.h and self.mat[yi, xi] >= 0:
                self.dot(xi - self.ox, yi - self.oy, ramp.c[level])

    def image(self, outline='#17121f', lines=1.6):
        h, w = self.h, self.w
        out = np.zeros((h, w, 4), np.uint8)
        full = self.mat >= 0
        step = np.zeros((h, w), int)
        for i, r in enumerate(self.ramps):
            m = self.mat == i
            n = len(r.c)
            step[m] = np.clip(np.floor(self.lum[m] * (n - 1) + 0.62).astype(int), 1, n - 1)
        # A darker line on the part behind, where two parts meet.
        if lines:
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                p = np.roll(self.part, (dy, dx), (0, 1))
                z = np.roll(self.z, (dy, dx), (0, 1))
                f = np.roll(full, (dy, dx), (0, 1))
                edge = full & f & (p != self.part) & (z - self.z > lines)
                step[edge] = np.maximum(0, np.minimum(step[edge] - 2, 1))
        for i, r in enumerate(self.ramps):
            m = self.mat == i
            out[m, :3] = np.array(r.c)[step[m]]
        out[full, 3] = 255
        for x, y, dw, dh, c, only in self.dots:
            for j in range(dh):
                for i in range(dw):
                    if 0 <= x + i < w and 0 <= y + j < h and (only is None or only[y + j, x + i]):
                        out[y + j, x + i] = (*c, 255)
        # The outline: mostly one dark colour, a little of the part it belongs to.
        solid = out[..., 3] > 0
        o = np.array(rgb(outline), float)
        line = np.zeros((h, w), bool)
        col = np.zeros((h, w, 3))
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            s = np.roll(solid, (dy, dx), (0, 1))
            c = np.roll(out[..., :3], (dy, dx), (0, 1)).astype(float)
            new = s & ~solid & ~line
            line |= new
            col[new] = o * 0.78 + c[new] * 0.16
        out[line, :3] = col[line].astype(np.uint8)
        out[line, 3] = 255
        return Image.fromarray(out, 'RGBA')


def arc(cx, cy, rx, ry, a0, a1, n=6):
    """Points along an ellipse, degrees, 0 = right, 90 = down."""
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)]
