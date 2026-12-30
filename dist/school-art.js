// Hầm Nhập Môn (the opening): how the rented room, the fall and the school under the floor look, and the teacher, who is a stone door with a
// face. What happens there: school.js. The way a room is painted: explore-art.js. The card that says which key to press is at the end.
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
// Its walls are doors, every kind of door: all the houses he has ever knocked at. They rush up, the far ones slower.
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

// ==== The school =============================================================================================
// Cut stone below ground, whitewashed yellow once and painted green up to the shoulder, like every school one has ever been to.
WALLS.lop = () => once('tuong lop', () => stripe((c, b) => {
  b('#4a4a52', 0, 0, 128, 116); const stone = (x, y, w, h, k) => { const u = rnd(k, y, 6), t = u > .66 ? '#b8b2a0' : u > .33 ? '#aaa492' : '#9d9786'; b(t, x + 1, y + 1, w - 2, h - 2); b(shade(t, .2), x + 1, y + 1, w - 2, 2); b(shade(t, -.24), x + 1, y + h - 4, w - 2, 3); if (u > .8) { b(shade(t, -.24), x + w * .4, y + 6, 2, h - 12); b(shade(t, -.24), x + w * .4 - 4, y + h * .5, 5, 2); } };
  for (let y = 0, r = 0; y < 116; y += 20, r++) for (let x = r % 2 * -20, k = 0; x < 128; k++) { const w = 32 + ((r * 5 + k * 3) % 3) * 8, a = Math.max(0, x), e = Math.min(128, x + w); if (e > a) stone(a, y, e - a, 20, k + r * 9); x += w; }
  // The coats of paint, and the places where they have come off.
  const coat = (y0, y1, main, hi, lo, holes) => { for (let y = y0; y < y1; y += 2) for (let x = 0; x < 128; x += 2) { let bare = false; for (const [X, Y, R, Q] of holes) if (((x - X) / R) ** 2 + ((y - Y) / Q) ** 2 + Math.sin(x * .5 + y) * .12 < 1) bare = true; if (!bare) b(main, x, y, 2, 2); } for (let k = 0; k < 60; k++) { const x = two(rnd(k, y0, 1) * 122), y = y0 + 2 + two(rnd(k, y0, 2) * (y1 - y0 - 6)); if (holes.every(([X, Y, R, Q]) => ((x - X) / (R + 9)) ** 2 + ((y - Y) / (Q + 4)) ** 2 > 1)) b(k % 2 ? hi : lo, x, y, 4 + two(rnd(k, y0, 3) * 8), 2); } };
  coat(6, 58, '#e8cf8a', '#f4e0a4', '#d8bc74', [[30, 20, 15, 9], [104, 40, 17, 10], [66, 6, 10, 6]]); coat(62, 108, '#4f9478', '#62a88a', '#417f66', [[78, 96, 17, 12], [8, 104, 14, 9]]); b('#2f5a4c', 0, 58, 128, 4); b('#8cc8a4', 0, 58, 128, 1); b('#3a3a42', 0, 108, 128, 8); b('#77746c', 0, 108, 128, 2);
}));
// Chalk on the floor, half rubbed off by shoes. ch(…): one line of it.
const dust = (b, x, y, X, Y, w = 3, a = .42) => { const n = Math.ceil(Math.hypot(X - x, Y - y) / 3); for (let k = 0; k <= n; k++) if (rnd(k, x + y, X) > .16) b(`rgba(240, 238, 226, ${a})`, x + (X - x) * k / n - w / 2, y + (Y - y) * k / n - w / 2, w, w); };
const frame = (b, x, y, w, h, ...o) => { dust(b, x, y, x + w, y, ...o); dust(b, x + w, y, x + w, y + h, ...o); dust(b, x + w, y + h, x, y + h, ...o); dust(b, x, y + h, x, y, ...o); };
const oval = (b, x, y, rx, ry, w = 3, a = .42) => { const n = Math.ceil((rx + ry) * 1.1); for (let k = 0; k < n; k++) if (rnd(k, x, y) > .16) b(`rgba(240, 238, 226, ${a})`, x + Math.cos(k / n * TAU) * rx - w / 2, y + Math.sin(k / n * TAU) * ry - w / 2, w, w); };
const hop = (b, x, y) => { [[0, 0], [0, -1], [-.5, -2], [.5, -2], [0, -3], [-.5, -4], [.5, -4]].forEach(([i, j]) => frame(b, x + i * 34 - 17, y + j * 34 - 34, 34, 34)); dust(b, x - 34, y - 170, x - 24, y - 190); dust(b, x - 24, y - 190, x + 24, y - 190); dust(b, x + 24, y - 190, x + 34, y - 170); b('rgba(196, 84, 64, .9)', x - 6, y - 60, 12, 8); };
const CHALKED = {
  // The board of a game with pebbles: ten fields and a big one at each end.
  bong: (b, w, h) => { const x = 86, y = h - 132; frame(b, x, y, 170, 68); dust(b, x, y + 34, x + 170, y + 34); for (let k = 1; k < 5; k++) dust(b, x + k * 34, y, x + k * 34, y + 68); for (const s of [0, 1]) for (let k = 0; k < 14; k++) { const a = (k / 13 - .5) * Math.PI + s * Math.PI; b('rgba(240, 238, 226, .42)', x + (s ? 0 : 170) + Math.cos(a) * 34 - 1, y + 34 + Math.sin(a) * 34 - 1, 3, 3); } for (let k = 0; k < 17; k++) b(k % 3 ? '#a49e8c' : '#c4bda8', x + 8 + (k * 41) % 160, y + 8 + (k * 23) % 54, 5, 4); },
  quai: (b, w, h) => { const x = w / 2 - 74, y = h / 2 - 10; for (const [i, s] of [[0, 1], [1, 1]]) { oval(b, x + 34 + i * 82, y, 24, 20); dust(b, x + 24 + i * 82, y - 5, x + 26 + i * 82, y - 4, 4); dust(b, x + 42 + i * 82, y - 5, x + 44 + i * 82, y - 4, 4); dust(b, x + 26 + i * 82, y + 7, x + 42 + i * 82, y + 7); } },
  cuu: (b, w, h) => { hop(b, 106, h - 138); },
  thi: (b, w, h) => { frame(b, 40, 40, w - 80, h - 80, 4, .26); },
  // The yard where they play ball in the break: lines round it, a line across, a ring in the middle.
  san: (b, w, h) => { frame(b, 70, 76, w - 140, h - 150, 5, .34); dust(b, 70, h / 2, w - 70, h / 2, 5, .34); oval(b, w / 2, h / 2, 118, 104, 5, .34); for (const s of [0, 1]) { const x = s ? w - 70 : 70, k = s ? -1 : 1; dust(b, x, h / 2 - 108, x + k * 92, h / 2 - 108, 5, .34); dust(b, x + k * 92, h / 2 - 108, x + k * 92, h / 2 + 108, 5, .34); dust(b, x + k * 92, h / 2 + 108, x, h / 2 + 108, 5, .34); } }
};
// Flagstones, cut big and small and laid every which way, so that nobody takes the floor for another wall; a path worn pale from door to door; and
// what children have chalked on it since there have been children here.
const LAID = [[0, 0, 2, 2], [2, 0, 2, 1], [2, 1, 1, 1], [3, 1, 1, 2], [0, 2, 1, 2], [1, 2, 2, 2], [3, 3, 1, 1]], LAID2 = [[0, 0, 1, 1], [1, 0, 3, 2], [0, 1, 1, 2], [1, 2, 1, 2], [2, 2, 2, 2], [0, 3, 1, 1]];
const PAVED = {}; const paved = (x, y) => { const u = Math.floor(rnd(x, y, 5) * 16), id = u; return PAVED[id] ??= (u & 1 ? LAID : LAID2).map(([a, b, w, h]) => { if (u & 2) a = 4 - a - w; if (u & 4) b = 4 - b - h; if (u & 8) [a, b, w, h] = [b, a, h, w]; return [a, b, w, h]; }); };
FLOORS.lop = (c, b, x0, y0, w, h, m, r) => {
  const door = r.id === 'ten' ? null : (r.w || 0) / 2 * T; b('#4d4a45', x0, y0, w, h);
  for (let j = 0; j < h; j += 128) for (let i = 0; i < w; i += 128) for (const [a, q, W, H] of paved(i / 128, j / 128 + r.x0)) {
    const X = i + a * 32, Y = j + q * 32, E = Math.min(w, X + W * 32), F = Math.min(h, Y + H * 32); if (X >= w || Y >= h) continue; const u = rnd(X, Y, 3 + r.x0), worn = door !== null ? Math.abs((X + E) / 2 - door) < 56 : Math.abs((Y + F) / 2 - h * .55) < 44, t = shade(u > .72 ? '#8f8a7c' : u > .4 ? '#86816f' : u > .16 ? '#7e7a6c' : '#79786f', worn ? .1 : 0);
    b(t, x0 + X + 1, y0 + Y + 1, E - X - 2, F - Y - 2); b(shade(t, .13), x0 + X + 1, y0 + Y + 1, E - X - 2, 2); b(shade(t, .08), x0 + X + 1, y0 + Y + 1, 2, F - Y - 2); b(shade(t, -.17), x0 + X + 1, y0 + F - 3, E - X - 2, 2); b(shade(t, -.12), x0 + E - 3, y0 + Y + 1, 2, F - Y - 2);
    // Corners that have broken off, a crack now and then, and what grows between.
    if (u > .5) b('#4d4a45', x0 + X + 1, y0 + Y + 1, 4, 2); if (u < .4) b('#4d4a45', x0 + E - 5, y0 + F - 3, 4, 2);
    for (let k = 0; k < W * H; k++) if (rnd(k, X, Y) > .72) b(shade(t, k % 2 ? .07 : -.08), x0 + X + 6 + two(rnd(k, X, 2) * (E - X - 20)), y0 + Y + 6 + two(rnd(k, Y, 4) * Math.max(2, F - Y - 14)), 6, 2);
    if (u > .9 && W * H > 2) { const Q = x0 + X + 12 + u * 14, R = y0 + Y + 5; line(b, Q, R, Q + 11, R + 14, 2, shade(t, -.26)); line(b, Q + 11, R + 14, Q + 6, R + 30, 2, shade(t, -.26)); line(b, Q + 11, R + 14, Q + 20, R + 20, 2, shade(t, -.22)); }
    if (u < .17) for (let k = 0; k < 6; k++) b(['#5f8a4c', '#77a45c', '#4c7040'][k % 3], x0 + X + two(rnd(k, X, 7) * Math.max(4, E - X - 8)), y0 + F - 3 - (k % 3) * 2, 6, 4);
  }
  CHALKED[r.id]?.((t, x, y, W, H) => b(t, x0 + x, y0 + y, W, H), w, h);
  // A hole nobody walks across: its edge, its depth, and far down the water that has collected there.
  const pit = r.pit || [], cut = (i, j) => pit.some(([X, Y, W, H]) => i >= X && i < X + W && j >= Y && j < Y + H); if (!pit.length) return;
  for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (cut(i, j)) b('#15161f', x0 + i * T, y0 + j * T, T, T); for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (cut(i, j)) { const x = x0 + i * T, y = y0 + j * T;
    for (let k = 0; k < 3; k++) { const u = rnd(i * 3 + k, j, 9); b(u > .5 ? '#1f3040' : '#1a2632', x + two(u * 40), y + 10 + k * 20, 14 + two(u * 14), 2); }
    if (!cut(i, j - 1)) { const tall = j ? 40 : 30; for (let k = 0; k < tall; k += 10) for (let q = (k / 10 % 2) * -16; q < T; q += 32) { const A = Math.max(0, q), E = Math.min(T, q + 32), t = shade('#6d695e', -k / tall * .8); b(t, x + A + 1, y + k, E - A - 2, 9); b(shade(t, .16), x + A + 1, y + k, E - A - 2, 2); } b('rgba(12, 10, 22, .5)', x, y + tall, T, 6); }
    if (!cut(i - 1, j) && i) { b('#c0b9a4', x - 5, y, 5, T); b('#35333a', x, y, 8, T); b('#23222b', x + 8, y, 5, T); } if (!cut(i + 1, j) && i < r.w - 1) { b('#c0b9a4', x + T, y, 5, T); b('#4d4a45', x + T - 8, y, 8, T); b('#2b2a32', x + T - 13, y, 5, T); } if (!cut(i, j + 1)) { b('#c0b9a4', x, y + T, T, 5); b('#4d4a45', x, y + T - 3, T, 3); } }
};
LOOKS.nhapmon = {wall: 'lop', floor: 'lop', beam: '#5a5349', unlit: 1, dim: .16, tone: '20, 16, 44', lead: 110};   // lead: the lesson is always to the north of whoever comes in

