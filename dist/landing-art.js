// Chuyến Bay 07, part 6: how the island looks seven years later, at dusk. The rules of a place one searches are explore.js,
// its rooms landing.js, the way a room is painted explore-art.js. A place under the open sky has no beams and no walls:
// behind it is what one would see from there (sea, wood, rock), at its sides stones and bushes, and where one goes out a path.
(() => {
'use strict';
const K = ExploreArt.kit, {INK, T, TAU, rnd, two, shade, stripe, once, piece, goods, flame, WALLS, FLOORS, LOOKS, HUNG, STAND, LOOSE, ODD, HANG, LIVE, GLOW, opened} = K;
Object.assign(Arena.dungeonKit.BITS, {duhoang: ['#f6eedc', '#ff8a3c', '#3f7f86'], xelam: ['#ffcf40', '#e0902c', '#4a4452']});

// ---- Shapes of whole small squares: a filled ellipse, row by row
const blob = (b, x, y, rx, ry, tone) => { for (let v = -ry + 1; v < ry; v += 2) { const w = two(rx * Math.sqrt(Math.max(0, 1 - (v / ry) ** 2))); if (w > 0) b(tone, two(x) - w, two(y + v), w * 2, 2); } };
const rock = (b, x, y, w, h, s = 0, tones = ['#4b4757', '#6c6879', '#8d899a', '#b2aebb']) => {
  blob(b, x, y, w + 3, h + 3, INK); blob(b, x, y, w, h, tones[1]); blob(b, x + w * .16, y + h * .3, w * .82, h * .68, tones[0]); blob(b, x - w * .14, y - h * .22, w * .74, h * .6, tones[1]); blob(b, x - w * .26, y - h * .42, w * .46, h * .34, tones[2]); blob(b, x - w * .34, y - h * .58, w * .2, h * .13, tones[3]);
  for (let k = 0; k < 3; k++) { let u = x - w * .3 + rnd(k, s) * w * .7, v = y - h * .1 + rnd(k, s, 2) * h * .4; for (let j = 0; j < 4; j++) { b(tones[0], two(u), two(v), 2, 4); u += rnd(j, k, s) > .5 ? 2 : -2; v += 4; } }
};
const bush = (b, x, y, w, h, s = 0, tones = ['#2f4a34', '#446a40', '#65904c', '#93b45c'], bloom = '') => {
  const lumps = Array.from({length: 5}, (_, k) => [x + (k - 2) * w * .38, y + (k % 2 ? -h * .22 : 0) + (rnd(k, s) - .5) * h * .3, w * (.36 + rnd(k, s, 1) * .12), h * (.62 + rnd(k, s, 2) * .2)]);
  for (const [u, v, p, q] of lumps) blob(b, u, v, p + 3, q + 3, INK); for (const [u, v, p, q] of lumps) blob(b, u, v, p, q, tones[0]); for (const [u, v, p, q] of lumps) { blob(b, u - 1, v - q * .16, p * .86, q * .78, tones[1]); blob(b, u - p * .16, v - q * .34, p * .6, q * .5, tones[2]); }
  for (let k = 0; k < w * h / 60; k++) { const u = two(x + (rnd(k, s, 3) - .5) * w * 1.7), v = two(y - h * .5 + rnd(k, s, 4) * h * .8), o = lumps.some(([a, c, p, q]) => ((u - a) / p) ** 2 + ((v - c) / q) ** 2 < .7); if (o) { if (bloom && k % 3 === 0) { b(bloom, u, v, 4, 4); b('#ffd76a', u, v + 2, 2, 2); } else b(tones[k % 2 ? 3 : 1], u, v, 4, 2); } }
};
const tuft = (b, x, y, h, tones = ['#6f6a34', '#a49a4c', '#d2c06a']) => { for (let k = -2; k < 3; k++) { const l = h - Math.abs(k) * 3; b(tones[(k + 2) % 3], two(x + k * 3 + Math.sign(k) * 2), two(y - l), 2, two(l)); b(tones[2], two(x + k * 4 + Math.sign(k) * 2), two(y - l), 2, 4); } };

// ---- Behind it all: the sky at seven in the evening, the sea under it
const SKY = ['#4a3f7c', '#6d4c8c', '#9a5c90', '#cc7086', '#ee9270', '#ffb872', '#ffd890'], SEA = ['#8a6f96', '#6a6496', '#4c5a8c', '#3f5084'];
function ramp(b, x, y, w, h, tones, s = 0) { for (let v = 0; v < h; v += 4) { const u = v / h * (tones.length - 1), i = Math.floor(u), f = u - i; b(tones[i], x, y + v, w, Math.min(4, h - v)); if (i + 1 < tones.length && f > .3) for (let k = v / 4 % 2 * 4 + (s ? rnd(v, s) * 8 : 0); k < w; k += f > .65 ? 8 : 16) b(tones[i + 1], x + k, y + v, f > .65 ? 6 : 6, Math.min(4, h - v)); } }
function cloud(b, x, y, w, tones = ['#7a4f86', '#d88a92', '#ffc89a']) { for (let k = 0; k < 4; k++) { const u = x + (k - 1.5) * w * .3, r = w * (.2 + rnd(k, x) * .1); blob(b, u, y - r * .5, r * 1.3, r * .7, tones[1]); blob(b, u, y - r * .16, r * 1.4, r * .44, tones[0]); blob(b, u - r * .2, y - r * .9, r * .7, r * .24, tones[2]); } }
function horizon(b, x, y0, w, S, {sun = .72, sea = 44, far = 1} = {}) {
  const top = y0 - 126, line = y0 - sea, sx = x + w * sun; ramp(b, x, top, w, line - top, SKY, S);
  blob(b, sx, line, 30, 30, '#ffe6a0'); blob(b, sx, line, 22, 22, '#fff6d0'); for (let k = 0; k < w / 190; k++) cloud(b, x + 60 + k * 190 + rnd(k, S) * 60, top + 26 + rnd(k, S, 1) * 30, 46 + rnd(k, S, 2) * 30);
  if (far) { const u = x + w * (sun > .5 ? .2 : .8); blob(b, u, line, 44, 10, '#5a4478'); b('#6d4c8c', u - 5, line - 30, 10, 26); b('#e8b0a0', u - 5, line - 30, 3, 26); b('#5a3a5a', u - 7, line - 36, 14, 8); b('#fff2b0', u - 3, line - 35, 6, 5); for (let k = 0; k < 9; k++) b(`rgba(255, 240, 170, ${.34 - k * .034})`, u + 8 + k * 9, line - 34 - k, 9, 3 + k * 1.4); }   // Mũi Gió, and its lamp
  ramp(b, x, line, w, sea + 8, SEA); b('#ffd890', x, line, w, 2);
  for (let k = 0; k < w / 5; k++) { const v = Math.floor(rnd(k, S, 5) * sea / 4) * 4, u = x + rnd(k, S, 6) * w, near = Math.abs(u - sx) < 26 + v; b(near ? k % 3 ? '#ffcf86' : '#fff0c0' : k % 4 ? '#5e6a9c' : '#9a86ac', two(u), line + v + 2, near ? 10 + v * .3 : 8, 2); }
}
// Trees behind trees, white with blossom.
function wood(b, x, y0, w, S) {
  ramp(b, x, y0 - 126, w, 126, ['#3d3a6c', '#4d4a78', '#4a5f6c', '#39544c']); for (let k = 0; k < w / 40; k++) { const u = x + k * 40 + rnd(k, S) * 20; b('#2c3a40', u, y0 - 90, 8, 90); b('#40525a', u, y0 - 90, 2, 90); }
  for (let row = 0; row < 3; row++) for (let k = 0; k < w / 44 + 1; k++) { const u = x + k * 44 + (row % 2) * 22, v = y0 - 98 + row * 26 + rnd(k, row, S) * 8; blob(b, u, v, 32, 22, ['#24393a', '#2c4a40', '#355a44'][row]); blob(b, u - 5, v - 6, 22, 13, ['#2f4a46', '#3a5e4a', '#477252'][row]); for (let j = 0; j < 5 + row * 2; j++) { const a = u - 24 + rnd(j, k, row) * 46, c = v - 14 + rnd(j, k, row + 5) * 24; b(['#a7b0c0', '#d4d8dc', '#fff6ee'][row], two(a), two(c), 4, 4); if (row) b('#e8c060', two(a) + 2, two(c) + 2, 2, 2); } }
  for (let k = 0; k < w / 30; k++) { const u = x + k * 30 + rnd(k, S, 7) * 10; b('#4a4038', u, y0 - 34, 10, 40); b('#6a5c4a', u, y0 - 34, 3, 40); } ramp(b, x, y0 - 18, w, 26, ['#2c4238', '#3c5a40', '#4c6e44']);
  // The haze from the still hangs between the trunks.
  for (let k = 0; k < w / 16; k++) { const v = y0 - 40 + rnd(k, S, 8) * 34; b(`rgba(236, 238, 246, ${.1 + rnd(k, S) * .14})`, x + rnd(k, S, 9) * w, two(v), 40 + rnd(k, 3) * 50, 4); }
}
// Rock, piled up: big ones first, the small ones into the gaps, grass hanging over the rim.
function cliff(b, x, y0, w, S) {
  const tones = [['#4e4252', '#6c5c6a', '#8c7a84', '#b0a0a4'], ['#5a4a56', '#7c6a74', '#9c8a90', '#bcaeac'], ['#463c4e', '#625466', '#80707e', '#a4949c']]; b('#352e40', x, y0 - 126, w, 134);
  for (let row = 0; row < 5; row++) for (let u = -20 + rnd(row, S) * 40, k = 0; u < w + 20; k++) { const r = 30 + rnd(k, row, S) * 34, v = y0 - 104 + row * 27 + (rnd(k, row, S + 1) - .5) * 14; rock(b, x + u, v, r, 17 + rnd(k, row, S + 2) * 8, k * 7 + row, tones[Math.floor(rnd(k, row, S + 3) * 3)]); u += r * 1.5; }
  for (let u = 0; u < w; u += 6) { const h = 8 + rnd(u, S) * 14; b(rnd(u, S, 2) > .5 ? '#7c8a48' : '#5f7440', x + u, y0 - 126, 6, h); b('#a8ae5c', x + u, y0 - 126, 6, 3); if (u % 54 === 0) for (let j = 0, n = 5 + rnd(u, S, 3) * 9; j < n; j++) { b(j % 2 ? '#54683a' : '#7c9248', x + u + Math.sin(j * .7 + u) * 4, y0 - 118 + h + j * 6, 4, 7); if (j % 3 === 1) b('#a8ae5c', x + u + Math.sin(j * .7 + u) * 4 + 4, y0 - 116 + h + j * 6, 5, 3); } }
}

// ---- What one walks on
Object.assign(FLOORS, {
  // Dry grass, sand showing through, and the ways from door to door trodden bare.
  dong(c, b, x0, y0, w, h, m, r) {
    b('#8f9450', x0, y0, w, h); for (let k = 0; k < w * h / 2600; k++) { const x = x0 + rnd(k, 1) * w, y = y0 + rnd(k, 2) * h; blob(b, x, y, 26 + rnd(k, 3) * 40, 9 + rnd(k, 4) * 14, k % 3 ? '#9ca058' : '#828a4a'); }
    ways(b, x0, y0, w, h, r, ['#a98d5c', '#c2a670', '#8a7048']);
    for (let k = 0; k < w * h / 420; k++) { const x = x0 + two(rnd(k, 5) * (w - 8)), y = y0 + two(rnd(k, 6) * (h - 8)), u = rnd(k, 7); if (u > .5) { b(u > .8 ? '#c0ba68' : '#747c42', x, y, 4 + two(rnd(k, 8) * 6), 2); } else { b('#6a7440', x, y, 2, 6); b('#c6be6c', x + 2, y - 2, 2, 6); } }
  },
  sao(c, b, x0, y0, w, h, m, r) { b('#4e6e48', x0, y0, w, h); for (let k = 0; k < w * h / 2200; k++) blob(b, x0 + rnd(k, 1) * w, y0 + rnd(k, 2) * h, 24 + rnd(k, 3) * 36, 8 + rnd(k, 4) * 12, k % 3 ? '#587a4c' : '#446242'); ways(b, x0, y0, w, h, r, ['#6e6448', '#807454', '#584e38']); for (let k = 0; k < w * h / 260; k++) { const x = x0 + two(rnd(k, 5) * (w - 6)), y = y0 + two(rnd(k, 6) * (h - 6)), u = rnd(k, 7); if (u > .56) { b('#f4eee6', x, y, 4, 2); b('#cfd0d6', x, y + 2, 4, 2); } else b(u > .3 ? '#6a8c54' : '#3c5a3c', x, y, 2, 6); } },
  cat(c, b, x0, y0, w, h, m, r) {
    b('#e0bd8c', x0, y0, w, h); for (let k = 0; k < w * h / 1500; k++) blob(b, x0 + rnd(k, 1) * w, y0 + rnd(k, 2) * h, 24 + rnd(k, 3) * 44, 4 + rnd(k, 4) * 6, k % 2 ? '#ebca9a' : '#d2ac7a'); for (let k = 0; k < w * h / 1100; k++) { const x = x0 + two(rnd(k, 5) * (w - 30)), y = y0 + two(rnd(k, 6) * (h - 6)); b('#c89f70', x, y, 16 + two(rnd(k, 7) * 14), 2); b('#f6dcb0', x + 2, y + 2, 12, 2); }
    for (let k = 0; k < w * h / 9000; k++) { const x = x0 + rnd(k, 8) * (w - 12), y = y0 + rnd(k, 9) * (h - 10), t = ['#fff4e2', '#f0a08c', '#a8c4cc'][k % 3]; b('#a8825c', x, y + 5, 9, 2); b(t, x + 1, y, 7, 5); b('#ffffff', x + 2, y + 1, 2, 2); }
  },
  // Concrete, the white line down the middle, somebody has swept it.
  bang(c, b, x0, y0, w, h) {
    b('#8b8894', x0, y0, w, h); for (let x = 0, k = 0; x < w; x += 160, k++) for (let y = 0; y < h; y += 128) { const t = shade('#8f8c98', (rnd(k, y) - .5) * .08); b(t, x0 + x + 1, y0 + y + 1, Math.min(158, w - x), Math.min(126, h - y)); b(shade(t, .1), x0 + x + 1, y0 + y + 1, Math.min(158, w - x), 2); b('#6c6976', x0 + x, y0 + y, 2, 128); }
    for (let k = 0; k < w * h / 900; k++) b(rnd(k, 1) > .5 ? '#9a97a4' : '#7f7c89', x0 + two(rnd(k, 2) * (w - 8)), y0 + two(rnd(k, 3) * (h - 4)), 6, 2); for (let x = 30; x < w - 60; x += 132) { b('#6c6976', x0 + x, y0 + h * .56 - 2, 84, 16); b('#f4f0e4', x0 + x, y0 + h * .56 - 4, 84, 14); b('#ffffff', x0 + x, y0 + h * .56 - 4, 84, 3); }
    for (let k = 0; k < 4; k++) { b('#f4f0e4', x0 + 16, y0 + 70 + k * 58, 60, 18); b('#ffffff', x0 + 16, y0 + 70 + k * 58, 60, 3); } for (const y of [30, h - 34]) { b('#f0b840', x0, y0 + y, w, 4); }
    for (let k = 0; k < 3; k++) for (let j = 0; j < 40; j++) b('rgba(60, 54, 70, .18)', x0 + 100 + k * 340 + j * 5, y0 + h * .4 + k * 24 + Math.sin(j * .1) * 5, 5, 6);
  },
  be(c, b, x0, y0, w, h) {
    b('#7f7b80', x0, y0, w, h); for (let x = 0, k = 0; x < w; x += 128, k++) for (let y = 0; y < h; y += 128) { const t = shade('#84807f', (rnd(k, y, 2) - .5) * .1), W = Math.min(126, w - x), H = Math.min(126, h - y); b(t, x0 + x + 1, y0 + y + 1, W, H); b(shade(t, .1), x0 + x + 1, y0 + y + 1, W, 2); } for (let k = 0; k < w * h / 800; k++) b(rnd(k, 1) > .5 ? '#908c8a' : '#726e72', x0 + two(rnd(k, 2) * (w - 8)), y0 + two(rnd(k, 3) * (h - 4)), 6, 2);
    for (const [u, v, a] of [[.2, .62, 40], [.5, .74, 62], [.82, .56, 34], [.62, .4, 26]]) { blob(b, x0 + w * u, y0 + h * v, a, a * .42, '#5c585e'); blob(b, x0 + w * u - 4, y0 + h * v - 3, a * .7, a * .26, '#4c484e'); blob(b, x0 + w * u - a * .3, y0 + h * v - 5, a * .2, a * .07, '#8a7ca8'); }   // oil
    b('#f0b840', x0 + w * .28, y0 + h * .36, w * .44, 5); b('#f0b840', x0 + w * .28, y0 + h * .36, 5, h * .5); b('#f0b840', x0 + w * .72 - 5, y0 + h * .36, 5, h * .5);
  },
  sat(c, b, x0, y0, w, h) { b('#5c6672', x0, y0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 32; x < w; x += 64) { b('#6a7682', x0 + x, y0 + y + 1, 62, 30); b('#7e8a96', x0 + x, y0 + y + 1, 62, 2); } for (let y = 6; y < h; y += 16) for (let x = y % 32 ? 6 : 14; x < w; x += 16) b('#838f9a', x0 + x, y0 + y, 6, 2); b('#8a3f4a', x0, y0 + h * .44, w, 34); b('#a8525c', x0, y0 + h * .44, w, 4); for (let k = 0; k < 26; k++) { const x = x0 + rnd(k, 1) * w, y = y0 + rnd(k, 2) * h; blob(b, x, y, 10 + rnd(k, 3) * 24, 4 + rnd(k, 4) * 8, k % 3 ? 'rgba(222, 188, 140, .5)' : 'rgba(122, 142, 74, .6)'); } for (let k = 0; k < w / 26; k++) tuft(b, x0 + rnd(k, 5) * w, y0 + 14 + rnd(k, 6) * (h - 20), 12, ['#5a6e3c', '#7c9448', '#a8b85c']); },
  daut(c, b, x0, y0, w, h) { b('#4c4a5e', x0, y0, w, h); for (let k = 0; k < w * h / 1500; k++) blob(b, x0 + rnd(k, 1) * w, y0 + rnd(k, 2) * h, 18 + rnd(k, 3) * 30, 7 + rnd(k, 4) * 12, ['#565468', '#444256', '#5e5c72'][k % 3]); for (const [u, v, a] of [[.42, .62, 170], [.78, .4, 70], [.16, .78, 60]]) { blob(b, x0 + w * u, y0 + h * v, a, a * .34, '#2f4a68'); blob(b, x0 + w * u - 4, y0 + h * v - 4, a * .88, a * .27, '#3c6482'); for (let k = 0; k < a / 9; k++) b(k % 3 ? '#5a90a8' : '#a8dce0', x0 + w * u - a * .7 + rnd(k, a) * a * 1.3, y0 + h * v - a * .2 + rnd(k, a, 2) * a * .36, 14, 2); } }
});
// Trodden ways from every door to the middle, wide where two of them meet.
function ways(b, x0, y0, w, h, r, [t, hi, lo]) {
  const mid = {x: x0 + w * .5, y: y0 + h * .6}; for (const pass of [0, 1]) for (const D of r.doors) { const E = D.A.room === r.id ? D.A : D.B, L = Math.hypot(E.x - mid.x, E.y - mid.y), n = L / 9; for (let k = -4; k <= n; k++) { const u = k / n, x = E.x + (mid.x - E.x) * u + Math.sin(k * .5) * 5, y = E.y + (mid.y - E.y) * u + Math.cos(k * .4) * 4; if (pass) { blob(b, x, y, 24, 12, t); if (k % 4 === 0) b(hi, two(x - 14 + rnd(k, 3) * 24), two(y - 4 + rnd(k, 4) * 8), 8, 2); if (k % 5 === 0) b(lo, two(x - 12 + rnd(k, 5) * 22), two(y - 4 + rnd(k, 6) * 9), 6, 2); } else blob(b, x, y + 2, 29, 15, lo); } }
}

Object.assign(WALLS, {
  go: () => once('tuong go', () => stripe((c, b) => { b('#6a4630', 0, 0, 128, 116); for (let y = 0; y < 116; y += 14) { const t = ['#8a5f3e', '#96683f', '#7c5538'][y / 14 % 3]; b(t, 0, y + 1, 128, 12); b(shade(t, .16), 0, y + 1, 128, 2); b(shade(t, -.24), 0, y + 11, 128, 2); const cut = 20 + rnd(y, 2) * 88; b('#4a3020', cut, y, 2, 14); for (let k = 0; k < 5; k++) b(shade(t, -.12), rnd(k, y) * 110, y + 4 + k % 3 * 2, 12 + rnd(k, y, 1) * 18, 2); b('#3a2a24', cut - 5, y + 4, 2, 2); b('#3a2a24', cut + 5, y + 4, 2, 2); } b('#4a3020', 0, 104, 128, 12); b('#a07448', 0, 104, 128, 2); })),
  ton: () => once('tuong ton', () => stripe((c, b) => { for (let x = 0; x < 128; x += 8) { const t = rnd(x >> 5, 3) > .6 ? '#a8785a' : '#8d99a4'; b(shade(t, -.26), x, 0, 3, 116); b(t, x + 3, 0, 3, 116); b(shade(t, .26), x + 5, 0, 3, 116); } for (const y of [2, 54]) { b('#3f434e', 0, y, 128, 9); b('#7c8290', 0, y, 128, 2); for (let x = 6; x < 128; x += 24) b('#c4cad4', x, y + 3, 3, 3); } for (let k = 0; k < 22; k++) { const x = rnd(k, 1) * 120, y = 12 + rnd(k, 2) * 90; b('rgba(150, 78, 44, .5)', two(x), two(y), 4, 8 + two(rnd(k, 4) * 14)); } b('#4a4650', 0, 100, 128, 16); b('#6a6670', 0, 100, 128, 3); })),
  // The cabin from inside, seven years on: the curtains are gone, sand up to the windows.
  than7: () => once('tuong than7' + (piece('thanbay').width > 2 ? 1 : 0), () => { const el = piece('thanbay'), w = el.width > 2 ? el.width : 128; return Object.assign(Arena.dungeonKit.canvas(w, 116, c => { const b = K.px(c); b('#a8b2bc', 0, 0, w, 116); if (el.width > 2) c.drawImage(el, 0, 0, w, 112, 0, 0, w, 112); b('rgba(60, 74, 66, .3)', 0, 0, w, 116); for (let k = 0; k < 60; k++) { const y = rnd(k, 2) * 112; b(rnd(k, 1) > y / 150 ? 'rgba(150, 92, 56, .32)' : 'rgba(98, 126, 66, .6)', two(rnd(k, 3) * w), two(y), 4 + two(rnd(k, 4) * 10), 2 + two(rnd(k, 5) * 3)); } })); }),
  hang: () => once('tuong hang', () => stripe((c, b) => { b('#2f2d40', 0, 0, 128, 116); for (let k = 0; k < 34; k++) { const x = rnd(k, 1) * 128, y = rnd(k, 2) * 110, t = ['#4a475e', '#565270', '#3e3b52'][k % 3]; blob(b, x, y, 16 + rnd(k, 3) * 14, 9 + rnd(k, 4) * 9, '#262436'); blob(b, x, y - 2, 14 + rnd(k, 3) * 14, 7 + rnd(k, 4) * 9, t); blob(b, x - 5, y - 6, 8, 3, shade(t, .24)); } for (let x = 0; x < 128; x += 16) { const h = 10 + rnd(x, 9) * 26; for (let j = 0; j < h; j += 2) b('#262436', x + 2 + j * .12, j, Math.max(2, 12 - j * .3), 2); } for (let k = 0; k < 10; k++) { const x = rnd(k, 6) * 120; b('#7ac8c8', two(x), 70 + two(rnd(k, 7) * 36), 2, 6); } b('#262436', 0, 106, 128, 10); }))
});

Object.assign(K, {blob, rock, bush, tuft, ramp, outdoors: (...a) => open(...a), border: (...a) => row(...a)});   // for the other places under an open sky (arrive-art.js)
// ---- A place without walls. at the back: what stands behind it; edge: what lies at its sides and in front.
function open(back, edge, front) {
  return (c, b, {r, f, x0, y0, W, H, L, door, hang}) => {
    const S = r.X0 / T + r.Y0, own = D => D.A.room === r.id ? D.A : D.B, X = x => x - r.X0 + x0, Y = y => y - r.Y0 + y0, gaps = r.doors.map(D => [D, own(D)]);
    c.save(); c.beginPath(); c.rect(x0 - 20, y0 - 126, W + 40, 134); c.clip(); back(b, x0 - 20, y0, W + 40, S, {r, X, Y, gaps, c}); c.restore();
    const moved = {...r, doors: r.doors.map(D => ({...D, A: {...D.A, x: X(D.A.x), y: Y(D.A.y)}, B: {...D.B, x: X(D.B.x), y: Y(D.B.y)}}))}; c.save(); c.beginPath(); c.rect(x0 - 20, y0, W + 40, H + 20); c.clip(); FLOORS[L.floor](c, b, x0 - 20, y0, W + 40, H + 20, L, moved); c.restore();
    // The foot of what stands behind: grass and small stones, so that no line is ruled across the picture.
    if (L.foot !== '') for (let x = -16; x < W + 16; x += 14) { const u = rnd(x, S, 4); if (gaps.some(([D, E]) => E.dir === 'n' && !D.low && Math.abs(X(E.x) - x0 - x) < 44)) continue; if (L.foot === 'da') { if (u > .82) rock(b, x0 + x, y0 + 2, 9 + rnd(x, S, 5) * 16, 6 + rnd(x, S, 6) * 7, x, ['#55485a', '#7a6a74', '#97858a', '#bcaaa8']); else if (u > .56) tuft(b, x0 + x, y0 + 7, 10 + u * 10); } else tuft(b, x0 + x + u * 10, y0 + 6, 10 + u * 12, L.foot || undefined); }
    for (const [D, E] of gaps) if (E.dir === 'n' && !D.low) { if (D.look) door(c, X(E.x), y0, D, opened(D, f, 0), 0); else {   // a gap: one sees where it goes
      const x = X(E.x); for (let k = 0; k < 44; k += 2) b(k > 34 ? '#1c1a2c' : L.path || '#a98d5c', x - 24 + k * .3, y0 - k * 1.5 + 6, 48 - k * .6, 4); for (const s of [-1, 1]) edge(b, x + s * 42, y0 - 12, 20, 22, x + s); } }
    hang();
    // Left and right
    for (const s of [-1, 1]) { const X1 = s < 0 ? x0 - 8 : x0 + W + 8, way = gaps.filter(([, E]) => E.dir === (s < 0 ? 'w' : 'e')).map(([, E]) => Y(E.y)); b(INK, s < 0 ? 0 : x0 + W + 18, y0 - 126, 44, H + 200); for (const y of way) { for (let k = 0; k < 30; k += 2) b(k < 18 ? L.path || '#a98d5c' : '#4a3c34', X1 + s * (k - 10) - 2, y - 26 + k * .4, 4, 52 - k * .8); } for (let y = y0 - 4, k = 0; y < y0 + H + 14; k++) { const w = 15 + rnd(k, S, 1) * 17; if (way.every(v => Math.abs(v - y) > 44)) edge(b, X1 + s * (10 + (rnd(k, S) - .4) * 12), y, w, w * .72 + 3, k + (s > 0 ? 1 : 5)); y += 15 + w * .62; } }
    // In front: one looks over it.
    const south = gaps.filter(([, E]) => E.dir === 's').map(([, E]) => X(E.x)); b(INK, 0, y0 + H + 18, W + 88, 44); for (const x of south) { for (let k = 0; k < 34; k += 2) b(k < 20 ? L.path || '#a98d5c' : '#4a3c34', x - 30 + k * .4, y0 + H - 4 + k, 60 - k * .8, 2); } front(b, x0, y0 + H, W, S, x => south.some(v => Math.abs(v - x) < 46));
  };
}
const stones = (b, x, y, w, h, k) => k % 4 === 2 ? bush(b, x, y, w, h, k, ['#4a5232', '#66703c', '#8a944c', '#b4b862']) : rock(b, x, y, w, h, k, k % 3 ? undefined : ['#5a4a56', '#7c6a74', '#9c8a90', '#bcaeac']), bushes = (b, x, y, w, h, k) => k % 3 ? bush(b, x, y, w, h, k) : rock(b, x, y, w * .8, h * .8, k), wooded = (b, x, y, w, h, k) => bush(b, x, y - 4, w * 1.1, h * 1.2, k, ['#22382f', '#2f5240', '#467052', '#6c9860'], '#fff6ee'), dunes = (b, x, y, w, h, k) => k % 2 ? rock(b, x, y, w * .8, h * .7, k, ['#7a6a70', '#9a8a8c', '#bcaeac', '#dcd2cc']) : (blob(b, x, y, w + 4, h * .7, '#b08a60'), blob(b, x - 2, y - 3, w, h * .55, '#d2ac7a'), tuft(b, x, y, 22), tuft(b, x - 12, y + 6, 16), tuft(b, x + 12, y + 4, 18));
const row = (draw, step = 34, dy = 12) => (b, x0, y, W, S, free) => { for (let x = x0 - 12, k = 0; x < x0 + W + 14; x += step, k++) if (!free(x)) draw(b, x + rnd(k, S, 6) * 8, y + dy + rnd(k, S, 7) * 4, step * .66, 17 + rnd(k, S, 8) * 5, k + 11); };
const surf = (b, x0, y, W) => { ramp(b, x0 - 20, y + 2, W + 40, 60, ['#6a86a8', '#4a6a98', '#3a527e']); for (let u = -20; u < W + 20; u += 8) { const v = Math.sin(u * .05) * 5 + Math.sin(u * .017) * 6; b('#d2ac7a', x0 + u, y - 14, 8, 16 + v); b('#a8825c', x0 + u, y - 2 + v, 8, 4); b('#ffffff', x0 + u, y + 2 + v, 8, 4); b('#c4e4ec', x0 + u, y + 6 + v, 8, 3); if (rnd(u, 3) > .6) b('#ffd8a0', x0 + u, y + 20 + v, 14, 2); } };
const drop = (b, x0, y, W, S, free) => { for (let u = -20; u < W + 20; u += 10) { const v = rnd(u, S) * 8; b('#6d7c42', x0 + u, y - 8, 10, 10 + v); b('#a8ae5c', x0 + u, y - 8, 10, 3); b('#4a3c50', x0 + u, y + 2 + v, 10, 50); b('#6a586c', x0 + u + 2, y + 4 + v, 4, 14); } for (let k = 0; k < W / 40; k++) tuft(b, x0 + rnd(k, S, 3) * W, y + 2, 16); };

Object.assign(LOOKS, {
  vach: {floor: 'dong', foot: 'da', wild: open((b, x, y0, w, S, {X, gaps, r}) => {
    horizon(b, x, y0, w, S, {sun: .94, far: 0}); cliff(b, x, y0, w * .84, S); for (let k = 0; k < 9; k++) rock(b, x + w * .84 + (rnd(k, 1) - .5) * 26, y0 - 112 + k * 15, 18 + k * 1.6, 11, k, ['#4a3f54', '#6a5a68', '#8a7880', '#b0a0a0']);
    // The hut on the rock: its front stands on the ledge, one goes in from here.
    for (const [D, E] of gaps) if (D.look === 'cuago') { const u = X(E.x); b(INK, u - 84, y0 - 116, 168, 122); for (let j = 0; j < 110; j += 12) { b(j % 24 ? '#8a5f3e' : '#7c5538', u - 80, y0 - 106 + j, 160, 11); b('#a87a50', u - 80, y0 - 106 + j, 160, 2); } b(INK, u - 96, y0 - 126, 192, 22); for (let j = 0; j < 186; j += 14) { b('#4a7a78', u - 93 + j, y0 - 124, 12, 17); b('#6aa49c', u - 93 + j, y0 - 124, 12, 3); } b(INK, u + 34, y0 - 84, 36, 30); b('#ffd88a', u + 37, y0 - 81, 30, 24); b('#fff2c0', u + 37, y0 - 81, 30, 6); b('#5a3c28', u + 51, y0 - 81, 3, 24); b('#5a3c28', u + 37, y0 - 70, 30, 3); }
    { const u = X(r.X0 + 7 * T); b(INK, u - 58, y0 - 126, 116, 130); b('#8a8894', u - 54, y0 - 122, 108, 126); b('#a6a4b0', u - 54, y0 - 122, 108, 5); b('#6c6a78', u - 54, y0 - 6, 108, 10); }
  }, stones, drop), dim: .16, tone: '34, 14, 58', unlit: 1},
  bai: {floor: 'dong', wild: open((b, x, y0, w, S) => horizon(b, x, y0, w, S, {sun: .8}), bushes, row(bushes)), dim: .16, tone: '34, 14, 58', unlit: 1},
  rung: {floor: 'sao', path: '#6e6448', foot: ['#3c5a3c', '#587a4c', '#8cac68'], wild: open((b, x, y0, w, S) => wood(b, x, y0, w, S), wooded, row(wooded, 40, 14)), dim: .34, tone: '16, 18, 54', unlit: 1},
  cat: {floor: 'cat', path: '#c89f70', foot: 'da', wild: open((b, x, y0, w, S, {c}) => { horizon(b, x, y0, w, S, {sun: .3, sea: 62}); for (let u = 0; u < w; u += 8) { const v = Math.sin(u * .04) * 4; b('#ffffff', x + u, y0 - 8 + v, 8, 3); b('#c4e4ec', x + u, y0 - 12 + v, 8, 3); b('#e0bd8c', x + u, y0 - 5 + v, 8, 14); } }, dunes, surf), dim: .12, tone: '40, 14, 54', unlit: 1},
  duong: {floor: 'bang', path: '#8f8c98', wild: open((b, x, y0, w, S, {X, gaps, r}) => {
    horizon(b, x, y0, w, S, {sun: .16}); const g = gaps.find(([D]) => D.look === 'cuanha'); if (!g) return; const u = X(g[1].x); b(INK, u - 250, y0 - 118, 500, 126); for (let k = -246; k < 246; k += 8) { const t = rnd(k >> 6, 5) > .55 ? '#a8785a' : '#8d99a4'; b(shade(t, -.28), u + k, y0 - 104, 3, 110); b(t, u + k + 3, y0 - 104, 3, 110); b(shade(t, .22), u + k + 5, y0 - 104, 3, 110); }
    b('#3f434e', u - 256, y0 - 122, 512, 18); b('#7c8290', u - 256, y0 - 122, 512, 4); b('#262a34', u - 256, y0 - 106, 512, 3); for (const s of [-1, 1]) { b(INK, u + s * 190 - 24, y0 - 76, 48, 34); b('#ffdc90', u + s * 190 - 20, y0 - 72, 40, 26); b('#fff4c8', u + s * 190 - 20, y0 - 72, 40, 6); b('#3f434e', u + s * 190 - 2, y0 - 72, 4, 26); }
  }, bushes, row(bushes, 36, 12)), dim: .2, tone: '30, 14, 60', unlit: 1, key: f => f.has('mocap') ? 1 : 0},
  choi: {wall: 'go', floor: 'van', van: ['#8a6242', '#96704a', '#785238'], beam: '#5a3c28', dim: .16}, khoang: {wall: 'than7', floor: 'sat', beam: '#59636e', open: true, dim: .3, tone: '26, 16, 50', unlit: 1}, hang: {wall: 'hang', floor: 'daut', beam: '#2b293a', dim: .44, tone: '8, 16, 46', unlit: 1}, ton: {wall: 'ton', floor: 'be', beam: '#4a4e5a', dim: .22, tone: '30, 16, 40'}
});

// ---- Things
Object.assign(HUNG, {cuaham: () => ['cuasat', -5], vesao: () => ['khung', 34], banve: () => ['banve07', 22]});
Object.assign(STAND, {vongsat: (q, f) => 'vongsat' + (f.has('daytha') ? 1 : 0), hangdu: q => 'hangdu' + (q.look || 0), ghe07: () => 'ghe070', lau07: () => 'lau', cayhs: q => 'cayhs' + (q.cx + q.cy) % 2, hopmo: (q, f) => 'hopmo' + (f.has('mocap') ? 1 : 0)});
Object.assign(LOOSE, {sapvang: () => ['sapvang', 0, 0], giuongxep: () => null});
// Hooks on a rail along the ceiling; nothing hangs on them any more.
HANG.mocdu = (b, x, y) => { b(INK, x - 122, y - 96, 244, 9); b('#8d97a2', x - 120, y - 94, 240, 5); b('#c8d0d8', x - 120, y - 94, 240, 2); for (let k = 0; k < 10; k++) { const u = x - 112 + k * 24; b(INK, u, y - 88, 8, 20); b('#d8a23c', u + 2, y - 88, 4, 12); b('#d8a23c', u + 2, y - 76, 8, 4); b('#f2cf72', u + 2, y - 88, 2, 12); b('#b0384a', u + 1, y - 70, 6, 14 + k % 3 * 4); } };
// The wall he put up, gone again: the hall behind it, and the sun on the floor.
HANG.tuongdo = (b, x, y, v, f, c) => { b('#f7d98a', x - 34, y - 98, 68, 100); b('#ffefb8', x - 26, y - 90, 52, 84); b('#fff8dc', x - 14, y - 82, 28, 70); b('#c8935a', x - 34, y - 26, 68, 28); b('#e6b878', x - 26, y - 24, 52, 24); for (let k = 0; k < 24; k++) { const s = k % 2 ? 1 : -1, v = y - 102 + (k >> 1) * 9, w = 10 + rnd(k, 3) * 14; b(INK, s > 0 ? x + 38 - w : x - 38, v - 1, w, 10); b(rnd(k, 4) > .5 ? '#9a5544' : '#7c4236', s > 0 ? x + 39 - w : x - 38, v, w - 1, 8); b('#b87060', s > 0 ? x + 39 - w : x - 38, v, w - 1, 2); } for (let k = 0; k < 7; k++) { const w = 9 + rnd(k, 5) * 5, h = 6 + rnd(k, 6) * 12; b(INK, x - 37 + k * 11, y - 106, w + 2, h + 1); b(k % 2 ? '#9a5544' : '#7c4236', x - 36 + k * 11, y - 105, w, h - 1); } for (let k = 0; k < 6; k++) b(`rgba(255, 224, 140, ${.3 - k * .045})`, x - 38 - k * 6, y + k * 14, 76 + k * 12, 14); for (let k = 0; k < 11; k++) { const u = x - 52 + rnd(k, 8) * 104, w = 7 + rnd(k, 9) * 8, z = y + 2 + rnd(k, 10) * 22; b('rgba(16, 10, 24, .35)', u - 1, z + 5, w + 3, 4); b(INK, u - 1, z - 1, w + 2, 8); b(k % 3 ? '#9a5544' : '#b87060', u, z, w, 6); b('#c98a78', u, z, w, 2); } };
HANG.cuaphong = (b, x, y, v, f, c) => K.door(c, x, y, {look: v.look}, !!v.open, 0);   // a door one does not go through, shut or standing open
HANG.giayghim = (b, x, y) => { b('rgba(20, 16, 34, .35)', x - 17, y - 62, 38, 48); b(INK, x - 20, y - 66, 38, 48); b('#f0e2bc', x - 18, y - 64, 34, 44); b('#cdb98c', x - 18, y - 24, 34, 4); for (let k = 0; k < 6; k++) b(k === 4 ? '#a83a3a' : '#5a4a58', x - 13, y - 57 + k * 6, 14 + rnd(k, 4) * 12, 2); b('#d8483c', x - 3, y - 68, 6, 6); b('#ff9a7a', x - 3, y - 68, 3, 3); };
const flat = (draw, near = -60) => Object.assign(draw, {near});
Object.assign(ODD, {
  saodung: flat(() => {}), vachson: flat(() => {}),
  // His boots: the same way out and back, two and a half thousand times.
  ungmon: flat((b, v) => { for (let k = 0; k < 26; k++) { const x = -190 + k * 17, y = Math.sin(k * .32) * 14 + (k % 2 ? 7 : -5); blob(b, x, y, 6, 4, 'rgba(82, 66, 36, .62)'); blob(b, x + 10, y, 3, 3, 'rgba(82, 66, 36, .62)'); b('rgba(206, 198, 120, .5)', x - 4, y + 4, 12, 2); } }),
  vetkeo: flat(b => { for (const d of [-16, 14]) for (let k = 0; k < 44; k++) { const x = -150 + k * 9; b('#7a6240', x, d + Math.sin(k * .16) * 5, 10, 8); b('#c2a670', x, d + 8 + Math.sin(k * .16) * 5, 10, 2); } for (let k = 0; k < 9; k++) b('#5c4a34', -140 + k * 42, -4 + (k % 2) * 6, 6, 4); }),
  duoiden: flat(b => { blob(b, 0, 0, 44, 20, 'rgba(60, 44, 40, .5)'); blob(b, 0, 0, 26, 11, '#3a2f34'); for (const [x, y, w] of [[-18, -6, 26], [-6, 2, 24], [-22, 6, 20]]) { b(INK, x - 1, y - 1, w + 2, 8); b('#5a4438', x, y, w, 6); b('#8a6a52', x, y, w, 2); b('#c8643c', x + w - 6, y + 2, 4, 3); } for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; blob(b, Math.cos(a) * 104, Math.sin(a) * 44, 11, 5, '#c69c6c'); } }),
  namsan: flat((b, v, t, c) => { b(INK, -34, -22, 68, 40); b('#7e8a96', -32, -20, 64, 34); b('#a2aeb8', -32, -20, 64, 3); b('#59636e', -32, 10, 64, 4); for (const [x, y] of [[-28, -16], [24, -16], [-28, 6], [24, 6]]) b('#d8dee4', x, y, 4, 4); b('#1b1826', -10, 12, 26, 4); }),
  chaitrua: flat(b => { b(INK, -14, -10, 32, 14); b('#4f9a7c', -12, -8, 20, 10); b('#a4dcc0', -12, -8, 20, 3); b('#4f9a7c', 8, -5, 8, 5); b('#c89a5c', 14, -5, 4, 5); b('#f4ead0', -7, -4, 9, 4); }, -20),
  mausap2: flat(b => { blob(b, 0, 0, 26, 8, '#c8962c'); blob(b, -3, -2, 20, 5, '#f0c450'); b('#fff0a8', -12, -4, 8, 2); b('#f0c450', 24, 4, 8, 4); }),
  choi07: Object.assign(b => { b(INK, -3, -78, 9, 70); b('#a87a4c', -1, -76, 5, 68); b('#d0a06a', -1, -76, 2, 68); b(INK, -14, -16, 30, 18); for (let k = 0; k < 7; k++) b(k % 2 ? '#d2b05c' : '#a88438', -12 + k * 4, -14, 4, 12 + k % 3); b('#8a3f3a', -12, -14, 26, 4); }),
  denduong: Object.assign((b, v, t, c, A) => { const on = ExploreArt.houseOf(A.s) && (A.s.tale.x.f || '').includes('mocap'); b(INK, -14, -20, 28, 20); b('#d8a23c', -12, -18, 24, 14); b('#f2cf72', -12, -18, 24, 3); b('#4a4652', -12, -6, 24, 4); b(INK, -10, -36, 20, 18); b(on ? '#fff6c0' : '#6a7684', -8, -34, 16, 14); b(on ? '#ffffff' : '#94a0ac', -8, -34, 6, 6); if (on) halo(c, v.x, v.y - 28, 70, '255, 226, 140', .5); }, {pad: 200}),
  bosac: Object.assign((b, v, t, c, A) => { const f = A.s.tale.x.f || '', on = f.includes('acvao') && !f.includes('i_acquysac') && !f.includes('mocap'); b(INK, -28, -74, 56, 74); b('#4f7a6c', -25, -71, 50, 66); b('#6f9c8a', -25, -71, 50, 4); b('#38584f', -25, -12, 50, 7); b(INK, -18, -64, 36, 22); b('#f6ecd0', -16, -62, 32, 18); const k = on ? Math.sin(t * .7) * 3 + 4 : -9; b('#c0402e', k, -60, 3, 13); b('#3a2a24', -16, -46, 32, 2); b(on ? '#8ef06a' : '#5a4a44', 12, -36, 7, 7); for (const [x, q] of [[-18, '#d8584a'], [-6, '#3a6ad8']]) { b(INK, x, -36, 9, 9); b(q, x + 2, -34, 5, 5); for (let j = 0; j < 5; j++) b(q, x + 3 + Math.sin(j) * 2, -28 + j * 5, 3, 5); } if (on) { b(INK, -20, -10, 34, 18); b('#4a9a62', -18, -8, 30, 14); b('#f6ecd0', -10, -5, 14, 7); } }),
  tuthuoc: Object.assign((b, v, t, c, A) => { const o = (A.s.tale.x.f || '').includes('u_binh'); b(INK, -24, -84, 48, 84); b('#c8443c', -21, -81, 42, 76); b('#ec7a62', -21, -81, 42, 4); b('#8a2c30', -21, -12, 42, 7); if (o) { b('#2a1a24', -16, -74, 32, 58); b('#c8443c', 16, -78, 10, 66); } else { b('#fff4e2', -5, -64, 10, 30); b('#fff4e2', -15, -54, 30, 10); b('#f2cf72', 13, -36, 5, 9); } })
});
Object.assign(GLOW, {noinau: (q, f) => f.has('hethoa') ? 0 : 210, bandai: () => 150, sapvang: () => 60, may07: () => 330, bangdung: () => 170, banve: () => 120, hopmo: (q, f) => f.has('mocap') ? 170 : 0, denduong: (q, f) => f.has('mocap') ? 220 : 0, thuyenve: () => 210, mausap2: () => 80, mayghi: (q, f) => f.has('acvao') ? 120 : 0, saodung: () => 170, vesao: () => 90});
const halo = (c, x, y, R, tone, a) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 2, x, y, R); g.addColorStop(0, `rgba(${tone}, ${a})`); g.addColorStop(1, `rgba(${tone}, 0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); c.restore(); };
Object.assign(LIVE, {
  noinau(A, c, b, q, v, f, t, puff) { if (f.has('hethoa')) return; flame(c, q.x - 22, q.y - 6, t, .5); puff(18, -96, 5, '#f4f0ff', 60); puff(-28, -112, 4, '#ffffff', 44); },
  mayghi(A, c, b, q, v, f, t) { const on = f.has('acvao'); for (const d of [-17, 17]) { c.save(); c.translate(Math.round(q.x + d), q.y - 61); c.rotate(on ? Math.round(t * 2.4 / (TAU / 24)) * (TAU / 24) : .4); goods(c, 'cuonbang', 0, 0, 14, 14); c.restore(); } if (on) b(Math.sin(t * 6) > 0 ? '#ff5a4a' : '#7a2a24', 30, -76, 4, 4); },
  onggio(A, c, b, q, v, f, t) {}, bandai(A, c, b, q, v, f, t) { b(Math.sin(t * 3) > 0 ? '#ffe27a' : '#d8a23c', -58, -92, 4, 4); },
  may07(A, c, b, q, v, f, t) { halo(c, q.x, q.y - 200, 190, '255, 214, 130', .16); }, hopmo(A, c, b, q, v, f, t) { if (f.has('mocap')) b(Math.sin(t * 8) > 0 ? '#8ef06a' : '#3a7a3a', -4, -34, 8, 8); },
  // Seat 9: a big one and a small one before a wheel, in wax.
  ghe07(A, c, b, q) { if (q.id !== 'ghe9t') return; for (const [x, y, w, h, z] of [[-24, -62, 3, 14, '#ffcf40'], [-28, -58, 11, 3, '#ffcf40'], [-15, -54, 3, 9, '#ff8ab0'], [-18, -51, 9, 3, '#ff8ab0'], [-27, -46, 18, 3, '#8df2ff'], [-24, -70, 5, 5, '#ffcf40'], [-16, -60, 5, 5, '#ff8ab0']]) b(z, x, y, w, h); }
});

// Petals in the wood, gulls and dust over the shore: what makes a painted picture a place.
const old = Arena.prototype.dungeonLight; Arena.prototype.dungeonLight = function (s, target, Z, camX, camY, t, dt) {
  old.call(this, s, target, Z, camX, camY, t, dt); const r = ExploreArt.own(this, s), L = r && LOOKS[r.look]; if (!L?.wild || this.reduced) return; const c = this.ctx;
  if (r.look === 'rung') { for (let n = 0; n < 34; n++) { const u = (rnd(n, 1) * this.W + t * (10 + rnd(n, 2) * 14) + Math.sin(t + n) * 20) % this.W, v = (rnd(n, 3) * this.H + t * (14 + rnd(n, 4) * 16)) % this.H; c.globalAlpha = .75; c.fillStyle = n % 3 ? '#fff6ee' : '#e4d8e4'; c.fillRect(two(u), two(v), 4, 3); } c.globalAlpha = 1; if (!(s.tale.x.f || '').split(',').includes('hethoa')) for (let n = 0; n < 5; n++) { const u = ((rnd(n, 7) * 1.4 * this.W + t * 12 * (n % 2 ? 1 : -1)) % (this.W * 1.4) + this.W * 1.4) % (this.W * 1.4) - this.W * .2, v = this.H * (.3 + n * .14), g = c.createRadialGradient(u, v, 10, u, v, this.W * .24); g.addColorStop(0, 'rgba(240, 240, 250, .17)'); g.addColorStop(1, 'rgba(240, 240, 250, 0)'); c.fillStyle = g; c.fillRect(0, 0, this.W, this.H); } }
  else { c.fillStyle = 'rgba(255, 220, 160, .5)'; for (let n = 0; n < 14; n++) { const u = (rnd(n, 1) * this.W + t * (16 + rnd(n, 2) * 22)) % this.W, v = rnd(n, 3) * this.H + Math.sin(t * .8 + n) * 14; c.globalAlpha = .2 + .3 * Math.abs(Math.sin(t * .6 + n)); c.fillRect(two(u), two(v), 3, 2); } c.globalAlpha = 1; }
};
})();
