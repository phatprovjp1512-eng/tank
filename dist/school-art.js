// Hầm Nhập Môn (the opening): how the rented room, the fall, the dungeon with its lamps, the stop outside and the road in the mist look, and Thạch
// Môn, the last door, who is somebody. What happens there: school.js. The way a room is painted: explore-art.js. The card with the keys is at the end.
(() => {
'use strict';
const K = ExploreArt.kit, {INK, T, TAU, rnd, two, px, shade, stripe, once, canvas, boxAt, flame, WALLS, FLOORS, LOOKS, ODD, HANG, GLOW, blob} = K, {clip, words, halo, has, calm} = K.bus, P = Arena.prototype;
const {MOBS, ACT} = Dungeon, {BITS} = Arena.dungeonKit, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u);
// A box with a rim: light on top, dark below. t: [dark, main, light].
const slab = (b, x, y, w, h, [lo, mid, hi], rim = 2) => { b(INK, x - rim, y - rim, w + rim * 2, h + rim * 2); b(mid, x, y, w, h); b(hi, x, y, w, Math.min(3, h / 3)); b(lo, x, y + h - Math.min(4, h / 3), w, Math.min(4, h / 3)); };
const lump = (b, x, y, rx, ry, [lo, mid, hi], rim = 2) => { blob(b, x, y, rx + rim, ry + rim, INK); blob(b, x, y, rx, ry, lo); blob(b, x - rx * .08, y - ry * .14, rx * .88, ry * .84, mid); blob(b, x - rx * .24, y - ry * .42, rx * .46, ry * .34, hi); };
// A stroke of square dots from one point to another: what is thin and crooked.
const line = (b, x, y, X, Y, w, tone) => { const n = Math.max(1, Math.ceil(Math.hypot(X - x, Y - y) / Math.max(1, w * .6))); for (let k = 0; k <= n; k++) b(tone, x + (X - x) * k / n - w / 2, y + (Y - y) * k / n - w / 2, w, w); };
const rod = (b, x, y, X, Y, w, [lo, mid, hi]) => { line(b, x, y, X, Y, w + 4, INK); line(b, x, y, X, Y, w, mid); if (w > 3) line(b, x - 1, y - 1, X - 1, Y - 1, Math.max(1, w * .34), hi); };
const WOOD = ['#6b4528', '#96643a', '#c08a52'], PALE = ['#8f6a40', '#c0935c', '#e4bf86'], STEEL = ['#5c6678', '#98a4b4', '#dfe6ee'], BRASS = ['#8a5c1c', '#d39a34', '#ffdc7c'], RED = ['#8a2a30', '#c8464a', '#f0807a'], GREEN = ['#25603c', '#3f9458', '#7fcf84'];

// ==== The rented room ========================================================================================
// Mint plaster above, white tiles below, as in every second room for rent in the city.
WALLS.tro = () => once('tuong tro', () => stripe((c, b) => {
  b('#a9d6c2', 0, 0, 128, 116); for (let k = 0; k < 70; k++) b(rnd(k, 1) > .5 ? '#b8e0ce' : '#9ccbb6', two(rnd(k, 2) * 126), 10 + two(rnd(k, 3) * 50), 4 + two(rnd(k, 4) * 12), 2); b('#86b8a2', 0, 0, 128, 8);
  for (const [x, y, w, h] of [[20, 16, 26, 12], [88, 34, 18, 9]]) { blob(b, x + w / 2, y + h / 2, w / 2, h / 2, '#97c4b0'); }   // where the damp comes through
  for (let y = 64; y < 116; y += 16) for (let x = 0; x < 128; x += 16) { const u = rnd(x, y, 3); b('#b9b7a8', x, y, 16, 16); b(u > .8 ? '#f3efe2' : '#fbf8ee', x + 1, y + 1, 14, 14); b('#ffffff', x + 1, y + 1, 14, 2); b('#dcd8c8', x + 1, y + 13, 14, 2); }
  b('#4f8f86', 0, 60, 128, 5); b('#7cbcae', 0, 60, 128, 2); b('#8a7a68', 0, 110, 128, 6);
}));
// Cement tiles with a pattern that four of them make together.
FLOORS.gachbong = (c, b, x0, y0, w, h) => {
  const one = once('gach bong', () => canvas(64, 64, g => { const d = px(g); d('#e9dcc0', 0, 0, 64, 64); for (let k = 0; k < 40; k++) d(rnd(k, 1) > .5 ? '#f2e8d0' : '#dfd0b0', two(rnd(k, 2) * 60), two(rnd(k, 3) * 60), 4, 2);
    for (const [x, y] of [[0, 0], [64, 0], [0, 64], [64, 64]]) { blob(d, x, y, 21, 21, '#8fb8a8'); blob(d, x, y, 15, 15, '#e9dcc0'); blob(d, x, y, 9, 9, '#c98a62'); }
    for (let k = 0; k < 14; k += 2) { d('#8fb8a8', 32 - k, 18 + k, k * 2, 2); d('#8fb8a8', 32 - k, 46 - k, k * 2, 2); } for (let k = 0; k < 8; k += 2) { d('#c98a62', 32 - k, 24 + k, k * 2, 2); d('#c98a62', 32 - k, 40 - k, k * 2, 2); } for (const v of [0, 32]) { d('rgba(120, 92, 60, .3)', v, 0, 1, 64); d('rgba(120, 92, 60, .3)', 0, v, 64, 1); } }));
  for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) c.drawImage(one, x0 + x, y0 + y); b('rgba(90, 60, 40, .14)', x0, y0 + h - 40, w, 40); b('rgba(255, 246, 214, .16)', x0 + w * .24, y0 + h * .3, w * .54, h * .5);
};
LOOKS.nhatro = {wall: 'tro', floor: 'gachbong', beam: '#6f5a4a', unlit: 1, dim: .06, tone: '18, 22, 54'};

HANG.cuatro = (b, x, y, v, f, c) => {
  slab(b, x - 34, y - 100, 68, 102, ['#5b7f8c', '#8fb6bd', '#c4e0de'], 3); b(INK, x - 27, y - 94, 54, 96); b('#8a5634', x - 25, y - 92, 50, 94); b('#b27a4a', x - 25, y - 92, 50, 4); for (const [X, Y, w, h] of [[-19, -84, 38, 32], [-19, -44, 38, 36]]) { b('#5f3820', x + X, y + Y, w, h); b('#a06a40', x + X + 3, y + Y + 3, w - 6, h - 6); b('#c08856', x + X + 3, y + Y + 3, w - 6, 2); } b(INK, x + 13, y - 52, 9, 12); b('#e0b45c', x + 14, y - 51, 7, 10); b('#5a3a20', x + 16, y - 46, 3, 3); b('#d8d4c4', x + 11, y - 64, 12, 4); b(INK, x + 11, y - 60, 12, 1);
  // Two raincoats on their nail, still dripping.
  for (const [X, t] of [[-50, ['#b89a2a', '#f0cc48', '#fff0a0']], [48, ['#3f6ea8', '#6aa0d8', '#b0d4f4']]]) { b(INK, x + X - 3, y - 88, 8, 6); b('#d8d4c4', x + X - 2, y - 87, 6, 4); for (let k = 0; k < 40; k += 2) { const w = 12 + k * .22; b(INK, x + X - w / 2 - 1, y - 82 + k, w + 4, 2); b(t[1], x + X - w / 2 + 1, y - 82 + k, w, 2); b(t[0], x + X + w * .2, y - 82 + k, w * .3, 2); b(t[2], x + X - w / 2 + 1, y - 82 + k, 3, 2); } b(INK, x + X - 9, y - 42, 21, 2); }
};
// Father and mother in front of their stall, and two rows of balloons on the board behind them.
HANG.anhquay = (b, x, y) => {
  slab(b, x - 27, y - 94, 54, 42, ['#7a4a26', '#b8783e', '#e8b06a'], 2); b('#fff4d6', x - 23, y - 90, 46, 34); b('#5f9ac0', x - 21, y - 88, 42, 30); b('#3f6f9a', x - 21, y - 66, 42, 8); for (let k = 0; k < 5; k++) b(k % 2 ? '#fff6e0' : '#d8463e', x - 20 + k * 8, y - 88, 8, 5); for (let k = 0; k < 5; k++) for (let j = 0; j < 2; j++) blob(b, x - 16 + k * 8, y - 78 + j * 7, 3, 3, ['#ff7a6a', '#ffd84a', '#7fe08a', '#ff9ad0', '#8ac8ff'][(k + j * 2) % 5]);
  for (const [X, t, h] of [[-8, '#c8403c', 13], [8, '#3f9458', 12]]) { blob(b, x + X, y - 58 - h, 4, 4, '#f4c8a0'); b('#2a1c20', x + X - 4, y - 63 - h, 8, 4); b(t, x + X - 5, y - 55 - h, 10, h - 3); } b('#c98a4a', x - 21, y - 61, 42, 4);
  // On the white below it a line in a hand that leans: the one to look for on the walls down there.
  for (let k = 0; k < 13; k++) if (k !== 4 && k !== 8) b('#6a4a5a', x - 20 + k * 3 + (k % 2), y - 55 - (k % 3 === 0 ? 1 : 0), 2, 1);
};
HANG.cuamua = (b, x, y, v, f, c) => {
  slab(b, x - 40, y - 98, 80, 66, ['#6b8f86', '#a9c8bc', '#d8ece0'], 3); b(INK, x - 34, y - 92, 68, 54); for (let k = 0; k < 54; k += 6) b(['#1c2750', '#21305e', '#283a6c', '#304678'][Math.min(3, k / 14 | 0)], x - 32, y - 90 + k, 64, 6);
  for (const [X, w, h] of [[-32, 16, 22], [-14, 20, 32], [8, 12, 18], [21, 11, 27]]) { b('#141c3a', x + X, y - 38 - h, w, h - 2); for (let k = 0; k < 6; k++) if (rnd(k, X, 2) > .45) b(['#ffd88a', '#ffb45a', '#a8d8ff'][k % 3], x + X + 3 + k % 2 * 6, y - 34 - h + (k >> 1) * 7, 4, 4); } b('#e85a7a', x - 12, y - 66, 16, 5); b('#ffd0dc', x - 10, y - 65, 12, 2);
  b('#c6d6d0', x - 42, y - 34, 84, 6); b('#8aa8a0', x - 42, y - 29, 84, 3); b(INK, x - 43, y - 26, 86, 2);
};
// A month on one page, days torn off by crosses, one ring of red ink.
HANG.lichtuong = (b, x, y) => {
  slab(b, x - 20, y - 98, 40, 60, ['#c9bfa4', '#fff8e6', '#ffffff'], 2); b('#c8403c', x - 20, y - 98, 40, 20); b('#e86a5a', x - 20, y - 98, 40, 4); blob(b, x - 8, y - 86, 6, 5, '#ffcf5a'); b('#7a2028', x + 2, y - 92, 14, 3); b('#7a2028', x + 2, y - 86, 10, 3); for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const n = r * 7 + k; b(n < 23 ? '#c8b89a' : k === 6 ? '#e0584a' : '#6a5a5a', x - 17 + k * 5, y - 74 + r * 7, 3, 3); }
  const X = x - 17 + 5 + 1, Y = y - 74 + 21 + 7 + 1; for (let a = 0; a < 16; a++) b('#e02a30', X + Math.cos(a / 16 * TAU) * 5 - 1, Y + Math.sin(a / 16 * TAU) * 5 - 1, 2, 2); b('#8a6a48', x - 1, y - 104, 2, 7);
};
// Two beds, one above the other, a steel frame, a ladder; the blankets folded.
ODD.giuongtro = (b, v) => {
  const post = ['#3f6a86', '#5f94b4', '#a4cee0'], bed = (y, t, stripeTone) => { b(INK, -58, y - 20, 116, 24); b('#f4f0e4', -56, y - 18, 112, 12); b('#ffffff', -56, y - 18, 112, 3); b(t[1], -56, y - 8, 112, 6); b(post[1], -56, y - 2, 112, 4); b(post[0], -56, y + 1, 112, 1); slab(b, -52, y - 28, 26, 12, ['#c8ccd8', '#f4f6fa', '#ffffff']); slab(b, 12, y - 30, 38, 14, t); b(t[0], 12, y - 23, 38, 2); for (let k = 0; k < 4; k++) b(stripeTone, 18 + k * 9, y - 29, 3, 5); };
  b('rgba(8, 6, 16, .34)', -60, -6, 126, 12); b('#4a6470', -54, -50, 108, 42); b('#3a505c', -54, -22, 108, 14);
  slab(b, -48, -24, 34, 18, ['#6d5240', '#a07a56', '#cda678']); b('#6d5240', -38, -18, 14, 3); slab(b, 16, -20, 30, 14, ['#4a5a78', '#7088ac', '#a8bcd8']);   // a suitcase and a box under it
  bed(-38, ['#a83a3a', '#d8605a', '#ff9a88'], '#ffd8b8'); b('#6fa0a8', -54, -96, 108, 32); b('#5c8a94', -54, -72, 108, 8); bed(-98, ['#2f7a52', '#54a872', '#96dca0'], '#e4ffd8');
  for (const x of [-60, 54]) { b(INK, x - 2, -134, 10, 136); b(post[1], x, -132, 6, 132); b(post[2], x, -132, 2, 132); b(post[0], x + 4, -132, 2, 132); } for (const x of [24, 42]) { b(INK, x - 1, -116, 6, 110); b(post[2], x, -115, 4, 108); } for (let k = 0; k < 6; k++) { b(INK, 26, -104 + k * 17, 18, 6); b(post[1], 27, -103 + k * 17, 16, 4); b(post[2], 27, -103 + k * 17, 16, 1); } b(INK, -58, -122, 74, 6); b(post[1], -56, -121, 72, 4); b(post[2], -56, -121, 72, 1);
}; ODD.giuongtro.near = -8; ODD.giuongtro.pad = 210;
ODD.capsach = b => { b('rgba(8, 6, 16, .3)', -14, -3, 32, 6); slab(b, -13, -30, 26, 28, GREEN); b(INK, -7, -36, 14, 6); b('#7fcf84', -5, -34, 10, 3); slab(b, -9, -16, 18, 12, ['#25603c', '#54a872', '#9ce0a0'], 1); b('#ffe08a', -2, -12, 4, 4); b('#e0584a', 6, -34, 5, 7); };
// The kitchen: a tiled counter, one gas ring, a rack of bowls. nau: the pot is on the fire.
ODD.bepnho = (b, v, t, c, A) => {
  const q = calm(A), at = q ? 0 : t; b('rgba(8, 6, 16, .3)', -62, -4, 128, 9); b(INK, -62, -54, 124, 54); b('#e8e2d0', -60, -38, 120, 36); for (let x = -60; x < 60; x += 15) for (let y = -38; y < -4; y += 12) { b('#c2bca8', x, y, 15, 12); b((x + y) % 2 ? '#fbf8ee' : '#f2eede', x + 1, y + 1, 13, 10); } b('#7a4a30', 12, -34, 42, 30); b('#a86c46', 14, -32, 18, 26); b('#a86c46', 34, -32, 18, 26); b('#ffdc7c', 29, -20, 3, 6); b('#ffdc7c', 34, -20, 3, 6);
  slab(b, -60, -52, 120, 14, ['#8a949e', '#c4ccd4', '#f0f4f8'], 0); b(INK, -60, -39, 120, 2);
  // Bowls to dry, a bottle of fish sauce, chopsticks in a tin.
  for (let k = 0; k < 3; k++) { b(INK, 20 + k * 11, -66, 12, 14); b(['#fff8ea', '#e8f0ff', '#fff8ea'][k], 21 + k * 11, -65, 10, 12); b('#5a8ac0', 21 + k * 11, -61, 10, 2); } b(INK, 6, -78, 10, 28); b('#8a4a1c', 7, -70, 8, 18); b('#e0584a', 7, -77, 8, 7); b('#ffd88a', 8, -64, 6, 7); b(INK, -8, -66, 11, 15); b('#5fb0c8', -7, -65, 9, 13); for (const x of [-6, -3, 0]) b('#d8a860', x, -78, 2, 14);
  b(INK, -54, -58, 38, 8); b('#4a5260', -52, -56, 34, 5); b('#7a8494', -52, -56, 34, 1); b('#e0584a', -48, -46, 5, 5);
  if (v.nau) { for (let k = 0; k < 5; k++) b(k % 2 ? '#6ac8ff' : '#b8ecff', -46 + k * 5, -61 - (Math.sin(at * 20 + k * 2) > 0 ? 2 : 0), 3, 5); slab(b, -52, -84, 34, 22, ['#a83a3a', '#e0605a', '#ffa494']); b(INK, -60, -80, 8, 6); b(INK, -18, -80, 8, 6); const hop = q ? 0 : Math.max(0, Math.sin(at * 17)) * 2 + Math.max(0, Math.sin(at * 11)) * 1.5; b(INK, -55, -91 - hop, 40, 7); b('#e4e8f0', -53, -90 - hop, 36, 4); b(INK, -38, -96 - hop, 6, 5); if (!q) for (let k = 0; k < 6; k++) { const u = (at * .7 + k / 6) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .7; b('#ffffff', -44 + rnd(k, 2) * 20 + Math.sin(u * 6 + k) * 5, -94 - u * 40, 5 + u * 5, 5 + u * 4); c.globalAlpha = 1; } }
  else { b('#3a404c', -48, -58, 26, 3); slab(b, -34, -74, 16, 14, STEEL); b(INK, -20, -70, 8, 4); }
}; ODD.bepnho.near = -6; ODD.bepnho.pad = 150;
const bowl = (b, x, y, t, q, s = 1) => { b(INK, x - 13, y - 11, 26, 9); b(INK, x - 10, y - 3, 20, 5); b('#fffaf0', x - 12, y - 10, 24, 4); b('#e8f0ff', x - 11, y - 7, 22, 5); b('#d8443c', x - 11, y - 5, 22, 2); b('#c8d4ea', x - 8, y - 2, 16, 3); b('#ffd05a', x - 10, y - 12, 20, 3); b('#fff0a8', x - 8, y - 13, 7, 2); b('#fff0a8', x + 1, y - 13, 6, 2); b('#ffffff', x + 2, y - 15, 7, 4); b('#ff9a2e', x + 4, y - 14, 3, 2); for (const [i, j] of [[-7, -14], [-3, -12], [6, -11]]) b('#5fb85a', x + i, y + j, 3, 2); if (!q) for (let k = 0; k < 2; k++) { const u = (t * .6 + k / 2 + x * .01) % 1; b(`rgba(255, 255, 255, ${Math.sin(u * Math.PI) * .6})`, x - 6 + k * 9 + Math.sin(u * 5 + k) * 3, y - 20 - u * 22, 4, 7); } };
// A folding table, low; mi: supper on it. It jumps when somebody knocks from below.
function table(b, v, t, A) {
  const jump = has(A, 'rung') ? calm(A) ? 2 : Math.abs(Math.sin(t * 21)) * 4 : 0; b('rgba(8, 6, 16, .3)', -58, -10, 118, 14); for (const x of [-50, 44]) { b(INK, x - 1, -30, 8, 30); b('#98a4b4', x + 1, -28, 4, 26); b('#dfe6ee', x + 1, -28, 1, 26); } b(INK, -44, -14, 88, 5); b('#98a4b4', -42, -13, 84, 3); b(INK, -62, -48 - jump, 124, 24); b('#c85a4a', -60, -46 - jump, 120, 17); b('#e87a62', -60, -46 - jump, 120, 3); b('#8a3630', -60, -29 - jump, 120, 4); for (let k = 0; k < 7; k++) { b('#f4c8a0', -52 + k * 16, -40 - jump, 6, 6); b('#e87a62', -50 + k * 16, -38 - jump, 2, 2); }
  if (v.mi) { const q = calm(A); bowl(b, -32, -34 - jump, t, q); bowl(b, 32, -34 - jump, t + 1, q); slab(b, -9, -46 - jump, 18, 9, ['#5a8a4a', '#8fc46a', '#d0f0a0'], 1); for (const [x, w] of [[-20, 1], [44, 1]]) { b('#8a5a30', x, -42 - jump, 14, 2); b('#c89054', x, -39 - jump, 14, 2); } }
}
ODD.banxep = (b, v, t, c, A) => table(b, v, t, A); ODD.banxep.near = -8; ODD.banxep.pad = 130;
ODD.quatdung = (b, v, t, c, A) => {
  const off = has(A, 'cupdien'); A.fan ??= {a: 0, v: 26, t}; const dt = clamp(t - A.fan.t, 0, .1); A.fan.t = t; A.fan.v += ((off ? 0 : 26) - A.fan.v) * Math.min(1, dt * .9); if (!calm(A)) A.fan.a += A.fan.v * dt;
  b('rgba(8, 6, 16, .3)', -16, -5, 36, 8); lump(b, 0, -5, 15, 5, ['#8a949e', '#dfe6ee', '#ffffff']); b(INK, -4, -46, 8, 42); b('#98a4b4', -2, -46, 4, 42); blob(b, 0, -64, 25, 25, INK); blob(b, 0, -64, 23, 23, '#7ab0c8'); blob(b, 0, -64, 21, 21, off && A.fan.v < 6 ? '#3a5668' : '#a4d4e4');
  c.save(); c.translate(v.x, v.y - 64); c.rotate(A.fan.a); const d = px(c); for (let k = 0; k < 3; k++) { c.rotate(TAU / 3); d('#eef8ff', 3, -6, 14, 11); d('#b4d8e8', 3, 3, 14, 2); } c.restore(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .2; line(b, Math.cos(a) * 6, -64 + Math.sin(a) * 6, Math.cos(a) * 22, -64 + Math.sin(a) * 22, 1, 'rgba(240, 250, 255, .55)'); } blob(b, 0, -64, 5, 5, INK); blob(b, 0, -64, 3, 3, '#e0584a');
}; ODD.quatdung.near = -4;
// The floor has opened like a door: two leaves with the tiles still on them, light of a fire from far below.
ODD.cuasan = (b, v, t, c, A) => {
  if (A.sanAt?.s !== A.s.tale) A.sanAt = {s: A.s.tale, t}; const u = calm(A) ? 1 : Math.min(1, (t - A.sanAt.t) / .22), w = 96 * ease(u), h = 50; if (w < 4) return; b(INK, -w - 5, -h - 5, w * 2 + 10, h * 2 + 10); for (let k = 0; k < h * 2; k += 4) b(k < 14 ? '#8a5a34' : k < 24 ? '#5f3c28' : k < 40 ? '#3a2630' : '#1e1626', -w, -h + k, w * 2, 4); for (let k = 0; k < 5; k++) b('rgba(255, 190, 96, .1)', -w + k * 12, -h + 20 + k * 8, w * 2 - k * 24, h * 2 - 20 - k * 8);
  for (const s of [-1, 1]) { const x = s < 0 ? -w - 26 : w + 4; b(INK, x - 2, -h - 14, 26, h * 2 + 24); b('#d8c49c', x, -h - 12, 22, h * 2 + 20); b('#f2e8d0', x, -h - 12, 22, 3); for (let k = 0; k < 4; k++) { b('#8fb8a8', x + 6, -h + 2 + k * 26, 10, 10); b('#c98a62', x + 9, -h + 5 + k * 26, 4, 4); } b('#7a5a38', s < 0 ? x + 19 : x, -h - 12, 3, h * 2 + 20); }
  halo(c, v, 0, 14, 190, '255, 196, 104', .5);
}; ODD.cuasan.near = -90; ODD.cuasan.pad = 200;
GLOW.cuasan = () => 330; GLOW.cuamua = () => 170; GLOW.bepnho = q => q.id === 'noimi' ? 150 : 0;