// ---- The teacher: two leaves of pale stone under an arch, brows of moss, a brass ring for a nose, a piece of chalk behind the ear -----------
const STONE = ['#77836f', '#a3ae9c', '#c9d3c0', '#e6eddc'], MOSS = ['#4c7a40', '#6fa652', '#a0d070'], ARCH = ['#565b68', '#7f8592', '#aab0bb'];
const bow = (hw, spring, H, v) => v < spring ? hw : hw * Math.sqrt(Math.max(0, 1 - ((v - spring) / (H - spring)) ** 2));
const vault = (b, hw, spring, H, tone, dx = 0) => { for (let v = 0; v < H; v += 2) { const q = two(bow(hw, spring, H, v)); b(tone, dx - q, -v - 2, q * 2, 2); } };
// His face, drawn once more whenever it changes. o: lid 0 (open) … 1 (shut), brow (-1 worried … 1 stern), talk 0 … 1, look [-1 … 1, -1 … 1], cross: eyes when he is dizzy, hot: about to strike.
function face(b, o = {}) {
  const {lid = 0, brow = 0, talk = 0, look = [0, 0], cross = 0, hot = 0} = o;
  for (const s of [-1, 1]) {
    const x = s * 25, y = -80; blob(b, x, y, 17, 16, INK); blob(b, x, y, 15, 14, STONE[0]); blob(b, x, y, 13, 12, hot ? '#ffe0a0' : '#fff8e2');
    if (cross) { line(b, x - 7, y - 7, x + 7, y + 7, 4, INK); line(b, x + 7, y - 7, x - 7, y + 7, 4, INK); } else { const X = x + look[0] * 5 - s * 1.5, Y = y + look[1] * 4; blob(b, X, Y, 8, 8, '#8a5418'); blob(b, X, Y, 6, 6, '#e09a34'); blob(b, X, Y, 4, 4, INK); b('#ffffff', X - 4, Y - 5, 4, 4); }
    if (lid > 0 && !cross) { const n = lid * 26; for (let v = 0; v < n; v += 2) { const q = 14 * Math.sqrt(Math.max(0, 1 - ((v - 12) / 14) ** 2)); b(v < 4 ? STONE[2] : STONE[1], x - q, y - 14 + v, q * 2, 2); } b(INK, x - 13, y - 14 + n, 26, 2); if (lid > .9) for (const k of [-8, 0, 8]) b(INK, x + k - 1, y - 12 + n, 2, 4); }
    // The brow: moss that hangs over.
    for (const [dx, r, dy] of [[-15, 6, 2], [-8, 7, -1], [0, 8, -3], [8, 7, -2], [14, 6, 1]]) { const Y = y - 18 + dy - brow * dx * s * -.42; blob(b, x + dx, Y, r + 2, r * .74 + 2, INK); } for (const [dx, r, dy] of [[-15, 6, 2], [-8, 7, -1], [0, 8, -3], [8, 7, -2], [14, 6, 1]]) { const Y = y - 18 + dy - brow * dx * s * -.42; blob(b, x + dx, Y, r, r * .74, MOSS[0]); blob(b, x + dx - 1, Y - 1, r - 1, r * .5, MOSS[1]); b(MOSS[2], x + dx - 3, Y - 4, 4, 2); }
  }
  // Nose: the plate and the ring one knocks with.
  blob(b, 0, -64, 10, 9, INK); blob(b, 0, -64, 8, 7, BRASS[1]); b(BRASS[2], -5, -69, 7, 3); for (let a = 0; a < 26; a++) { const u = a / 26 * TAU; b(INK, Math.cos(u) * 12 - 3, -53 + Math.sin(u) * 11 - 3, 6, 6); } for (let a = 0; a < 26; a++) { const u = a / 26 * TAU; b(a > 13 && a < 21 ? BRASS[2] : BRASS[1], Math.cos(u) * 12 - 1.5, -53 + Math.sin(u) * 11 - 1.5, 3, 3); }
  // Mouth: a slot in the stone, two square teeth.
  const m = 4 + talk * 15, my = -33 - talk * 4; b(INK, -28, my - 2, 56, m + 4); b(INK, -31, my - 4 + (talk < .1 ? 2 : 0), 6, 6); b(INK, 25, my - 4 + (talk < .1 ? 2 : 0), 6, 6); if (m > 6) { b('#5c2530', -26, my, 52, m); b('#c8606a', -14, my + m - 5, 28, 5); b('#f4eedc', -12, my, 10, Math.min(7, m - 3)); b('#f4eedc', 2, my, 10, Math.min(7, m - 3)); } b(STONE[3], -28, my + m + 2, 56, 2);
  // A small beard of moss under it.
  for (const [dx, r, dy] of [[-10, 6, 0], [0, 8, 3], [10, 6, 0]]) blob(b, dx, -11 + dy, r + 2, r + 1, INK); for (const [dx, r, dy] of [[-10, 6, 0], [0, 8, 3], [10, 6, 0]]) { blob(b, dx, -11 + dy, r, r - 1, MOSS[0]); blob(b, dx - 1, -13 + dy, r - 2, r - 3, MOSS[1]); } b(MOSS[2], -5, -14, 5, 2);
}
// The two leaves without the arch, shut: 100 wide, 116 high, the foot in the middle at (54, 120).
const LEAFW = 50, LEAFH = 116;
function leaves(o) {
  const el = once('la cua mon', () => canvas(108, 124, () => {})), c = el.getContext('2d'), b = boxAt(c, 54, 120); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 108, 124);
  vault(b, LEAFW + 2, 66, LEAFH + 2, INK); vault(b, LEAFW, 66, LEAFH, STONE[1]); for (let v = 0; v < LEAFH; v += 2) { const q = two(bow(LEAFW, 66, LEAFH, v)); b(STONE[2], -q, -v - 2, 4, 2); b(STONE[0], q - 5, -v - 2, 5, 2); b(STONE[0], -3, -v - 2, 2, 2); b(STONE[2], 1, -v - 2, 2, 2); }
  for (let k = 0; k < 34; k++) { const y = -two(rnd(k, 3) * 104) - 6, x = two((rnd(k, 4) - .5) * 84); if (Math.abs(x) < bow(LEAFW, 66, LEAFH, -y) - 10) b(k % 2 ? STONE[2] : STONE[0], x, y, 2 + two(rnd(k, 5) * 7), 2); } line(b, -40, -44, -33, -30, 2, STONE[0]); line(b, -33, -30, -37, -20, 2, STONE[0]); line(b, 38, -108 + 40, 42, -50, 2, STONE[0]); b(INK, -1, -LEAFH, 2, LEAFH);
  for (const y of [-6, -2]) b(y === -6 ? STONE[2] : STONE[0], -LEAFW, y, LEAFW * 2, 2); face(b, o); return el;
}
// Whether he is speaking, where he looks, when he blinks: the same for the door in the wall and for the one that walks.
function mood(A, x, y, t, own = {}) {
  const v = A.s?.tale, q = calm(A), says = (v?.line?.who === 'thaymon' && !v.line.done) || v?.bark?.who === 'thaymon', me = A.s?.players?.[A.me], blink = !q && (t + x * .01) % 4.3 < .13 ? 1 : 0, dx = me ? me.x - x : 0, dy = me ? me.y - y : 1, g = Math.hypot(dx, dy) || 1;
  return {lid: blink || .12, brow: .35, talk: says ? q ? .5 : Math.max(0, Math.sin(t * 17) * .5 + Math.sin(t * 11.3) * .5 + .15) : 0, look: [dx / g, dy / g * .8], ...own};
}
// The arch round him: stones, a sign on top. s: how high the whole.
function arch(b, c, v, sign = true) {
  b('rgba(20, 14, 34, .34)', -84, -3, 170, 10); vault(b, 78, 72, 146, INK); vault(b, 75, 72, 143, ARCH[1]); for (let v2 = 0; v2 < 142; v2 += 2) { const q = two(bow(75, 72, 143, v2)); b(ARCH[2], -q, -v2 - 2, 4, 2); b(ARCH[0], q - 5, -v2 - 2, 5, 2); }
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) b(INK, s < 0 ? -76 : 52, -18 - k * 19, 24, 2); for (let k = 0; k < 9; k++) { const a = Math.PI * (.08 + k * .105); line(b, Math.cos(a) * 55, -72 - Math.sin(a) * 50, Math.cos(a) * 74, -72 - Math.sin(a) * 68, 2, INK); } vault(b, 55, 66, 121, INK);
  // Hinges, and the chalk behind his ear.
  for (const s of [-1, 1]) for (const y of [-28, -92]) { slab(b, s < 0 ? -66 : 50, y, 16, 9, ['#4a4a54', '#74747f', '#a4a4b0'], 1); b(INK, s < 0 ? -60 : 56, y + 3, 3, 3); } c.save(); c.translate(v.x + 61, v.y - 104); c.rotate(-.5); const d = px(c); d(INK, -5, -13, 10, 26); d('#ffffff', -3, -11, 6, 22); d('#d8d4e0', 1, -11, 2, 22); c.restore();
  if (sign) { slab(b, -45, -153, 90, 21, WOOD); b('#2f6450', -42, -150, 84, 15); words(c, 'NHẬP MÔN', v.x, v.y - 138, 12, '#fffdf0'); b('rgba(255, 255, 255, .25)', -38, -138, 20, 1); }
}
// Open: the leaves are turned inwards, half his face on each. What one sees between them: a passage, or the white gate.
function way(b, c, v, t, A, o, u = 1) {
  const q = calm(A), swing = ease(u); clip(c, v.x - 53, v.y - 119, 106, 119, () => {
    vault(b, 53, 66, 119, '#171522');
    if (v.cong) { const G = Quests.RANKS.C.gate, g = c.createRadialGradient(v.x, v.y - 58, 4, v.x, v.y - 58, 74); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, G[2]); g.addColorStop(1, G[0]); c.fillStyle = g; c.fillRect(v.x - 54, v.y - 120, 108, 120); for (let k = 0; k < 54; k++) { const f = k / 54, a = f * 13 + (q ? 0 : t * (2.6 - f * 1.4)) + (k % 2 ? Math.PI : 0), r = 6 + f * 62; b(k % 5 ? 'rgba(255, 255, 255, .85)' : G[1], Math.cos(a) * r * .86 - 3, -58 + Math.sin(a) * r - 2, 5 + f * 5, 3 + f * 2); } }
    else { for (let k = 0; k < 5; k++) { const f = 1 - k * .16; c.save(); c.translate(0, 0); vault((n, x, y, w, h) => b(n, x, y - k * 4, w, h), 50 * f, 62 * f, 112 * f, ['#23202e', '#322e3c', '#46414c', '#5f584e', '#8c7a54'][k]); c.restore(); } vault((n, x, y, w, h) => b(n, x, y - 20, w, h), 17, 26, 42, '#ffdf9a'); vault((n, x, y, w, h) => b(n, x, y - 20, w, h), 11, 20, 34, '#fff6d8'); for (let k = 0; k < 6; k++) b(k % 2 ? 'rgba(255, 214, 140, .26)' : 'rgba(255, 214, 140, .14)', -18 - k * 5, -20 + k * 3.4, 36 + k * 10, 3.4); }
  });
  // Each leaf in slices: the free edge lies deeper, so it is lower at the top and higher at the foot.
  const el = leaves(o), W = LEAFW * (1 - .52 * swing); for (const s of [-1, 1]) for (let k = 0; k < W; k++) { const f = k / W, sx = s < 0 ? 4 + f * LEAFW : 104 - f * LEAFW, deep = f * swing * 9, x = s < 0 ? -LEAFW - 1 + k : LEAFW - k; c.drawImage(el, Math.floor(sx), 0, 1, 124, Math.round(v.x + x), Math.round(v.y - 120 + deep * 1.3), 1, Math.round(124 - deep * 2.3)); c.fillStyle = `rgba(12, 8, 26, ${f * swing * .3})`; c.fillRect(Math.round(v.x + x), Math.round(v.y - 112 + deep * 1.4), 1, Math.round(110 - deep * 2)); }
}
ODD.thaymon = (b, v, t, c, A) => {
  const key = v.id, was = A.thay ??= {}; if (was.k !== v.room) { was.k = v.room; was.open = v.mo || v.cong ? 1 : 0; } const goal = v.mo || v.cong ? 1 : 0; was.open += clamp(goal - was.open, -.03, calm(A) ? 1 : .028);
  const asleep = v.room === 'kho' && !has(A, 'momat'), hi = v.cong ? .9 : 0, o = mood(A, v.x, v.y, t, asleep ? {lid: 1, talk: 0, brow: 0} : {}); if (hi && !o.talk) o.lid = Math.max(o.lid, .3);
  arch(b, c, v); if (was.open > .02) way(b, c, v, t, A, o, was.open); else c.drawImage(leaves(o), Math.round(v.x - 54), Math.round(v.y - 120)); if (v.cong) halo(c, v, 0, -58, 210, '255, 255, 255', .5 * was.open); else if (was.open > .5) halo(c, v, 0, -30, 120, '255, 220, 150', .24);
}; ODD.thaymon.near = -30; ODD.thaymon.pad = 220; GLOW.thaymon = q => q.cong ? 420 : 210;
// Where he has got up and left: the empty arch, crumbs of stone.
ODD.hocthay = (b, v, t, c) => { arch(b, c, v); clip(c, v.x - 53, v.y - 119, 106, 119, () => { vault(b, 53, 66, 119, '#15131e'); for (let k = 0; k < 4; k++) vault((n, x, y, w, h) => b(n, x, y - k * 4, w, h), 46 - k * 8, 58 - k * 9, 104 - k * 17, ['#201d2a', '#2a2634', '#332e3c', '#3c3642'][k]); }); for (let k = 0; k < 9; k++) { const x = -48 + k * 12, r = 3 + rnd(k, 4) * 4; blob(b, x, -1 + rnd(k, 2) * 5, r + 2, r, INK); blob(b, x, -2 + rnd(k, 2) * 5, r, r - 1, STONE[1 + k % 2]); } }; ODD.hocthay.near = -30; ODD.hocthay.pad = 220;
// The way one has come: shut behind one, a plain stone slab between two posts in the front wall.
ODD.cuasau = b => { b(INK, -40, -16, 80, 40); for (const x of [-40, 28]) { slab(b, x, -26, 12, 48, ARCH); b(ARCH[2], x + 2, -24, 3, 44); } slab(b, -26, -12, 52, 32, [STONE[0], STONE[1], STONE[2]]); b(INK, -1, -12, 2, 32); for (const x of [-20, 6]) { b(STONE[0], x, -5, 14, 2); b(STONE[0], x, 6, 14, 2); } }; ODD.cuasau.near = -70; ODD.cuasau.pad = 90;
// ---- What is in the rooms -----------------------------------------------------------------------------------
// Torches: the bracket belongs to the wall, the fire is drawn every frame (P.trekBlock below). In the storeroom they light up one by one.
const LIT = {4: 'duoc1', 9: 'duoc2', 1.6: 'duoc3', 11.4: 'duoc4'}, burns = (A, q) => q.room !== 'kho' || has(A, LIT[q.cx]) || has(A, 'momat');
HANG.duocda = (b, x, y) => { slab(b, x - 7, y - 62, 14, 22, ['#4a4a54', '#74747f', '#a4a4b0']); b(INK, x - 5, y - 76, 10, 18); b('#6b4528', x - 3, y - 75, 6, 34); b('#96643a', x - 3, y - 75, 2, 34); slab(b, x - 8, y - 78, 16, 8, BRASS); }; GLOW.duocda = (q, f) => q.room !== 'kho' || f.has('momat') || f.has(LIT[q.cx]) ? 240 : 0;
// A blackboard: what is on it can be read. to: 0 … 3.
HANG.bangphan = (b, x, y, v, f, c) => {
  slab(b, x - 52, y - 98, 104, 60, ['#6b4528', '#a8713e', '#dba868'], 2); b(INK, x - 47, y - 93, 94, 50); b('#23483c', x - 46, y - 92, 92, 48); for (let k = 0; k < 16; k++) b('rgba(255, 255, 255, .07)', x - 44 + rnd(k, 3) * 74, y - 90 + rnd(k, 4) * 42, 12, 2); b('#c08a52', x - 50, y - 38, 100, 5); b('#ffffff', x - 30, y - 41, 10, 3); b('#ffb0a8', x - 16, y - 41, 7, 3); b('#4a4a5a', x + 24, y - 43, 14, 5);
  const say = (l, size = 9) => l.forEach((o, k) => words(c, o, x, y - 76 + k * (size + 4), size, '#f4fbf0')); if (v.to === 1) say(['Dùng xong nhớ', 'trả lại chỗ cũ']); else if (v.to === 3) { say(['KIỂM TRA', '15 phút'], 11); b('#f4fbf0', x - 34, y - 70, 68, 1); } else if (v.to === 2) { say(['Còn một người đứng']); for (const [X, up] of [[-16, 0], [16, 1]]) { if (up) { blob(b, x + X, y - 62, 4, 4, '#f4fbf0'); b('#f4fbf0', x + X - 1, y - 58, 3, 10); line(b, x + X, y - 55, x + X - 9, y - 52, 2, '#f4fbf0'); } else { blob(b, x + X - 9, y - 51, 4, 4, '#f4fbf0'); b('#f4fbf0', x + X - 5, y - 52, 14, 3); } } b('#ffb0a8', x - 3, y - 60, 6, 2); b('#ffb0a8', x - 1, y - 62, 2, 6); }
  else if (v.id === 'b_bong') { say(['Mỗi khẩu năm viên'], 8); for (let k = 0; k < 5; k++) { for (let a = 0; a < 14; a++) b('#f4fbf0', x - 32 + k * 16 + Math.cos(a / 14 * TAU) * 5 - 1, y - 60 + Math.sin(a / 14 * TAU) * 5 - 1, 2, 2); } } else if (v.id === 'b_quai') { say(['Quái không cắn trò', 'nào ngồi học ngoan'], 8); b('#ff9a90', x - 20, y - 79, 26, 2); } else say(['Khoá trước', 'còn 0 trò'], 10);
};
// The crate of straw they fall into: a low heap, wider than two people lying down.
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

