"""Nặn nhân vật bằng khối thật, chiếu đèn, rồi chuyển thành pixel sạch.

Một hình (Fig) gồm nhiều phần (part). Mỗi phần có chất liệu và một khung toạ độ riêng, nên xoay
một phần là mọi thứ gắn trên nó xoay theo. Phần được ghép từ khối: ball, limb, tube, box, ring,
plate (miếng cắt theo đường viền), lathe (tiện tròn quanh trục đứng).

Kiểu hình: khối to, nhìn gần chính diện, mỗi chất 3-4 bậc màu phẳng, nét đen 1 px quanh hình và giữa các mảng.

Toạ độ: 1 đơn vị = 1 điểm ảnh; x sang phải, y lên trên, z về phía người xem; chân ở y = 0.
"""
import ctypes, hashlib, os, subprocess, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))


def _lib():
    src = open(os.path.join(HERE, 'march.c'), 'rb').read()
    out = os.path.join(tempfile.gettempdir(), 'tank-march-%s-%d.so' % (hashlib.sha1(src).hexdigest()[:12], os.getuid()))
    if not os.path.exists(out):
        tmp = out + '.%d' % os.getpid()
        subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', '-o', tmp, os.path.join(HERE, 'march.c'), '-lm'], check=True)
        os.replace(tmp, out)
    lib = ctypes.CDLL(out)
    f = ctypes.c_float; p = ctypes.c_void_p; i = ctypes.c_int
    lib.march.argtypes = [p, i, p, p, i, i, f, f, f, p, f, f, p]
    lib.march.restype = None
    return lib


PRIM = np.dtype([('type', 'i4'), ('group', 'i4'), ('op', 'i4'), ('off', 'i4'), ('n', 'i4'), ('dtype', 'i4'),
                 ('k', 'f4'), ('scale', 'f4'), ('round', 'f4'), ('shell', 'f4'), ('inv', 'f4', 12), ('par', 'f4', 8),
                 ('warp', 'f4', 3), ('disp', 'f4', 5), ('bc', 'f4', 3), ('br', 'f4')])
LIB = _lib()
assert LIB.primSize() == PRIM.itemsize

# ---- Khung toạ độ ---------------------------------------------------------------------------------


def T(x=0, y=0, z=0):
    m = np.eye(4); m[:3, 3] = x, y, z; return m


def _rot(axis, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a); m = np.eye(4)
    i, j = [(1, 2), (2, 0), (0, 1)][axis]
    m[i, i] = c; m[i, j] = -s; m[j, i] = s; m[j, j] = c; return m


def Rx(d): return _rot(0, d)   # dương: đỉnh ngả về phía người xem


def Ry(d): return _rot(1, d)   # dương: mặt quay sang phải


def Rz(d): return _rot(2, d)   # dương: đỉnh ngả sang trái


def S(x, y=None, z=None):
    return np.diag([x, x if y is None else y, x if z is None else z, 1.])


def unit(v):
    v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-9)


def aim(pos, up, side=(1, 0, 0)):
    """Khung đặt tại pos, trục y hướng theo up, trục x gần side nhất."""
    y = unit(up); x = np.asarray(side, float); x = unit(x - y * (x @ y)); m = np.eye(4)
    m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y, np.cross(x, y), pos; return m


def at(m, p=(0, 0, 0)):
    return (m @ np.array([*p, 1.]))[:3]


def bend(a, b, l1, l2, pole):
    """Tay, chân hai khúc: vai a, bàn tay muốn tới b, khuỷu gập về phía pole. Trả về khuỷu và bàn tay thật."""
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.linalg.norm(d); u = d / (L + 1e-9)
    if L > (l1 + l2) * .995: b = a + u * (l1 + l2) * .995; L = (l1 + l2) * .995
    c = np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L + 1e-9), -1, 1); w = np.asarray(pole, float); w = unit(w - u * (w @ u))
    return a + u * l1 * c + w * l1 * np.sqrt(1 - c * c), b