// ==== Down the well ==========================================================================================
// Its walls are doors, every kind of door, all of them shut: the houses that heard the knocking and did not answer. They rush up, the far ones slower.
const DOORS = [[WOOD, 0], [['#2f6a86', '#4f9ab8', '#9cd4e4'], 1], [['#8a3a3a', '#c05a50', '#f09a80'], 0], [['#5a6a3a', '#87a052', '#c4d88a'], 2], [['#8a8f9c', '#c0c6d0', '#eef2f6'], 1], [['#7a5488', '#a87ab4', '#dcb4e0'], 2], [['#a87a2c', '#dcaa48', '#ffe08c'], 0]];
function leaf(b, x, y, s, k, dark) {
  const [t, kind] = DOORS[k % DOORS.length], q = dark ? t.map(o => shade(o, -.52)) : t, w = 62 * s, h = 98 * s; b(dark ? '#0e0c1c' : INK, x - w / 2 - 6 * s, y - h - 6 * s, w + 12 * s, h + 8 * s); b(dark ? '#2a2740' : '#6a6680', x - w / 2 - 4 * s, y - h - 4 * s, w + 8 * s, h + 4 * s); b(q[1], x - w / 2, y - h, w, h); b(q[2], x - w / 2, y - h, w, 3 * s); b(q[0], x + w / 2 - 5 * s, y - h, 5 * s, h);
  if (kind === 0) for (const v of [.12, .56]) { b(q[0], x - w * .34, y - h * (1 - v), w * .68, h * .34); b(q[1], x - w * .28, y - h * (1 - v) + 4 * s, w * .56, h * .34 - 8 * s); } else if (kind === 1) { b(q[0], x - w * .3, y - h * .88, w * .6, h * .34); b(dark ? '#5a5030' : '#ffe6a0', x - w * .24, y - h * .84, w * .48, h * .26); b(q[0], x - 1, y - h * .84, 2, h * .26); } else for (let j = 0; j < 4; j++) b(q[0], x - w * .36, y - h * (.9 - j * .22), w * .72, 3 * s);
  b(dark ? '#5a4a20' : '#ffdc7c', x + w * .26, y - h * .5, 6 * s, 7 * s);
}
const DROP = [['ban', .22, .3, 1], ['to', .7, .55, 1.3], ['ghe', .82, .2, .8], ['cap', .16, .78, 1.15], ['giay', .4, .1, .7], ['giay', .6, .84, .9], ['dep', .34, .62, 1.2], ['to', .3, .92, .9], ['giay', .88, .66, 1.1]];
function shaft(A, r, t) {
  const c = A.ctx, b = px(c), x0 = r.X0, y0 = r.Y0 - 140, w = r.X1 - r.X0, h = r.Y1 - r.Y0 + 200, go = (calm(A) ? 0 : t) * 1, wrap = (v, n) => ((v % n) + n) % n; c.save(); c.beginPath(); c.rect(x0 - 60, y0, w + 120, h); c.clip();
  for (let k = 0; k < h; k += 16) b(['#2c2a52', '#28264a', '#232142', '#1e1c3a', '#1a1832'][Math.min(4, k / h * 5 | 0)], x0 - 60, y0 + k, w + 120, 16);
  // Far wall: rows of doors in the dark, one lit window now and then.
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const n = 7 * 116, y = y0 + h + 40 - wrap(j * 116 + (i % 2) * 58 + go * 300, n), k = i * 3 + j * 5; if (y > y0 - 10 && y < y0 + h + 110) leaf(b, x0 + 34 + i * (w - 68) / 8, y, .74, k, true); }
  b('rgba(30, 24, 62, .34)', x0 - 60, y0, w + 120, h);
  // Near walls, left and right, large and fast.
  for (const s of [0, 1]) for (let j = 0; j < 6; j++) { const n = 6 * 168, y = y0 + h + 90 - wrap(j * 168 + s * 84 + go * 780, n), x = s ? x0 + w - 6 : x0 + 6; if (y > y0 - 10 && y < y0 + h + 190) { b('#3c3860', x - 62, y - 164, 124, 164); b('#4c4874', x - 62, y - 164, 124, 6); b('#2c2950', x - 62, y - 8, 124, 8); leaf(b, x + (s ? -10 : 10), y - 18, 1.32, j * 2 + s * 3, false); } }
  // What fell in with them turns over beside them, now nearer, now farther.
  DROP.forEach(([k, u, v, s], i) => { const x = x0 + w * u + Math.sin(go * .9 + i * 2) * 26, y = r.Y0 + (r.Y1 - r.Y0) * v + Math.cos(go * .7 + i * 1.7) * 34; c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(calm(A) ? i : go * (1.1 + i % 3 * .6) * (i % 2 ? 1 : -1) + i); c.scale(s * .8, s * .8); const d = px(c);
    if (k === 'ban') { c.scale(1.1, 1.1); d(INK, -44, -12, 88, 24); d('#c85a4a', -42, -10, 84, 20); d('#e87a62', -42, -10, 84, 4); for (const q of [-36, 30]) { d(INK, q - 1, 10, 8, 22); d('#98a4b4', q + 1, 12, 4, 18); } } else if (k === 'to') bowl(d, 0, 6, 0, true); else if (k === 'ghe') { slab(d, -14, -14, 28, 9, RED); for (const q of [-12, 7]) { d(INK, q - 1, -5, 7, 20); d('#c8464a', q + 1, -4, 3, 17); } } else if (k === 'cap') slab(d, -13, -14, 26, 28, GREEN); else if (k === 'dep') { d(INK, -12, -6, 24, 12); d('#5a9ad8', -10, -4, 20, 8); d('#ffffff', -2, -4, 3, 8); } else { d(INK, -10, -13, 20, 26); d('#fffaf0', -8, -11, 16, 22); for (const q of [-7, -2, 3]) d('#9aa8c0', -5, q, 10, 2); } c.restore(); });
  // Light of torches from the bottom.
  const g = c.createLinearGradient(0, y0 + h * .6, 0, y0 + h); g.addColorStop(0, 'rgba(255, 170, 80, 0)'); g.addColorStop(1, 'rgba(255, 170, 80, .34)'); c.fillStyle = g; c.fillRect(x0 - 60, y0 + h * .6, w + 120, h * .4); c.restore();
}
LOOKS.gieng = {wild: (c, b, {x0, y0, W, H}) => { b('#1a1832', x0 - 20, y0 - 120, W + 40, H + 150); }, dim: 0, tone: '20, 16, 48', unlit: 1, open: true};

// ==== The dungeon ============================================================================================
// Old blue-grey stone, wet, with moss where the water comes down; every lamp in it has gone out. What it is made of is cold, what somebody lights is warm:
// that is all there is to its colours, so the red of a blow that is coming and the two coats of the children stand out from everything.
const STONE = ['#4b5468', '#6b7589', '#8c97aa', '#b4bfcd'], MOSS = ['#35583f', '#4e7c50', '#7faa66'], ARCH = ['#3d4558', '#5c667b', '#8792a6'], DARK = '#141624', AMBER = ['#b8641c', '#f0a030', '#ffd878', '#fff6d0'];
WALLS.hamda = () => once('tuong ham', () => stripe((c, b) => {
  b('#262b3a', 0, 0, 128, 116); const stone = (x, y, w, h, k) => { const u = rnd(k, y, 6), t = u > .66 ? '#626c80' : u > .33 ? '#586276' : '#4f586c'; b(t, x + 1, y + 1, w - 2, h - 2); b(shade(t, .2), x + 1, y + 1, w - 2, 2); b(shade(t, .1), x + 1, y + 1, 2, h - 2); b(shade(t, -.28), x + 1, y + h - 4, w - 2, 3); if (u > .84) { line(b, x + w * .4, y + 4, x + w * .56, y + h - 6, 2, shade(t, -.34)); b(shade(t, -.34), x + w * .56, y + h * .5, 6, 2); } if (u < .12) { b('#262b3a', x + w - 8, y + 1, 7, 5); b('#262b3a', x + w - 4, y + 5, 3, 3); } };
  for (const [y, h, off, ws] of [[0, 22, 0, [48, 32, 48]], [22, 26, -24, [56, 40, 32, 24]], [48, 24, 0, [32, 56, 40]], [72, 28, -16, [48, 48, 32, 16]]]) { let x = off; ws.forEach((w, k) => { const a = Math.max(0, x), e = Math.min(128, x + w); if (e > a) stone(a, y, e - a, h, k + y); x += w; }); }
  // Water has come down here for a long time; what is green lives on it.
  for (const [x, y, h] of [[36, 20, 52], [92, 46, 40], [116, 0, 34]]) for (let k = 0; k < h; k += 4) b(k % 8 ? 'rgba(20, 30, 44, .3)' : 'rgba(20, 30, 44, .2)', x + (k % 12 ? 0 : 2), y + k, 5, 4);
  for (const [x, y, n] of [[30, 70, 8], [84, 20, 5], [4, 46, 6], [100, 98, 7], [60, 98, 5]]) for (let k = 0; k < n; k++) b(MOSS[k % 3], x + k * 4, y + (k * 5 % 4), 6, 3 + (k * 3 % 5));
  b('#2b3142', 0, 100, 128, 16); for (let x = 0; x < 128; x += 64) { b('#444d61', x + 1, 101, 62, 13); b('#5d677c', x + 1, 101, 62, 2); b('#30374a', x + 1, 110, 62, 4); }
}));
// Flagstones, cut big and small and laid every which way, so that nobody takes the floor for another wall; a path worn pale from door to door.
const LAID = [[0, 0, 2, 2], [2, 0, 2, 1], [2, 1, 1, 1], [3, 1, 1, 2], [0, 2, 1, 2], [1, 2, 2, 2], [3, 3, 1, 1]], LAID2 = [[0, 0, 1, 1], [1, 0, 3, 2], [0, 1, 1, 2], [1, 2, 1, 2], [2, 2, 2, 2], [0, 3, 1, 1]];
const PAVED = {}; const paved = (x, y) => { const u = Math.floor(rnd(x, y, 5) * 16), id = u; return PAVED[id] ??= (u & 1 ? LAID : LAID2).map(([a, b, w, h]) => { if (u & 2) a = 4 - a - w; if (u & 4) b = 4 - b - h; if (u & 8) [a, b, w, h] = [b, a, h, w]; return [a, b, w, h]; }); };
FLOORS.hamda = (c, b, x0, y0, w, h, m, r) => {
  const door = r.id === 'ten' ? null : (r.w || 0) / 2 * T, GAP = '#343a4a'; b(GAP, x0, y0, w, h);
  for (let j = 0; j < h; j += 128) for (let i = 0; i < w; i += 128) for (const [a, q, W, H] of paved(i / 128, j / 128 + r.x0)) {
    const X = i + a * 32, Y = j + q * 32, E = Math.min(w, X + W * 32), F = Math.min(h, Y + H * 32); if (X >= w || Y >= h) continue; const u = rnd(X, Y, 3 + r.x0), worn = door !== null ? Math.abs((X + E) / 2 - door) < 56 : Math.abs((Y + F) / 2 - h * .55) < 44, t = shade(u > .72 ? '#747d8e' : u > .4 ? '#6b7485' : u > .16 ? '#646c7d' : '#5f6a74', worn ? .1 : 0);
    b(t, x0 + X + 1, y0 + Y + 1, E - X - 2, F - Y - 2); b(shade(t, .13), x0 + X + 1, y0 + Y + 1, E - X - 2, 2); b(shade(t, .07), x0 + X + 1, y0 + Y + 1, 2, F - Y - 2); b(shade(t, -.18), x0 + X + 1, y0 + F - 3, E - X - 2, 2); b(shade(t, -.12), x0 + E - 3, y0 + Y + 1, 2, F - Y - 2);
    // Corners that have broken off, a crack now and then, and what grows between.
    if (u > .5) b(GAP, x0 + X + 1, y0 + Y + 1, 4, 2); if (u < .4) b(GAP, x0 + E - 5, y0 + F - 3, 4, 2);
    for (let k = 0; k < W * H; k++) if (rnd(k, X, Y) > .72) b(shade(t, k % 2 ? .07 : -.08), x0 + X + 6 + two(rnd(k, X, 2) * (E - X - 20)), y0 + Y + 6 + two(rnd(k, Y, 4) * Math.max(2, F - Y - 14)), 6, 2);
    if (u > .9 && W * H > 2) { const Q = x0 + X + 12 + u * 14, R = y0 + Y + 5; line(b, Q, R, Q + 11, R + 14, 2, shade(t, -.26)); line(b, Q + 11, R + 14, Q + 6, R + 30, 2, shade(t, -.26)); line(b, Q + 11, R + 14, Q + 20, R + 20, 2, shade(t, -.22)); }
    if (u < .15) for (let k = 0; k < 6; k++) b(MOSS[k % 3], x0 + X + two(rnd(k, X, 7) * Math.max(4, E - X - 8)), y0 + F - 3 - (k % 3) * 2, 6, 4);
    if (u > .3 && u < .36 && W * H > 2) { const Q = x0 + (X + E) / 2, R = y0 + (Y + F) / 2; blob(b, Q, R, 17, 9, shade(t, -.2)); blob(b, Q, R, 14, 7, '#4f6a86'); b('#8fb0cc', Q - 8, R - 3, 7, 2); b('#8fb0cc', Q + 2, R + 2, 5, 2); }   // where water stands
  }
  // A hole nobody walks across: its edge, its depth, and far down the water that has collected there.
  const pit = r.pit || [], cut = (i, j) => pit.some(([X, Y, W, H]) => i >= X && i < X + W && j >= Y && j < Y + H); if (!pit.length) return; const RIM = '#a3afc0';
  for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (cut(i, j)) b('#12141f', x0 + i * T, y0 + j * T, T, T); for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (cut(i, j)) { const x = x0 + i * T, y = y0 + j * T;
    for (let k = 0; k < 3; k++) { const u = rnd(i * 3 + k, j, 9); b(u > .5 ? '#1f3044' : '#1a2636', x + two(u * 40), y + 10 + k * 20, 14 + two(u * 14), 2); }
    if (!cut(i, j - 1)) { const tall = j ? 40 : 30; for (let k = 0; k < tall; k += 10) for (let q = (k / 10 % 2) * -16; q < T; q += 32) { const A = Math.max(0, q), E = Math.min(T, q + 32), t = shade('#535d71', -k / tall * .8); b(t, x + A + 1, y + k, E - A - 2, 9); b(shade(t, .16), x + A + 1, y + k, E - A - 2, 2); } b('rgba(10, 10, 22, .5)', x, y + tall, T, 6); }
    if (!cut(i - 1, j) && i) { b(RIM, x - 5, y, 5, T); b('#282c3a', x, y, 8, T); b('#1d202d', x + 8, y, 5, T); } if (!cut(i + 1, j) && i < r.w - 1) { b(RIM, x + T, y, 5, T); b('#3a4154', x + T - 8, y, 8, T); b('#242938', x + T - 13, y, 5, T); } if (!cut(i, j + 1)) { b(RIM, x, y + T, T, 5); b('#3a4154', x, y + T - 3, T, 3); }
  }
};
LOOKS.nhapmon = {wall: 'hamda', floor: 'hamda', beam: '#3c4457', unlit: 1, dim: .4, tone: '12, 14, 40', lead: 110};   // lead: what there is to do is always to the north of whoever comes in

