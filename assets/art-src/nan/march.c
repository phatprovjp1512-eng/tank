// The camera of the sculpting kit (sculpt.py). Solid forms are distance functions; every ray runs
// straight away from the viewer (orthographic), so a pixel of the picture is a pixel of the form.
// Out come buffers, not colours: which part was hit, where on that part, which way it faces, how deep
// it lies in a crease, whether the lamp sees it. The colours are chosen in Python.
#include <math.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
  int type, group, op, polyOff, polyN, dispType;
  float k, scale, round, shell;
  float inv[12];        // view -> own coordinates
  float par[8];
  float warp[3];        // z by x^2, z by y^2, y by x^2: bends plates without cutting them up
  float disp[5];        // height, frequency x y z, seed
  float bc[3], br;      // a ball that holds all of it, in view coordinates
} Prim;

typedef struct {float x, y, z;} V;
#define MAXC 160
static inline float cl(float v, float a, float b) {return v < a ? a : v > b ? b : v;}
static inline float mx(float a, float b) {return a > b ? a : b;}
static inline float mn(float a, float b) {return a < b ? a : b;}

static inline float hash3(int x, int y, int z, int s) {
  unsigned h = (unsigned)x * 374761393u + (unsigned)y * 668265263u + (unsigned)z * 2147483647u + (unsigned)s * 1274126177u;
  h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16;
  return (h & 0xffffff) / 16777215.0f;
}
static float noise3(float x, float y, float z, int s) {
  int i = (int)floorf(x), j = (int)floorf(y), k = (int)floorf(z);
  float u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
#define H(a, b, c) hash3(i + a, j + b, k + c, s)
  float x0 = H(0,0,0) + (H(1,0,0) - H(0,0,0)) * u, x1 = H(0,1,0) + (H(1,1,0) - H(0,1,0)) * u;
  float x2 = H(0,0,1) + (H(1,0,1) - H(0,0,1)) * u, x3 = H(0,1,1) + (H(1,1,1) - H(0,1,1)) * u;
  float y0 = x0 + (x1 - x0) * v, y1 = x2 + (x3 - x2) * v;
  return (y0 + (y1 - y0) * w) * 2 - 1;
}

