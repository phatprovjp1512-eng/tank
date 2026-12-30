// What makes a quiet room of Hầm Ngục a place of its own (part of Arena, render.js): something laid
// or spilt on the floor, and small things standing round it. Event rooms (EVENTS in dungeon.js), the
// chest room, the trial. Pictures only: nothing here can be bumped into, so nothing here is large.
// The stands themselves (basin, stone hand, oath stones, cage) are dungeonStand in boss-art.js.
(() => {
'use strict';
const {canvas, once, INK, T, TAU} = Arena.dungeonKit;
const cut = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const soft = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), z = (i, j) => cut(a + i, b + j, s); return (z(0, 0) * (1 - p) + z(1, 0) * p) * (1 - q) + (z(0, 1) * (1 - p) + z(1, 1) * p) * q; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
const inks = {}, ink = (hex, a = 1) => inks[hex + a] ??= (() => { const n = parseInt(hex.slice(1), 16); return (Math.round(a * 255) << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; })();
// A picture from a rule: paint(x, y) with (0, 0) in the middle gives a colour or nothing.
const field = (w, h, paint) => canvas(w, h, c => {
  const img = c.createImageData(w, h), px = new Uint32Array(img.data.buffer);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) px[i] = paint(x - w / 2, y - h / 2) || 0;
  c.putImageData(img, 0, 0);
});
const over = (el, draw) => { const c = el.getContext('2d'); draw((color, x, y, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x + el.width / 2), Math.round(y + el.height / 2), w, h); }); return el; };

// Small things, seen from the front; each is drawn from its foot.
const skull = (box, x, y, k = 0) => { box(INK, x - 6, y - 11, 13, 9); box(INK, x - 4, y - 3, 9, 4); box('#d9d2bd', x - 5, y - 10, 11, 7); box('#f6f0dc', x - 5, y - 10, 8, 3); box('#d9d2bd', x - 3, y - 3, 7, 3); box(INK, x - 3 + k, y - 7, 3, 3); box(INK, x + 2 + k, y - 7, 3, 3); box(INK, x - 1, y - 2, 1, 2); box(INK, x + 2, y - 2, 1, 2); };
const bone = (box, x, y, up) => { box(INK, x - 8, y - 3, 17, 6); box('#d9d2bd', x - 6, y - 1, 13, 2); for (const s of [-7, 5]) { box('#f6f0dc', x + s, y - 2 - (up ? 1 : 0), 3, 2); box('#d9d2bd', x + s, y, 3, 2); } };
const moss = (box, x, y, r, s) => { for (let k = 0; k < r * 3; k++) { const a = cut(k, r, s) * TAU, d = Math.sqrt(cut(r, k, s + 1)) * r, g = cut(k, s, 3); box(g < .3 ? '#2c4a3c' : g < .75 ? '#4a7449' : '#7fae5c', x + Math.cos(a) * d, y + Math.sin(a) * d * .55, g < .5 ? 4 : 3, 2); } };
const coin = (box, x, y) => { box(INK, x - 3, y - 2, 7, 5); box('#dda83b', x - 2, y - 2, 5, 4); box('#fff4b8', x - 2, y - 2, 3, 1); };
const stone = (box, x, y, w, h) => { box(INK, x - 1, y - 1, w + 2, h + 2); box('#575a6e', x, y, w, h); box('#7d8192', x, y, w - 2, h - 3); box('#a7abb2', x, y, w - 3, 2); };