// ---- Lamps, writing, doors ----------------------------------------------------------------------------------
const lit = (A, room) => has(A, 'den_' + room), amber = (b, x, y, s = 1) => { blob(b, x, y, 5 * s, 6 * s, AMBER[1]); blob(b, x, y + 1, 3 * s, 4 * s, AMBER[2]); b(AMBER[3], x - s, y - s, 2 * s, 4 * s); };
// The lamp of a room: a bowl of stone in the wall under a cage of iron. nap_: the cage has sprung open, den_: it burns (the fire itself: P.trekBlock).
HANG.denvach = (b, x, y, v, f) => {
  const open = f.has('nap_' + v.room), on = f.has('den_' + v.room); b(INK, x - 21, y - 88, 42, 60); b(ARCH[1], x - 19, y - 86, 38, 56); b(ARCH[2], x - 19, y - 86, 38, 3); b(ARCH[0], x - 19, y - 34, 38, 4); b(INK, x - 14, y - 80, 28, 44); b(on ? '#5a3a22' : DARK, x - 12, y - 78, 24, 40); if (on) { b('#8a5626', x - 10, y - 72, 20, 34); b('#c07c30', x - 7, y - 64, 14, 26); }
  blob(b, x, y - 42, 13, 5, INK); blob(b, x, y - 42, 11, 4, STONE[2]); blob(b, x, y - 44, 9, 2, on ? AMBER[2] : '#2a2230'); b(INK, x - 1, y - 50, 3, 7); b('#d8ccb0', x, y - 49, 1, 5);
  slab(b, x - 24, y - 32, 48, 8, ARCH, 2); for (const X of [-18, 14]) b(MOSS[1], x + X, y - 26, 5, 5);
  const bar = (X, Y, h) => { b(INK, X - 1, Y, 4, h); b(STEEL[1], X, Y, 2, h); };
  if (!open) { for (const X of [-10, -3, 4, 11]) bar(x + X - 1, y - 80, 42); for (const Y of [-74, -58, -44]) { b(INK, x - 15, y + Y, 30, 4); b(STEEL[1], x - 14, y + Y + 1, 28, 2); } b(INK, x - 6, y - 62, 12, 13); b(BRASS[1], x - 5, y - 61, 10, 11); b(BRASS[2], x - 5, y - 61, 10, 2); b(INK, x - 1, y - 57, 2, 5); }
  else { for (const s of [-1, 1]) { const X = s < 0 ? x - 34 : x + 22; for (const k of [0, 5, 10]) bar(X + k, y - 82 + (s < 0 ? k : 10 - k) * .4, 44); for (const Y of [-76, -46]) { b(INK, X - 1, y + Y, 15, 4); b(STEEL[1], X, y + Y + 1, 13, 2); } } }
};
GLOW.denvach = (q, f) => f.has('den_' + q.room) ? 460 : f.has('nap_' + q.room) ? 60 : 0;
// Torches: they catch from the lamp, and go out with it. In the storeroom one after the other.
const LIT = {3.6: 'duoc1', 9.9: 'duoc2', 1.6: 'duoc3', 11.9: 'duoc4'}, burns = (f, q) => q.room === 'kho' ? f.has(LIT[q.cx]) : f.has('den_' + q.room);
HANG.duocda = (b, x, y, v, f) => { const on = burns(f, v); slab(b, x - 7, y - 62, 14, 22, ARCH); b(INK, x - 5, y - 76, 10, 18); b(WOOD[0], x - 3, y - 75, 6, 34); b(WOOD[1], x - 3, y - 75, 2, 34); slab(b, x - 8, y - 78, 16, 8, STEEL); if (!on) { blob(b, x, y - 81, 7, 4, INK); blob(b, x, y - 81, 5, 2, '#3a3440'); } }; GLOW.duocda = (q, f) => burns(f, q) ? 230 : 0;
// Writing on the wall: rows of strokes in charcoal, his upright and hers leaning. While the lamp is out the lower half lies in the mist (P.dungeonLight).
const hand = (b, x, y, w, k, slant, tone) => { for (let u = 0; u < w;) { const n = 5 + Math.floor(rnd(k, u, 3) * 4) * 2; for (let q = 0; q < n; q += 4) { const h = 4 + (rnd(u, q, k) > .7 ? 4 : 0); for (let j = 0; j < h; j += 2) b(tone, x + u + q + (slant ? (h - j) * .4 : 0), y + 6 - h + j, 2, 2); b(tone, x + u + q, y + 5, 4, 1); if (rnd(u, q, k + 1) > .6) b(tone, x + u + q + 1, y - 4, 3, 1); } u += n + 5; } };
HANG.chuvach = (b, x, y, v, f) => {
  const on = f.has('den_' + v.room);
  if (v.dau) { blob(b, x, y - 62, 12, 14, '#2a2c3a'); blob(b, x, y - 62, 9, 11, '#626c80'); for (let k = 0; k < 9; k++) b('#2a2c3a', x + Math.sin(k * .8) * 2, y - 47 + k * 2, 2, 2); b('#2a2c3a', x - 3, y - 49, 6, 3); return; }
  if (v.trong && !on) return; const slant = v.net === 'vachma'; b('rgba(222, 230, 240, .16)', x - 46, y - 88, 92, 58); b('rgba(222, 230, 240, .1)', x - 50, y - 82, 100, 46);
  for (let r = 0; r < 4; r++) hand(b, x - 42, y - 82 + r * 13, r === 3 ? 48 : 82, r + v.cx * 3 | 0, slant, on ? '#1c1c28' : '#262836');
  if (on) { const X = x + 30, Y = y - 38; blob(b, X, Y, 5, 6, '#1c1c28'); blob(b, X, Y, 3, 4, '#79849a'); b('#1c1c28', X, Y + 6, 1, 6); }   // the sign of whoever wrote it
};
// The slab with the law of the place: cut long ago, letters that somebody has gone over with a finger ever since.
HANG.biada = (b, x, y, v, f) => {
  const on = f.has('den_' + v.room); b('rgba(10, 10, 24, .4)', x - 33, y - 6, 70, 10); b(INK, x - 32, y - 96, 64, 98); b(INK, x - 26, y - 101, 52, 6); b(STONE[2], x - 30, y - 94, 60, 92); b(STONE[2], x - 24, y - 99, 48, 6); b(STONE[3], x - 24, y - 99, 48, 2); b(STONE[3], x - 30, y - 94, 3, 92); b(STONE[1], x + 25, y - 94, 5, 92); b(STONE[1], x - 30, y - 8, 60, 6); b(STONE[1], x - 24, y - 90, 46, 74); b(STONE[2], x - 22, y - 88, 42, 70);
  blob(b, x - 1, y - 80, 7, 6, STONE[0]); blob(b, x - 1, y - 80, 4, 3, on ? AMBER[2] : STONE[2]); for (let r = 0; r < 5; r++) { const w = r === 4 ? 24 : 36; for (let u = 0; u < w; u += 6) if (rnd(u, r, 7) > .14) { b(STONE[0], x - 19 + u, y - 68 + r * 9, 4, 5); b(STONE[3], x - 19 + u, y - 63 + r * 9, 4, 1); } } hand(b, x - 18, y - 20, 34, 5, false, '#20222e'); for (let k = 0; k < 6; k++) b(MOSS[k % 3], x - 30 + k * 4, y - 6 - (k % 2) * 3, 6, 5);
};
HANG.daykeo = (b, x, y, v, f, c) => { slab(b, x - 12, y - 92, 24, 10, ARCH); lump(b, x, y - 80, 8, 8, BRASS); b(INK, x - 1, y - 81, 2, 2); for (let k = 0; k < 24; k++) b(k % 2 ? '#c9a878' : '#8a6a44', x - 2 + (k % 4 === 1 ? 1 : 0), y - 74 + k * 2, 4, 2); lump(b, x, y - 24, 6, 7, ['#8a6a44', '#c9a878', '#ecd8a8']); b(INK, x + 20, y - 92, 4, 12); b(STEEL[1], x + 21, y - 91, 2, 10); for (let k = 0; k < 6; k++) b(k % 2 ? '#c9a878' : '#8a6a44', x + 8 + k * 2, y - 82 - k, 3, 2); };

// An arch of heavy blocks, and what stands in it.
const bow = (hw, spring, H, v) => v < spring ? hw : hw * Math.sqrt(Math.max(0, 1 - ((v - spring) / (H - spring)) ** 2));
const vault = (b, hw, spring, H, tone, dx = 0, dy = 0) => { for (let v = 0; v < H; v += 2) { const q = two(bow(hw, spring, H, v)); b(tone, dx - q, dy - v - 2, q * 2, 2); } };
function arch(b) {
  b('rgba(10, 10, 24, .4)', -84, -3, 170, 10); vault(b, 78, 72, 146, INK); vault(b, 75, 72, 143, ARCH[1]); for (let v = 0; v < 142; v += 2) { const q = two(bow(75, 72, 143, v)); b(ARCH[2], -q, -v - 2, 4, 2); b(ARCH[0], q - 6, -v - 2, 6, 2); }
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { b(INK, s < 0 ? -76 : 52, -18 - k * 19, 24, 2); b(ARCH[2], s < 0 ? -74 : 54, -16 - k * 19, 18, 2); } for (let k = 0; k < 9; k++) { const a = Math.PI * (.08 + k * .105); line(b, Math.cos(a) * 55, -72 - Math.sin(a) * 50, Math.cos(a) * 74, -72 - Math.sin(a) * 68, 2, INK); } vault(b, 55, 66, 121, INK);
  for (const [x, y, n] of [[-76, -4, 5], [54, -6, 5], [-60, -108, 4], [36, -128, 3]]) for (let k = 0; k < n; k++) b(MOSS[k % 3], x + k * 4, y - (k * 3 % 4), 6, 5);
}
// What one sees when it is open: steps, and the dark that goes on behind them.
const passage = (b, c, v, on) => clip(c, v.x - 53, v.y - 119, 106, 119, () => { vault(b, 53, 66, 119, '#0c0e18'); for (let k = 0; k < 5; k++) { const f = 1 - k * .17; vault(b, 50 * f, 62 * f, 112 * f, on ? ['#1c2032', '#262c42', '#343c56', '#46506c', '#5a6684'][k] : ['#12141f', '#161a28', '#1a1f30', '#1e2438', '#222940'][k], 0, -k * 5); } for (let k = 0; k < 4; k++) { b(shade('#4a546c', -k * .18), -46 + k * 8, -5 - k * 6, 92 - k * 16, 4); b(shade('#7c88a0', -k * .18), -46 + k * 8, -6 - k * 6, 92 - k * 16, 1); } });
// One leaf of plain stone with a lamp cut into it; u: how far the two of them have slid into the wall.
function slabs(b, c, v, u, on) {
  if (u >= 1) return; clip(c, v.x - 53, v.y - 119, 106, 119, () => { for (const s of [-1, 1]) { const dx = two(s * u * 54); for (let q = 0; q < 119; q += 2) { const w = two(bow(53, 66, 119, q)), x0 = s < 0 ? -w : 0; if (w < 2) continue; b(STONE[1], x0 + dx, -q - 2, w, 2); b(s < 0 ? STONE[2] : STONE[0], (s < 0 ? x0 : w - 4) + dx, -q - 2, 4, 2); } b(INK, (s < 0 ? -2 : 0) + dx, -119, 2, 119); b(STONE[2], (s < 0 ? -5 : 2) + dx, -110, 2, 106); for (const Y of [-100, -30, -14]) { b(STONE[0], (s < 0 ? -48 : 6) + dx, Y, 42, 2); b(STONE[2], (s < 0 ? -48 : 6) + dx, Y + 2, 42, 1); }
    // Half of the lamp in relief on each.
    clip(c, v.x + dx + (s < 0 ? -53 : 0), v.y - 119, 53, 119, () => { const X = dx; vault(b, 24, 24, 48, STONE[0], X, -40); vault(b, 21, 22, 44, STONE[2], X, -41); vault(b, 17, 18, 37, STONE[1], X, -44); blob(b, X, -52, 13, 4, STONE[0]); blob(b, X, -53, 11, 3, STONE[3]); blob(b, X, -64, 6, 9, STONE[0]); blob(b, X, -64, 4, 7, on ? AMBER[1] : STONE[3]); if (on) blob(b, X, -62, 2, 4, AMBER[3]); }); } });
}
// Slides as the lamp of the room is lit, and only then. id cuakho…: the way in out of the storeroom.
ODD.cuada = (b, v, t, c, A) => {
  const was = A.thay ??= {}, key = v.room; if (was.k !== key) { was.k = key; was.open = v.mo ? 1 : 0; } was.open = clamp(was.open + clamp((v.mo ? 1 : 0) - was.open, -.05, calm(A) ? 1 : .016), 0, 1); const j = was.open > 0 && was.open < 1 && !calm(A) ? Math.round(Math.sin(t * 50)) : 0;
  arch(b); passage(b, c, v, v.room !== 'kho'); slabs(b, c, v, ease(was.open), lit(A, v.room)); if (was.open > 0 && was.open < 1) for (let k = 0; k < 6; k++) b('rgba(180, 190, 206, .5)', -50 + rnd(k, Math.floor(t * 12)) * 96, -6 + j - rnd(k, 3) * 10, 4, 4);
  // The stone over it: in the storeroom the name of the place, further in one notch for each room.
  slab(b, -48, -154, 96, 20, ARCH); b(ARCH[0], -45, -151, 90, 14); if (v.room === 'kho') words(c, 'HẦM NHẬP MÔN', v.x, v.y - 139, 11, '#dfe6f0'); else { const n = ROOMS.indexOf(v.room) + 1; for (let k = 0; k < 9; k++) { const X = -40 + k * 10; b(INK, X - 1, -149, 6, 9); b(k < n - 1 || k === n - 1 && lit(A, v.room) ? AMBER[2] : '#2c3347', X, -148, 4, 7); } }
}; ODD.cuada.near = -30; ODD.cuada.pad = 220;
const ROOMS = ['bong', 'chuong', 'ten', 'quai', 'vach', 'thung', 'cuu', 'thi', 'san'];
// The way one has come: shut behind one, a plain stone slab between two posts in the front wall.
ODD.cuasau = b => { b(INK, -40, -16, 80, 40); for (const x of [-40, 28]) { slab(b, x, -26, 12, 48, ARCH); b(ARCH[2], x + 2, -24, 3, 44); } slab(b, -26, -12, 52, 32, STONE); b(INK, -1, -12, 2, 32); for (const x of [-20, 6]) { b(STONE[0], x, -5, 14, 2); b(STONE[0], x, 6, 14, 2); } for (let k = 0; k < 5; k++) b(MOSS[k % 3], -26 + k * 5, 16 - (k % 2) * 3, 6, 5); }; ODD.cuasau.near = -70; ODD.cuasau.pad = 90;

// ---- Thạch Môn: the last door is somebody. Two leaves of pale stone with a grave face cut across them, and behind the bars in its chest a lamp that is
// almost out. Cold eyes: it takes everybody for a beast. Amber eyes: the lamp burns, and it knows people again.
const PALE_STONE = ['#56607a', '#7f8aa0', '#a9b4c6', '#d6deea'], COLD_EYE = '#a8d4ff';
// Drawn once more whenever it changes. eye: 'cold' | 'warm' | 'shut', lamp: 0 (out) … 1 (burns), bars: the cage still over it, cracks: 0 … 3.
function leaves({eye = 'cold', lamp = .25, bars = true, cracks = 0, t = 0, still = false} = {}) {
  const el = once('la thach mon', () => canvas(124, 144, () => {})), c = el.getContext('2d'), b = boxAt(c, 62, 140), [lo, mid, hi, top] = PALE_STONE; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 124, 144);
  vault(b, 58, 82, 138, INK); vault(b, 55, 82, 135, mid); for (let v = 0; v < 135; v += 2) { const q = two(bow(55, 82, 135, v)); b(hi, -q, -v - 2, 4, 2); b(lo, q - 6, -v - 2, 6, 2); }
  // Courses of stone, worn; a border all round.
  for (const y of [-14, -58, -116]) { b(lo, -52, y, 104, 2); b(hi, -52, y + 2, 104, 1); } for (let k = 0; k < 30; k++) { const y = -two(rnd(k, 3) * 122) - 6, x = two((rnd(k, 4) - .5) * 92); if (Math.abs(x) < bow(55, 82, 135, -y) - 10) b(k % 2 ? hi : lo, x, y, 2 + two(rnd(k, 5) * 6), 2); }
  // The face: one long brow, the eyes far back in its shadow, a straight nose, a shut mouth.
  b(lo, -40, -112, 80, 5); b(top, -40, -110, 80, 4); b(hi, -40, -106, 80, 5); b(lo, -40, -101, 80, 4); for (const s of [-1, 1]) { const x = s * 22; b(lo, x - 15, -99, 30, 15); b('#262c40', x - 13, -98, 26, 12); if (eye === 'shut') { b(hi, x - 11, -92, 22, 4); b(lo, x - 11, -88, 22, 2); } else { const e = eye === 'warm' ? AMBER[2] : COLD_EYE; b(eye === 'warm' ? AMBER[0] : '#4a6a96', x - 8, -95, 16, 7); b(e, x - 6, -94, 12, 5); b('#ffffff', x - 3, -93, 4, 2); } b(hi, x - 14, -83, 28, 3); b(lo, x - (s < 0 ? 12 : -2), -79, 10, 2); }
  b(lo, 3, -102, 5, 30); b(top, -5, -102, 4, 28); b(hi, -1, -102, 5, 30); b(lo, -7, -74, 15, 3); b(hi, -8, -78, 4, 4); b('#262c40', -17, -67, 34, 3); b(hi, -14, -64, 28, 2); b(lo, -9, -61, 18, 2);
  // The chest: a niche with the lamp.
  b(INK, -21, -54, 42, 42); b(hi, -23, -56, 46, 3); b(lo, -23, -12, 46, 3); b(DARK, -19, -52, 38, 38); if (lamp > .05) { const a = .25 + lamp * .75; b(`rgba(150, 82, 30, ${a})`, -17, -50, 34, 36); b(`rgba(214, 132, 48, ${a * .8})`, -12, -44, 24, 30); b(`rgba(255, 200, 100, ${a * .6})`, -7, -38, 14, 24); }
  blob(b, 0, -18, 12, 4, INK); blob(b, 0, -18, 10, 3, STONE[2]); if (lamp > .05) { const k = still ? 0 : Math.sin(t * (lamp > .6 ? 9 : 23)) + Math.sin(t * 13), h = (lamp > .6 ? 18 : 7) + k * (lamp > .6 ? 2 : 1.6); blob(b, k * .6, -21 - h / 2, 3 + lamp * 4, h / 2, AMBER[1]); blob(b, k * .4, -20 - h / 3, 2 + lamp * 2, h / 3, AMBER[2]); if (lamp > .5) b(AMBER[3], -2, -26, 4, 7); }
  if (bars) for (const X of [-14, -5, 4, 13]) { b(INK, X - 2, -52, 5, 38); b('#6c7890', X - 1, -52, 3, 38); b('#a8b4c6', X - 1, -52, 1, 38); }
  if (cracks > 0) for (const [k, pts] of [[1, [[-46, -76], [-34, -70], [-38, -58], [-28, -48]]], [2, [[40, -124], [32, -112], [44, -96], [36, -84]]], [3, [[-30, -128], [-36, -118], [-24, -108]]], [3, [[46, -50], [34, -40], [40, -26], [30, -14]]]]) if (k <= cracks) for (let j = 1; j < pts.length; j++) { line(b, ...pts[j - 1], ...pts[j], 3, '#262c40'); line(b, pts[j - 1][0] + 2, pts[j - 1][1], pts[j][0] + 2, pts[j][1], 1, hi); }
  for (const [x, y, n] of [[-50, -4, 6], [22, -5, 7], [-34, -130, 6], [8, -134, 5], [-54, -72, 2]]) for (let k = 0; k < n; k++) b(MOSS[k % 3], x + k * 4, y - (k * 3 % 5), 6, 5); b(INK, -1, -138, 2, 138); b(INK, 0, -138, 1, 138); return el;
}
// The leaves turned inwards, half of the face on each; between them the dark, and the lamp by itself.
function ajar(c, X, Y, el, u, lamp, t, still) {
  const swing = ease(clamp(u, 0, 1)), v = {x: X, y: Y}, b = boxAt(c, X, Y); clip(c, X - 58, Y - 138, 116, 138, () => { vault(b, 57, 82, 137, '#0c0e18'); for (let k = 0; k < 4; k++) vault(b, 48 - k * 9, 74 - k * 10, 122 - k * 20, ['#151a2a', '#1c2338', '#242d46', '#2c3652'][k], 0, -k * 4); if (lamp > .05) { const r = 16 + lamp * 14, k = still ? 0 : Math.sin(t * 9) * 1.5; blob(b, 0, -46, r + 8, r + 8, 'rgba(255, 170, 70, .24)'); blob(b, 0, -46, r, r, 'rgba(255, 190, 90, .4)'); blob(b, 0, -30, 14, 5, INK); blob(b, 0, -30, 12, 4, STONE[2]); blob(b, 0, -42 - k, 8, 12 + k, AMBER[1]); blob(b, 0, -40 - k, 5, 8, AMBER[2]); b(AMBER[3], -2, -42, 4, 8); } });
  const W = 58 * (1 - .56 * swing); for (const s of [-1, 1]) for (let k = 0; k < W; k++) { const f = k / W, sx = s < 0 ? 4 + f * 58 : 119 - f * 58, deep = f * swing * 9; c.drawImage(el, Math.floor(sx), 0, 1, 144, Math.round(X + (s < 0 ? -58 + k : 57 - k)), Math.round(Y - 140 + deep * 1.3), 1, Math.round(144 - deep * 2.3)); c.fillStyle = `rgba(8, 8, 24, ${f * swing * .42})`; c.fillRect(Math.round(X + (s < 0 ? -58 + k : 57 - k)), Math.round(Y - 132 + deep * 1.4), 1, Math.round(130 - deep * 2)); }
}
// In its place in the wall. am: it has been lit; mo: it lets one pass.
const socket = b => { b('rgba(10, 10, 24, .4)', -96, -3, 194, 11); vault(b, 88, 86, 168, INK); vault(b, 85, 86, 165, ARCH[1]); for (let v = 0; v < 164; v += 2) { const q = two(bow(85, 86, 165, v)); b(ARCH[2], -q, -v - 2, 4, 2); b(ARCH[0], q - 6, -v - 2, 6, 2); } for (let k = 0; k < 5; k++) for (const s of [-1, 1]) b(INK, s < 0 ? -86 : 60, -18 - k * 18, 26, 2); for (let k = 0; k < 9; k++) { const a = Math.PI * (.08 + k * .105); line(b, Math.cos(a) * 62, -88 - Math.sin(a) * 54, Math.cos(a) * 84, -88 - Math.sin(a) * 74, 2, INK); } vault(b, 61, 82, 142, INK); };
ODD.thachmon = (b, v, t, c, A) => {
  const q = calm(A), was = A.thach ??= {open: v.mo ? 1 : 0}; was.open = clamp(was.open + clamp((v.mo ? 1 : 0) - was.open, -.05, q ? 1 : .014), 0, 1); socket(b); const el = leaves({eye: v.am ? 'warm' : 'shut', lamp: v.am ? 1 : .16, bars: !v.am, cracks: v.am ? 3 : 0, t, still: q}), lies = has(A, 'nap_san') || v.am;
  if (was.open > .02) { ajar(c, v.x, v.y - 2, el, was.open, 0, t, q); halo(c, v, 0, -40, 150, '255, 210, 130', .3 * was.open); } else c.drawImage(el, Math.round(v.x - 62), Math.round(v.y - 142)); if (!lies && !q && t % 5 < .2) b(COLD_EYE, -24 + (t % 10 < 5 ? 44 : 0), -96, 4, 1);
}; ODD.thachmon.near = -30; ODD.thachmon.pad = 260; GLOW.thachmon = q => q.am ? 380 : 90;
// Where it has got up and left: the empty place, crumbs of stone.
ODD.hocda = (b, v, t, c) => { socket(b); clip(c, v.x - 58, v.y - 138, 116, 138, () => { vault(b, 57, 82, 138, '#0c0e18'); for (let k = 0; k < 4; k++) vault(b, 50 - k * 8, 74 - k * 10, 124 - k * 18, ['#151a2a', '#1b2134', '#222a40', '#2a334c'][k], 0, -k * 4); }); for (let k = 0; k < 11; k++) { const x = -60 + k * 12, r = 3 + rnd(k, 4) * 5; blob(b, x, -1 + rnd(k, 2) * 6, r + 2, r, INK); blob(b, x, -2 + rnd(k, 2) * 6, r, r - 1, PALE_STONE[1 + k % 2]); } }; ODD.hocda.near = -30; ODD.hocda.pad = 260;