// The bell room: partitions of stone, the bell on a post in the pit, what the teacher draws.
const partition = (b, w, h) => { b('rgba(20, 14, 34, .3)', -w / 2, -4, w + 6, 10); b(INK, -w / 2 - 2, -h - 34, w + 4, h + 34); b('#8a8474', -w / 2, -30, w, 28); for (let k = 0; k < w; k += 32) { b('#a49e8c', -w / 2 + k + 1, -29, 30, 12); b('#a49e8c', -w / 2 + k - 15, -15, 30, 12); b('#beb8a4', -w / 2 + k + 1, -29, 30, 2); } b('#8f8977', -w / 2, -h - 32, w, h + 2); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { const u = rnd(x, y, 8), t = u > .6 ? '#d4cdb6' : u > .3 ? '#cac3ac' : '#c1baa4', X = -w / 2 + x, Y = -h - 32 + y; b(t, X + 1, Y + 1, 62, 30); b(shade(t, .16), X + 1, Y + 1, 62, 2); b(shade(t, -.14), X + 1, Y + 28, 62, 3); if (u > .7) line(b, X + 20, Y + 6, X + 34, Y + 20, 2, shade(t, -.24)); if (u < .2) for (let k = 0; k < 5; k++) b(MOSS[k % 3], X + 6 + k * 9, Y + 26 - (k % 2) * 2, 7, 4); } b('#eae4cf', -w / 2, -h - 32, w, 2); };
ODD.vachda = b => partition(b, 64, 192); ODD.vachda.near = -4; ODD.vachda.pad = 240; ODD.vachda2 = b => partition(b, 256, 64); ODD.vachda2.near = -4; ODD.vachda2.pad = 240;
ODD.chuongdong = (b, v, t, c, A) => {
  const m = A.bells ??= {}, id = v.id.slice(0, 3); if (v.reng && !m[id]) m[id] = t; if (!v.reng) delete m[id]; const u = v.reng ? t - m[id] : 9, ring = u < 2.6 && !calm(A) ? Math.sin(u * 15) * Math.exp(-u * 1.3) * .6 : 0;
  slab(b, -20, -6, 40, 60, ['#6c665a', '#a49e8c', '#d8d2bc']); b('#8a8474', -20, 14, 40, 3); b('#8a8474', -20, 34, 40, 3); rod(b, -25, -4, -25, -66, 6, WOOD); rod(b, 25, -4, 25, -66, 6, WOOD); rod(b, -32, -66, 32, -66, 7, WOOD);
  c.save(); c.translate(v.x, v.y - 62); c.rotate(ring); const d = px(c); for (let k = 0; k < 40; k += 2) { const w = 9 + (k < 8 ? k * .7 : 5 + (k / 40) ** 3 * 10); d(INK, -w - 2, k, w * 2 + 4, 3); } for (let k = 2; k < 38; k += 2) { const w = 8 + (k < 8 ? k * .7 : 5 + (k / 40) ** 3 * 10); d(BRASS[1], -w, k, w * 2, 2); d(BRASS[2], -w + 2, k, 4, 2); d(BRASS[0], w - 5, k, 5, 2); } d(BRASS[0], -13, 12, 26, 2); d(BRASS[0], -16, 30, 32, 2); lump(d, -ring * 16, 43, 4, 4, ['#4a4a54', '#74747f', '#a4a4b0'], 1); c.restore();
  if (u < 1.6) for (let k = 0; k < 3; k++) { const r = 24 + ((u * 1.4 + k * .3) % 1) * 46; c.save(); c.globalAlpha = Math.max(0, 1 - u / 1.6) * .8; c.strokeStyle = '#fff0a8'; c.lineWidth = 3; c.beginPath(); c.arc(v.x, v.y - 40, r, 0, TAU); c.stroke(); c.restore(); }
}; ODD.chuongdong.near = 4; ODD.chuongdong.pad = 140;
HANG.dauxphan = (b, x, y) => { for (let a = 0; a < 40; a++) if (a % 5) b('#ffffff', x + Math.cos(a / 40 * TAU) * 21 - 1, y - 34 + Math.sin(a / 40 * TAU) * 21 - 1, 3, 3); for (const s of [-1, 1]) { line(b, x - 11 * s, y - 45, x + 11 * s, y - 23, 5, '#ffffff'); line(b, x - 11 * s, y - 44, x + 11 * s, y - 22, 2, '#ffe0dc'); } };
ODD.dauchan = (b, v, t, c, A) => { const beat = calm(A) ? 1 : .75 + Math.sin(t * 4) * .25; c.globalAlpha = beat; for (const s of [-1, 1]) { const x = s * 9; for (let a = 0; a < 18; a++) { const u = a / 18 * TAU; b('#ffffff', x + Math.cos(u) * 6 - 1, Math.sin(u) * 11 - 1, 3, 3); } b('#ffffff', x - 4, 4, 8, 2); } const w = v.nguoc ? 1 : -1; for (let k = 0; k < 6; k++) { const u = (k + (calm(A) ? 0 : t * 2.4 % 1)) / 6; b('#ffffff', w * (24 + u * 58) - 2, -22 - u * 108, 5, 5); } c.globalAlpha = 1; }; ODD.dauchan.near = -60; ODD.dauchan.pad = 150;

