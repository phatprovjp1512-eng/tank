'use strict';
// Draws Quán Trọ Miệng Hầm (rules and places: camp.js). The floor and the back wall are painted once
// into one picture; what stands comes from the sheets of assets/art-src/quan-tro/build.py and is
// sorted by its foot; fire, steam, pets, light and labels are drawn every frame. app.js puts what it
// knows into `arena.inn`: {j, hero, spot, talk, cheer, fresh, touch}.
(() => {
const {canvas, once, sheetOf, INK, TAU, clamp} = Arena.dungeonKit, C = Camp;
const noise = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const pick = (list, n) => list[Math.floor(noise(n) * list.length)];
const kit = () => window.SpriteSheets?.manifest.characters.quantro;
const footOf = (name, dx = 0, dy = 0) => { const q = C.THINGS.find(q => q[0] === name); return [q[1] + dx, q[2] + dy]; };
const loaded = key => { const q = kit()?.[key]; return q && SpriteSheets.ready(q.file) ? {info: q, img: SpriteSheets.images[q.file]} : null; };

// One picture of the furniture sheet; `cold`: nobody works there.
function thing(name, cold) {
  const sheet = loaded('do'), r = sheet?.info.rects[name];
  if (!r) return null;
  const [x, y, w, h, ax, ay] = r;
  const el = once('inn ' + name + (cold ? ' cold' : ''), () => canvas(w, h, c => {
    c.drawImage(sheet.img, x, y, w, h, 0, 0, w, h);
    if (cold) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(26, 24, 58, .62)'; c.fillRect(0, 0, w, h); }
  }));
  return {el, ax, ay};
}
// A statue of a boss: in stone while it has not been beaten.
function statue(kind, stone) {
  const sheet = loaded('tuong'), k = sheet?.info.colOrder.indexOf(kind) ?? -1;
  if (k < 0) return null;
  const {cellW: w, cellH: h, anchor} = sheet.info;
  return {el: once('statue ' + kind + stone, () => canvas(w, h, c => {
    c.drawImage(sheet.img, k * w, 0, w, h, 0, 0, w, h);
    if (stone) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#2c2944'; c.fillRect(0, 0, w, h); }
  })), ax: anchor[0], ay: anchor[1]};
}

// ---- The floor and the back wall, once ---------------------------------------------------------------
function paintHall(decor) {
  return canvas(C.W, C.H, c => {
    const box = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const shade = (a, x, y, w, h) => box('rgba(14, 8, 26, ' + a + ')', x, y, w, h);
    // Boards of the hall, laid in courses.
    for (let y = C.WALL, row = 0; y < C.H; y += 18, row++) for (let x = -Math.floor(noise(row) * 120); x < C.W; ) {
      const n = row * 91 + x, w = 84 + Math.floor(noise(n) * 88), base = pick(['#7b4b31', '#824f33', '#75462e', '#6f412b', '#7d4a2e'], n + 1);
      box(base, x, y, w, 18); box('#92603c', x, y, w, 1); box('#4a2a1f', x, y + 17, w, 1); box('#4a2a1f', x + w - 1, y, 1, 18);
      for (let k = 0; k < 4; k++) box(k % 2 ? '#693d29' : '#8a5637', x + 6 + noise(n + k * 7) * (w - 34), y + 3 + Math.floor(noise(n + k * 5) * 12), 9 + noise(n + k) * 22, 1);
      if (noise(n + 40) < .13) { box('#5d3524', x + w * .4, y + 6, 8, 5); box('#8a5637', x + w * .4 + 2, y + 8, 4, 1); }
      box('#3f241b', x + 3, y + 4, 1, 1); box('#3f241b', x + 3, y + 13, 1, 1); box('#3f241b', x + w - 5, y + 4, 1, 1); box('#3f241b', x + w - 5, y + 13, 1, 1);
      x += w;
    }
    // Kitchen: fired clay tiles. Workshop: stone, black with soot near the forge.
    const {bep, tho, thu} = C.ROOMS;
    for (let y = 0; y < bep.h; y += 28) for (let x = 0; x < bep.w; x += 28) {
      const w = Math.min(28, bep.w - x), h = Math.min(28, bep.h - y), n = x * 3 + y * 7, a = (x + y) / 28 % 2;
      box(a ? '#97503a' : '#a95f40', bep.x + x, bep.y + y, w, h); box(a ? '#a85e43' : '#bb7350', bep.x + x, bep.y + y, w, 2); box('#5e3027', bep.x + x, bep.y + y + h - 1, w, 1); box('#5e3027', bep.x + x + w - 1, bep.y + y, 1, h);
      if (noise(n) < .2) box('#7d4232', bep.x + x + 4 + noise(n + 1) * 12, bep.y + y + 6 + noise(n + 2) * 12, 7, 2);
    }
    for (let y = 0, row = 0; y < tho.h; y += 30, row++) for (let x = -(row % 2) * 24; x < tho.w; x += 48) {
      const x0 = Math.max(0, x), w = Math.min(tho.w, x + 48) - x0, h = Math.min(30, tho.h - y), n = x * 5 + y * 3 + 9;
      if (w < 2) continue;
      box(pick(['#5f5c70', '#666378', '#585468', '#625e72'], n), tho.x + x0, tho.y + y, w, h); box('#7a778c', tho.x + x0, tho.y + y, w, 2); box('#353145', tho.x + x0, tho.y + y + h - 2, w, 2); box('#353145', tho.x + x0 + w - 2, tho.y + y, 2, h);
      if (noise(n + 3) < .35) { box('#474356', tho.x + x0 + 8, tho.y + y + 12, 9, 1); box('#474356', tho.x + x0 + 16, tho.y + y + 13, 6, 1); }
    }
    for (let k = 0; k < 90; k++) { const a = noise(k) * TAU, d = noise(k + 200) ** .6; box('rgba(24, 18, 30, .3)', footOf('loren')[0] + Math.cos(a) * d * 86, footOf('loren', 0, 26)[1] + Math.sin(a) * d * 38, 5, 3); }
    // The edge of both rooms: a worn sill.
    for (const [x, y, w, h] of [[bep.x, bep.y + bep.h, bep.w, 6], [bep.x + bep.w, bep.y, 6, bep.h + 6], [tho.x - 6, tho.y + tho.h, tho.w + 6, 6], [tho.x - 6, tho.y, 6, tho.h]]) { box('#4a2a1f', x, y, w, h); box('#a36c43', x, y, w, Math.min(h, 3)); if (h > w) box('#a36c43', x, y, 3, h); }
    // The pen: trodden earth, grass at the rim, straw.
    for (let k = 0; k < 460; k++) {
      const x = thu.x + noise(k) * thu.w, y = thu.y + noise(k + 900) * thu.h, rim = Math.min(thu.x + thu.w - x, y - thu.y, thu.y + thu.h - y);
      if (rim < 12 && noise(k + 50) < .6) continue;
      box(pick(['#6d4a2e', '#745033', '#664428'], k), x - 12, y - 6, 24 + noise(k + 3) * 16, 10);
    }
    for (let k = 0; k < 170; k++) { const x = thu.x + 6 + noise(k + 11) * (thu.w - 12), y = thu.y + 12 + noise(k + 77) * (thu.h - 24); box(k % 3 ? '#d6ad5e' : '#8a633c', x, y, 2 + noise(k) * 5, 1); }
    for (let k = 0; k < 70; k++) { const side = k % 3, x = side ? thu.x + noise(k + 5) * thu.w : thu.x + thu.w - noise(k) * 14, y = side === 1 ? thu.y + 8 + noise(k + 8) * 8 : side ? thu.y + thu.h - noise(k + 8) * 12 : thu.y + noise(k + 8) * thu.h; box('#4f7a3c', x, y, 2, 5); box('#7fae4e', x + 2, y - 2, 1, 6); box('#3d6236', x + 4, y + 1, 2, 4); }
    // The yard: sand in a frame of beams, rings under the straw men, the rail of the middle one.
    const {x: yx, y: yy, w: yw, h: yh} = C.YARD;
    box('#4a2a1f', yx - 7, yy - 7, yw + 14, yh + 14); box('#a36c43', yx - 7, yy - 7, yw + 14, 4); box('#6f412b', yx - 7, yy + yh, yw + 14, 6); box('#a36c43', yx - 7, yy - 7, 4, yh + 14); box('#6f412b', yx + yw, yy, 6, yh);
    box('#b98f58', yx, yy, yw, yh); box('#8d673f', yx, yy, yw, 5); box('#8d673f', yx, yy, 4, yh);
    for (let k = 0; k < 330; k++) box(pick(['#c69d64', '#ad824e', '#d2ad74', '#a57a48'], k), yx + 5 + noise(k + 1) * (yw - 14), yy + 6 + noise(k + 400) * (yh - 9), 2 + noise(k + 9) * 5, 1);
    for (const [k, [x, y]] of C.DUMMIES.entries()) {
      if (k === 1) { box('#6b4a30', x - 76, y + 18, 152, 7); box('#3a2620', x - 76, y + 21, 152, 2); box('#caa06a', x - 76, y + 18, 152, 1); for (const q of [-78, 72]) { box(INK, x + q, y + 14, 8, 14); box('#6a7184', x + q + 1, y + 15, 6, 12); } continue; }
      for (let q = 0; q < 64; q++) for (const r of [26, 38]) { const a = q / 64 * TAU; if (noise(q + r) < .78) box(r > 30 ? '#e8cf9a' : '#a8402f', x + Math.cos(a) * r, y + 20 + Math.sin(a) * r * .42, 3, 2); }
    }
    // Where the statues stand: dark flags with a thread of gold.
    const {x: sx, y: sy, w: sw, h: sh} = C.TROPHIES;
    for (let y = 0, row = 0; y < sh; y += 34, row++) for (let x = -(row % 2) * 29; x < sw; x += 58) { const x0 = Math.max(0, x), w = Math.min(sw, x + 58) - x0, h = Math.min(34, sh - y); if (w < 2) continue; box(pick(['#45425c', '#4b4864', '#403d56'], x + row * 17), sx + x0, sy + y, w, h); box('#5d5a78', sx + x0, sy + y, w, 1); box('#2a2740', sx + x0, sy + y + h - 1, w, 1); box('#2a2740', sx + x0 + w - 1, sy + y, 1, h); }
    for (const [x, y, w, h] of [[sx - 4, sy - 4, sw + 4, 4], [sx - 4, sy + sh, sw + 4, 4], [sx - 4, sy - 4, 4, sh + 8]]) { box('#2a2740', x, y, w, h); box('#caa04a', x + 1, y + 1, Math.max(1, w - 2), Math.max(1, h - 2)); }
    // A ring of earth and stones for the fire; the rug goes round it when somebody has bought it.
    const {x: fx, y: fy} = C.FIRE;
    if (decor.includes('tham')) rug(c, fx, fy);
    for (let q = 0; q < 200; q++) { const a = noise(q) * TAU, d = noise(q + 60) ** .5; box(pick(['#4a332b', '#3f2b27', '#563b30'], q), fx + Math.cos(a) * d * 70 - 8, fy + Math.sin(a) * d * 34 - 3, 17, 7); }
    // Under everybody's feet: straw where a hero lingers, shavings, sawdust.
    mats(box);
    // Trodden path from the fire to the way down.
    for (let k = 0; k < 90; k++) box('rgba(214, 170, 116, .16)', C.DOOR - 44 + noise(k) * 80, 214 + noise(k + 300) * 160, 10 + noise(k + 7) * 18, 2);

    // ---- The back wall: planks and plaster, the rock the inn is built against, stone for the forge.
    const H = C.WALL;
    box('#b28d68', 0, 0, C.W, H);
    for (let k = 0; k < 700; k++) box(pick(['#bd9a74', '#a78360', '#b9946d', '#a07c5b'], k), noise(k + 21) * C.W, 16 + noise(k + 800) * 70, 5 + noise(k) * 16, 2);
    for (let x = 0, k = 0; x < C.W; x += 26, k++) { box(pick(['#6c4029', '#744730', '#653a26'], k), x, 88, 26, H - 88); box('#8c5b3a', x, 88, 1, H - 88); box('#3f241b', x + 25, 88, 1, H - 88); box('#5a3423', x + 7 + noise(k) * 8, 96 + noise(k + 2) * 12, 1, 18); }
    box('#3f241b', 0, 84, C.W, 7); box('#a36c43', 0, 84, C.W, 3);
    for (let x = 40; x < C.W; x += 176) { box('#4a2a1f', x, 14, 14, 72); box('#835334', x + 1, 14, 10, 72); box('#9c6841', x + 1, 14, 2, 72); }
    for (let row = 0, y = 14; y < H; y += 14, row++) for (let x = tho.x - (row % 2) * 13; x < C.W; x += 26) { const x0 = Math.max(tho.x, x), w = Math.min(C.W, x + 26) - x0; if (w < 2) continue; box(pick(['#5b586c', '#666378', '#514d61'], x + row * 31), x0, y, w - 1, 13); box('#78748a', x0, y, w - 1, 2); box('#2d293b', x0, y + 13, w, 1); box('#2d293b', x0 + w - 1, y, 1, 14); }
    // rock round the arch
    for (let k = 0; k < 420; k++) {
      const u = noise(k + 1) * 2 - 1, v = noise(k + 500), half = 138 + 20 * noise(Math.floor(v * 9)), x = C.DOOR + u * half, y = v * H, r = 10 + noise(k + 9) * 15;
      box(pick(['#474459', '#524e66', '#3d394e', '#5c5872'], k), x - r, y - r * .5, r * 2, r); box('#6f6b87', x - r, y - r * .5, r * 1.6, 2); box('#262235', x - r, y + r * .5 - 1, r * 2, 2);
    }
    for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1, x = C.DOOR + s * (112 + noise(k) * 40), y = noise(k + 70) * 120; box('#3f6a3c', x, y, 6 + noise(k) * 10, 3); box('#6ea04c', x + 1, y - 1, 4 + noise(k) * 6, 1); }
    box('#2c1914', 0, 0, C.W, 14); box('#5a3423', 0, 2, C.W, 8); box('#835334', 0, 2, C.W, 2);
    for (let x = 18; x < C.W; x += 88) { box('#2c1914', x, 0, 20, 20); box('#6f412b', x + 2, 0, 16, 17); box('#92603c', x + 2, 0, 3, 17); }
    box('#2c1914', 0, H - 4, C.W, 4);
    for (let k = 0; k < 7; k++) shade(.30 - k * .042, 0, H + k * 4, C.W, 4);
    // The other three walls, seen from above.
    for (const [x, y, w, h] of [[0, H, 14, C.H - H], [C.W - 14, H, 14, C.H - H], [0, C.H - 14, C.W, 14]]) { box('#2c1914', x, y, w, h); box('#4a2a1f', x + (x ? 3 : 0), y + (y > H ? 3 : 0), w - 3, h); box('#6f412b', x + (x ? 4 : 0), y + (y > H ? 4 : 0), w > h ? w : 4, w > h ? 4 : h); }
    // The door of the house, in the left wall: open on the night, a mat before it, a lantern beside it.
    { const [, gy] = C.GATE; box('#2c1914', 0, gy - 44, 18, 72); box('#1a2140', 0, gy - 38, 14, 60); box('#2b3560', 0, gy - 38, 9, 60); box('#3d4a7c', 0, gy + 2, 6, 20); for (const y of [gy - 44, gy + 22]) { box('#2c1914', 0, y, 20, 8); box('#92603c', 0, y + 1, 18, 5); box('#b87e4e', 0, y + 1, 18, 1); } box('#2c1914', 14, gy - 42, 26, 7); box('#7a4a2e', 15, gy - 41, 24, 4); box('#a36c43', 15, gy - 41, 24, 1); box('#ffcf40', 35, gy - 40, 2, 2);
      box('rgba(14, 8, 26, .3)', 20, gy - 9, 46, 28); box('#c7a05c', 18, gy - 12, 46, 28); box('#6d4a34', 20, gy - 10, 42, 24); for (let x = 22; x < 60; x += 4) box('#87603f', x, gy - 10, 2, 24); }
  });
}
// What a corner of the hall has on its boards: mats to stand on, and what falls off the work.
function mats(box) {
  const mat = (x, y, w, h, color, edge) => { box('rgba(14, 8, 26, .3)', x - w / 2 + 2, y - h / 2 + 3, w, h); box(edge, x - w / 2, y - h / 2, w, h); box(color, x - w / 2 + 3, y - h / 2 + 2, w - 6, h - 4); for (let q = 6; q < w - 6; q += 5) box('rgba(60, 30, 20, .28)', x - w / 2 + q, y - h / 2 + 2, 1, h - 4); };
  const {knight, chakram, blade, hunter, puppeteer} = C.JOBS;
  mat(knight.x, knight.y - 1, 54, 24, '#7a2f36', '#c79a4a');
  mat(chakram.x, chakram.y - 1, 76, 32, '#3f7a5c', '#d2b36a');
  mat(blade.x + 22, blade.y + 2, 118, 38, '#4a4f7c', '#9aa3c8');
  mat(puppeteer.x, puppeteer.y - 1, 42, 24, '#5d3a63', '#b98fb4');
  for (let k = 0; k < 90; k++) { const a = noise(k + 3) * TAU, d = noise(k + 70) ** .6; box(k % 3 ? '#d9b878' : '#a9824e', hunter.x + 16 + Math.cos(a) * d * 58, hunter.y + 4 + Math.sin(a) * d * 20, 2 + noise(k) * 4, 1); }
}
// Woven in bands, no picture of anything: reds, indigo and straw.
function rug(c, x0, y0) {
  const rx = 206, ry = 108, bands = [[1, '#3a1620'], [.965, '#9c7434'], [.93, '#632330'], [.80, '#1d2748'], [.77, '#a8916a'], [.74, '#713038'], [.52, '#1d2748'], [.49, '#9c7434'], [.46, '#55202c']];
  for (const [k, color] of bands) { c.fillStyle = color; for (let y = -ry * k; y < ry * k; y += 4) { const w = Math.round(rx * k * Math.sqrt(1 - (y / (ry * k)) ** 2) / 4) * 4; c.fillRect(x0 - w, y0 + Math.round(y / 4) * 4, w * 2, 4); } }
  for (let q = 0; q < 34; q++) { const a = q / 34 * TAU, x = x0 + Math.cos(a) * rx * .865, y = y0 + Math.sin(a) * ry * .865; c.fillStyle = q % 2 ? '#a8916a' : '#9a4a3a'; for (const [dx, dy, w] of [[-2, -6, 4], [-6, -2, 12], [-2, 2, 4]]) c.fillRect(Math.round(x + dx), Math.round(y + dy), w, 4); }
  for (let q = 0; q < 20; q++) { const a = q / 20 * TAU, x = x0 + Math.cos(a) * rx * .63, y = y0 + Math.sin(a) * ry * .63; c.fillStyle = q % 2 ? '#9c7434' : '#a8916a'; c.fillRect(Math.round(x - 6), Math.round(y - 3), 12, 3); c.fillRect(Math.round(x - 3), Math.round(y), 6, 3); }
  for (const s of [-1, 1]) for (let y = -45; y <= 45; y += 8) { c.fillStyle = '#a8916a'; const w = rx * Math.sqrt(1 - (y / ry) ** 2); c.fillRect(Math.round(x0 + s * w - (s < 0 ? 9 : -1)), Math.round(y0 + y), 9, 2); }
}
const LANTERNS = [[44, 48], [150, 58], [238, 46], [342, 58], [420, 44], [732, 44], [842, 58], [906, 46], [1000, 58], [1108, 48]];

Object.assign(Arena.prototype, {
  campStart(s) {
    this.inn ??= {j: Journey.fresh(), hero: s.players[0].tankId};
    this.sparks = []; this.petAt = null; this.campTime = this.campOut = 0; this.goalsAt = 1; this.jolt = {}; this.lens = this.stepOut = null; this.spotOn = 0;
  },
  inYard(p) { const q = C.YARD; return p.x > q.x - 14 && p.x < q.x + q.w + 14 && p.y > q.y - 16; },   // where you hit straw men
  campZoom(s) { return 1.5 * (this.reduced ? 1 : s?.tale?.look?.z || 1); },   // with TALL a pixel of a hero is two pixels of the picture
  // Choosing who to be: the hall with everybody in it, or one of them close up with room for the card
  // (beside them, or below on a phone held upright). The point in the middle and the width of the
  // view glide together, so on the way the picture shows nothing the two ends do not show.
  campFar(id) { return this.H <= this.W && C.JOBS[id].x + this.W / 2.25 * .7 > C.W; },   // too near the right wall: that card goes to the left
  campLens(dt) {
    const {pick} = this.inn, W = this.W, H = this.H, tall = H > W, p = C.JOBS[pick.on], mid = (v, view, size) => view >= size ? size / 2 : clamp(v, view / 2, size - view / 2);
    const z = p ? 2.25 : Math.max(W / C.W, H / C.H, Math.min(1, W / 944)), vw = W / z, vh = H / z;
    if (!p) {   // all eight fit in: there is nothing to drag
      const all = (v, view, from, to, size) => mid(view >= to - from ? (from + to) / 2 : v, view, size);
      pick.x = all(pick.x, vw, 150, 1106, C.W); pick.y = all(pick.y, vh, 204, 690, C.H);
    }
    const goal = p ? {u: 1 / z, x: mid(tall ? p.x : p.x + vw * (this.campFar(pick.on) ? -.2 : .2), vw, C.W), y: mid(p.y - vh * (tall ? .1 : .14), vh, C.H)} : {u: 1 / z, x: pick.x, y: pick.y};
    const v = this.lens ??= {...goal}, k = this.reduced ? 1 : 1 - Math.exp(-dt * 7);
    for (const q of ['u', 'x', 'y']) v[q] += (goal[q] - v[q]) * k;
    if (Math.abs(v.u - goal.u) < .002) v.u = goal.u;
    return v;
  },
  // The one you chose comes out of the corner, over whatever stands there.
  campLeave(x, y) { this.stepOut = {x, y, t: 0}; this.lens = null; this.campOut = 0; this.goalsAt = 1; },

  // ---- Flat on the floor ------------------------------------------------------------------------------
  campGround(s, t, dt, x, y, w, h) {
    const decor = this.inn.j.decor, key = decor.includes('tham') ? 'rug' : 'bare';
    if (this.hallKey !== key) { this.hall = paintHall(decor); this.hallKey = key; }
    this.campTime += dt; if (!this.inn.pick) this.campOut += dt;
    const c = this.ctx, right = this.camX + this.W / this.zoom, low = this.camY + this.H / this.zoom;
    c.fillStyle = '#0d0a1a';   // beside the hall: only behind the card
    if (right > C.W) c.fillRect(C.W, this.camY - 2, right - C.W + 4, low - this.camY + 4);
    if (low > C.H) c.fillRect(this.camX - 2, C.H, right - this.camX + 4, low - C.H + 4);
    c.drawImage(this.hall, x, y, w, h, x, y, w, h);
    this.campThing('rom', ...footOf('rom'), !this.inn.j.folk.includes('thu'));
    this.campPads(t, s.players[0]);
  },
  // The stones before the gate: one for everybody the job needs, lit when somebody stands there; dashed
  // ones for whoever else would like to come.
  campPads(t, p) {
    const c = this.ctx, {j, crew = []} = this.inn, q = Quests.get(j.quest), R = q && Quests.RANKS[q.rank], need = q ? R.need : 0;
    const show = Math.max(4, Math.min(C.PADS.length, crew.filter(o => !o.back).length + 2));
    C.PADS.slice(0, show).forEach(([x, y], k) => {
      const on = !!q && (k ? crew.some(o => o.pad === k && o.there && !o.back) : p?.alive && !this.inn.pick && Math.hypot(p.x - x, p.y + 14 - y) < 44), must = k < need, glow = on ? .34 + (this.reduced ? 0 : .08 * Math.sin(t * 4 + k)) : 0;
      c.fillStyle = 'rgba(10, 6, 20, .5)'; c.beginPath(); c.ellipse(x, y + 1, 23, 11, 0, 0, TAU); c.fill();
      c.fillStyle = on ? R.gate[0] : '#4a3850'; c.beginPath(); c.ellipse(x, y, 20, 9, 0, 0, TAU); c.fill();
      if (on) { c.globalAlpha = glow; c.fillStyle = R.gate[3]; c.beginPath(); c.ellipse(x, y, 17, 7, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
      const color = !q ? '#6b566e' : must || on ? R.color : '#8c7a92', n = 26, turn = must && !on && !this.reduced ? t * .7 : 0;
      c.fillStyle = color; for (let a = 0; a < n; a++) if (must || on || a % 4 < 2) { const u = turn + a / n * TAU; if (must && !on && a % 13 > 9) continue; c.fillRect(Math.round(x + Math.cos(u) * 21) - 2, Math.round(y + Math.sin(u) * 9.6) - 1, 4, 3); }
    });
  },
  // Somebody on the way to the gate, or standing there.
  campMate(q, t, meP, party) {
    const c = this.ctx, S = C.TALL, moving = !q.there || q.back, up = party ? Math.round(Math.abs(Math.sin(t * 7 + q.x)) * 8) : 0;
    c.save(); c.translate(Math.round(q.x), Math.round(q.y - up)); c.scale(S, S);
    window.HeroArt?.drawHeroSprite?.(c, q.id, {aimAngle: moving ? q.a : meP ? Math.atan2(meP.y + 16 - q.y, meP.x - q.x) : -Math.PI / 2, moveAngle: q.a, walk: t * 9, moving, frame: Math.floor(t * (moving ? 9 : 3)), recoil: 0, time: t, shield: 0, ringsHeld: 2, footX: 0, footY: 0, scale: 1, showShadow: !up});
    c.restore();
  },
  campThing(name, x, y, cold = false, jump = 0) {
    const a = thing(name, cold);
    if (a) this.ctx.drawImage(a.el, Math.round(x - a.ax), Math.round(y - a.ay - jump));
  },
  // Tongues of fire on a 3 px grid.
  campFlame(x, y, w, h, t, seed = 0) {
    const c = this.ctx, half = Math.floor(w / 6);
    if (FxArt.bed(c, x, y, w, h, this.reduced ? seed : t, seed)) return;
    for (const [k, color] of [[1, '#c7361f'], [.8, '#ff7a22'], [.56, '#ffc444'], [.3, '#fff3c0']]) {
      c.fillStyle = color;
      for (let q = -half; q <= half; q++) {
        const u = q / (half + .6), up = h * k * (1 - Math.abs(u) ** 1.5) * (.66 + .24 * Math.sin(t * 9 + q * 1.9 + seed) + .16 * Math.sin(t * 15.7 + q * 3.3 + seed * 2));
        if (Math.abs(u) > k + .18 || up < 2) continue;
        const tall = Math.max(3, Math.round(up / 3) * 3);
        c.fillRect(Math.round(x + q * 3 - 1), Math.round(y - tall), 3, tall);
      }
    }
  },

  // ---- Everything that stands, by its foot ---------------------------------------------------------------
  campActors(s, me, t, dt, inView) {
    const {j, spot, pick} = this.inn, c = this.ctx, list = [], home = id => j.folk.includes(id), now = this.campTime, party = this.inn.cheer > 0;
    if (party) this.inn.cheer -= dt;
    const ROOM = {bepnau: 'bep', quay: 'bep', sach: 'bep', loren: 'tho', de: 'tho', giavk: 'tho', chuong: 'thu', rao: 'thu'};
    for (let [name, x, y, , , o = {}] of C.THINGS) {
      if (name === 'ghe' && x === 82 && s.tale?.ban?.ghe) [x, y] = s.tale.ban.ghe;   // pulled up to the table
      if (o.flat || o.decor && !j.decor.includes(o.decor) || !inView(x, y - 40, 190)) continue;
      if (name === 'cumrua') list.push([y - 1, () => this.campKeeper(x, y, t)]);
      const cold = ROOM[name] && !home(ROOM[name]) && !(ROOM[name] === 'bep' && (s.tale?.ban || j.guild?.nhat));   // Bà Hai keeps the stove going herself since the two came in
      if (name === 'be') { list.push([y, () => this.campTrophy(o.boss, x, y, t)]); continue; }
      list.push([o.hung ? -1 : name === 'cua' ? 172 : y, () => {
        if (!o.hung && name !== 'cua' && name !== 'banle' && name !== 'cot' && name !== 'dautruong') { c.fillStyle = 'rgba(10, 6, 20, .34)'; const a = thing(name); if (a) c.fillRect(Math.round(x - a.ax + 4), Math.round(y - 5), a.el.width - 4, 9); }
        const beat = this.jolt[name] > 0 ? (this.jolt[name] -= dt) : 0;
        if (name === 'lan') this.campLion(x, y, t, party || beat > 0);
        else this.campThing(name, x, y, cold, beat ? Math.round(Math.abs(Math.sin(beat * 30)) * 3) : 0);
        if (name === 'lua') { this.campFlame(x, y - 6, 54, 50, t); this.campFlame(x - 13, y - 2, 26, 26, t, 4); this.campFlame(x + 14, y - 3, 26, 30, t, 9); }
        if (name === 'duoc') this.campFlame(x, y - 42, 24, 30, t, x);
        if (name === 'bepnau' && !cold) { this.campFlame(x - 2, y - 4, 30, 15, t, 3); this.campSteam(x - 2, y - 74, t); }
        if (name === 'loren' && !cold) this.campFlame(x - 5, y - 12, 42, 26, t, 7);
        if (name === 'cua') { const R = Quests.RANKS[Quests.get(j.quest)?.rank], have = 1 + (this.inn.crew || []).filter(q => q.there && !q.back).length; this.campPortal(x, y - 74, t, !!R, R?.gate, R ? Math.min(1, have / R.need) : 1); if (R && !pick && spot?.id !== 'cua') this.campCount(x, y - 36, have, R, t); }
        if (name === 'banle') { this.campDesk(x, y, t); }
        if (name === 'ban' && s.tale?.ban) this.campMeal(x, y, s.tale.ban, t);
        if (name === 'ke') this.campShelf(x, y, t);
        if (name === 'bang') this.campPosters(x, y);
        if (name === 'viec') this.campJobs(x, y);
        if (name === 'ca') this.campBubbles(x, y, t);
      }]);
    }
    // Somebody new comes in (wharf.js: S.don): everybody stops and looks. Whoever comes along with them has no corner here yet.
    const stare = !!s.tale, also = id => stare && (s.tale.folk.some(f => f.kind === id) || s.players[me].tankId === id);
    if (s.tale?.khien) { const [x, y] = s.tale.khien; list.push([y + 1, () => this.campShield(x, y)]); }
    if (j.guild?.nhat === 'so' && inView(...C.CHUTU, 90)) list.push([C.CHUTU[1] + 12, () => this.trekFolk({kind: 'chutu', x: C.CHUTU[0], y: C.CHUTU[1], a: 0, act: 'lam', t: 0, sheet: 'f'}, t, s.players[me])]);
    for (const f of s.tale?.folk || []) if (!f.hide) list.push([f.y + 12, () => this.trekFolk(f, t, s.players[me])]);
    // The people.
    for (const id of ['chu', 'bep', 'tho', 'thu', 'khach']) {
      if (stare && s.tale.folk.some(f => f.kind === id)) continue;   // up and about in the scene
      if (id !== 'chu' && (id === 'khach' ? !C.guest(j) : !home(id))) continue;
      const [x, y] = C.FOLK[id], meP = s.players[me];
      if (!inView(x, y, 90)) continue;
      list.push([y, () => {
        const top = this.drawFolk(id, x, y, t + x, party ? 'vui' : '', meP && meP.x < x - 6 && id !== 'tho') || 44;
        if (C.waiting(j, id) && !stare && !(this.inn.talk?.who === id)) this.campMark(x, y - top - 14, t);
      }]);
    }
    this.campGuests(j, t, list, inView, s.players[me]);
    if (home('tho') && Math.sin(t * TAU * .666 + C.FOLK.tho[0] * 4) > .96 && !this.reduced && this.sparks.length < 30) for (let k = 0; k < 3; k++) this.sparks.push({x: footOf('de')[0], y: footOf('de', 0, -44)[1], vx: -60 + Math.random() * 120, vy: -90 - Math.random() * 60, life: .5});
    // The heroes who are not out: each at work in a corner, until you walk up to one.
    const meP = s.players[me];
    for (const id of C.HEROES) {
      const p = C.JOBS[id];
      if (id === this.inn.hero || also(id) || !inView(p.x, p.y, 110) || this.inn.crew?.some(q => q.id === id)) continue;
      const on = pick ? pick.on === id || pick.hover === id : spot?.id === 'ban' && spot.hero === id;
      list.push([p.y, () => { if (pick) this.campRingOn(p, t, on, pick.on); this.campWorker(id, p, t, dt, stare ? meP : on && (pick ? {x: p.x, y: p.y + 40} : meP), party, pick?.on === id ? pick.since += dt : 0); }]);
    }
    for (const q of this.inn.crew || []) if (inView(q.x, q.y, 110)) list.push([q.y, () => { if (spot?.crew && spot.hero === q.id) this.campRingOn(q, t, true, true); this.campMate(q, t, meP, party); }]);
    s.players.forEach((p, i) => {
      if (!inView(p.x, p.y, 110)) return;
      if (i === me) { if (p.alive && !p.away && !pick) list.push([p.y + 17, () => { const [dx, dy] = this.campStep(p, dt); c.save(); c.translate(p.x + dx, p.y + 16 + dy); c.scale(C.TALL, C.TALL); c.translate(-p.x, -p.y - 16); this.tank(p, i, true, false, t, dt); c.restore(); }]); return; }
      const was = this.jolt['bu' + i] ?? p.hp;
      if (p.hp < was) this.jolt['hit' + i] = .18;
      this.jolt['bu' + i] = p.hp;
      list.push([p.y + 24, () => this.campDummy(p, i, t, dt)]);
    });
    this.campPets(s, me, t, dt, list, inView);
    list.sort((a, b) => a[0] - b[0]);
    for (const [, draw] of list) draw();
    if (j.decor.includes('den')) this.campLanterns(t, inView);
    this.campSparks(t, dt);
  },
  // How far the one you have just chosen still is from where you are: a hop out of the corner.
  campStep(p, dt) {
    const o = this.stepOut;
    if (!o) return [0, 0];
    const k = clamp((o.t += dt) / .42, 0, 1), left = 1 - k * k * (3 - 2 * k);
    if (k >= 1) this.stepOut = null;
    return [(o.x - p.x) * left, (o.y - p.y - 16) * left - Math.sin(k * Math.PI) * 30];
  },
  // Somebody you can tap: dashes going round the feet.
  campRingOn(p, t, on, any) {
    if (any && !on) return;
    const c = this.ctx, turn = this.reduced ? 0 : t * (on ? 1.1 : .5), rx = on ? 27 : 23, ry = on ? 11 : 9;
    for (const [color, d] of [[INK, 1], [on ? '#fff3b8' : 'rgba(255, 207, 64, .78)', 0]]) { c.fillStyle = color; for (let k = 0; k < 28; k++) if (k % 4 < 2 || on && k % 4 < 3) { const a = turn + k / 28 * TAU; c.fillRect(Math.round(p.x + Math.cos(a) * rx) - 2 - d, Math.round(p.y - 1 + Math.sin(a) * ry) - 1 - d, 4 + d * 2, 2 + d * 2); } }
  },
  // One hero at work. seen: you, when you stand there: the work waits and the hero looks at you.
  // since: for the one being looked at before the choice, how long already: a hop, and now and then
  // what those hands can do.
  campWorker(id, p, t, dt, seen, party, since = 0) {
    const c = this.ctx, {x, y} = p, S = C.TALL, H = window.HeroArt, still = {aimAngle: Math.PI / 2, walk: 0, moving: false, frame: 0, recoil: 0, time: t, shield: 0, ringsHeld: 2, footX: 0, footY: 0, scale: 1};
    const draw = (o = {}, up = 0) => { c.save(); c.translate(x, Math.round(y - up)); c.scale(S, S); H?.drawHeroSprite?.(c, id, {...still, showShadow: !up, ...o}); c.restore(); };
    const loop = (secs, off = 0) => ((t + off) % secs) / secs;
    if (party) { draw({}, Math.round(Math.abs(Math.sin(t * 7 + x)) * 8)); if (id === 'puppeteer') this.campPuppet(x, y, t, true, false); return; }
    const rise = id === 'green' ? 20 : 0;   // up from the settle, or its back hides her
    const show = since > 1.3 ? (since - 1.3) % 4.6 : -1, busy = show >= 0 && show < 3;
    if (busy && (id === 'red' || id === 'green')) { const shot = show < 2.4 ? show % .6 : 1, a = show < 1.2 ? 0 : Math.PI; draw({aimAngle: a, recoil: shot < .16 ? 1 - shot / .16 : 0}, rise); return; }
    if (busy && id === 'knight') { draw({guarding: true, guardFull: show > 1.6}); return; }
    if (seen && !busy) { draw({aimAngle: Math.atan2(seen.y + 16 - y, seen.x - x)}, rise + (since > 0 && since < .34 ? Math.round(Math.sin(since / .34 * Math.PI) * 14) : 0)); if (id === 'puppeteer') this.campPuppet(x, y, t, false, false); if (id === 'engineer') this.campDrone(x, y, t, 0); return; }
    switch (id) {
      case 'knight': {   // on guard: looks left and right, now and then lifts the shield
        const k = loop(9);
        draw(k > .8 ? {guarding: true, guardFull: k > .93} : {aimAngle: Math.PI / 2 + (k > .3 && k < .42 ? .8 : k > .5 && k < .62 ? -.8 : 0)}); break;
      }
      case 'red': {      // wipes the gun, then looks along the barrel
        const k = loop(6.4);
        draw(k > .62 ? {aimAngle: 0, recoil: .2} : k > .4 ? {aimAngle: .8} : {});
        if (k < .4 && !this.reduced) { const q = Math.sin(t * 13) * 5; c.fillStyle = '#e8ecf6'; c.fillRect(Math.round(x + 2 + q), y - 25, 8, 5); c.fillStyle = '#aab4c8'; c.fillRect(Math.round(x + 2 + q), y - 21, 8, 1); }
        break;
      }
      case 'green': {    // on the settle, back to us; turns her head
        const k = loop(8);
        draw({aimAngle: k > .55 && k < .7 ? -Math.PI / 4 : k > .8 ? -Math.PI * .75 : -Math.PI / 2, showShadow: false}, 7); break;
      }
      case 'chakram': {  // one ring up, catch it, then the other
        const k = loop(1.5), out = k > .16 && k < .84, u = clamp((k - .16) / .68, 0, 1), side = Math.floor(t / 1.5) % 2 ? 1 : -1;
        draw({ringsHeld: out ? 1 : 2, ringThrow: k < .16 ? .1 + k * 3 : 0, aimAngle: side > 0 ? .8 : Math.PI * .75});
        if (out) this.campRing(x + side * (12 - 4 * Math.sin(u * Math.PI)), y - 34 - Math.sin(u * Math.PI) * 58, t);
        break;
      }
      case 'hunter': {   // whittles, fits the head, ties the ribbon, holds it up
        const k = loop(6);
        draw({reloading: true, reloadProgress: k < .5 ? .1 : k < .7 ? .3 : k < .85 ? .6 : .9});
        if (k < .5 && !this.reduced && Math.random() < dt * 9 && this.sparks.length < 40) this.sparks.push({x: x + 6 + Math.random() * 8, y: y - 26, vx: -30 + Math.random() * 90, vy: -50 - Math.random() * 40, life: .55, color: '#e6c98a'});
        break;
      }
      case 'blade': {    // left, right, round, and a breath
        const k = (t % 3.4), cut = [[.3, .26, 'front'], [.75, .26, 'back'], [1.3, .42, 'spin']].find(([a, d]) => k >= a && k < a + d), u = cut ? (k - cut[0]) / cut[1] : 0;
        draw(cut ? {aimAngle: 0, swing: Math.max(.02, u), cutHand: cut[2]} : {aimAngle: k > 2.4 ? .8 : 0});
        if (cut) this.cut(x + 4, y - 24, 0, 1 - u, {r: 46, thick: 10, half: cut[2] === 'spin' ? 1.6 : 1.05, hand: cut[2] === 'back' ? -1 : 1, turn: cut[2] === 'spin' ? 1 : 0, tone: 'thep', star: false, wind: false});
        if (cut && u > .2 && u < .5) { this.jolt.cocgo = .14; if (!this.reduced && Math.random() < dt * 26) this.sparks.push({x: x + 48, y: y - 34 + Math.random() * 16, vx: 20 + Math.random() * 70, vy: -60 - Math.random() * 40, life: .5, color: '#c9955f'}); }
        break;
      }
      case 'engineer': { // new core in, then a trial flight over the bench
        const k = loop(9), fly = clamp(Math.min((k - .5) * 12, (1 - k) * 12), 0, 1);
        draw(k > .5 ? {piloting: true} : {reloading: true, reloadProgress: loop(1.7)});
        if (k < .5 && !this.reduced && Math.random() < dt * 5 && this.sparks.length < 40) for (let q = 0; q < 3; q++) this.sparks.push({x: x + 2, y: y - 4, vx: -60 + Math.random() * 120, vy: -70 - Math.random() * 50, life: .35, color: q ? '#8fe6ff' : '#ffffff'});
        this.campDrone(x, y, t, fly); break;
      }
      case 'puppeteer': draw({controlling: true, aimAngle: .3}); this.campPuppet(x, y, t, false, true); break;
      default: draw();
    }
  },
  // The puppet on its little stage, on four strings from the hand of the puppeteer.
  campPuppet(x, y, t, party, plays) {
    const c = this.ctx, [sx, sy] = footOf('sankhau', 0, -24), k = plays || party ? t : 0, px = Math.round(sx + Math.sin(k * 1.1) * 22), hop = plays || party ? Math.round(Math.abs(Math.sin(k * 4.4)) * 7) : 0;
    c.save(); c.beginPath(); c.rect(sx - 46, sy - 74, 92, 80); c.clip();
    window.HeroArt?.drawPuppet?.(c, 'roi-su', {aimAngle: Math.cos(k * 1.1) > 0 ? .6 : Math.PI - .6, strike: (plays || party) && Math.sin(k * 2.2) > .72, footX: px, footY: sy, lift: hop + 2});
    c.restore();
    if (!plays) return;
    c.strokeStyle = 'rgba(255, 233, 170, .5)'; c.lineWidth = 1; c.beginPath();
    for (const q of [-9, 0, 9]) { c.moveTo(x + 15, y - 34); c.quadraticCurveTo((x + px) / 2 + 10, y - 104, px + q, sy - 34 - hop); }
    c.stroke();
  },
  // Her drone: beside her, or on a trial round over the bench.
  campDrone(x, y, t, fly) {
    const c = this.ctx, ss = window.SpriteSheets, q = ss?.manifest?.characters?.['ky-su-drone']?.drone;
    if (!q || !ss.ready(q.file) || !fly) return;
    const dx = x + Math.sin(t * 1.7) * 44 * fly, dy = y - 24 - 46 * fly - Math.sin(t * 3.4) * 6;
    c.fillStyle = 'rgba(10, 6, 20, .26)'; c.fillRect(Math.round(dx - 9), y + 10, 18, 4);
    c.drawImage(ss.images[q.file], (Math.floor(t * 14) & 3) * q.cellW, 0, q.cellW, q.cellH, Math.round(dx - q.cellW * C.TALL / 2), Math.round(dy - q.cellH * C.TALL / 2), q.cellW * C.TALL, q.cellH * C.TALL);
  },
  campRing(x, y, t) {
    const c = this.ctx, ss = window.SpriteSheets, q = ss?.manifest?.characters?.['vong-dao']?.ring;
    if (q && ss.ready(q.file)) c.drawImage(ss.images[q.file], (Math.floor(t * 18) & 3) * q.cellW, 0, q.cellW, q.cellH, Math.round(x - q.cellW * C.TALL / 2), Math.round(y - q.cellH * C.TALL / 2), q.cellW * C.TALL, q.cellH * C.TALL);
  },
  // Straw men: down for two seconds, then somebody has put them up again.
  campDummy(p, i, t, dt) {
    const c = this.ctx, hit = this.jolt['hit' + i] > 0 ? (this.jolt['hit' + i] -= dt) : 0, x = Math.round(p.x + (hit ? Math.sin(hit * 90) * 4 : 0)), y = Math.round(p.y + 22);
    if (!p.alive) { c.save(); c.translate(x, y); c.rotate(-1.35); this.campThing('bunhindau', 0, 0); c.restore(); return; }
    c.fillStyle = 'rgba(10, 6, 20, .34)'; c.beginPath(); c.ellipse(x, y, 20, 6, 0, 0, TAU); c.fill();
    this.campThing(p.hp < p.maxHp * .5 || hit ? 'bunhindau' : 'bunhin', x, y);
    if (p.hp < p.maxHp || (p.armor || 0) < (p.maxArmor || 0)) {
      const full = p.maxHp + (p.maxArmor || 0), k = clamp((p.hp + (p.armor || 0)) / full, 0, 1);
      c.fillStyle = INK; c.fillRect(x - 23, y - 78, 46, 7); c.fillStyle = '#4a2734'; c.fillRect(x - 22, y - 77, 44, 5); c.fillStyle = k > .5 ? '#5fd35a' : k > .25 ? '#ffc444' : '#ff5a4a'; c.fillRect(x - 22, y - 77, Math.round(44 * k), 5);
    }
  },
  // The pedestals: the boss once it has been beaten, its shape in stone once it has been met.
  campTrophy(kind, x, y, t) {
    const c = this.ctx, met = this.inn.j.met[kind], won = met?.won > 0, isNew = this.inn.fresh?.includes(kind);
    c.fillStyle = 'rgba(8, 6, 18, .4)'; c.fillRect(x - 34, y - 4, 70, 9);
    this.campThing('be', x, y);
    if (!met) return;
    const a = statue(kind, !won), drop = isNew ? Math.max(0, 1 - this.campTime * 1.6) : 0;
    if (isNew && !drop) { c.save(); c.globalAlpha = .16 + .08 * Math.sin(t * 4); c.fillStyle = '#ffe9a0'; for (let q = 0; q < 8; q++) { c.save(); c.translate(x, y - 66); c.rotate(t * .4 + q * TAU / 8); c.fillRect(-4, 0, 8, 70); c.restore(); } c.restore(); }
    if (a) { c.globalAlpha = won ? 1 : .8; c.drawImage(a.el, Math.round(x - a.ax), Math.round(y - 38 - a.ay - drop * drop * 220)); c.globalAlpha = 1; }
    for (let q = 1; q < 5; q++) { const on = met.bits >> q & 1; c.fillStyle = on ? '#fff0a0' : '#5a3c1e'; c.fillRect(x - 11 + (q - 1) * 6, y - 18, 4, 4); if (on) { c.fillStyle = '#ffffff'; c.fillRect(x - 11 + (q - 1) * 6, y - 18, 2, 2); } }
    if (isNew) this.outlined('MỚI!', x, y - 118 + Math.sin(t * 5) * 3, '#ffe27a', 13);
  },
  // A red stroke through the face of a boss that has been beaten.
  campPosters(x, y) {
    const c = this.ctx, j = this.inn.j;
    Journey.BOSSES.forEach((id, k) => {
      if (!j.met[id]?.won) return;
      const px = Math.round(x - 57 + [12, 43, 74, 13, 44, 76][k]), py = Math.round(y - 94 + [21, 19, 22, 48, 47, 48][k]);
      c.fillStyle = '#c4322e'; for (let q = 0; q < 17; q++) { c.fillRect(px + 4 + q, py + 5 + q, 3, 2); c.fillRect(px + 20 - q, py + 5 + q, 3, 2); }
    });
  },
  campJobs(x, y) {
    const c = this.ctx;
    this.inn.j.goals.forEach((g, k) => { const px = x - 42 + [8, 32, 56][k], w = 20, f = g.n / Journey.GOALS[g.k].need; c.fillStyle = '#5a4630'; c.fillRect(px + 2, y - 48, w - 4, 4); c.fillStyle = '#4f9a48'; c.fillRect(px + 2, y - 48, Math.round((w - 4) * f), 4); });
  },
  campKeeper(x, y, t) {
    const art = sheetOf('rua'), c = this.ctx;
    if (!art) return;
    const {cellW, cellH, anchor} = art.info, col = Math.floor(t * 2.2) % 6;
    c.save(); c.translate(x + 26, y - 26); c.scale(-1, 1); c.drawImage(art.img, col * cellW, art.row * cellH, cellW, cellH, -anchor[0], -anchor[1], cellW, cellH); c.restore();
  },
  campLion(x, y, t, dance) {
    const c = this.ctx, a = thing('lan');
    if (!a) return;
    c.fillStyle = 'rgba(10, 6, 20, .34)'; c.fillRect(x - 32, y - 5, 64, 9);
    c.save(); c.translate(Math.round(x + (dance ? Math.sin(t * 6) * 12 : 0)), Math.round(y - 8 - (dance ? Math.abs(Math.sin(t * 9)) * 16 : 0))); c.rotate(dance ? Math.round(Math.sin(t * 6) * 4) / 18 : 0);
    c.drawImage(a.el, -a.ax, -a.ay); c.restore();
  },
  campBubbles(x, y, t) {
    const c = this.ctx;
    for (let k = 0; k < 6; k++) { const q = (t * .35 + k * .19) % 1; c.fillStyle = 'rgba(222, 246, 255, ' + (.8 - q * .5) + ')'; c.fillRect(Math.round(x - 24 + k * 9 + Math.sin(t * 3 + k) * 2), Math.round(y - 26 - q * 30), 2, 2); }
  },
  campSteam(x, y, t) {
    const c = this.ctx;
    for (let k = 0; k < 5; k++) { const q = (t * .28 + k / 5) % 1, r = 4 + q * 9; c.fillStyle = 'rgba(240, 232, 226, ' + (.34 * (1 - q)).toFixed(2) + ')'; const a = Math.round(x - 14 + k * 7 + Math.sin(t * 1.3 + k * 2) * 5), b = Math.round(y - q * 46); c.fillRect(a - r, b - r / 2, r * 2, r); c.fillRect(a - r / 2, b - r, r, r * 2); }
  },
  campLanterns(t, inView) {
    const c = this.ctx;
    c.strokeStyle = '#3a231c'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 26);
    for (const [k, [x, y]] of LANTERNS.entries()) { if (k === 5) c.moveTo(C.DOOR + 122, 26); c.quadraticCurveTo(x - 30, y - 14, x, y - 16); if (k === 4) c.quadraticCurveTo(x + 24, 34, C.DOOR - 122, 26); }
    c.stroke();
    for (const [k, [x, y]] of LANTERNS.entries()) {
      if (!inView(x, y, 60)) continue;
      const a = thing('den'), sway = Math.sin(t * 1.1 + k * 1.7) * .09;
      if (a) { c.save(); c.translate(x, y - 16); c.rotate(sway); c.drawImage(a.el, -a.ax, 0); c.restore(); }
    }
  },
  campSparks(t, dt) {
    const c = this.ctx, {x, y} = C.FIRE;
    if (!this.reduced) for (let k = 0; k < 9; k++) { const q = (t * .42 + k * .137) % 1; c.fillStyle = q < .5 ? '#ffd15a' : '#ff7a22'; c.globalAlpha = 1 - q; c.fillRect(Math.round(x - 26 + noise(k) * 52 + Math.sin(t * 2 + k * 2) * 12 * q), Math.round(y - 26 - q * 96), 2, 2); }
    c.globalAlpha = 1;
    this.sparks = this.sparks.filter(p => (p.life -= dt) > 0);
    for (const p of this.sparks) { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.fillStyle = p.color || (p.life > .3 ? '#fff3c0' : '#ff9a34'); c.fillRect(Math.round(p.x), Math.round(p.y), p.color ? 3 : 2, 2); }
  },
  // Something new to hear here.
  campMark(x, y, t) {
    const c = this.ctx, b = Math.round(Math.abs(Math.sin(t * 3)) * 5), q = Math.round(y - b);
    c.fillStyle = INK; c.fillRect(x - 5, q - 16, 10, 20); c.fillStyle = '#ffd84a'; c.fillRect(x - 3, q - 14, 6, 10); c.fillRect(x - 3, q - 2, 6, 4); c.fillStyle = '#fff6c8'; c.fillRect(x - 3, q - 14, 2, 10);
  },

  // ---- Pets: yours behind you, the others at home --------------------------------------------------------
  campPets(s, me, t, dt, list, inView) {
    const {j} = this.inn, p = s.players[me];
    if (j.pet && p?.alive) this.petFollow(this.inn.pick ? {x: C.START[0] + 40, y: C.START[1] + 20} : p, j.pet, t, dt, list);   // it waits by the fire until you are somebody
    if (!j.folk.includes('thu')) return;
    j.pets.filter(id => id !== j.pet).forEach((id, k) => {
      const leg = 3.4 + k * .7, n = Math.floor(t / leg + k * .37), q = (t / leg + k * .37) % 1, at = m => [C.PEN.x0 + noise(m * 3 + k * 50) * (C.PEN.x1 - C.PEN.x0), C.PEN.y0 + 20 + noise(m * 5 + k * 90 + 7) * (C.PEN.y1 - C.PEN.y0 - 20)];
      const [ax, ay] = at(n), [bx, by] = at(n + 1), u = clamp(q / .5, 0, 1), x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
      if (inView(x, y, 40)) list.push([y, () => this.drawPet(id, x, y, t + k, u < 1 ? 'run' : noise(n + k) < .5 ? 'sit' : 'idle', bx < ax)]);
    });
  },
  // Trots after its owner, sits down when nothing happens. Used in the dungeon too.
  petFollow(p, id, t, dt, list, key = 0) {
    const all = this.petsAt ??= {}, a = all[key] ??= {x: p.x - 40, y: p.y + 12, rest: 0, left: false}, dx = p.x - a.x, dy = p.y + 14 - a.y, d = Math.hypot(dx, dy);
    if (d > 420) { a.x = p.x - 34; a.y = p.y + 14; }
    const go = d > (a.run ? 40 : 62), v = go ? Math.min(d - 34, (170 + d * 1.6) * dt) : 0;
    a.run = go; a.rest = go ? 0 : a.rest + dt;
    if (go) { a.x += dx / d * v; a.y += dy / d * v; if (Math.abs(dx) > 6) a.left = dx < 0; }
    list.push([a.y, () => this.drawPet(id, a.x, a.y, t, go ? 'run' : a.rest > 3 ? 'sit' : 'idle', a.left)]);
  },
  drawPet(id, x, y, t, pose, left) {
    const sheet = loaded('thu'), row = sheet?.info.rowOrder.indexOf(id) ?? -1, c = this.ctx;
    if (row < 0) return;
    const {cellW, cellH, anchor} = sheet.info, col = this.inn?.cheer > 0 ? 7 : pose === 'run' ? 2 + Math.floor(t * 9) % 4 : pose === 'sit' ? 6 : Math.floor(t * 1.8) % 2;
    c.fillStyle = 'rgba(10, 6, 20, .32)'; c.beginPath(); c.ellipse(Math.round(x), Math.round(y), 12, 4, 0, 0, TAU); c.fill();
    c.save(); c.translate(Math.round(x), Math.round(y)); if (left) c.scale(-1, 1);
    c.drawImage(sheet.img, col * cellW, row * cellH, cellW, cellH, -anchor[0], -anchor[1], cellW, cellH); c.restore();
  },

  // ---- Evening: dark at the edges, warm where something burns ---------------------------------------------
  campLight(s, target, Z, camX, camY, t) {
    const c = this.ctx, w = Math.round(this.W / 4), h = Math.round(this.H / 4), k = w / this.W, el = this.dark ??= Object.assign(document.createElement('canvas'), {width: w, height: h}), d = el.getContext('2d'), j = this.inn.j, home = id => j.folk.includes(id);
    d.globalCompositeOperation = 'copy'; d.fillStyle = 'rgba(17, 10, 44, .66)'; d.fillRect(0, 0, w, h);
    d.globalCompositeOperation = 'destination-out';
    const {x: fx, y: fy} = C.FIRE, T = C.TROPHIES, Y = C.YARD, at = (name, dy, r, a) => [...footOf(name, 0, dy), r, a];
    const lamps = [[fx, fy - 10, 370, 1], [C.DOOR - 140, 182, 180, .8], [C.DOOR + 140, 182, 180, .8], at('bang', -50, 130, .5), at('viec', -50, 120, .5), at('cumrua', -60, 190, .85), at('dautruong', -60, 160, .7), at('sankhau', -46, 150, .8), at('banmay', -40, 130, .6), [Y.x + Y.w / 2, Y.y + 40, 210, .55], [T.x + T.w / 2, T.y + 90, 190, .6]];
    if (home('bep') || s.tale?.ban || j.guild?.nhat) lamps.push(at('bepnau', -10, 280, .95), at('ban', -30, 170, .6));
    if (home('tho')) lamps.push(at('loren', -16, 270, .95), at('giavk', 40, 160, .5));
    if (home('thu')) lamps.push([C.PEN.x0 + 90, C.PEN.y0 + 40, 210, .8]);
    if (j.decor.includes('den')) for (const [x, y] of LANTERNS) lamps.push([x, y, 130, .55]);
    const {pick} = this.inn, face = C.JOBS[pick?.on], dim = this.spotOn = clamp((this.spotOn || 0) + (face ? 1 : -1) * (this.lastDt || 0) * 4, 0, 1);
    for (const l of lamps) l[3] *= 1 - .55 * dim;
    for (const [x, y, r, a] of lamps) this.lampAdd?.(x, y, r, a);   // for the people who stand near them (lamp-art.js)
    if (face) lamps.push([face.x, face.y - 26, 130, 1]);
    else if (target && !pick) lamps.push([target.x, target.y, 150, .5]);
    const place = (x, y, r) => [(x - camX) * Z * k, (y - camY) * Z * k, r * Z * k];
    lamps.forEach(([x, y, r, a], n) => {
      const flick = n < 3 && !this.reduced ? 1 + .035 * Math.sin(t * 11 + n) + .025 * Math.sin(t * 17.3 + n * 2) : 1, [px, py, pr] = place(x, y, r * flick);
      if (px < -pr || py < -pr || px > w + pr || py > h + pr) return;
      const g = d.createRadialGradient(px, py, pr * .1, px, py, pr);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(.55, 'rgba(0,0,0,' + a * .58 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; d.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    });
    c.imageSmoothingEnabled = true; c.drawImage(el, 0, 0, this.W, this.H);
    // The glow itself, over everything.
    c.save(); c.globalCompositeOperation = 'lighter';
    const glow = once('glow', () => canvas(64, 64, q => { const g = q.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255, 150, 60, .55)'); g.addColorStop(.5, 'rgba(255, 110, 40, .18)'); g.addColorStop(1, 'rgba(255, 90, 30, 0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); }));
    const warm = [[fx, fy - 20, 180, .5], [C.DOOR - 140, 172, 90, .55], [C.DOOR + 140, 172, 90, .55]];
    if (home('bep')) warm.push(at('bepnau', -4, 80, .5));
    if (home('tho')) warm.push(at('loren', -16, 110, .6));
    if (j.decor.includes('den')) for (const [x, y] of LANTERNS) warm.push([x, y, 58, .5]);
    warm.forEach(([x, y, r, a], n) => { const f = this.reduced ? 1 : 1 + .06 * Math.sin(t * 12 + n * 3), px = (x - camX) * Z, py = (y - camY) * Z, pr = r * Z * f; if (px < -pr || py < -pr || px > this.W + pr || py > this.H + pr) return; c.globalAlpha = a * (1 - .5 * dim); c.drawImage(glow, px - pr, py - pr, pr * 2, pr * 2); });
    c.restore(); c.imageSmoothingEnabled = false;
  },

  // ---- Words: what you can do here, who says what, what you are working on --------------------------------
  campHud(s, me, t, dt, Z, camX, camY) {
    const c = this.ctx, {j, spot, talk, touch} = this.inn, K = this.ui, W = this.hudW, H = this.hudH, at = (x, y) => [Math.round((x - camX) * Z / K), Math.round((y - camY) * Z / K)];
    c.save(); c.scale(K, K);
    if (this.inn.pick) { this.campNames(at, t); c.restore(); return; }
    // The list of jobs: when you come in and at the way down. After that the hall is there to be seen.
    this.goalsAt = clamp((this.goalsAt ?? 1) + (this.campOut < 9 && spot?.id !== 'viec' || spot?.id === 'cua' ? dt : -dt) * 4, 0, 1);
    if (!this.pad && this.goalsAt > .04 && (!s.tale || s.tale.nhat)) { c.save(); c.globalAlpha = this.goalsAt; this.campGoals(j); c.restore(); }
    if (spot) {
      // Things have their name above them, people below your own feet: a face is never covered.
      const hero = spot.id === 'ban' ? spot.hero : '', p = s.players[me], person = hero || C.FOLK[spot.id] || s.tale, [x, y] = person ? at(p.x, p.y + 30) : at(spot.x, spot.y - ({cua: 150, bang: 150, viec: 118, rua: 118, dau: 116, be: 120}[spot.id] || 82)), name = hero ? Journey.heroName?.(hero) || hero : spot.name;
      const rank = hero ? Journey.rank(j, hero).name + ' · ' + C.JOBS[hero].job : '', line = (touch ? '' : '[E] ') + spot.act, wide = this.campWidth(name, 15), w = Math.max(wide, this.campWidth(line, 12), this.campWidth(rank, 11)) + 22, h = hero ? 54 : 40, x0 = clamp(Math.round(x - w / 2), 6, W - 6 - w), y0 = clamp(person ? y : y - h, 8, H - h - 6);
      c.fillStyle = 'rgba(20, 16, 29, .84)'; c.fillRect(x0, y0, w, h); c.fillStyle = '#ffcf40'; c.fillRect(x0, y0, w, 2);
      this.outlined(name, x0 + w / 2, y0 + 18, '#fff0c8', 15);
      if (hero) this.outlined(rank, x0 + w / 2, y0 + 32, '#9be1ff', 11);
      this.outlined(line, x0 + w / 2, y0 + h - 7, '#ffd84a', 12);
    }
    if (talk) {
      const [fx, fy] = talk.at || C.FOLK[talk.who] || (talk.who === 'rua' ? C.KEEPER : C.START), [x, y] = at(fx, fy - 66), lines = this.campWrap(talk.text, 250, 13), w = Math.max(...lines.map(l => this.campWidth(l, 13))) + 26, h = lines.length * 17 + 16, beside = y - h - 12 < 4 && y > -40 && x > -20 && x < W + 20, x0 = beside ? x + 34 + w < W - 8 ? Math.round(x + 34) : Math.max(8, Math.round(x - 34 - w)) : clamp(Math.round(x - w / 2), 8, W - 8 - w), y0 = clamp(beside ? y + 6 : y - h - 12, 10, H - h - 20);
      c.fillStyle = INK; c.fillRect(x0 - 3, y0, w + 6, h); c.fillRect(x0, y0 - 3, w, h + 6);
      c.fillStyle = '#fff6df'; c.fillRect(x0, y0, w, h); c.fillStyle = '#e8d3a4'; c.fillRect(x0, y0 + h - 3, w, 3);
      const tail = clamp(x, x0 + 14, x0 + w - 14); if (!beside) { c.fillStyle = INK; c.fillRect(tail - 7, y0 + h, 14, 5); c.fillRect(tail - 4, y0 + h + 5, 8, 4); c.fillStyle = '#fff6df'; c.fillRect(tail - 4, y0 + h - 1, 8, 4); c.fillRect(tail - 2, y0 + h + 3, 4, 3); }
      c.font = '700 13px VN, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#3a2430';
      lines.forEach((l, k) => c.fillText(l, x0 + 13, y0 + 21 + k * 17));
    }
    c.restore();
  },
  // Who is who, while you choose. The one you were last time has an arrow.
  campNames(at, t) {
    const {pick} = this.inn, c = this.ctx;
    if (pick.on) return;
    for (const id of C.HEROES) {
      const p = C.JOBS[id], over = pick.hover === id, last = pick.last === id, name = Journey.heroName?.(id) || id, half = this.campWidth(name, over ? 14 : 12) / 2 + 5, [x0, y] = at(p.x, p.y - 66);
      if (x0 < -half || x0 > this.hudW + half) continue;
      const x = Math.round(clamp(x0, half, this.hudW - half));
      this.outlined(name, x, y, over ? '#ffffff' : last ? '#ffd84a' : '#f0e2c0', over ? 14 : 12);
      if (!last) continue;
      const b = this.reduced ? 0 : Math.round(Math.abs(Math.sin(t * 3)) * 4);
      for (const [color, g] of [[INK, 2], ['#ffd84a', 0]]) { c.fillStyle = color; for (let r = 0; r < 4; r++) c.fillRect(x - 8 + r * 2 - g, y - 27 - b + r * 3 - g, 16 - r * 4 + g * 2, 3 + g * 2); }
    }
  },
  campWidth(text, size) { this.ctx.font = '900 ' + size + 'px VN, sans-serif'; return this.ctx.measureText(text).width; },
  campWrap(text, wide, size) {
    return once('wrap ' + wide + text, () => { const out = ['']; for (const word of text.split(' ')) { const next = (out.at(-1) + ' ' + word).trim(); if (this.campWidth(next, size) > wide && out.at(-1)) out.push(word); else out[out.length - 1] = next; } return out; });
  },
  campGoals(j) {
    const q = Quests.get(j.quest), nhat = Quests.diary(j.guild), c = this.ctx, w = 236, x = this.hudW - w - 12, y = 12;
    // The diary, under the job one has taken.
    if (nhat.length) { const Y = y + (q ? 84 : 0), h = 26 + nhat.length * 16; c.fillStyle = 'rgba(20, 16, 29, .78)'; c.fillRect(x, Y, w, h); c.fillStyle = '#e4bf7c'; c.fillRect(x, Y, w, 3); this.outlined('NHẬT KÝ', x + 10, Y + 18, '#e4bf7c', 11, 'left'); nhat.forEach((l, k) => { c.fillStyle = '#e4bf7c'; c.fillRect(x + 10, Y + 27 + k * 16, 5, 5); this.outlined(l, x + 21, Y + 34 + k * 16, '#f6eccb', 12, 'left'); }); }
    if (!q) return; const R = Quests.RANKS[q.rank];
    const have = 1 + (this.inn.crew || []).filter(o => !o.back).length, ok = have >= R.need;
    c.fillStyle = 'rgba(20, 16, 29, .78)'; c.fillRect(x, y, w, 76); c.fillStyle = R.color; c.fillRect(x, y, w, 3);
    this.outlined('ĐANG NHẬN · ' + R.name.toUpperCase(), x + 10, y + 18, R.color, 11, 'left');
    this.outlined(q.title, x + 10, y + 36, '#f6eccb', 13, 'left'); this.outlined(q.type + ' · ' + q.time, x + 10, y + 51, '#cfe0ff', 11, 'left');
    this.outlined(ok ? 'Người đi: ' + have + ' · đủ rồi, ra cổng thôi' : 'Người đi: ' + have + '/' + R.need + ' · rủ thêm người trong Hội', x + 10, y + 68, ok ? '#8dffb0' : '#ffd84a', 11, 'left');
  },
  // Over the arch: how many are here and how many it takes, a little head for each.
  campCount(x, y, have, R, t) {
    const c = this.ctx, n = Math.max(R.need, have), step = 19, w = n * step + 14, x0 = Math.round(x - w / 2), ok = have >= R.need, b = (color, a, d, W, H) => { c.fillStyle = color; c.fillRect(x0 + a, y + d, W, H); };
    b(INK, -3, -3, w + 6, 29); b(ok ? R.gate[0] : '#241c36', 0, 0, w, 23); b(R.color, 0, 0, w, 2);
    for (let k = 0; k < n; k++) { const on = k < have, X = 7 + k * step + 5, col = on ? R.gate[3] : '#57496c', up = !on && !this.reduced && Math.floor(t * 2.4) % 2 && k === have ? 1 : 0; b(INK, X - 1, 4 - up, 11, 10); b(col, X, 5 - up, 9, 8); b(INK, X - 4, 13 - up, 17, 8); b(col, X - 3, 14 - up, 15, 6); if (on) b('#ffffff', X + 1, 6, 3, 2); }
  },
  // The desk of Cô Mận: ledger, bell, ink, a lamp; the pieces of the purple letter you have found so far.
  campDesk(x, y, t) {
    const c = this.ctx, b = (color, a, d, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x + a), Math.round(y + d), w, h); }, j = this.inn.j, G = j.guild || {};
    b('rgba(10, 6, 20, .36)', -60, -4, 126, 9); b(INK, -64, -50, 128, 50);
    b('#8a5a34', -62, -48, 124, 17); b('#a8713f', -62, -48, 124, 3); b('#c48a50', -62, -48, 124, 1); b('#6b4227', -62, -33, 124, 3);
    b('#5a3520', -62, -30, 124, 28); for (let k = 0; k < 4; k++) { b('#72452a', -58 + k * 30, -27, 26, 21); b('#8a5836', -58 + k * 30, -27, 26, 2); b('#45291b', -58 + k * 30, -8, 26, 2); }
    b(INK, -35, -26, 70, 17); b('#e8d3a4', -33, -24, 66, 13); b('#fff6df', -33, -24, 66, 2); c.font = '900 10px VN, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#7c2038'; c.fillText('TIẾP TÂN', x, y - 13.5); c.textAlign = 'left';
    b(INK, -28, -51, 40, 15); b('#fff6df', -26, -49, 18, 11); b('#efe0bb', -7, -49, 17, 11); b('#a3845c', -8, -49, 1, 11); for (let k = 0; k < 3; k++) { b('#9a7a5a', -23, -46 + k * 3, 12, 1); b('#9a7a5a', -4, -46 + k * 3, 10, 1); }
    const ring = this.inn.talk?.who === 'man' ? Math.round(Math.sin(t * 40)) : 0; b(INK, 21 + ring, -56, 16, 11); b('#dda83b', 23 + ring, -54, 12, 7); b('#ffe27a', 24 + ring, -53, 4, 3); b(INK, 27 + ring, -59, 4, 4); b(INK, 18, -46, 22, 4); b('#8a5a34', 20, -45, 18, 2);
    b(INK, 44, -55, 10, 13); b('#33589a', 46, -50, 6, 6); b('#e8ecf6', 50, -66, 2, 14);
    b(INK, -57, -64, 14, 20); b('#ffb84a', -55, -60, 10, 13); b('#fff2c0', -53, -58, 5, 8); b(INK, -53, -68, 6, 5); if (!this.reduced && Math.sin(t * 11) > .4) b('#ffffff', -52, -56, 3, 4);
    for (let k = 0; k < Math.min(3, G.shards?.length || 0); k++) { b(INK, -40 + k * 3, -47 + k, 9, 8); b('#b07cff', -39 + k * 3, -46 + k, 7, 6); b('#ead6ff', -39 + k * 3, -46 + k, 7, 1); }
  },
  // The table the two of the opening are fed at (school.js: S.don): two bowls of soup, the chilli that goes over to him, both guns for their numbers.
  campMeal(x, y, m, t) {
    const c = this.ctx, top = y - 43, P = (X, Y) => (color, a, d, w, h) => { c.fillStyle = color; c.fillRect(Math.round(X + a), Math.round(Y + d), w, h); };
    if (m.sung) for (const [k, tone, lit, dark] of [[0, '#c8443c', '#f08a70', '#7c2430'], [1, '#4f9a4a', '#8ed07a', '#2c5c3c']]) {
      if (k >= m.sung) continue; const b = P(x - (k ? 4 : 40), top + 5); b('rgba(20, 8, 20, .35)', 0, 8, 28, 2); b(INK, -1, -2, 31, 9); b(INK, 0, 5, 13, 12); b('#39414f', 1, 0, 27, 5); b('#8794a8', 1, 0, 27, 2); b('#c9d4e4', 3, 0, 9, 1); b(tone, 2, 5, 9, 10); b(lit, 2, 5, 2, 9); b(dark, 10, 6, 1, 9); b(tone, 13, 0, 8, 4); b(lit, 13, 0, 8, 1);
      if (!k) { b('#fff0d8', 5, 7, 4, 4); b('#fff0d8', 6, 6, 2, 6); b('#e8b8a0', 7, 12, 1, 2); }   // the balloon he has carved
    }
    for (const X of m.canh) { const b = P(X, top + 1); b('rgba(20, 8, 20, .35)', -9, 5, 21, 2); b(INK, -10, -6, 20, 6); b(INK, -8, 0, 16, 4); b(INK, -5, 4, 10, 2); b('#f0c878', -8, -5, 16, 3); b('#fff0b0', -7, -5, 5, 1); b('#6fae54', 0, -5, 3, 1); b('#d8583c', 4, -4, 2, 1); b('#fffaf0', -9, -3, 18, 1); b('#dfe6f6', -8, -2, 16, 2); b('#4a7ab8', -7, 0, 14, 1); b('#b9c6e0', -7, 1, 14, 2); b('#8f9cba', -4, 4, 8, 1); if (!this.reduced) for (let k = 0; k < 3; k++) { const u = (t * .45 + k / 3 + X * .01) % 1; b(`rgba(255, 255, 255, ${Math.sin(u * Math.PI) * .5})`, -5 + k * 4 + Math.round(Math.sin(u * 5 + k) * 2), -9 - Math.round(u * 14), 2, 4); } }
    if (m.ot) { const b = P(m.ot, top + 1); b(INK, -6, -4, 12, 5); b(INK, -4, 1, 8, 3); b('#e8e0d0', -5, -3, 10, 2); b('#d8342c', -4, -3, 8, 1); b('#ff7a4a', -2, -3, 2, 1); b('#b9b0a0', -4, -1, 8, 3); }
  },
  // The shield of the knight, stood against the counter of the kitchen.
  campShield(x, y) { const c = this.ctx, b = (color, a, d, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x + a), Math.round(y + d), w, h); }; c.save(); c.translate(x, y); c.rotate(-.07); c.translate(-x, -y); b(INK, -15, -46, 30, 34); b(INK, -12, -12, 24, 6); b(INK, -7, -6, 14, 5); b('#c8d2e2', -13, -44, 26, 31); b('#c8d2e2', -10, -13, 20, 5); b('#c8d2e2', -5, -8, 10, 5); b('#f4f8ff', -13, -44, 26, 2); b('#f4f8ff', -13, -44, 3, 30); b('#8794ae', 10, -42, 3, 29); b('#8794ae', 6, -13, 4, 5); b('#e0a93a', -3, -42, 6, 36); b('#e0a93a', -11, -32, 22, 6); b('#ffe08a', -3, -42, 2, 36); b('#ffe08a', -11, -32, 22, 2); b('#a8742a', 2, -26, 1, 20); c.restore(); },
  // One small thing of every trip you have finished.
  campShelf(x, y, t) {
    const c = this.ctx, ways = this.inn.j.guild?.ways || {}, b = (color, a, d, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x + a), Math.round(y + d), w, h); };
    for (const d of [-40, -4]) { b('rgba(10, 6, 20, .34)', -98, d + 7, 200, 5); b(INK, -101, d - 1, 202, 9); b('#8a5a34', -99, d + 1, 198, 5); b('#c48a50', -99, d + 1, 198, 2); for (const q of [-84, 76]) { b(INK, q, d + 7, 8, 8); b('#6b4227', q + 2, d + 7, 4, 6); } }
    // Two jobs that turned out to be one matter: somebody has tied their souvenirs together with red thread,
    // which runs behind them on the wall.
    const ids = Object.keys(Quests.KEEP), spot = k => ids[k] === 'mo' ? [44, -18] : k < 10 ? [-90 + k * 20, -41] : [-90 + (k - 10) * 19, -5], peg = id => { const [px, py] = spot(ids.indexOf(id)); return [px, py - 17]; };      // (the bookcase stands before the end of the lower board: the last one is on top of it)
    for (const [p, q] of Quests.threads(this.inn.j.guild)) {
      const [ax, ay] = peg(p), [bx, by] = peg(q), n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay))), sag = Math.min(13, 3 + Math.abs(bx - ax) * .09);
      for (let k = 0; k <= n; k++) { const u = k / n; b('#b43350', ax + (bx - ax) * u, ay + (by - ay) * u + sag * 4 * u * (1 - u) + Math.sin(t * .9 + ax) * u * (1 - u) * 2, 1, 1); }
      for (const [e, f] of [[ax, ay], [bx, by]]) { b(INK, e - 3, f - 2, 6, 5); b('#ff6a72', e - 2, f - 1, 4, 3); }
    }
    ids.forEach((id, k) => { const [px, py] = spot(k); if (id in ways) keep(c, id, Math.round(x + px), Math.round(y + py), ways[id]); else b('rgba(20, 12, 30, .4)', px - 5, py - 3, 10, 3); });
  },
  // Who has moved in because of what you decided, and Cô Mận herself.
  campGuests(j, t, list, inView, meP) {
    const c = this.ctx, ways = j.guild?.ways || {}, P = globalThis.TrekArt?.person, stand = (x, y, f, S = C.TALL) => { if (inView(x, y, 90)) list.push([y, () => { c.fillStyle = 'rgba(8, 6, 16, .36)'; c.beginPath(); c.ellipse(x, y, 17 * (f.scale || 1), 6 * (f.scale || 1), 0, 0, TAU); c.fill(); c.save(); c.translate(x, y); c.scale(S, S); P?.(c, f, t + x); c.restore(); }]); };
    const [mx, my] = C.FOLK.man, says = this.inn.talk?.who === 'man', near = meP?.alive && !this.inn.pick && Math.hypot(meP.x - mx, meP.y - my) < 150;
    if (!this.s?.tale?.folk.some(f => f.kind === 'man')) stand(mx, my, {sheet: 'f', kind: 'man', act: this.inn.cheer > 0 || says && Math.sin(t * 2.6) > -.2 ? 'vui' : near ? 'dung' : Math.sin(t * .5) > -.3 ? 'lam' : 'dung', a: near && meP.x < mx - 20 ? Math.PI : 0});
    if (!j.quest && !says && !this.inn.pick && !this.s?.tale) list.push([my + 1, () => this.campMark(mx, my - 74, t)]);
    if (ways.guong === 'dem') stand(mx - 50, my + 6, {sheet: 'f', kind: 'man', shade: true, act: 'dung', a: 0});
    if (ways.nhot === 'giu') { const k = (t * .16) % 1, a = k * TAU, x = 650 + Math.cos(a) * 34, y = 360 + Math.sin(a) * 14; stand(x, y - Math.abs(Math.sin(t * 5)) * 9, {sheet: 't', kind: 'nhotcon', act: 'di', a: Math.sin(a) > 0 ? Math.PI : 0}, 1.2); }
  },
  // Light in the arch: the gate to wherever the quest is.
  // full: 0..1, how much of the party has gathered. Short of people the light stays a small one.
  campPortal(x, y, t, on, hues, full = 1) {
    const c = this.ctx, k = on ? 1 : .3; this.gateSize = (this.gateSize ?? full) + clamp(full - (this.gateSize ?? full), -.03, .03); const big = on ? .42 + .58 * this.gateSize : 1; hues ??= on ? ['#1b5f8f', '#2796b4', '#36c9ee', '#8df2ff'] : ['#2b2d3d', '#3a3f52', '#565d72', '#7d859c'];
    // The colour turns over from the old job to the new one: a ring of the new light runs out of the arch.
    if (this.gateHue !== hues[2]) { if (this.gateHue && on) this.gateAt = t; this.gateHue = hues[2]; }
    const age = t - (this.gateAt ?? -9);
    if (on) { const g = c.createRadialGradient(x, y + 96, 6, x, y + 96, 150); g.addColorStop(0, hues[2] + '66'); g.addColorStop(1, hues[2] + '00'); c.fillStyle = g; c.save(); c.translate(0, (y + 96) * .5); c.scale(1, .5); c.fillRect(x - 150, y - 54, 300, 300); c.restore(); }
    if (age >= 0 && age < .8) { const r = age * 260; c.strokeStyle = hues[3]; c.lineWidth = Math.max(1, 9 - age * 11); c.beginPath(); c.ellipse(x, y + 20, r, r * .7, 0, 0, TAU); c.stroke(); }
    c.save(); c.globalAlpha = k;
    HuntArt.swirl(c, x, y, Math.round(40 * big / 2) * 2, Math.round(52 * big / 2) * 2, on ? t : t * .3, hues); c.restore();
  }
});
// The souvenirs, 20 x 26 at most, feet at x, y.
function keep(c, id, x, y, way) {
  const b = (color, a, d, w, h) => { c.fillStyle = color; c.fillRect(x + a, y + d, w, h); };
  ({
    vua() { b(INK, -8, -17, 16, 18); b(way === 'chia' ? '#e05878' : '#e0d2b4', -6, -13, 12, 12); b('#ffc2d0', -5, -12, 3, 8); b(INK, -7, -20, 14, 5); b('#7fc75c', -6, -19, 12, 3); b('#7fc75c', 3, -16, 3, 7); },
    nhot() { b(INK, -9, -10, 18, 11); b('#3f8a46', -7, -8, 14, 7); b('#7ccf62', -7, -8, 9, 3); b('#2c6238', -1, -8, 1, 7); b(INK, 5, -14, 3, 6); if (way === 'giu') { b('#c0e97c', -4, -13, 6, 4); b(INK, -3, -12, 1, 2); b(INK, 0, -12, 1, 2); } },
    xe() { b(INK, -7, -12, 14, 13); b('#dda83b', -5, -10, 10, 9); b('#ffe27a', -5, -10, 10, 2); b(INK, -1, -7, 3, 4); b(INK, -6, -19, 3, 8); b(INK, -6, -21, 12, 3); if (way !== 'mo') b(INK, 3, -19, 3, 8); },
    kinh() { b(INK, -8, -15, 16, 16); b(way === 'gia' ? '#7ccf62' : '#f29ab2', -6, -13, 12, 12); b('#fff6df', -4, -10, 8, 5); b('#4a9a48', -1, -9, 2, 3); b('#ffffff', -6, -13, 12, 2); },
    pho() { b(INK, -9, -9, 18, 10); b('#ffb89a', -7, -7, 14, 6); b('#ffe2cf', -7, -7, 5, 4); b('#d8735c', 1, -6, 1, 5); b('#d8735c', 4, -6, 1, 5); b(INK, -3, -14, 9, 6); b('#ffcdb4', -1, -12, 5, 4); },
    vit() { b(INK, -7, -13, 14, 12); b('#dda83b', -5, -11, 10, 9); b('#ffe27a', -4, -11, 3, 7); b(INK, -9, -3, 18, 4); b('#af7625', -8, -3, 16, 2); b(INK, -2, -17, 4, 5); if (way === 'coc') b('#6fbf5c', 3, -9, 3, 3); },
    nhen() { b(INK, -8, -15, 16, 16); b('#eeecf2', -6, -13, 12, 12); for (let k = 0; k < 4; k++) b('#aeaac2', -6, -11 + k * 3, 12, 1); b('#ffffff', -5, -13, 4, 10); },
    cua() { b(INK, -9, -9, 18, 10); b(way === 'mai' ? '#6d8fb0' : '#98a0b2', -7, -7, 14, 6); b('#d6dbe6', -6, -7, 8, 2); },
    lo() { b(INK, -8, -13, 16, 14); b('#8a5c35', -6, -11, 12, 10); b('#b8854f', -4, -11, 3, 10); b('#474c5e', -6, -8, 12, 2); b(INK, -8, -20, 16, 3); b(INK, -8, -18, 2, 6); b(INK, 6, -18, 2, 6); b('#52b0e2', -5, -12, 10, 2); },
    tau() { b(INK, -10, -9, 20, 10); b('#2a2438', -8, -7, 16, 6); b(INK, -7, -16, 14, 8); b('#b0384a', -5, -14, 10, 6); b('#f7d76d', -8, -8, 16, 2); b('#ffffff', -2, -13, 4, 4); },
    lang() { b(INK, -8, -11, 16, 12); b('#b06a3c', -6, -9, 12, 8); b('#d8935c', -5, -9, 6, 3); b('#f6e0b8', 3, -8, 3, 2); b('#f6e0b8', 3, -5, 3, 2); if (way === 'mo') { b('#4a9a48', -3, -15, 6, 5); b('#7ccf62', -2, -15, 2, 2); } },
    nghe() { b(INK, -2, -24, 5, 18); b('#b8854f', -1, -23, 3, 16); b(INK, -7, -10, 15, 11); b('#d8b464', -5, -8, 11, 8); for (let k = 0; k < 4; k++) b('#8a6430', -4 + k * 3, -7, 1, 7); b('#c5233a', -5, -9, 11, 2); },
    tuong() { b(INK, -7, -15, 14, 14); b('#af7625', -5, -13, 10, 10); b('#f7d76d', -4, -13, 3, 8); b(INK, -9, -4, 18, 4); b('#dda83b', -8, -3, 16, 2); b(INK, -2, -19, 4, 5); if (way === 'chuong') b('#ffffff', 3, -16, 2, 2); },
    ham() { b(INK, -9, -14, 18, 15); b('#5a3823', -7, -12, 14, 11); b('#8c5c3c', -7, -12, 3, 11); b('#f6eccb', -2, -9, 7, 2); if (way === 'day') b('#ffd84a', 2, -5, 3, 3); },
    dao() { b(INK, -9, -14, 13, 8); b('#c5233a', -7, -12, 9, 4); b(INK, 1, -14, 9, 6); b('#ff9a5a', 3, -12, 6, 2); b(INK, -7, -8, 6, 9); b('#6b4428', -5, -7, 3, 7); },
    phu() { b(INK, -9, -6, 18, 7); b('#af7625', -7, -4, 14, 4); if (way === 'dot') { b('#474c5e', -5, -8, 10, 4); b('#ff8a3a', -1, -9, 2, 2); } else { b(INK, -7, -16, 14, 11); b('#7c2038', -5, -14, 10, 8); b('#f6eccb', -2, -12, 5, 2); } },
    guong() { b(INK, -7, -20, 14, 21); b('#7a4cb0', -5, -18, 10, 17); b('#c9a4ff', -4, -17, 4, 9); b('#ffffff', -3, -16, 1, 5); },
    mo() { b(INK, -8, -12, 16, 13); b(INK, -6, -14, 12, 16); b('#c98a4a', -6, -10, 12, 9); b('#c98a4a', -4, -12, 8, 13); b('#efbf7c', -5, -10, 8, 5); b('#efbf7c', -3, -12, 5, 3); b('#6b3f22', -3, -8, 2, 2); b('#6b3f22', 2, -9, 2, 2); b('#6b3f22', 0, -4, 2, 2); b('#6b3f22', -5, -4, 2, 2); }
  })[id]?.();
}
Arena.camp = {thing, statue, loaded, keep};
})();
