// Chuyến Xe Không Điểm Đến (the opening): how the night train, the bus in the fog, the empty hospital and the wharf look.
// The rules of a place one searches are explore.js, the rooms bus.js, ward.js and wharf.js, the way a room is painted
// explore-art.js. What moves is drawn every frame (ODD): the world outside the windows, lamps that fail, a light behind a curtain.
(() => {
'use strict';
const K = ExploreArt.kit, {INK, T, TAU, rnd, two, shade, stripe, once, WALLS, FLOORS, LOOKS, ODD, HANG, GLOW, LAMPS, UP, PAD, TINT} = K, P = Arena.prototype;
Object.assign(Arena.dungeonKit.BITS, {vong: ['#eef4ea', '#a8c0cc', '#e8483c'], nhai: ['#c9d6d8', '#b0303a', '#1a1830']});
const blob = (b, x, y, rx, ry, tone) => { for (let v = -ry + 1; v < ry; v += 2) { const w = two(rx * Math.sqrt(Math.max(0, 1 - (v / ry) ** 2))); if (w > 0) b(tone, two(x) - w, two(y + v), w * 2, 2); } };
const {slab, used} = K, box = (b, x, y, w, h, tone, hi = .22, lo = -.26) => slab(b, x, y, w, h, [shade(tone, lo), tone, shade(tone, hi)]);
const words = (c, text, x, y, size, tone, align = 'center', weight = 800) => { c.save(); c.font = `${weight} ${size}px VN, sans-serif`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = tone; c.fillText(text, x, y); c.restore(); };
// The words of the story, as a set (the same string is not split twice).
let memo = {f: null, set: new Set()}; const has = (A, w) => { const f = A?.s?.tale?.x?.f || ''; if (memo.f !== f) memo = {f, set: new Set(f.split(',').filter(Boolean))}; return memo.set.has(w); };
const calm = A => A.reduced;

// ==== Fog ====================================================================================================
const FOG = ['#4c5f78', '#5f748c', '#7a90a4', '#97abb9', '#b4c4cb'];
// Banks of it, near ones quicker. run: how far one has come, in pixels.
function fog(b, x, y, w, h, run, t, seed = 0) {
  for (let v = 0; v < h; v += 4) b(FOG[Math.min(4, v / h * 4.6 | 0)], x, y + v, w, Math.min(4, h - v));
  for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const len = w + 220, u = ((rnd(k, j, seed) * len - run * (.16 + j * .16) + Math.sin(t * .2 + k) * 8) % len + len) % len - 110; blob(b, x + u, y + h * (.24 + j * .27) + rnd(k, j, 5) * 12, 44 + rnd(k, j, 2) * 34, 5 + j * 3, ['#6b8097', '#8a9fae', '#c2d0d4'][j]); }
}
const clip = (c, x, y, w, h, draw) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); draw(); c.restore(); };

// ==== The train and the bus from inside ========================================================================
// One strip of wall is one window: 128 wide, the hole at 16..112 x 20..72.
const WIN = {x: 16, y: 20, w: 96, h: 50};
const carriage = (name, tones) => () => once('tuong ' + name, () => stripe((c, b) => {
  const [main, low, trim, frame] = tones; b(main, 0, 0, 128, 116); b(shade(main, .16), 0, 0, 128, 3); b(low, 0, 78, 128, 38); b(trim, 0, 76, 128, 4); b(shade(trim, .3), 0, 76, 128, 1); b(shade(low, -.3), 0, 106, 128, 10);
  for (let k = 0; k < 26; k++) b(rnd(k, 1) > .5 ? shade(low, .08) : shade(low, -.08), two(rnd(k, 2) * 120), 82 + two(rnd(k, 3) * 22), 4 + two(rnd(k, 4) * 8), 2);
  for (const x of [3, 121]) for (const y of [8, 88, 100]) { b(shade(main, -.4), x, y, 4, 4); b(shade(main, .3), x, y, 2, 2); }
  b(INK, WIN.x - 7, WIN.y - 7, WIN.w + 14, WIN.h + 14); b(frame, WIN.x - 5, WIN.y - 5, WIN.w + 10, WIN.h + 10); b(shade(frame, .35), WIN.x - 5, WIN.y - 5, WIN.w + 10, 2); b(shade(frame, -.3), WIN.x - 5, WIN.y + WIN.h + 3, WIN.w + 10, 2); b('#131a2c', WIN.x, WIN.y, WIN.w, WIN.h);
}));
// A sleeping carriage: cream above, red-brown panels below, a brass rail between them. The window of a compartment is a thing of its own.
const sleeper = (name, panel) => () => once('tuong ' + name, () => stripe((c, b) => {
  b('#cfb283', 0, 0, 128, 116); b('#e2c898', 0, 0, 128, 4); for (let k = 0; k < 30; k++) b(rnd(k, 1) > .5 ? '#d6ba8c' : '#c6a878', two(rnd(k, 2) * 118), 8 + two(rnd(k, 3) * 54), 6 + two(rnd(k, 4) * 14), 2);
  b('#7c3f3a', 0, 74, 128, 42); b('#e0b45c', 0, 70, 128, 5); b('#f6d88c', 0, 70, 128, 1); b('#9a7434', 0, 74, 128, 1); for (let x = 4; x < 128; x += panel) { b('#5e2c2a', x, 80, panel - 8, 28); b('#8e4c44', x + 2, 82, panel - 12, 24); b('#a86258', x + 2, 82, panel - 12, 2); b('#6c3430', x + 2, 103, panel - 12, 3); } b('#4a2222', 0, 111, 128, 5);
}));
Object.assign(WALLS, {khoang: sleeper('khoang', 32), hanhtau: sleeper('hanhtau', 64), xe: carriage('xe', ['#5c7c86', '#3f5660', '#c9b25c', '#9aa8b0'])});
Object.assign(FLOORS, {
  // Long boards from one end to the other, a runner down the middle; past the joint of the two carriages there is no runner any more.
  toa(c, b, x0, y0, w, h) {
    b('#5a3a2c', x0, y0, w, h); for (let y = 0, r = 0; y < h; y += 12, r++) { b(r % 2 ? '#6b4634' : '#634030', x0, y0 + y, w, 11); b('#7c5440', x0, y0 + y, w, 1); for (let x = rnd(r, 3) * 160; x < w; x += 150 + rnd(r, x | 0) * 60) b('#4a2e24', x0 + x, y0 + y, 2, 11); }
    const y = y0 + h * .42, k = h * .3; const Y = Math.round(y), H = Math.round(k), d = K.plain(c); d('rgba(8,6,16,.3)', x0, Y + H, w, 4); K.weave(c, '#76243a', x0, Y, w, H); K.weave(c, '#96384c', x0, Y + H * .3 | 0, w, H * .4 | 0); for (const v of [5, H - 8]) { d('#48142a', x0, Y + v - 1, w, 5); for (let x = 0; x < w; x += 3) d(x % 6 ? '#c59a4e' : '#e6c47c', x0 + x, Y + v, 2, 3); } for (let x = 20; x < w; x += 40) { K.star(d, x0 + x, Y + H / 2 | 0, 7, '#d8a850', '#76243a'); K.star(d, x0 + x + 20, Y + H / 2 | 0, 4, '#c8707c', '#76243a'); }
  },
  // Ribbed rubber, worn pale where people walk, wet by the door.
  xe(c, b, x0, y0, w, h) {
    b('#3a4650', x0, y0, w, h); for (let y = 0; y < h; y += 6) { b('#46545e', x0, y0 + y, w, 4); b('#566570', x0, y0 + y, w, 1); } b('rgba(150,170,180,.14)', x0, y0 + h * .4, w, h * .32); b('#c9b25c', x0, y0 + h * .4 - 3, w, 3); b('#c9b25c', x0, y0 + h * .72, w, 3); for (let x = 0; x < w; x += 128) { b('#2c363f', x0 + x, y0, 2, h); }
    for (let k = 0; k < 26; k++) b(k % 2 ? 'rgba(20,26,34,.4)' : 'rgba(170,186,190,.2)', x0 + two(rnd(k, 1) * w), y0 + two(rnd(k, 2) * h), 6 + two(rnd(k, 3) * 12), 2);
    K.pool(b, x0 + w - 230, y0 + 34, 46, 10, 3, ['rgba(20, 28, 38, .5)', '#2c3b48', '#3a4e5e', '#5c7486', '#9ab4c2']);
  }
});
Object.assign(LOOKS, {khoangtau: {wall: 'khoang', floor: 'toa', beam: '#5a3426', unlit: 1, dim: .34, tone: '24, 12, 34'}, hanhtau: {wall: 'hanhtau', floor: 'toa', beam: '#5a3426', unlit: 1, dim: .58, tone: '14, 10, 34'}, xesuong: {wall: 'xe', floor: 'xe', beam: '#3a4a54', unlit: 1, dim: .42, tone: '10, 18, 34'}});