// The arrows: a slot in the wall, and what comes out of it without a pause.
HANG.loten = (b, x, y) => { slab(b, x - 25, y - 60, 50, 34, ARCH); b('#15131e', x - 20, y - 54, 40, 22); for (const X of [-13, 0, 13]) { b('#4a4650', x + X - 4, y - 54, 8, 22); b('#c08a52', x + X - 1, y - 46, 3, 10); b(STEEL[2], x + X - 2, y - 38, 5, 6); } b(INK, x - 20, y - 32, 40, 2); for (const X of [-18, 12]) b('#d8443c', x + X, y - 72, 6, 9); };
ODD.manten = (b, v, t, c, A) => {
  const H = 6 * T, still = has(A, 'ngungten'); for (const x of [-34, 32]) for (let k = 0; k < H; k += 22) b('rgba(255, 255, 255, .8)', x, -H + k + 6, 3, 12); b('rgba(200, 60, 40, .13)', -30, -H, 62, H); for (let k = 0; k < 9; k++) b('rgba(30, 20, 16, .3)', -26 + rnd(k, v.so) * 48, -H + 20 + rnd(k, v.so, 2) * (H - 40), 10, 2);   // scratches in the floor
  A.arrows ??= {}; const m = A.arrows[v.so] ??= {t, y: 0}; const dt = clamp(t - m.t, 0, .1); m.t = t; if (!still) m.y += dt * 620; if (still && !m.gone) m.gone = t; if (!still) m.gone = 0; const fade = still ? Math.max(0, 1 - (t - m.gone) * 3) : 1; if (!fade) return;
  c.globalAlpha = fade; for (let k = 0; k < 11; k++) { const n = H + 70, y = -H - 40 + ((m.y * (1 + (k % 3) * .07) + k * n / 11 * 1.0 + (k * 37 % 17)) % n), x = -20 + (k * 5 % 4) * 13 + v.so; if (y > -6) continue; const h = Math.min(34, -y); b(INK, x - 3, y, 6, h); b('#d8a860', x - 1, y, 3, h); b(INK, x - 6, y - 4, 12, 9); b('#e0584a', x - 5, y - 3, 4, 7); b('#e0584a', x + 1, y - 3, 4, 7); if (h > 30) { b(INK, x - 5, y + 28, 10, 9); b(STEEL[2], x - 3, y + 28, 6, 6); } b('rgba(255, 255, 255, .3)', x, y - 22, 1, 18); } c.globalAlpha = 1;
}; ODD.manten.near = -6; ODD.manten.pad = 420;

