"""A jointed hand to draw from, as a painter keeps a wooden one on the table.
The model (mau/ban-tay-phai.glb, MIT, the generic hand of the WebXR input profiles) has the 25 joints of a hand. Here it is
bent into a pose, turned towards us and looked at: what comes out is not a picture but what a drawing needs to know, at every
point: how near it is, which way the skin faces, which finger it belongs to and where on the hand it lies. tay.py inks that.

Axes after view(): x to the right, y DOWN, z towards us, in units of about one hand = 1.0 from the wrist to the tip of the middle finger."""
import json
import os
import struct

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FINGERS = ('thumb', 'index', 'middle', 'ring', 'pinky')
START = {'thumb': 1, 'index': 5, 'middle': 10, 'ring': 15, 'pinky': 20}


def _read(path):
    raw = open(path, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; doc = json.loads(raw[20:20 + n]); blob = raw[20 + n + 8:]; out = []
    for a in doc['accessors']:
        v = doc['bufferViews'][a['bufferView']]; t = {5121: 'u1', 5123: '<u2', 5126: '<f4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        out.append(np.frombuffer(blob, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k))
    return out


def _weld(P, W, T):
    """One vertex for each place, however many the file has there."""
    key, first, back = np.unique(np.round(P * 1e5).astype(int), axis=0, return_index=True, return_inverse=True); T = back.reshape(-1)[T]
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; return P[first], W[first], T


def _loop(P, W, T):
    """One step of Loop subdivision: the same hand, four times as many faces, and round."""
    E = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1); opp = np.concatenate([T[:, 2], T[:, 0], T[:, 1]])
    U, inv, cnt = np.unique(E, axis=0, return_inverse=True, return_counts=True); inv = inv.reshape(-1); n = len(P); X = np.concatenate([P, W], axis=1)
    far = np.zeros((len(U), X.shape[1])); np.add.at(far, inv, X[opp]); mid = (X[U[:, 0]] + X[U[:, 1]]) / 2; inner = cnt == 2
    mid[inner] = mid[inner] * .75 + far[inner] * .125
    s = np.zeros_like(X); d = np.zeros(n); np.add.at(s, U[:, 0], X[U[:, 1]]); np.add.at(s, U[:, 1], X[U[:, 0]]); np.add.at(d, U[:, 0], 1); np.add.at(d, U[:, 1], 1)
    edge = np.zeros(n, bool); edge[U[~inner].reshape(-1)] = True; b = np.where(d > 3, 3 / (8 * np.maximum(d, 1)), 3 / 16); Y = X * (1 - d * b)[:, None] + s * b[:, None]; Y[edge] = X[edge]
    m = len(T); a, b_, c = n + inv[:m], n + inv[m:2 * m], n + inv[2 * m:]
    N = np.concatenate([np.stack([T[:, 0], a, c], 1), np.stack([T[:, 1], b_, a], 1), np.stack([T[:, 2], c, b_], 1), np.stack([a, b_, c], 1)]); Z = np.concatenate([Y, mid]); return Z[:, :3], Z[:, 3:], N


def rx(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


class Hand:
    """The model at rest, in its own frame: x towards the thumb's side reversed (see frame), y along the fingers, z out of the back."""

    def __init__(self, finer=1):
        a = _read(os.path.join(HERE, 'mau', 'ban-tay-phai.glb')); P = a[0].astype(float); J, W = a[3].astype(int), a[4].astype(float); T = a[5].reshape(-1, 3).astype(int)
        D = np.zeros((len(P), 25)); np.add.at(D, (np.arange(len(P))[:, None], J), W); D /= D.sum(1, keepdims=True); P, D, T = _weld(P, D, T)
        for _ in range(finer): P, D, T = _loop(P, D, T)
        B = np.linalg.inv(a[6].reshape(25, 4, 4).transpose(0, 2, 1).astype(float))
        # A frame of its own: from the wrist towards the middle knuckle = +y, out of the back = +z.
        o = B[0, :3, 3]; y = B[11, :3, 3] - o; L = np.linalg.norm(B[14, :3, 3] - o); y /= np.linalg.norm(y); z = B[11, :3, 1]; z = z - y * (z @ y); z /= np.linalg.norm(z); x = np.cross(y, z); F = np.stack([x, y, z]) / L
        self.P = (P - o) @ F.T; self.W, self.T = D, T; self.B = np.zeros((25, 4, 4)); R = np.stack([x, y, z])
        for i in range(25): self.B[i, :3, :3] = R @ B[i, :3, :3]; self.B[i, :3, 3] = F @ (B[i, :3, 3] - o); self.B[i, 3, 3] = 1
        self.up = {j: (0 if j in START.values() else j - 1) for j in range(1, 25)}
        self.finger = np.zeros(25, int)
        for k, f in enumerate(FINGERS):
            n = 4 if f == 'thumb' else 5
            for j in range(START[f] + 1, START[f] + n): self.finger[j] = k + 1
        self.bone = D.argmax(1)

    def bend(self, pose, fat=0.0, long=1.0):
        """pose: {finger: [degrees at each joint from the knuckle on]}; more: 'spread' {finger: deg}, 'twist' {finger: deg}, 'wrist' (flex, side, twist),
        'root' {finger: (flex, spread, twist)} for the bone inside the palm. fat: swell the whole hand a little (gloves, children); long: length of the fingers."""
        A = np.zeros((25, 4, 4)); inv = np.linalg.inv(self.B); g = np.radians; W = {}
        w = pose.get('wrist', (0, 0, 0)); M = np.eye(4); M[:3, :3] = rx(g(-w[0])) @ rz(g(w[1])) @ ry(g(w[2])); W[0] = M @ self.B[0]
        W[0][:3, 3] = self.B[0, :3, 3]
        for f in FINGERS:
            s = START[f]; n = 4 if f == 'thumb' else 5; turn = pose.get(f, ())
            for k in range(n):
                j = s + k; L = inv[self.up[j]] @ self.B[j]; R = np.eye(4)
                if k == 0: a, b, c = pose.get('root', {}).get(f, (0, 0, 0)); R[:3, :3] = ry(g(b)) @ rx(g(-a)) @ rz(g(c))
                else:
                    L = L.copy(); L[:3, 3] *= long if k > 1 else 1; a = turn[k - 1] if k - 1 < len(turn) else 0; b = pose.get('spread', {}).get(f, 0) if k == 1 else 0; c = pose.get('twist', {}).get(f, 0) if k == 1 else 0
                    R[:3, :3] = ry(g(b)) @ rx(g(-a)) @ rz(g(c))
                W[j] = W[self.up[j]] @ L @ R
        for j in range(25): A[j] = W[j] @ inv[j]
        P = self.P + fat * self.normals(self.P) if fat else self.P; H = np.concatenate([P, np.ones((len(P), 1))], 1); V = np.einsum('ij,jkl,il->ik', self.W, A, H)[:, :3]; self.J = np.array([W[j] for j in range(25)]); return V

    def normals(self, V):
        f = np.cross(V[self.T[:, 1]] - V[self.T[:, 0]], V[self.T[:, 2]] - V[self.T[:, 0]]); n = np.zeros_like(V)
        for i in range(3): np.add.at(n, self.T[:, i], f)
        return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


def view(V, turn=(0, 0, 0), k=100, at=(0, 0), pivot=(0, 0, 0), mirror=False, near=.18):
    """Look at it. turn: degrees about x (the fingers tip away), about y (like a page), then in the plane of the picture (clockwise). mirror: a left hand.
    Returns points in pixels, z towards us in the same unit."""
    a, b, c = np.radians(turn); X = (V - np.array(pivot)) * np.array([-1 if mirror else 1, 1, 1]); X = X @ rx(-a).T @ ry(b).T @ rz(-c).T; s = k / (1 - near * X[:, 2:3]); return np.concatenate([X[:, :1] * s + at[0], -X[:, 1:2] * s + at[1], X[:, 2:3] * k], 1)


def look(V, T, size, extra, limit=None):
    """The z buffer. V: points in pixels; extra: values of each vertex to carry along. limit: only what lies behind this depth.
    Returns depth (-inf where nothing is) and the carried values, one plane each."""
    w, h = size; Z = np.full((h, w), -np.inf); out = np.zeros((h, w, extra.shape[1])); A, B, C = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
    area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0]); x0 = np.maximum(np.ceil(np.minimum(np.minimum(A[:, 0], B[:, 0]), C[:, 0]) - .5), 0).astype(int); x1 = np.minimum(np.floor(np.maximum(np.maximum(A[:, 0], B[:, 0]), C[:, 0]) - .5), w - 1).astype(int)
    y0 = np.maximum(np.ceil(np.minimum(np.minimum(A[:, 1], B[:, 1]), C[:, 1]) - .5), 0).astype(int); y1 = np.minimum(np.floor(np.maximum(np.maximum(A[:, 1], B[:, 1]), C[:, 1]) - .5), h - 1).astype(int)
    for i in np.nonzero((np.abs(area) > 1e-9) & (x1 >= x0) & (y1 >= y0))[0]:
        a, b, c = A[i], B[i], C[i]; X = np.arange(x0[i], x1[i] + 1) + .5; Y = (np.arange(y0[i], y1[i] + 1) + .5)[:, None]; k = 1 / area[i]
        u = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) * k; v = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) * k; t = 1 - u - v; ok = (u >= -1e-6) & (v >= -1e-6) & (t >= -1e-6)
        if not ok.any(): continue
        z = u * a[2] + v * b[2] + t * c[2]; S = Z[y0[i]:y1[i] + 1, x0[i]:x1[i] + 1]; ok &= z > S
        if limit is not None: ok &= z < limit
        if not ok.any(): continue
        S[ok] = z[ok]; e = extra[T[i]]; out[y0[i]:y1[i] + 1, x0[i]:x1[i] + 1][ok] = u[ok][:, None] * e[0] + v[ok][:, None] * e[1] + t[ok][:, None] * e[2]
    return Z, out