// ---- What is in the rooms -----------------------------------------------------------------------------------
// Jars and crates of those who used to keep the place; a bench cut out of one block; a log; a hearth.
const CLAY = ['#6a4434', '#96604a', '#c08a68'], jar = (b, x, y, s, t = CLAY, lid = true) => { const w = 15 * s, h = 34 * s; for (let k = 0; k < h; k += 2) { const u = k / h, q = w * (.62 + .42 * Math.sin((u * .86 + .08) * Math.PI)); b(INK, x - q - 2, y - h + k, q * 2 + 4, 3); } b(INK, x - w * .7, y - 2, w * 1.4, 4); for (let k = 2; k < h - 2; k += 2) { const u = k / h, q = w * (.62 + .42 * Math.sin((u * .86 + .08) * Math.PI)); b(t[1], x - q, y - h + k, q * 2, 2); b(t[2], x - q + 2, y - h + k, Math.max(2, q * .34), 2); b(t[0], x + q * .5, y - h + k, q * .5, 2); } b(t[0], x - w * .84, y - h * .62, w * 1.68, 2); blob(b, x, y - h, w * .74 + 2, 5 * s + 1, INK); blob(b, x, y - h, w * .74, 4 * s, lid ? WOOD[1] : '#241c22'); if (lid) { blob(b, x - 1, y - h - 1, w * .6, 2 * s, WOOD[2]); b(INK, x - 2, y - h - 6, 5, 4); } };
ODD.chumcu = (b, v) => { b('rgba(10, 10, 24, .34)', -28, -5, 60, 10); const k = Math.floor(v.cx * 3 + v.cy) % 3; jar(b, 12, -6, .9, ['#4c5a58', '#6f827c', '#9ab0a4'], k > 0); jar(b, -12, -1, 1.08, CLAY, k !== 1); if (k === 1) { blob(b, 13, 1, 9, 5, INK); blob(b, 13, 1, 7, 3, CLAY[1]); } }; ODD.chumcu.near = -4; ODD.chumcu.pad = 80;
ODD.thungcu = (b, v) => { b('rgba(10, 10, 24, .34)', -28, -5, 60, 10); const old = ['#4f3a30', '#7a5a44', '#a07c5c']; slab(b, -23, -34, 46, 34, old); for (const y of [-24, -13]) b(old[0], -23, y, 46, 2); for (const x of [-21, 15]) { b(old[0], x, -34, 6, 34); b(old[2], x, -34, 2, 34); } line(b, -14, -5, 14, -30, 3, old[0]); if ((v.cx + v.cy) % 2 < 1) { slab(b, -14, -54, 30, 18, old); b(old[0], -14, -46, 30, 2); b(MOSS[1], -12, -56, 10, 3); } else { b(MOSS[1], 4, -36, 14, 3); b(MOSS[2], 6, -36, 6, 2); } }; ODD.thungcu.near = -4; ODD.thungcu.pad = 90;
ODD.gheda = (b, v) => { b('rgba(10, 10, 24, .34)', -58, -5, 120, 10); for (const x of [-44, 26]) { slab(b, x, -20, 18, 20, ARCH); b(ARCH[0], x + 2, -14, 14, 3); } b(INK, -60, -36, 120, 18); b(STONE[2], -58, -34, 116, 9); b(STONE[3], -58, -34, 116, 2); b(STONE[1], -58, -25, 116, 5); for (let k = 0; k < 9; k++) b(k % 2 ? STONE[1] : STONE[3], -54 + rnd(k, v.cx) * 104, -32 + rnd(k, 2) * 5, 6, 1); for (let k = 0; k < 5; k++) b(MOSS[k % 3], 30 + k * 4, -36 + (k % 2) * 2, 6, 4); }; ODD.gheda.near = -6; ODD.gheda.pad = 90;
ODD.khucgo = b => { b('rgba(10, 10, 24, .34)', -26, 4, 54, 9); b(INK, -26, -12, 52, 22); b(WOOD[1], -24, -10, 44, 18); b(WOOD[2], -24, -10, 44, 4); b(WOOD[0], -24, 2, 44, 6); for (const [x, w] of [[-18, 12], [-2, 16]]) b(WOOD[0], x, -3, w, 1); blob(b, 20, -1, 7, 11, INK); blob(b, 20, -1, 5, 9, PALE[1]); blob(b, 20, -1, 3, 5, PALE[2]); b(WOOD[0], 19, -2, 2, 3); }; ODD.khucgo.near = -30; ODD.khucgo.pad = 70;
ODD.bepda = (b, v, t, c, A) => {
  b('rgba(10, 10, 24, .34)', -54, -10, 112, 18); for (let k = 0; k < 13; k++) { const a = k / 13 * TAU, x = Math.cos(a) * 42, y = -20 + Math.sin(a) * 18; if (Math.sin(a) < 0) { blob(b, x, y, 10, 8, INK); blob(b, x, y, 8, 6, STONE[1 + k % 2]); blob(b, x - 2, y - 2, 4, 2, STONE[3]); } } blob(b, 0, -20, 32, 13, '#1c1a24'); blob(b, 0, -20, 26, 9, v.chay ? '#7a2c18' : '#2c2832');
  for (const [x, y, X, Y] of [[-20, -14, 14, -26], [20, -14, -14, -26], [-4, -10, 4, -30]]) rod(b, x, y, X, Y, 6, WOOD); if (v.chay) flame(c, v.x, v.y - 18, calm(A) ? 1 : t, 1.7); for (let k = 0; k < 13; k++) { const a = k / 13 * TAU, x = Math.cos(a) * 42, y = -20 + Math.sin(a) * 18; if (Math.sin(a) >= 0) { blob(b, x, y, 10, 8, INK); blob(b, x, y, 8, 6, STONE[1 + k % 2]); blob(b, x - 2, y - 2, 4, 2, STONE[3]); } }
}; ODD.bepda.near = -8; ODD.bepda.pad = 130; GLOW.bepda = q => q.chay ? 330 : 0;

// ---- The storeroom, the bells, the arrows ---------------------------------------------------------------------
ODD.dongrom = b => { b('rgba(20, 14, 34, .3)', -122, -12, 250, 18); const T3 = ['#a8792c', '#d9a840', '#f4d06c', '#ffe89a']; for (const [x, y, rx, ry] of [[-66, -14, 56, 15], [62, -14, 60, 15], [0, -22, 78, 22]]) blob(b, x, y, rx + 3, ry + 3, INK); for (const [x, y, rx, ry] of [[-66, -14, 56, 15], [62, -14, 60, 15], [0, -22, 78, 22]]) { blob(b, x, y, rx, ry, T3[0]); blob(b, x - 2, y - 3, rx - 4, ry - 3, T3[1]); } for (let k = 0; k < 150; k++) { const u = rnd(k, 1) * 2 - 1, x = u * 116, y = -4 - rnd(k, 2) * 34 * (1 - u * u * .75), w = 8 + rnd(k, 3) * 12, s = rnd(k, 4) - .5; line(b, x, y, x + w, y + s * 9, 2, T3[1 + k % 3]); if (k % 5 === 0) line(b, x, y + 2, x + w, y + 2 + s * 9, 2, T3[0]); } for (const [x, y, X, Y] of [[-118, -4, -132, -12], [118, -6, 134, -10], [-60, -28, -72, -38], [70, -26, 84, -36], [10, -44, 18, -54]]) line(b, x, y, X, Y, 2, T3[2]); }; ODD.dongrom.near = -80; ODD.dongrom.pad = 160;
// One old weapon after the other. (x, y): where it stands, a: how it leans.
const PIECE = {
  lao: d => { rod(d, 0, 0, 0, -92, 4, WOOD); for (let k = 0; k < 20; k += 2) { const w = 12 * Math.sin((k + 2) / 22 * Math.PI); d(INK, -w / 2 - 2, -116 + k, w + 4, 2); } for (let k = 0; k < 20; k += 2) { const w = 12 * Math.sin((k + 2) / 22 * Math.PI); d(STEEL[1], -w / 2, -115 + k, w, 2); d(STEEL[2], -w / 2, -115 + k, w * .4, 2); } slab(d, -4, -96, 8, 6, BRASS, 1); d('#4ab8b4', -4, -88, 4, 13); d('#86e0cc', 1, -88, 3, 9); },
  khien: d => { for (let k = 0; k < 50; k += 2) { const w = k < 28 ? 21 : 21 * Math.sqrt(1 - ((k - 28) / 23) ** 2); d(INK, -w - 3, -53 + k, w * 2 + 6, 4); } for (let k = 0; k < 46; k += 2) { const w = k < 26 ? 19 : 19 * Math.sqrt(Math.max(0, 1 - ((k - 26) / 21) ** 2)); d(STEEL[1], -w, -50 + k, w * 2, 2); d(STEEL[2], -w, -50 + k, 4, 2); d(STEEL[0], w - 5, -50 + k, 5, 2); } d('#d8a83a', -3, -48, 6, 38); d('#d8a83a', -15, -36, 30, 6); d('#ffe08c', -3, -48, 2, 38); lump(d, 0, -33, 7, 7, BRASS, 1); },
  kiem: d => { for (const s of [-1, 1]) { rod(d, s * 14, 0, -s * 6, -48, 5, STEEL); line(d, s * 14, 0, -s * 6, -48, 1, '#ffffff'); rod(d, -s * 6, -48, -s * 11, -60, 4, ['#4a1f3c', '#8a3a6c', '#c8689c']); rod(d, -s * 14, -45, s * 2, -52, 3, BRASS); } },
  roi: (d, t = 0) => { slab(d, -9, -24, 18, 18, ['#7a2f6a', '#b0508e', '#e08cc0']); lump(d, 0, -34, 11, 11, ['#b88a5a', '#e4bf86', '#fff0c8']); d('#5a2a3c', -11, -46, 22, 6); d('#5a2a3c', -8, -50, 16, 5); d(INK, -6, -36, 4, 5); d(INK, 3, -36, 4, 5); d('#e0584a', -8, -31, 4, 2); d('#e0584a', 5, -31, 4, 2); d(INK, -3, -29, 7, 2); for (const s of [-1, 1]) { rod(d, s * 10, -20, s * 17, -8, 3, PALE); rod(d, s * 5, -6, s * 9, 1, 4, PALE); } for (const s of [-1, 1]) line(d, s * 16, -8, s * 9, -62, 1, '#e8e0d0'); rod(d, -14, -62, 14, -62, 3, WOOD); },
  vong: d => { for (const [x, y] of [[-10, -17], [11, -14]]) { for (let a = 0; a < 40; a++) { const u = a / 40 * TAU; d(INK, x + Math.cos(u) * 14 - 4, y + Math.sin(u) * 14 - 4, 8, 8); } for (let a = 0; a < 40; a++) { const u = a / 40 * TAU; d(a > 22 && a < 34 ? BRASS[2] : a % 10 < 2 ? '#3f9458' : BRASS[1], x + Math.cos(u) * 14 - 2, y + Math.sin(u) * 14 - 2, 5, 5); } for (let k = 0; k < 4; k++) { const u = k / 4 * TAU + .5; d('#eafff0', x + Math.cos(u) * 18 - 2, y + Math.sin(u) * 18 - 2, 4, 4); } } },
  drone: (d, t = 0) => { for (const s of [-1, 1]) { rod(d, 0, -14, s * 20, -20, 4, STEEL); slab(d, s * 20 - 4, -26, 8, 10, ['#3a4252', '#5c6678', '#98a4b4'], 1); d(INK, s * 20 - 13, -29, 26, 4); d('#c4ccd8', s * 20 - 12, -28, 24, 2); } lump(d, 0, -13, 13, 10, ['#b86a1c', '#f0a030', '#ffd884']); blob(d, 3, -13, 6, 5, INK); blob(d, 3, -13, 4, 3, '#5fd8f0'); d('#ffffff', 1, -15, 2, 2); d(INK, -9, -3, 4, 4); d(INK, 6, -3, 4, 4); },
  bua: d => { rod(d, 0, 0, 0, -58, 5, WOOD); slab(d, -15, -72, 30, 18, STEEL); d(STEEL[0], -15, -60, 30, 3); }, riu: d => { rod(d, 0, 0, 0, -66, 5, WOOD); for (let k = 0; k < 26; k += 2) { const w = 10 + Math.sin(k / 26 * Math.PI) * 10; d(INK, 0, -70 + k, w + 3, 3); } for (let k = 0; k < 22; k += 2) { const w = 9 + Math.sin(k / 22 * Math.PI) * 10; d(STEEL[1], 2, -67 + k, w - 2, 2); d(STEEL[2], w - 3, -67 + k, 4, 2); } }, guom: d => { rod(d, 0, 4, 0, -50, 7, STEEL); d('#ffffff', -1, -48, 1, 46); rod(d, -12, -54, 12, -54, 4, BRASS); rod(d, 0, -58, 0, -70, 4, ['#4a2a2a', '#7a4238', '#b06a50']); lump(d, 0, -74, 4, 4, RED, 1); },
  cung: d => { let p = null; for (let k = 0; k <= 22; k++) { const a = -1.15 + k / 22 * 2.3, x = Math.cos(a) * 30 - 14, y = -38 + Math.sin(a) * 42; if (p) rod(d, p[0], p[1], x, y, 4, WOOD); p = [x, y]; } line(d, -2, -76, -2, 0, 1, '#f4eedc'); }, non: d => { for (let k = 0; k < 18; k += 2) { const w = 17 * Math.sqrt(1 - ((18 - k) / 19) ** 2) + 2; d(INK, -w - 2, -26 + k, w * 2 + 4, 4); d(STEEL[1], -w, -25 + k, w * 2, 3); d(STEEL[2], -w + 2, -25 + k, 5, 3); } d(INK, -22, -9, 44, 9); d(STEEL[0], -20, -7, 40, 5); d(STEEL[2], -20, -7, 40, 1); d(BRASS[1], -2, -28, 4, 20); }, hop: d => { slab(d, -24, -32, 48, 32, WOOD); for (const y of [-22, -12]) d(WOOD[0], -24, y, 48, 2); d(STEEL[1], -20, -32, 5, 32); d(STEEL[1], 15, -32, 5, 32); }, tron: d => { lump(d, 0, -21, 21, 21, WOOD); for (let a = 0; a < 34; a++) { const u = a / 34 * TAU; d(STEEL[1], Math.cos(u) * 19 - 2, -21 + Math.sin(u) * 19 - 2, 4, 4); } lump(d, 0, -21, 6, 6, STEEL, 1); for (const [x, y] of [[-11, -28], [11, -28], [-11, -14], [11, -14]]) d(BRASS[2], x - 1, y - 1, 3, 3); }
};
const lean = (c, x, y, a, name, s = 1, t = 0) => { c.save(); c.translate(x, y); c.rotate(a); if (s !== 1) c.scale(s, s); PIECE[name](px(c), t); c.restore(); };
// The heap: tall things behind, shields and chests in the middle, helmets in front. [kind, x, y, lean, size]
const HEAP = [['lao', -52, -22, -.22, 1], ['riu', -24, -46, -.12, 1.1], ['guom', 4, -58, .06, 1.1], ['lao', 40, -30, .3, 1], ['bua', 66, -22, .42, 1], ['cung', -72, -10, -.5, .95], ['guom', -40, -32, -.55, 1], ['tron', 26, -40, .1, 1.15], ['hop', -34, -20, -.06, 1.1], ['khien', -4, -26, -.1, 1.1], ['guom', 58, -14, .85, .95], ['tron', 60, -6, .2, 1], ['non', -66, -4, -.2, 1], ['bua', -18, -2, -1.25, .9], ['riu', 24, -2, 1.2, .85], ['non', 34, -2, .12, .95], ['hop', 4, 0, .04, .85]];
const heapArt = () => once('dong vk', () => canvas(260, 210, c => { const b = boxAt(c, 130, 184); for (const [x, y, rx, ry] of [[0, -26, 84, 32], [-40, -12, 52, 20], [44, -12, 52, 20]]) blob(b, x, y, rx + 3, ry + 3, INK); for (const [x, y, rx, ry] of [[0, -26, 84, 32], [-40, -12, 52, 20], [44, -12, 52, 20]]) blob(b, x, y, rx, ry, '#4a4048'); for (let k = 0; k < 40; k++) b(['#6a5c60', '#7a6a62', '#5a4e58'][k % 3], -70 + rnd(k, 1) * 140, -46 + rnd(k, 2) * 44, 10 + rnd(k, 3) * 18, 3); for (const [n, x, y, a, s] of HEAP) lean(c, 130 + x, 184 + y, a, n, s); }));
ODD.dongvk = (b, v, t, c, A) => {
  const q = calm(A); b('rgba(20, 14, 34, .34)', -96, -10, 196, 16);
  if (v.sap) {   // come down: the same things flat and all over
    for (const [x, y, rx, ry] of [[0, -14, 92, 18]]) { blob(b, x, y, rx + 3, ry + 3, INK); blob(b, x, y, rx, ry, '#4a4048'); } [['hop', -60, -18, .1, 1], ['tron', 52, -22, .1, 1.05], ['khien', -14, -22, 1.4, 1], ['guom', 20, -34, 1.7, 1], ['lao', -88, -26, 1.45, 1], ['riu', -52, -30, -1.3, .9], ['bua', 78, -34, -1.45, .9], ['non', -34, -6, .3, 1], ['cung', 66, -4, 1.2, .8], ['guom', -86, -4, 1.5, .9], ['hop', 24, -4, -.08, .9], ['non', 84, -4, -.2, .9], ['riu', 0, 0, 1.4, .8]].forEach(([n, x, y, a, s]) => lean(c, v.x + x, v.y + y, a, n, s)); return;
  }
  const el = heapArt(), sway = v.lac && !q ? Math.sin(t * 34) * 2 : 0; if (!has(A, 'sap')) { c.drawImage(el, Math.round(v.x - 130 + sway), Math.round(v.y - 184)); return; }
  // Over them, and it hangs there: the world waits for one key.
  c.fillStyle = 'rgba(20, 14, 34, .5)'; c.beginPath(); c.ellipse(v.x, v.y + 52, 112, 34, 0, 0, TAU); c.fill(); c.save(); c.translate(v.x, v.y - 4); c.transform(1, 0, 0, .8, 0, 26); c.drawImage(el, -130, -150, 260, 210); c.restore(); HEAP.slice(0, 9).forEach(([n, x, y, a, s], k) => lean(c, v.x + x * 1.35 + (k % 2 ? 12 : -10), v.y + 26 + (k % 3) * 16 - 18 + (q ? 0 : Math.sin(t * 1.6 + k) * 1.5), a * 2.4 + (k % 2 ? 1.1 : -1), n, s * .96));
}; ODD.dongvk.near = -34; ODD.dongvk.pad = 260;
// What one can take out of it. In somebody's hand it is not on the floor (acts: vk_…).
// Each of the six has a place of its own: a keg, a crate, a chopping block, a hook. What is in the hand is gone from there.
const crate = (b, x, w, h) => { slab(b, x, -h, w, h, WOOD); b(WOOD[0], x + 2, -h + 5, w - 4, 2); b(WOOD[0], x + 2, -7, w - 4, 2); line(b, x + 4, -9, x + w - 6, -h + 9, 2, WOOD[0]); };
const STAND = {
  lao: [b => { blob(b, 0, -22, 16, 6, INK); blob(b, 0, -22, 14, 4, '#2a1c14'); }, b => { slab(b, -16, -21, 32, 21, WOOD); for (const x of [-6, 5]) b(WOOD[0], x, -20, 1, 19); for (const y of [-17, -7]) { b(STEEL[0], -16, y, 32, 4); b(STEEL[2], -16, y, 32, 1); } }],
  khien: [b => { crate(b, -22, 44, 30); }], drone: [b => { crate(b, -24, 48, 20); }],
  kiem: [b => { b(INK, -21, -17, 42, 17); b(WOOD[0], -19, -15, 38, 13); for (let k = 0; k < 6; k++) b(k % 2 ? WOOD[1] : '#5a4030', -18 + k * 6, -13, 4, 11); blob(b, 0, -16, 21, 7, INK); blob(b, 0, -16, 19, 5, '#c89a68'); blob(b, 0, -16, 12, 3, '#a87848'); }],
  roi: [b => { rod(b, -15, 0, -15, -62, 5, WOOD); rod(b, -15, -61, 6, -61, 5, WOOD); slab(b, -20, -10, 36, 10, WOOD); }],
  vong: [b => { slab(b, -13, -6, 26, 6, WOOD); rod(b, 0, -4, 0, -56, 6, WOOD); rod(b, -10, -46, 10, -46, 4, WOOD); }]
};
ODD.vkcu = (b, v, t, c, A) => {
  b('rgba(20, 14, 34, .3)', -26, -4, 54, 8); STAND[v.m][0](b); const [a, s, dx, up] = {lao: [.14, .74, -3, 6], khien: [-.08, .94, 0, 0], kiem: [0, .86, 0, 14], roi: [.05, .9, 0, 10], vong: [0, .9, 0, 20], drone: [0, .95, 0, 20]}[v.m];
  if (!A.s.tale.acts?.some(q => q.k === 'vk_' + v.m)) lean(c, v.x + dx, v.y - up, a, v.m, s, t); STAND[v.m][1]?.(b);
}; ODD.vkcu.near = 2; ODD.vkcu.pad = 120;
// Two grips that look out of the bottom of the heap, one red, one green, with a small balloon carved into each.
const grip = (d, t) => { slab(d, -6, -20, 12, 22, t); d(t[0], -6, -8, 12, 2); blob(d, 0, -13, 3, 4, '#fff4d8'); d('#fff4d8', -1, -9, 1, 5); slab(d, -8, -27, 17, 8, STEEL); d(INK, 8, -20, 4, 7); };
ODD.bangsung = (b, v, t, c, A) => { if (has(A, 'cosung')) return; for (const [x, a, k] of [[-17, -.5, RED], [17, .5, GREEN]]) { c.save(); c.translate(v.x + x, v.y - 10); c.rotate(a + Math.PI); grip(px(c), k); c.restore(); } if (!calm(A) && t % 2.4 < .5) { const u = t % 2.4 / .5, x = -17 + (Math.floor(t / 2.4) % 2) * 34, r = Math.sin(u * Math.PI) * 6; b('#ffffff', x - r, -14, r * 2, 2); b('#ffffff', x - 1, -13 - r, 2, r * 2); } }; ODD.bangsung.near = 16;