ODD.vongphan = (b, v, t, c) => { for (const [r, w] of [[78, 3], [50, 2]]) for (let a = 0; a < 90; a++) if (a % 9 < 7) b('rgba(255, 255, 255, .8)', Math.cos(a / 90 * TAU) * r - 1, Math.sin(a / 90 * TAU) * r * .62 - 1, w, w); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(b, Math.cos(a) * 54, Math.sin(a) * 34, Math.cos(a) * 72, Math.sin(a) * 45, 2, 'rgba(255, 255, 255, .7)'); } }; ODD.vongphan.near = -90; ODD.vongphan.pad = 120;
ODD.chieu = b => { b('rgba(20, 14, 34, .24)', -52, -20, 110, 44); b(INK, -54, -24, 108, 44); b('#d9b45c', -52, -22, 104, 40); for (let k = 0; k < 40; k += 4) b(k % 8 ? '#e8c87a' : '#c89c44', -52, -22 + k, 104, 2); for (const y of [-19, 13]) b('#c8464a', -48, y, 96, 3); for (const x of [-49, 46]) b('#c8464a', x, -19, 3, 35); for (let k = 0; k < 7; k++) b('#3f9458', -40 + k * 13, -4, 6, 6); }; ODD.chieu.near = -90; ODD.chieu.pad = 90;
ODD.ghiday = (b, v) => { b('rgba(20, 14, 34, .3)', -30, -5, 64, 9); for (const x of [-26, 20]) { b(INK, x - 1, -28, 8, 28); b(WOOD[0], x + 1, -28, 4, 26); } b(INK, -30, -48, 60, 22); b(WOOD[2], -28, -46, 56, 12); b('#dcb078', -28, -46, 56, 3); b(WOOD[1], -28, -34, 56, 6); b(WOOD[0], -28, -29, 56, 2); b(INK, 12, -45, 7, 6); b('#3a4a8a', 13, -44, 5, 4); if ((v.cx * 7 + v.cy) % 3 !== 1) { slab(b, -20, -47, 18, 9, ['#c8c0ac', '#fffaf0', '#ffffff'], 1); b('#8a9ac0', -18, -44, 13, 1); b('#8a9ac0', -18, -41, 10, 1); } b(WOOD[0], -4, -33, 10, 2); }; ODD.ghiday.near = -6; ODD.ghiday.pad = 90;