// How far the vehicle has come. It stands still where the story says so.
const run = (A, t, v) => { const q = A.busRun ??= {t, x: 0, v}, dt = Math.max(0, Math.min(.1, t - q.t)); q.t = t; q.v += (v - q.v) * Math.min(1, dt * 1.2); q.x += q.v * dt; return q.x; };
// The world outside, through every window of the room the thing stands in.
const windows = (b, v, c, A, draw, skip = []) => {
  const r = A.s && Explore.HOUSES[A.s.tale.x.id].rooms[v.room], w = r.X1 - r.X0, top = -104;
  for (let k = 0; k * 128 < w; k++) { if (skip.includes(k)) continue; const x = r.X0 + k * 128 + WIN.x, y = r.Y0 + top + WIN.y; clip(c, x, y, WIN.w, WIN.h, () => draw(x - v.x, y - v.y, k)); }
};
// The window of the compartment, wide, with the night going by behind it, and its two curtains.
const NIGHT = {x: -84, y: -96, w: 168, h: 62};
ODD.canhtau = (b, v, t, c, A) => {
  const go = run(A, t, calm(A) ? 0 : 340), {x, y, w, h} = NIGHT, W = 1100; b(INK, x - 9, y - 9, w + 18, h + 18); b('#8a5c3c', x - 7, y - 7, w + 14, h + 14); b('#b88050', x - 7, y - 7, w + 14, 3); b('#5e3c28', x - 7, y + h + 4, w + 14, 3);
  clip(c, v.x + x, v.y + y, w, h, () => {
    for (let i = 0; i < h; i += 4) b(['#141c34', '#1a2442', '#223050', '#2c3c5e'][Math.min(3, i / 16 | 0)], x, y + i, w, 4); for (let j = 0; j < 17; j++) b('#c8d4f0', x + rnd(j, 1) * (w - 4), y + rnd(j, 2) * 22, 2, 2); blob(b, x + 128, y + 13, 8, 8, '#f4ecc8'); blob(b, x + 124, y + 11, 6, 6, '#1c2746');
    const at = (u, s) => ((u * W - go * s) % W + W) % W - 100;
    for (let j = 0; j < 14; j++) blob(b, x + at(rnd(j, 1), .1), y + 46, 40 + rnd(j, 2) * 30, 9 + rnd(j, 3) * 9, '#18243c');
    b('#101828', x, y + 48, w, 16); for (let j = 0; j < 9; j++) { const u = at(rnd(j, 5), .45), q = 3 + rnd(j, 6) * 5; b(j % 3 ? '#ffd88a' : '#f7a85e', x + u, y + 46 - q, 3, 3); b('rgba(255,216,138,.35)', x + u - 5, y + 47 - q, 12, 1); }
    { const u = ((-go * 1.7) % 900 + 900) % 900 - 60; b('#0a0f1c', x + u, y, 6, h); b('#0a0f1c', x + u - 16, y + 9, 38, 3); } b('#0a0f1c', x, y + 7 + Math.sin(go * .012) * 3, w, 1);
    b('rgba(255,214,140,.10)', x, y, w, h); b('rgba(255,240,200,.16)', x + 34, y, 8, h); b('rgba(255,240,200,.08)', x + 48, y, 3, h);
  });
  b(INK, x + w / 2 - 3, y, 6, h); b('#8a5c3c', x + w / 2 - 1, y, 2, h); b(INK, x - 20, y - 13, w + 40, 6); b('#e0b45c', x - 18, y - 12, w + 36, 2);
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const X = s < 0 ? x - 16 + k * 6 : x + w + 10 - k * 6, sway = calm(A) ? 0 : Math.round(Math.sin(t * 2.1 + k * .6) * 1.2); b(INK, X - 1 + sway, y - 9, 8, h + 20 - k * 3); b(['#a8434a', '#8a3038', '#b8545a'][k % 3], X + sway, y - 8, 6, h + 17 - k * 3); }
};
ODD.canhtau.near = -120; ODD.canhtau.pad = 260;
// A berth from its foot end: the pillow under the window, a blanket turned down, a drawer in the board.
ODD.giuongtau = (b, v) => {
  b('rgba(8,6,16,.35)', -31, -4, 66, 9); b(INK, -31, -132, 62, 134); b('#6a4030', -29, -130, 58, 130); b('#94603f', -29, -130, 58, 10); b('#c08a5c', -29, -130, 58, 3);
  b(INK, -27, -120, 54, 104); b('#e9e2d0', -25, -118, 50, 100); b('#ffffff', -25, -118, 50, 2); b('#cfc6b0', -25, -92, 50, 2); b(INK, -20, -116, 40, 24); b('#fbf6e8', -18, -114, 36, 20); b('#ffffff', -18, -114, 36, 3); b('#d4cbb8', -18, -98, 36, 4);
  b(INK, -26, -80, 52, 64); b('#4c6a8c', -24, -78, 48, 60); b('#e8ecf0', -24, -78, 48, 9); b('#b9c4d0', -24, -71, 48, 2); b('#6d8db0', -24, -69, 48, 3); for (const x of [-14, 4]) { b('#5b7b9e', x, -62, 4, 42); b('#3c5878', x + 4, -62, 2, 42); }
  b(INK, -31, -18, 62, 20); b('#7a4a34', -29, -16, 58, 16); b('#a46c48', -29, -16, 58, 3); b('#5a3426', -29, -3, 58, 3); b(INK, -18, -11, 36, 8); b('#8a5840', -16, -10, 32, 5); b('#e0b45c', -4, -9, 8, 2);
}; ODD.giuongtau.near = -70; ODD.giuongtau.pad = 200;
// The small table under the window: a lamp with a shade, a flask, two cups.
ODD.bantau = (b, v, t, c, A) => {
  b('rgba(8,6,16,.35)', -50, -4, 102, 8); b(INK, -6, -34, 12, 34); b('#8a5c3c', -4, -34, 8, 32); b(INK, -54, -44, 108, 13); b('#a06c44', -52, -42, 104, 9); b('#c88f5c', -52, -42, 104, 3); b('#6c442c', -52, -35, 104, 2);
  b(INK, -44, -66, 20, 13); b('#ffdf9a', -42, -64, 16, 9); b('#fff6d8', -42, -64, 16, 2); b(INK, -36, -54, 5, 12); b('#e0b45c', -35, -54, 3, 11); b(INK, 16, -64, 11, 22); b('#3f7a58', 18, -62, 7, 18); b('#6aa883', 18, -62, 2, 18); b('#d8d4c4', 18, -66, 7, 4); for (const x of [30, 40]) { b(INK, x, -52, 8, 10); b('#f4ecda', x + 1, -51, 6, 8); b('#c8bfa8', x + 5, -51, 2, 8); }
  if (!calm(A)) halo(c, v, -34, -58, 60, '255,214,130', .22);
}; ODD.bantau.near = -20; GLOW.bantau = () => 300;
// The other compartments: a shut door, a number, the light of whoever is still awake under it.
HANG.cuakhoang = (b, x, y, v, f, c) => { HuntArt.goods(c, 'cuago', x, y + 5, 42, 120); b(INK, x - 13, y - 84, 26, 17); b('#e0b45c', x - 11, y - 82, 22, 13); b('#f6d88c', x - 11, y - 82, 22, 2); words(c, String(v.so || ''), x, y - 71, 11, '#5a2c1c'); if (v.sang) { b('rgba(255,220,140,.9)', x - 24, y - 3, 48, 3); b('rgba(255,214,130,.30)', x - 28, y, 56, 8); b('rgba(255,214,130,.14)', x - 34, y + 8, 68, 10); } };
// Where this carriage ends and the last one begins: rubber folds in a frame, a plate of steel to step over, and no lamp behind it.
ODD.khoptoa = (b, v, t, c, A) => {
  const sway = calm(A) ? 0 : Math.round(Math.sin(t * 2.4) * 1.5); b(INK, -40, -104, 80, 108); for (let k = 0; k < 9; k++) b(k % 2 ? '#2a2632' : '#1c1924', -38 + k * 8.4, -102 + sway * (k % 2), 8, 106); b(INK, -46, -116, 92, 15); b('#8a5c3c', -44, -114, 88, 11); b('#b88050', -44, -114, 88, 2); words(c, 'TOA CUỐI', 0, -105, 9, '#ffe9b8');
  b(INK, -40, 2, 80, 188); b('#565264', -38, 2, 76, 186); for (let y = 6; y < 186; y += 10) for (let x = y / 10 % 2 | 0 ? -34 : -26; x < 34; x += 16) { b('#6c687c', x, y, 8, 3); b('#403c4c', x, y + 3, 8, 1); } for (const x of [-46, 38]) { b(INK, x, -104, 9, 296); b('#7a4a34', x + 2, -102, 5, 292); b('#b0744c', x + 2, -102, 1, 292); }
}; ODD.khoptoa.near = -200; ODD.khoptoa.pad = 320;
// A light with no lamp, behind whoever stands there.
ODD.sangcuoi = (b, v, t, c, A) => { if (has(A, 'bong')) halo(c, v, 0, -34, 120, '170,200,235', calm(A) ? .5 : .46 + .08 * Math.sin(t * 7)); }; ODD.sangcuoi.near = -40; ODD.sangcuoi.pad = 240; GLOW.sangcuoi = (q, f) => f.has('bong') ? 190 : 0;
ODD.canhxe = (b, v, t, c, A) => {
  const still = has(A, 'dung'), go = run(A, t, still || calm(A) ? 0 : has(A, 'cham') ? 46 : 210);
  windows(b, v, c, A, (x, y, k) => {
    const X = x + v.x; fog(b, x, y, WIN.w, WIN.h, go, t, k);
    // The poles go by. After the sixth one the player knows what may hang there.
    if (!still) { const u = ((X - go * 1.5) % 1500 + 1500) % 1500 - 80; b('#26324a', x + u, y, 6, WIN.h); b('#3a4a62', x + u, y, 2, WIN.h); b('#26324a', x + u - 16, y + 9, 38, 4); b('#26324a', x + u - 14, y + 5, 4, 4); b('#26324a', x + u + 14, y + 5, 4, 4); b('rgba(38,50,74,.7)', x, y + 12 + Math.sin((go + X) * .006) * 3, WIN.w, 1); }
    else { b('#5a6a76', x, y + 14, WIN.w, 36); b('#6e808a', x, y + 14, WIN.w, 3); for (let j = 0; j < 4; j++) b('#48565f', x + j * 26 + 6, y + 20, 2, 30); if (k % 3 === 1) { b('#ffdf9a', x + 34, y + 6, 26, 7); b('rgba(255,223,154,.3)', x + 20, y + 13, 54, 20); } }
    b('rgba(220,232,236,.18)', x + 12, y, 7, WIN.h); b('rgba(220,232,236,.1)', x + 24, y, 3, WIN.h); b('rgba(16,22,36,.4)', x, y + 24, WIN.w, 2);
    // Somebody has breathed on them from outside: a hand, wiped away again by the drops.
    if (has(A, 'aplen') && k > 0 && k < 7) { const u = x + 30 + rnd(k, 8) * 30, z = y + 16 + rnd(k, 9) * 10, up = calm(A) ? 1 : Math.max(0, Math.sin(t * .9 + k * 1.9)); if (up > .1) { c.globalAlpha = up * .75; b('#dbe6ea', u, z, 13, 12); for (let j = 0; j < 4; j++) b('#dbe6ea', u + j * 3.6, z - 11 + (j % 3 ? 0 : 3), 2.6, 11); b('#dbe6ea', u - 5, z + 1, 6, 3); for (let j = 0; j < 3; j++) b('rgba(219,230,234,.5)', u + 2 + j * 4, z + 12, 1.5, 6 + rnd(j, k) * 12); c.globalAlpha = 1; } }
  });
};
ODD.canhxe.near = -120; ODD.canhxe.pad = 1000;
ODD.canhtau.near = ODD.canhxe.near = -90;

// A seat from the side, its back to the left: everybody looks where the bus is going. Its front edge is a thing of its own, so that who sits is in it.
const seat = (tone, metal) => (b, v, t, c, A) => {
  b('rgba(8,6,16,.34)', -26, -5, 54, 8); b(INK, -21, -10, 6, 11); b(INK, 16, -10, 6, 11); b(metal, -19, -9, 3, 8); b(metal, 18, -9, 3, 8);
  b(INK, -30, -60, 16, 52); b(tone, -28, -58, 12, 48); b(shade(tone, .3), -28, -58, 12, 3); b(shade(tone, -.25), -19, -55, 3, 44); b(shade(tone, -.18), -26, -38, 8, 2); b('#e9e2d0', -28, -58, 12, 9); b('#c9bfa6', -28, -51, 12, 2);
  b(INK, -22, -21, 48, 14); b(tone, -20, -19, 44, 10); b(shade(tone, .28), -20, -19, 44, 3); b(shade(tone, -.28), -20, -11, 44, 2);
  for (let y = -46; y < -14; y += 8) { b(shade(tone, -.3), -27, y, 8, 1); b(shade(tone, .2), -27, y + 1, 8, 1); } for (const x of [-6, 9]) { b(shade(tone, -.34), x, -19, 1, 9); b(shade(tone, .24), x + 1, -18, 1, 7); } b('rgba(255, 240, 220, .16)', -13, -17, 20, 2); b('rgba(255, 240, 220, .1)', -9, -15, 24, 1); b(shade('#e9e2d0', -.16), -27, -55, 10, 1); b('#8a4a2a', -19, -4, 3, 2); b('#8a4a2a', 19, -6, 2, 2);
};
const lap = (tone, metal) => b => { b(INK, -22, -14, 38, 9); b(shade(tone, -.04), -20, -12, 34, 5); b(shade(tone, .22), -20, -12, 34, 2); b(INK, -15, -25, 20, 6); b(metal, -13, -23, 16, 2); b(shade(metal, .3), -13, -23, 16, 1); b(INK, -14, -20, 5, 8); b(metal, -13, -20, 3, 7); };
ODD.ghetau = seat('#a8434a', '#c8a060'); ODD.ghetruoc = lap('#a8434a', '#c8a060'); ODD.ghetruoc.near = 14; ODD.ghexe = seat('#2f8a86', '#aab6bc'); ODD.ghexetruoc = lap('#2f8a86', '#aab6bc'); ODD.ghexetruoc.near = 14; ODD.ghetau.near = ODD.ghexe.near = -22;
// A seat one can sit down in oneself (it does not stand in the way), and what is only a place: somebody of the story stands there.
ODD.ghetau2 = ODD.ghetau; ODD.ghexe2 = ODD.ghexe; ODD.ghetautruoc = ODD.ghetruoc; ODD.nguoi = () => {};
// The frame of a window: it lights up when one can look out, or shut it.
HANG.khungkinh = (b, x, y) => { b(INK, x - 55, y - 91, 110, 7); b(INK, x - 55, y - 34, 110, 7); b(INK, x - 55, y - 91, 7, 64); b(INK, x + 48, y - 91, 7, 64); };
ODD.gia = (b, v, t, c) => { b('rgba(8,6,16,.3)', -70, 12, 140, 6); b(INK, -72, 0, 144, 6); b('#b88a4a', -70, 1, 140, 3); for (const x of [-70, 66]) { b(INK, x - 1, -8, 6, 14); b('#e0b45c', x, -7, 3, 12); } };
ODD.balo = (b, v, t, c, A) => { box(b, -17, -36, 34, 32, '#5a7a4a'); b('#46623a', -13, -22, 26, 16); b('#7a9a62', -13, -22, 26, 2); b('#c9a05c', -4, -26, 8, 6); b(INK, -7, -41, 14, 5); b('#46623a', -5, -40, 10, 2); b('#7a9a62', -17, -36, 34, 2); };
ODD.balo.near = 24;
ODD.hoa = (b) => { b('#f2e8d4', -6, -22, 14, 20); b('#d8c8a8', 4, -22, 4, 20); for (const [x, y, t] of [[-8, -30, '#fff6e0'], [2, -34, '#ffe27a'], [9, -28, '#fff6e0'], [-2, -27, '#ffd05a'], [5, -24, '#fff6e0']]) { b('#4a7a4a', x + 1, y + 3, 2, 8); b(INK, x - 4, y - 4, 10, 9); b(t, x - 3, y - 3, 8, 7); b('#e0962e', x, y - 1, 3, 3); } b('#c23a48', -7, -14, 16, 3); };
ODD.hoa.near = 24;