// The bell room: partitions of stone, the bell on a post in the pit, what somebody drew for those who come after.
const partition = (b, w, h) => { b('rgba(10, 10, 24, .4)', -w / 2, -4, w + 6, 10); b(INK, -w / 2 - 2, -h - 34, w + 4, h + 34); b(ARCH[0], -w / 2, -30, w, 28); for (let k = 0; k < w; k += 32) { b(ARCH[1], -w / 2 + k + 1, -29, 30, 12); b(ARCH[1], -w / 2 + Math.max(0, k - 15), -15, k ? 30 : 15, 12); b(ARCH[2], -w / 2 + k + 1, -29, 30, 2); } b(STONE[0], -w / 2, -h - 32, w, h + 2); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { const u = rnd(x, y, 8), t = u > .6 ? STONE[3] : u > .3 ? '#a2adbe' : STONE[2], X = -w / 2 + x, Y = -h - 32 + y; b(t, X + 1, Y + 1, 62, 30); b(shade(t, .16), X + 1, Y + 1, 62, 2); b(shade(t, -.16), X + 1, Y + 28, 62, 3); if (u > .7) line(b, X + 20, Y + 6, X + 34, Y + 20, 2, shade(t, -.26)); if (u < .2) for (let k = 0; k < 5; k++) b(MOSS[k % 3], X + 6 + k * 9, Y + 26 - (k % 2) * 2, 7, 4); } b('#cdd6e2', -w / 2, -h - 32, w, 2); };
ODD.vachda = b => partition(b, 64, 192); ODD.vachda.near = -4; ODD.vachda.pad = 240; ODD.vachda2 = b => partition(b, 256, 64); ODD.vachda2.near = -4; ODD.vachda2.pad = 240;
ODD.chuongdong = (b, v, t, c, A) => {
  const m = A.bells ??= {}, id = v.id.slice(0, 3); if (v.reng && !m[id]) m[id] = t; if (!v.reng) delete m[id]; const u = v.reng ? t - m[id] : 9, ring = u < 2.6 && !calm(A) ? Math.sin(u * 15) * Math.exp(-u * 1.3) * .6 : 0;
  slab(b, -20, -6, 40, 60, ARCH); b(ARCH[0], -20, 14, 40, 3); b(ARCH[0], -20, 34, 40, 3); rod(b, -25, -4, -25, -66, 6, WOOD); rod(b, 25, -4, 25, -66, 6, WOOD); rod(b, -32, -66, 32, -66, 7, WOOD);
  c.save(); c.translate(v.x, v.y - 62); c.rotate(ring); const d = px(c); for (let k = 0; k < 40; k += 2) { const w = 9 + (k < 8 ? k * .7 : 5 + (k / 40) ** 3 * 10); d(INK, -w - 2, k, w * 2 + 4, 3); } for (let k = 2; k < 38; k += 2) { const w = 8 + (k < 8 ? k * .7 : 5 + (k / 40) ** 3 * 10); d(BRASS[1], -w, k, w * 2, 2); d(BRASS[2], -w + 2, k, 4, 2); d(BRASS[0], w - 5, k, 5, 2); } d(BRASS[0], -13, 12, 26, 2); d(BRASS[0], -16, 30, 32, 2); lump(d, -ring * 16, 43, 4, 4, ['#4a4a54', '#74747f', '#a4a4b0'], 1); c.restore();
  if (u < 1.6) for (let k = 0; k < 3; k++) { const r = 24 + ((u * 1.4 + k * .3) % 1) * 46; c.save(); c.globalAlpha = Math.max(0, 1 - u / 1.6) * .8; c.strokeStyle = '#fff0a8'; c.lineWidth = 3; c.beginPath(); c.arc(v.x, v.y - 40, r, 0, TAU); c.stroke(); c.restore(); }
}; ODD.chuongdong.near = 4; ODD.chuongdong.pad = 140;
HANG.dauxphan = (b, x, y) => { for (let a = 0; a < 40; a++) if (a % 5) b('#ffffff', x + Math.cos(a / 40 * TAU) * 21 - 1, y - 34 + Math.sin(a / 40 * TAU) * 21 - 1, 3, 3); for (const s of [-1, 1]) { line(b, x - 11 * s, y - 45, x + 11 * s, y - 23, 5, '#ffffff'); line(b, x - 11 * s, y - 44, x + 11 * s, y - 22, 2, '#ffe0dc'); } };
ODD.dauchan = (b, v, t, c, A) => { const beat = calm(A) ? 1 : .75 + Math.sin(t * 4) * .25; c.globalAlpha = beat; for (const s of [-1, 1]) { const x = s * 9; for (let a = 0; a < 18; a++) { const u = a / 18 * TAU; b('#ffffff', x + Math.cos(u) * 6 - 1, Math.sin(u) * 11 - 1, 3, 3); } b('#ffffff', x - 4, 4, 8, 2); } const w = v.nguoc ? 1 : -1; for (let k = 0; k < 6; k++) { const u = (k + (calm(A) ? 0 : t * 2.4 % 1)) / 6; b('#ffffff', w * (24 + u * 58) - 2, -22 - u * 108, 5, 5); } c.globalAlpha = 1; }; ODD.dauchan.near = -60; ODD.dauchan.pad = 150;

// The arrows: a slot in the wall, and what comes out of it without a pause.
HANG.loten = (b, x, y) => { slab(b, x - 25, y - 60, 50, 34, ARCH); b(DARK, x - 20, y - 54, 40, 22); for (const X of [-13, 0, 13]) { b('#4a4650', x + X - 4, y - 54, 8, 22); b('#c08a52', x + X - 1, y - 46, 3, 10); b(STEEL[2], x + X - 2, y - 38, 5, 6); } b(INK, x - 20, y - 32, 40, 2); for (const X of [-18, 12]) b('#d8443c', x + X, y - 72, 6, 9); };
ODD.manten = (b, v, t, c, A) => {
  const H = 6 * T, still = has(A, 'ngungten'); for (const x of [-34, 32]) for (let k = 0; k < H; k += 22) b('rgba(255, 255, 255, .8)', x, -H + k + 6, 3, 12); b('rgba(200, 60, 40, .13)', -30, -H, 62, H); for (let k = 0; k < 9; k++) b('rgba(30, 20, 16, .3)', -26 + rnd(k, v.so) * 48, -H + 20 + rnd(k, v.so, 2) * (H - 40), 10, 2);   // scratches in the floor
  A.arrows ??= {}; const m = A.arrows[v.so] ??= {t, y: 0}; const dt = clamp(t - m.t, 0, .1); m.t = t; if (!still) m.y += dt * 620; if (still && !m.gone) m.gone = t; if (!still) m.gone = 0; const fade = still ? Math.max(0, 1 - (t - m.gone) * 3) : 1; if (!fade) return;
  c.globalAlpha = fade; for (let k = 0; k < 11; k++) { const n = H + 70, y = -H - 40 + ((m.y * (1 + (k % 3) * .07) + k * n / 11 * 1.0 + (k * 37 % 17)) % n), x = -20 + (k * 5 % 4) * 13 + v.so; if (y > -6) continue; const h = Math.min(34, -y); b(INK, x - 3, y, 6, h); b('#d8a860', x - 1, y, 3, h); b(INK, x - 6, y - 4, 12, 9); b('#e0584a', x - 5, y - 3, 4, 7); b('#e0584a', x + 1, y - 3, 4, 7); if (h > 30) { b(INK, x - 5, y + 28, 10, 9); b(STEEL[2], x - 3, y + 28, 6, 6); } b('rgba(255, 255, 255, .3)', x, y - 22, 1, 18); } c.globalAlpha = 1;
}; ODD.manten.near = -6; ODD.manten.pad = 420;

ODD.vongphan = (b, v, t, c) => { for (const [r, w] of [[78, 3], [50, 2]]) for (let a = 0; a < 90; a++) if (a % 9 < 7) b('rgba(255, 255, 255, .8)', Math.cos(a / 90 * TAU) * r - 1, Math.sin(a / 90 * TAU) * r * .62 - 1, w, w); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(b, Math.cos(a) * 54, Math.sin(a) * 34, Math.cos(a) * 72, Math.sin(a) * 45, 2, 'rgba(255, 255, 255, .7)'); } }; ODD.vongphan.near = -90; ODD.vongphan.pad = 120;
ODD.chieu = b => { b('rgba(20, 14, 34, .24)', -52, -20, 110, 44); b(INK, -54, -24, 108, 44); b('#d9b45c', -52, -22, 104, 40); for (let k = 0; k < 40; k += 4) b(k % 8 ? '#e8c87a' : '#c89c44', -52, -22 + k, 104, 2); for (const y of [-19, 13]) b('#c8464a', -48, y, 96, 3); for (const x of [-49, 46]) b('#c8464a', x, -19, 3, 35); for (let k = 0; k < 7; k++) b('#3f9458', -40 + k * 13, -4, 6, 6); }; ODD.chieu.near = -90; ODD.chieu.pad = 90;