def curve(pts, n=40):
    """Đường cong mềm đi qua mọi điểm (Catmull-Rom)."""
    p = np.asarray(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    seg = len(p) - 3
    for t in np.linspace(0, seg, n):
        i = min(int(t), seg - 1); u = t - i; a, b, c, d = p[i:i + 4]
        out.append(.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)


def loop(pts, n=60):
    """Đường viền mềm khép kín qua mọi điểm."""
    p = np.asarray(pts, float); m = len(p); out = []
    for t in np.linspace(0, m, n, endpoint=False):
        i = int(t); u = t - i; a, b, c, d = (p[(i + j) % m] for j in (-1, 0, 1, 2))
        out.append(.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)


# ---- Chất liệu ------------------------------------------------------------------------------------


def rgb(h): return tuple(int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))


class Mat:
    """Dải màu từ tối tới sáng. cuts: độ sáng để bước sang màu kế. glow: tự phát sáng (không theo đèn)."""
    def __init__(self, ramp, cuts=None, line=None, gloss=0, tight=24, rim=.0, gain=1., lift=0., glow=False):
        self.ramp = [rgb(c) for c in ramp.split()]
        n = len(self.ramp)
        self.cuts = np.array(cuts if cuts is not None else np.linspace(.40, .86, n - 1))
        assert len(self.cuts) == n - 1
        self.line = rgb(line) if line else (18, 13, 24)
        self.gloss, self.tight, self.rim, self.gain, self.lift, self.glow = gloss, tight, rim, gain, lift, glow


class Part:
    def __init__(self, fig, idx, mat, m, name):
        self.fig, self.idx, self.mat, self.m, self.name, self.paint = fig, idx, mat, m, name, None
        self.count = 0

    def _add(self, kind, m, par, ext, k=0, op='+', rnd=0, shell=0, warp=(0, 0, 0), disp=None, poly=None):
        r = np.zeros(1, PRIM)[0]
        full = self.fig.cam @ self.m @ m
        sv = np.linalg.svd(full[:3, :3], compute_uv=False)
        inv = np.linalg.inv(full)
        r['type'], r['group'], r['op'] = kind, self.idx, {'+': 0, '-': 1, '&': 2}[op]
        r['k'], r['scale'], r['round'], r['shell'] = k, sv[-1], rnd, shell
        r['inv'] = inv[:3].ravel(); r['par'][:len(par)] = par; r['warp'] = warp
        grow = rnd + shell
        if disp:
            r['dtype'] = {'noise': 1, 'crease': 2, 'wave': 3, 'round': 4}[disp[0]]
            d = list(disp[1:]) + [0] * (6 - len(disp)); r['disp'] = d[:5]; grow += abs(d[0])
        if poly is not None:
            r['off'], r['n'] = self.fig.addpoly(poly), len(poly)
        lo, hi = np.asarray(ext[0], float) - grow, np.asarray(ext[1], float) + grow
        if any(warp):
            xx, yy = max(abs(lo[0]), abs(hi[0])) ** 2, max(abs(lo[1]), abs(hi[1])) ** 2
            dz = [min(0, warp[0] * xx) + min(0, warp[1] * yy), max(0, warp[0] * xx) + max(0, warp[1] * yy)]
            lo[2] += dz[0]; hi[2] += dz[1]; lo[1] += min(0, warp[2] * xx); hi[1] += max(0, warp[2] * xx)
        c = (lo + hi) / 2
        cs = np.array([[x, y, z, 1] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])])
        w = (full @ cs.T).T[:, :3]; cc = (full @ np.append(c, 1))[:3]
        r['bc'] = cc; r['br'] = np.sqrt(((w - cc) ** 2).sum(1).max()) + .5
        self.fig.prims.append(r); self.count += 1
        return len(self.fig.prims) - 1

    def ball(self, c, r, m=None, **kw):
        r = (r, r, r) if np.isscalar(r) else r
        return self._add(0, T(*c) @ (np.eye(4) if m is None else m), r, ([-v for v in r], r), **kw)

    def limb(self, a, b, r1, r2=None, **kw):
        a, b = np.asarray(a, float), np.asarray(b, float); r2 = r1 if r2 is None else r2
        d = b - a; h = np.linalg.norm(d)
        if h < abs(r1 - r2) + 1e-3: return self.ball(a if r1 > r2 else b, max(r1, r2), **kw)
        y = d / h; x = np.cross(y, [0, 0, 1.]); x = np.array([1., 0, 0]) if np.linalg.norm(x) < 1e-6 else x / np.linalg.norm(x)
        m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y, np.cross(x, y), a; R = max(r1, r2)
        return self._add(1, m, (r1, r2, h), ([-R, -r1, -R], [R, h + r2, R]), **kw)

    def tube(self, pts, radii, n=9, k=None, **kw):
        """Ống cong thuôn: râu, lông, sừng, xúc tu, lọn tóc."""
        c = curve(pts, n); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(radii)), radii)
        out = []
        for i in range(n - 1): out.append(self.limb(c[i], c[i + 1], r[i], r[i + 1], k=(.6 if k is None else k) if i else kw.get('join', 0), **{a: b for a, b in kw.items() if a != 'join'}))
        return out

    def box(self, c, half, rnd=1, m=None, **kw):
        h = [max(.05, v - rnd) for v in half]
        return self._add(2, T(*c) @ (np.eye(4) if m is None else m), h, ([-v for v in h], h), rnd=rnd, **kw)

    def ring(self, c, R, t, up=None, m=None, **kw):
        up = t if up is None else up
        return self._add(3, T(*c) @ (np.eye(4) if m is None else m), (R, t, up), ([-R - t, -up, -R - t], [R + t, up, R + t]), **kw)

    def plate(self, poly, half, m=None, bevel=0, **kw):
        """Miếng dẹt cắt theo đường viền: lưỡi kiếm, vành mũ, tà áo, vây, tai."""
        poly = np.asarray(poly, float); lo, hi = poly.min(0), poly.max(0)
        return self._add(4, np.eye(4) if m is None else m, (half, bevel), ([*lo, -half], [*hi, half]), poly=poly, **kw)

    def lathe(self, prof, m=None, waves=None, **kw):
        """Tiện tròn quanh trục y. prof: đường viền khép kín (bán kính, cao). waves=(số, ra ngoài, xuống, pha, bán kính đầy)."""
        prof = np.asarray(prof, float); R = prof[:, 0].max(); lo, hi = prof[:, 1].min(), prof[:, 1].max()
        wv = waves or (0, 0, 0, 0, 1); g = abs(wv[1]) * 1.4 + .1; d = abs(wv[2]) * 1.4
        return self._add(5, np.eye(4) if m is None else m, wv, ([-R - g, lo - d, -R - g], [R + g, hi + d, R + g]), poly=prof, **kw)