const FLOORS = {
  // Water that found its way in: a pool with a soft edge, stones and moss round it.
  suoi: () => over(field(560, 214, (x, y) => {
    const far = Math.hypot(x / 214, y / 74) + (soft(x / 34, y / 22, 3) - .5) * .36;
    if (far > 1.08) return far < 1.3 && bayer(x, y) > (far - 1.08) / .24 ? ink('#1d2a3c', .5) : 0;
    if (far > 1) return ink('#16243a');
    const lit = soft(x / 26 + 9, y / 7, 8), deep = 1 - far;
    if (far > .965) return ink(y < 0 ? '#12496e' : '#7fd8ea');
    return ink(lit > .8 && deep > .1 ? '#52c2e2' : deep > .5 + (bayer(x, y) - .5) * .16 ? '#184b7d' : deep > .2 + (bayer(x, y) - .5) * .14 ? '#1f6596' : '#2784b7');
  }), box => {
    for (const [x, y, r, s] of [[-214, 6, 20, 1], [-170, 56, 24, 2], [200, 40, 26, 3], [214, -14, 16, 4], [-120, -70, 18, 5], [110, -72, 22, 6], [20, 80, 22, 7]]) moss(box, x, y, r, s);
    for (const [x, y, w] of [[-206, 20, 22], [-188, 34, 14], [-90, -80, 20], [148, -66, 24], [196, 18, 18], [120, 62, 26], [-60, 72, 16], [92, 74, 12]]) stone(box, x, y, w, Math.round(w * .5));
    for (const [x, y] of [[-130, -20], [150, 14], [-40, 48]]) { box('#2f6b3f', x - 9, y - 3, 18, 7); box('#5ea04f', x - 9, y - 3, 15, 5); box('#16243a', x + 2, y - 1, 7, 2); box('#ffb7d8', x - 5, y - 5, 5, 4); box('#fff0f7', x - 4, y - 5, 3, 2); }
  }),
  // The hand has been fed before: a round stain, seven grooves that lead to it.
  mau: () => over(field(430, 236, (x, y) => {
    const Y = y / .56, d = Math.hypot(x, Y), a = Math.atan2(Y, x), n = soft(x / 18, y / 11, 5);
    if (Math.abs(d - 188) < 5) return ink(Math.abs(d - 188) < 2 ? '#5d1a2a' : '#241726');
    if (Math.abs(d - 164) < 2) return ink('#241726');
    if (d > 166 && d < 186) { const q = (a / TAU + .5) * 28, u = q % 1; return u > .3 && u < .7 && Math.abs(d - 176) < 7 - Math.abs(u - .5) * 24 ? ink('#7c2436') : ink('#1a1220', .45); }
    if (d > 44 && d < 164) { const q = ((a / TAU + .5) * 7 % 1 - .5) * TAU / 7 * d; if (Math.abs(q) < 2.2) return ink(n > .5 ? '#a32c3c' : '#7c2436'); if (Math.abs(q) < 4) return ink('#241726'); }
    if (d < 74 + n * 46) return ink(n > .62 ? '#7c2436' : '#4a1626', .78);
    return n > .76 && d < 188 ? ink('#4a1626', .6) : 0;
  }), box => { skull(box, -150, 52); skull(box, 158, 44, 1); bone(box, -134, 60); bone(box, 128, 66, true); skull(box, 176, -40); }),
  // Three stones, one oath: a ring with a line to each of them.
  the: () => over(field(560, 250, (x, y) => {
    const Y = (y - 10) / .5, d = Math.hypot(x, Y), a = Math.atan2(Y, x), edge = (at, w) => Math.abs(d - at) < w;
    if (edge(232, 7)) return ink(edge(232, 2) ? '#8f86b8' : edge(234, 4) ? '#2b2740' : '#5a5478');
    if (edge(196, 3)) return ink(edge(196, 1) ? '#8f86b8' : '#2b2740');
    if (d > 200 && d < 225) { const q = (a / TAU + .5) * 36, u = q % 1, k = Math.floor(q), z = Math.abs(d - 212); if (u > .25 && u < .75 && (cut(k, Math.floor(u * 8), 2) > .45 && z < 7 || z < 1.6)) return ink(['#ff8a6a', '#8dffb0', '#d08cff'][k % 3], .8); return ink('#211d33', .5); }
    if (d < 192) { const long = Math.abs(((a / TAU + 2) * 6 % 1 - .5) * TAU / 6 * d); if (d > 40 && long < 2) return ink('#5a5478'); if (edge(70, 3)) return ink(edge(70, 1) ? '#8f86b8' : '#2b2740'); if (d < 66) return ink('#211d33', .55); if (soft(x / 20, y / 12, 9) > .8) return ink('#211d33', .4); }
    return 0;
  }), box => { for (const [x, y, r, s] of [[-236, 40, 18, 2], [230, 50, 20, 4], [0, -112, 16, 6]]) moss(box, x, y, r, s); }),
  // Straw, chains, the marks of those who counted the days.
  tu: () => over(field(430, 230, (x, y) => {
    const d = Math.hypot(x / 176, (y - 14) / 78) + (soft(x / 20, y / 12, 4) - .5) * .5;
    if (d > 1) return 0;
    const lean = soft(x / 40, y / 24, 2) > .5 ? 1 : -1, line = soft((x + lean * y) / 9, (y - lean * x * .3) / 1.7, 6) * .7 + soft(x / 26, y / 15, 11) * .45;
    if (d > .82 && bayer(x, y) < (d - .82) * 5) return 0;
    return ink(line > .86 ? '#d9b063' : line > .62 ? '#a87c3f' : line > .42 ? '#86602f' : '#5d4326');
  }), box => {
    for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const x = s * (70 + k * 11), y = 66 + Math.round(Math.sin(k * .9) * 7); box(INK, x - 5, y - 3, 11, 7); box('#98a0b2', x - 4, y - 2, 9, 5); box('#474c5e', x - 1, y - (k % 2), 4, 2); }
    for (const x of [-196, 190]) { box(INK, x - 9, 58, 19, 15); box('#474c5e', x - 8, 59, 17, 12); box('#98a0b2', x - 8, 59, 15, 2); }
    skull(box, -112, 40, 1); bone(box, -92, 46); bone(box, 118, 30, true);
    for (let k = 0; k < 4; k++) { box('#b9b3cc', 100 + k * 6, -62, 2, 16); } box('#b9b3cc', 97, -56, 24, 2);
  }),
  // A carpet nobody rolled up when they left.
  ruong: () => over(field(470, 190, (x, y) => {
    const w = 206, h = 66, X = Math.abs(x), Y = Math.abs(y), torn = (soft(x / 9, y / 9, 7) - .5) * 14;
    if (Y > h) return 0;
    if (X > w + 8 || X > w - 10 && soft(y / 5, x > 0 ? 1 : 5, 3) * 26 > w + 12 - X) return X < w + 10 && (y & 3) < 2 && X > w ? ink('#8d6a2c') : 0;
    if (soft(x / 17, y / 13, 12) > .84) return 0;
    if (Y > h - 3 || X > w - 1) return ink('#3b1428');
    if (Y > h - 12 && Y < h - 5 || X > w - 14 && X < w - 7) return ink((x + y & 15) < 3 ? '#e0bb5c' : '#b5872f');
    const p = 52, u = ((x + 1040) % p) - p / 2, v = y, q = Math.abs(u) / 1.1 + Math.abs(v) / 1.4;
    if (q < 18 && q > 14.5) return ink('#9b4a62'); if (q < 6) return ink('#a85a5e');
    return ink(torn > 5.4 ? '#6d2742' : torn < -5.6 ? '#963e58' : '#80314d');
  }), box => {
    for (const [x, y] of [[-60, 40], [-48, 46], [-20, 74], [36, 34], [48, 42], [44, 48], [96, 70], [-150, 72], [8, -20]]) coin(box, x, y);
    box(INK, -4, -58, 34, 20); box('#6b4428', -3, -57, 32, 18); box('#8d643c', -3, -57, 32, 8); box('#dcb277', -3, -57, 32, 1); box(INK, 8, -52, 12, 9);
  }),
  // The chest room: the chest stands on something.
  chest: () => field(220, 124, (x, y) => {
    const Y = y / .55, d = Math.hypot(x, Y), a = Math.atan2(Y, x);
    if (d > 100) return 0;
    if (d > 97) return ink(INK); if (d > 88) return ink(y > 0 ? '#575a6e' : '#a7abb2');
    if (d > 85) return ink('#36374b'); if (d > 58) return ink(Math.abs(((a / TAU + 1) * 12 % 1) - .5) > .46 ? '#36374b' : cut(Math.floor((a / TAU + 1) * 12), 1, 3) > .5 ? '#7d8192' : '#6d7084');
    if (d > 54) return ink('#b5872f'); if (d > 51) return ink('#5a3f2c');
    return ink(Math.abs(((a / TAU + 1) * 8 % 1) - .5) * d < 2 + d * .1 ? '#8d6a3c' : '#42384f');
  }),
  // The trial: scratched into the floor by those who lost it. Pale: red on the floor means a blow is coming.
  trial: () => over(field(480, 270, (x, y) => {
    const Y = y / .56, d = Math.hypot(x, Y), a = Math.atan2(Y, x), worn = soft(x / 14, y / 10, 2);
    if (Math.abs(d - 214) < 4) return worn > .3 ? ink('#cfc8de', .5) : 0;
    if (Math.abs(d - 192) < 1.6) return worn > .4 ? ink('#cfc8de', .36) : 0;
    if (d < 192 && d > 60) { const q = ((a / TAU + 1.05) * 5 % 1 - .5) * TAU / 5 * d; if (Math.abs(q) < 2 && worn > .34) return ink('#cfc8de', .3); }
    if (Math.abs(d - 60) < 2) return ink('#cfc8de', .42);
    return 0;
  }), box => { const w = [' ##### ', '#######', '#  #  #', '#  #  #', '#######', ' # # # ']; w.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') box('rgba(207, 200, 222, .5)', -21 + i * 6, -17 + j * 6, 6, 6); })); })
};
// Things that stand: [kind, x, y] from the middle of the room. Flames flicker, so these are drawn live.
const THINGS = {
  suoi: [['nam', -216, -34], ['nam', 206, 66], ['nam', -150, 78], ['dalan', 226, -30]],
  mau: [-2.75, -2.1, -1.05, -.4, .5, 1.57, 2.64].map(a => ['nen', Math.cos(a) * 176, Math.sin(a) * 99]),
  the: [['lo', -262, -4], ['lo', 262, -4], ['nen', -120, 110], ['nen', 120, 110]],
  tu: [['nen', -150, -44], ['nen', 160, -40], ['rom', -170, 30]],
  ruong: [['chan', -224, -40], ['chan', 224, -40], ['nen', -60, -62], ['nen', 60, -66]],
  chest: [['chan', -118, -14], ['chan', 118, -14]],
  trial: [['lo', -236, -70], ['lo', 236, -70], ['lo', -236, 76], ['lo', 236, 76]]
};
const flame = (box, x, y, t, k, big) => { if (box.fire(x, y, t + k * .37, big ? .8 : .45)) return; const f = Math.floor(t * 9 + k * 3) % 4, h = (big ? 15 : 7) + [0, 2, 1, 3][f], w = big ? 9 : 4, lean = [0, 1, 0, -1][f]; box('#b93a1c', x - w / 2 - 1, y - h * .7, w + 2, h * .7); box('#ee6a1c', x - w / 2 + lean, y - h, w, h); box('#ffb53c', x - w / 2 + 1, y - h * .7, w - 2, h * .7); box('#fff2b0', x - 1, y - h * .4, 2, h * .4); };
const DRAW = {
  nen(box, t, k) { const h = 9 + Math.floor(cut(k, 2, 1) * 8); box('rgba(8,6,16,.4)', -7, -1, 15, 4); box(INK, -4, -h - 1, 8, h + 2); box('#e9dfc4', -3, -h, 6, h); box('#fffbea', -3, -h, 2, h); box('#e9dfc4', -5, -3, 10, 3); box('#b5a888', 1, -h + 2, 2, h - 2); flame(box, 0, -h, t, k); },
  chan(box, t, k) { box('rgba(8,6,16,.4)', -14, -2, 28, 6); box(INK, -9, -6, 18, 7); box('#b5872f', -8, -5, 16, 5); box(INK, -3, -46, 6, 42); box('#dda83b', -2, -46, 4, 42); box('#fff4b8', -2, -46, 1, 42); box(INK, -15, -50, 30, 6); box('#b5872f', -14, -49, 28, 4); box('#fff4b8', -14, -49, 28, 1); for (const a of [-11, 0, 11]) { box('#f6f0dc', a - 2, -57, 4, 8); flame(box, a, -57, t, k + a); } },
  lo(box, t, k) { box('rgba(8,6,16,.4)', -18, -3, 37, 8); for (const a of [-12, 9]) { box(INK, a - 1, -20, 5, 21); box('#575a6e', a, -20, 3, 20); } box(INK, -17, -31, 34, 13); box('#474c5e', -16, -30, 32, 11); box('#98a0b2', -16, -30, 32, 2); box('#6a7184', -16, -28, 20, 3); box('#5e2028', -13, -33, 26, 4); for (const a of [-8, 0, 8]) flame(box, a, -31, t, k + a, true); },
  nam(box, t, k) { box('rgba(8,6,16,.35)', -12, -2, 26, 5); for (const [a, h, w] of [[-6, 13, 13], [6, 20, 17], [13, 8, 9]]) { box(INK, a - 3, -h, 6, h + 1); box('#cfc3e8', a - 2, -h, 4, h); box(INK, a - w / 2 - 1, -h - 7, w + 2, 8); box('#3f8fc9', a - w / 2, -h - 6, w, 6); box('#7fe0ff', a - w / 2 + 1, -h - 6, w - 5, 2); box('#eaffff', a - 2, -h - 4, 2, 2); } const b = t * .5 + k * .37, u = b % 1; box('rgba(160,240,255,' + (.8 * (1 - u)).toFixed(2) + ')', 6 + Math.sin(b * 9) * 5, -28 - u * 26, 2, 2); },
  dalan(box) { box('rgba(8,6,16,.4)', -18, -3, 38, 8); for (const [x, y, w, h] of [[-15, -11, 30, 12], [-11, -21, 22, 11], [-6, -29, 13, 9]]) stone((c, a, b, q, r) => box(c, a, b, q, r), x, y, w, h); box('#6c9c55', -14, -12, 12, 3); box('#6c9c55', 0, -22, 9, 3); },
  rom(box) { box('rgba(8,6,16,.35)', -20, -3, 42, 8); box(INK, -19, -17, 38, 18); box('#8f6a35', -18, -16, 36, 16); box('#c79a4c', -18, -16, 34, 9); for (let q = 0; q < 12; q++) box(q % 3 ? '#f0d089' : '#5d4326', -17 + q * 3, -18 + cut(q, 1, 1) * 11, 5, 1); }
};
const WARM = {nen: 34, chan: 70, lo: 92}, warm = () => once('room warm', () => canvas(96, 96, c => { const g = c.createRadialGradient(48, 48, 4, 48, 48, 48); g.addColorStop(0, 'rgba(255,170,80,.5)'); g.addColorStop(.5, 'rgba(255,130,50,.16)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 96, 96); }));

// Where things may stand, worked out once a floor: not in a wall, a crate or water.
const spots = (scene, s) => {
  const plan = s.plan;
  if (scene.roomSpots?.plan === plan) return scene.roomSpots.list;
  const free = (x, y) => !scene.scenery?.wet(x, y) && ![...(s.walls || []), ...plan.props].some(w => x > w.x - 18 && x < w.x + w.w + 18 && y > w.y - 8 && y < w.y + w.h + 20);
  const list = plan.rooms.map(r => { const kind = kindOf(s, r), [x, y] = middle(r); return FLOORS[kind] ? {kind, x, y, floor: kind !== 'trial' || [-150, -75, 0, 75, 150].every(a => free(x + a, y) && free(x + a, y - 60) && free(x + a, y + 60)), things: (THINGS[kind] || []).map(([k, a, b]) => [k, Math.round(x + a), Math.round(y + b)]).filter(q => free(q[1], q[2]))} : null; }).filter(Boolean);
  scene.roomSpots = {plan, list};
  return list;
};
const kindOf = (s, r) => r.k === 'event' ? s.plan.ev : FLOORS[r.k] ? r.k : '', middle = r => [(r.x0 + r.x1 + 1) / 2 * T, (r.y0 + r.y1 + 1) / 2 * T];
Object.assign(Arena.prototype, {
  // Under everybody's feet, before spikes and warnings.
  roomFloors(s, t, inView) {
    const c = this.ctx;
    for (const {kind: k, x, y, floor, things} of spots(this, s)) {
      if (!inView(x, y, 330)) continue;
      if (floor) { const el = once('room floor ' + k, FLOORS[k]); c.drawImage(el, Math.round(x - el.width / 2), Math.round(y - el.height / 2)); }
      if (k === 'suoi' && !this.reduced) for (let q = 0; q < 9; q++) { const u = (t * .35 + q * .23) % 1, a = -170 + cut(q, 3, 1) * 340, b = -44 + cut(q, 4, 1) * 88; if (Math.hypot(a / 200, b / 66) < .86) { c.fillStyle = 'rgba(214,250,255,' + (.8 * Math.sin(u * Math.PI)).toFixed(2) + ')'; c.fillRect(Math.round(x + a + u * 10), Math.round(y + b), 10 - Math.round(u * 5), 1); } }
      if (!this.reduced) for (const [kind, X, Y] of things) if (WARM[kind]) { const q = WARM[kind] * (1 + .06 * Math.sin(t * 11 + X)); c.drawImage(warm(), X - q, Y - q * .7, q * 2, q * 1.4); }
    }
  },
  // In depth order with everybody else.
  roomThings(s, t, inView, list) {
    const c = this.ctx;
    for (const {things} of spots(this, s)) things.forEach(([kind, X, Y], n) => {
      if (inView(X, Y, 70)) list.push([Y, () => DRAW[kind](Object.assign((color, u, v, w, h) => { c.fillStyle = color; c.fillRect(Math.round(X + u), Math.round(Y + v), Math.round(w), Math.round(h)); }, {fire: (u, v, at, big) => FxArt.flame(c, X + u, Y + v, at, big)}), this.reduced ? 0 : t, n)]);
    });
  }
});
})();