// ---- Who one practises on -----------------------------------------------------------------------------------
Object.assign(BITS, {bongbong: ['#c0935c', '#8f6a40', '#e4bf86'], mocnhan: ['#96643a', '#c08a52', '#e4bf86'], thachmon: ['#a9b4c6', '#7f8aa0', '#d6deea']});
const PAINT = ['#d8564c', '#e8b040', '#4fa86a', '#4f8fd0', '#c868a0'];
const OWN = {
  // A round of wood on a rope; somebody has painted a balloon on each, as on the board of a stall.
  bongbong(A, p, tr, t) {
    const c = A.ctx, q = calm(A), tone = PAINT[(p.guise || 0) % 5], sway = q ? 0 : Math.sin(t * 2 + p.x * .02) * .07, x = Math.round(p.x), y = Math.round(p.y - 6); c.fillStyle = 'rgba(8, 6, 16, .34)'; c.beginPath(); c.ellipse(x, y + 44, 14, 5, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y - 150); c.rotate(sway * .5); c.translate(0, 150); const b = px(c); for (let k = 0; k < 64; k++) { c.globalAlpha = Math.min(1, k / 26); b(k % 2 ? '#8a6a44' : '#c9a878', -1, -146 + k * 2, 3, 2); } c.globalAlpha = 1; lump(b, 0, -20, 4, 4, STEEL, 1);
    blob(b, 0, 0, 20, 20, INK); blob(b, 0, 0, 18, 18, WOOD[0]); blob(b, 0, 0, 16, 16, PALE[1]); blob(b, -2, -3, 12, 11, PALE[2]); for (const [X, Y, w] of [[-10, 7, 16], [-6, 11, 12], [-13, 2, 9]]) b(PALE[0], X, Y, w, 1); blob(b, 0, -2, 8, 9, shade(tone, -.3)); blob(b, 0, -2, 7, 8, tone); blob(b, -2, -5, 2, 3, shade(tone, .5)); b(tone, -1, 7, 3, 2); for (let k = 0; k < 3; k++) b(shade(tone, -.3), Math.round(Math.sin(k * 1.4)), 9 + k * 2, 1, 2); c.restore();
  },
  // A man of wood on a post, as people have trained with for hundreds of years: a straw hat, a plain face, two arms that end in padded fists.
  mocnhan(A, p, tr, t, dt) {
    const c = A.ctx, q = calm(A), at = clamp(p.at || 0, 0, 1), out = p.act === ACT.stun, wind = p.act === ACT.wind, hit = p.act === ACT.strike, x = Math.round(p.x), foot = Math.round(p.y + 20), left = Math.cos(p.a) < 0 ? -1 : 1; c.fillStyle = 'rgba(8, 6, 16, .42)'; c.beginPath(); c.ellipse(x, foot - 1, 34, 12, 0, 0, TAU); c.fill();
    const el = once('moc nhan', () => canvas(180, 170, () => {})), g = el.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 180, 170); g.translate(90, 150); const b = px(g);
    slab(b, -28, -9, 56, 9, ARCH); b(INK, -8, -18, 16, 12); b(WOOD[0], -6, -18, 12, 11);
    const turn = out ? (q ? .1 : Math.sin(t * 7) * .12) : wind ? -left * at * .16 : hit ? left * (1 - at) * .2 : q ? 0 : Math.sin(t * 2.2) * .02; g.save(); g.translate(0, -16); g.rotate(turn); g.translate(0, 16);
    // Arms: hanging; drawn back; out at whoever stands there.
    const arm = s => { const front = s === left, k = p.guise || 1; let X, Y; if (out) { X = s * 34; Y = -26; } else if (wind) { const u = ease(at); X = k === 1 ? s * (30 - u * 8) : s * (32 + u * 8) * (front ? -.2 + (1 - u) : 1); Y = k === 1 ? -44 - u * 54 : -44 - (front ? u * 10 : 0); if (k !== 1 && front) X = -left * (6 + u * 24); } else if (hit) { X = k === 1 ? s * 22 : front ? left * 58 : s * 30; Y = k === 1 ? -20 : -44; } else { X = s * 33; Y = -40 + (q ? 0 : Math.sin(t * 2.2 + s) * 2); } rod(b, s * 17, -54, X, Y, 7, WOOD); lump(b, X, Y, 11, 11, RED); b('#fff4d8', X - 6, Y + 5, 12, 3); };
    arm(-left); for (let k = 0; k < 62; k += 2) { const w = 20 + Math.sin(k / 62 * Math.PI) * 4; b(INK, -w - 2, -78 + k, w * 2 + 4, 3); } for (let k = 0; k < 60; k += 2) { const w = 19 + Math.sin(k / 62 * Math.PI) * 4; b(WOOD[1], -w, -77 + k, w * 2, 2); b(WOOD[2], -w, -77 + k, 5, 2); b(WOOD[0], w - 7, -77 + k, 7, 2); } for (const [X, Y, h] of [[-10, -40, 18], [4, -34, 14], [10, -44, 10], [-4, -28, 10]]) b(WOOD[0], X, Y, 2, h); for (const Y of [-30, -22]) { b(INK, -23, Y - 1, 46, 6); b(STEEL[1], -22, Y, 44, 4); b(STEEL[2], -22, Y, 44, 1); if (Y < -25) break; }
    // The face: cut with a small knife, eyes shut, as calm as whoever made it.
    for (const s of [-1, 1]) { b(WOOD[0], s * 9 - 6, -66, 12, 2); b(INK, s * 9 - 5, -58, 10, 2); b(INK, s * 9 - (s < 0 ? 7 : -5), -60, 2, 2); b(WOOD[2], s * 9 - 5, -56, 10, 1); } b(WOOD[0], 1, -64, 3, 13); b(WOOD[2], -2, -64, 3, 12); b(INK, -6, -48, 12, 2); b(WOOD[2], -5, -46, 10, 1);
    b(INK, -23, -41, 46, 9); b(RED[1], -21, -40, 42, 6); b(RED[2], -21, -40, 42, 2); b(INK, left * -20 - 5, -38, 10, 18); b(RED[1], left * -20 - 3, -37, 6, 15); for (let k = 0; k < 18; k += 2) { const w = 4 + k * 1.8; b(INK, -w - 2, -96 + k, w * 2 + 4, 3); } for (let k = 2; k < 18; k += 2) { const w = 3 + k * 1.8; b(PALE[1], -w, -96 + k, w * 2, 2); b(PALE[2], -w, -96 + k, w * .8, 2); b(PALE[0], w * .4, -96 + k, w * .6, 1); } arm(left); g.restore();
    if (tr.flash > 0 || wind && at > .55) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tr.flash > 0 ? 'rgba(255, 255, 255, .8)' : `rgba(255, 74, 58, ${.14 + .2 * Math.sin(t * 34) ** 2})`; g.fillRect(0, 0, 180, 170); }
    const j = wind && at > .75 && !q ? Math.round(Math.sin(t * 58)) : 0; c.drawImage(el, x - 90 + j, foot - 150); if (out) { c.strokeStyle = 'rgba(255, 207, 64, .85)'; c.lineWidth = 3; c.setLineDash([6, 5]); c.lineDashOffset = q ? 0 : -t * 30; c.beginPath(); c.ellipse(x, foot - 1, 40, 15, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    if (p.hp < p.maxHp) { const w = 58, y = foot - 118; c.fillStyle = INK; c.fillRect(x - w / 2 - 2, y - 2, w + 4, 8); c.fillStyle = '#3a3457'; c.fillRect(x - w / 2, y, w, 4); c.fillStyle = out ? '#ffcf40' : '#a89a90'; c.fillRect(x - w / 2, y, Math.max(1, Math.round(w * p.hp / p.maxHp)), 4); }
  },
  // The door on its own two feet: the same two leaves, arms and fists of loose blocks. k: 1 slams shut, 2 stands open, 3 stamps, 4 straight across, 5 throws, 6 kneels, 7 kneels and its lamp burns.
  thachmon(A, p, tr, t, dt) {
    const c = A.ctx, q = calm(A), at = clamp(p.at || 0, 0, 1), x = Math.round(p.x), foot = Math.round(p.y + 32), k = p.guise || 0, knee = k > 5, warm = k === 7 || has(A, 'den_san'), out = !knee && p.act === ACT.stun, wind = !knee && p.act === ACT.wind, hit = !knee && p.act === ACT.strike, go = p.act === ACT.move, side = Math.cos(p.a) < 0 ? -1 : 1, stage = A.s.dg?.stage || 1; tr.walk = (tr.walk || 0) + (go ? tr.step * .06 : 0);
    const want = knee ? .72 : out ? .22 : k === 2 && hit ? 1 : k === 2 && wind ? .12 + (q ? 0 : Math.sin(t * 40) * .04) : k === 1 && wind ? .6 * ease(at) : warm && go ? 0 : 0; tr.open = (tr.open || 0) + clamp(want - (tr.open || 0), -dt * (k === 1 ? 14 : 4), dt * (knee ? 1.6 : 9)); const open = clamp(tr.open, 0, 1), low = tr.low = (tr.low || 0) + clamp((knee && !go ? 1 : 0) - (tr.low || 0), -dt * 1.8, dt * 1.5);
    const lift = go ? Math.abs(Math.cos(tr.walk)) * 4 : 0, breath = q || go ? 0 : Math.round(Math.sin(t * (knee ? 1.6 : 2.4)) * 1.2), tilt = out ? (q ? .05 : Math.sin(t * 5) * .05) : k === 4 && hit ? side * .2 : k === 4 && wind ? -side * .15 * at : go && !q ? Math.sin(tr.walk) * .04 : 0, down = (k === 1 && hit ? 5 * (1 - at) : wind ? 3 * at : 0) + ease(low) * 26;
    c.fillStyle = 'rgba(8, 6, 16, .46)'; c.beginPath(); c.ellipse(x, foot - 1, 70, 21, 0, 0, TAU); c.fill(); if (out) { c.strokeStyle = 'rgba(255, 207, 64, .85)'; c.lineWidth = 3; c.setLineDash([7, 5]); c.lineDashOffset = -t * 30; c.beginPath(); c.ellipse(x, foot - 1, 74, 25, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    const el = once('thach mon di', () => canvas(320, 240, () => {})), g = el.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 320, 240); g.translate(160, 206); const b = px(g), lamp = warm ? 1 : knee ? .14 : [.42, .3, .18][stage - 1] ?? .3;
    for (const s of [-1, 1]) { const up = go ? Math.max(0, Math.sin(tr.walk + (s > 0 ? Math.PI : 0))) * 9 : 0, wide = low * 8; slab(b, s * (27 + wide) - 18, -20 - up, 36, 20, PALE_STONE); b(PALE_STONE[0], s * (27 + wide) - 18, -7 - up, 36, 2); b(PALE_STONE[3], s * (27 + wide) - 18, -20 - up, 36, 2); b(MOSS[1], s * (27 + wide) - 16, -21 - up, 12, 3); }
    // The body sinks behind its own knees when it goes down.
    g.save(); if (low > .02) { g.beginPath(); g.rect(-160, -206, 320, 200); g.clip(); } g.translate(0, -12); g.rotate(tilt); g.translate(0, -lift + down + breath); const face = leaves({eye: warm ? 'warm' : knee ? 'shut' : 'cold', lamp, bars: !knee && !warm, cracks: knee ? 3 : stage, t, still: q}); if (open > .02) ajar(g, 0, 0, face, open, lamp + (k === 2 && hit ? .4 : 0), t, q); else g.drawImage(face, -62, -140);
    if (open > .3) halo(g, {x: 0, y: 0}, 0, -46, (warm ? 120 : 66) * open, '255, 200, 110', q ? .6 : (warm ? .8 : .42) + Math.sin(t * (warm ? 5 : 19)) * .1);
    for (const s of [-1, 1]) { slab(b, s * 60 - 15, -112, 30, 26, PALE_STONE); b(PALE_STONE[0], s * 60 - 15, -98, 30, 2); for (let n = 0; n < 4; n++) b(MOSS[n % 3], s * 60 - 13 + n * 5, -115 + (n % 2) * 2, 6, 5); } g.restore();
    // An arm: the block at the elbow, the fist of four stones.
    const fist = s => { const main = s === side; let X = s * 80, Y = -40 + (q ? 0 : Math.sin(t * 2.2 + s) * 3); if (go) Y += Math.sin(tr.walk + (s > 0 ? 0 : Math.PI)) * 7; if (knee) { X = s * (80 - low * 6); Y = -40 + low * 28; } else if (out) { X = s * 68; Y = -14; } else if (k === 5 && main) { X = side * (wind ? 66 - at * 20 : 102); Y = wind ? -90 - at * 22 : -54; } else if (k === 3 && wind) { X = s * 66; Y = -84 - at * 52; } else if (k === 3 && hit) { X = s * 56; Y = -12; } else if (k === 1 && wind) { X = s * (80 + at * 16); Y = -66 - at * 8; } else if (k === 1 && hit) { X = s * 40; Y = -40; } else if (k === 2 && (wind || hit)) { X = s * (hit ? 92 : 68); Y = -64; } else if (k === 4) { X = s * 74 - side * (hit ? 28 : -12 * at); Y = -46; }
      const sx = s * 66, sy = -88 - lift + down + breath, ex = (sx + X) / 2 + s * 9, ey = (sy + Y) / 2 + 4; for (const f of [.3, .62]) lump(b, sx + (ex - sx) * (f + .2), sy + (ey - sy) * (f + .2), 8, 8, PALE_STONE); slab(b, ex - 11, ey - 10, 22, 20, PALE_STONE); if (k === 5 && main && wind) { blob(b, X, Y - 20, 13, 12, INK); blob(b, X, Y - 20, 11, 10, STONE[1]); blob(b, X - 3, Y - 24, 5, 3, STONE[3]); }
      slab(b, X - 18, Y - 15, 36, 29, PALE_STONE); b(PALE_STONE[3], X - 18, Y - 15, 36, 2); for (const u of [-9, 0, 9]) b(PALE_STONE[0], X + u - 1, Y - 1, 2, 13); b(PALE_STONE[0], X - 18, Y - 3, 36, 2); };
    fist(-side); fist(side);
    if (tr.flash > 0 || wind && at > .5) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tr.flash > 0 ? 'rgba(255, 255, 255, .34)' : `rgba(255, 74, 58, ${.1 + .16 * Math.sin(t * 34) ** 2})`; g.fillRect(0, 0, 320, 240); }
    const j = tr.hitT > 0 && !q ? tr.hitX : wind && at > .72 && !q ? Math.round(Math.sin(t * 58)) : 0; c.drawImage(el, x - 160 + j, foot - 206);
    if (open > .8 && k === 2 && !q) for (let n = 0; n < 11; n++) { const u = (t * 1.7 + n / 11) % 1, a = p.a + (rnd(n, 1) - .5) * 1.1, r = 40 + u * 280; c.globalAlpha = (1 - u) * .7; c.fillStyle = n % 3 ? '#cfdcf0' : '#ffffff'; c.save(); c.translate(x + Math.cos(a) * r, p.y + Math.sin(a) * r); c.rotate(a); c.fillRect(-16, -1, 32 - u * 10, 3); c.restore(); c.globalAlpha = 1; }
    if (!knee) A.bossExtra(p, tr, {top: 118, zoom: 1}, x, foot, 0, t, dt);
  }
};
const mob = P.dungeonMob;
P.dungeonMob = function (p, i, t, dt) {
  const draw = OWN[p.kind]; if (!draw) return mob.call(this, p, i, t, dt); let tr = this.tracks[i]; if (!tr || tr.kind !== p.kind || Math.hypot(p.x - tr.x, p.y - tr.y) > 260) tr = this.tracks[i] = {kind: p.kind, x: p.x, y: p.y, dist: 0, hp: p.hp, flash: 0, left: false, ghosts: [], step: 0, act: p.act};
  const lost = tr.hp - p.hp; tr.step = Math.hypot(p.x - tr.x, p.y - tr.y); tr.hp = p.hp; tr.x = p.x; tr.y = p.y; tr.act = p.act; tr.flash = Math.max(0, tr.flash - dt); tr.hitT = Math.max(0, (tr.hitT || 0) - dt); if (lost > .5 && p.kind !== 'bongbong') { this.dungeonNumber(tr, p, lost, p.kind === 'thachmon' ? 124 : 80); tr.hitX = -(tr.hitX || 3); tr.hitT = .085; } draw(this, p, tr, t, dt);
};

// What somebody carries: a bowl of noodles in front of the chest, one of the old weapons held up.
// The bowl is as wide as the chest; the near hand lies round it, the far one holds the rim. From behind only its edge looks out past the body.
P.handBowl = function (p, t, put) {
  const f = this.gripOf(this.s.players.indexOf(p), t), w = f.l ? -1 : 1, back = Math.sin(f.face) < -.1, side = Math.abs(Math.sin(f.face)) < .1, was = this.bowlAt || p, go = Math.hypot(p.x - was.x, p.y - was.y) > .2 && !calm(this); this.bowlAt = {x: p.x, y: p.y};
  put(p.x, p.y + (back ? 14 : 18), 60, () => {
    const c = this.ctx, [hi, low] = p.tankId === 'green' ? ['#fdf0de', '#dcb4a8'] : ['#ffd9a4', '#cf9a7c'];
    c.save(); c.translate(Math.round(p.x) + w * (back ? 9 : side ? 11 : 9), Math.round(p.y) + 4 + (go ? Math.round(Math.sin(t * 15) * .8) : 0)); c.scale(w, 1); const b = (col, ...r) => { c.fillStyle = col; c.fillRect(...r); };
    b(INK, -8, -8, 16, 5); b(INK, -7, -3, 14, 2); b(INK, -5, -1, 10, 2);                                       // the rim, the belly, the foot
    b('#e0a832', -6, -10, 12, 2); b('#ffd05a', -6, -9, 12, 2); b('#fff0a8', -5, -10, 4, 1); b('#fff0a8', 0, -9, 3, 1); b('#ffffff', 0, -11, 5, 2); b('#e4e0ea', 0, -9, 5, 1); b('#ff9a2e', 2, -11, 2, 1); b('#5fb85a', -5, -11, 2, 1); b('#5fb85a', -2, -10, 2, 1);
    b('#fffaf0', -7, -7, 14, 1); b('#dfe6f6', -7, -6, 14, 2); b('#d8443c', -7, -5, 14, 1); b('#dfe6f6', -6, -4, 12, 1); b('#b9c6e0', -6, -3, 12, 1); b('#b9c6e0', -4, -2, 8, 1);
    if (!back) { b(INK, -9, -5, 5, 5); b(hi, -8, -4, 3, 2); b(low, -8, -2, 3, 1); b(hi, -5, -4, 1, 1); b(hi, 6, -7, 2, 2); b(low, 6, -5, 2, 1); }
    if (!calm(this)) for (let k = 0; k < 2; k++) { const u = (t * .6 + k / 2) % 1; b(`rgba(255, 255, 255, ${Math.sin(u * Math.PI) * .6})`, -3 + k * 5 + Math.round(Math.sin(u * 5 + k) * 2), -14 - Math.round(u * 9), 2, 3); }
    c.restore();
  });
};
P.handTool = function (p, name, w, t, put) {
  if (!PIECE[name]) return; const q = calm(this), [dx, dy, a, s] = {lao: [13, 30, .12, .82], khien: [13, 12, -.06, .9], kiem: [13, -2, .3, .82], roi: [15, 2, 0, .9], vong: [14, -4, 0, .9], drone: [16, -18, 0, .95]}[name], wob = q ? 0 : name === 'khien' ? Math.sin(t * 30) : name === 'drone' ? Math.sin(t * 7) * 3 : name === 'vong' ? Math.sin(t * 5) * 1.5 : Math.sin(t * 4) * .8;
  put(p.x, p.y + 17, 130, () => lean(this.ctx, Math.round(p.x + dx * w), Math.round(p.y + dy + wob), (name === 'vong' && !q ? t * 6 : a) * w, name, s, t));
};

