// Rơi Sang Thế Giới Khác (the opening): how the ordinary night bus and the clearing of giant mushrooms look, and the green gate at the end of
// the small dungeon. The rooms: arrive.js. The way a room is painted: explore-art.js. The bus itself is the one of bus-art.js, warm and lit.
(() => {
'use strict';
const K = ExploreArt.kit, {INK, T, TAU, rnd, two, shade, FLOORS, LOOKS, ODD, HANG, GLOW, blob, rock, bush, tuft, ramp, outdoors, border} = K, {run, windows, clip, words, halo, has, calm, WIN} = K.bus, P = Arena.prototype;

// ==== The bus ================================================================================================
// Fields under the moon, a house with a light in it now and then. go: how far the bus has come.
function night(b, x, y, w, h, go, t, seed) {
  const X = seed * 128, W = 1500, at = (u, s) => ((u * W - go * s - X) % W + W) % W - 130; for (let i = 0; i < h; i += 4) b(['#1b2550', '#24306a', '#30407e', '#435592', '#5a6ea4'][Math.min(4, i / h * 5 | 0)], x, y + i, w, Math.min(4, h - i));
  for (let j = 0; j < 9; j++) b(j % 3 ? '#aab8e8' : '#ffffff', x + rnd(j, seed) * (w - 4), y + rnd(j, seed, 2) * h * .4, 2, 2); { const u = 640 - X; if (u > -30 && u < w + 30) { blob(b, x + u, y + 14, 12, 12, '#fff4cc'); blob(b, x + u - 3, y + 11, 3, 3, '#e8d8a4'); blob(b, x + u + 4, y + 17, 2, 2, '#e8d8a4'); } }
  for (let j = 0; j < 15; j++) { const u = at(rnd(j, 1), .08); if (u > -90 && u < w + 90) blob(b, x + u, y + h * .74, 46 + rnd(j, 2) * 30, 8 + rnd(j, 3) * 8, '#2a3868'); }
  b('#22305a', x, y + h * .72, w, h * .3); for (let j = 0; j < 4; j++) b('#33457a', x, y + h * .76 + j * h * .06, w, 1);
  for (let j = 0; j < 10; j++) { const u = at(rnd(j, 5), .5), q = y + h * .62 + rnd(j, 6) * 6; if (u < -24 || u > w + 24) continue; if (j % 3) { b('#18223f', x + u - 8, q - 6, 22, 13); b('#26345e', x + u - 11, q - 9, 28, 4); b('#ffd88a', x + u - 3, q - 2, 5, 5); b('rgba(255,216,138,.3)', x + u - 8, q + 7, 16, 2); } else { b('#141d38', x + u, q - 16, 4, 24); blob(b, x + u + 2, q - 20, 13, 10, '#1a2646'); } }
  { const u = at(.5, 1.5); b('#0f1730', x + u, y, 5, h); b('#0f1730', x + u - 14, y + 8, 33, 3); }
}
ODD.canhdem = (b, v, t, c, A) => {
  const go = run(A, t, calm(A) ? 0 : 230), sign = has(A, 'quacau'), chop = has(A, 'chop'), from = A.cauAt ??= {on: false, x: 0}; if (sign && !from.on) from.x = go; from.on = sign;
  windows(b, v, c, A, (x, y, k) => {
    night(b, x, y, WIN.w, WIN.h, go, t, k);
    // The bridge: a rail along the road, and a road sign that comes by once, new and well lit.
    if (sign) { const run = calm(A) ? 330 : (go - from.x) * 1.15, u = 1090 - run - k * 128; for (let j = -1; j < 5; j++) { const q = ((j * 40 - go * 2) % 40 + 40) % 40 + j * 40; b('#8a96b8', x + q, y + WIN.h - 15, 4, 15); } b('#c4cce4', x, y + WIN.h - 17, WIN.w, 3); b('#8a96b8', x, y + WIN.h - 9, WIN.w, 2); if (u > -90 && u < WIN.w + 20) { b('#c4cce4', x + u + 10, y + 34, 4, 20); b('#c4cce4', x + u + 56, y + 34, 4, 20); b(INK, x + u - 2, y + 7, 76, 30); b('#e8f4ea', x + u, y + 9, 72, 26); b('#2f8a5a', x + u + 2, y + 11, 68, 22); words(c, 'CẦU SỐ 9', v.x + x + u + 36, v.y + y + 27, 13, '#ffffff'); } }
    b('rgba(255,226,170,.16)', x + 12, y, 7, WIN.h); b('rgba(255,226,170,.09)', x + 24, y, 3, WIN.h); if (chop) { b('rgba(255,250,224,.62)', x, y, WIN.w, WIN.h); }
  });
};
ODD.canhdem.near = -90; ODD.canhdem.pad = 1000;
ODD.kinhdem = (b, v, t, c, A) => {
  const go = A.busRun?.x || 0; clip(c, v.x - 6, v.y - 210, 20, 270, () => { for (let k = 0; k < 270; k += 6) b(['#24306a', '#2a3868', '#1b2550'][k / 6 % 3], -6, -210 + k, 20, 6); for (let j = 0; j < 8; j++) { const u = (rnd(j, 1) * 300 + go * .5) % 300; b('#3c4c80', -6, -210 + u, 20, 5); } b('rgba(255,236,170,.5)', -6, -40, 20, 40); });
  // Headlights, far too near.
  if (has(A, 'chop')) { b('#ffffff', -6, -130, 20, 150); halo(c, v, -20, -60, 620, '255,246,214', .95); halo(c, v, 0, -84, 150, '255,255,255', .9); halo(c, v, 0, -30, 150, '255,255,255', .9); }
};
ODD.kinhdem.pad = 1300; ODD.kinhdem.near = 260;
ODD.cuadem = (b, v, t, c, A) => {
  const go = A.busRun?.x || 0; b(INK, -46, -112, 92, 120); b('#8e9ca6', -44, -110, 88, 116); b('#c3ced4', -44, -110, 88, 3);
  for (const s of [-1, 1]) { const w = 37, x = s < 0 ? -38 : 38 - w; b(INK, x, -104, w, 106); b('#5a6a74', x + 1, -103, w - 2, 104); clip(c, v.x + x + 6, v.y - 96, w - 12, 60, () => night(b, x + 6, -96, w - 12, 60, go, t, 12)); b('rgba(255,226,170,.25)', x + 10, -96, 4, 60); b('#c9b25c', x + 2, -26, w - 4, 4); b('#1a2028', s < 0 ? x + w - 3 : x, -104, 3, 106); }
  b(INK, -34, -133, 68, 17); b('#f4ecd4', -32, -131, 64, 13); words(c, 'CỬA LÊN XUỐNG', v.x, v.y - 121, 7, '#7a2430');
};
ODD.cuadem.near = -88; ODD.cuadem.pad = 200;
ODD.denam = b => { b(INK, -24, -4, 48, 9); b('#ffe9b0', -22, -2, 44, 5); b('#fffbe8', -22, -2, 44, 2); }; ODD.denam.near = -60; GLOW.denam = () => 400;
LOOKS.xedem = {wall: 'xe', floor: 'xe', beam: '#5a4a4a', unlit: 1, dim: .16, tone: '44, 24, 40'};

// ==== The clearing ===========================================================================================
const CAP = [['#c8403c', '#ec6a54', '#ff9a78', '#fff2e0'], ['#2f8a92', '#4ab8b4', '#86e0cc', '#f4fff4'], ['#d8902c', '#f4b848', '#ffdc80', '#fffbe8']];
// A mushroom: x, y its foot, s how large (1: a house), tones of the cap.
function shroom(b, x, y, s, tones, seed = 0, far = '') {
  const [lo, main, hi, dot] = tones, H = 132 * s, R = 66 * s, w = 15 * s, stem = far ? [far, far, far] : ['#cbb896', '#efe2c4', '#fff8e4'];
  if (!far) { blob(b, x + 6 * s, y + 1, R * .62, 8 * s, 'rgba(24,40,30,.32)'); } for (let v = 0; v < H * .62; v += 2) { const q = w * (1 + .5 * (1 - v / H) ** 3) + Math.sin(v * .06 + seed) * s; if (!far) b(INK, x - q - 3, y - v, q * 2 + 6, 2); b(stem[1], x - q, y - v, q * 2, 2); b(stem[0], x + q * .35, y - v, q * .65, 2); if (!far) b(stem[2], x - q, y - v, Math.max(2, q * .3), 2); }
  const cy = y - H * .66; if (!far) { blob(b, x, cy + 6 * s, R + 3, 14 * s + 3, INK); } blob(b, x, cy + 6 * s, R, 14 * s, stem[0]); if (!far) for (let k = -5; k < 6; k++) b(shade('#cbb896', -.2), x + k * R * .17, cy + 4 * s, 2, 13 * s * Math.sqrt(1 - (k / 6) ** 2));
  const cap = (g, tone, dx = 0, dy = 0, k = 1) => { for (let v = 0; v < R * .78 * k + g; v += 2) { const q = (R * k + g) * Math.sqrt(Math.max(0, 1 - (v / (R * .78 * k + g)) ** 2)); b(tone, two(x + dx - q), two(cy + 4 * s + dy - v), two(q * 2), 2); } }; if (!far) cap(3, INK, 0, 2); cap(0, lo); cap(0, main, -2 * s, -5 * s, .94); if (far) return; cap(0, hi, -R * .2, -R * .26, .52);
  for (const [u, v, r] of [[-.5, .2, .13], [.06, .5, .16], [.52, .24, .12], [-.2, .12, .08], [.3, .06, .07], [-.34, .5, .08]]) { blob(b, x + u * R, cy - v * R, r * R + 1, r * R * .8 + 1, lo); blob(b, x + u * R - 1, cy - v * R - 1, r * R, r * R * .76, dot); }
}
const SKY = ['#4aa8d8', '#6cc0e0', '#94d6e6', '#bfe8e4', '#e8f4d8', '#fdf0cc'];
// The sky at noon: two pale moons, an island that floats with water running off it, blue mushrooms as high as hills.
function noon(b, x, y0, w, S) {
  const top = y0 - 126; ramp(b, x, top, w, 126, SKY, S);
  for (const [u, v, r] of [[.42, 30, 21], [.5, 52, 10]]) { const X = x + w * u, Y = top + v; blob(b, X, Y, r, r, '#d8ecf0'); blob(b, X - r * .16, Y - r * .16, r * .78, r * .78, '#f4fbf6'); for (const [a, c, q] of [[.3, .3, .2], [-.3, .36, .14], [.1, -.4, .16]]) blob(b, X + a * r, Y + c * r, q * r + 1, q * r + 1, '#c4dfe8'); }
  { const X = x + w * .25, Y = top + 44; for (let v = 0; v < 34; v += 2) b(v % 8 < 4 ? '#8a7a94' : '#9c8ca2', X - (58 - v * 1.6) + Math.sin(v) * 3, Y + v, (58 - v * 1.6) * 2, 2); blob(b, X, Y, 62, 7, '#5a9a58'); blob(b, X - 4, Y - 3, 54, 5, '#8ac868'); shroom(b, X + 22, Y - 2, .2, CAP[0]); shroom(b, X - 26, Y, .15, CAP[2]); b('#f4e8c8', X - 4, Y - 17, 12, 14); b('#a85a48', X - 7, Y - 22, 18, 6); b('#5a4048', X, Y - 11, 4, 8); for (let v = 0; v < 44; v += 4) b(v % 8 ? '#e8fbff' : '#b4e4f4', X - 43 + v * .1, Y + 3 + v, 7 - v * .06, 4); b('rgba(255,255,255,.55)', X - 50, Y + 44, 20, 4); }
  for (const [u, v, q] of [[.1, 30, 40], [.27, 20, 26], [.86, 26, 42]]) for (let k = 0; k < 4; k++) blob(b, x + w * u + (k - 1.5) * q * .6, top + v + (k % 2) * 4, q * .5, 7 + (k % 3) * 2, k % 2 ? '#ffffff' : '#f0fafa');
  for (let k = 0; k < w / 74; k++) shroom(b, x + 20 + k * 78 + rnd(k, S) * 34, y0 - 14, .3 + rnd(k, S, 1) * .16, ['#7cb8c8', '#8cc8d0', '#9cd4d8', ''], k, '#a0d0d0');
  for (let k = 0; k < w / 34; k++) blob(b, x + k * 34 + rnd(k, S, 5) * 14, y0 - 16, 30, 17 + rnd(k, S, 6) * 8, ['#5aa06a', '#4c9062', '#68ac6c'][k % 3]); for (let k = 0; k < w / 26; k++) blob(b, x + k * 26, y0 - 2, 22, 13, ['#3f7f52', '#4a8c56'][k % 2]);
}
FLOORS.conam = (c, b, x0, y0, w, h) => {
  b('#6cb45c', x0, y0, w, h); for (let k = 0; k < w * h / 2400; k++) blob(b, x0 + rnd(k, 1) * w, y0 + rnd(k, 2) * h, 28 + rnd(k, 3) * 44, 9 + rnd(k, 4) * 14, k % 3 ? '#7cc264' : '#60a656');
  // Trodden earth from the mouth of the dungeon down into the clearing.
  const px = q => x0 + 20 + T * 11.5 - q * q * 330, py = q => y0 + 4 + q * h * .66; for (const [rx, tone, dy] of [[36, '#8a7a4c', 3], [31, '#c4a86c', 0], [22, '#d4bc80', -2]]) for (let q = 0; q <= 1; q += .03) blob(b, px(q) + Math.sin(q * 14) * 5, py(q) + dy, rx * (1 - q * .55), rx * .44 * (1 - q * .4), tone);
  for (let k = 0; k < w * h / 330; k++) { const x = x0 + two(rnd(k, 5) * (w - 8)), y = y0 + two(rnd(k, 6) * (h - 8)), u = rnd(k, 7); if (u > .93) { b('#ffffff', x, y, 6, 2); b('#ffffff', x + 2, y - 2, 2, 6); b('#ffd76a', x + 2, y, 2, 2); } else if (u > .88) { b(['#ff9aa8', '#b49cf0'][k % 2], x, y, 4, 4); b('#ffe9a0', x + 1, y + 1, 2, 2); } else if (u > .5) b(u > .7 ? '#8ed072' : '#549a4e', x, y, 4 + two(rnd(k, 8) * 6), 2); else { b('#4c9048', x, y, 2, 6); b('#a0dc7c', x + 2, y - 2, 2, 6); } }
};
const green = ['#2f6a44', '#479258', '#6cb866', '#a4dc7c'], side = (b, x, y, w, h, k) => k % 3 === 1 ? shroom(b, x, y + h, .28 + rnd(k, 2) * .16, CAP[k % 3 === 1 ? (k / 3 | 0) % 3 : 0], k) : k % 5 === 3 ? rock(b, x, y, w * .8, h * .7, k, ['#6a7a80', '#8a9a9c', '#a8b8b4', '#d0dcd0']) : bush(b, x, y, w, h, k, green, k % 2 ? '#fff6ee' : '');
LOOKS.bainam = {floor: 'conam', foot: ['#4c9048', '#6cb45c', '#a0dc7c'], wild: outdoors((b, x, y0, w, S) => noon(b, x, y0, w, S), side, border(side, 38, 12)), dim: 0, tone: '40, 60, 50', unlit: 1, open: true};

// Things that stand in it.
ODD.namto = (b, v, t) => shroom(b, 0, 0, v.nho ? .84 : 1.25, CAP[v.mau || 0], v.x); ODD.namto.pad = 240;
ODD.namnho = (b, v) => { shroom(b, 12, 0, .3, CAP[v.mau || 0], v.x); shroom(b, -12, 3, .44, CAP[v.mau || 0], v.x + 2); }; ODD.namnho.pad = 90;
ODD.hoala = (b, v, t, c, A) => { const s = calm(A) ? 0 : Math.round(Math.sin(t * 1.4 + v.x) * 1.5), tone = ['#ff9aa8', '#b49cf0', '#ffd05a'][v.mau || 0]; for (const [x, h] of [[-10, 16], [0, 24], [11, 14]]) { b('#3f7f46', x, -h, 2, h); b('#5aa056', x + 2, -h * .5, 6, 3); b(INK, x - 6 + s, -h - 9, 14, 11); b(tone, x - 5 + s, -h - 8, 12, 9); b(shade(tone, .3), x - 5 + s, -h - 8, 12, 3); b('#fff6d8', x - 1 + s, -h - 5, 4, 3); } }; ODD.hoala.near = 4;
// The mouth of Hầm Đá: an arch of old stone in a green bank, steps that go down, a lamp on each side.
HANG.miengda = (b, x, y, v, f, c) => {
  for (const [u, w, h, tone] of [[0, 104, 62, '#3f7f52'], [-8, 92, 52, '#5aa05c'], [-20, 60, 34, '#7cc06a']]) blob(b, x + u, y - 40, w, h, tone); for (let k = 0; k < 16; k++) tuft(b, x - 90 + k * 12, y - 78 + Math.abs(k - 7.5) ** 2 * .9, 11 + rnd(k, 2) * 6, green);
  b(INK, x - 56, y - 98, 112, 102); b('#0c0a18', x - 34, y - 78, 68, 80); for (let k = 0; k < 5; k++) { const w = 64 - k * 7; b(['#8a8698', '#6e6a80', '#524e66', '#3a364e', '#26223a'][k], x - w / 2, y - 6 - k * 9, w, 9); b(['#b4b0c0', '#8e8aa0', '#6a6680', '#4a4662', '#322e48'][k], x - w / 2, y - 6 - k * 9, w, 2); }
  const stone = (X, Y, w, h, k) => { const t = ['#8f8b9c', '#a29eae', '#7f7b8e'][k % 3]; b(INK, X - 1, Y - 1, w + 2, h + 2); b(t, X, Y, w, h); b(shade(t, .24), X, Y, w, 3); b(shade(t, -.24), X, Y + h - 3, w, 3); }; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) stone(x + (s < 0 ? -56 : 34), y - 18 - k * 20, 22, 18, k + (s > 0 ? 1 : 0)); for (let k = 0; k < 5; k++) stone(x - 57 + k * 23, y - 102 + Math.abs(k - 2) * 4, 21, 22, k); b(INK, x - 13, y - 110, 26, 30); b('#b4b0c0', x - 11, y - 108, 22, 26); b('#dcd8e4', x - 11, y - 108, 22, 3); b('#4aa86a', x - 5, y - 101, 10, 10); b('#a0f0b0', x - 5, y - 101, 4, 4); b('#7cc06a', x - 52, y - 103, 18, 4); b('#7cc06a', x + 30, y - 101, 22, 4);
  for (const s of [-1, 1]) { const X = x + s * 69; b(INK, X - 3, y - 64, 6, 66); b('#7a5038', X - 1, y - 62, 3, 62); b(INK, X - 9, y - 84, 18, 22); b('#ffd27a', X - 7, y - 80, 14, 16); b('#fff6d8', X - 4, y - 78, 6, 10); b('#8a5c40', X - 9, y - 85, 18, 4); }
};
// The guild's own crate beside it, and what is left of a road sign that fell from the other side long ago.
ODD.ruongsung = (b, v, t, c, A) => {
  b('rgba(20,40,26,.35)', -46, -5, 96, 10); if (v.mo) { b(INK, -46, -74, 92, 30); b('#8a5c3c', -44, -72, 88, 26); b('#6d4626', -44, -52, 88, 6); b('#3a2a24', -40, -44, 80, 12); }
  b(INK, -46, -42, 92, 44); b('#a87646', -44, -40, 88, 40); b('#c9985c', -44, -40, 88, 4); for (const y of [-26, -13]) { b('#6d4626', -44, y, 88, 2); b('#bb8650', -44, y + 2, 88, 2); } for (const x of [-44, 34]) { b('#5a6672', x, -40, 10, 40); b('#8a98a4', x, -40, 3, 40); } if (!v.mo) { b(INK, -48, -56, 96, 17); b('#b8844e', -46, -54, 92, 13); b('#dba868', -46, -54, 92, 4); b('#5a6672', -44, -54, 10, 13); b('#5a6672', 34, -54, 10, 13); b('#e0b45c', -5, -46, 10, 12); b(INK, -2, -42, 4, 4); } words(c, 'HỘI THỢ SĂN', v.x, v.y - 14, 9, '#4a2c18');
}; ODD.ruongsung.near = 2; ODD.ruongsung.pad = 150;
ODD.bangcau = (b, v, t, c) => { c.save(); c.translate(v.x, v.y); c.rotate(-.16); const d = K.px(c); d('rgba(20,40,26,.3)', -46, -2, 96, 7); for (const x of [-30, 22]) { d(INK, x - 1, -30, 8, 34); d('#7a5a4a', x + 1, -28, 4, 30); } d(INK, -50, -58, 100, 38); d('#8a5a40', -48, -56, 96, 34); d('#4a7a5c', -44, -52, 88, 26); words(c, 'CẦU SỐ 9', 0, -33, 17, '#c8c4a4'); for (const [x, y, w, h] of [[-46, -54, 22, 8], [18, -30, 30, 8], [30, -56, 16, 14], [-20, -30, 14, 5], [-4, -54, 10, 4]]) { d('#a8643c', x, y, w, h); d('#7a4430', x + 2, y + h - 2, w - 4, 2); } c.restore(); for (let k = 0; k < 8; k++) tuft(b, -46 + k * 13, 4, 12 + rnd(k, 3) * 8, green); }; ODD.bangcau.near = 2; ODD.bangcau.pad = 120;
// Warm light on the bus; petals and spores in the air, all over the clearing.
const over = P.dungeonLight;
P.dungeonLight = function (s, ...a) { over.call(this, s, ...a); if (s?.tale?.x?.id !== 'xedem') return; const c = this.ctx, t = a[4];
  if (this.houseRoom === 'xe') { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255, 176, 96, .26)'; c.fillRect(0, 0, this.W, this.H); c.restore(); return; }   // lamps with yellow bulbs in them
  if (this.reduced) return; c.save(); for (let k = 0; k < 26; k++) { const x = (rnd(k, 1) * this.W + t * (10 + k % 4 * 5)) % this.W, y = (rnd(k, 2) * this.H + Math.sin(t * .8 + k) * 18 + t * (6 + k % 3 * 4)) % this.H; c.globalAlpha = .5 + .4 * Math.sin(t * 1.7 + k); c.fillStyle = ['#ffffff', '#fff0b0', '#ffc4d0'][k % 3]; const q = k % 4 ? 2 : 3; c.fillRect(Math.round(x), Math.round(y), q, q); } c.restore(); };

const burst = P.dungeonBurst;
P.dungeonBurst = function (ev) {
  if (this.s?.tale?.quest !== 'roi') return burst.call(this, ev); const {type, x, y} = ev, shake = v => { if (!this.reduced) this.shake = Math.max(this.shake, v); };
  switch (type) {
    case 'goixa': case 'xechay': case 'buocxa': case 'coixe': case 'chimhot': case 'omnhau': this.sound(type); return true;
    case 'phanhnhe': this.sound('xechay'); shake(.1); return true;
    case 'phanhxe': this.sound(type); shake(.7); return true;
    case 'vacham': this.sound(type); shake(1); return true;
    case 'congmo': this.sound('lodien'); shake(.15); return true;
  }
  return burst.call(this, ev);
};
})();
