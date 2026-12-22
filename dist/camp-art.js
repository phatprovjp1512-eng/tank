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
    for (let k = 0; k < 90; k++) { const a = noise(k) * TAU, d = noise(k + 200) ** .6; box('rgba(24, 18, 30, .3)', 1402 + Math.cos(a) * d * 96, 262 + Math.sin(a) * d * 40, 5, 3); }
    // The edge of both rooms: a worn sill.
    for (const [x, y, w, h] of [[bep.x, bep.y + bep.h, bep.w, 6], [bep.x + bep.w, bep.y, 6, bep.h + 6], [tho.x - 6, tho.y + tho.h, tho.w + 6, 6], [tho.x - 6, tho.y, 6, tho.h]]) { box('#4a2a1f', x, y, w, h); box('#a36c43', x, y, w, Math.min(h, 3)); if (h > w) box('#a36c43', x, y, 3, h); }
    // The pen: trodden earth, grass at the rim, straw.
    for (let k = 0; k < 620; k++) {
      const x = thu.x + noise(k) * thu.w, y = thu.y + noise(k + 900) * thu.h, rim = Math.min(thu.x + thu.w - x, y - thu.y, thu.y + thu.h - y);
      if (rim < 12 && noise(k + 50) < .6) continue;
      box(pick(['#6d4a2e', '#745033', '#664428'], k), x - 12, y - 6, 24 + noise(k + 3) * 16, 10);
    }
    for (let k = 0; k < 240; k++) { const x = thu.x + 6 + noise(k + 11) * (thu.w - 12), y = thu.y + 12 + noise(k + 77) * (thu.h - 24); box(k % 3 ? '#d6ad5e' : '#8a633c', x, y, 2 + noise(k) * 5, 1); }
    for (let k = 0; k < 70; k++) { const side = k % 3, x = side ? thu.x + noise(k + 5) * thu.w : thu.x + thu.w - noise(k) * 14, y = side === 1 ? thu.y + 8 + noise(k + 8) * 8 : side ? thu.y + thu.h - noise(k + 8) * 12 : thu.y + noise(k + 8) * thu.h; box('#4f7a3c', x, y, 2, 5); box('#7fae4e', x + 2, y - 2, 1, 6); box('#3d6236', x + 4, y + 1, 2, 4); }
    // The yard: sand in a frame of beams, rings under the straw men, the rail of the middle one.
    const {x: yx, y: yy, w: yw, h: yh} = C.YARD;
    box('#4a2a1f', yx - 7, yy - 7, yw + 14, yh + 14); box('#a36c43', yx - 7, yy - 7, yw + 14, 4); box('#6f412b', yx - 7, yy + yh, yw + 14, 6); box('#a36c43', yx - 7, yy - 7, 4, yh + 14); box('#6f412b', yx + yw, yy, 6, yh);
    box('#b98f58', yx, yy, yw, yh); box('#8d673f', yx, yy, yw, 5); box('#8d673f', yx, yy, 4, yh);
    for (let k = 0; k < 560; k++) box(pick(['#c69d64', '#ad824e', '#d2ad74', '#a57a48'], k), yx + 5 + noise(k + 1) * (yw - 14), yy + 6 + noise(k + 400) * (yh - 9), 2 + noise(k + 9) * 5, 1);
    for (const [k, [x, y]] of C.DUMMIES.entries()) {
      if (k === 1) { box('#6b4a30', x - 76, y + 18, 152, 7); box('#3a2620', x - 76, y + 21, 152, 2); box('#caa06a', x - 76, y + 18, 152, 1); for (const q of [-78, 72]) { box(INK, x + q, y + 14, 8, 14); box('#6a7184', x + q + 1, y + 15, 6, 12); } continue; }
      for (let q = 0; q < 64; q++) for (const r of [26, 38]) { const a = q / 64 * TAU; if (noise(q + r) < .78) box(r > 30 ? '#e8cf9a' : '#a8402f', x + Math.cos(a) * r, y + 20 + Math.sin(a) * r * .42, 3, 2); }
    }
    // Where the statues stand: dark flags with a thread of gold.
    const sx = 1176, sy = 506, sw = 346, sh = 204;
    for (let y = 0, row = 0; y < sh; y += 34, row++) for (let x = -(row % 2) * 29; x < sw; x += 58) { const x0 = Math.max(0, x), w = Math.min(sw, x + 58) - x0, h = Math.min(34, sh - y); if (w < 2) continue; box(pick(['#45425c', '#4b4864', '#403d56'], x + row * 17), sx + x0, sy + y, w, h); box('#5d5a78', sx + x0, sy + y, w, 1); box('#2a2740', sx + x0, sy + y + h - 1, w, 1); box('#2a2740', sx + x0 + w - 1, sy + y, 1, h); }
    for (const [x, y, w, h] of [[sx - 4, sy - 4, sw + 4, 4], [sx - 4, sy + sh, sw + 4, 4], [sx - 4, sy - 4, 4, sh + 8]]) { box('#2a2740', x, y, w, h); box('#caa04a', x + 1, y + 1, Math.max(1, w - 2), Math.max(1, h - 2)); }
    // A ring of earth and stones for the fire; the rug goes round it when somebody has bought it.
    const {x: fx, y: fy} = C.FIRE;
    if (decor.includes('tham')) rug(c, fx, fy);
    for (let q = 0; q < 200; q++) { const a = noise(q) * TAU, d = noise(q + 60) ** .5; box(pick(['#4a332b', '#3f2b27', '#563b30'], q), fx + Math.cos(a) * d * 70 - 8, fy + Math.sin(a) * d * 34 - 3, 17, 7); }
    // Trodden path from the fire to the way down.
    for (let k = 0; k < 90; k++) box('rgba(214, 170, 116, .16)', 768 - 44 + noise(k) * 80, 214 + noise(k + 300) * 190, 10 + noise(k + 7) * 18, 2);

    // ---- The back wall: planks and plaster, the rock the inn is built against, stone for the forge.
    const H = C.WALL;
    box('#b28d68', 0, 0, C.W, H);
    for (let k = 0; k < 700; k++) box(pick(['#bd9a74', '#a78360', '#b9946d', '#a07c5b'], k), noise(k + 21) * C.W, 16 + noise(k + 800) * 70, 5 + noise(k) * 16, 2);
    for (let x = 0, k = 0; x < C.W; x += 26, k++) { box(pick(['#6c4029', '#744730', '#653a26'], k), x, 88, 26, H - 88); box('#8c5b3a', x, 88, 1, H - 88); box('#3f241b', x + 25, 88, 1, H - 88); box('#5a3423', x + 7 + noise(k) * 8, 96 + noise(k + 2) * 12, 1, 18); }
    box('#3f241b', 0, 84, C.W, 7); box('#a36c43', 0, 84, C.W, 3);
    for (let x = 40; x < C.W; x += 176) { box('#4a2a1f', x, 14, 14, 72); box('#835334', x + 1, 14, 10, 72); box('#9c6841', x + 1, 14, 2, 72); }
    for (let row = 0, y = 14; y < H; y += 14, row++) for (let x = 1186 - (row % 2) * 13; x < C.W; x += 26) { const x0 = Math.max(1186, x), w = Math.min(C.W, x + 26) - x0; if (w < 2) continue; box(pick(['#5b586c', '#666378', '#514d61'], x + row * 31), x0, y, w - 1, 13); box('#78748a', x0, y, w - 1, 2); box('#2d293b', x0, y + 13, w, 1); box('#2d293b', x0 + w - 1, y, 1, 14); }
    // rock round the arch
    for (let k = 0; k < 420; k++) {
      const u = noise(k + 1) * 2 - 1, v = noise(k + 500), half = 168 + 26 * noise(Math.floor(v * 9)), x = 768 + u * half, y = v * H, r = 10 + noise(k + 9) * 15;
      box(pick(['#474459', '#524e66', '#3d394e', '#5c5872'], k), x - r, y - r * .5, r * 2, r); box('#6f6b87', x - r, y - r * .5, r * 1.6, 2); box('#262235', x - r, y + r * .5 - 1, r * 2, 2);
    }
    for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1, x = 768 + s * (126 + noise(k) * 60), y = noise(k + 70) * 120; box('#3f6a3c', x, y, 6 + noise(k) * 10, 3); box('#6ea04c', x + 1, y - 1, 4 + noise(k) * 6, 1); }
    box('#2c1914', 0, 0, C.W, 14); box('#5a3423', 0, 2, C.W, 8); box('#835334', 0, 2, C.W, 2);
    for (let x = 18; x < C.W; x += 88) { box('#2c1914', x, 0, 20, 20); box('#6f412b', x + 2, 0, 16, 17); box('#92603c', x + 2, 0, 3, 17); }
    box('#2c1914', 0, H - 4, C.W, 4);
    for (let k = 0; k < 7; k++) shade(.30 - k * .042, 0, H + k * 4, C.W, 4);
    // The other three walls, seen from above.
    for (const [x, y, w, h] of [[0, H, 14, C.H - H], [C.W - 14, H, 14, C.H - H], [0, C.H - 14, C.W, 14]]) { box('#2c1914', x, y, w, h); box('#4a2a1f', x + (x ? 3 : 0), y + (y > H ? 3 : 0), w - 3, h); box('#6f412b', x + (x ? 4 : 0), y + (y > H ? 4 : 0), w > h ? w : 4, w > h ? 4 : h); }
  });
}
// Woven in bands, no picture of anything: reds, indigo and straw.
function rug(c, x0, y0) {
  const rx = 276, ry = 144, bands = [[1, '#3a1620'], [.965, '#9c7434'], [.93, '#632330'], [.80, '#1d2748'], [.77, '#a8916a'], [.74, '#713038'], [.52, '#1d2748'], [.49, '#9c7434'], [.46, '#55202c']];
  for (const [k, color] of bands) { c.fillStyle = color; for (let y = -ry * k; y < ry * k; y += 4) { const w = Math.round(rx * k * Math.sqrt(1 - (y / (ry * k)) ** 2) / 4) * 4; c.fillRect(x0 - w, y0 + Math.round(y / 4) * 4, w * 2, 4); } }
  for (let q = 0; q < 44; q++) { const a = q / 44 * TAU, x = x0 + Math.cos(a) * rx * .865, y = y0 + Math.sin(a) * ry * .865; c.fillStyle = q % 2 ? '#a8916a' : '#9a4a3a'; for (const [dx, dy, w] of [[-2, -6, 4], [-6, -2, 12], [-2, 2, 4]]) c.fillRect(Math.round(x + dx), Math.round(y + dy), w, 4); }
  for (let q = 0; q < 26; q++) { const a = q / 26 * TAU, x = x0 + Math.cos(a) * rx * .63, y = y0 + Math.sin(a) * ry * .63; c.fillStyle = q % 2 ? '#9c7434' : '#a8916a'; c.fillRect(Math.round(x - 6), Math.round(y - 3), 12, 3); c.fillRect(Math.round(x - 3), Math.round(y), 6, 3); }
  for (const s of [-1, 1]) for (let y = -60; y <= 60; y += 8) { c.fillStyle = '#a8916a'; const w = rx * Math.sqrt(1 - (y / ry) ** 2); c.fillRect(Math.round(x0 + s * w - (s < 0 ? 9 : -1)), Math.round(y0 + y), 9, 2); }
}
const LANTERNS = [[92, 50], [214, 58], [398, 46], [504, 60], [596, 44], [942, 44], [1046, 58], [1128, 46], [1316, 58], [1478, 48]];