// ==== Outside: the stop with the lamp, and the road in the mist ===============================================
const wrap = (v, n) => ((v % n) + n) % n, NIGHT = ['#131830', '#192040', '#212b50', '#2c3860', '#3a4870', '#4a5a82'];
// Night over a land one cannot see: bands, two rows of trees, rolls of mist before them. off: how far one has come (0 when one stands).
function sky(b, x, y0, w, h, S, off = 0) {
  for (let v = 0; v < h; v += 4) { const u = v / h * 5, i = Math.min(4, u | 0), f = u - i; b(NIGHT[i], x, y0 - h + v, w, 4); if (f > .4) for (let k = (v / 4 % 2) * 4; k < w; k += f > .7 ? 8 : 16) b(NIGHT[i + 1], x + k, y0 - h + v, 4, 4); }
  for (const [n, gap, tone, tall, go] of [[0, 58, '#202a4e', 62, .1], [1, 82, '#182040', 88, .22]]) { const all = Math.ceil((w + 200) / gap) * gap; for (let k = 0; k < all / gap; k++) { const X = x - 100 + wrap(k * gap + rnd(k, n, S) * 40 - off * go, all), H = tall * (.6 + rnd(k, n, S + 1) * .6); b(tone, X - 3, y0 - H * .5, 6, H * .5 + 20); for (let j = 0; j < 4; j++) blob(b, X + (rnd(k, j, 3) - .5) * 22, y0 - H * .55 - j * H * .12, 24 - j * 4, 11 - j, tone); } }
  for (let r = 0; r < 3; r++) { const gap = 74, all = Math.ceil((w + 220) / gap) * gap; for (let k = 0; k < all / gap; k++) blob(b, x - 110 + wrap(k * gap + rnd(k, r, S) * 50 - off * (.16 + r * .1), all), y0 - 26 + r * 12, 58 + rnd(k, r, S + 1) * 30, 10 + r * 3, ['#33406a', '#425079', '#53628a'][r]); }
}
const tuft = (b, x, y, k, tones = ['#22403c', '#33584c', '#4a7560']) => { for (let j = 0; j < 5; j++) { const h = 8 + rnd(k, j) * 12; line(b, x + j * 4 - 8, y, x + j * 4 - 8 + (rnd(k, j, 2) - .5) * 10, y - h, 2, tones[j % 3]); } };
// The road: packed earth, two ruts, pebbles.
function road(b, x, y, w, h, S, off = 0) {
  b('#2c3a44', x, y - 8, w, h + 16); b('#544a50', x, y, w, h); b('#655a5c', x, y + 4, w, h - 12); for (const v of [.34, .74]) { b('#403840', x, y + h * v, w, 9); b('#4a4148', x, y + h * v, w, 2); b('#766a68', x, y + h * v + 9, w, 2); } const n = Math.ceil(w / 30), all = n * 30; for (let k = 0; k < n * 2; k++) { const X = x + wrap(k * 15 + rnd(k, S) * 30 - off, all), Y = y + 6 + rnd(k, S, 2) * (h - 16), s = 3 + rnd(k, S, 3) * 5; b(INK, X, Y + 1, s + 2, s * .6 + 1); b(k % 2 ? '#8c8288' : '#7a7078', X, Y, s + 1, s * .6); } for (let k = 0; k < n; k++) { const X = x + wrap(k * 30 + rnd(k, 9) * 26 - off, all); tuft(b, X, y + 2, k + S); tuft(b, X + 14, y + h + 8, k + S + 40); }
}
LOOKS.tram = {dim: .46, tone: '12, 14, 42', unlit: 1, open: true, floor: 'hamda', wild: (c, b, {r, x0, y0, W, H}) => {
  b('#2c3a44', 0, y0 - 130, W + 120, H + 260); sky(b, x0 - 60, y0 + 34, W + 120, 164, 3); b('#263840', x0 - 60, y0 + 34, W + 120, H + 60); for (let k = 0; k < 90; k++) { const X = x0 - 40 + rnd(k, 1) * (W + 80), Y = y0 + 44 + rnd(k, 2) * (H - 30); b(k % 2 ? '#2c4446' : '#213238', X, Y, 14 + two(rnd(k, 3) * 20), 4); if (k % 3 === 0) tuft(b, X, Y, k); } road(b, x0 - 60, y0 + 1.05 * T, W + 120, 104, 5);
  // The platform: the same stone as inside, three steps of it standing free in the grass.
  const X = x0 + 1.4 * T, Y = y0 + 3.15 * T, w = W - 2.8 * T, h = H - 3.15 * T + 6; b(INK, X - 4, Y - 4, w + 8, h + 14); c.save(); c.beginPath(); c.rect(X, Y, w, h); c.clip(); FLOORS.hamda(c, b, X, Y, w, h, {}, {id: 'ten', x0: 7, w: 13, h: 6}); c.restore(); b(STONE[3], X, Y, w, 3); b(ARCH[0], X, Y + h - 2, w, 10); for (let k = 0; k < 26; k++) { const s = k % 2; tuft(b, s ? X - 6 : X + w + 8, Y + 14 + k * h / 27, k); tuft(b, X + 10 + k * w / 26, Y + h + 12, k + 60); }
}};
LOOKS.duongsuong = {wild: (c, b, {x0, y0, W, H}) => { b('#2c3a44', x0 - 60, y0 - 130, W + 120, H + 190); }, dim: .2, tone: '12, 14, 42', unlit: 1, open: true};
// The ride: everything goes by, the near things fast, the far ones hardly at all. thayquan: the lights of the inn.
function drive(A, r, t) {
  const c = A.ctx, b = px(c), x0 = r.X0 - 60, w = r.X1 - r.X0 + 120, y0 = r.Y0, off = A.s.dg?.trek?.things.find(q => q.k === 'xe')?.dist ?? 0, H = r.Y1 - r.Y0; c.save(); c.beginPath(); c.rect(x0, y0 - 130, w, H + 190); c.clip(); const mid = y0 + 190; sky(b, x0, mid, w, 320, 5, off);
  if (has(A, 'thayquan')) { const at = A.quanAt ??= t, u = calm(A) ? 1 : ease(Math.min(1, (t - at) / 6)), X = x0 + w * (.86 - .1 * u), Y = mid - 14, g = c.createRadialGradient(X, Y - 26, 4, X, Y - 26, 130); g.addColorStop(0, `rgba(255, 190, 96, ${.5 * u})`); g.addColorStop(1, 'rgba(255, 190, 96, 0)'); c.globalAlpha = u; b('#141a32', X - 44, Y - 42, 88, 50); for (let k = 0; k < 26; k += 2) b('#0f1428', X - 54 + k * 1.6, Y - 42 - k, 108 - k * 3.2, 2); b('#0f1428', X + 20, Y - 82, 10, 30); for (const [i, j, W, h] of [[-34, -30, 14, 16], [-10, -30, 18, 34], [18, -30, 14, 16]]) { b(AMBER[1], X + i, Y + j, W, h); b(AMBER[2], X + i + 2, Y + j + 2, W - 4, h - 4); b('#141a32', X + i + W / 2 - 1, Y + j, 2, h); } b(AMBER[2], X - 58, Y - 34, 8, 10); b('#0f1428', X - 56, Y - 24, 3, 32); c.fillStyle = g; c.globalCompositeOperation = 'lighter'; c.fillRect(X - 130, Y - 156, 260, 260); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } else A.quanAt = undefined;
  b('#263840', x0, mid, w, H); for (let r2 = 0; r2 < 3; r2++) for (let k = 0; k < 16; k++) { const X = x0 - 40 + wrap(k * 74 + r2 * 31 - off * (.42 + r2 * .16), 16 * 74); tuft(b, X, mid + 12 + r2 * 14, k + r2 * 20); }
  // Old lamp posts: none of them burns.
  for (let k = 0; k < 3; k++) { const X = x0 - 60 + wrap(k * 430 - off * .62, 1290), Y = mid + 30; b('#10142a', X - 3, Y - 96, 6, 98); b('#10142a', X - 10, Y - 118, 20, 24); b('#26304e', X - 6, Y - 114, 12, 16); b('#10142a', X - 13, Y - 122, 26, 5); }
  road(b, x0, y0 + 4.02 * T, w, 116, 5, off); for (let k = 0; k < 12; k++) { const X = x0 - 60 + wrap(k * 106 - off * 1.5, 12 * 106), Y = y0 + 6.7 * T + (k % 3) * 24; for (let j = 0; j < 3; j++) blob(b, X + j * 22 - 22, Y + 14 - j % 2 * 8, 30, 20, '#152030'); tuft(b, X, Y - 2, k, ['#152030', '#1c2a3a', '#24364a']); } c.restore();
}
// The lamp of the stop: a post with a small house on top, and a board on it that somebody has written on.
ODD.dentram = (b, v, t, c, A) => {
  const on = has(A, 'den_tram'), open = has(A, 'nap_tram'); b('rgba(10, 10, 24, .4)', -26, -6, 56, 11); slab(b, -20, -14, 40, 14, ARCH); slab(b, -14, -24, 28, 11, ARCH); b(INK, -7, -124, 14, 102); b(WOOD[0], -5, -124, 10, 100); b(WOOD[1], -5, -124, 6, 100); b(WOOD[2], -5, -124, 2, 100); for (const y of [-96, -40]) b(WOOD[0], -5, y, 10, 2);
  slab(b, -22, -84, 44, 40, ['#6a4a34', '#a87e58', '#cba478']); for (let r = 0; r < 4; r++) hand(b, -18, -78 + r * 9, r === 3 ? 22 : 34, r + 3, r > 1, '#2a2028'); b(STEEL[1], -19, -82, 3, 3); b(STEEL[1], 16, -82, 3, 3);
  b(INK, -20, -162, 40, 40); b(ARCH[1], -18, -160, 36, 36); b(on ? '#5a3a22' : DARK, -14, -156, 28, 28); if (on) { b('#a8662a', -11, -152, 22, 24); amber(b, 0, -140, 1.6); if (!calm(A)) b(AMBER[3], -1, -146 - Math.round(Math.sin(t * 11) * 1.5), 3, 6); } else if (!open) for (const x of [-8, 0, 8]) b(STEEL[0], x, -156, 2, 28); b(INK, -14, -143, 28, 2); for (let k = 0; k < 16; k += 2) { const w = 26 - k * 1.5; b(INK, -w - 2, -164 - k, w * 2 + 4, 3); b(ARCH[k < 4 ? 0 : 1], -w, -164 - k, w * 2, 2); b(ARCH[2], -w, -164 - k, w * .6, 2); } b(INK, -3, -186, 6, 8); if (on) halo(c, v, 0, -140, 170, '255, 190, 96', calm(A) ? .5 : .46 + Math.sin(t * 7) * .05);
}; ODD.dentram.near = -4; ODD.dentram.pad = 240; GLOW.dentram = (q, f) => f.has('den_tram') ? 620 : 0;
ODD.bientram = (b, v, t, c) => { b('rgba(10, 10, 24, .34)', -36, -4, 74, 8); for (const x of [-26, 20]) { b(INK, x - 1, -50, 8, 50); b(WOOD[0], x + 1, -50, 4, 48); b(WOOD[2], x + 1, -50, 1, 48); } slab(b, -36, -58, 72, 24, ['#6a4a34', '#a87e58', '#cba478']); words(c, 'TRẠM ĐÈN', v.x, v.y - 41, 12, '#2a2028'); b(MOSS[1], -34, -60, 16, 4); }; ODD.bientram.near = -4; ODD.bientram.pad = 90;
// A door at the edge of the mist, with nothing round it: somebody at home has opened it. She stands there in her night things, one hand on the frame.
ODD.cuanha = (b, v, t, c, A) => {
  if (A.nhaAt?.s !== A.s.tale) A.nhaAt = {s: A.s.tale, t}; const u = calm(A) ? 1 : ease(Math.min(1, (t - A.nhaAt.t) / .8)); halo(c, v, 0, -50, 210 * u, '255, 206, 130', .55); c.save(); c.globalAlpha = u;
  for (let k = 0; k < 44; k += 4) b(`rgba(255, 214, 140, ${.34 * (1 - k / 44)})`, -34 - k * .7, k, 68 + k * 1.4, 4); b(INK, -44, -118, 88, 120); b('#3f6a86', -42, -116, 84, 118); b('#6a9ab4', -42, -116, 84, 3); b(INK, -34, -108, 68, 110); b('#f0b45c', -32, -106, 64, 108); b('#ffd88a', -26, -100, 52, 100); b('#fff0c0', -18, -92, 36, 90); b('#d8944a', -32, -10, 64, 12);
  // The leaf of the door, swung inwards; a shelf with bowls behind her.
  b('#7a4a2c', -32, -106, 13, 106); b('#a06a40', -32, -106, 4, 106); b('#c98a52', 6, -84, 24, 4); for (let k = 0; k < 3; k++) b('#ffffff', 8 + k * 8, -90, 6, 6);
  const X = 4, Y = -4, wave = calm(A) ? 0 : Math.round(Math.sin(t * 5) * 2); blob(b, X, Y - 34, 12, 12, INK); b(INK, X - 10, Y - 26, 20, 28); blob(b, X, Y - 33, 9, 9, '#f4c8a0'); for (let k = 0; k < 8; k += 2) b('#2a1c24', X - 10 + (k < 2 ? 2 : 0), Y - 44 + k, 20 - (k < 2 ? 4 : 0), 2); b('#2a1c24', X - 11, Y - 38, 4, 14); b('#2a1c24', X + 7, Y - 38, 4, 14); b(INK, X - 5, Y - 33, 2, 4); b(INK, X + 3, Y - 33, 2, 4); b('#d88a74', X - 2, Y - 27, 4, 1); b('#f0d060', X - 8, Y - 24, 16, 17); b('#fff0a8', X - 8, Y - 24, 4, 17); b('#d8a840', X - 8, Y - 9, 16, 2); b('#f4c8a0', X - 6, Y - 7, 4, 6); b('#f4c8a0', X + 2, Y - 7, 4, 6); b('#d8564c', X - 7, Y - 2, 5, 3); b('#d8564c', X + 2, Y - 2, 5, 3); rod(b, X - 8, Y - 20, X - 16, Y - 28 + wave, 3, ['#d8a080', '#f4c8a0', '#ffe0c0']); c.restore();
}; ODD.cuanha.near = -30; ODD.cuanha.pad = 260; GLOW.cuanha = () => 420;

// ==== What moves, what shines, what is heard =================================================================
const DEEP = new Set(['nhatro', 'nhapmon']), mine = (A, s) => DEEP.has(s?.tale?.x?.id) ? ExploreArt.own(A, s) : null;
const block = P.trekBlock, ground = P.dungeonGround, light = P.dungeonLight, hud = P.dungeonHud, burst = P.dungeonBurst, start = P.dungeonStart;
P.dungeonStart = function (s) { start.call(this, s); this.thay = this.thach = this.sanAt = this.nhaAt = this.bells = this.arrows = this.fan = this.power = this.bowlAt = this.ham = this.bongAt = null; this.quanAt = undefined; };
// What changes a wall: which lamp burns, whose cage is open.
// What burns in a room, for the light on its stones (lamp-art.js).
LOOKS.nhapmon.fires = (r, f) => f.has('toi') ? [] : r.things.flatMap(q => q.k === 'duocda' && burns(f, q) ? [{x: q.x, y: q.y - 78, foot: r.Y0 + 14, r: 290, p: .66}] : q.k === 'denvach' && f.has('den_' + q.room) ? [{x: q.x, y: q.y - 45, foot: r.Y0 + 14, r: 450, p: .9}] : []);
LOOKS.tram.fires = (r, f) => { const q = f.has('den_tram') && r.things.find(q => q.k === 'dentram'); return q ? [{x: q.x, y: q.y - 90, foot: q.y + 6, r: 520, p: .95}] : []; };
LOOKS.tram.key = f => f.has('den_tram') ? 'den' : '';
LOOKS.nhapmon.key = f => (f.has('toi') ? 'toi' : '') + [...f].filter(k => /^(nap_|den_|duoc\d)/.test(k)).join();
ExploreArt.kit.LAMPS.red = f => f.has('lua') && f.has('cupdien') ? 'nho' : '';   // the lighter in his hand, at the table in the dark
P.trekBlock = function (w, s, t, put) {
  const first = !this.housePut; block.call(this, w, s, t, put); const r = first && mine(this, s); if (r?.look !== 'nhapmon') return; const q0 = calm(this), f = {has: k => has(this, k)};
  for (const q of r.things) if (q.k === 'duocda' && burns(f, q)) put(q.x, q.y - 30, 160, () => flame(this.ctx, q.x, q.y - 78, q0 ? 1 : t + q.x * .1, .85)); else if (q.k === 'denvach' && f.has('den_' + q.room)) put(q.x, q.y - 30, 160, () => flame(this.ctx, q.x, q.y - 45, q0 ? 1 : t + q.x * .1, 1.15));
};
P.dungeonGround = function (s, t, dt, inView) { this.schoolT = t; ground.call(this, s, t, dt, inView); const r = mine(this, s); if (r?.look === 'gieng') shaft(this, r, t); else if (r?.look === 'duongsuong') drive(this, r, t); };
// The gold line round what one is asked to touch, when the story names it (tale.js: use, lit).
for (const k of ['denvach', 'daykeo', 'bepda', 'dentram']) (P.litPaint ||= {})[k] = function (c, s, t, n) { const r = ExploreArt.own(stageOf, s), q = r?.things.filter(o => o.k === k).sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y))[0]; if (!q) return n; if (c) { const f = {has: w => has(stageOf, w)}; if (HANG[k]) HANG[k](px(c), q.x, q.y, q, f, c); else if (k === 'dentram') { const b = boxAt(c, q.x, q.y); b('#fff', -20, -162, 40, 40); b('#fff', -7, -124, 14, 124); b('#fff', -28, -182, 56, 20); } else ODD[k](boxAt(c, q.x, q.y), q, 1, c, stageOf); } return {x: q.x, y: q.y}; };
P.litPaint.thachmon = function (c, s, t, n) { if (c) { const b = boxAt(c, n.x, n.y); b('#fff', -20, -60, 40, 44); } return n; };
let stageOf = null; const touched = P.touched; P.touched = function (...a) { stageOf = this; return touched.apply(this, a); };