// What stands about in a school: benches of cast stone that an old class has given, the drum, books nobody has fetched, a tree in a pot.
const GRANIT = ['#6f7480', '#a7adb8', '#d6dbe4'];
ODD.ghetruong = (b, v, t, c) => {
  b('rgba(20, 14, 34, .32)', -58, -6, 122, 11); for (const x of [-46, 32]) { slab(b, x, -18, 14, 18, GRANIT); b(GRANIT[0], x + 2, -14, 4, 10); } b(INK, -60, -62, 120, 32); b(GRANIT[1], -58, -60, 116, 28); b(GRANIT[2], -58, -60, 116, 3); b(GRANIT[0], -58, -35, 116, 3);
  b(INK, -62, -34, 124, 19); b(GRANIT[2], -60, -32, 120, 10); b('#eef1f6', -60, -32, 120, 2); b(GRANIT[1], -60, -22, 120, 5); b(GRANIT[0], -60, -18, 120, 1); for (let k = 0; k < 34; k++) b(k % 3 ? '#8f95a2' : '#e8ecf2', -57 + rnd(k, v.cx, 1) * 112, rnd(k, 2) > .5 ? -30 + rnd(k, 3) * 7 : -57 + rnd(k, 3) * 20, 2, 2);
  words(c, 'KHOÁ ' + (3 + Math.floor(v.cx * 7) % 6) + ' TẶNG', v.x, v.y - 41, 11, '#4a4f5c');
}; ODD.ghetruong.near = -6; ODD.ghetruong.pad = 90;
ODD.trong = (b, v, t, c, A) => {
  const u = A.drumAt === undefined || A.drumAt === null ? 9 : t - A.drumAt, hits = [0, .42, .7, .94, 1.12, 1.26, 1.38], last = hits.filter(q => q <= u).pop(), beat = u < 2.4 && last !== undefined && !calm(A) ? Math.exp(-(u - last) * 9) : 0;
  b('rgba(20, 14, 34, .32)', -50, -6, 104, 11); for (const x of [-46, 36]) { slab(b, x, -96, 10, 96, WOOD); b(WOOD[0], x - 5, -6, 20, 6); } slab(b, -54, -106, 108, 12, WOOD); for (const x of [-24, 22]) rod(b, x, -94, x * .8, -80, 2, ['#8a6a44', '#c9a878', '#e8d0a0']);
  c.save(); c.translate(v.x, v.y - 50); c.scale(1 + beat * .07, 1 + beat * .07); const d = px(c); blob(d, 0, 0, 36, 36, INK); blob(d, 0, 0, 34, 34, RED[0]); blob(d, -1, -2, 32, 32, RED[1]); for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; d(BRASS[2], Math.cos(a) * 30 - 2, Math.sin(a) * 30 - 2, 4, 4); } blob(d, 0, 0, 27, 27, INK); blob(d, 0, 0, 25, 25, '#d9b886'); blob(d, -2, -3, 22, 21, '#efd6a6'); blob(d, 0, 1, 9, 8, '#cfa874'); if (beat > .2) { c.globalAlpha = beat * .7; blob(d, 0, 0, 25, 25, '#fff6d8'); } c.restore();
  const a = -.5 + (beat ? Math.sin(beat * Math.PI) * .9 : 0); c.save(); c.translate(v.x + 44, v.y - 40); c.rotate(a); const e = px(c); rod(e, 0, 0, -26, -14, 4, PALE); lump(e, -29, -16, 5, 5, RED, 1); c.restore();
}; ODD.trong.near = -6; ODD.trong.pad = 130;
ODD.chongsach = (b, v) => {
  b('rgba(20, 14, 34, .3)', -26, -4, 56, 8); const all = [RED, GREEN, ['#3a4a8a', '#5a72c0', '#9ab0ec'], BRASS, ['#6a4a7a', '#9470a8', '#c8a4d8']], n = 4 + Math.floor(v.cx * 5) % 3; for (let k = 0; k < n; k++) { const w = 40 - (k * 7 + Math.floor(v.cx)) % 9, x = -w / 2 + ((k * 11 + Math.floor(v.cx) * 3) % 7) - 3, y = -9 - k * 9; b(INK, x - 2, y - 2, w + 4, 12); b(all[(k + Math.floor(v.cx)) % 5][1], x, y, w, 8); b(all[(k + Math.floor(v.cx)) % 5][2], x, y, w, 2); b('#f4ecd6', x + 4, y + 3, w - 4, 3); b('#c8bea2', x + 4, y + 5, w - 4, 1); }
  const top = -9 - (n - 1) * 9; b(INK, -12, top - 7, 27, 8); b('#fffaf0', -10, top - 5, 23, 3); b('#8a9ac0', -7, top - 4, 9, 1); b('#8a9ac0', 4, top - 4, 7, 1);
}; ODD.chongsach.near = -4;
ODD.chaucay = (b, v, t, c, A) => {
  b('rgba(20, 14, 34, .3)', -24, -5, 54, 9); b(INK, -21, -30, 42, 30); b('#8a5038', -19, -28, 38, 26); b('#b8704c', -19, -28, 28, 24); b('#dc9468', -19, -28, 8, 22); b(INK, -24, -36, 48, 10); b('#c88058', -22, -34, 44, 6); b('#eab088', -22, -34, 44, 2); rod(b, 0, -36, -2, -58, 4, WOOD);
  const sway = calm(A) ? 0 : Math.sin(t * 1.3 + v.cx) * 1.6; for (const [x, y, rx, ry] of [[-17, -58, 13, 8], [16, -60, 14, 9], [-9, -72, 14, 10], [9, -76, 14, 10], [0, -64, 15, 10], [-1, -86, 11, 8]]) lump(b, x + sway * (-y - 50) / 26, y, rx, ry, MOSS, 2); for (const [x, y] of [[-12, -74], [12, -78], [2, -66]]) b('#e0584a', x + sway * (-y - 50) / 26, y, 5, 4);
}; ODD.chaucay.near = -4; ODD.chaucay.pad = 100;