// To hold on to while it drives: poles from the floor to the roof, straps on a rail that swing together.
ODD.cotvin = (b, v, t, c, A) => { b('rgba(8,6,16,.3)', -8, -2, 18, 5); b(INK, -4, -170, 8, 170); b('#b8a24c', -2, -170, 4, 168); b('#ecd98a', -2, -170, 1, 168); b(INK, -6, -5, 12, 6); b('#8a7834', -4, -4, 8, 3); }; ODD.cotvin.pad = 220;
ODD.tayvin = (b, v, t, c, A) => { const go = has(A, 'dung') || calm(A) ? 0 : 1; b(INK, -100, -2, 200, 5); b('#8e9ca6', -100, -1, 200, 2); for (let k = 0; k < 5; k++) { const x = -84 + k * 42, s = Math.round(Math.sin(t * 2.1 + k * .5) * 3 * go); b('#2a323a', x, 2, 3, 12); b(INK, x - 6 + s, 13, 15, 14); b('#e8e2cc', x - 4 + s, 15, 11, 10); b('#4a5a66', x - 1 + s, 18, 5, 4); } }; ODD.tayvin.near = -50; ODD.tayvin.pad = 240;
// What the passengers have with them.
ODD.goihang = b => { b('rgba(8,6,16,.3)', -15, -2, 32, 5); box(b, -14, -22, 28, 22, '#b98a54'); b('#d8b07a', -12, -20, 24, 3); b('#8a5f34', -2, -20, 4, 18); b('#f6ecd2', 3, -14, 8, 6); b('#4a3a4a', 4, -13, 6, 1); b('#4a3a4a', 4, -11, 4, 1); };
ODD.giovai = b => { b('rgba(8,6,16,.3)', -14, -2, 30, 5); box(b, -13, -18, 26, 18, '#8a4a5c'); b('#a8647a', -11, -16, 22, 3); b(INK, -8, -27, 3, 10); b(INK, 6, -27, 3, 10); b(INK, -8, -28, 17, 3); b('#f2e6c0', -7, -22, 14, 6); b('#d8403c', -5, -20, 3, 2); b('#3f7ac0', 0, -20, 3, 2); };
// Where a driver should sit: a dashboard with small lights, and a wheel that turns by itself. On the seat lies a paper.
ODD.voilai = (b, v, t, c, A) => {
  b(INK, 2, -84, 34, 88); b('#3c4a56', 4, -82, 30, 84); b('#536472', 4, -82, 30, 4); b('#2a3540', 28, -78, 6, 80); for (let k = 0; k < 4; k++) b(k === 1 && Math.sin(t * 3) > 0 ? '#ff6a4a' : ['#ffd76a', '#7a3a30', '#7ad08a', '#6ab4e0'][k], 8, -72 + k * 12, 5, 5); b('#dfe8ea', 17, -70, 8, 8); b(INK, 20, -68, 2, 4); b(INK, -8, -48, 14, 6); b('#8a98a4', -6, -47, 12, 3);
  // Half round one way, a rest, half round the other way, the way one drives through a bend. It stands still when the bus does.
  const stop = has(A, 'dung') || calm(A), a = stop ? .4 : Math.sin(t * .55) * 2.6 + Math.sin(t * 1.7) * .5, X = -12, Y = -45, rx = 8, ry = 24, dot = (q, r, tone, w) => b(tone, X + Math.sin(q) * rx * r - w / 2, Y - Math.cos(q) * ry * r - w / 2, w, w);
  for (let q = 0; q < TAU; q += .16) dot(q, 1, INK, 7); for (let k = 0; k < 3; k++) for (let r = .1; r < 1; r += .14) dot(a + k * TAU / 3, r, INK, 5); for (let q = 0; q < TAU; q += .16) dot(q, 1, '#3a4654', 4); for (let k = 0; k < 3; k++) for (let r = .1; r < 1; r += .12) dot(a + k * TAU / 3, r, '#8a98a4', 3); dot(a, 1, '#ffcf40', 5); b('#aab6c0', X - 3, Y - 4, 6, 8);
};
ODD.voilai.near = 6;
ODD.giayghe = (b, v, t, c, A) => { b(INK, -10, -26, 21, 8); b('#f6efda', -8, -25, 17, 5); b('#ffffff', -8, -25, 17, 1); b('#8a8494', -6, -23, 11, 1); b('#8a8494', -6, -21, 8, 1); }; ODD.giayghe.near = 16;
ODD.kinhtruoc = (b, v, t, c, A) => { const go = A.busRun?.x || 0; clip(c, v.x - 6, v.y - 210, 20, 270, () => { for (let k = 0; k < 270; k += 6) b(FOG[2 + (k / 6 % 3)], -6, -210 + k, 20, 6); for (let j = 0; j < 8; j++) { const u = (rnd(j, 1) * 300 + go * .2) % 300; blob(b, 4, -210 + u, 14, 10, '#c2d0d4'); } if (!has(A, 'dung')) { b('rgba(255,236,170,.5)', -6, -40, 20, 40); } }); };
ODD.kinhtruoc.pad = 400; ODD.kinhtruoc.near = -90;
// The door at the front: two leaves of glass and rubber, what stands behind it is fog.
ODD.cuaxe = (b, v, t, c, A) => {
  const open = has(A, 'cuamo'), go = A.busRun?.x || 0; b(INK, -46, -112, 92, 120); b('#8e9ca6', -44, -110, 88, 116); b('#c3ced4', -44, -110, 88, 3); clip(c, v.x - 38, v.y - 104, 76, 106, () => { fog(b, -38, -104, 76, 106, go, t, 9); if (has(A, 'dung')) { b('#7a828a', -38, -10, 76, 16); b('#9aa2a8', -38, -10, 76, 3); b('#4c5862', -24, -92, 48, 62); b('#ffdf9a', -10, -84, 20, 8); b('#1a2030', -16, -66, 32, 60); b('rgba(255,223,154,.22)', -30, -76, 60, 70); } });
  for (const s of [-1, 1]) { const w = open ? 12 : 37, x = s < 0 ? -38 : 38 - w; b(INK, x, -104, w, 106); b('#5a6a74', x + 1, -103, w - 2, 104); if (!open) { clip(c, v.x + x + 6, v.y - 96, w - 12, 60, () => fog(b, x + 6, -96, w - 12, 60, go, t, 9)); b('rgba(230,240,240,.25)', x + 10, -96, 4, 60); } b('#c9b25c', x + 2, -26, w - 4, 4); b('#1a2028', s < 0 ? x + w - 3 : x, -104, 3, 106); }
};
ODD.cuaxe.near = -88; ODD.cuaxe.pad = 200;
// The sign over it, written by hand, and what is on its other side.
ODD.bangxe = (b, v, t, c, A) => {
  const stop = has(A, 'dung'), sway = calm(A) || stop ? 0 : Math.sin(t * 2.1) * 2; b(INK, -52, -16, 3, 12); b(INK, 49, -16, 3, 12); c.save(); c.translate(v.x + sway, v.y); const d = K.px(c);
  d(INK, -72, -6, 144, 44); d(stop ? '#3f7a58' : '#7a1c26', -70, -4, 140, 40); d(stop ? '#5a9a72' : '#a02c34', -70, -4, 140, 3); d(stop ? '#cfe8d2' : '#f4e2c4', -66, 0, 132, 32); if (stop) { words(c, 'TỚI TRẠM.', 0, 14, 13, '#1f4a30'); words(c, 'XUỐNG ĐƯỢC.', 0, 28, 13, '#1f4a30'); } else { words(c, 'BƯỚC RA', 0, 14, 13, '#7a1420'); words(c, 'SẼ CHẾT', 0, 29, 15, '#7a1420'); } c.restore();
};
ODD.bangxe.near = 40; ODD.bangxe.pad = 160;
ODD.denxe = (b, v, t, c, A) => { const on = !has(A, 'dentat') && (calm(A) || Math.sin(t * 13 + v.x) + Math.sin(t * 3.1 + v.x) > -1.7); b(INK, -22, -4, 44, 9); b(on ? '#fff2c4' : '#6a6a5c', -20, -2, 40, 5); if (on) b('#ffffff', -20, -2, 40, 2); }; ODD.denxe.near = -60; GLOW.denxe = (q, f) => f.has('dentat') ? 0 : 250;
ODD.dentau = (b) => { b(INK, -9, -12, 18, 20); b('#e0b45c', -7, -10, 14, 4); b('#ffeab0', -6, -6, 12, 12); b('#ffffff', -4, -5, 4, 7); }; ODD.dentau.near = -60; GLOW.dentau = () => 300; ODD.dentoa = (b, v, t, c, A) => { const on = !has(A, 'bong') || !calm(A) && Math.sin(t * 23 + v.x) + Math.sin(t * 5.1) > .7; b(INK, -9, -12, 18, 20); b('#e0b45c', -7, -10, 14, 4); b(on ? '#ffeab0' : '#6a5a48', -6, -6, 12, 12); if (on) b('#ffffff', -4, -5, 4, 7); }; ODD.dentoa.near = -60; GLOW.cuaxe = () => 150; GLOW.dentoa = (q, f) => f.has('bong') ? 110 : 260; GLOW.voilai = () => 130;