// Mist: one roll of it, in steps, drawn once and pushed about.
const roll = () => once('cuon suong', () => canvas(260, 84, c => { const b = px(c); for (let k = 0; k < 26; k++) { const u = (k + .5) / 26, x = 26 + u * 208, bell = Math.sin(u * Math.PI), rx = 16 + bell * 20 + rnd(k, 1) * 10, ry = 6 + bell * 13 + rnd(k, 2) * 5, y = 50 - bell * 12 + (rnd(k, 3) - .5) * 16; blob(b, x, y, Math.min(rx, x - 2, 258 - x), ry, `rgba(170, 188, 216, ${.07 + bell * .07})`); } }));
P.dungeonLight = function (s, ...a) {
  const r = mine(this, s); if (!r) return light.call(this, s, ...a); const [, Z, camX, camY, t, dt] = a, c = this.ctx, q = calm(this), X = v => (v - camX) * Z, Y = v => (v - camY) * Z, on = w => has(this, w), burning = on('den_' + r.id), W0 = r.X1 - r.X0, H0 = r.Y1 - r.Y0;
  // Dark and mist go back slowly once a lamp burns; in another room they start afresh.
  const m = this.ham?.id === r.id ? this.ham : this.ham = {id: r.id, dim: null, mu: burning ? 0 : 1}, want = r.look === 'tram' ? burning ? .16 : .5 : r.id === 'kho' ? on('toi') ? .86 : .2 : burning ? .2 : r.id === 'thi' ? .46 : .42; m.dim = m.dim === null || q ? want : m.dim + (want - m.dim) * Math.min(1, dt * 2.2); m.mu += clamp((burning ? 0 : 1) - m.mu, -dt * .8, dt * .8);
  LOOKS.nhatro.dim = on('cupdien') ? on('lua') ? .74 : .82 : .06; LOOKS.nhapmon.dim = LOOKS.tram.dim = m.dim; light.call(this, s, r.look === 'nhatro' && on('cupdien') ? null : a[0], ...a.slice(1));
  const el = roll(), puff = (x, y, w, al) => { if (al < .02) return; c.globalAlpha = Math.min(1, al); c.drawImage(el, X(x - w / 2), Y(y - w * .16), w * Z, w * .32 * Z); c.globalAlpha = 1; }, drift = q ? 0 : t;
  if (r.look === 'nhapmon' && !on('toi')) { const f = {has: on}; c.save(); c.globalCompositeOperation = 'lighter'; for (const w of r.things) { const big = w.k === 'denvach' ? burning ? 1.7 : 0 : w.k === 'duocda' && burns(f, w) ? 1 : 0; if (!big) continue; const x = X(w.x), y = Y(w.y - 10), R = 150 * big * Z, k = q ? 1 : 1 + Math.sin(t * 9 + w.x) * .05, g = c.createRadialGradient(x, y, 4, x, y, R); g.addColorStop(0, `rgba(255, 170, 74, ${.2 * k})`); g.addColorStop(.5, `rgba(255, 150, 60, ${.08 * k})`); g.addColorStop(1, 'rgba(255, 150, 60, 0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); } c.restore(); }
  if (r.look === 'nhapmon' && !on('toi') && m.mu > 0) {
    c.save(); c.beginPath(); c.rect(X(r.X0), Y(r.Y0 - 102), W0 * Z, (H0 + 102) * Z); c.clip(); const thick = r.id === 'thi' ? 1.25 : 1, n = Math.ceil(W0 / 110);
    for (let k = 0; k < n; k++) puff(r.X0 - 120 + wrap(k * 122 + drift * (5 + k % 3 * 3), W0 + 240), r.Y0 - 18 + (k % 3) * 14, 250 + k % 2 * 50, .62 * m.mu * thick); for (let k = 0; k < n; k++) puff(r.X0 - 120 + wrap(k * 131 - drift * (6 + k % 2 * 4), W0 + 240), r.Y1 - 6 - (k % 2) * 16, 280, .5 * m.mu * thick);
    for (let k = 0; k < H0 / 90; k++) for (const e of [0, 1]) puff(e ? r.X1 - 8 : r.X0 + 8, r.Y0 + 60 + k * 90 + Math.sin(drift * .4 + k + e) * 14, 220, .46 * m.mu * thick); if (r.id === 'thi') for (let k = 0; k < 8; k++) puff(r.X0 - 120 + wrap(k * 167 + drift * (9 + k % 3 * 4), W0 + 240), r.Y0 + 90 + (k * 97) % (H0 - 130), 270, .4 * m.mu);
    // It lies on the lower half of what is written, over the second bell's marks, round whoever does not wake.
    for (const w of r.things) if (w.k === 'chuvach' && !w.dau) for (let k = 0; k < 3; k++) puff(w.x - 24 + k * 24 + Math.sin(drift * .5 + k * 2) * 5, w.y - 42 + (k % 2) * 6, 150, 1.1 * m.mu); if (r.id === 'chuong' && !on('phan1')) for (const [x, y] of [[10.6, -.55], [10.6, -.35], [8.25, 4.05], [8.25, 4.3]]) puff(r.X0 + x * T + Math.sin(drift * .6 + y) * 5, r.Y0 + y * T, 130, 1); if (r.id === 'cuu') for (const [x, y] of [[2.9, 5.7], [3.6, 6.1], [2.6, 6.3]]) puff(r.X0 + x * T + Math.sin(drift * .5 + y) * 6, r.Y0 + y * T, 170, .66 * m.mu); c.restore();
  } else if (r.look === 'tram') { for (let k = 0; k < 10; k++) for (const e of [0, 1]) puff((e ? r.X1 + 6 : r.X0 - 6) + Math.sin(drift * .3 + k * 1.7) * 22, r.Y0 - 40 + k * 70, 330, .62 + .3 * m.mu); for (let k = 0; k < 9; k++) puff(r.X0 - 150 + wrap(k * 148 + drift * (8 + k % 3 * 5), W0 + 300), r.Y0 + 10 + (k % 3) * 16, 300, .4 + .2 * m.mu); for (let k = 0; k < 8; k++) puff(r.X0 - 150 + wrap(k * 171 - drift * 7, W0 + 300), r.Y0 + 170 + (k * 83) % 330, 260, .14 + .24 * m.mu); }
  else if (r.look === 'duongsuong') { for (let k = 0; k < 7; k++) puff(r.X0 - 200 + wrap(k * 190 - drift * (46 + k % 3 * 22), W0 + 400), r.Y0 + 200 + (k * 71) % 260, 330, .34); for (let k = 0; k < 5; k++) puff(r.X0 - 200 + wrap(k * 260 - drift * 120, W0 + 400), r.Y1 - 20 - k % 2 * 30, 420, .5); }
  // The little flame of the lighter: at his hand at the table, later in the hand of whoever plays.
  if (on('lua')) { const f = r.look === 'nhatro' ? (s.tale.folk || []).find(o => o.kind === 'red') : s.players[this.me]; if (f) { const l = r.look === 'nhatro' ? -1 : Math.cos(f.aimAngle ?? f.a ?? 0) < 0 ? -1 : 1, x = X(f.x + l * 17), y = Y(f.y - 9), g = c.createRadialGradient(x, y, 1, x, y, 90 * Z); g.addColorStop(0, `rgba(255, 190, 90, ${r.look === 'nhatro' ? .2 : .34})`); g.addColorStop(1, 'rgba(255, 170, 70, 0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - 90 * Z, y - 90 * Z, 180 * Z, 180 * Z); c.restore(); const b = (tone, i, j, w, h) => { c.fillStyle = tone; c.fillRect(Math.round(x + i * Z), Math.round(y + j * Z), Math.ceil(w * Z), Math.ceil(h * Z)); }, k = q ? 0 : Math.sin(t * 21) * .8; b(INK, -3, 0, 6, 9); b(STEEL[1], -2, 1, 4, 7); b('#d8564c', -2, 4, 4, 4); b(AMBER[1], -2, -8 + k, 4, 8 - k); b(AMBER[2], -1, -6 + k, 2, 6 - k); b(AMBER[3], -1, -3, 1, 2); } }
  // Those who held the two guns before: pale, they roll out from under the heap first, again and again, while the world waits for one key.
  if (on('hinhbong')) { const at = this.bongAt ??= t; s.players.forEach((p, i) => { if (p.team !== 'hero' || !p.alive || p.away) return; const u = q ? .4 : Math.max(0, t - at - .5) % 1.9, k = Math.min(1, u / .55), al = q ? .7 : u < 1 ? .85 : Math.max(0, .85 - (u - 1) * 1.6), w = Math.PI / 2 + (p.tankId === 'red' ? .42 : -.42); for (const [d, o] of [[k, al], [k - .16, al * .35], [k - .32, al * .16]]) { if (d < 0 || t - at < .5) continue; const g = once('hinh bong', () => canvas(96, 96, () => {})), G = g.getContext('2d'); G.setTransform(1, 0, 0, 1, 0, 0); G.globalCompositeOperation = 'source-over'; G.clearRect(0, 0, 96, 96); window.HeroArt?.drawHeroSprite(G, p.tankId, {aimAngle: w, moveAngle: w, walk: 0, moving: false, rolling: d < 1, rollProgress: d, rollAngle: w, time: t, shield: 0, showShadow: false, ringsHeld: 2, footX: 48, footY: 72, scale: 1}); G.setTransform(1, 0, 0, 1, 0, 0); G.globalCompositeOperation = 'source-in'; G.fillStyle = '#cfe2ff'; G.fillRect(0, 0, 96, 96); const e = d * (2 - d) * 150, S = 4 / 3; c.globalAlpha = o; c.imageSmoothingEnabled = false; c.drawImage(g, X(p.x + Math.cos(w) * e - 48 * S), Y(p.y + 16 + Math.sin(w) * e - 72 * S), 96 * S * Z, 96 * S * Z); c.globalAlpha = 1; } }); } else this.bongAt = null;
  if (r.look === 'nhatro') {
    // Rain behind the bars of the window; when everything else has gone quiet it stops as well.
    const w = r.things.find(o => o.k === 'cuamua'); c.save(); c.beginPath(); c.rect(X(w.x - 32), Y(w.y - 90), 64 * Z, 50 * Z); c.clip(); if (!on('imang')) for (let k = 0; k < 26; k++) { const u = ((q ? .4 : t * 1.9) + rnd(k, 1)) % 1; c.fillStyle = k % 3 ? 'rgba(170, 205, 255, .5)' : 'rgba(224, 240, 255, .8)'; c.fillRect(X(w.x - 36 + rnd(k, 2) * 74 - u * 9), Y(w.y - 100 + u * 66), Math.max(1, 1.4 * Z), 9 * Z); } c.restore();
    c.fillStyle = '#c4ccd8'; for (const o of [-16, 0, 16]) c.fillRect(X(w.x + o - 1), Y(w.y - 90), 3 * Z, 50 * Z); c.fillStyle = INK; for (const o of [-16, 0, 16]) c.fillRect(X(w.x + o + 2), Y(w.y - 90), Z, 50 * Z);
    // The seam of a door in the floor, where no door has ever been, and light in it.
    if (on('hesang') && !on('cuasan')) { const o = {x: r.X0 + 5 * T, y: r.Y0 + 3.86 * T}, k = q ? 1 : .75 + Math.sin(t * 9) * .25; c.save(); c.globalCompositeOperation = 'lighter'; for (const [g, al] of [[10, .16], [5, .3], [2, .9]]) { c.strokeStyle = `rgba(255, 214, 130, ${al * k})`; c.lineWidth = g * Z; c.strokeRect(X(o.x - 96), Y(o.y - 50), 192 * Z, 100 * Z); c.beginPath(); c.moveTo(X(o.x), Y(o.y - 50)); c.lineTo(X(o.x), Y(o.y + 50)); c.stroke(); } const e = c.createLinearGradient(0, Y(o.y - 150), 0, Y(o.y + 50)); e.addColorStop(0, 'rgba(255, 200, 110, 0)'); e.addColorStop(1, `rgba(255, 200, 110, ${.26 * k})`); c.fillStyle = e; c.fillRect(X(o.x - 96), Y(o.y - 150), 192 * Z, 200 * Z); c.restore(); }
  } else if (r.look === 'gieng' && !q) { c.save(); for (let k = 0; k < 30; k++) { const u = 1 - (t * (1.5 + rnd(k, 1)) + rnd(k, 2)) % 1, h = (60 + rnd(k, 3) * 130) * Z; c.fillStyle = `rgba(255, 255, 255, ${.1 + rnd(k, 4) * .22})`; c.fillRect(Math.round(rnd(k, 5) * this.W), Math.round(u * (this.H + h) - h), k % 4 ? 2 : 3, h); } c.restore(); }
  // The heap hangs in the air: everything holds its breath, and the edges of the picture close in.
  if (on('sap')) { const g = c.createRadialGradient(this.W / 2, this.H * .56, this.H * .2, this.W / 2, this.H * .56, this.W * .62); g.addColorStop(0, 'rgba(20, 24, 70, .1)'); g.addColorStop(1, 'rgba(12, 10, 40, .78)'); c.fillStyle = g; c.fillRect(0, 0, this.W, this.H); }
};

// ---- The card of a lesson: which key, what it does, how often it has been done (Tale.CARDS) ------------------
const round = (c, x, y, w, h, tone) => { c.fillStyle = tone; c.fillRect(x + 2, y, w - 4, h); c.fillRect(x, y + 2, w, h - 4); };
// One key of a keyboard, the mouse, the stick of a phone or one of its buttons. down: 0 … 1, how far it is pressed.
function key(c, name, x, y, S, down, pad, A) {
  const d = Math.round(down * S * .12), b = px(c);
  if (pad) {
    const m = S / 2; c.fillStyle = INK; c.beginPath(); c.arc(x + m, y + m, m, 0, TAU); c.fill(); c.fillStyle = down > .5 ? '#6a5a90' : '#43386a'; c.beginPath(); c.arc(x + m, y + m, m - 2, 0, TAU); c.fill();
    if (name === 'can') { const a = A.reduced ? 0 : (A.cardT || 0) * 1.8, r = m * .34; c.fillStyle = INK; c.beginPath(); c.arc(x + m + Math.cos(a) * r, y + m + Math.sin(a) * r, m * .52, 0, TAU); c.fill(); c.fillStyle = '#f4f0ff'; c.beginPath(); c.arc(x + m + Math.cos(a) * r, y + m + Math.sin(a) * r, m * .52 - 2, 0, TAU); c.fill(); } else { const s = Math.round(S * .68 * (1 - down * .12)); c.imageSmoothingEnabled = false; c.drawImage(HudArt.icon(name), Math.round(x + m - s / 2), Math.round(y + m - s / 2), s, s); } return S;
  }
  if (name === 'chuot') { const w = Math.round(S * .72), X = x + 2; round(c, X - 2, y - 2, w + 4, S + 4, INK); round(c, X, y, w, S, '#e8e4f2'); b(down > .5 ? '#ff7a5a' : '#c9c2da', X + 2, y + 2, w / 2 - 3, S * .4); b('#c9c2da', X + w / 2 + 1, y + 2, w / 2 - 3, S * .4); b(INK, X + w / 2 - 1, y, 2, S * .46); b(INK, X, y + S * .44, w, 2); b('#8a82a0', X + w / 2 - 2, y + S * .12, 4, S * .18); return w + 4; }
  round(c, x - 2, y - 2, S + 4, S + 6, INK); round(c, x, y + 4, S, S, '#8a82a0'); round(c, x, y + d, S, S, down > .5 ? '#ffe9a8' : '#fffaf0'); b(down > .5 ? '#ffffff' : '#ffffff', x + 3, y + d + 1, S - 6, 2); c.font = `900 ${Math.round(S * .62)}px VN, sans-serif`; c.textAlign = 'center'; c.fillStyle = INK; c.fillText(name, x + S / 2, y + d + S * .73); c.textAlign = 'left'; return S;
}
P.lessonCard = function (s, q, t, dt, y) {
  const c = this.ctx, v = s.tale, L = Tale.CARDS[q.id], pad = this.pad, me = s.players[this.me]; this.cardT = t; if (!L || v.held && !q.big || s.party && !me?.alive && q.id !== 'cuu') return y;
  if (this.cardIs !== q.id) { this.cardIs = q.id; this.cardAt = t; this.cardGot = q.got; } if (this.cardGot !== q.got) { this.cardGot = q.got; this.cardPop = t; }
  const big = q.big, keys = pad ? L.pad : L.keys, in_ = this.reduced ? 1 : Math.min(1, (t - this.cardAt) / .28), slide = big ? 0 : Math.round((1 - ease(in_)) * -26), beat = this.reduced ? 0 : (t * 1.5) % 1 < .34 ? 1 : 0, R = Quests.RANKS[Quests.at(v.quest, 0)?.rank || 'C'].color, pop = this.reduced ? 0 : Math.max(0, 1 - (t - (this.cardPop ?? -9)) * 3);
  const a = big ? this.fit(26) : this.fit(17), z = big ? this.fit(16) : this.fit(13), S = big ? (pad ? 58 : 52) : pad ? 40 : 32, wasd = keys.length === 4, how = pad ? L.touch : L.pc, wide = (text, size) => { c.font = `900 ${size}px VN, sans-serif`; return c.measureText(text).width; }, kw = wasd ? 3 * (S * .72 + 4) : keys.reduce((n, k) => n + (k === 'chuot' && !pad ? S * .72 + 4 : S) + 8, -8);
  const room = Math.max(170, Math.min(big ? 460 : 430, (big ? this.hudW : this.top.w) - kw - 64)), rows = this.taleLines(how, z, room), pips = q.n > 1 ? q.n * (big ? 20 : 15) + 4 : 0, tw = Math.max(wide(L.text, a) + (pips ? pips + 12 : 0), ...rows.map(l => wide(l, z))), w = Math.round(kw + tw + 42), h = Math.max((wasd ? S * 1.44 + 8 : S + 6) + 14, a + rows.length * (z + 5) + 20), left = Math.round((big ? this.hudW / 2 : this.top.x) - w / 2), top = Math.round(big ? this.hudH * .3 - h / 2 : y + slide);
  c.save(); c.globalAlpha = big ? in_ : ease(in_); c.fillStyle = INK; c.fillRect(left - 3, top - 3, w + 6, h + 6); c.fillStyle = '#1c1630'; c.fillRect(left, top, w, h); c.fillStyle = pop > 0 ? `rgba(120, 230, 140, ${pop * .5})` : 'rgba(255, 255, 255, .05)'; c.fillRect(left, top, w, h); c.fillStyle = pop > 0 ? '#8dffb0' : R; c.fillRect(left, top, w, 3); c.fillRect(left, top + h - 3, w, 3); c.fillStyle = 'rgba(255, 255, 255, .08)'; c.fillRect(left, top + 3, kw + 24, h - 6);
  const kx = left + 12, ky = top + h / 2; if (wasd) { const u = Math.round(S * .72), g = 4, on = this.reduced ? -1 : Math.floor(t * 2) % 4; key(c, 'W', kx + u + g, Math.round(ky - u - g / 2 - 2), u, on === 0 ? 1 : 0, false, this); ['A', 'S', 'D'].forEach((k, n) => key(c, k, kx + n * (u + g), Math.round(ky + g / 2 - 2), u, on === n + 1 ? 1 : 0, false, this)); } else { let x = kx; keys.forEach((k, n) => { x += key(c, k, Math.round(x), Math.round(ky - S / 2 - (pad ? 0 : 2)), S, keys.length > 1 ? (this.reduced ? 0 : Math.floor(t * 1.6) % keys.length === n ? 1 : 0) : beat, pad, this) + 8; }); }
  const tx = left + kw + 30, tall = a + rows.length * (z + 5), y0 = Math.round(top + (h - tall) / 2) + a - 2; this.outlined(L.text, tx, y0, '#fff2c8', a, 'left'); rows.forEach((l, k) => this.outlined(l, tx, y0 + 3 + (z + 5) * (k + 1) - 2, '#c8ecdf', z, 'left'));
  if (pips) { const u = big ? 20 : 15; let x = tx + wide(L.text, a) + 14; for (let k = 0; k < q.n; k++) { const done = k < q.got, r = (big ? 7 : 5) + (done && k === q.got - 1 ? pop * 5 : 0), X = x + k * u + u / 2, Y = y0 - a * .34; c.fillStyle = INK; c.beginPath(); c.arc(X, Y, r + 2, 0, TAU); c.fill(); c.fillStyle = done ? '#6fe08a' : '#4a4266'; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); if (done) { c.fillStyle = '#e8ffe8'; c.fillRect(X - 3, Y - 3, 3, 3); } } }
  c.textAlign = 'left'; c.restore(); if (!big) return top - slide + h + 8; return y;
};
// "Năng lực mới": what the hands have just remembered, across the whole picture for three seconds.
const POWER = {lan: {name: 'LĂN NÉ', icon: 'roll', pc: 'Bấm Q để lăn. Lúc đang lăn thì không gì trúng được.', touch: 'Chạm nút lăn. Lúc đang lăn thì không gì trúng được.'}};
P.dungeonHud = function (s, me, t, dt) {
  hud.call(this, s, me, t, dt); const o = this.power; if (!o || !s.tale) return; o.t += dt; if (o.t > 3.3) { this.power = null; return; }
  const c = this.ctx, L = POWER[o.id], W = this.hudW, H = this.hudH, u = o.t, q = this.reduced, in_ = q ? 1 : ease(Math.min(1, u / .3)), off = Math.max(0, (u - 2.9) / .4), S = this.pad ? 84 : 108, h = S + 34, Y = Math.round(H * .3), size = this.fit(48); c.save(); c.globalAlpha = 1 - off;
  c.fillStyle = 'rgba(12, 9, 26, .9)'; c.fillRect(0, Y - h / 2 * in_, W, h * in_); c.fillStyle = '#ffcf40'; c.fillRect(0, Y - h / 2 * in_ - 3, W, 3); c.fillRect(0, Y + h / 2 * in_, W, 3); if (in_ < .98) { c.restore(); return; }
  const words2 = this.pad ? L.touch : L.pc; c.font = `900 ${size}px VN, sans-serif`; const w1 = c.measureText(L.name).width, z = this.fit(16); c.font = `900 ${z}px VN, sans-serif`; const room = Math.min(W - S - 90, 520), rows = this.taleLines(words2, z, room), tw = Math.max(w1, ...rows.map(l => c.measureText(l).width)), X = Math.round(W / 2 - (S + 26 + tw) / 2), come = q ? 0 : Math.round((1 - ease(Math.min(1, (u - .3) / .22))) * 60);
  c.save(); c.beginPath(); c.rect(0, Y - h / 2, W, h); c.clip(); c.translate(X + S / 2 - come, Y); for (let k = 0; k < 12; k++) { c.rotate(TAU / 12); c.fillStyle = k % 2 ? 'rgba(255, 220, 110, .2)' : 'rgba(255, 220, 110, .08)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos((q ? 0 : t * .5)) * 170, Math.sin((q ? 0 : t * .5)) * 170); c.lineTo(Math.cos((q ? 0 : t * .5) + .3) * 170, Math.sin((q ? 0 : t * .5) + .3) * 170); c.closePath(); c.fill(); } c.restore();
  const x0 = X - come; round(c, x0 - 4, Y - S / 2 - 4, S + 8, S + 8, INK); round(c, x0, Y - S / 2, S, S, '#ffcf40'); round(c, x0 + 5, Y - S / 2 + 5, S - 10, S - 10, '#3a2c66'); c.imageSmoothingEnabled = false; const i0 = Math.round(S * .72); c.save(); c.translate(x0 + S / 2, Y); if (!q && u < 1.1) c.rotate(-ease(Math.min(1, u / 1.1)) * TAU); c.drawImage(HudArt.icon(L.icon), -i0 / 2, -i0 / 2, i0, i0); c.restore();
  const tx = X + S + 26 + come, all = z + 4 + size + rows.length * (z + 5), y0 = Y - all / 2; this.outlined(L.name, tx, y0 + z + 8 + size * .92, '#ffffff', size, 'left'); this.outlined('NĂNG LỰC MỚI', tx, y0 + z - 7, '#ffcf40', z, 'left'); rows.forEach((l, k) => this.outlined(l, tx, y0 + z + 9 + size + (k + 1) * (z + 5) - 3, '#c8ecdf', z, 'left')); c.textAlign = 'left'; c.restore();
};

P.dungeonBurst = function (ev) {
  if (this.s?.tale?.quest !== 'nhapmon') return burst.call(this, ev);
  const {type, x, y, item} = ev, q = this.reduced, shake = v => { if (!q) this.shake = Math.max(this.shake, v); }, bits = (n, tones, v, up = 60, size = 4, ttl = .6, wide = 0) => { for (let k = 0; k < (q ? n / 3 : n); k++) { const a = Math.random() * TAU, w = v * (.35 + Math.random() * .65); this.particles.push({x: x + (Math.random() - .5) * wide, y: y - 10, vx: Math.cos(a) * w, vy: Math.sin(a) * w - up, ttl: ttl * (.6 + Math.random() * .4), color: tones[k % tones.length], size}); } }, ROCK = ['#8c97aa', '#b4bfcd', '#5c667b'], FIRE = ['#ffd27a', '#f0a040', '#fff0c0'], PALE2 = ['#cfdcf0', '#ffffff', '#a8b8d0'];
  switch (type) {
    // In the room.
    case 'mualon': case 'noisoi': case 'hupmi': case 'imang': case 'sansang': case 'gioroi': case 'lepbep': case 'anno': case 'baihoc': case 'lamduoc': case 'omnhau': case 'buocxa': case 'nhacto': case 'cupdien': case 'rotxuong': case 'nhacvk': case 'dungim': case 'longcong': case 'xetoi': case 'goxa': case 'goixa': case 'dongnha': this.sound(type); return true;
    case 'gosan': this.sound('gosan'); shake(.3); bits(8, ['#e9dcc0', '#c9b896'], 50, 30, 3, .5, 150); return true;
    case 'cuasan': this.sound('cuasan'); shake(.6); bits(22, ['#e9dcc0', '#8fb8a8', '#c98a62', '#ffe08c'], 170, 90, 5, .8, 170); return true;
    // Fire: a lighter, a torch, a lamp that burns again after years.
    case 'batlua': this.sound('batlua'); bits(4, FIRE, 40, 30, 2, .3); return true;
    case 'chamduoc': this.sound('chamduoc'); bits(6, FIRE, 60, 50, 3, .5); return true;
    case 'napden': this.sound('napden'); shake(.12); bits(7, ROCK, 50, 10, 3, .5, 40); return true;
    case 'thapden': this.sound('thapden'); bits(18, FIRE, 90, 60, 3, .8, 20); return true;
    case 'suongtan': case 'tinhlai': this.sound(type); bits(14, PALE2, 70, 20, 4, .9, 90); return true;
    // In the storeroom.
    case 'roirom': this.sound('roirom'); shake(.8); return true;
    case 'gamxa': this.sound('gamxa'); shake(.25); return true;
    case 'thuvk': this.sound(item || 'keng'); if (item === 'keng') bits(8, ['#fff0a8', '#ffffff'], 130, 60, 3, .3); if (item === 'uych') { shake(.25); bits(6, ROCK, 70, 10, 4, .4); } if (item === 'xoet') bits(5, ['#4a2a2a', '#7a4a3a'], 30, 40, 2, .7); return true;
    case 'dongdo': this.sound('dongdo'); shake(.5); return true;
    case 'dosap': this.sound('dosap'); shake(1); bits(40, ['#8c97aa', '#5c667b', '#dfe6ee', '#fff0a8'], 210, 60, 6, .9, 170); return true;
    case 'nangluc': this.power = {id: POWER[item] ? item : 'lan', t: 0}; this.sound('nangluc'); return true;
    // In the nine rooms.
    case 'keoday': this.sound('keoday'); shake(.12); return true;
    case 'habia': this.sound('habia'); return true;
    case 'noibong': this.sound('noibong'); bits(14, ['#e4bf86', '#c0935c', '#8f6a40', '#fff0d0'], 170, 40, 4, .5); return true;
    case 'reng': this.sound('reng'); shake(.15); return true;
    case 'trungten': this.sound('trungten'); shake(.3); return true;
    case 'moc': this.sound('moc'); shake(.35); bits(item === 'tron' ? 16 : 8, ROCK, 160, 20, 5, .5); return true;
    case 'dadong': this.sound('dadong'); shake(.4); bits(16, ROCK, 70, 10, 4, .9, 170); return true;
    case 'roituong': this.sound('roituong'); shake(.9); bits(34, ROCK, 200, 60, 6, .9, 140); return true;
    case 'vaotuong': this.sound('vaotuong'); shake(.6); bits(16, ROCK, 110, 30, 5, .7, 140); return true;
    case 'quyda': this.sound('quyda'); shake(.8); bits(26, ROCK, 150, 30, 6, .8, 150); return true;
    case 'dongcuada': this.sound('dongcuada'); shake(.7); bits(18, ROCK, 190, 30, 5, .6, 60); return true;
    case 'mocuada': this.sound('mocuada'); shake(.3); bits(8, ROCK, 40, 10, 4, .7, 110); return true;
    case 'nem': this.sound('nem'); bits(4, ROCK, 60, 10, 3, .3); return true;
    // At the stop.
    case 'cuanha': this.sound('cuanha'); bits(10, FIRE, 40, 30, 3, .9, 60); return true;
  }
  return burst.call(this, ev);
};
})();
