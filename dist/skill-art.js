// What the eight heroes' blows and skills look like (part of Arena, render.js). Pixel art made by
// the code below, on the same 1 px grid as the heroes and in the manner of blast-art.js: every dot is
// there or not (nothing fades by turning see-through, it breaks up into dots), four colours from dark
// to white, a dark line round what must be read.
//
//   cut      a blade through the air: thin tail, thick head, streaks of wind torn off behind
//   trail    what a flying thing leaves along a circle or a line
//   bolt     a spark that jumps: broken line, white in the middle, forks
//   dial     a place on the floor where something will land: turning dashes, four hooks closing in
//
// A colour is a weapon: steel and red Lao Thủ, azure Song Kiếm, violet Rối Sư, gold Hiệp Sĩ, bronze
// Vòng Đao, cyan only Kỹ Sư's machine. Pictures only: no rule of the match is here.
(() => {
'use strict';
const TAU = Math.PI * 2, INK = '#14101d', BODY = 17;   // BODY: a hero's radius, as in engine.js
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), grain = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
// dark, body, light, white
const TONES = {
  thep: ['#4a546e', '#97a5bf', '#dfe8f5', '#ffffff'], lam: ['#164785', '#3d93ea', '#a3dcff', '#ffffff'], tim: ['#4c1d95', '#9a4be0', '#dcaeff', '#fff4d2'],
  vang: ['#7d4a1a', '#d9a13c', '#fbe08e', '#ffffff'], dong: ['#5b301c', '#c4763a', '#ffd29a', '#ffffff'], dien: ['#1f4fae', '#2f86e4', '#7fe0ff', '#ffffff'], do: ['#5e1a24', '#c2402f', '#ff9a78', '#fff0dc'],
  nhot: ['#1f5e42', '#64c852', '#c8f686', '#f4ffd8'], ngoc: ['#1e5e4e', '#46b88e', '#9ef0c8', '#fff4c8']
};
const rgba = hex => { const n = parseInt(hex.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const inks = {}, inkOf = tone => inks[tone] ??= [...TONES[tone], INK].map(rgba);

// ---- The blade -----------------------------------------------------------------------------------
// One picture for a direction (of 32), a hand, a step of time (of 10) and a size; the newest 260 stay.
const cuts = new Map(), STEPS = 10; (globalThis.Repaint ??= []).push(() => cuts.clear());
function cutArt(dir, hand, step, {r, thick, half, squash, tone, turn}) {
  const key = [dir, hand, step, r, thick, Math.round(half * 50), Math.round(squash * 50), tone, turn].join('|');
  let el = cuts.get(key);
  if (el) return el;
  const R = r + 6, w = R * 2 + 1, h = Math.ceil(R * squash) * 2 + 3, hy = h >> 1; el = Object.assign(document.createElement('canvas'), {width: w, height: h});
  const c = el.getContext('2d'), img = c.createImageData(w, h), px = new Uint32Array(img.data.buffer), ink = inkOf(tone), mid = dir / 32 * TAU, t = (step + .5) / STEPS;
  // The head runs ahead and stops, the tail catches up: that is what makes it look fast.
  const head = turn ? 1 : Math.min(1, .18 + t * 2.3), tail = turn ? 0 : clamp((t - .16) / .84, 0, 1) ** 1.15, fat = Math.min(1, (1 - t) * 1.75), gone = clamp((t - .62) / .38, 0, 1), all = half * 2;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const dx = x - R, dy = (y - hy) / squash, rad = Math.sqrt(dx * dx + dy * dy);
    if (rad < r - thick - 4 || rad > r + 5) continue;
    let rel = (Math.atan2(dy, dx) - mid) * hand; rel -= Math.round(rel / TAU) * TAU;
    const s = (rel + half) / all;
    // Each ring of dots is a hair of wind: its tail ends where it likes.
    const row = Math.round(rad / 1.6), hair = grain(row, dir * 0 + 3) * .34 * (1 - s), from = tail + hair;
    if (s > head || s < tail) continue;
    const q = clamp((s - tail) / Math.max(.05, head - tail), 0, 1), body = Math.sin(Math.PI * q ** 1.5) ** .8 * (.4 + .6 * q) * thick * fat, outer = r + Math.sin(q * Math.PI) * 2, inner = outer - body;
    if (body < 1.2) continue;
    if (rad > outer + 1.4 || rad < inner - 1.4) continue;
    if (s < from && rad < outer - 1.5) continue;
    if (gone && bayer(x, y) < gone * (1.25 - q * .5)) continue;
    if (rad > outer || rad < inner) { if (body > 3.5 && q > .16) px[i] = ink[4]; continue; }
    const u = (rad - inner) / body, worn = grain(row, 9) * .3 + (1 - q) * .35, v = u - worn * .5;
    px[i] = v > .6 ? ink[3] : v > .34 ? ink[2] : v > .08 ? ink[1] : ink[0];
  }
  c.putImageData(img, 0, 0);
  if (cuts.size > 260) cuts.delete(cuts.keys().next().value);
  cuts.set(key, el);
  return el;
}

Object.assign(Arena.prototype, {
  // left: 1 when the blow starts, 0 when it is over. hand: 1 clockwise, -1 the other way.
  // turn: the whole length at once (things that spin), no head and tail.
  cut(x, y, a, left, {r, thick = 14, half = 1.1, squash = .84, tone = 'thep', hand = 1, turn = 0, star = true, wind = true} = {}) {
    if (left <= 0) return;
    const c = this.ctx, step = clamp(Math.floor((1 - left) * STEPS), 0, STEPS - 1), dir = ((Math.round(a / TAU * 32) % 32) + 32) % 32, el = cutArt(dir, hand < 0 ? -1 : 1, step, {r: Math.round(r), thick: Math.round(thick), half, squash, tone, turn});
    x = Math.round(x); y = Math.round(y);
    c.drawImage(el, x - (el.width >> 1), y - (el.height >> 1));
    const t = 1 - left, head = turn ? 1 : Math.min(1, .18 + t * 2.3), at = a + (hand < 0 ? -1 : 1) * (-half + head * half * 2);
    // Two hairs of wind outside and inside the blade.
    if (wind && !this.reduced && left > .3) for (const [q, back, n] of [[r + 6, .16, 9], [r - thick - 4, .3, 7]]) for (let k = 0; k < n; k++) { const b = at - (hand < 0 ? -1 : 1) * (back + k * .075); c.fillStyle = TONES[tone][k < n / 2 ? 2 : 1]; c.fillRect(Math.round(x + Math.cos(b) * q), Math.round(y + Math.sin(b) * q * squash), k < 3 ? 2 : 1, 1); }
    if (star && left > .34) this.glint(x + Math.cos(at) * r, y + Math.sin(at) * r * squash, Math.round(2 + left * 4), TONES[tone][2]);
  },
  // The four-pointed light on an edge.
  glint(x, y, n, color = '#ffffff') {
    const c = this.ctx; x = Math.round(x); y = Math.round(y);
    c.fillStyle = color; c.fillRect(x - n, y, n * 2 + 1, 1); c.fillRect(x, y - n, 1, n * 2 + 1);
    const m = n >> 1; c.fillStyle = '#ffffff'; c.fillRect(x - m, y - 1, m * 2 + 1, 3); c.fillRect(x - 1, y - m, 3, m * 2 + 1);
  },
  // Dots along an arc, thick at the head: rings that circle, a shield that sweeps.
  trail(x, y, r, a, len, wide, tone, {hand = 1, squash = 1, gap = 0} = {}) {
    const c = this.ctx, n = Math.max(2, Math.ceil(r * Math.abs(len) / 2)), set = TONES[tone];
    for (let k = n; k >= 0; k--) {
      const q = k / n, w = Math.max(1, Math.round(wide * (1 - q))), b = a - hand * len * q;
      if (q > .45 && (k + gap) % 3 === 0 || q > .72 && k % 2) continue;
      c.fillStyle = set[q < .16 ? 3 : q < .4 ? 2 : q < .72 ? 1 : 0];
      c.fillRect(Math.round(x + Math.cos(b) * r - w / 2), Math.round(y + Math.sin(b) * r * squash - w / 2), w, w);
    }
  },
  // A straight streak that thins towards its tail (x1, y1).
  streak(x0, y0, x1, y1, wide, tone, worn = 0) {
    const c = this.ctx, d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 2)), set = TONES[tone];
    for (const [from, k] of [[0, 1], [1, .5]]) for (let q = n; q >= 0; q--) {
      const u = q / n, w = Math.max(1, Math.round(wide * k * (1 - u * .8))), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      if (worn && grain(q, wide, from) < worn * (.5 + u)) continue;
      c.fillStyle = set[from ? 3 : u < .4 ? 2 : u < .75 ? 1 : 0]; if (from && u > .6) continue;
      c.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    }
  },
  // A jump of lightning: middle points pushed aside, three layers, a fork or two.
  bolt(x0, y0, x1, y1, tone = 'dien', seed = 0, wide = 3) {
    const c = this.ctx, d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(d / 15)), nx = -(y1 - y0) / (d || 1), ny = (x1 - x0) / (d || 1), set = TONES[tone], path = [];
    for (let k = 0; k <= n; k++) { const u = k / n, off = k && k < n ? (grain(k, seed) - .5) * Math.min(26, d * .24) : 0; path.push([x0 + (x1 - x0) * u + nx * off, y0 + (y1 - y0) * u + ny * off]); }
    const line = (from, to, w, color) => { const m = Math.max(1, Math.ceil(Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1])))); c.fillStyle = color; for (let q = 0; q <= m; q++) c.fillRect(Math.round(from[0] + (to[0] - from[0]) * q / m - w / 2), Math.round(from[1] + (to[1] - from[1]) * q / m - w / 2), w, w); };
    const forks = path.slice(1, -1).filter((_, k) => grain(k, seed, 5) > .55).map((p, k) => [p, [p[0] + (grain(k, seed, 7) - .5) * 34, p[1] + (grain(k, seed, 8) - .3) * 26]]);
    for (const [w, color] of [[wide + 2, set[0]], [wide, set[2]], [1, set[3]]]) { for (let k = 0; k < n; k++) line(path[k], path[k + 1], w, color); if (w !== wide + 2) for (const [p, q] of forks) line(p, q, 1, color); }
    this.glint(x1, y1, 4, set[2]);
  },
  // Where something will come down. k: 0 just called, 1 now. sure: false while it is only being aimed.
  dial(x, y, r, k, t, tone = 'vang', {fill = '', sure = true} = {}) {
    const c = this.ctx, set = TONES[tone]; x = Math.round(x); y = Math.round(y);
    if (fill) { c.fillStyle = fill; for (let q = -r; q < r; q += 2) { const w = Math.round(Math.sqrt(r * r - (q + 1) * (q + 1)) / 2) * 2; c.fillRect(x - w, y + q, w * 2, 2); } }
    const dashes = Math.max(8, Math.round(r / 7) * 2), n = Math.ceil(TAU * r / 2), turn = this.reduced ? 0 : t * (sure ? 1.1 : .5);
    for (let q = 0; q < n; q++) { const b = q / n * TAU; if (((b + turn) / TAU * dashes % 1 + 1) % 1 > .62) continue; const X = Math.round(x + Math.cos(b) * r), Y = Math.round(y + Math.sin(b) * r); c.fillStyle = INK; c.fillRect(X - 1, Y, 3, 3); c.fillStyle = set[2]; c.fillRect(X - 1, Y - 1, 2, 2); }
    // Four hooks that close in on the middle as the blow comes down.
    const far = Math.round(r * (1 - .72 * clamp(k, 0, 1)));
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + sx * Math.round(far * .72), Y = y + sy * Math.round(far * .72); for (const [color, g] of [[INK, 1], [sure && k > .7 ? set[3] : set[2], 0]]) { c.fillStyle = color; c.fillRect(Math.min(X, X - sx * 9) - g, Y - 1 - g, 9 + g * 2, 2 + g * 2); c.fillRect(X - 1 - g, Math.min(Y, Y - sy * 9) - g, 2 + g * 2, 9 + g * 2); } }
    c.fillStyle = set[3]; c.fillRect(x - 1, y - 1, 3, 3);
  },
  // A row of dots on the way to something.
  dotted(x0, y0, x1, y1, t, color, step = 11) {
    const c = this.ctx, d = Math.hypot(x1 - x0, y1 - y0); c.fillStyle = color;
    for (let q = (this.reduced ? 0 : t * 24 % step); q < d; q += step) c.fillRect(Math.round(x0 + (x1 - x0) * q / d) - 1, Math.round(y0 + (y1 - y0) * q / d) - 1, 2, 2);
  },

  // ---- Every hero's blow. Back pass (y <= 6, behind hero's head/body) & front pass (y > 6) -------------
  _drawBladeCuts(p, tr, halfSide) {
    const E = window.Engine, c = this.ctx, body = BODY;
    if (!(tr.cut > 0 || tr.spin > 0)) return;
    const M = E?.MELEE?.[p.tankId], hand = tr.cutDir || 1, at = Number.isFinite(tr.cutA) ? tr.cutA : p.a;
    c.save();
    c.beginPath();
    // Clip cleanly at y = 6 (above ankles / below waist): upper/back arc sweeps BEHIND Song Kiếm,
    // lower/front arc sweeps IN FRONT of her boots — never covering her face, hair, or chest!
    if (halfSide === 'back') c.rect(-140, -140, 280, 146);
    else c.rect(-140, 6, 280, 140);
    c.clip();
    if (tr.spin > 0) {
      const left = tr.spin / .38, r = body + (M?.spin?.reach || 54), sweep = at + (1 - left) * TAU * 1.15;
      for (const off of [0, Math.PI]) this.cut(0, 2, sweep + off - .9, left, {r, thick: 17, half: 1.25, turn: 1, tone: 'lam'});
      for (const off of [0, Math.PI]) this.trail(0, 2, r - 20, sweep + off - .3, 1.5, 3, 'lam', {squash: .84});
    } else {
      const left = tr.cut / .25, r = body + (M?.reach || 46), half = (M?.arc || 1.05) * 1.12;
      this.cut(0, 2, at, left, {r: r - 12, thick: 6, half: half * .86, hand, tone: 'lam', star: false, wind: false});
      this.cut(0, 2, at, left, {r, thick: 17, half, hand, tone: 'lam'});
    }
    c.restore();
  },
  heroCutsBack(p, tr) {
    if (tr.cut > 0 || tr.spin > 0) this._drawBladeCuts(p, tr, 'back');
  },
  heroCuts(p, tr, t, dt) {
    const E = window.Engine, body = BODY;
    if (tr.slash > 0) {   // Lao Thủ: the long blade of the spear, red cloth in its wake
      const cut = E?.WEAPONS?.[p.tankId]?.slash, r = 15 + (cut?.reach || 44) * .84, at = Number.isFinite(tr.slashA) ? tr.slashA : p.a, o = {half: (cut?.arc || 1.1) * 1.08, hand: tr.slashDir || 1, squash: .94};
      this.cut(0, 4, at, tr.slash / .25, {...o, r: r - 11, thick: 7, tone: 'do', star: false, wind: false});
      this.cut(0, 4, at, tr.slash / .25, {...o, r, thick: 15, tone: 'thep'});
      tr.slash = Math.max(0, tr.slash - dt);
    }
    if (tr.dSlash > 0) {   // Rối Sư: a short dagger, a thread behind it
      const cut = E?.WEAPONS?.puppeteer?.slash, r = body + (cut?.reach || 26), hand = tr.dSlashDir || 1, at = tr.dSlashA ?? p.a, half = (cut?.arc || 1.05) * .94;
      this.cut(0, 1, at, tr.dSlash / .21, {r, thick: 12, half, hand, squash: .82, tone: 'tim'});
      this.trail(0, 1, r - 12, at + hand * half * (1 - 2 * tr.dSlash / .21), half * 1.2, 2, 'vang', {hand, squash: .82});
      tr.dSlash = Math.max(0, tr.dSlash - dt);
    }
    if (tr.cut > 0 || tr.spin > 0) {   // Song Kiếm: front half (y > 6) drawn over boots; back half drawn before hero!
      this._drawBladeCuts(p, tr, 'front');
      if (tr.spin > 0) tr.spin = Math.max(0, tr.spin - dt);
      else tr.cut = Math.max(0, tr.cut - dt);
    }
  },
  // Hiệp Sĩ: side cuts, and the third from above, straight down in front of him.
  knightCut(p, tr, dt) {
    const K = window.Engine?.CLEAVE, body = BODY;
    if (!(tr.kcut > 0) || !K) return;
    const at = Number.isFinite(tr.kcutA) ? tr.kcutA : p.a;
    if (tr.kcutEx) { const fx = Math.cos(at) * 20, fy = Math.sin(at) * 16, side = Math.cos(at) < -.05 ? -1 : 1; this.cut(fx * .3, fy - 6, side > 0 ? -.25 : Math.PI + .25, tr.kcut / .34, {r: 42, thick: 17, half: 1.35, hand: side, squash: 1, tone: 'vang'}); }
    else this.cut(0, 4, at, tr.kcut / .22, {r: body + K.reach * .82, thick: 14, half: K.arc * 1.02, hand: tr.kcutDir || 1, squash: .85, tone: 'vang'});
    tr.kcut = Math.max(0, tr.kcut - dt);
  },
  // Rối Sư's puppet: three threads run out, the silk blade rides their ends.
  puppetCut(m, tr, a, handY, dt) {
    const P = window.Engine?.PUPPET || {}, left = tr.pSlash / .28, t = 1 - left, hand = tr.pSlashDir || 1, at = tr.pSlashA ?? a, r = Math.round((BODY + (P.slashReach || 92)) * (.52 + .48 * Math.min(1, t * 2.2)) / 6) * 6, half = (P.slashArc || .92) * 1.02;
    if (left > .2) for (const off of [-.24, 0, .24]) { const b = at + off + hand * (t - .45) * .55; this.streak(m.x + Math.cos(b) * (r - 6), m.y - 4 + Math.sin(b) * (r - 6) * .84, m.x + Math.cos(at) * 10, handY + Math.sin(at) * 5, 2, off ? 'tim' : 'vang', t * .6); }
    this.cut(m.x, m.y - 4, at, left, {r, thick: 20, half, hand, tone: 'tim'});
    tr.pSlash = Math.max(0, tr.pSlash - dt);
  },

  // ---- On the floor and through the air -----------------------------------------------------------------
  // Hiệp Sĩ's third blow: the cut goes on alone. The floor splits under it.
  drawExcaliburs(dt) {
    const c = this.ctx;
    this.excaliburs = this.excaliburs.filter(q => (q.ttl -= dt) > 0);
    for (const q of this.excaliburs) {
      const life = q.life || .48, k = 1 - q.ttl / life, run = 1 - (1 - Math.min(1, k * 1.7)) ** 1.6, ca = Math.cos(q.a), sa = Math.sin(q.a), at = (d, s = 0) => [q.x + ca * d - sa * s, q.y + 3 + sa * d + ca * s], tip = 30 + (q.len - 40) * run;
      // The split: a thin jagged crack with a lit upper lip, side cracks, that closes from the start.
      const shut = clamp((k - .55) / .45, 0, 1), jag = d => { const n = d / 9, m = Math.floor(n), u = n - m, z = v => (grain(v, q.len) - .5) * 9 * (.4 + grain(v, 4)); return z(m) + (z(m + 1) - z(m)) * u; }, wide = d => (1 - Math.abs(d / q.len * 2 - .8) * .5) * (1 - shut) * (2.4 + grain(Math.floor(d / 9), 6) * 2.4), hot = k < .28;
      const dig = (d, s, w, lane) => { const [x, y] = at(d, s), X = Math.round(x - w / 2), Y = Math.round(y - w / 2); if (lane) { c.fillStyle = INK; c.fillRect(X, Y, w, w); if (hot && w > 2) { c.fillStyle = TONES.vang[3]; c.fillRect(X + 1, Y + 1, w - 2, w - 2); } } else { c.fillStyle = TONES.vang[hot ? 2 : 1]; c.fillRect(X, Y - 1, w, w + (hot ? 2 : 0)); } };
      for (const lane of [0, 1]) for (let d = 26; d < tip; d += 1.5) {
        if (d / q.len < shut * .8) continue;
        dig(d, jag(d), Math.max(1, Math.round(wide(d))), lane);
        const limb = Math.floor(d / 1.5); if (limb % 17 === 0 && shut < .6) { const way = grain(limb, 8) < .5 ? -1 : 1, long = 5 + grain(limb, 9) * 9; for (let z = 0; z < long; z += 1.5) dig(d + z * .8, jag(d) + way * z, 1, lane); }
      }
      // Lines of wind on both sides.
      if (k < .75) for (let s = -3; s <= 3; s++) { const from = tip - 14 - Math.abs(s) * 9, long = (54 - Math.abs(s) * 9) * (1 - k); if (from < 34 || long < 6) continue; const [x0, y0] = at(from, s * 7), [x1, y1] = at(Math.max(28, from - long), s * 6); this.streak(x0, y0, x1, y1, s % 2 ? 2 : 3, 'vang', k * .7); }
      const [x, y] = at(tip - 34);
      this.cut(x, y, q.a, clamp(1 - Math.max(0, k - .5) / .42, 0, 1) * .62, {r: 40, thick: 25, half: 1.2, squash: 1, turn: 1, tone: 'vang', star: false, wind: false});
      if (k < .42) this.glint(...at(tip + 8), Math.round(9 * (1 - k)), TONES.vang[2]);
    }
  },
  // The shield lets go of what it soaked up: bent walls of air, one behind the other; wider and farther with every shot.
  drawWaves(dt) {
    const c = this.ctx, G = window.Engine?.GUARD, body = BODY;
    this.waves = this.waves.filter(w => (w.ttl -= dt) > 0);
    if (!G) return;
    for (const w of this.waves) {
      const k = 1 - w.ttl / (w.life || .46), ease = 1 - (1 - k) ** 3, reach = body + G.range + w.n * (G.perRange || 0), cone = G.cone + w.n * (G.perCone || 0), full = w.n >= G.heartCharge, x = Math.round(w.x), y = Math.round(w.y + 4);
      for (let ring = w.n >= 5 ? 4 : full ? 3 : 2; ring >= 0; ring--) {
        const r = reach * (ease - ring * .15);
        if (r < 14) continue;
        const wide = Math.max(1, Math.round((ring ? 4 : 6 + w.n * .7) * (1 - k * .75))), n = Math.ceil(r * cone * 2 / 2);
        for (let pass = ring ? 1 : 0; pass < 2; pass++) for (let q = 0; q <= n; q++) {
          const u = q / n * 2 - 1, b = w.a + u * cone, z = Math.max(1, Math.round(wide * (1 - u * u * .7))), X = Math.round(x + Math.cos(b) * r), Y = Math.round(y + Math.sin(b) * r * .82);
          if (k > .4 && bayer(X >> 1, Y >> 1) < (k - .4) * 1.5 || ring && (q + ring * 3) % 9 > 6) continue;
          c.fillStyle = pass ? TONES.vang[ring ? Math.max(0, 3 - Math.min(2, ring)) : 3] : INK; const g = pass ? 0 : 2; c.fillRect(X - (z >> 1) - (g >> 1), Y - (z >> 1) - (g >> 1), z + g, z + g);
        }
      }
      if (k < .5) for (let s = -3; s <= 3; s++) { const b = w.a + s * cone / 3.6, far = reach * ease - 12; if (far > 34) this.streak(x + Math.cos(b) * far, y + Math.sin(b) * far * .82, x + Math.cos(b) * Math.max(20, far - 34), y + Math.sin(b) * Math.max(20, far - 34) * .82, 3, 'vang', k); }
    }
  },
  // Quick marks: where somebody left the ground or came back, a shield struck, a step through the dark.
  drawDashes(dt) {
    const c = this.ctx;
    this.dashFx = this.dashFx.filter(f => (f.ttl -= dt) > 0);
    for (const f of this.dashFx) {
      const k = 1 - f.ttl / (f.life || .28), ease = 1 - (1 - k) ** 3, tone = f.gold ? 'tim' : 'lam', set = TONES[tone];
      if (f.kind === 'boom') {
        // radial: a ring on the floor; otherwise a ring of air seen from the side, across the way.
        const rx = f.radial ? 10 + ease * 28 : 4 + ease * 9, ry = f.radial ? rx * .55 : 11 + ease * 22, n = Math.ceil(TAU * Math.max(rx, ry) / 2), w = Math.max(1, Math.round(4 * (1 - k))), ca = f.radial ? 1 : Math.cos(f.a), sa = f.radial ? 0 : Math.sin(f.a), y0 = f.y + (f.radial ? 6 : 0);
        for (let q = 0; q < n; q++) { const b = q / n * TAU, u = Math.cos(b) * rx, v = Math.sin(b) * ry; if (k > .35 && grain(q >> 1, n) < (k - .35) * 1.5) continue; c.fillStyle = set[k < .25 ? 3 : q % 5 ? 2 : 1]; c.fillRect(Math.round(f.x + u * ca - v * sa), Math.round(y0 + u * sa + v * ca), w, w); }
        if (k < .34) this.glint(f.x, y0 - (f.radial ? 2 : 0), Math.round(11 * (1 - k * 2.4)), set[2]);
      } else if (f.kind === 'reflect') {
        // Soaked up by the shield: a ring of sparks that shrinks into it, bigger the more it holds.
        const n = f.n || 1, r = (1 - k) * (12 + n * 2) + 2;
        for (let q = 0; q < 10; q++) { const b = q / 10 * TAU + k * 1.2, X = Math.round(f.x + Math.cos(b) * r), Y = Math.round(f.y + Math.sin(b) * r); c.fillStyle = INK; c.fillRect(X - 2, Y - 2, 4, 4); c.fillStyle = TONES[n >= 2 ? 'vang' : 'lam'][q % 2 ? 2 : 3]; c.fillRect(X - 1, Y - 1, 2, 2); }
        this.glint(f.x, f.y, Math.round((8 + n) * (1 - k)), TONES[n >= 2 ? 'vang' : 'lam'][2]);
      } else if (f.kind === 'leapLaunch') {
        // Lao Thủ leaves the ground: a ring of dust pushed out, a column of wind that goes up with him.
        const rx = 8 + ease * 26, ry = 3 + ease * 10;
        for (let q = 0; q < 16; q++) { if (k > .5 && grain(q, 3) < (k - .5) * 2) continue; const b = q / 16 * TAU, X = Math.round(f.x + Math.cos(b) * rx), Y = Math.round(f.y + Math.sin(b) * ry); c.fillStyle = INK; c.fillRect(X - 2, Y - 2, 4, 4); c.fillStyle = q % 4 ? q % 2 ? '#e6c48f' : '#d2463c' : '#ffffff'; c.fillRect(X - 1, Y - 1, 2, 2); }
        if (k < .5) for (const [dx, w] of [[-7, 2], [7, 2], [0, 5]]) this.streak(f.x + dx, f.y - 12 - 52 * ease, f.x + dx, f.y - 4 - 22 * ease, w, 'dong', k);
      } else if (f.kind === 'blink' || f.kind === 'possessBeam') {
        for (const [off, w] of [[-6, 2], [6, 2], [0, 5]]) { const d = Math.hypot(f.x1 - f.x0, f.y1 - f.y0) || 1, nx = -(f.y1 - f.y0) / d * off, ny = (f.x1 - f.x0) / d * off; this.streak(f.x1 + nx, f.y1 + ny, f.x0 + (f.x1 - f.x0) * k * .8 + nx, f.y0 + (f.y1 - f.y0) * k * .8 + ny, Math.max(1, Math.round(w * (1 - k))), f.kind === 'blink' ? 'lam' : 'tim', k * .8); }
      }
    }
  },
  // The way a dash went: a ribbon through the points it passed, breaking up from the back.
  drawRibbon(points) {
    const c = this.ctx;
    for (const [wide, lane] of [[13, 0], [7, 1], [2, 3]]) for (let i = 1; i < points.length; i++) {
      const p = points[i - 1], q = points[i];
      if (q.seq !== p.seq) continue;
      const f = clamp(q.ttl / (q.life || .38), 0, 1), w = Math.max(1, Math.round(wide * f)), n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 2)); c.fillStyle = TONES[q.gold ? 'tim' : 'lam'][lane];
      for (let k = 0; k <= n; k++) { const x = Math.round(p.x + (q.x - p.x) * k / n), y = Math.round(p.y - 4 + (q.y - p.y) * k / n); for (let z = -(w >> 1); z <= w >> 1; z += 2) if (bayer(x >> 1, y + z >> 1) < f * (lane === 3 ? 1.6 : 1.05)) c.fillRect(x, y + z, 2, 2); }
    }
  }
});
Arena.skillTones = TONES;
})();