Object.assign(Arena.prototype, {
  campStart(s) {
    this.inn ??= {j: Journey.fresh(), hero: s.players[0].tankId};
    this.sparks = []; this.petAt = null; this.campTime = 0; this.jolt = {};
  },
  inYard(p) { const q = C.YARD; return p.x > q.x - 50 && p.x < q.x + q.w + 50 && p.y > q.y - 50; },   // where you hit straw men
  campZoom() { const wide = this.ctx.canvas.clientWidth || 960; return wide < 620 ? 1.6 : 1.25; },

  // ---- Flat on the floor ------------------------------------------------------------------------------
  campGround(s, t, dt, x, y, w, h) {
    const decor = this.inn.j.decor, key = decor.includes('tham') ? 'rug' : 'bare';
    if (this.hallKey !== key) { this.hall = paintHall(decor); this.hallKey = key; }
    this.campTime += dt;
    this.ctx.drawImage(this.hall, x, y, w, h, x, y, w, h);
    this.campThing('rom', 214, 640, !this.inn.j.folk.includes('thu'));
  },
  campThing(name, x, y, cold = false, jump = 0) {
    const a = thing(name, cold);
    if (a) this.ctx.drawImage(a.el, Math.round(x - a.ax), Math.round(y - a.ay - jump));
  },
  // Tongues of fire on a 3 px grid.
  campFlame(x, y, w, h, t, seed = 0) {
    const c = this.ctx, half = Math.floor(w / 6);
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
    const {j, spot} = this.inn, c = this.ctx, list = [], home = id => j.folk.includes(id), now = this.campTime, party = this.inn.cheer > 0;
    if (party) this.inn.cheer -= dt;
    const ROOM = {bepnau: 'bep', quay: 'bep', thung: 'bep', ban: 'bep', loren: 'tho', de: 'tho', giavk: 'tho', sach: 'tho', chuong: 'thu', rao: 'thu'};
    for (const [name, x, y, , , o = {}] of C.THINGS) {
      if (o.flat || o.decor && !j.decor.includes(o.decor) || !inView(x, y - 40, 190)) continue;
      if (name === 'cumrua') list.push([y - 1, () => this.campKeeper(x, y, t)]);
      const cold = ROOM[name] && !home(ROOM[name]) && !(name === 'thung' && x < 100);
      if (name === 'be') { list.push([y, () => this.campTrophy(o.boss, x, y, t)]); continue; }
      list.push([o.hung ? -1 : name === 'cua' ? 172 : y, () => {
        if (!o.hung && name !== 'cua' && name !== 'cot' && name !== 'dautruong') { c.fillStyle = 'rgba(10, 6, 20, .34)'; const a = thing(name); if (a) c.fillRect(Math.round(x - a.ax + 4), Math.round(y - 5), a.el.width - 4, 9); }
        const beat = this.jolt[name] > 0 ? (this.jolt[name] -= dt) : 0;
        if (name === 'lan') this.campLion(x, y, t, party || beat > 0);
        else this.campThing(name, x, y, cold, beat ? Math.round(Math.abs(Math.sin(beat * 30)) * 3) : 0);
        if (name === 'lua') { this.campFlame(x, y - 6, 54, 50, t); this.campFlame(x - 13, y - 2, 26, 26, t, 4); this.campFlame(x + 14, y - 3, 26, 30, t, 9); }
        if (name === 'duoc') this.campFlame(x, y - 42, 24, 30, t, x);
        if (name === 'bepnau' && !cold) { this.campFlame(x - 2, y - 4, 30, 15, t, 3); this.campSteam(x - 2, y - 74, t); }
        if (name === 'loren' && !cold) this.campFlame(x - 5, y - 12, 42, 26, t, 7);
        if (name === 'bang') this.campPosters(x, y);
        if (name === 'viec') this.campJobs(x, y);
        if (name === 'ca') this.campBubbles(x, y, t);
      }]);
    }
    // The people.
    for (const id of ['chu', 'bep', 'tho', 'thu', 'khach']) {
      if (id !== 'chu' && (id === 'khach' ? !C.guest(j) : !home(id))) continue;
      const [x, y] = C.FOLK[id], meP = s.players[me];
      if (!inView(x, y, 90)) continue;
      list.push([y, () => {
        const top = this.drawFolk(id, x, y, t + x, party ? 'vui' : '', meP && meP.x < x - 6 && id !== 'tho') || 44;
        if (C.waiting(j, id) && !(this.inn.talk?.who === id)) this.campMark(x, y - top - 14, t);
      }]);
    }
    if (home('tho') && Math.sin(t * TAU * .666 + C.FOLK.tho[0] * 4) > .96 && !this.reduced && this.sparks.length < 30) for (let k = 0; k < 3; k++) this.sparks.push({x: 1290, y: 282, vx: -60 + Math.random() * 120, vy: -90 - Math.random() * 60, life: .5});
    // The heroes who are not out: round the fire, looking at it, until you walk up to one.
    const meP = s.players[me];
    C.HEROES.forEach((id, k) => {
      const p = C.seat(k);
      if (id === this.inn.hero || !inView(p.x, p.y, 80)) return;
      const on = spot?.id === 'doi' && spot.hero === id, face = on && meP ? Math.atan2(meP.y - p.y, meP.x - p.x) : Math.atan2(C.FIRE.y - p.y, C.FIRE.x - p.x);
      list.push([p.y + 17, () => {
        c.save(); c.translate(p.x, p.y - (party ? Math.round(Math.abs(Math.sin(t * 7 + k)) * 6) : 0));
        window.HeroArt?.drawHeroSprite?.(c, id, {aimAngle: face, moveAngle: face, walk: 0, moving: false, frame: 0, recoil: 0, time: t + k, shield: 0, showShadow: !party, ringsHeld: 2, reloadProgress: 0, charge: 0, swing: 0, scale: 1, footX: 0, footY: 22});
        c.restore();
      }]);
    });
    s.players.forEach((p, i) => {
      if (!inView(p.x, p.y, 110)) return;
      if (i === me) { if (p.alive) list.push([p.y + 17, () => this.tank(p, i, true, false, t, dt)]); return; }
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
    for (const [k, [x, y]] of LANTERNS.entries()) { if (k === 5) c.moveTo(906, 26); c.quadraticCurveTo(x - 30, y - 14, x, y - 16); if (k === 4) c.quadraticCurveTo(620, 34, 632, 26); }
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
    for (const p of this.sparks) { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.fillStyle = p.life > .3 ? '#fff3c0' : '#ff9a34'; c.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
  },
  // Something new to hear here.
  campMark(x, y, t) {
    const c = this.ctx, b = Math.round(Math.abs(Math.sin(t * 3)) * 5), q = Math.round(y - b);
    c.fillStyle = INK; c.fillRect(x - 5, q - 16, 10, 20); c.fillStyle = '#ffd84a'; c.fillRect(x - 3, q - 14, 6, 10); c.fillRect(x - 3, q - 2, 6, 4); c.fillStyle = '#fff6c8'; c.fillRect(x - 3, q - 14, 2, 10);
  },

  // ---- Pets: yours behind you, the others at home --------------------------------------------------------
  campPets(s, me, t, dt, list, inView) {
    const {j} = this.inn, p = s.players[me];
    if (j.pet && p?.alive) this.petFollow(p, j.pet, t, dt, list);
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
    const c = this.ctx, w = 240, h = 144, k = w / 960, el = this.dark ??= Object.assign(document.createElement('canvas'), {width: w, height: h}), d = el.getContext('2d'), j = this.inn.j, home = id => j.folk.includes(id);
    d.globalCompositeOperation = 'copy'; d.fillStyle = 'rgba(17, 10, 44, .66)'; d.fillRect(0, 0, w, h);
    d.globalCompositeOperation = 'destination-out';
    const lamps = [[768, 470, 390, 1], [620, 184, 190, .8], [916, 184, 190, .8], [400, 90, 150, .5], [1352, 770, 210, .85], [206, 770, 170, .6], [768, 770, 230, .55], [1352, 590, 210, .5]];
    if (home('bep')) lamps.push([150, 220, 300, .95], [350, 330, 190, .6]);
    if (home('tho')) lamps.push([1398, 220, 290, .95], [1240, 260, 170, .5]);
    if (home('thu')) lamps.push([190, 610, 230, .8]);
    if (j.decor.includes('den')) for (const [x, y] of LANTERNS) lamps.push([x, y, 130, .55]);
    if (target) lamps.push([target.x, target.y, 150, .5]);
    const place = (x, y, r) => [(x - camX) * Z * k, (y - camY) * Z * k, r * Z * k];
    lamps.forEach(([x, y, r, a], n) => {
      const flick = n < 3 && !this.reduced ? 1 + .035 * Math.sin(t * 11 + n) + .025 * Math.sin(t * 17.3 + n * 2) : 1, [px, py, pr] = place(x, y, r * flick);
      if (px < -pr || py < -pr || px > w + pr || py > h + pr) return;
      const g = d.createRadialGradient(px, py, pr * .1, px, py, pr);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(.55, 'rgba(0,0,0,' + a * .58 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; d.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    });
    c.imageSmoothingEnabled = true; c.drawImage(el, 0, 0, 960, 576);
    // The glow itself, over everything.
    c.save(); c.globalCompositeOperation = 'lighter';
    const glow = once('glow', () => canvas(64, 64, q => { const g = q.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255, 150, 60, .55)'); g.addColorStop(.5, 'rgba(255, 110, 40, .18)'); g.addColorStop(1, 'rgba(255, 90, 30, 0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); }));
    const warm = [[768, 462, 190, .5], [620, 172, 90, .55], [916, 172, 90, .55]];
    if (home('bep')) warm.push([148, 224, 80, .5]);
    if (home('tho')) warm.push([1396, 220, 110, .6]);
    if (j.decor.includes('den')) for (const [x, y] of LANTERNS) warm.push([x, y, 58, .5]);
    warm.forEach(([x, y, r, a], n) => { const f = this.reduced ? 1 : 1 + .06 * Math.sin(t * 12 + n * 3), px = (x - camX) * Z, py = (y - camY) * Z, pr = r * Z * f; if (px < -pr || py < -pr || px > 960 + pr || py > 576 + pr) return; c.globalAlpha = a; c.drawImage(glow, px - pr, py - pr, pr * 2, pr * 2); });
    c.restore(); c.imageSmoothingEnabled = false;
  },

  // ---- Words: what you can do here, who says what, what you are working on --------------------------------
  campHud(s, me, t, dt, Z, camX, camY) {
    // A phone shows the 960 px picture in 400: letters are drawn bigger there.
    const c = this.ctx, {j, spot, talk, touch} = this.inn, K = clamp(816 / (c.canvas.clientWidth || 960), 1, 2.2), W = 960 / K, H = 576 / K, at = (x, y) => [Math.round((x - camX) * Z / K), Math.round((y - camY) * Z / K)];
    c.save(); c.scale(K, K);
    const goal = C.guide(j);
    if (goal && spot?.id !== goal) {   // an arrow to the thing to do next; at the edge when it is out of the picture
      const q = C.spots(j, this.inn.hero).find(v => v.id === goal);
      if (q) { const high = {cua: 208, tho: 96, bep: 116, rua: 136, thu: 92}[goal] || 90, [x, y] = at(q.x, q.y - high), px = clamp(x, 34, W - 34), py = clamp(y, 58, H - 56), off = Math.hypot(px - x, py - y) > 8, b = Math.round(Math.abs(Math.sin(t * 3.4)) * 8);
        c.save(); c.translate(px, py); if (off) c.rotate(Math.atan2(y - py, x - px) - Math.PI / 2);
        for (const [color, g] of [[INK, 2], ['#ffd84a', 0]]) { c.fillStyle = color; for (let r = 0; r < 5; r++) c.fillRect(-14 + r * 3 - g, -b + r * 4 - g, 28 - r * 6 + g * 2, 4 + g * 2); c.fillRect(-5 - g, -b - 12 - g, 10 + g * 2, 12 + g * 2); }
        c.restore(); }
    }
    if (spot) {
      // Things have their name above them, people below your own feet: a face is never covered.
      const hero = spot.id === 'doi' ? spot.hero : '', p = s.players[me], person = hero || C.FOLK[spot.id], [x, y] = person ? at(p.x, p.y + 30) : at(spot.x, spot.y - ({cua: 150, bang: 118, viec: 118, rua: 118, dau: 116, be: 120}[spot.id] || 82)), name = hero ? Journey.heroName?.(hero) || hero : spot.name;
      const rank = hero ? Journey.rank(j, hero).name : '', line = (touch ? '' : '[E] ') + spot.act, wide = this.campWidth(name, 15), w = Math.max(wide, this.campWidth(line, 12), this.campWidth(rank, 11)) + 22, h = hero ? 54 : 40, x0 = clamp(Math.round(x - w / 2), 6, W - 6 - w), y0 = clamp(person ? y : y - h, 8, H - h - 6);
      c.fillStyle = 'rgba(20, 16, 29, .84)'; c.fillRect(x0, y0, w, h); c.fillStyle = '#ffcf40'; c.fillRect(x0, y0, w, 2);
      this.outlined(name, x0 + w / 2, y0 + 18, '#fff0c8', 15);
      if (hero) this.outlined(rank, x0 + w / 2, y0 + 32, '#9be1ff', 11);
      this.outlined(line, x0 + w / 2, y0 + h - 7, '#ffd84a', 12);
    }
    if (talk) {
      const [fx, fy] = talk.at || C.FOLK[talk.who] || [768, 300], [x, y] = at(fx, fy - 66), lines = this.campWrap(talk.text, 250, 13), w = Math.max(...lines.map(l => this.campWidth(l, 13))) + 26, h = lines.length * 17 + 16, x0 = clamp(Math.round(x - w / 2), 8, W - 8 - w), y0 = clamp(y - h - 12, 10, H - h - 20);
      c.fillStyle = INK; c.fillRect(x0 - 3, y0, w + 6, h); c.fillRect(x0, y0 - 3, w, h + 6);
      c.fillStyle = '#fff6df'; c.fillRect(x0, y0, w, h); c.fillStyle = '#e8d3a4'; c.fillRect(x0, y0 + h - 3, w, 3);
      const tail = clamp(x, x0 + 14, x0 + w - 14); c.fillStyle = INK; c.fillRect(tail - 7, y0 + h, 14, 5); c.fillRect(tail - 4, y0 + h + 5, 8, 4); c.fillStyle = '#fff6df'; c.fillRect(tail - 4, y0 + h - 1, 8, 4); c.fillRect(tail - 2, y0 + h + 3, 4, 3);
      c.font = '700 13px VN, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#3a2430';
      lines.forEach((l, k) => c.fillText(l, x0 + 13, y0 + 21 + k * 17));
    }
    if (K < 1.3) this.campGoals(j);
    if (this.campTime < 3.2) {
      const k = this.campTime, a = clamp(Math.min(k * 3, (3.2 - k) * 2), 0, 1);
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(12, 8, 22, .55)'; const big = K < 1.3, q = H - (big ? 148 : 52); c.fillRect(0, q, W, big ? 66 : 48); this.outlined('QUÁN TRỌ MIỆNG HẦM', W / 2, q + (big ? 34 : 24), '#ffcf40', big ? 27 : 18); this.outlined(j.runs ? 'Chuyến thứ ' + (j.runs + 1) + ' · mọi người vẫn đợi' : 'Đi lại, nói chuyện, rồi xuống hầm', W / 2, q + (big ? 55 : 41), '#d8d2f0', big ? 13 : 12); c.restore();
    }
    c.restore();
  },
  campWidth(text, size) { this.ctx.font = '900 ' + size + 'px VN, sans-serif'; return this.ctx.measureText(text).width; },
  campWrap(text, wide, size) {
    return once('wrap ' + wide + text, () => { const out = ['']; for (const word of text.split(' ')) { const next = (out.at(-1) + ' ' + word).trim(); if (this.campWidth(next, size) > wide && out.at(-1)) out.push(word); else out[out.length - 1] = next; } return out; });
  },
  campGoals(j) {
    const c = this.ctx, w = 214, x = 960 - w - 12, y = 12;
    c.fillStyle = 'rgba(20, 16, 29, .74)'; c.fillRect(x, y, w, 26 + j.goals.length * 34); c.fillStyle = '#ffcf40'; c.fillRect(x, y, w, 2);
    this.outlined('VIỆC ĐANG LÀM', x + 10, y + 18, '#ffcf40', 11, 'left');
    j.goals.forEach((g, k) => {
      const G = Journey.GOALS[g.k], q = y + 26 + k * 34;
      this.outlined(G.name + (g.p ? ' · ' + (Journey.heroName?.(g.p) || g.p) : ''), x + 10, q + 11, '#f6eccb', 11, 'left'); this.outlined('+' + G.dong, x + w - 10, q + 11, '#8df2c0', 11, 'right');
      c.fillStyle = '#0e0b16'; c.fillRect(x + 10, q + 17, w - 62, 7); c.fillStyle = '#5fd35a'; c.fillRect(x + 11, q + 18, Math.round((w - 64) * g.n / G.need), 5);
      this.outlined(g.n + '/' + G.need, x + w - 10, q + 24, '#cfc6e8', 10, 'right');
    });
  }
});
Arena.camp = {thing, statue, loaded};
})();