// ---- Who one practises on -----------------------------------------------------------------------------------
Object.assign(BITS, {bongbong: ['#ffffff', '#ff7a6a', '#ffd84a'], mocnhan: ['#96643a', '#c08a52', '#e4bf86'], thaymon: ['#c9d3c0', '#a3ae9c', '#ffffff']});
const BALLOON = [['#b02a34', '#f0545a', '#ffb0a4'], ['#b87a10', '#ffca3a', '#fff0a4'], ['#1f7a48', '#4fcf7c', '#c0ffcc'], ['#2458a8', '#58a4f8', '#c8e6ff'], ['#a83a80', '#ff82c4', '#ffd6ee']];
const star = (c, x, y, r, tone) => { const b = px(c); b(INK, x - r - 1, y - 2, r * 2 + 2, 4); b(INK, x - 2, y - r - 1, 4, r * 2 + 2); b(tone, x - r, y - 1, r * 2, 2); b(tone, x - 1, y - r, 2, r * 2); b('#ffffff', x - 1, y - 1, 2, 2); };
const dizzy = (c, x, y, t, q, w = 24) => { for (let k = 0; k < 3; k++) { const a = (q ? 0 : t * 4.4) + k / 3 * TAU; star(c, Math.round(x + Math.cos(a) * w), Math.round(y + Math.sin(a) * w * .34), 5, k % 2 ? '#fff0a8' : '#ffcf40'); } };
const OWN = {
  bongbong(A, p, tr, t) {
    const c = A.ctx, q = calm(A), T3 = BALLOON[(p.guise || 0) % 5], tilt = q ? 0 : Math.sin(t * 2 + p.x * .02) * .08, x = Math.round(p.x), y = Math.round(p.y - 6); c.fillStyle = 'rgba(8, 6, 16, .3)'; c.beginPath(); c.ellipse(x, y + 42, 12, 5, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y); c.rotate(tilt); const b = px(c); for (let k = 0; k < 11; k++) b(k % 2 ? '#d8d4e0' : '#f4f0ff', -1 + Math.sin(k * .7 + (q ? 0 : t * 3)) * 3, 20 + k * 2, 2, 2); b(INK, -4, 17, 8, 6); b(T3[0], -3, 17, 6, 4); blob(b, 0, 0, 19, 21, INK); blob(b, 0, 0, 17, 19, T3[0]); blob(b, -1, -2, 15, 16, T3[1]); blob(b, -6, -9, 5, 5, T3[2]); b('#ffffff', -9, -13, 4, 5); b('#ffffff', -10, -7, 2, 2); c.restore();
  },
  // A man of wood on a post: straw hat, a red scarf, two arms that end in padded fists.
  mocnhan(A, p, tr, t, dt) {
    const c = A.ctx, q = calm(A), at = clamp(p.at || 0, 0, 1), out = p.act === ACT.stun, wind = p.act === ACT.wind, hit = p.act === ACT.strike, x = Math.round(p.x), foot = Math.round(p.y + 20), left = Math.cos(p.a) < 0 ? -1 : 1; c.fillStyle = 'rgba(8, 6, 16, .42)'; c.beginPath(); c.ellipse(x, foot - 1, 34, 12, 0, 0, TAU); c.fill();
    const el = once('moc nhan', () => canvas(180, 170, () => {})), g = el.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 180, 170); g.translate(90, 150); const b = px(g);
    slab(b, -28, -9, 56, 9, ['#5a5648', '#8a8474', '#beb8a4']); b(INK, -8, -18, 16, 12); b(WOOD[0], -6, -18, 12, 11);
    const turn = out ? (q ? .1 : Math.sin(t * 7) * .12) : wind ? -left * at * .16 : hit ? left * (1 - at) * .2 : q ? 0 : Math.sin(t * 2.2) * .02; g.save(); g.translate(0, -16); g.rotate(turn); g.translate(0, 16);
    // Arms: hanging; drawn back; out at whoever stands there.
    const arm = s => { const front = s === left, k = p.guise || 1; let X, Y; if (out) { X = s * 34; Y = -26; } else if (wind) { const u = ease(at); X = k === 1 ? s * (30 - u * 8) : s * (32 + u * 8) * (front ? -.2 + (1 - u) : 1); Y = k === 1 ? -44 - u * 54 : -44 - (front ? u * 10 : 0); if (k !== 1 && front) X = -left * (6 + u * 24); } else if (hit) { X = k === 1 ? s * 22 : front ? left * 58 : s * 30; Y = k === 1 ? -20 : -44; } else { X = s * 33; Y = -40 + (q ? 0 : Math.sin(t * 2.2 + s) * 2); } rod(b, s * 17, -54, X, Y, 7, WOOD); lump(b, X, Y, 11, 11, RED); b('#fff4d8', X - 6, Y + 5, 12, 3); };
    arm(-left); for (let k = 0; k < 62; k += 2) { const w = 20 + Math.sin(k / 62 * Math.PI) * 4; b(INK, -w - 2, -78 + k, w * 2 + 4, 3); } for (let k = 0; k < 60; k += 2) { const w = 19 + Math.sin(k / 62 * Math.PI) * 4; b(WOOD[1], -w, -77 + k, w * 2, 2); b(WOOD[2], -w, -77 + k, 5, 2); b(WOOD[0], w - 7, -77 + k, 7, 2); } for (const [X, Y, h] of [[-10, -40, 18], [4, -34, 14], [10, -44, 10], [-4, -28, 10]]) b(WOOD[0], X, Y, 2, h); for (const Y of [-30, -22]) { b(INK, -23, Y - 1, 46, 6); b(STEEL[1], -22, Y, 44, 4); b(STEEL[2], -22, Y, 44, 1); if (Y < -25) break; }
    // The face somebody has painted on it.
    for (const s of [-1, 1]) { blob(b, s * 9, -58, 7, 7, INK); blob(b, s * 9, -58, 5, 5, '#fff8e2'); if (out) { line(b, s * 9 - 4, -62, s * 9 + 4, -54, 2, INK); line(b, s * 9 + 4, -62, s * 9 - 4, -54, 2, INK); } else b(INK, s * 9 - 2 + left, -60, 4, 5); line(b, s * 3, -65 + (out ? -3 : 1), s * 15, -69 + (out ? 3 : 0), 4, INK); } b(INK, -9, -48, 18, out ? 8 : 5); b(out ? '#7a2a30' : '#fff8e2', -7, -47, 14, out ? 5 : 2); if (!out) for (const X of [-4, 0, 4]) b(INK, X - 1, -48, 1, 4);
    b(INK, -23, -41, 46, 9); b(RED[1], -21, -40, 42, 6); b(RED[2], -21, -40, 42, 2); b(INK, left * -20 - 5, -38, 10, 18); b(RED[1], left * -20 - 3, -37, 6, 15); for (let k = 0; k < 18; k += 2) { const w = 4 + k * 1.8; b(INK, -w - 2, -96 + k, w * 2 + 4, 3); } for (let k = 2; k < 18; k += 2) { const w = 3 + k * 1.8; b(PALE[1], -w, -96 + k, w * 2, 2); b(PALE[2], -w, -96 + k, w * .8, 2); b(PALE[0], w * .4, -96 + k, w * .6, 1); } arm(left); g.restore();
    if (tr.flash > 0 || wind && at > .55) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tr.flash > 0 ? 'rgba(255, 255, 255, .8)' : `rgba(255, 74, 58, ${.14 + .2 * Math.sin(t * 34) ** 2})`; g.fillRect(0, 0, 180, 170); }
    const j = wind && at > .75 && !q ? Math.round(Math.sin(t * 58)) : 0; c.drawImage(el, x - 90 + j, foot - 150); if (out) dizzy(c, x, foot - 104, t, q);
    if (p.hp < p.maxHp) { const w = 58, y = foot - 118; c.fillStyle = INK; c.fillRect(x - w / 2 - 2, y - 2, w + 4, 8); c.fillStyle = '#3a3457'; c.fillRect(x - w / 2, y, w, 4); c.fillStyle = out ? '#ffcf40' : '#a89a90'; c.fillRect(x - w / 2, y, Math.max(1, Math.round(w * p.hp / p.maxHp)), 4); }
  },
  // The teacher on his own two feet: the same leaves, two stone fists, chalk in one of them.
  thaymon(A, p, tr, t, dt) {
    const c = A.ctx, q = calm(A), at = clamp(p.at || 0, 0, 1), x = Math.round(p.x), foot = Math.round(p.y + 32), out = p.act === ACT.stun, wind = p.act === ACT.wind, hit = p.act === ACT.strike, go = p.act === ACT.move, k = p.guise || 0, side = Math.cos(p.a) < 0 ? -1 : 1, late = (A.s.dg?.stage || 1) > 1; tr.walk = (tr.walk || 0) + (go ? tr.step * .06 : 0);
    // k: 1 shut, 2 open, 3 roll call, 4 straight across, 5 chalk (school.js: thaymon).
    const want = out ? .3 : k === 2 && hit ? 1 : k === 2 && wind ? .12 + (q ? 0 : Math.sin(t * 40) * .04) : k === 1 && wind ? .55 * ease(at) : 0; tr.open = (tr.open || 0) + clamp(want - (tr.open || 0), -dt * (k === 1 ? 14 : 5), dt * 9); const open = clamp(tr.open, 0, 1);
    const beat = go && !q ? Math.sin(tr.walk) : 0, lift = go ? Math.abs(Math.cos(tr.walk)) * 4 : 0, breath = q || go ? 0 : Math.round(Math.sin(t * 3) * 1.2), tilt = out ? (q ? .06 : Math.sin(t * 6) * .07) : k === 4 && hit ? side * .2 : k === 4 && wind ? -side * .16 * at : beat * .05, down = k === 1 && hit ? 5 * (1 - at) : wind ? 3 * at : 0;
    c.fillStyle = 'rgba(8, 6, 16, .42)'; c.beginPath(); c.ellipse(x, foot - 1, 62, 20, 0, 0, TAU); c.fill(); if (out) { c.strokeStyle = 'rgba(255, 207, 64, .85)'; c.lineWidth = 3; c.setLineDash([7, 5]); c.lineDashOffset = -t * 30; c.beginPath(); c.ellipse(x, foot - 1, 66, 24, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    const el = once('thay mon di', () => canvas(300, 220, () => {})), g = el.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 300, 220); g.translate(150, 190); const b = px(g);
    for (const s of [-1, 1]) { const up = go ? Math.max(0, Math.sin(tr.walk + (s > 0 ? Math.PI : 0))) * 9 : 0; slab(b, s * 24 - 15, -20 - up, 30, 20, ARCH); b(ARCH[0], s * 24 - 15, -6 - up, 30, 2); for (const X of [-7, 3]) b(INK, s * 24 + X, -6 - up, 2, 6); b(MOSS[1], s * 24 - 15, -20 - up, 12, 3); }
    g.save(); g.translate(0, -14); g.rotate(tilt); g.translate(0, -lift + down + breath); const o = mood(A, p.x, p.y, t, out ? {cross: 1, talk: .35, brow: -1, lid: 0} : {brow: wind || late ? 1 : .4, hot: wind, ...(k === 3 && hit ? {talk: 1} : k === 1 && hit ? {lid: 1, talk: .1} : {})});
    if (open > .02) way(px(g), g, {x: 0, y: 0, room: 'san'}, t, A, o, open); else g.drawImage(leaves(o), -54, -120); if (open > .3) { const v = {x: 0, y: 0}, a = q ? .8 : .7 + Math.sin(t * 9) * .2; halo(g, v, 0, -46, 62 * open, '255, 214, 120', a); lump(b, 0, -48, 13 * open, 15 * open, ['#d8902c', '#ffcf5a', '#fffbe0'], 0); }   // what is behind the door: the place to shoot at
    for (const s of [-1, 1]) for (const y of [-28, -92]) slab(b, s < 0 ? -58 : 42, y, 16, 9, ['#4a4a54', '#74747f', '#a4a4b0'], 1); g.restore();
    // Fists. The one on the side he turns to holds the chalk.
    const fist = s => { const main = s === side; let X = s * 72, Y = -44 + (q ? 0 : Math.sin(t * 2.6 + s) * 3); if (go) Y += Math.sin(tr.walk + (s > 0 ? 0 : Math.PI)) * 7; if (out) { X = s * 60; Y = -16; } else if (k === 5 && main) { X = side * (wind ? 62 - at * 22 : 92); Y = wind ? -84 - at * 16 : -52; } else if (k === 3 && wind) { X = s * 58; Y = -70 - at * 40; } else if (k === 3 && hit) { X = s * 44; Y = -40; } else if (k === 1 && wind) { X = s * (72 + at * 18); Y = -58; } else if (k === 1 && hit) { X = s * 34; Y = -40; } else if (k === 2 && (wind || hit)) { X = s * (hit ? 84 : 60); Y = -62; } else if (k === 4) { X = s * 66 - side * (hit ? 26 : -12 * at); Y = -46; } if (main && !out) { g.save(); g.translate(X, Y); g.rotate(side * .7); const d = px(g); d(INK, -6, -30, 12, 34); d('#ffffff', -4, -28, 8, 30); d('#d8d4e0', 2, -28, 2, 30); g.restore(); } lump(b, X, Y, 16, 14, STONE); for (const u of [-7, 0, 7]) b(STONE[0], X + u - 1, Y + 1, 2, 8); b(INK, X - 9, Y + 9, 18, 1); };
    fist(-side); fist(side);
    if (tr.flash > 0 || wind && at > .5) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tr.flash > 0 ? 'rgba(255, 255, 255, .34)' : `rgba(255, 74, 58, ${.1 + .16 * Math.sin(t * 34) ** 2})`; g.fillRect(0, 0, 300, 220); }
    const j = tr.hitT > 0 && !q ? tr.hitX : wind && at > .72 && !q ? Math.round(Math.sin(t * 58)) : 0; c.drawImage(el, x - 150 + j, foot - 190); if (out) dizzy(c, x, foot - 150, t, q, 40);
    if (open > .8 && k === 2 && !q) for (let n = 0; n < 9; n++) { const u = (t * 1.7 + n / 9) % 1, a = p.a + (rnd(n, 1) - .5) * 1.1, r = 40 + u * 260; c.globalAlpha = (1 - u) * .8; c.fillStyle = n % 3 ? '#ffffff' : '#e8f0ff'; c.save(); c.translate(x + Math.cos(a) * r, p.y + Math.sin(a) * r); c.rotate(a); c.fillRect(-14, -1, 28 - u * 10, 3); c.restore(); c.globalAlpha = 1; }
    A.bossExtra(p, tr, {top: 100, zoom: 1}, x, foot, 0, t, dt);
  }
};
const mob = P.dungeonMob;
P.dungeonMob = function (p, i, t, dt) {
  const draw = OWN[p.kind]; if (!draw) return mob.call(this, p, i, t, dt); let tr = this.tracks[i]; if (!tr || tr.kind !== p.kind || Math.hypot(p.x - tr.x, p.y - tr.y) > 260) tr = this.tracks[i] = {kind: p.kind, x: p.x, y: p.y, dist: 0, hp: p.hp, flash: 0, left: false, ghosts: [], step: 0, act: p.act};
  const lost = tr.hp - p.hp; tr.step = Math.hypot(p.x - tr.x, p.y - tr.y); tr.hp = p.hp; tr.x = p.x; tr.y = p.y; tr.act = p.act; tr.flash = Math.max(0, tr.flash - dt); tr.hitT = Math.max(0, (tr.hitT || 0) - dt); if (lost > .5 && p.kind !== 'bongbong') { this.dungeonNumber(tr, p, lost, p.kind === 'thaymon' ? 110 : 80); tr.hitX = -(tr.hitX || 3); tr.hitT = .085; } draw(this, p, tr, t, dt);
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

// ==== What moves, what shines, what is heard =================================================================
const SCHOOL = new Set(['nhatro', 'nhapmon']), mine = (A, s) => SCHOOL.has(s?.tale?.x?.id) ? ExploreArt.own(A, s) : null;
const block = P.trekBlock, ground = P.dungeonGround, light = P.dungeonLight, hud = P.dungeonHud, burst = P.dungeonBurst, start = P.dungeonStart;
P.dungeonStart = function (s) { start.call(this, s); this.thay = this.sanAt = this.bells = this.arrows = this.fan = this.power = this.bowlAt = this.drumAt = null; };
P.trekBlock = function (w, s, t, put) {
  const first = !this.housePut; block.call(this, w, s, t, put); const r = first && mine(this, s); if (r?.look !== 'nhapmon') return; const q0 = calm(this);
  for (const q of r.things) if (q.k === 'duocda' && burns(this, q)) put(q.x, q.y - 30, 160, () => { flame(this.ctx, q.x, q.y - 76, q0 ? 1 : t + q.x * .1, .95); });
};
P.dungeonGround = function (s, t, dt, inView) { this.schoolT = t; ground.call(this, s, t, dt, inView); const r = mine(this, s); if (r?.look === 'gieng') shaft(this, r, t); };
P.dungeonLight = function (s, ...a) {
  const r = mine(this, s); if (!r) return light.call(this, s, ...a); const [, Z, camX, camY, t] = a, c = this.ctx, q = calm(this), X = v => (v - camX) * Z, Y = v => (v - camY) * Z, on = w => has(this, w);
  LOOKS.nhatro.dim = on('cupdien') ? .8 : .06; LOOKS.nhapmon.dim = on('toi') ? .88 : .16; light.call(this, s, ...a);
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
  const {type, x, y, item} = ev, q = this.reduced, shake = v => { if (!q) this.shake = Math.max(this.shake, v); }, say = (text, color, up = 54, ttl = 1.1) => this.labels.push({x, y: y - up, text, color, ttl}), bits = (n, tones, v, up = 60, size = 4, ttl = .6, wide = 0) => { for (let k = 0; k < (q ? n / 3 : n); k++) { const a = Math.random() * TAU, w = v * (.35 + Math.random() * .65); this.particles.push({x: x + (Math.random() - .5) * wide, y: y - 10, vx: Math.cos(a) * w, vy: Math.sin(a) * w - up, ttl: ttl * (.6 + Math.random() * .4), color: tones[k % tones.length], size}); } }, STRAW = ['#d9a840', '#f4d06c', '#ffe89a'], ROCK = ['#a3ae9c', '#c9d3c0', '#77836f'], CHALK = ['#ffffff', '#e8e4f0', '#d0ccd8'];
  switch (type) {
    // In the room.
    case 'mualon': case 'noisoi': case 'hupmi': case 'imang': case 'sansang': case 'gioroi': case 'lepbep': case 'anno': case 'baihoc': case 'omnhau': case 'thoibong': case 'hachuong': case 'buocxa': this.sound(type); return true;
    case 'trongtruong': this.sound(type); this.drumAt = this.schoolT || 0; shake(.12); return true;
    case 'nhacto': this.sound('nhacto'); return true;
    case 'cupdien': this.sound('cupdien'); return true;
    case 'gosan': this.sound('gosan'); shake(.3); bits(8, ['#e9dcc0', '#c9b896'], 50, 30, 3, .5, 150); return true;
    case 'cuasan': this.sound('cuasan'); shake(.6); bits(22, ['#e9dcc0', '#8fb8a8', '#c98a62', '#ffe08c'], 170, 90, 5, .8, 170); return true;
    case 'rotxuong': this.sound('rotxuong'); return true;
    // In the storeroom.
    case 'roirom': this.sound('roirom'); shake(.8); return true;
    case 'chamduoc': this.sound('chamduoc'); return true;
    case 'momat': this.sound('momat'); shake(.45); bits(18, ROCK, 90, 10, 4, .8, 120); return true;
    case 'nhacvk': this.sound('nhacvk'); return true;
    case 'thuvk': this.sound(item || 'keng'); if (item === 'keng') bits(8, ['#fff0a8', '#ffffff'], 130, 60, 3, .3); if (item === 'uych') { shake(.25); bits(6, ['#c2bba6', '#8a8474'], 70, 10, 4, .4); } if (item === 'xoet') bits(5, ['#4a2a2a', '#7a4a3a'], 30, 40, 2, .7); return true;
    case 'dongdo': this.sound('dongdo'); shake(.5); return true;
    case 'dungim': this.sound('dungim'); return true;
    case 'dosap': this.sound('dosap'); shake(1); bits(40, ['#c2bba6', '#8a8474', '#dfe6ee', '#fff0a8'], 210, 60, 6, .9, 170); return true;
    case 'nangluc': this.power = {id: POWER[item] ? item : 'lan', t: 0}; this.sound('nangluc'); return true;
    case 'cuathay': this.sound('cuathay'); shake(.25); bits(10, ROCK, 60, 10, 4, .6, 90); return true;
    case 'lamduoc': this.sound('lamduoc'); return true;
    // In the lessons.
    case 'noibong': this.sound('noibong'); say('BÙM!', '#fff0a8', 40, .6); bits(12, ['#ff7a6a', '#ffd84a', '#58a4f8', '#ff82c4', '#ffffff'], 170, 30, 4, .45); return true;
    case 'vephan': this.sound('vephan'); return true;
    case 'reng': this.sound('reng'); say('RENG!', '#ffe27a', 118, 1); shake(.15); return true;
    case 'trungten': this.sound('trungten'); say('ÚI!', '#ffb0a0', 46, .7); shake(.3); return true;
    case 'moc': this.sound('moc'); shake(.35); bits(item === 'tron' ? 16 : 8, ['#c2bba6', '#d8d2bc', '#8a8474'], 160, 20, 5, .5); return true;
    case 'roituong': this.sound('roituong'); shake(.9); bits(34, ROCK, 200, 60, 6, .9, 140); return true;
    case 'vaotuong': this.sound('vaotuong'); shake(.6); bits(16, ROCK, 110, 30, 5, .7, 140); return true;
    case 'dongcuada': this.sound('dongcuada'); say('RẦM!', '#fff0a8', 130, .7); shake(.7); bits(18, ROCK, 190, 30, 5, .6, 60); return true;
    case 'mocuada': this.sound('mocuada'); shake(.3); return true;
    case 'nem': this.sound('nem'); bits(4, CHALK, 60, 10, 3, .3); return true;
    case 'congtrang': this.sound('congtrang'); shake(.3); bits(30, CHALK, 160, 40, 4, 1, 80); return true;
    case 'quacong': this.sound('quacong'); return true;
  }
  return burst.call(this, ev);
};
globalThis.SchoolArt = {leaves, face};
})();
