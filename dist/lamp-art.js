// Light on things that move (part of Arena, render.js). The ground carries the light of the lamps
// already, painted once into its squares (lampLight in scenery.js). Here, from the same list of lamps:
//   - the lamps themselves: bowls of fire, torches at the sides, mushrooms that glow, day from a hole above;
//   - every figure is brighter on the side of the lamp, with a rim in its colour, and throws a shadow
//     away from it that has the figure's own shape;
//   - water on the floor gives the figure back upside down.
// A lit picture is made once for each frame of a sheet and direction of light and kept (LIT).
// Rules, hit boxes and warnings know nothing about it. When a machine is slow the parts go one by
// one (lampEase). Pictures of soft things (glow, smoke, fire) are left as they are.
(() => {
'use strict';
const P = Arena.prototype, {canvas, once, INK, T, TAU, clamp} = Arena.dungeonKit;
const DRAW = CanvasRenderingContext2D.prototype.drawImage;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], grain = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
const cut = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
// The colours light comes in: fire, blue mushrooms, violet ones, day.
const HUES = [[1, .64, .28], [.30, .88, 1], [.78, .48, 1], [.72, .92, 1]], WARM = 0;
const hueOf = c => { let best = 0, far = 9; HUES.forEach((h, k) => { const d = Math.abs(h[0] - c[0]) + Math.abs(h[1] - c[1]) + Math.abs(h[2] - c[2]); if (d < far) { far = d; best = k; } }); return best; };
const SUN = [{k: 'troi', c: [.96, .95, .8], hue: 3}];
const TURNS = 8, STEPS = 3, KEEP = 1600, SPEND = 1.5;   // SPEND: ms a frame for new pictures

// ---- The shape of a flat picture --------------------------------------------------------------------
// A cushion from its outline plus what is painted bright gives every pixel a side it looks to.
const shapes = new WeakMap(); let LIT = new Map();
(globalThis.Repaint ??= []).push(() => { LIT = new Map(); });
function shapeOf(img, sx, sy, w, h, late) {
  let own = shapes.get(img);
  if (!own) shapes.set(img, own = new Map());
  const key = sx + ',' + sy + ',' + w + ',' + h, known = own.get(key);
  if (known !== undefined) return known;
  if (late) return null;
  const el = Object.assign(document.createElement('canvas'), {width: w, height: h}), g = el.getContext('2d', {willReadFrequently: true});
  DRAW.call(g, img, sx, sy, w, h, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h).data, n = w * h, D = new Uint8Array(n), R = img.rim; let solid = 0, soft = 0, foot = 0;
  for (let i = 0; i < n; i++) { const a = px[i * 4 + 3]; if (R && a && px[i * 4] === R[0] && px[i * 4 + 1] === R[1] && px[i * 4 + 2] === R[2]) continue; if (a > 200) { D[i] = 99; solid++; foot = i / w | 0; } else if (a > 8) soft++; }
  if (solid < 40 || soft > solid * .35) { own.set(key, null); return null; }   // empty, or glow and smoke
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (D[i]) D[i] = Math.min(D[i], (x ? D[i - 1] : 0) + 1, (y ? D[i - w] : 0) + 1);
  for (let y = h - 1, i = n - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--, i--) if (D[i]) D[i] = Math.min(D[i], (x < w - 1 ? D[i + 1] : 0) + 1, (y < h - 1 ? D[i + w] : 0) + 1);
  const wide = clamp(Math.min(w, h) / 6, 6, 22), H = new Float32Array(n), N = new Int8Array(n * 2), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : H[y * w + x];
  for (let i = 0; i < n; i++) if (D[i]) { const q = Math.min(D[i], wide) / wide; H[i] = Math.sqrt(1 - (1 - q) ** 2) * wide + (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 160; }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (D[i]) { const u = (at(x + 1, y) - at(x - 1, y)) / 2, v = (at(x, y + 1) - at(x, y - 1)) / 2, m = Math.hypot(u, v, 1); N[i * 2] = -u / m * 127; N[i * 2 + 1] = -v / m * 127; }
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0716'; g.fillRect(0, 0, w, h);
  const out = {w, h, px, D, N, foot, shade: el, lit: new Map()};
  own.set(key, out); return out;
}
// The picture in the light: from: 0..7, an eighth of a turn each, power: 1..3, hue: HUES.
function litOf(s, from, power, hue, flip) {
  const key = (from + TURNS * (power + 8 * hue)) * 2 + (flip ? 1 : 0), known = s.lit.get(key);
  if (known) return known;
  const {w, h, px, D, N} = s, el = Object.assign(document.createElement('canvas'), {width: w, height: h}), g = el.getContext('2d'), im = g.createImageData(w, h), out = im.data;
  const a = from / TURNS * TAU, lx = Math.cos(a) * (flip ? -1 : 1), ly = Math.sin(a), k = power / STEPS, C = HUES[hue], rim = w * h > 9000 ? 3 : 2;
  for (let i = 0, n = w * h; i < n; i++) {
    const o = i * 4; if (!px[o + 3]) continue;
    if (!D[i]) { for (let z = 0; z < 4; z++) out[o + z] = px[o + z]; continue; }   // the line round whoever plays, and what is soft
    const nx = N[i * 2] / 127, ny = N[i * 2 + 1] / 127, side = nx * lx + ny * ly, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = Math.ceil(Math.max(0, side * .95 + nz * .3) * 4 - .5) / 4 * k * .95; const away = side < -.35 ? .16 * k : 0;
    const edge = D[i] && D[i] <= rim && side > .5 ? (D[i] === 1 ? .8 : .45) * k * 205 : 0;
    for (let z = 0; z < 3; z++) out[o + z] = Math.min(255, px[o + z] * ((z === 2 ? 1 : .95) - away + v * C[z]) + edge * C[z]);
    out[o + 3] = px[o + 3];
  }
  g.putImageData(im, 0, 0);
  s.lit.set(key, el); LIT.set(el, [s.lit, key]);
  if (LIT.size > KEEP) { const [old, [map, k]] = LIT.entries().next().value; LIT.delete(old); map.delete(k); }
  return el;
}

const SHINE = {from: Math.round((Math.atan2(-.8, -.6) / TAU + 1) * TURNS) % TURNS, power: 1, hue: 3, one: {ux: -.72, uy: -.62, d: 120, k: .42}, two: null};

// ---- Which lamps reach a place -----------------------------------------------------------------------
Object.assign(P, {
  // In the dungeon they come with the map; elsewhere whoever clears the dark round a lamp says where it
  // was (lampAdd, last frame); under the open sky by day there is the sun, from the upper left like
  // the light the ground is painted in.
  lampsHere() {
    if (this.scenery?.lamps) return this.scenery.lamps;
    if (this.lampList?.length) return this.lampList;
    return this.mode !== 'camp' && this.theme && (this.theme.open || this.mode !== 'explore' && 'gs'.includes(this.theme.ground)) ? SUN : null;
  },
  lampAdd(x, y, r, a = 1, hue = WARM) { (this.lampNext ??= []).push({x, y, foot: y + 34, r, p: a, c: HUES[hue], k: 'den', room: -1}); },
  // Two strongest lamps at (x, y), and all of them added up: where from, how strong, what colour.
  lampAt(x, y) {
    const lamps = this.lampsHere(); if (!lamps) return null;
    const rooms = this.scenery?.rooms, home = this.scenery?.lamps ? rooms.findIndex(r => x > r.x0 * T - 8 && x < (r.x1 + 1) * T + 8 && y > r.y0 * T - 8 && y < (r.y1 + 1) * T + 8) : -1;
    let vx = 0, vy = 0, all = 0, one = null, two = null; const C = [0, 0, 0];
    for (const l of lamps) {
      if (l.k === 'troi') return SHINE;
      if (home >= 0 && l.room >= 0 && l.room !== home) continue;
      const dx = l.x - x, dy = l.foot - y, d = Math.hypot(dx, dy * 1.18); if (d > l.r) continue;
      const day = l.k === 'gieng', k = day ? (1 - d / l.r) * (Math.abs(dx - dy * .32) < l.half && Math.abs(dy) < l.half * .77 ? .8 : .25) : Math.min(1, (1 - d / l.r) ** 1.1 * l.p * 1.25);
      // Day comes from above, and a lamp hangs higher than the feet it shines on.
      const ux = day ? .35 : dx / (d + 1), uy = day ? -.94 : (dy - 16) / (d + 17);
      vx += ux * k; vy += uy * k; all += k; for (let z = 0; z < 3; z++) C[z] += l.c[z] * k;
      if (!day) { const q = {ux: dx / (d || 1), uy: dy / (d || 1), d, k}; if (!one || k > one.k) { two = one; one = q; } else if (!two || k > two.k) two = q; }
    }
    if (all < .06) return null;
    const m = Math.hypot(vx, vy), power = Math.min(STEPS, Math.round(Math.min(1, m * .9 + all * .12) * STEPS));
    return {from: (Math.round(Math.atan2(vy, vx) / TAU * TURNS) + TURNS) % TURNS, power, hue: hueOf(C.map(v => v / all)), one, two};
  },

  // Every picture of a figure goes through here while the actors are drawn.
  lampDress(draw) {
    const c = this.ctx; if (Object.hasOwn(c, 'drawImage')) return draw();
    const ease = this.lampEase(); if (ease > 2 || !this.lampsHere()) return draw();
    const B = c.getTransform(), k = B.a, me = this, fx = new Set(), book = globalThis.SpriteSheets?.manifest.characters.hieuung;
    for (const q in book) if (book[q]?.file) fx.add(globalThis.SpriteSheets.images[book[q].file]);
    const all = !!this.scenery?.lamps;   // crates and barrels too; elsewhere only people and beasts
    let spent = 0;   // on new pictures in this frame; the others wait for the next one
    c.drawImage = function (img, ...q) {
      const still = img instanceof HTMLImageElement || img.rim || all && img.still;
      if (!still || fx.has(img) || c.globalAlpha < .9 || c.globalCompositeOperation !== 'source-over') return DRAW.call(c, img, ...q);
      let [sx, sy, sw, sh, dx, dy, dw, dh] = q.length === 8 ? q : [0, 0, img.width, img.height, q[0], q[1], q[2] ?? img.width, q[3] ?? img.height];
      if (dw < 18 || dh < 18 || sw > 420 || sh > 420) return DRAW.call(c, img, ...q);
      const m = c.getTransform(); if (Math.abs(m.b) > .01 || Math.abs(m.c) > .01) return DRAW.call(c, img, ...q);
      const now = spent < SPEND ? performance.now() : 0, s = shapeOf(img, sx, sy, sw, sh, !now); if (now) spent += performance.now() - now;
      if (!s) return DRAW.call(c, img, ...q);
      const flip = m.a < 0, X = (m.a * (dx + dw / 2) + m.e - B.e) / k, Y = (m.d * (dy + dh * (s.foot + 1) / sh) + m.f - B.f) / k, W = dw * Math.abs(m.a) / k, H = dh * m.d / k, light = me.lampAt(X, Y);
      if (!light) return DRAW.call(c, img, ...q);
      const up = me.footY === undefined ? 0 : me.footY - Y, tall = H * (s.foot + 1) / sh;   // up: how far it is off the ground
      if (up < 12 && W < 300) {
        c.save();
        for (const l of [light.one, ease < 1 ? light.two : null]) if (l && l.k > .1) {
          const L = .4 + Math.min(.6, l.d / 330), down = l.uy < 0 ? -1 : 1;
          c.setTransform(B); c.translate(X, Y); c.transform(flip ? -1 : 1, 0, l.ux * L, down * Math.max(.2, Math.abs(l.uy) * L * .72), 0, 0);
          c.globalAlpha = Math.min(.55, l.k * .95); DRAW.call(c, s.shade, 0, 0, sw, s.foot + 1, -W / 2, -tall, W, tall);
        }
        c.restore();
        if (!ease) me.lampMirror(img, sx, sy, sw, s.foot + 1, X, Y + up, W, tall, flip);
      }
      if (!light.power) return DRAW.call(c, img, ...q);
      const key = (light.from + TURNS * (light.power + 8 * light.hue)) * 2 + (flip ? 1 : 0);
      if (!s.lit.has(key)) {
        if (spent >= SPEND) return DRAW.call(c, s.last || img, ...(s.last ? [dx, dy, dw, dh] : q));
        const at = performance.now(); litOf(s, light.from, light.power, light.hue, flip); spent += performance.now() - at;
      }
      DRAW.call(c, s.last = s.lit.get(key), dx, dy, dw, dh);
    };
    try { return draw(); } finally { delete c.drawImage; }
  },
  // A figure upside down in the water at its feet, only where the ground says there is water. All of them
  // share one sheet, cut out once a frame, and lie under everybody one frame later: nobody sees the frame,
  // but a sheet of its own for each cost as much as the rest of the light together.
  lampMirror(img, sx, sy, sw, sh, X, Y, W, H, flip) {
    const map = this.scenery; if (!map?.lamps || W > 254 || H > 300) return;
    const Q = Scenery.CHUNK, x = Math.floor(X - W / 2), y = Math.floor(Y - 2), w = Math.ceil(W), h = Math.ceil(H * .8), parts = [];
    for (let ky = Math.floor(y / Q); ky * Q < y + h; ky++) for (let kx = Math.floor(x / Q); kx * Q < x + w; kx++) if (map.has(kx, ky)) { const m = map.chunk(kx, ky).mirror; if (m && m.near(x - kx * Q, y - ky * Q, w, h)) parts.push([m, kx * Q - x, ky * Q - y]); }
    if (parts.length) (this.mirrored ??= []).push({img, sx, sy, sw, sh, x, y, w, h, flip, parts});
  },
  lampWater() {
    const list = this.mirrored; if (!list?.length) return; this.mirrored = [];
    const el = this.pond ??= Object.assign(document.createElement('canvas'), {width: 512, height: 512}), g = el.getContext('2d'), c = this.ctx; let u = 0, v = 0, row = 0;
    for (const q of list) { if (u + q.w > 512) { u = 0; v += row; row = 0; } if (v + q.h > 512) { q.w = 0; continue; } q.u = u; q.v = v; u += q.w + 1; row = Math.max(row, q.h + 1); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 512, v + row);
    for (const q of list) if (q.w) {
      g.save(); g.beginPath(); g.rect(q.u, q.v, q.w, q.h); g.clip(); for (const [m, x, y] of q.parts) DRAW.call(g, m, q.u + x, q.v + y);
      g.globalCompositeOperation = 'source-in'; g.setTransform(q.flip ? -1 : 1, 0, 0, -.8, q.u + (q.flip ? q.w : 0), q.v + q.h); DRAW.call(g, q.img, q.sx, q.sy, q.sw, q.sh, 0, 0, q.w, q.h / .8); g.restore();
    }
    c.save(); c.globalAlpha = .5; for (const q of list) if (q.w) DRAW.call(c, el, q.u, q.v, q.w, q.h, q.x, q.y, q.w, q.h); c.restore();
  },
  // Fire on a room that is one picture (the stone rooms of the opening): done once, when a lamp in it is
  // lit or goes out. fires: [{x, y: the flame, foot: the floor under it, r, p}] in the picture's own pixels;
  // floor: the line where the wall stands on the floor.
  lampBake(el, fires, floor, amb = .86) {
    const g = el.getContext('2d'), w = el.width, h = el.height, im = g.getImageData(0, 0, w, h), px = im.data, L = new Uint8Array(w * h), C = HUES[WARM];
    for (let i = 0, o = 0; i < L.length; i++, o += 4) L[i] = px[o] * .3 + px[o + 1] * .59 + px[o + 2] * .11;
    for (let Y = 0; Y < h - 1; Y += 2) for (let X = 0; X < w - 1; X += 2) {
      const seed = grain(X >> 1, Y >> 1), wall = Y < floor; let sum = 0, ux = 0, uy = 0;
      for (const l of fires) {
        const dx = l.x - X, dy = (wall ? l.y : l.foot) - Y, d = Math.hypot(dx, wall ? dy : dy * 1.18); if (d >= l.r) continue;
        let v = 1 - d / l.r; v = Math.floor(v * Math.sqrt(v) * l.p * 7 + seed * .8) / 7; if (v <= 0) continue;
        sum += v; ux += v * dx / (d + 1); uy += v * dy / (d + 1);
      }
      const q = sum ? 1.25 * (1 - Math.exp(-sum * .95)) : 0; if (sum) { ux /= sum; uy /= sum; }
      for (let z = 0; z < 4; z++) {
        const x = X + (z & 1), y = Y + (z >> 1), i = y * w + x, o = i * 4; if (px[o + 3] < 200) continue;
        const sx = x && x < w - 1 ? L[i + 1] - L[i - 1] : 0, sy = y && y < h - 1 ? L[i + w] - L[i - w] : 0, v = q * Math.max(.55, Math.min(1.6, 1 - (sx * ux + sy * uy) * .012));
        for (let k = 0; k < 3; k++) px[o + k] = Math.min(255, px[o + k] * (amb + (k === 2 ? .05 : 0) + v * C[k] * .95) + v * C[k] * 16);
      }
    }
    g.putImageData(im, 0, 0);
  },
  // 0 everything, 1 no water pictures and one shadow, 2 the same with half the pictures, 3 nothing: a step down
  // after three seconds under 40 frames, for this round.
  lampEase() {
    const now = performance.now(), gap = now - (this.lampLast || 0); this.lampLast = now;
    if (gap < 4) return this.lampStep || 0;   // another figure of the same frame
    if (gap < 400) this.lampPace = (this.lampPace ?? 16) * .97 + gap * .03;
    if (this.lampPace > 25) { this.lampSlow = (this.lampSlow || 0) + gap; if (this.lampSlow > 3000 && !this.lampHold) { this.lampStep = Math.min(3, (this.lampStep || 0) + 1); this.lampSlow = 0; } } else this.lampSlow = 0;
    return this.lampStep || 0;
  }
});

// The last word on the zoom: a dot of a picture as wide as a whole number of screen dots, when that is near enough.
const zoomLast = P.dungeonZoom; P.dungeonZoom = function (s) { return this.even(zoomLast.call(this, s)); };

// ---- The lamps themselves ----------------------------------------------------------------------------
const glow = hue => once('den glow ' + hue, () => canvas(96, 96, c => {
  // Four flat rings with a grain between them, not a smooth blur.
  const im = c.createImageData(96, 96), C = HUES[hue];
  for (let y = 0, i = 0; y < 96; y += 1) for (let x = 0; x < 96; x++, i += 4) { const d = Math.hypot(x - 47.5, y - 47.5) / 48, v = d < 1 ? Math.floor((1 - d) ** 1.5 * 5 + grain(x >> 1, y >> 1) * .7) / 5 : 0; if (v > 0) { im.data[i] = C[0] * 255; im.data[i + 1] = C[1] * 235; im.data[i + 2] = C[2] * 235; im.data[i + 3] = v * 150; } }
  c.putImageData(im, 0, 0);
}));
const bowl = gold => once('den chao ' + gold, () => canvas(28, 22, (c, box) => {
  const [lo, mid, hi, top] = gold ? ['#5f3d1a', '#b07a2a', '#e8bd57', '#fff0b0'] : ['#23232f', '#4b4f61', '#868da0', '#c9d0dc'];
  box('rgba(8, 5, 16, .45)', 3, 18, 22, 4);
  box(INK, 9, 11, 10, 10); box(mid, 10, 12, 8, 7); box(hi, 10, 12, 2, 7); box(lo, 15, 12, 3, 7); box(INK, 6, 18, 16, 4); box(mid, 7, 18, 14, 2); box(hi, 7, 18, 6, 1);
  box(INK, 1, 2, 26, 7); box(INK, 4, 8, 20, 4); box(mid, 2, 3, 24, 5); box(lo, 5, 8, 18, 3); box(hi, 2, 3, 24, 1); box(top, 3, 3, 6, 1); box(hi, 3, 4, 3, 3); box(lo, 20, 4, 6, 4);
  box('#5a1d12', 5, 1, 18, 2); box('#e2571f', 7, 1, 4, 1); box('#ffb347', 13, 1, 5, 1);
}));
const arm = () => once('den vach', () => canvas(20, 20, (c, box) => {
  box(INK, 0, 9, 12, 5); box('#4b4f61', 0, 10, 11, 3); box('#868da0', 0, 10, 11, 1); box(INK, 0, 6, 4, 12); box('#4b4f61', 0, 7, 3, 10); box('#868da0', 0, 7, 1, 10);
  box(INK, 9, 3, 9, 14); box('#6b4428', 11, 7, 5, 9); box('#a06f3e', 11, 7, 2, 9); box('#4b4f61', 10, 4, 7, 4); box('#868da0', 10, 4, 7, 1);
}));
// Mushrooms that shine: a big one between two small ones. hue 1 blue, 2 violet.
const shrooms = (hue, big) => once('den nam ' + hue + big, () => canvas(44, 38, (c, box) => {
  const [dark, mid, light, dot] = hue === 1 ? ['#0f4a66', '#2592b8', '#6fe3f2', '#f2ffff'] : ['#4a2580', '#8a50c8', '#c79bf0', '#fff2ff'];
  const one = (x, y, r, h) => {
    box(INK, x - 3, y - h, 7, h); box('#cdb99c', x - 2, y - h, 5, h - 1); box('#f4e8cf', x - 2, y - h, 2, h - 1); box('#8d7763', x + 2, y - h, 1, h - 1);
    for (let k = 0; k <= r; k++) { const w = Math.round(Math.sqrt(1 - (k / (r + 1)) ** 2) * (r + 3)); box(INK, x - w - 1, y - h - k - 1, w * 2 + 3, 2); }
    for (let k = 0; k < r; k++) { const w = Math.round(Math.sqrt(1 - (k / r) ** 2) * (r + 2)); box(k < 2 ? dark : mid, x - w, y - h - k - 1, w * 2 + 1, 1); if (k > 1) box(light, x - w + 1, y - h - k - 1, Math.max(1, w), 1); }
    box(dot, x - Math.round(r * .55), y - h - Math.round(r * .6), 3, 2); box(dot, x + 2, y - h - 3, 2, 2); if (r > 7) box(dot, x - 1, y - h - r + 2, 3, 2);
  };
  if (big) { one(9, 36, 5, 9); one(34, 35, 6, 11); one(22, 37, 9, 16); } else { one(14, 30, 6, 8); one(27, 34, 7, 11); }
}));
// Day falling through a hole: a slanted beam in flat steps.
const beam = (hue, half, tall) => once('den nang ' + hue + half, () => canvas(half * 2 + 110, tall, c => {
  const w = half * 2 + 110, im = c.createImageData(w, tall), C = HUES[hue];
  for (let y = 0, i = 0; y < tall; y++) for (let x = 0; x < w; x++, i += 4) {
    const u = (x - half - (tall - y) * .32) / half, a = Math.abs(u); if (a >= 1) continue;
    const down = y / tall, slat = Math.floor((u + 1) * 5) % 2 ? .75 : 1, land = Math.min(1, Math.max(0, (.8 + .2 * Math.sqrt(1 - a * a) - down) / .3));   // it lands softly, in a round
    const v = Math.floor((down * .9 + .1) * (1 - a * a) * slat * land * 5 + grain(x >> 1, y >> 1) * .8) / 5;
    im.data[i] = C[0] * 255; im.data[i + 1] = C[1] * 255; im.data[i + 2] = C[2] * 255; im.data[i + 3] = v * 44;
  }
  c.putImageData(im, 0, 0);
}));
Object.assign(P, {
  // What stands on (x, y) of the block or the wall, with its light. Goes into the list of what stands about.
  lampThing(l, n, t) {
    const c = this.ctx, x = Math.round(l.x), y = Math.round(l.y), at = this.reduced ? n * .3 : t + n * .37, hue = hueOf(l.c), beat = this.reduced ? 1 : 1 + .07 * Math.sin(t * 11 + n * 2) + .05 * Math.sin(t * 17.3 + n);
    if (l.k === 'chao') { DRAW.call(c, bowl(this.scenery.theme.border === 'tomb'), x - 14, y - 6); FxArt.flame(c, x, y - 3, at, .85); }
    else if (l.k === 'vach') { c.save(); c.translate(x + (l.flip ? 7 : -7), y); if (l.flip) c.scale(-1, 1); DRAW.call(c, arm(), 0, -2); c.restore(); FxArt.flame(c, x + (l.flip ? -7 : 7), y + 3, at, .62); }
    else if (l.k === 'nam' || l.k === 'moc') DRAW.call(c, shrooms(hue, l.k === 'nam'), x - 22, y - 20);
    const r = (hue === WARM ? 46 : 40) * beat; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; DRAW.call(c, glow(hue), x - r, y - r - 4, r * 2, r * 2); c.restore();
  }
});
const old = {}; for (const k of ['dungeonLight', 'campLight', 'trekLamps', 'dungeonActors', 'campActors', 'roomThings', 'dungeonMob', 'tank', 'dungeonStart']) old[k] = P[k];
Object.assign(P, {
  dungeonStart(s) { old.dungeonStart.call(this, s); this.mirrored = []; this.lampStep = Math.max(0, (this.lampStep || 0) - 1); this.lampSlow = 0; this.lampPace = 16; },
  dungeonActors(s, me, t, dt, inView) {
    this.lampWater(); this.lampDress(() => old.dungeonActors.call(this, s, me, t, dt, inView));
    // Beams of day hang over everybody.
    if (this.scenery?.lamps && this.lampStep !== 3) for (const l of this.scenery.lamps) if (l.k === 'gieng' && inView(l.x, l.y - 60, 300)) {
      const c = this.ctx, hue = hueOf(l.c), tall = 250, el = beam(this.scenery.theme.border === 'tomb' ? WARM : hue, l.half, tall); c.save(); c.globalCompositeOperation = 'lighter';
      c.drawImage(el, Math.round(l.x - l.half), Math.round(l.y + l.half * .5 - tall));
      if (!this.reduced) for (let q = 0; q < 16; q++) {
        const u = (t * (.02 + cut(q, 1) * .03) + cut(q, 2)) % 1, x = l.x + (cut(q, 3) - .5) * l.half * 1.7 + u * 60 + Math.sin(t * .7 + q * 2) * 7, y = l.y + l.half * .5 - u * 190, a = Math.sin(u * Math.PI) * (.35 + .4 * Math.sin(t * 1.7 + q * 3) ** 2);
        c.fillStyle = `rgba(255, 246, 214, ${a.toFixed(2)})`; c.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
      c.restore();
    }
  },
  campActors(...a) { this.lampDress(() => old.campActors.call(this, ...a)); },
  roomThings(s, t, inView, list) {
    old.roomThings.call(this, s, t, inView, list);
    this.scenery?.lamps?.forEach((l, n) => { if ((l.own || l.k === 'vach' || l.k === 'moc') && inView(l.x, l.y, 80)) list.push([l.own ? l.own.y + Math.min(l.own.h, 60) - 6 : l.foot, () => this.lampThing(l, n, t)]); });
  },
  // Where the ground is under somebody, for the shadow and the picture in the water.
  dungeonMob(p, ...a) { this.footY = p.y + Math.min(44, p.r * .9); try { old.dungeonMob.call(this, p, ...a); } finally { this.footY = undefined; } },
  tank(p, ...a) { this.footY = p.y + 17; try { this.lampDress(() => old.tank.call(this, p, ...a)); } finally { this.footY = undefined; } },
  // Lamps of the stories, the hunts at night and the inn: kept as they are cut out of the dark.
  dungeonLight(...a) { this.lampNext = []; old.dungeonLight.apply(this, a); this.lampList = this.lampNext; },
  campLight(...a) { this.lampNext = []; old.campLight.apply(this, a); this.lampList = this.lampNext; },
  trekLamps(s, lamp, t) {
    const folk = s.tale?.folk || [];   // who only stands in a story is made visible, he carries no lamp
    old.trekLamps.call(this, s, (x, y, r, a) => { lamp(x, y, r, a); if (r > 120 && !folk.some(f => f.x === x && f.y - 10 === y)) this.lampAdd(x, y, r, a); }, t);
  },
});
})();