class Look:
    """Những gì hàm tô màu của một phần nhìn thấy: toạ độ trên phần đó, mảnh nào, độ sáng, chất liệu."""


# ---- Hình -----------------------------------------------------------------------------------------


class Fig:
    LAMP = np.array([-.52, .74, .62])
    BACK = np.array([.80, .42, -.42])

    def __init__(self, w, h, foot, mats, pitch=16, ss=5, ink='#120d18', cast=.45, crease=.35, speck=4):
        self.w, self.h, self.foot, self.ss, self.ink = w, h, foot, ss, rgb(ink)
        self.cam = Rx(pitch); self.prims, self.polys, self.parts, self.stamps, self.np = [], [], [], [], 0
        self.names = list(mats); self.mats = [mats[k] for k in self.names]
        self.cast, self.crease, self.speck = cast, crease, speck

    def addpoly(self, p):
        self.polys.append(np.asarray(p, 'f4').ravel()); self.np += len(p); return (self.np - len(p)) * 2

    def part(self, name, mat, m=None, paint=None, seam=None):
        p = Part(self, len(self.parts), self.names.index(mat), np.eye(4) if m is None else m, name); p.paint = paint; p.seam = seam or name
        self.parts.append(p); return p

    def mat(self, name): return self.names.index(name)

    def spot(self, m, p):
        """Điểm p trong khung m nằm ở điểm ảnh nào, sâu bao nhiêu."""
        q = self.cam @ m @ np.array([*p, 1.]); return self.foot[0] + q[0], self.foot[1] - q[1], q[2]

    def stamp(self, m, p, rows, colors, center=None, near=6, always=False):
        """Đặt một hình nhỏ vẽ tay (mắt, răng, khuy) lên đúng chỗ trên thân, sau khi đã thành pixel."""
        self.stamps.append((m, p, rows, {k: rgb(v) for k, v in colors.items()}, center, near, always))

    def march(self):
        s = self.ss; W, H = self.w * s, self.h * s; out = np.zeros((H, W, 12), 'f4')
        pr = np.array(self.prims, PRIM); po = np.concatenate(self.polys) if self.polys else np.zeros(2, 'f4')
        po = np.ascontiguousarray(po, 'f4')
        gi = np.array([np.linalg.inv(self.cam @ p.m)[:3].ravel() for p in self.parts], 'f4')
        L = (self.LAMP / np.linalg.norm(self.LAMP)).astype('f4')
        LIB.march(pr.ctypes.data, len(pr), po.ctypes.data, gi.ctypes.data, W, H, -self.foot[0], self.foot[1], 1 / s, L.ctypes.data, 9., 7., out.ctypes.data)
        return out

    def light(self, o):
        N = o[..., 3:6]; L = self.LAMP / np.linalg.norm(self.LAMP); B = self.BACK / np.linalg.norm(self.BACK)
        shade = 1 - self.cast * (1 - o[..., 7]); ao = 1 - self.crease * (1 - o[..., 6])
        key = np.clip((N @ L + .25) / 1.25, 0, 1) * shade
        v = (.16 + .70 * key + .14 * (.5 + .5 * N[..., 1])) * ao
        rim = np.clip(N @ B, 0, 1) * np.clip(1.1 - N[..., 2] * 1.5, 0, 1)
        half = L + np.array([0, 0, 1.]); half /= np.linalg.norm(half); spec = np.clip(N @ half, 0, 1) * (o[..., 7] > .4)
        return v, rim, spec

    def render(self):
        o = self.march(); s = self.ss; hit = o[..., 11] > 0; grp = np.where(hit, o[..., 0], -1).astype(int)
        v0, rim, spec = self.light(o); code = np.full(grp.shape, -1); heavy = np.ones(grp.shape, 'f4')
        for p in self.parts:
            at = grp == p.idx
            if not at.any(): continue
            k = Look(); k.x, k.y, k.z = o[at, 8], o[at, 9], o[at, 10]; k.piece = o[at, 1].astype(int); k.nx, k.ny, k.nz = o[at, 3], o[at, 4], o[at, 5]
            k.ao, k.lit = o[at, 6], o[at, 7]; k.v = v0[at].copy(); k.mat = np.full(k.x.shape, p.mat); k.heavy = np.ones(k.x.shape, 'f4'); k.fig = self
            k.fix = np.full(k.x.shape, -1)   # đặt hẳn một bậc màu, bỏ qua đèn
            if p.paint: p.paint(k)
            tone = np.zeros(k.x.shape, int)
            for mi in np.unique(k.mat):
                M = self.mats[mi]; q = k.mat == mi
                vv = k.v[q] * M.gain + M.lift + M.rim * rim[at][q] + M.gloss * (spec[at][q] ** M.tight)
                tone[q] = np.searchsorted(M.cuts, vv)
            tone = np.where(k.fix >= 0, k.fix, tone)
            code[at] = k.mat * 16 + tone; heavy[at] = k.heavy
        return self.finish(code, heavy, o[..., 2], grp)

    def finish(self, code, heavy, z, grp):
        s, W, H = self.ss, self.w, self.h
        blk = lambda a: a.reshape(H, s, W, s).swapaxes(1, 2).reshape(H, W, s * s)
        C, Q, Z, G = blk(code), blk(heavy), blk(z), blk(grp)
        solid = (C >= 0).mean(-1) >= .47
        kinds = np.unique(code); kinds = kinds[kinds >= 0]
        votes = np.stack([(Q * (C == k)).sum(-1) for k in kinds], -1); best = kinds[votes.argmax(-1)]
        col = np.full((H, W), -1); col[solid] = best[solid]
        same = C == best[..., None]; wt = same / np.maximum(same.sum(-1, keepdims=True), 1)
        zz = np.where(solid, (Z * wt).sum(-1), -1e6)
        # nét trong: ranh giới giữa hai mảng, vẽ lên mảng nằm sau
        seams = {}; sid = np.array([seams.setdefault(p.seam, len(seams)) for p in self.parts] + [-1])
        top = np.take_along_axis(G, same.argmax(-1)[..., None], -1)[..., 0]; own = np.where(solid, sid[top], -1)
        dark = np.zeros((H, W), bool)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            o2 = np.full((H, W), -1); z2 = np.full((H, W), -1e6)
            to = (slice(max(0, -dy), H + min(0, -dy)), slice(max(0, -dx), W + min(0, -dx))); fr = (slice(max(0, dy), H + min(0, dy)), slice(max(0, dx), W + min(0, dx)))
            o2[to] = own[fr]; z2[to] = zz[fr]
            dark |= solid & (o2 >= 0) & (o2 != own) & ((z2 > zz + .02) | ((abs(z2 - zz) <= .02) & (o2 > own)))
        self.clean(col, solid, dark, own)
        img = np.zeros((H, W, 4), 'u1'); ys, xs = np.nonzero(solid)
        for y, x in zip(ys, xs):
            M = self.mats[col[y, x] >> 4]
            img[y, x, :3] = M.line if dark[y, x] and not M.glow else M.ramp[col[y, x] & 15]; img[y, x, 3] = 255
        # viền ngoài 1 px
        for y in range(H):
            for x in range(W):
                if solid[y, x]: continue
                for dy, dx in ((1, 0), (0, 1), (0, -1), (-1, 0)):
                    b, a = y + dy, x + dx
                    if 0 <= b < H and 0 <= a < W and solid[b, a]:
                        if not self.mats[col[b, a] >> 4].glow: img[y, x, :3] = self.ink; img[y, x, 3] = 255; break
        for m, p, rows, colors, center, near, always in self.stamps:
            px, py, pz = self.spot(m, p); cx, cy = center or ((len(rows[0]) - 1) / 2, (len(rows) - 1) / 2)
            ix, iy = int(np.floor(px - cx)), int(np.floor(py - cy))
            gx, gy = int(np.clip(px, 0, W - 1)), int(np.clip(py, 0, H - 1))
            if not always and zz[gy, gx] - pz > near: continue
            for j, row in enumerate(rows):
                for i, ch in enumerate(row):
                    if ch in colors and 0 <= iy + j < H and 0 <= ix + i < W and (always or solid[iy + j, ix + i]) and (always or zz[iy + j, ix + i] - pz < near):
                        img[iy + j, ix + i, :3] = colors[ch]; img[iy + j, ix + i, 3] = 255
        self.zz, self.col, self.solid = zz, col, solid
        return img

    def clean(self, col, solid, dark, own):
        """Mảng màu quá nhỏ thì nhập vào mảng lớn kề bên: ít mảng, mảng to, cạnh gọn."""
        H, W = col.shape
        for _ in range(3):
            seen = np.zeros((H, W), bool); change = False
            for y in range(H):
                for x in range(W):
                    if seen[y, x] or not solid[y, x] or dark[y, x]: continue
                    c = col[y, x]; todo = [(y, x)]; seen[y, x] = True; blob = []; edge = {}
                    while todo:
                        j, i = todo.pop(); blob.append((j, i))
                        for b, a in ((j + 1, i), (j - 1, i), (j, i + 1), (j, i - 1)):
                            if not (0 <= b < H and 0 <= a < W) or not solid[b, a] or dark[b, a]: continue
                            if col[b, a] == c and own[b, a] == own[y, x]:
                                if not seen[b, a]: seen[b, a] = True; todo.append((b, a))
                            elif own[b, a] == own[y, x]: edge[col[b, a]] = edge.get(col[b, a], 0) + 1
                    if len(blob) < self.speck and edge and not self.mats[c >> 4].glow:
                        near = max(edge, key=lambda q: edge[q] + (.5 if q >> 4 == c >> 4 else 0))
                        for q in blob: col[q] = near
                        change = True
            if not change: break