// ==== Dạ Vọng Y Viện =========================================================================================
const TILE = ['#7f9a92', '#8ea89e', '#74908a'];
Object.assign(WALLS, {
  // Tiles below, green paint above, forty years of damp.
  yvien: () => once('tuong yvien', () => stripe((c, b) => { b('#6a8a7e', 0, 0, 128, 116); for (let k = 0; k < 80; k++) b(rnd(k, 1) > .5 ? '#739488' : '#5f7e72', two(rnd(k, 2) * 126), 6 + two(rnd(k, 3) * 48), 3 + two(rnd(k, 4) * 10), 2); for (let k = 0; k < 5; k++) { const x = rnd(k, 5) * 120, h = 14 + rnd(k, 6) * 38; b('#557268', two(x), 0, 4, h); b('#557268', two(x) + 4, 0, 2, h * .6); } b('#38524c', 0, 60, 128, 5); b('#a8c2b4', 0, 60, 128, 1); for (let y = 66; y < 116; y += 12) for (let x = y / 12 % 2 | 0 ? -10 : 0; x < 128; x += 20) { const u = rnd(x, y); b(u > .9 ? '#5c746c' : TILE[u * 3 | 0], x + 1, y + 1, 18, 10); b('#b4cabd', x + 1, y + 1, 18, 1); b('#5a7068', x + 1, y + 10, 18, 1); } b('#2e423c', 0, 112, 128, 4); })),
  // Bare concrete, the old water pipes over it.
  ganham: () => once('tuong ganham', () => stripe((c, b) => { b('#4a4a58', 0, 0, 128, 116); for (let k = 0; k < 90; k++) b(rnd(k, 1) > .5 ? '#54545f' : '#40404e', two(rnd(k, 2) * 120), two(rnd(k, 3) * 112), 4 + two(rnd(k, 4) * 12), 2); for (const [y, t, h] of [[24, '#6a5a52', 12], [46, '#4c5e66', 9], [92, '#5a4c48', 12]]) { b(INK, 0, y - 2, 128, h + 4); b(t, 0, y, 128, h); b(shade(t, .3), 0, y + 1, 128, 2); b(shade(t, -.3), 0, y + h - 3, 128, 3); for (const x of [30, 98]) { b(INK, x - 2, y - 4, 12, h + 8); b(shade(t, .15), x, y - 2, 8, h + 4); } } for (const [x, y] of [[52, 36], [112, 58], [14, 104]]) { b('#7c96a8', x, y, 2, 6); b('#a8c4d4', x, y + 5, 2, 3); } }))
});
// A crack across a tile, never the same twice.
const crack = (b, x, y, t, k) => { let X = 4 + rnd(k, 1) * 8, Y = 4 + rnd(k, 2) * 20; for (let j = 0; j < 6; j++) { b(t, two(x + X), two(y + Y), 4, 2); X += 4; Y = Math.max(3, Math.min(27, Y + (rnd(k, j, 4) - .45) * 9)); } };
Object.assign(FLOORS, {
  gachbong(c, b, x0, y0, w, h) { const S = 32; for (let y = 0; y < h; y += S) for (let x = 0; x < w; x += S) { const W = Math.min(S, w - x), H = Math.min(S, h - y), u = (rnd(x, y, 7) - .5) * .12, q = (x / S + y / S) % 2 ? '#8c9288' : '#6c7a78', t = shade(q, u); b('#48524f', x0 + x, y0 + y, W, H); b(t, x0 + x + 1, y0 + y + 1, W - 2, H - 2); b(shade(t, .12), x0 + x + 1, y0 + y + 1, W - 2, 2); if (W === S && H === S) { b(shade(t, -.16), x0 + x + 13, y0 + y + 5, 6, 22); b(shade(t, -.16), x0 + x + 5, y0 + y + 13, 22, 6); b(shade(t, .2), x0 + x + 14, y0 + y + 14, 4, 4); } if (rnd(x, y, 9) > .95) crack(b, x0 + x, y0 + y, '#3c4644', x + y); } },
  // The hall: the same tiles, and the sign of the house painted in the middle, worn by twelve years of nobody.
  gachsanh(c, b, x0, y0, w, h) { FLOORS.gachbong(c, b, x0, y0, w, h); const X = x0 + w / 2, Y = y0 + h * .6; for (const [r, t] of [[96, 'rgba(228,236,230,.5)'], [90, 'rgba(60,84,80,.75)'], [84, 'rgba(228,236,230,.42)']]) blob(b, X, Y, r, r * .72, t); b('rgba(176,48,58,.85)', X - 13, Y - 44, 26, 88); b('rgba(176,48,58,.85)', X - 50, Y - 13, 37, 26); b('rgba(176,48,58,.85)', X + 13, Y - 13, 37, 26); b('rgba(255,190,180,.35)', X - 13, Y - 44, 26, 3); b('rgba(255,190,180,.35)', X - 50, Y - 13, 37, 3); b('rgba(255,190,180,.35)', X + 13, Y - 13, 37, 3); for (let k = 0; k < 46; k++) b(k % 3 ? 'rgba(108,122,120,.8)' : 'rgba(72,82,79,.8)', two(X - 94 + rnd(k, 1, 3) * 184), two(Y - 64 + rnd(k, 2, 3) * 126), 4 + two(rnd(k, 3) * 10), 2 + two(rnd(k, 4) * 3)); },
  // Pale square tiles of a ward, washed too often, two or three of them cracked.
  gachyv(c, b, x0, y0, w, h) { const S = 32; b('#6f7d7a', x0, y0, w, h); for (let y = 0; y < h; y += S) for (let x = 0; x < w; x += S) { const W = Math.min(S, w - x) - 2, H = Math.min(S, h - y) - 2, u = rnd(x, y, 5), t = shade((x / S + y / S) % 2 ? '#93a19c' : '#8a9994', (u - .5) * .09); b(t, x0 + x + 1, y0 + y + 1, W, H); b(shade(t, .1), x0 + x + 1, y0 + y + 1, W, 2); if (u > .965) crack(b, x0 + x, y0 + y, '#66736f', x + y); if (u < .05) { blob(b, x0 + x + 16, y0 + y + 18, 12, 6, '#7d8a80'); } } },
  go2(c, b, x0, y0, w, h) { FLOORS.van(c, b, x0, y0, w, h, {van: ['#6e5444', '#7a5e4c', '#624a3c']}); },
  xiuot(c, b, x0, y0, w, h) { b('#4c4c5a', x0, y0, w, h); for (let k = 0; k < w * h / 700; k++) b(rnd(k, 1) > .5 ? '#565664' : '#424250', x0 + two(rnd(k, 2) * (w - 16)), y0 + two(rnd(k, 3) * (h - 4)), 6 + two(rnd(k, 4) * 16), 2); for (const [u, v, a] of [[.24, .6, 60], [.7, .74, 84], [.52, .34, 40]]) K.pool(b, x0 + w * u, y0 + h * v, a, a * .28, a, ['#3c3c4a', '#344456', '#42566a', '#6c889c', '#a8c0cc']); }
});
// Dark comes and goes with her: the look is asked for how dark it is right now.
let gloom = 0; const lit = low => ({get dim() { return low + (.84 - low) * gloom; }});
const HAM = {floor: 'gachbong', beam: '#34443f', unlit: 1, tone: '8, 14, 26'}; const look = (o, low) => Object.defineProperty({...HAM, ...o}, 'dim', Object.getOwnPropertyDescriptor(lit(low), 'dim'));
Object.assign(LOOKS, {yvsanh: look({wall: 'yvien', floor: 'gachsanh', norug: 1}, .4), yvhanh: look({wall: 'yvien'}, .5), yvphong: look({wall: 'yvien', floor: 'gachyv'}, .4), yvlon: look({wall: 'yvien', floor: 'gachyv'}, .34), yvham: look({wall: 'ganham', floor: 'xiuot', beam: '#2c2a38'}, .62)});
const failing = (A, x, t) => has(A, 'tat') ? 0 : calm(A) || !A.vongGan ? 1 : Math.sin(t * 31 + x) + Math.sin(t * 17 + x * 2) > -.2 ? 1 : 0;
// A tube on the wall. The last one before she comes goes out first.
ODD.neon = (b, v, t, c, A) => { const on = failing(A, v.x, t); b(INK, -34, -6, 68, 11); b('#7c8a88', -32, -4, 64, 3); b(on ? '#eafff4' : '#5a6664', -28, -1, 56, 4); if (on) { b('#ffffff', -28, -1, 56, 2); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(190,255,226,.10)'; c.beginPath(); c.moveTo(v.x - 28, v.y + 4); c.lineTo(v.x + 28, v.y + 4); c.lineTo(v.x + 74, v.y + 110); c.lineTo(v.x - 74, v.y + 110); c.fill(); c.restore(); } };
ODD.neon.near = -50; GLOW.neon = (q, f) => f.has('tat') ? 0 : 270;
// The one red lamp that burns when nothing else does.
ODD.dendo = (b, v, t, c, A) => { const on = has(A, 'tat'), k = calm(A) ? 1 : .6 + .4 * Math.sin(t * 4); b(INK, -8, -10, 16, 16); b(on ? '#ff5a4a' : '#6a2a2a', -6, -8, 12, 12); b(on ? '#ffd0b8' : '#8a4a44', -4, -7, 4, 5); if (on) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(v.x, v.y, 2, v.x, v.y, 110); g.addColorStop(0, `rgba(255,70,50,${.34 * k})`); g.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = g; c.fillRect(v.x - 110, v.y - 110, 220, 220); c.restore(); } };
ODD.dendo.near = -48; ODD.dendo.pad = 180; GLOW.dendo = (q, f) => f.has('tat') ? 130 : 0;
// The rules: four printed lines, and a strip of paper somebody has pasted over the fifth.
HANG.bangluat = (b, x, y, v, f, c) => {
  b(INK, x - 74, y - 100, 148, 88); b('#7a5a3a', x - 72, y - 98, 144, 84); b('#a07c50', x - 72, y - 98, 144, 3); b('#efe6cc', x - 66, y - 92, 132, 72); words(c, 'NỘI QUY', x, y - 80, 11, '#8a2430'); for (let k = 0; k < 4; k++) { b('#8a2430', x - 60, y - 73 + k * 9, 4, 4); b('#4a4650', x - 53, y - 72 + k * 9, 60 + rnd(k, 3) * 46, 2); b('#4a4650', x - 53, y - 69 + k * 9, 30 + rnd(k, 4) * 40, 1); }
  if (v.look === 'boc') { words(c, 'Có người gọi thật', x - 60, y - 30, 8, '#2f3f8a', 'left'); words(c, 'thì phải trả lời.', x - 60, y - 22, 8, '#2f3f8a', 'left'); } else { b('#c9bd9c', x - 62, y - 38, 124, 17); b('#dcd2b4', x - 62, y - 38, 124, 2); b('#a89a78', x + 50, y - 26, 12, 5); b('#8a7c5c', x + 54, y - 23, 8, 2); }
};
// The lamp over the rules. It is dark when they come in, and goes on by itself.
ODD.denbang = (b, v, t, c, A) => {
  const on = has(A, 'sangbang') && !has(A, 'tat'); b(INK, -3, -12, 7, 10); b('#5a6664', -1, -11, 3, 9); b(INK, -20, -4, 41, 11); b('#3f5a54', -18, -2, 37, 7); b('#6a8a82', -18, -2, 37, 2); b(on ? '#fff2c0' : '#6a6a5c', -14, 5, 29, 3);
  if (on) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, v.y + 6, 0, v.y + 108); g.addColorStop(0, 'rgba(255,238,170,.42)'); g.addColorStop(1, 'rgba(255,230,150,.04)'); c.fillStyle = g; c.beginPath(); c.moveTo(v.x - 15, v.y + 8); c.lineTo(v.x + 15, v.y + 8); c.lineTo(v.x + 74, v.y + 104); c.lineTo(v.x - 74, v.y + 104); c.fill(); c.restore(); }
};
ODD.denbang.near = -46; ODD.denbang.pad = 120; GLOW.denbang = (q, f) => f.has('sangbang') && !f.has('tat') ? 190 : 0;
// What their father made, behind a wire door: a red one and a green one. Somebody has left them here to be kept.
const SUNG = {
  do(b, x, y) { b(INK, x - 1, y - 1, 30, 10); b(INK, x - 1, y + 7, 13, 13); b('#d8403c', x + 1, y + 1, 26, 6); b('#ff8a72', x + 1, y + 1, 26, 2); b('#8a2430', x + 1, y + 6, 26, 1); b('#7a4a2c', x + 1, y + 9, 9, 9); b('#a86c40', x + 1, y + 9, 3, 9); b('#ffe27a', x + 22, y + 3, 4, 2); b(INK, x + 13, y + 8, 5, 4); },
  xanh(b, x, y) { b(INK, x - 1, y - 1, 40, 12); b(INK, x + 5, y + 9, 10, 12); b(INK, x + 18, y + 9, 9, 15); b('#3f9a5c', x + 1, y + 1, 36, 8); b('#8ade8c', x + 1, y + 1, 36, 2); b('#26643e', x + 1, y + 8, 36, 1); b('#7a4a2c', x + 7, y + 10, 6, 9); b('#2c3e44', x + 20, y + 10, 5, 12); b('#c4d0d8', x + 30, y + 4, 9, 3); b('#f4ecd4', x + 6, y + 4, 9, 3); }
};
ODD.tusung = (b, v, t, c, A) => {
  const open = has(A, 'motu'), gone = has(A, 'cosung'); b('rgba(8,6,16,.4)', -32, -5, 68, 9); b(INK, -32, -104, 64, 106); b('#5a6e78', -30, -102, 60, 102); b('#8aa0aa', -30, -102, 60, 3); b('#3e505a', 24, -99, 6, 99);
  b(INK, -26, -92, 50, 78); b('#1c242c', -24, -90, 46, 74); b('#2c3842', -24, -90, 46, 3); b('#4a3a30', -24, -56, 46, 3);
  if (!gone) { SUNG.do(b, -16, -82); SUNG.xanh(b, -21, -46); }
  if (open) { b(INK, -44, -94, 16, 82); b('#6a808a', -42, -92, 12, 78); b('#9ab0ba', -42, -92, 2, 78); b('#f4e6c0', -41, -70, 10, 14); b('#8a2430', -39, -66, 6, 2); b('#8a2430', -39, -62, 6, 2); }
  else { for (let k = 0; k < 6; k++) b('rgba(170,196,206,.55)', -24 + k * 9, -90, 1, 74); for (let k = 0; k < 9; k++) b('rgba(170,196,206,.55)', -24, -84 + k * 9, 46, 1); b('#c9a05c', 16, -56, 5, 9); b(INK, 17, -53, 2, 3); b(INK, -13, -28, 28, 14); b('#f4e6c0', -11, -26, 24, 10); b('#8a2430', -8, -23, 18, 2); b('#8a2430', -8, -20, 12, 2); }
};
// What the party of Chuyến Bay 07 brought along, seven years later in the staff room (hotel.js: TUGIU): everything a hero of the guild
// fights with, behind the wire of a locker that is new in a room that has rotted.
const GIAO = (b, x, y, up) => { for (let k = 0; k < up; k += 2) b(INK, x - 2 + (k >> 4), y - k, 6, 3); for (let k = 0; k < up; k += 2) b('#8a5a34', x + (k >> 4), y - k, 2, 2); const h = x + (up >> 4); b(INK, h - 4, y - up - 14, 10, 16); b('#dfe8ee', h - 2, y - up - 12, 6, 12); b('#9fb0bc', h + 2, y - up - 10, 2, 10); };
const KIEM = (b, x, y) => { b(INK, x - 2, y - 40, 7, 42); b('#e4eef4', x, y - 38, 3, 28); b('#a8bac6', x + 2, y - 38, 1, 28); b(INK, x - 5, y - 13, 13, 6); b('#d8a850', x - 3, y - 11, 9, 2); b('#7a2438', x, y - 8, 3, 9); };
const KHIEN = (b, x, y) => { blob(b, x, y, 15, 17, INK); blob(b, x, y, 13, 15, '#4a78b8'); blob(b, x - 1, y - 2, 9, 11, '#6d9ad4'); b('#e8c45c', x - 2, y - 13, 4, 26); b('#e8c45c', x - 11, y - 3, 22, 4); };
const VONG = (b, x, y) => { blob(b, x, y, 10, 10, INK); blob(b, x, y, 8, 8, '#3fae7c'); blob(b, x, y, 5, 5, INK); blob(b, x, y, 3, 3, '#1c242c'); b('#a4f0c8', x - 5, y - 7, 5, 2); };
ODD.tugiu = (b, v, t, c, A) => {
  const open = has(A, 'motugiu'), gone = has(A, 'cosung'); b('rgba(8,6,16,.4)', -34, -5, 72, 9); b(INK, -34, -112, 68, 114); b('#4c7f86', -32, -110, 64, 110); b('#7fb6ba', -32, -110, 64, 3); b('#7fb6ba', -32, -110, 2, 110); b('#2f585e', 26, -107, 6, 107); b('#2f585e', -32, -9, 64, 6);
  b(INK, -28, -100, 54, 86); b('#182127', -26, -98, 50, 82); b('#26323a', -26, -98, 50, 3); b('#3a2f28', -26, -58, 50, 3);
  if (!gone) { SUNG.do(b, -22, -90); VONG(b, 17, -80); GIAO(b, 17, -18, 24); KIEM(b, -18, -16); KIEM(b, -8, -16); KHIEN(b, 7, -34); }
  if (open) { b(INK, -48, -102, 18, 90); b('#5c9298', -46, -100, 14, 86); b('#9ccccf', -46, -100, 2, 86); b('#f4ecd4', -44, -78, 10, 16); b('#8a2430', -42, -74, 6, 2); b('#8a2430', -42, -70, 6, 2); }
  else { for (let k = 0; k < 7; k++) b('rgba(190,220,226,.5)', -26 + k * 8, -98, 1, 82); for (let k = 0; k < 10; k++) b('rgba(190,220,226,.5)', -26, -92 + k * 8, 50, 1); b('#e8c45c', 18, -60, 5, 9); b(INK, 19, -57, 2, 3); b(INK, -14, -30, 28, 14); b('#f4ecd4', -12, -28, 24, 10); b('#8a2430', -9, -25, 18, 2); b('#8a2430', -9, -22, 12, 2); }
};
ODD.tugiu.near = 30; GLOW.tugiu = (q, f) => f.has('cosung') ? 0 : 90;
// A crate on the beach where nobody lives, its lid beside it, full to the rim (flight.js: S.dao3).
K.thungvk = (b, taken) => {
  b('rgba(8,6,16,.35)', -46, -6, 96, 11); b(INK, 34, -26, 34, 30); b('#a87646', 36, -24, 30, 26); b('#c08c54', 36, -24, 30, 3); b('#6d4626', 36, -8, 30, 2); b('#6d4626', 50, -24, 2, 26);
  GIAO(b, -30, -34, 34); KIEM(b, 20, -34); KIEM(b, 28, -30); SUNG.xanh(b, -24, -54); SUNG.do(b, 0, -48); VONG(b, -14, -40); KHIEN(b, 10, -36);
  b(INK, -42, -40, 78, 44); b('#a87646', -40, -38, 74, 40); b('#c9985c', -40, -38, 74, 4); for (const v of [-24, -11]) { b('#6d4626', -40, v, 74, 2); b('#bb8650', -40, v + 2, 74, 2); } for (const u of [-40, 26]) { b('#7d5430', u, -38, 8, 40); b('#94683e', u, -38, 2, 40); b('#dfe6ec', u + 3, -33, 2, 2); b('#dfe6ec', u + 3, -4, 2, 2); }
  b(INK, -27, -27, 48, 17); b('#f4ecd4', -25, -25, 44, 13);
};
ODD.tusung.near = 30; GLOW.tusung = (q, f) => f.has('cosung') ? 0 : 90;
// A clock with two hands. 1, 2, 4, 5, 6: whatever hour the story has come to.
ODD.donghotd = (b, v, t, c, A) => { const h = [6, 5, 4, 2, 1].find(k => has(A, 'gio' + k)) || 1, stop = A.vongGan; b(INK, -23, -24, 46, 46); b('#3a4a48', -21, -22, 42, 42); blob(b, 0, -1, 18, 18, '#f2ecd8'); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; b(INK, Math.sin(a) * 15 - 1, -1 - Math.cos(a) * 15 - 1, k % 3 ? 2 : 3, k % 3 ? 2 : 3); } c.save(); c.strokeStyle = INK; c.lineCap = 'round'; const hand = (a, l, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(v.x, v.y - 1); c.lineTo(v.x + Math.sin(a) * l, v.y - 1 - Math.cos(a) * l); c.stroke(); }; hand(h / 12 * TAU, 9, 4); hand(0, 14, 3); if (!stop) { c.strokeStyle = '#d8403c'; hand(Math.floor(t) / 60 * TAU, 14, 1); } c.restore(); };
ODD.donghotd.near = -56;
// The way out: a roller shutter that opens at six.
ODD.cuacuon6 = (b, v, t, c, A) => { const up = has(A, 'gio6'); b(INK, -62, -112, 124, 120); b('#5a6660', -58, -108, 116, 114); if (up) { for (let k = 0; k < 84; k += 4) b(['#ffe9b8', '#ffdca0', '#f6cda0', '#dcc4b0'][k / 22 | 0], -52, -84 + k, 104, 4); blob(b, 10, -40, 24, 22, '#fff6d8'); b('#b8a894', -52, 0, 104, 6); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,224,150,.16)'; c.beginPath(); c.moveTo(v.x - 52, v.y); c.lineTo(v.x + 52, v.y); c.lineTo(v.x + 110, v.y + 150); c.lineTo(v.x - 60, v.y + 150); c.fill(); c.restore(); } else for (let k = 0; k < 92; k += 10) { b('#7c8a84', -52, -86 + k, 104, 9); b('#a4b2aa', -52, -86 + k, 104, 2); b('#4a5650', -52, -79 + k, 104, 2); } b('#3f4a46', -56, -106, 112, 20); b('#ffd76a', -50, -102, 100, 12); for (let k = 0; k < 10; k++) b('#2a2a30', -50 + k * 12, -102, 6, 12); if (!up) { b(INK, 30, -8, 14, 14); b('#d8a850', 32, -6, 10, 10); } };
ODD.cuacuon6.near = -88; ODD.cuacuon6.pad = 200; GLOW.cuacuon6 = (q, f) => f.has('gio6') ? 330 : 0;
/* A bench for people of this size: the seat as high as their knees, the back as high as their shoulders. Whoever sits on it has their feet 4 px in front of its legs. */
ODD.ghedaitd = (b) => { b('rgba(8,6,16,.35)', -50, -4, 104, 7); for (const x of [-46, 38]) { b(INK, x - 1, -35, 9, 35); b('#4a4a56', x + 1, -33, 5, 32); b('#6a6a78', x + 1, -33, 2, 32); } b(INK, -52, -35, 104, 10); b('#9a6a44', -50, -33, 100, 6); b('#c08e60', -50, -33, 100, 2); b(INK, -52, -23, 104, 7); b('#8a5c3a', -50, -21, 100, 3); b('#b08050', -50, -21, 100, 1); b(INK, -54, -14, 108, 11); b('#a8764c', -52, -12, 104, 4); b('#c89868', -52, -12, 104, 1); b('#7a5034', -52, -8, 104, 3); for (const x of [-18, 17]) b('#6a4630', x, -12, 1, 7); }; ODD.ghedaitd.near = -14;
ODD.sochuyen = (b) => { b('rgba(8,6,16,.35)', -18, -4, 38, 7); box(b, -5, -34, 10, 32, '#6a4a34'); b(INK, -20, -50, 42, 18); b('#7a5a3a', -18, -48, 38, 14); b('#f4ecd4', -16, -52, 17, 14); b('#fff8e4', 2, -52, 17, 14); for (let k = 0; k < 4; k++) { b('#6a6470', -13, -49 + k * 3, 11, 1); b('#6a6470', 5, -49 + k * 3, 6 + k % 2 * 4, 1); } b('#c23a48', 0, -52, 2, 16); };
ODD.banquay = (b, v, t, c, A) => { b('rgba(8,6,16,.35)', -94, -5, 190, 8); box(b, -94, -46, 188, 44, '#7a5038'); for (let k = 0; k < 3; k++) { b(INK, -86 + k * 62, -34, 54, 27); b('#6a4430', -84 + k * 62, -32, 50, 23); b('#d8a850', -62 + k * 62, -23, 8, 3); } b(INK, -98, -58, 196, 14); b('#a47248', -96, -56, 192, 9); b('#c8925c', -96, -56, 192, 2); box(b, -84, -80, 26, 22, '#2c3a3c'); b('#e8ecec', -80, -76, 18, 10); b('#d8403c', -73, -75, 4, 8); b('#d8403c', -75, -73, 8, 4); b('#e8e0c8', 40, -62, 26, 5); b('#c4b898', 44, -65, 26, 4); };
ODD.ghetruc = (b) => { b('rgba(8,6,16,.35)', -16, -3, 34, 6); b(INK, -4, -22, 8, 18); b('#8a96a0', -2, -22, 3, 16); b(INK, -16, -6, 32, 5); b('#5a6670', -14, -5, 28, 2); b(INK, -18, -32, 36, 13); b('#8a3a44', -16, -30, 32, 8); b('#b05a62', -16, -30, 32, 2); b(INK, -16, -62, 32, 28); b('#8a3a44', -14, -60, 28, 23); b('#b05a62', -14, -60, 28, 3); };
// A nurse in white and a boy with her cap on.
HANG.anhoanh = (b, x, y) => { b(INK, x - 17, y - 82, 34, 30); b('#fbf0d6', x - 15, y - 80, 30, 26); b('#8ab0a4', x - 12, y - 77, 24, 17); b('#1e1a2a', x - 9, y - 74, 10, 13); b('#f4c8a0', x - 7, y - 73, 6, 6); b('#ffffff', x - 7, y - 76, 6, 3); b('#f2f4f2', x - 9, y - 66, 10, 6); b('#f4c8a0', x + 3, y - 70, 6, 5); b('#ffffff', x + 2, y - 73, 8, 4); b('#d8403c', x + 5, y - 72, 2, 2); b('#5ab06a', x + 2, y - 65, 8, 5); };
HANG.bangphan = (b, x, y, v, f, c) => { b(INK, x - 46, y - 98, 92, 66); b('#c8b088', x - 44, y - 96, 88, 62); b('#efe6cc', x - 38, y - 90, 76, 50); words(c, 'CA TRỰC', x, y - 80, 9, '#8a2430'); for (let k = 0; k < 4; k++) { b('#6a6470', x - 34, y - 74 + k * 8, 40, 2); b(k === 3 ? '#c23a48' : '#3f7a58', x + 20, y - 76 + k * 8, 12, 5); } };
HANG.tranhcon = (b, x, y, v) => { b(INK, x - 20, y - 74, 40, 32); b('#fdf6e2', x - 18, y - 72, 36, 28); b('#8ab8d8', x - 18, y - 52, 36, 8); b('#e0563a', x - 10, y - 62, 14, 10); b('#8a3a2a', x - 12, y - 66, 18, 4); b('#3a2832', x - 5, y - 69, 4, 4); b('#ffd84a', x + 10, y - 70, 5, 5); };
// The fuse box: three rows, one empty place.
ODD.hopdien = (b, v, t, c, A) => { const ok = has(A, 'codien'), full = has(A, 'gancau'); b(INK, -32, -52, 64, 60); b('#7c8894', -30, -50, 60, 56); b('#a8b4be', -30, -50, 60, 3); b('#2a323c', -24, -42, 48, 34); for (let k = 0; k < 3; k++) { b('#e8e0c8', -19 + k * 14, -38, 9, 18); b('#c8963c', -19 + k * 14, -38, 9, 3); b('#c8963c', -19 + k * 14, -23, 9, 3); if (k === 1 && !full) { b('#141a22', -5, -38, 9, 18); b(Math.sin(t * 9) > .6 ? '#ffe27a' : '#3a3f48', -2, -30, 3, 3); } } b(ok && !has(A, 'tat') ? '#7af09a' : '#e8483c', -22, -14, 5, 5); b('#8a2430', 12, -4, 14, 7); };
ODD.hopdien.near = -30;
HANG.congto = (b, x, y) => { for (const d of [-26, 14]) { b(INK, x + d - 2, y - 84, 32, 40); b('#5a6670', x + d, y - 82, 28, 36); b('#dfe8ea', x + d + 4, y - 78, 20, 14); b(INK, x + d + 13, y - 74, 2, 8); b('#2a323c', x + d + 5, y - 58, 18, 6); } b(INK, x - 30, y - 44, 64, 5); };
ODD.giuongtang = (b) => { b('rgba(8,6,16,.35)', -28, -4, 58, 7); for (const x of [-30, 24]) { b(INK, x, -112, 7, 112); b('#7a8894', x + 2, -110, 3, 108); } for (const y of [-86, -34]) { b(INK, -28, y, 56, 26); b('#8aa0b0', -26, y + 2, 52, 8); b('#e8ecec', -26, y + 2, 16, 9); b('#5a7a8a', -26, y + 10, 52, 10); b('#73939f', -26, y + 10, 52, 2); b('#4a5660', -26, y + 20, 52, 4); for (let k = 0; k < 5; k++) { const x = -20 + k * 10; b('rgba(14, 20, 34, .22)', x, y + 12, 2, 7); b('rgba(255, 255, 255, .14)', x + 2, y + 12, 2, 6); } b('#c4ccd0', -24, y + 8, 12, 2); used(b, -26, y + 20, 52, 4, 3 + y, {chips: 5}); } for (const x of [-30, 24]) used(b, x + 2, -110, 3, 108, x + 40, {chips: 6}); };
ODD.bannuoc = (b, v, t, c, A) => { b('rgba(8,6,16,.35)', -60, -5, 122, 8); for (const x of [-54, 46]) { b(INK, x - 1, -38, 9, 38); b('#6a4a34', x + 1, -36, 5, 34); } b(INK, -64, -50, 128, 14); b('#a47248', -62, -48, 124, 9); b('#c8925c', -62, -48, 124, 2); b(INK, -44, -80, 30, 32); b('#8a98a4', -42, -78, 26, 28); b('#c4d0d8', -42, -78, 6, 28); used(b, -40, -76, 22, 24, 6, {chips: 3, drip: 2}); b(INK, -34, -86, 10, 8); b(INK, -14, -72, 9, 5); b('#2a323c', -40, -56, 22, 5); b(INK, 18, -56, 34, 8); b('#e8ecec', 20, -56, 30, 5); };
// A plate somebody keeps filling.
ODD.diabanh = (b, v, t, c, A) => { b(INK, -17, -8, 34, 9); b('#e8ecec', -15, -6, 30, 5); b('#ffffff', -15, -6, 30, 2); if (!has(A, 'hetbanh')) for (const [x, y] of [[-9, -11], [0, -14], [8, -10]]) { b(INK, x - 5, y - 3, 11, 9); b('#dca45c', x - 4, y - 2, 9, 7); b('#f0c88a', x - 4, y - 2, 9, 2); b('#8a5a34', x - 2, y + 1, 2, 2); } }; ODD.diabanh.near = 40;
ODD.thangsat = (b, v, t, c, A) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, v.y - 150, 0, v.y + 20); g.addColorStop(0, 'rgba(210,240,226,.30)'); g.addColorStop(1, 'rgba(210,240,226,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(v.x - 22, v.y - 150); c.lineTo(v.x + 22, v.y - 150); c.lineTo(v.x + 52, v.y + 20); c.lineTo(v.x - 52, v.y + 20); c.fill(); c.restore(); for (const x of [-18, 12]) { b(INK, x, -140, 8, 146); b('#8a96a0', x + 2, -138, 4, 142); b('#c4d0d8', x + 2, -138, 1, 142); } for (let y = -128; y < 0; y += 16) { b(INK, -12, y, 26, 6); b('#8a96a0', -10, y + 1, 22, 3); } }; ODD.thangsat.near = -60; GLOW.thangsat = () => 200;
ODD.dep = (b) => { for (const [x, y] of [[-10, -4], [5, 0]]) { b(INK, x - 1, y - 6, 12, 8); b('#e87aa8', x, y - 5, 10, 6); b('#f8b0cc', x, y - 5, 10, 2); b('#ffe27a', x + 3, y - 4, 4, 3); } }; ODD.dep.near = -30;
// ---- Curtains. A lamp may burn behind one; whoever stands there throws a shadow on it.
const GREEN = ['#5f8478', '#7ba092', '#94b8a8', '#aecdbe'], WARM = ['#c89c5c', '#e4bf7c', '#f4d89c', '#fff0c4'];
// Folds of cloth from the rail down to the feet of the bed. lit: a lamp behind it.
function cloth(b, x, y, w, h, lit, seed = 0) {
  const P = lit ? WARM : GREEN; b(INK, x - 2, y - 2, w + 4, h + 4);
  for (let u = 0; u < w; u += 4) { const k = Math.sin((u + seed * 13) * .42) + Math.sin((u + seed * 7) * .17) * .5, i = k > .8 ? 3 : k > .1 ? 2 : k > -.7 ? 1 : 0; b(P[i], x + u, y, Math.min(4, w - u), h - (i === 0 ? 4 : i === 1 ? 2 : 0)); }
  b(P[0], x, y, w, 3); for (let u = 6; u < w; u += 14) { b(INK, x + u, y - 5, 4, 6); b('#c4d0d4', x + u + 1, y - 4, 2, 4); } b('rgba(12,10,24,.20)', x, y + h - 14, w, 14);
}
const rail = (b, x, y, w) => { b(INK, x, y - 8, w, 6); b('#9aa8b0', x, y - 7, w, 3); b('#d4dee2', x, y - 7, w, 1); };
const halo = (c, v, x, y, r, tone, k = .5) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(v.x + x, v.y + y, 2, v.x + x, v.y + y, r); g.addColorStop(0, `rgba(${tone},${k})`); g.addColorStop(1, `rgba(${tone},0)`); c.fillStyle = g; c.fillRect(v.x + x - r, v.y + y - r, r * 2, r * 2); c.restore(); };
// An iron bed with nobody in it.
const bed = (b, x, y, w) => { b(INK, x, y - 34, 6, 34); b('#c4d0d4', x + 2, y - 32, 2, 30); b(INK, x + w - 6, y - 28, 6, 28); b('#c4d0d4', x + w - 4, y - 26, 2, 24); b(INK, x + 4, y - 24, w - 8, 14); b('#e8ecec', x + 6, y - 22, w - 12, 6); b('#b8c8cc', x + 6, y - 16, w - 12, 4); b(INK, x + 6, y - 31, 24, 10); b('#ffffff', x + 8, y - 29, 20, 6); };
const HAIR = ['#0e0b18', '#1c1730', '#33294c', '#54466e'];
// One lock of hair that hangs from (x, y), len long. It sways; its end curls up.
function lock(b, x, y, len, w, t, seed) { for (let v = 0; v < len; v += 3) { const u = v / len, s = Math.sin(t * .9 + seed + u * 2.4) * 5 * u + Math.sin(u * 9 + seed * 3) * 2.4, q = w * (1 - u * .62) * (.86 + .14 * Math.sin(v * .3 + seed)); b(HAIR[0], x + s - q / 2 - 1, y + v, q + 2, 3); b(HAIR[1], x + s - q / 2, y + v, q, 3); if (q > 5) { b(HAIR[2], x + s - q / 2 + q * .2, y + v, 2, 3); b(HAIR[(v / 3 | 0) % 5 ? 2 : 3], x + s + q * .2, y + v, 1.5, 3); } } }
// A white face at the end of it: eyes shut, mouth open. What it says is what somebody else said.
function mask(b, x, y, k, open = 1) { const e = (c, X, Y, a, d) => blob(b, x + X * k, y + Y * k, a * k, d * k, c); e(INK, 0, 0, 13, 16); e('#c4c8d4', 0, 0, 11, 14); e('#eef0ee', -1, -1, 9, 12); b('#5a4a66', x - 7 * k, y - 4 * k, 5 * k, 2 * k); b('#5a4a66', x + 2 * k, y - 4 * k, 5 * k, 2 * k); if (open) { e('#1a0e18', 0, 7, 3.4, 4.6); b('#a8303c', x - 1 * k, y + 9 * k, 2 * k, 2 * k); } else b('#1a0e18', x - 3 * k, y + 7 * k, 6 * k, 2 * k); }
// A row of beds with the curtains drawn along the back wall.
ODD.remnho = (b, v, t, c, A) => { b('rgba(8,6,16,.35)', -94, -4, 190, 8); rail(b, -96, -100, 192); for (const k of [0, 1]) { const x = -92 + k * 96; cloth(b, x, -100, 86, 92, false, v.cx + k * 3); const on = !calm(A) && !has(A, 'xongbenh') && Math.sin(t * .9 + v.cx * 2 + k * 2.6) > .55; if (on) for (let j = 0; j < 3; j++) b('rgba(232,240,234,.55)', x + 30 + j * 9, -54 + Math.sin(t * 9 + j) * 3, 4, 2); b(INK, x + 33, -118, 20, 12); b('#efe6cc', x + 35, -116, 16, 8); b('#4a4650', x + 39, -113, 8, 2); } };
// The one with a lamp behind it, in the middle of the room. No shadow on it at all.
ODD.giuongrem = (b, v, t, c, A) => {
  const lit = !has(A, 'xongbenh'), open = has(A, 'morem'); b('rgba(8,6,16,.35)', -66, -4, 134, 9); for (const x of [-64, 58]) { b(INK, x, -112, 7, 114); b('#9aa8b0', x + 2, -110, 3, 110); } rail(b, -62, -102, 124);
  if (open) { b('#241c30', -56, -102, 112, 98); halo(c, v, 0, -60, 70, '255,210,130', .4); bed(b, -44, -4, 96); lock(b, 6, -102, 58, 13, t, 1); mask(b, 6 + Math.sin(t * .9 + 3.4) * 5, -38, 1); cloth(b, -56, -102, 22, 98, false, 2); }
  else { cloth(b, -56, -102, 112, 98, lit, 4); if (lit) { halo(c, v, 6, -58, 92, '255,206,120', calm(A) ? .4 : .34 + .08 * Math.sin(t * 5)); } }
}; GLOW.giuongrem = (q, f) => f.has('xongbenh') ? 0 : 190;
ODD.tudau = (b) => { b('rgba(8,6,16,.35)', -28, -4, 58, 7); box(b, -26, -38, 52, 36, '#c2ccc8'); b('#94a29e', -22, -24, 44, 2); b(INK, -5, -31, 10, 3); b(INK, -5, -17, 10, 3); used(b, -26, -38, 52, 36, 3, {chips: 9, drip: 4}); b('#eef4f2', -22, -22, 44, 1); b('#dfe7e4', -5, -32, 10, 1); b(INK, -30, -44, 60, 8); b('#e4ecea', -28, -42, 56, 4); b('#ffffff', -28, -42, 56, 1); b('#9aa8a4', -28, -39, 56, 1); used(b, -28, -42, 56, 4, 8, {chips: 3}); };
ODD.phieu = (b, v, t, c, A) => { b(INK, -12, -12, 24, 13); b('#f8edc8', -10, -10, 20, 9); b('#c23a48', -8, -8, 9, 2); b('#6a6470', -8, -5, 15, 1); b('#6a6470', -8, -3, 11, 1); }; ODD.phieu.near = 40;
// A table with a green lamp where somebody writes every night.
ODD.bandoc = (b, v, t, c, A) => { b('rgba(8,6,16,.35)', -60, -5, 122, 8); for (const x of [-54, 46]) { b(INK, x - 1, -38, 9, 38); b('#6a4a34', x + 1, -36, 5, 34); } b(INK, -64, -50, 128, 14); b('#a47248', -62, -48, 124, 9); b('#c8925c', -62, -48, 124, 2); b(INK, -22, -62, 44, 13); b('#f4ecd4', -20, -60, 19, 9); b('#fff8e4', 1, -60, 19, 9); for (let k = 0; k < 3; k++) { b('#4a4666', -17, -58 + k * 3, 13, 1); b('#4a4666', 4, -58 + k * 3, 13 - k * 4, 1); } b(INK, 30, -62, 12, 13); b('#2a3a6a', 32, -60, 8, 9); const on = !has(A, 'tat'); b(INK, -48, -78, 4, 30); b(INK, -60, -90, 28, 14); b(on ? '#5ac08a' : '#2f6a50', -58, -88, 24, 9); b(on ? '#d8ffe0' : '#4a7a64', -56, -79, 20, 3); if (on) halo(c, v, -44, -62, 60, '200,255,200', .28); };
// Ledgers, one for every night, twelve years of them.
ODD.kehoso = (b, v) => { b('rgba(8,6,16,.35)', -94, -5, 190, 8); b(INK, -96, -112, 192, 114); b('#5a4638', -94, -110, 188, 110); b('#7a624c', -94, -110, 188, 3); for (let r = 0; r < 4; r++) { b('#2a2028', -88, -104 + r * 26, 176, 21); for (let k = 0; k < 17; k++) { const u = rnd(k, r, v.cx), h = 13 + u * 6; if (u > .1) { b(INK, -87 + k * 10.3, -83 + r * 26 - h, 9, h); b(['#c8b088', '#8a4a44', '#4a6a74', '#a08a5c', '#6a5a7a'][(k * 3 + r * 5) % 5], -86 + k * 10.3, -82 + r * 26 - h, 7, h - 1); b('#f4ecd4', -85 + k * 10.3, -78 + r * 26 - h, 5, 5); } } } };
ODD.cuonso = (b, v) => { const q = ['#8a4a44', '#3f6a78', '#4a4a5c'][v.so || 0]; b(INK, -15, -13, 30, 14); b(q, -13, -11, 26, 9); b(shade(q, .3), -13, -11, 26, 2); b('#f4ecd4', -8, -9, 16, 4); b('#fff8e4', -13, -2, 26, 2); }; ODD.cuonso.near = 40;
ODD.hopcc = (b, v, t, c, A) => { b(INK, -17, -15, 34, 16); b('#8a94a0', -15, -13, 30, 12); b('#c4ccd4', -15, -13, 30, 2); b('#c23a34', -15, -8, 30, 4); b('#ffe27a', -3, -12, 6, 7); b(INK, -1, -11, 2, 3); if (has(A, 'd_giaycauchi')) { b(INK, -17, -25, 34, 11); b('#6a7480', -15, -23, 30, 9); b('#fbf4de', -8, -20, 16, 9); b('#8a7a68', -6, -17, 11, 1); b('#8a7a68', -6, -14, 8, 1); } }; ODD.hopcc.near = 40;
// White steel, glass doors, brown bottles; a red cross somebody has painted over by hand.
ODD.tuthuoc = (b, v, t, c, A) => { b('rgba(8,6,16,.35)', -32, -5, 66, 8); b(INK, -32, -98, 64, 100); b('#d4dedc', -30, -96, 60, 96); b('#f2f8f6', -30, -96, 60, 3); b('#a4b4b0', 24, -94, 6, 94); b('#2c3e44', -25, -78, 48, 46); for (let r = 0; r < 2; r++) { b('#8a9a98', -25, -57 + r * 23, 48, 3); for (let k = 0; k < 6; k++) { const u = rnd(k, r, v.cx), h = 9 + u * 6; if (u > .16) { b(INK, -24 + k * 8, -58 + r * 23 - h, 7, h); b(['#8a5a34', '#5a8a6a', '#c8a04c', '#7a4a5c'][(k + r * 2) % 4], -23 + k * 8, -57 + r * 23 - h, 5, h - 2); b('#efe6cc', -23 + k * 8, -54 + r * 23 - h * .5, 5, 3); } } } b('rgba(220,245,250,.22)', -20, -76, 6, 42); b('#d8403c', -4, -92, 5, 11); b('#d8403c', -7, -89, 11, 5); b('#d4dedc', -25, -26, 48, 22); b('#8a9a98', -25, -26, 48, 2); b(INK, -4, -17, 9, 3); used(b, -30, -96, 60, 16, 4, {chips: 5, drip: 3}); used(b, -30, -28, 60, 28, 5, {chips: 10, drip: 6}); };
// Two cords beside the rail, one for each of the lamps that burn.
ODD.dayrem = (b, v, t, c, A) => { const s = calm(A) ? 0 : Math.sin(t * 1.4) * 1.5; b(INK, -14, -104, 28, 8); b('#9aa8b0', -12, -102, 24, 4); for (const [x, n, q] of [[-11, '09', 0], [11, '10', 1.2]]) { b(INK, x - 2, -98, 4, 56); b('#f0e4c4', x - 1, -98, 2, 56); b(INK, x - 7 + s * (1 + q), -46, 14, 16); b('#f4ecd4', x - 5 + s * (1 + q), -44, 10, 12); words(c, n, v.x + x + s * (1 + q), v.y - 35, 8, '#3a2430'); } }; ODD.dayrem.near = 30;
// Where whoever is on duty sits: a small desk, a lamp, a bell nobody rings.
ODD.bantruc = (b, v, t, c, A) => { const on = !has(A, 'tat'); b('rgba(8,6,16,.35)', -34, -4, 70, 7); box(b, -32, -38, 64, 36, '#8a5c40'); b('#6a4430', -26, -28, 24, 22); b('#6a4430', 4, -28, 22, 22); b('#e0b45c', -16, -18, 5, 3); b(INK, -36, -46, 72, 10); b('#b07a4e', -34, -44, 68, 6); b('#d09a64', -34, -44, 68, 2); b(INK, -24, -56, 26, 11); b('#fbf4de', -22, -54, 22, 7); b('#8a2430', -20, -52, 14, 1); b('#8a2430', -20, -50, 10, 1); b(INK, 14, -72, 3, 28); b(INK, 5, -80, 22, 12); b(on ? '#ffcf7a' : '#6a5a3a', 7, -78, 18, 8); if (on) halo(c, v, 16, -62, 46, '255,214,140', .3); }; ODD.bantruc.near = 30;
// The hem of a curtain one can take hold of.
ODD.mepr = (b, v) => { b('rgba(20,18,34,.35)', -8, -24, 3, 22); b('rgba(255,255,255,.22)', -5, -26, 3, 24); }; ODD.mepr.near = 34;
ODD.xelan = (b) => { b('rgba(8,6,16,.35)', -24, -4, 50, 7); for (const [x, r] of [[-6, 17], [16, 7]]) { blob(b, x, -r, r, r, INK); blob(b, x, -r, r - 3, r - 3, '#8a98a0'); blob(b, x, -r, r - 6, r - 6, '#3a4450'); } b(INK, -20, -36, 34, 12); b('#3f7a86', -18, -34, 30, 7); b('#6aa8b0', -18, -34, 30, 2); b(INK, -24, -66, 10, 40); b('#3f7a86', -22, -64, 6, 34); b('#6aa8b0', -22, -64, 2, 34); b(INK, -32, -68, 12, 5); };
ODD.caytruyen = (b, v, t, c, A) => { const s = calm(A) ? 0 : Math.sin(t * 1.2 + v.x) * 1.4; b('rgba(8,6,16,.35)', -13, -3, 28, 6); b(INK, -12, -4, 24, 5); b(INK, -2, -104, 5, 102); b('#c4d0d4', -1, -102, 3, 100); b(INK, -14, -106, 28, 5); b('#c4d0d4', -12, -105, 24, 2); b(INK, 4 + s, -100, 15, 24); b('#dff0ea', 6 + s, -98, 11, 20); b('#a8d4c4', 6 + s, -90, 11, 12); b(INK, 11 + s, -76, 1.5, 34); }; ODD.caytruyen.near = 6;
HANG.mocchia = (b, x, y, v, f) => { b(INK, x - 24, y - 84, 48, 40); b('#8a5a38', x - 22, y - 82, 44, 36); b('#b07a4e', x - 22, y - 82, 44, 3); for (let k = 0; k < 3; k++) { b(INK, x - 15 + k * 13, y - 74, 4, 5); b('#e0b45c', x - 14 + k * 13, y - 73, 2, 3); } if (!f?.has?.('i_chiabang') && !f?.has?.('c_cbang')) { b(INK, x - 5, y - 69, 8, 8); b('#ffd46a', x - 4, y - 68, 6, 6); b(INK, x - 2, y - 66, 2, 2); b('#ffd46a', x - 2, y - 62, 2, 12); b('#ffd46a', x, y - 54, 3, 2); b('#ffd46a', x, y - 51, 3, 2); b('#fbf4de', x - 1, y - 50, 14, 6); } };
// The great ward: four bays along the wall behind curtains, their numbers on the rail. Behind 09 an empty bed over a hole in the floor;
// behind 10 a face on a lock of hair; behind 11 no bed at all, only a window that looks over the river.
const BAY = [['09', -178], ['10', -60], ['11', 58], ['12', 176]];
ODD.remlon = (b, v, t, c, A) => {
  const top = -108, H = 104, late = has(A, 'gio6'), k = calm(A) ? 1 : .9 + .1 * Math.sin(t * 5); b('rgba(8,6,16,.35)', -300, -4, 602, 9); rail(b, -300, top, 600);
  for (const [x, w] of [[-300, 58], [240, 60]]) cloth(b, x, top, w, H, false, x);
  for (const [n, X] of BAY) {
    const x = X - 56, w = 112, open = has(A, 'mo' + n), lit = has(A, 'sang' + n);
    if (!open) {
      cloth(b, x, top, w, H, lit, X); if (lit) { halo(c, v, X, -58, 92, '255,206,120', .36 * k); const q = 'rgba(70,40,30,.62)';
        if (n === '10') { const s = calm(A) ? 0 : Math.sin(t * .8) * 3; b(q, X - 2 + s * .4, top + 4, 4, 34); blob(b, X + s, -58, 11, 13, q); }
        if (n === '11') { blob(b, X, -62, 10, 11, q); b(q, X - 9, -52, 18, 30); b(q, X - 8, -22, 6, 16); b(q, X + 2, -22, 6, 16); b(q, X + 8, -70 + (calm(A) ? 0 : Math.sin(t * 3) * 3), 5, 24); } }
    } else {
      b(INK, x - 2, top - 2, w + 4, H + 4); b(n === '10' ? '#8a6248' : '#4a4458', x, top, w, H); b(n === '10' ? '#a87c58' : '#5c5670', x, top, w, 58); b('rgba(8,6,16,.3)', x, top, w, 8);
      if (n === '09') { bed(b, x + 18, -6, 86); b(INK, X - 20, -10, 40, 10); b('#0b0810', X - 18, -8, 36, 7); for (let j = 0; j < 5; j++) b('#5a6670', X - 16 + j * 8, -9, 2, 8); }
      if (n === '10') { bed(b, x + 18, -6, 86); lock(b, X + 6, top, 56, 14, t, 2); mask(b, X + 6 + Math.sin(t * .9 + 4.4) * 5, -40, 1.15, 1); halo(c, v, X, -56, 70, '255,206,120', .25); }
      if (n === '11') { const D = late ? ['#f4c08c', '#f8d8a4', '#fff0c8'] : ['#2c3660', '#5a5a86', '#c08a90']; b(INK, x + 26, top + 8, 80, 78); for (let j = 0; j < 66; j += 4) b(D[j < 24 ? 0 : j < 46 ? 1 : 2], x + 30, top + 12 + j, 72, 4); b(late ? '#d8a878' : '#4a5a80', x + 30, top + 56, 72, 26); for (let j = 0; j < 6; j++) b(late ? '#fff2cc' : '#8a9ac0', x + 34 + (j * 23 + (calm(A) ? 0 : t * 5 | 0)) % 62, top + 60 + j * 4, 9, 2); b(late ? '#8a5a4a' : '#23284a', x + 72, top + 42, 22, 14); b(late ? '#6a3a34' : '#1a1c38', x + 69, top + 36, 28, 7); b(INK, x + 64, top + 8, 4, 78); b(INK, x + 26, top + 44, 80, 3); if (late) halo(c, v, X + 12, -60, 90, '255,224,160', .4); }
      cloth(b, x, top, 22, H, false, X);
    }
    b(INK, X - 17, top - 22, 34, 16); b('#efe6cc', X - 15, top - 20, 30, 12); words(c, n, v.x + X, v.y + top - 10, 11, '#3a2430'); if (lit) b('#ffb04a', X + 10, top - 17, 4, 6);
  }
};
ODD.remlon.near = -100; ODD.remlon.pad = 640; GLOW.remlon = (q, f) => f.has('gio6') ? 330 : f.has('sang09') || f.has('sang11') ? 300 : 0;
ODD.miengham = (b, v, t, c, A) => { const open = has(A, 'moham'); b(INK, -42, -30, 84, 46); b('#6a7680', -40, -28, 80, 42); b('#97a4ae', -40, -28, 80, 3); if (open) { b('#0d0913', -34, -22, 68, 32); for (let k = 0; k < 4; k++) b(k % 2 ? '#4a3a2a' : '#8a6a44', -18, -18 + k * 8, 36, 4); b(INK, -44, -62, 88, 32); b('#7c8894', -42, -60, 84, 28); b('#a8b4be', -42, -60, 84, 3); b('#4a5660', -8, -50, 16, 6); } else { for (let k = 0; k < 6; k++) b('#53606a', -32 + k * 12, -20, 6, 26); b('#d8a850', -8, -10, 16, 6); b(INK, -6, -9, 12, 3); } };
ODD.miengham.near = -40;
ODD.ongnuoc = (b) => { b('rgba(8,6,16,.4)', -62, -4, 126, 8); for (const [y, t] of [[-20, '#5a4c48'], [-36, '#4c5e66']]) { b(INK, -64, y - 2, 128, 19); b(t, -62, y, 124, 15); b(shade(t, .3), -62, y + 1, 124, 3); b(shade(t, -.3), -62, y + 11, 124, 4); for (const x of [-44, 26]) { b(INK, x, y - 4, 12, 22); b(shade(t, .18), x + 2, y - 2, 8, 18); } } b(INK, -6, -54, 12, 18); b('#c23a34', -4, -52, 8, 8); b(INK, -14, -56, 28, 6); b('#d8584c', -12, -55, 24, 3); };
ODD.odau = (b) => { b('rgba(8,6,16,.4)', -46, -6, 92, 9); b(INK, -46, -22, 92, 20); b('#5a7ab0', -44, -20, 88, 15); b('#7a9ad0', -44, -20, 88, 3); for (let k = 0; k < 5; k++) b('#ffe27a', -36 + k * 18, -14, 4, 4); b(INK, -44, -34, 30, 14); b('#f4ecd4', -42, -32, 26, 10); b('#fffaf0', -42, -32, 26, 3); };
// The mouth of the pipe that goes up to bed 09.
ODD.ongthong = (b, v, t, c, A) => { b(INK, -14, -112, 28, 78); b('#6a7a80', -12, -110, 24, 74); b('#8fa0a6', -10, -110, 5, 74); for (const y of [-92, -62]) { b(INK, -17, y, 34, 7); b('#8fa0a6', -15, y + 2, 30, 3); } b(INK, -20, -42, 40, 24); b('#6a7a80', -18, -40, 36, 20); blob(b, 0, -30, 13, 8, '#0b0810'); if (!has(A, 'traloi09') && !calm(A)) for (let k = 0; k < 2; k++) { const u = (t * .7 + k / 2) % 1; b(`rgba(255,226,150,${(1 - u) * .6})`, -3 + k * 5, -40 - u * 60, 2, 5); } }; ODD.ongthong.near = -30;
HANG.vebay = (b, x, y) => { for (const [u, v, t] of [[-40, -70, '#ffe27a'], [-10, -60, '#f4a0b8'], [26, -72, '#a0d8f0']]) { b(t, x + u, y + v, 3, 14); b(t, x + u - 5, y + v + 4, 13, 3); b(t, x + u - 5, y + v + 14, 3, 7); b(t, x + u + 5, y + v + 14, 3, 7); b(t, x + u - 2, y + v - 8, 7, 7); } for (let k = 0; k < 9; k++) b('#f4ecd4', x - 44 + k * 9, y - 36, 2, 10); b('#f4ecd4', x - 46, y - 32, 40, 2); };
// Hair, down from the ceiling.
ODD.loctoc = (b, v, t, c, A) => { const q = calm(A) ? 0 : t, u = rnd(v.x, 3); lock(b, -7, -112, 78 + u * 22, 11, q, v.x); lock(b, 6, -112, 60 + u * 30, 9, q * 1.1, v.x + 2); lock(b, 0, -112, 96 + u * 12, 13, q * .9, v.x + 4); };
ODD.loctoc.near = 10; ODD.loctoc.pad = 60;