static float polyD(const float *v, int n, float px, float py) {
  float d = 1e18f, s = 1; 
  for (int i = 0, j = n - 1; i < n; j = i, i++) {
    float ax = v[2 * i], ay = v[2 * i + 1], bx = v[2 * j], by = v[2 * j + 1];
    float ex = bx - ax, ey = by - ay, wx = px - ax, wy = py - ay;
    float t = cl((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-9f), 0, 1);
    float qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy;
    if (q < d) d = q;
    int c1 = py >= ay, c2 = py < by, c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * sqrtf(d);
}

static float primD(const Prim *P, const float *poly, V p, V *own) {
  const float *m = P->inv, *a = P->par;
  float x = m[0] * p.x + m[1] * p.y + m[2] * p.z + m[3];
  float y = m[4] * p.x + m[5] * p.y + m[6] * p.z + m[7];
  float z = m[8] * p.x + m[9] * p.y + m[10] * p.z + m[11];
  if (own) {own->x = x; own->y = y; own->z = z;}
  float slow = 1;
  if (P->warp[0] != 0 || P->warp[1] != 0 || P->warp[2] != 0) {
    float gx = 2 * P->warp[0] * x, gy = 2 * P->warp[1] * y, gz = 2 * P->warp[2] * x;
    z -= P->warp[0] * x * x + P->warp[1] * y * y; y -= P->warp[2] * x * x;
    slow = 1 / sqrtf(1 + mn(gx * gx + gy * gy + gz * gz, 6));
  }
  float d = 1e9f;
  switch (P->type) {
    case 0: { // ellipsoid: three radii
      float kx = x / a[0], ky = y / a[1], kz = z / a[2], k0 = sqrtf(kx * kx + ky * ky + kz * kz);
      float lx = kx / a[0], ly = ky / a[1], lz = kz / a[2], k1 = sqrtf(lx * lx + ly * ly + lz * lz);
      d = k1 < 1e-9f ? -mn(a[0], mn(a[1], a[2])) : k0 * (k0 - 1) / k1; break;
    }
    case 1: { // a limb along y: radius at 0, radius at the end, length
      float r1 = a[0], r2 = a[1], h = a[2], qx = sqrtf(x * x + z * z), b = (r1 - r2) / h, aa = sqrtf(mx(0, 1 - b * b)), k = qx * -b + y * aa;
      if (k < 0) d = sqrtf(qx * qx + y * y) - r1; else if (k > aa * h) d = sqrtf(qx * qx + (y - h) * (y - h)) - r2; else d = qx * aa + y * b - r1;
      break;
    }
    case 2: { // box: three half sides
      float qx = fabsf(x) - a[0], qy = fabsf(y) - a[1], qz = fabsf(z) - a[2];
      float ox = mx(qx, 0), oy = mx(qy, 0), oz = mx(qz, 0);
      d = sqrtf(ox * ox + oy * oy + oz * oz) + mn(mx(qx, mx(qy, qz)), 0); break;
    }
    case 3: { // a ring lying flat: big radius, thickness across, thickness up
      float r = sqrtf(x * x + z * z) - a[0], s = a[2] / a[1]; r *= s;
      d = (sqrtf(r * r + y * y) - a[2]) * mn(1, 1 / s); break;
    }
    case 4: { // a plate cut out of a sheet: half thickness, width of the bevel
      float e = polyD(poly + P->polyOff, P->polyN, x, y), h = a[0];
      if (a[1] > 0) {h *= cl(-e / a[1], 0.0f, 1); slow *= 0.75f;}
      float w = fabsf(z) - h, ox = mx(e, 0), oy = mx(w, 0);
      d = mn(mx(e, w), 0) + sqrtf(ox * ox + oy * oy); break;
    }
    case 5: { // turned on a lathe around y: waves round the rim, depth of the waves out and down, phase, where the waves are full
      float r = sqrtf(x * x + z * z), yy = y;
      if (a[0] > 0) {
        float w = cosf(a[0] * atan2f(z, x) + a[3]), f = cl(r / a[4], 0, 1.4f); f *= f;
        r -= a[1] * w * f; yy -= a[2] * w * f; slow *= 0.72f;
      }
      d = polyD(poly + P->polyOff, P->polyN, r, yy); break;
    }
  }
  d *= slow;
  if (P->shell > 0) d = fabsf(d) - P->shell;
  d -= P->round;
  if (P->dispType && d < 6) {
    const float *q = P->disp; float n = 0;
    if (P->dispType == 1) n = noise3(x * q[1], y * q[2], z * q[3], (int)q[4]);
    else if (P->dispType == 2) n = 1 - 2 * fabsf(noise3(x * q[1], y * q[2], z * q[3], (int)q[4]));
    else if (P->dispType == 3) n = sinf(x * q[1] + y * q[2] + z * q[3] + q[4]);
    else if (P->dispType == 4) n = cosf(q[1] * atan2f(z, x) + q[4] + y * q[2]);
    d -= q[0] * n; d *= 0.8f;
  }
  return d * P->scale;
}

// The whole figure at a point. Parts of one group melt into each other; groups only touch.
static float mapD(const Prim *P, const float *poly, const int *list, int n, V p, int *grp, int *prim) {
  float best = 1e9f, cur = 1e9f; int g = -1, bp = -1, cp = -1;
  for (int i = 0; i < n; i++) {
    const Prim *q = P + list[i];
    if (q->group != g) {
      if (cur < best) {best = cur; if (grp) *grp = g; bp = cp;}
      g = q->group; cur = 1e9f; cp = -1;
    }
    float d = primD(q, poly, p, 0);
    if (q->op == 0) {
      if (d < cur) cp = list[i];
      if (q->k > 0 && cur < 1e8f) {float h = mx(q->k - fabsf(cur - d), 0) / q->k; cur = mn(cur, d) - h * h * h * q->k / 6;}
      else cur = mn(cur, d);
    } else if (q->op == 1) {
      if (cur < 1e8f) {
        if (-d > cur) cp = list[i];
        if (q->k > 0) {float h = mx(q->k - fabsf(cur + d), 0) / q->k; cur = mx(cur, -d) + h * h * h * q->k / 6;} else cur = mx(cur, -d);
      }
    } else if (cur < 1e8f) cur = mx(cur, d);
  }
  if (cur < best) {best = cur; if (grp) *grp = g; bp = cp;}
  if (prim) *prim = bp;
  return best;
}

// out: 12 numbers for every point of the picture.
//   0 part  1 piece  2 depth  3-5 normal  6 crease (1 = open)  7 lamp (1 = lit)  8-10 place on the part  11 hit
void march(const Prim *P, int np, const float *poly, const float *ginv, int w, int h, float x0, float y0, float step,
           const float *lamp, float aoReach, float shadowSoft, float *out) {
  float zTop = -1e9f, zLow = 1e9f;
  for (int i = 0; i < np; i++) {zTop = mx(zTop, P[i].bc[2] + P[i].br); zLow = mn(zLow, P[i].bc[2] - P[i].br);}
  V L = {lamp[0], lamp[1], lamp[2]};
  #pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) {
    float *o = out + 12 * (j * (long)w + i); o[0] = -1; o[11] = 0;
    float X = x0 + (i + .5f) * step, Y = y0 - (j + .5f) * step;
    int list[MAXC], n = 0; float top = -1e9f, low = 1e9f;
    for (int q = 0; q < np && n < MAXC; q++) {
      float dx = X - P[q].bc[0], dy = Y - P[q].bc[1], r = P[q].br + P[q].k;
      if (dx * dx + dy * dy < r * r) {list[n++] = q; if (P[q].op == 0) {top = mx(top, P[q].bc[2] + r); low = mn(low, P[q].bc[2] - r);}}
    }
    if (top < low) continue;
    float z = top; int hit = 0, g = -1, pr = -1;
    for (int s = 0; s < 220; s++) {
      V p = {X, Y, z}; float d = mapD(P, poly, list, n, p, 0, 0);
      if (d < 0.04f) {hit = 1; break;}
      z -= mx(d * 0.85f, 0.05f); if (z < low) break;
    }
    if (!hit) continue;
    V p = {X, Y, z}; mapD(P, poly, list, n, p, &g, &pr);
    float e = 0.35f; V N = {0, 0, 0};
    static const float T[4][3] = {{1, -1, -1}, {-1, -1, 1}, {-1, 1, -1}, {1, 1, 1}};
    for (int t = 0; t < 4; t++) {
      V q = {p.x + T[t][0] * e, p.y + T[t][1] * e, p.z + T[t][2] * e}; float d = mapD(P, poly, list, n, q, 0, 0);
      N.x += T[t][0] * d; N.y += T[t][1] * d; N.z += T[t][2] * d;
    }
    float l = sqrtf(N.x * N.x + N.y * N.y + N.z * N.z) + 1e-9f; N.x /= l; N.y /= l; N.z /= l;
    int near[MAXC], m = 0;
    for (int q = 0; q < np && m < MAXC; q++) {
      float dx = p.x - P[q].bc[0], dy = p.y - P[q].bc[1], dz = p.z - P[q].bc[2], r = P[q].br + P[q].k + aoReach;
      if (dx * dx + dy * dy + dz * dz < r * r) near[m++] = q;
    }
    float occ = 0, tot = 0;
    for (int t = 1; t <= 5; t++) {
      float r = aoReach * t / 5, wgt = 1.0f / t; V q = {p.x + N.x * r, p.y + N.y * r, p.z + N.z * r};
      occ += wgt * cl(1 - mapD(P, poly, near, m, q, 0, 0) / r, 0, 1); tot += wgt;
    }
    float lit = 1, facing = N.x * L.x + N.y * L.y + N.z * L.z;
    if (facing > 0) {
      int far[MAXC], c = 0;
      for (int q = 0; q < np && c < MAXC; q++) {
        float dx = P[q].bc[0] - p.x, dy = P[q].bc[1] - p.y, dz = P[q].bc[2] - p.z, r = P[q].br + P[q].k + 1;
        float t = dx * L.x + dy * L.y + dz * L.z, cx = dx - L.x * t, cy = dy - L.y * t, cz = dz - L.z * t;
        if (t > -r && cx * cx + cy * cy + cz * cz < r * r) far[c++] = q;
      }
      for (float t = 1.6f; t < 170;) {
        V q = {p.x + N.x * .8f + L.x * t, p.y + N.y * .8f + L.y * t, p.z + N.z * .8f + L.z * t}; float d = mapD(P, poly, far, c, q, 0, 0);
        lit = mn(lit, shadowSoft * d / t); if (lit < 0.02f) {lit = 0; break;}
        t += cl(d * .85f, 0.5f, 14);
      }
    }
    const float *G = ginv + 12 * g;
    o[0] = g; o[1] = pr; o[2] = z; o[3] = N.x; o[4] = N.y; o[5] = N.z; o[6] = 1 - occ / tot; o[7] = cl(lit, 0, 1);
    o[8] = G[0] * X + G[1] * Y + G[2] * z + G[3]; o[9] = G[4] * X + G[5] * Y + G[6] * z + G[7]; o[10] = G[8] * X + G[9] * Y + G[10] * z + G[11]; o[11] = 1;
  }
}
int primSize(void) {return sizeof(Prim);}