// ==== The wharf ===============================================================================================
const DAWN = ['#3f4a78', '#66608e', '#9a7698', '#d4959a', '#f4b894', '#ffd9a0'];
function dawn(b, x, y0, w, S) {
  const top = y0 - 126; for (let v = 0; v < 92; v += 4) { const u = v / 92 * 5, i = Math.min(4, u | 0), f = u - i; b(DAWN[i], x, top + v, w, 4); if (f > .35) for (let k = (v / 4 % 2) * 4; k < w; k += f > .68 ? 8 : 16) b(DAWN[i + 1], x + k, top + v, 4, 4); }
  const sx = x + w * .7; blob(b, sx, top + 84, 26, 24, '#fff0c0'); blob(b, sx, top + 84, 18, 17, '#fffbe6');
  // Poles with wires that come out of the fog, one behind the other.
  for (let k = 0; k < w / 150; k++) { const u = x + 50 + k * 150, h = 74 - k % 3 * 12; b('#4a4a72', u, y0 - 34 - h, 5, h); b('#4a4a72', u - 15, y0 - 28 - h, 35, 3); for (let j = 0; j < 38; j++) b('#5a5880', u + j * 4, y0 - 27 - h + Math.sin(j / 38 * Math.PI) * 9, 4, 1); }
  for (let r = 0; r < 4; r++) for (let k = 0; k < w / 50 + 2; k++) blob(b, x + k * 50 + rnd(k, r, S) * 40, y0 - 38 + r * 11, 44 + rnd(k, r, S + 1) * 30, 9 + r * 2, ['#a08aa4', '#c4a4b0', '#e0c2be', '#f0dcd0'][r]);
}
const open = (floor, edge) => (c, b, {r, f, x0, y0, W, H, L, door, hang}) => {
  const S = r.X0 / T; c.save(); c.beginPath(); c.rect(x0 - 20, y0 - 126, W + 40, 134); c.clip(); dawn(b, x0 - 20, y0, W + 40, S); c.restore(); c.save(); c.beginPath(); c.rect(x0 - 20, y0, W + 40, H + 20); c.clip(); FLOORS[floor](c, b, x0 - 20, y0, W + 40, H + 20); c.restore();
  // A railing at the back, the fog behind it.
  const own = D => D.A.room === r.id ? D.A : D.B, gaps = r.doors.map(D => own(D)); b(INK, x0 - 20, y0 - 30, W + 40, 6); b('#8a5c40', x0 - 20, y0 - 29, W + 40, 3); b(INK, x0 - 20, y0 - 12, W + 40, 5); b('#7a5038', x0 - 20, y0 - 11, W + 40, 3); for (let x = 0; x <= W; x += 64) { b(INK, x0 + x - 5, y0 - 38, 11, 44); b('#9a6a48', x0 + x - 3, y0 - 36, 7, 40); b('#c08c60', x0 + x - 3, y0 - 36, 2, 40); }
  hang(); for (const s of [-1, 1]) { const X = s < 0 ? x0 - 20 : x0 + W + 6, way = gaps.filter(E => E.dir === (s < 0 ? 'w' : 'e')).map(E => E.y - r.Y0 + y0); b('#0d0913', s < 0 ? 0 : x0 + W + 20, y0 - 126, 24, H + 200); for (let y = y0; y < y0 + H + 14; y += 26) if (!way.some(v => Math.abs(v - y) < 46)) edge(b, X + 7, y + 14, y); }
  b('#0d0913', 0, y0 + H + 18, W + 88, 44); const south = gaps.filter(E => E.dir === 's').map(E => E.x - r.X0 + x0); for (let x = x0 - 12; x < x0 + W + 16; x += 30) if (!south.some(v => Math.abs(v - x) < 44)) edge(b, x, y0 + H + 14, x);
};
const post = (b, x, y, k) => { blob(b, x, y + 4, 15, 8, '#8a7a92'); b(INK, x - 7, y - 20, 14, 26); b('#8a5c40', x - 5, y - 18, 10, 22); b('#b88458', x - 5, y - 18, 3, 22); b(INK, x - 8, y - 24, 16, 7); b('#c8a060', x - 6, y - 22, 12, 3); };
Object.assign(FLOORS, {
  cauvan(c, b, x0, y0, w, h) { b('#4a3434', x0, y0, w, h); for (let x = 0, r = 0; x < w; x += 20, r++) { const t = ['#9a6e50', '#a87a58', '#8c6248', '#b08660'][rnd(r, 1) * 4 | 0]; b(t, x0 + x, y0, 18, h); b(shade(t, .2), x0 + x, y0, 2, h); b(shade(t, -.22), x0 + x + 16, y0, 2, h); for (let y = rnd(r, 2) * 90; y < h; y += 110 + rnd(r, y | 0) * 60) { b('#4a3434', x0 + x, y0 + y, 18, 2); b('#5a4038', x0 + x + 4, y0 + y + 6, 3, 3); b('#5a4038', x0 + x + 11, y0 + y - 6, 3, 3); } } for (let k = 0; k < w * h / 5200; k++) blob(b, x0 + rnd(k, 5) * w, y0 + rnd(k, 6) * h, 22 + rnd(k, 7) * 26, 3 + rnd(k, 8) * 3, 'rgba(255,226,190,.16)'); },
  bengach(c, b, x0, y0, w, h) { b('#6a5c6c', x0, y0, w, h); for (let y = 0, r = 0; y < h; y += 20, r++) for (let x = r % 2 * -20, k = 0; x < w; x += 40, k++) { const u = rnd(k, r, 4), t = u > .7 ? '#a08a90' : u > .35 ? '#8e7a84' : '#97828a', a = Math.max(0, x), e = Math.min(w, x + 40); b(t, x0 + a + 1, y0 + y + 1, e - a - 2, 18); b(shade(t, .14), x0 + a + 1, y0 + y + 1, e - a - 2, 2); if (u > .92) b('#6a7a58', x0 + a + 4, y0 + y + 13, 14, 4); } for (let k = 0; k < 9; k++) blob(b, x0 + rnd(k, 5) * w, y0 + rnd(k, 6) * h, 44, 7, 'rgba(255,222,196,.14)'); }
});
Object.assign(LOOKS, {benxe: {floor: 'bengach', wild: open('bengach', post), dim: .1, tone: '40, 20, 50', unlit: 1, open: true}, bencho: {floor: 'bengach', wild: open('bengach', post), dim: .1, tone: '40, 20, 50', unlit: 1, open: true}, bencau: {floor: 'cauvan', wild: open('cauvan', post), dim: .1, tone: '40, 20, 50', unlit: 1, open: true}});
// The bus, from outside, its lamps still on.
// A wheel: the tread with its blocks, the steel rim, bolts, a cap with a light on it, dust low down.
const wheel = K.wheel = (b, x, y, r) => { blob(b, x, y, r, r, INK); blob(b, x, y, r - 3, r - 3, '#34313e'); blob(b, x - 1, y - 1, r - 6, r - 6, '#26232e'); for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; b('#4a4654', x + Math.cos(a) * (r - 3.5) - 1, y + Math.sin(a) * (r - 3.5) - 1, 2, 2); } const q = r * .52; blob(b, x, y, q + 1, q + 1, '#14121a'); blob(b, x, y, q, q, '#6c7480'); blob(b, x - 1, y - 1, q - 2, q - 2, '#98a2ae'); blob(b, x, y, q * .6, q * .6, '#5a626e'); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3; b('#2c303a', x + Math.cos(a) * q * .74 - 1, y + Math.sin(a) * q * .74 - 1, 2, 2); } blob(b, x, y, q * .36, q * .36, '#c4ccd6'); b('#ffffff', x - 3, y - 3, 2, 2); for (let k = 0; k < 9; k++) b('rgba(132, 104, 74, .5)', x - r * .7 + rnd(k, 5) * r * 1.3, y + r * (.4 + rnd(k, 6) * .4), 3 + rnd(k, 7) * 4, 2); };
ODD.xedo = (b, v, t, c, A) => {
  const y = calm(A) ? 0 : Math.round(Math.sin(t * 9) * .7); b('rgba(20,10,30,.35)', -190, -8, 384, 18); b(INK, -186, -128 + y, 372, 116); b('#3f7a86', -183, -125 + y, 366, 56); b('#e8d8b0', -183, -69 + y, 366, 26); b('#2f5c68', -183, -43 + y, 366, 28); b('#6aa8b0', -183, -125 + y, 366, 4); b('#c9b25c', -183, -71 + y, 366, 3); b('#c9b25c', -183, -44 + y, 366, 3);
  used(b, -183, -121 + y, 366, 50, 7, {seams: 44, rivets: 11, drip: 12}); used(b, -183, -41 + y, 366, 26, 9, {seams: 61, rivets: 10, chips: 16, drip: 6, mud: 46});
  for (let k = 0; k < 7; k++) { const x = -172 + k * 44; b(INK, x - 2, -112 + y, 38, 36); b('#ffe6a8', x, -110 + y, 34, 32); b('#fff6d8', x + 4, -110 + y, 6, 32); b('#c8a878', x, -84 + y, 34, 6); b('#8a5a3a', x + 7, -94 + y, 20, 12); b('#a87450', x + 7, -94 + y, 20, 2); b(INK, x - 2, -77 + y, 38, 1); b('#6aa8b0', x - 2, -76 + y, 38, 1); for (let j = 0; j < 20; j += 2) b('rgba(255, 255, 255, .3)', x + 24 - (j >> 1), -108 + y + j, 2, 2); }
  b(INK, 138, -112 + y, 38, 96); b('#7a96a0', 140, -110 + y, 34, 92); b('#ffe6a8', 144, -106 + y, 26, 50); b('#1a2028', 156, -110 + y, 2, 92); b(INK, 180, -60 + y, 10, 16); b('#fff2b0', 182, -58 + y, 8, 12); words(c, 'CHUYẾN 41', v.x - 20, v.y - 51 + y, 14, '#7a2430'); for (const x of [-120, 96]) wheel(b, x, -10, 24, t * 0); b(INK, -190, -22 + y, 12, 8);
};
ODD.xedo.pad = 360; ODD.xedo.near = -40; GLOW.xedo = () => 260;
ODD.quayso = (b, v, t, c) => { b('rgba(8,6,16,.35)', -62, -5, 126, 8); box(b, -60, -46, 120, 44, '#4a6a8a'); b('#3a5674', -54, -36, 108, 28); b('#6a8aaa', -54, -36, 108, 2); b(INK, -66, -56, 132, 13); b('#c8925c', -64, -54, 128, 8); b('#e8b880', -64, -54, 128, 2); for (const x of [-60, 54]) { b(INK, x - 1, -128, 8, 76); b('#8a5c40', x + 1, -126, 4, 72); } b(INK, -74, -144, 148, 24); for (let k = 0; k < 9; k++) b(k % 2 ? '#f4ecd4' : '#4a6a8a', -72 + k * 16, -142, 16, 20); words(c, 'LUẬT THƯ CÁC', v.x, v.y - 99, 11, '#fff2d0'); b('#f4ecd4', -24, -62, 40, 9); b('#fffaf0', -24, -62, 19, 7); b('#c23a48', -5, -62, 2, 9); };
const stall = (name, tone, goods) => (b, v, t, c) => { b('rgba(8,6,16,.35)', -62, -5, 126, 8); box(b, -60, -44, 120, 42, '#8a5c40'); for (let k = 0; k < 6; k++) b(k % 2 ? '#7a5038' : '#9a6a48', -58 + k * 20, -40, 18, 36); b(INK, -66, -54, 132, 12); b('#c8925c', -64, -52, 128, 8); b('#e8b880', -64, -52, 128, 2); goods(b, t, c, v); for (const x of [-60, 54]) { b(INK, x - 1, -124, 8, 72); b('#6a4a38', x + 1, -122, 4, 68); } b(INK, -74, -142, 148, 28); for (let k = 0; k < 9; k++) { const q = k % 2 ? shade(tone, .5) : tone; b(q, -72 + k * 16, -140, 16, 20); b(q, -70 + k * 16, -120, 12, 5); } b('#1c1626', -58, -117, 116, 16); words(c, name, v.x, v.y - 105, 11, '#fff2d0'); };
Object.assign(ODD, {
  sapgac: stall('TRẤN MÔN ĐƯỜNG', '#5a6a7a', b => { for (const x of [-44, -28, -12]) { b(INK, x, -86, 6, 34); b('#c0ccd4', x + 1, -84, 3, 30); b('#8a5c40', x, -58, 6, 6); } b(INK, 12, -76, 32, 24); b('#7a8a9a', 14, -74, 28, 20); b('#d8a850', 24, -70, 8, 11); }),
  sapsuong: stall('SƯƠNG THƯƠNG HỘI', '#7a5aa8', (b, t) => { for (let k = 0; k < 6; k++) { const x = -50 + k * 17, u = Math.sin(t * 1.4 + k * 2) * 2; b(INK, x - 1, -78, 13, 26); b('#dfe8ea', x + 1, -76, 9, 22); blob(b, x + 5, -64 + u, 5, 5, ['#a8c0cc', '#c8a8d8', '#f0c8b0'][k % 3]); b('#8a5c40', x + 1, -80, 9, 4); } }),
  sapvay: stall('CHO VAY', '#4a4450', b => { b(INK, -44, -66, 34, 14); b('#f4ecd4', -42, -64, 30, 10); b('#8a2430', -20, -60, 6, 5); for (let k = 0; k < 3; k++) { b(INK, 6 + k * 15, -62 - k % 2 * 5, 13, 11 + k % 2 * 5); b('#d8a850', 8 + k * 15, -60 - k % 2 * 5, 9, 8 + k % 2 * 5); b('#ffe27a', 8 + k * 15, -60 - k % 2 * 5, 9, 2); } }),
  sapan: stall('CHÁO NÓNG', '#c8503c', (b, t, c, v) => { b(INK, -40, -84, 44, 32); b('#8a96a0', -38, -82, 40, 28); b('#c4d0d8', -38, -82, 6, 28); b('#f8ecd0', -36, -84, 36, 5); for (let k = 0; k < 3; k++) { const u = (t * .4 + k / 3) % 1; c.globalAlpha = (1 - u) * .6; blob(b, -28 + k * 12 + Math.sin(t + k) * 3, -90 - u * 24, 6, 4, '#ffffff'); } c.globalAlpha = 1; for (let k = 0; k < 3; k++) { b(INK, 16 + k * 13, -62, 12, 10); b('#f4ecd4', 17 + k * 13, -61, 10, 7); } })
});
// Lamps on posts along the pier. One burns when somebody on the other side calls.
ODD.dencau = (b, v, t, c, A) => { const on = has(A, 'goi' + (v.so || 0)), s = calm(A) ? 0 : Math.sin(t * 2 + v.x) * (on ? 2 : .6); b('rgba(8,6,16,.35)', -14, -4, 30, 7); b(INK, -5, -118, 10, 118); b('#7a5038', -3, -116, 6, 114); b('#a87a50', -3, -116, 2, 114); b(INK, -5, -120, 34, 7); b('#8a5c40', -3, -118, 30, 3); b(INK, 21 + s * .4, -114, 2, 8); b(INK, 11 + s, -107, 22, 30); b(on ? '#ffd27a' : '#4a4460', 13 + s, -103, 18, 22); b(on ? '#fff6d8' : '#6a6484', 17 + s, -99, 8, 14); b('#3f7a86', 11 + s, -108, 22, 5); b('#3f7a86', 11 + s, -82, 22, 5); if (on) halo(c, v, 22, -92, 80, '255,214,130', .5); };
ODD.dencau.pad = 90; GLOW.dencau = (q, f) => f.has('goi' + (q.so || 0)) ? 210 : 0;
// The gate of the guild: a frame of dark wood with a green light in it.
ODD.congve = (b, v, t, c, A) => { const on = has(A, 'mocong'); b('rgba(8,6,16,.35)', -54, -5, 110, 9); if (on) { const g = c.createRadialGradient(v.x, v.y - 60, 6, v.x, v.y - 60, 60); g.addColorStop(0, '#f4ffe0'); g.addColorStop(.4, '#9af0a0'); g.addColorStop(1, '#2f9a6a'); c.fillStyle = g; c.fillRect(v.x - 38, v.y - 112, 76, 110); for (let k = 0; k < 12; k++) { const u = (t * .5 + k / 12) % 1, a = k * 2.4 + t; b('#fbffe8', Math.cos(a) * 34 * (1 - u), -58 + Math.sin(a) * 50 * (1 - u), 4, 4); } } else { b('#2a2036', -38, -112, 76, 110); b('#3a2c48', -30, -104, 60, 96); } for (const x of [-52, 38]) { b(INK, x, -126, 14, 126); b('#7a5038', x + 2, -124, 10, 122); b('#a87a50', x + 2, -124, 3, 122); } b(INK, -60, -140, 120, 20); b('#8a5c40', -58, -138, 116, 15); b('#c08c60', -58, -138, 116, 3); words(c, 'HỘI THỢ SĂN', v.x, v.y - 127, 11, '#ffe9b0'); }; ODD.congve.pad = 200; GLOW.congve = (q, f) => f.has('mocong') ? 330 : 0;
ODD.denlong = (b, v, t, c, A) => { const s = calm(A) ? 0 : Math.sin(t * 1.3 + v.x) * 2; b(INK, -3, -118, 6, 118); b('#6a4a38', -1, -118, 3, 116); b(INK, -1, -120, 24, 5); b(INK, 11 + s, -114, 18, 24); b('#ffb45a', 13 + s, -112, 14, 20); b('#ffe9b0', 16 + s, -108, 6, 12); b('#c8503c', 11 + s, -115, 18, 4); b('#c8503c', 11 + s, -92, 18, 4); }; GLOW.denlong = () => 170;
HANG.bangben = (b, x, y, v, f, c) => { b(INK, x - 98, y - 100, 196, 50); b('#7a5038', x - 96, y - 98, 192, 46); b('#a87a50', x - 96, y - 98, 192, 3); words(c, 'BẾN TÀN CANH', x, y - 66, 24, '#fff0c8'); };
ODD.bangtin = (b, v, t, c) => { b('rgba(8,6,16,.35)', -52, -4, 106, 7); for (const x of [-46, 38]) { b(INK, x, -100, 9, 100); b('#7a5038', x + 2, -98, 5, 96); } b(INK, -56, -108, 112, 66); b('#a87a50', -54, -106, 108, 62); b('#8a5c40', -50, -102, 100, 54); for (const [x, y, w, h, q] of [[-44, -98, 26, 20, '#f4ecd4'], [-12, -100, 22, 26, '#f8d8a0'], [16, -96, 28, 18, '#d8e8d8'], [-40, -72, 34, 18, '#f0c8c0'], [2, -70, 20, 18, '#f4ecd4'], [28, -72, 16, 20, '#c8d8f0']]) { b('rgba(8,6,16,.3)', x + 2, y + 2, w, h); b(q, x, y, w, h); for (let k = 0; k < h / 5 - 1; k++) b('#6a6470', x + 3, y + 4 + k * 5, w - 8 - k % 2 * 5, 1); b('#c23a48', x + w / 2 - 1, y - 1, 3, 3); } };
ODD.ghego = ODD.ghedaitd;

// ==== Light ===================================================================================================
LAMPS.tu = f => f.has('tat');
const mark = P.bossMark;
P.bossMark = function (m, s, t, k) {
  if (m.k !== 'nghe') return mark.call(this, m, s, t, k);
  // She listens: rings of sound run in from all sides, towards her ear.
  const c = this.ctx, x = Math.round(m.x), y = Math.round(m.y); c.save(); for (let q = 0; q < 4; q++) { const u = this.reduced ? q / 4 : (t * .8 + q / 4) % 1, r = m.r * (1.05 - u); if (r < 26) continue; c.globalAlpha = Math.min(1, u * 2) * .8; c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.ellipse(x, y, r, r * .62, 0, 0, TAU); c.stroke(); c.lineWidth = 2.5; c.strokeStyle = q % 2 ? '#ffd0a8' : '#ff6a5a'; c.stroke(); } c.restore();
  return true;
};
const burst = P.dungeonBurst;
P.dungeonBurst = function (ev) {
  const id = this.s?.tale?.x?.id; if (id !== 'xesuong' && id !== 'yvien' && id !== 'ben') return burst.call(this, ev);
  const {type, x, y} = ev, play = n => { const now = performance.now(), last = this.played ??= {}; if (now - (last[n] || 0) > 70) { last[n] = now; this.sound(n); } }, shake = v => { if (!this.reduced) this.shake = Math.max(this.shake, v); }, say = (text, color, ttl = 1.2, up = 50) => this.labels.push({x, y: y - up, text, color, ttl});
  switch (type) {
    case 'tautoa': case 'goixa': case 'xechay': case 'buocxa': case 'giongnhai': case 'yen': case 'dentat': case 'gio': case 'dongho': case 'keorem': case 'trave': play(type); return true;
    case 'goiten': play(type); say('Ơi…', '#ffe9b8', 1, 74); return true;
    case 'gancau': play(type); shake(.08); return true;
    case 'phanhxe': play(type); shake(.6); return true;
    case 'ngado': play(type); shake(.2); return true;
    case 'kele': play(type); shake(.12); return true;
    case 'gao': play(type); shake(.8); return true;
    case 'nemtra': play(type); say('TRẢ LẠI!', '#ff8a7a', 1, 120); shake(.3); return true;
    case 'rotsat': play(type); shake(.15); return true;
  }
  return burst.call(this, ev);
};
const light = P.dungeonLight;
P.dungeonLight = function (s, target, Z, camX, camY, t, dt) {
  const x = s?.tale?.x; if (x?.id === 'yvien') {
    const near = (s.tale.folk || []).some(o => o.kind === 'nhai' && !o.hide) || s.players.some(p => p.kind === 'nhai' && p.alive); this.vongGan = near; const want = has(this, 'tat') ? 1 : near && this.houseRoom !== 'lon' ? .8 : 0;
    gloom += (want - gloom) * Math.min(1, dt * 5);
  } else { gloom = 0; this.vongGan = false; }
  light.call(this, s, target, Z, camX, camY, t, dt);
  // Outside, a little of the fog lies over everything.
  if (x?.id === 'ben' && !this.reduced) { const c = this.ctx; c.save(); for (let k = 0; k < 7; k++) { const u = (rnd(k, 1) * (this.W + 500) + t * (9 + k * 3)) % (this.W + 500) - 250, v = this.H * (.2 + rnd(k, 2) * .75), g = c.createRadialGradient(u, v, 10, u, v, 230); g.addColorStop(0, 'rgba(250,226,214,.13)'); g.addColorStop(1, 'rgba(250,226,214,0)'); c.fillStyle = g; c.fillRect(u - 230, v - 120, 460, 240); } c.restore(); }
};
K.bus = {clip, words, halo, has, calm};   // for the opening (school-art.js)
})();
