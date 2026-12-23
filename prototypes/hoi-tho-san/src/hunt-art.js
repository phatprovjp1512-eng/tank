// Hội Thợ Săn (bản chơi thử): what a hunt looks like. Wraps the Hầm Ngục drawing in Arena: open-air
// light that goes from day to night, tracks, traps, the camp and its gate, the quest line and the map.
(() => {
'use strict';
const {canvas, once, glyph, crown, sheetOf, INK, T, TAU, clamp} = Arena.dungeonKit, {MOBS} = Dungeon, P = Arena.prototype, old = {};
const COLS = Land.COLS, ROWS = Land.ROWS;
for (const k of ['dungeonStart', 'dungeonZoom', 'dungeonFocus', 'dungeonGround', 'dungeonActors', 'dungeonMob', 'dungeonLight', 'dungeonHud', 'dungeonStairs', 'dungeonArrows', 'dungeonMap', 'dungeonBurst', 'roomFloors', 'roomThings', 'areaBanner']) old[k] = P[k];
// Only those who are awake count for the camera, the bars and the arrows.
const awake = s => ({...s, players: s.players.map(p => p.tankId === 'mob' && p.mood ? {...p, alive: false} : p)});
const night = s => clamp((s.dg.hunt.dark - 0.55) / 0.45, 0, 1), dusk = s => clamp(1 - Math.abs(s.dg.hunt.dark - 0.72) / 0.24, 0, 1);
const boxAt = (c, x, y) => (color, a, b, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x + a), Math.round(y + b), w, h); };

// ---- Things of the land, boxes from their foot ---------------------------------------------------------
const tent = () => once('leu', () => canvas(120, 92, (c, box) => {
  box('rgba(8,6,16,.35)', 10, 78, 104, 12);
  for (let k = 0; k < 62; k++) { const w = 12 + k * 1.44; box(INK, 58 - w / 2 - 2, 14 + k, w + 4, 2); }
  for (let k = 0; k < 60; k++) { const w = 10 + k * 1.44, x = 58 - w / 2, y = 15 + k; box('#8f3d2c', x, y, w, 1); box('#c25f3c', x, y, w * .5, 1); box('#e08a53', x, y, Math.max(2, w * .12), 1); if (k % 12 < 2) box('#7a3125', x, y, w, 1); }
  for (let k = 0; k < 40; k++) { const w = 2 + k * .62; box('#2a1420', 60 - w / 2, 35 + k, w, 1); } for (let k = 0; k < 40; k++) box('#e9c07a', 60 - (2 + k * .62) / 2 - 2, 35 + k, 2, 1);
  box(INK, 55, 4, 7, 13); box('#b7874f', 56, 5, 5, 12); box('#dcb277', 56, 5, 2, 12); for (const x of [8, 106]) { box(INK, x, 72, 5, 9); box('#b7874f', x + 1, 73, 3, 7); }
}));
const flag = (box, t) => { box(INK, -3, -78, 6, 80); box('#8a5c35', -2, -77, 4, 78); box('#c99a5e', -2, -77, 1, 78);
  for (let k = 0; k < 30; k += 3) { const w = Math.round(Math.sin(t * 4 + k * .22) * 3 * k / 30); box(INK, 2 + k, -77 + w, 3, 24); box('#2f7d5b', 2 + k, -76 + w, 3, 22); box('#4aa876', 2 + k, -76 + w, 3, 3); }
  const w = Math.round(Math.sin(t * 4 + 3) * 1.6); box('#f6eccb', 10, -70 + w, 10, 3); box('#f6eccb', 13, -67 + w, 4, 8); };
const fire = (box, t, big = 1) => {
  box('rgba(8,6,16,.4)', -22, -3, 44, 10); for (const [x, y] of [[-20, -4], [-12, 1], [-2, 3], [8, 1], [15, -4], [-14, -9], [9, -9]]) { box(INK, x - 1, y - 1, 9, 7); box('#7d8192', x, y, 7, 5); box('#a7abb2', x, y, 5, 2); }
  box('#543524', -11, -6, 23, 5); box('#7a5334', -9, -8, 9, 4); box('#7a5334', 2, -8, 8, 4);
  const f = Math.floor(t * 9) % 4, h = (22 + [0, 5, 2, 7][f]) * big; box('#b93a1c', -8, -h * .62, 16, h * .55); box('#ee6a1c', -6 + [0, 1, 0, -1][f], -h * .85, 11, h * .75); box('#ffae34', -4, -h * .7, 7, h * .58); box('#fff2c8', -2, -h * .42, 4, h * .3);
};
// A steel jaw trap: open, or shut and waiting to be set again.
const trap = shut => once('bay' + shut, () => canvas(76, 54, (c, box) => {
  c.save(); c.translate(38, 28); const ring = (r, w, color) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, r, r * (shut ? .26 : .56), 0, 0, TAU); c.stroke(); };
  c.fillStyle = 'rgba(8,6,16,.32)'; c.beginPath(); c.ellipse(0, 5, 36, 18, 0, 0, TAU); c.fill();
  ring(29, 8, INK); ring(29, 5, shut ? '#5b6278' : '#98a0b2'); ring(30, 1.5, shut ? '#7d8192' : '#e8eef8'); c.restore();
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, x = Math.round(38 + Math.cos(a) * 25), y = Math.round(28 + Math.sin(a) * (shut ? 5 : 13)); box(INK, x - 3, y - 7, 6, 9); box(shut ? '#7d8192' : '#d5dbe8', x - 2, y - 6, 4, 7); box('#ffffff', x - 2, y - 6, 1, 4); }
  if (!shut) { box(INK, 30, 23, 17, 11); box('#c5233a', 31, 24, 15, 9); box('#ff8a7a', 32, 25, 6, 3); }
}));
const print = (kind, run) => once('chan' + kind + run, () => canvas(52, 40, c => {
  c.fillStyle = run ? 'rgba(120, 22, 34, .75)' : 'rgba(38, 24, 20, .62)';
  const e = (x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
  if (kind === 'vua') { e(26, 20, 22, 14); c.fillStyle = 'rgba(150, 225, 110, .4)'; e(24, 18, 15, 8); e(38, 26, 4, 3); }
  else if (kind === 'nhenchua' || kind === 'cua') for (const [x, y] of [[8, 6], [20, 3], [33, 3], [45, 6], [8, 33], [20, 37], [33, 37], [45, 33]]) { e(x, y, 4, 3); }
  else for (const y of [9, 30]) { const o = y < 20 ? 0 : 14; e(12 + o, y, 9, 6.5); e(24 + o, y - 5, 3, 2.4); e(26 + o, y, 3, 2.4); e(24 + o, y + 5, 3, 2.4); }
}));
const bones = box => { for (const [x, y, w] of [[-60, 6, 22], [30, 20, 26], [-20, 34, 18], [56, -18, 16], [-84, -22, 18]]) { box(INK, x - 1, y - 1, w + 2, 6); box('#e9dfc4', x, y, w, 4); box(INK, x - 4, y - 4, 7, 12); box('#fff8e2', x - 3, y - 3, 5, 10); box(INK, x + w - 3, y - 4, 7, 12); box('#d3c7a4', x + w - 2, y - 3, 5, 10); }
  box(INK, -13, -21, 28, 24); box('#e9dfc4', -12, -20, 26, 17); box('#fff8e2', -12, -20, 18, 4); box('#e9dfc4', -7, -3, 16, 5); box(INK, -8, -14, 7, 7); box(INK, 5, -14, 7, 7); for (const x of [-5, 0, 5]) box(INK, x, -2, 2, 4); };
// The gate between the lands: two carved posts and light between them. open 0..1.
function gate(c, x, y, t, open, word, color = '#8df2ff', hues = ['#1b5f8f', '#2796b4', '#36c9ee', '#8df2ff']) {
  const glow = hues[3];
  const box = boxAt(c, x, y);
  box('rgba(8,6,16,.4)', -58, -4, 116, 13);
  if (open > 0) {
    c.save(); c.globalAlpha = open; const g = c.createRadialGradient(x, y - 42, 6, x, y - 42, 96); g.addColorStop(0, glow + '80'); g.addColorStop(1, glow + '00'); c.fillStyle = g; c.fillRect(x - 100, y - 142, 200, 190);
    for (let k = 0; k < 9; k++) { const u = k / 9, a = 34 * (1 - u * .9), b = 46 * (1 - u * .9), s = Math.sin(t * 2.4 + k * .9) * 3 * (1 - u); c.fillStyle = hues[(k + Math.floor(t * 6)) % 4]; c.beginPath(); c.ellipse(Math.round(x + s), Math.round(y - 44), a, b, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#eafcff'; c.beginPath(); c.ellipse(x, y - 44, 4, 6, 0, 0, TAU); c.fill(); c.restore();
  }
  for (const s of [-1, 1]) { const X = s * 46 - 10; box(INK, X - 1, -98, 22, 102); box('#5a5d75', X, -97, 20, 100); box('#878ba3', X, -97, 6, 100); box('#a5a9bd', X, -97, 2, 100); for (const h of [-80, -56, -32]) { box('#333449', X, h, 20, 2); box(open > .5 ? glow : '#474c5e', X + 7, h + 8, 6, 7); } box(INK, X - 4, -106, 28, 10); box('#757992', X - 3, -105, 26, 8); box('#a5a9bd', X - 3, -105, 26, 2); }
  box(INK, -62, -116, 124, 13); box('#676b83', -60, -114, 120, 9); box('#a5a9bd', -60, -114, 120, 2); box(INK, -11, -127, 22, 22); box('#d6961e', -9, -125, 18, 18); box('#ffe27a', -9, -125, 12, 4); box(INK, -3, -121, 6, 9);
  return word && {word, x, y: y - 136, color};
}

Object.assign(P, {
  dungeonStart(s) {
    old.dungeonStart.call(this, s);
    this.hunt = s.dg.hunt ? {fog: new Uint8Array(COLS * ROWS), pops: [], task: '', taskAt: 0, clueAt: 0} : null;
    if (!this.hunt) return;
    // The land as a small picture for the map.
    const [grass, far, sand, dirt] = {rung: ['#4d8a4a', '#143226', '#c5a66c', '#8c704c'], dam: ['#3f7d5e', '#12303a', '#b5a06c', '#7a6a50'], samac: ['#d0b071', '#8c5030', '#e0c88c', '#a07a4c'],
      nhot: ['#7d76b6', '#4a1c46', '#e2cec8', '#ba8048'], bien: ['#9d7145', '#163260', '#c5a66c', '#9d7145'], phu: ['#55924b', '#1b1a2c', '#c5a66c', '#8c704c'], guong: ['#4a4580', '#15112c', '#807cac', '#6c6a84']}[s.mapTheme];
    this.hunt.land = canvas(COLS, ROWS, (c, box) => { for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) box({v: far, w: {nhot: '#c84c68', bien: '#163260', guong: '#7a72bc'}[s.mapTheme] || '#2b6fa8', t: '#6f7088', f: '#8a5c3c', c: '#963e58', x: '#9d7145', s: sand, r: dirt, b: '#2d6139'}[s.terrain[x + y * COLS]] || grass, x, y, 1, 1); });
    this.hunt.veil = canvas(COLS, ROWS, () => {});
  },
  dungeonZoom(s) {
    if (!s.dg.hunt) return old.dungeonZoom.call(this, s);
    const boss = s.dg.boss >= 0 && s.players[s.dg.boss]?.alive;
    return (this.pad ? boss ? 1.02 : 1.12 : boss ? 1.04 : 1.14) * this.near;
  },
  dungeonFocus(s, target) { return old.dungeonFocus.call(this, s.dg.hunt ? awake(s) : s, target); },
  roomFloors(s, ...a) { if (!s.dg.hunt) old.roomFloors.call(this, s, ...a); },
  roomThings(s, ...a) { if (!s.dg.hunt) old.roomThings.call(this, s, ...a); },

  dungeonGround(s, t, dt, inView) {
    const h = s.dg.hunt;
    if (!h) { old.dungeonGround.call(this, s, t, dt, inView); return; }
    const c = this.ctx, boxes = (x, y) => boxAt(c, x, y);
    // Tracks: fresh ones dark, old ones fading; those of a hurt animal are red.
    const now = s.dg.total;
    for (const [x, y, a, at, run] of h.tracks) {
      if (!inView(x, y, 60)) continue;
      const art = print(h.boss, run), age = now - at;
      c.save(); c.globalAlpha = clamp(1.05 - age / 110, .3, 1); c.translate(x, y + 12); c.rotate(a); c.drawImage(art, -26, -20); c.restore();
    }
    // The nearest line of them glints, so an eye that is looking finds it.
    const meP = s.players[this.me];
    if (meP && !h.met) for (const [x, y, , , , read] of h.tracks) if (!read && inView(x, y, 0)) { const u = (t * .8 + x * .013) % 1; c.fillStyle = `rgba(255, 226, 122, ${.5 * Math.sin(u * Math.PI)})`; c.fillRect(Math.round(x) - 2, Math.round(y - 4 - u * 16), 3, 3); }
    if (h.lair && inView(h.lair.x, h.lair.y, 140)) bones(boxes(h.lair.x, h.lair.y));
    for (const q of h.traps) if (inView(q.x, q.y, 60)) {
      const shut = q.off > 0; c.drawImage(trap(shut), Math.round(q.x - 38), Math.round(q.y - 27));
      if (shut) { c.strokeStyle = 'rgba(141,242,255,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, 40, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - q.off / Hunt.HUNT.trapBack)); c.stroke(); }
      else if (s.dg.boss >= 0) { c.strokeStyle = `rgba(255, 207, 64, ${.45 + .35 * Math.sin(t * 5)})`; c.lineWidth = 3; c.setLineDash([9, 7]); c.lineDashOffset = -t * 24; c.beginPath(); c.arc(q.x, q.y, 46, 0, TAU); c.stroke(); c.setLineDash([]); }
    }
    for (const q of h.spots) if (inView(q.x, q.y, 80) && q.k === 'dau') this.huntSign(q, h, t, boxes(q.x, q.y));
    old.dungeonGround.call(this, s, t, dt, inView);
  },
  // What the quarry left behind: scratches and a torn piece of itself, a stick with a rag beside them.
  huntSign(q, h, t, box) {
    const [a, b] = {vua: ['#7fc75c', '#c0e97c'], nhenchua: ['#e6e0f0', '#ffffff'], cua: ['#7fdcea', '#d8faff'], lo: ['#3a3440', '#ff8a3a'], nghe: ['#6cbf98', '#d6d9d8'], tuongquan: ['#b93636', '#f7d76d']}[h.boss] || ['#ffffff', '#ffffff'];
    for (const x of [-26, -14, -2]) for (let k = 0; k < 9; k++) box('rgba(30,18,20,.6)', x + k * 2, 14 - k * 3, 4, 4);
    box(INK, 4, 0, 24, 14); box(a, 5, 1, 22, 12); box(b, 7, 2, 11, 4); box(a, 22, 16, 7, 5); box(b, -30, 18, 5, 4);
    if (q.done) return;
    const u = Math.round(Math.sin(t * 4) * 3); box(INK, -7, -50 + u, 14, 24); box('#ffcf40', -5, -48 + u, 10, 13); box('#ffcf40', -5, -32 + u, 10, 4); box('#fff4b8', -5, -48 + u, 3, 13);
  },
  dungeonStairs(st, t) {
    if (!this.hunt) { old.dungeonStairs.call(this, st, t); return; }
    if (st.p > 0) { const c = this.ctx; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.ellipse(st.x, st.y, 70, 34, 0, 0, TAU); c.stroke(); c.strokeStyle = '#8df2ff'; c.lineWidth = 5; c.beginPath(); c.ellipse(st.x, st.y, 70, 34, 0, -Math.PI / 2, -Math.PI / 2 + TAU * st.p); c.stroke(); }
  },
  dungeonActors(s, me, t, dt, inView) {
    const h = s.dg.hunt;
    if (!h) { old.dungeonActors.call(this, s, me, t, dt, inView); return; }
    const c = this.ctx, add = [], put = (x, y, pad, draw) => { if (inView(x, y, pad)) add.push([y, draw]); };
    const {x: cx, y: cy} = h.camp;
    put(cx - 170, cy - 40, 120, () => c.drawImage(tent(), cx - 228, cy - 120)); put(cx + 176, cy - 70, 120, () => c.drawImage(tent(), cx + 118, cy - 150));
    put(cx + 12, cy - 60, 60, () => fire(boxAt(c, cx + 12, cy - 60), this.reduced ? 0 : t, 1.7)); put(cx - 96, cy - 104, 100, () => flag(boxAt(c, cx - 96, cy - 104), t));
    for (const q of h.spots) if (q.k === 'cu') put(q.x, q.y + 10, 90, () => this.huntCaged(q, t));
    let word = null;
    if (s.dg.stairs) { this.gateOpen = Math.min(1, (this.gateOpen || 0) + dt * 1.6); put(s.dg.stairs.x, s.dg.stairs.y - 20, 160, () => { const R = Quests.RANKS[Quests.get(h.quest)?.rank] || {}; word = gate(c, s.dg.stairs.x, s.dg.stairs.y - 20, t, this.gateOpen, 'VỀ HỘI', R.gate?.[3], R.gate); }); } else this.gateOpen = 0;
    // Mixed in with everybody else: drawn when the row they stand on comes up.
    const mix = this.roomThings; this.roomThings = (q, w, v, list) => list.push(...add);
    try { old.dungeonActors.call(this, s, me, t, dt, inView); } finally { this.roomThings = mix; if (Object.hasOwn(this, 'roomThings')) delete this.roomThings; }
    if (word) this.outlined(word.word, word.x, word.y + Math.sin(t * 4) * 2, word.color, 14);
    for (const q of this.hunt.pops) { q.t -= dt; if (q.t > 0 && q.p.alive) { const y = q.p.y - q.top - 14 - Math.min(1, (q.life - q.t) * 9) * 10; this.outlined(q.text, q.p.x, y, q.color, q.size); } }
    this.hunt.pops = this.hunt.pops.filter(q => q.t > 0);
  },
  // A lost hunter in a cage of branches. Stand by it to open it.
  huntCaged(q, t) {
    const c = this.ctx, box = boxAt(c, q.x, q.y);
    box('rgba(8,6,16,.4)', -30, 2, 62, 11);
    if (!q.done) {
      box(INK, -10, -30, 20, 32); box('#3f7d5e', -9, -16, 18, 17); box('#e8b48c', -8, -28, 16, 12); box('#4e3524', -9, -31, 18, 6); box(INK, -5, -23, 2, 3); box(INK, 3, -23, 2, 3);
      const w = Math.round(Math.sin(t * 9) * 2); box('#e8b48c', 9, -24 + w, 5, 9);
      for (const x of [-28, -15, -2, 11, 24]) { box(INK, x - 1, -47, 7, 56); box('#7a5334', x, -46, 5, 54); box('#bb9060', x, -46, 1, 54); }
      for (const y of [-48, 3]) { box(INK, -31, y - 1, 64, 8); box('#895f3c', -30, y, 62, 6); box('#bb9060', -30, y, 62, 1); }
      this.outlined('CỨU VỚI!', q.x, q.y - 58 + Math.round(Math.sin(t * 5) * 2), '#8dffb0', 13);
      if (q.p > 0) { c.lineWidth = 8; c.strokeStyle = INK; c.beginPath(); c.arc(q.x, q.y - 18, 44, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#5fd35a'; c.beginPath(); c.arc(q.x, q.y - 18, 44, -Math.PI / 2, -Math.PI / 2 + TAU * q.p); c.stroke(); }
    } else for (const [x, y, w, k] of [[-34, 4, 40, 6], [2, -4, 34, 6], [-10, 12, 44, 6]]) { box(INK, x - 1, y - 1, w + 2, k + 2); box('#7a5334', x, y, w, k); box('#bb9060', x, y, w, 1); }
  },
  dungeonMob(p, i, t, dt) {
    old.dungeonMob.call(this, p, i, t, dt);
    if (!this.hunt || !p.mood || !p.alive) return;
    const top = sheetOf(p.kind)?.top || 40;
    if (p.mood === 2) for (let k = 0; k < 3; k++) { const u = (t * .45 + k / 3) % 1; this.ctx.globalAlpha = Math.sin(u * Math.PI); this.outlined('z', p.x + 10 + u * 20, p.y - top * .7 - u * 26, '#cfe6ff', 11 + Math.round(u * 7)); this.ctx.globalAlpha = 1; }
    else if (p.mood === 4 && !this.reduced && Math.random() < dt * 26) this.particles.push({x: p.x + (Math.random() - .5) * p.r * 1.6, y: p.y + 22, vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 40, ttl: .4, color: Math.random() < .5 ? '#c9b48a' : '#8f7a5a', size: 5});
  },

  // Daylight, then an orange evening, then night with a lamp round every hunter.
  dungeonLight(s, target, Z, camX, camY, t, dt) {
    const h = s.dg.hunt;
    if (!h) { old.dungeonLight.call(this, s, target, Z, camX, camY, t, dt); return; }
    const c = this.ctx, k = night(s), e = dusk(s);
    if (s.mapTheme === 'dam') { c.fillStyle = 'rgba(150, 214, 220, .07)'; c.fillRect(0, 0, this.W, this.H); }
    if (e > 0) { c.fillStyle = `rgba(255, 122, 44, ${.17 * e})`; c.fillRect(0, 0, this.W, this.H); }
    if (k <= 0) return;
    const w = Math.round(this.W / 4), hh = Math.round(this.H / 4), f = w / this.W, el = this.dark ??= Object.assign(document.createElement('canvas'), {width: w, height: hh}), d = el.getContext('2d');
    d.globalCompositeOperation = 'copy'; d.fillStyle = `rgba(8, 12, 44, ${.66 * k})`; d.fillRect(0, 0, w, hh);
    d.globalCompositeOperation = 'destination-out';
    const lamp = (x, y, r, a) => { const px = (x - camX) * Z * f, py = (y - camY) * Z * f, pr = r * Z * f; if (px < -pr || py < -pr || px > w + pr || py > hh + pr) return; const g = d.createRadialGradient(px, py, pr * .1, px, py, pr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.5, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(px - pr, py - pr, pr * 2, pr * 2); };
    if (target) lamp(target.x, target.y, 400, 1);
    this.blastLight(lamp);
    for (const p of s.players) if (p.alive && p.team === 'hero' && p !== target) lamp(p.x, p.y, 230, .85);
    if (h.camp) lamp(h.camp.x + 12, h.camp.y - 70, 340, 1); this.trekLamps?.(s, lamp, t); if (s.dg.stairs) lamp(s.dg.stairs.x, s.dg.stairs.y - 50, 260, 1);
    c.imageSmoothingEnabled = true; c.drawImage(el, 0, 0, this.W, this.H); c.imageSmoothingEnabled = false;
  },

  // ---- Words on top: the quest instead of floors and waves ----------------------------------------------
  dungeonHud(s, me, t, dt) {
    const h = s.dg.hunt;
    if (!h) { old.dungeonHud.call(this, s, me, t, dt); return; }
    const c = this.ctx, HW = this.hudW, X = HW / 2, low = this.hudH - 576, {x: TX, w: TW, y: TY} = this.top, q = Hunt.QUESTS.find(o => o.id === h.quest);
    old.dungeonHud.call(this, {...awake(s), phase: s.phase === 'countdown' ? 'wait' : s.phase}, me, t, dt);
    if (s.phase === 'countdown') {
      c.fillStyle = 'rgba(12, 8, 22, .72)'; c.fillRect(0, low + 372, HW, 96); c.fillStyle = '#ffcf40'; c.fillRect(0, low + 372, HW, 3); c.fillRect(0, low + 465, HW, 3);
      this.outlined(q.title.toUpperCase(), X, low + 412, '#ffcf40', this.fit(30));
      this.outlined(Land.LANDS[q.land].name + ' · hạ ' + MOBS[q.boss].name, X, low + 436, '#f6eccb', this.fit(15));
      this.outlined('Nó sống đâu đó trong vùng này. Tìm dấu chân, lần theo.', X, low + 456, '#b9f0c4', this.fit(13));
      return;
    }
    if (s.phase !== 'play' || s.dg.intro) return;
    // The quest line: under the bar of the quarry while it fights.
    const fight = s.dg.boss >= 0 && s.players[s.dg.boss]?.alive;
    if (h.task !== this.hunt.task) { this.hunt.task = h.task; this.hunt.taskAt = 1; }
    this.hunt.taskAt = Math.max(0, this.hunt.taskAt - dt);
    if (!fight && h.task) {
      const size = this.fit(15), y = TY + 6; c.font = '900 ' + size + 'px VN, sans-serif';
      const w = Math.min(TW, c.measureText(h.task).width + 54), hot = this.hunt.taskAt > 0 && Math.floor(t * 10) % 2;
      c.fillStyle = 'rgba(16, 12, 26, .84)'; c.fillRect(TX - w / 2, y, w, 28); c.fillStyle = hot ? '#ffffff' : h.where === 'san' ? '#ff5a4a' : '#ffcf40'; c.fillRect(TX - w / 2, y, w, 2); c.fillRect(TX - w / 2, y + 26, w, 2);
      glyph(c, crown, TX - w / 2 + 18, y + 14, '#ffcf40', 2);
      c.save(); c.beginPath(); c.rect(TX - w / 2 + 30, y, w - 34, 28); c.clip(); this.outlined(h.task, TX + 12, y + 14 + size * .36, h.where === 'san' ? '#ffb0a0' : '#f6eccb', size); c.restore();
      // Sun or moon: how far the day has gone.
      const bw = Math.min(150, w - 40), u = clamp(h.dark, 0, 1), bx = TX - bw / 2; c.fillStyle = INK; c.fillRect(bx - 1, y + 32, bw + 2, 6); c.fillStyle = '#ffcf40'; c.fillRect(bx, y + 33, bw * u, 4); c.fillStyle = u < 1 ? '#ffe27a' : '#cfe0ff'; c.beginPath(); c.arc(bx + bw * u, y + 35, 6, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      if (u > .8 && u < 1) this.outlined('Sắp tối. Đêm xuống là nó đi tìm bạn', TX, y + 56, '#ffb27a', this.fit(12));
    }
  },
  // Arrows: a friend down, the gate home, the quarry once you know where it is, or the nearest sign.
  dungeonArrows(s, me, t) {
    const h = s.dg.hunt;
    if (!h) { old.dungeonArrows.call(this, s, me, t); return; }
    const meP = s.players[me];
    if (!meP) return;
    const goals = [];
    for (const p of s.players) if (p.team === 'hero' && !p.away && p !== meP && !p.alive) goals.push([p.x, p.y, '#5fd35a', '+']);
    if (s.dg.stairs) goals.push([s.dg.stairs.x, s.dg.stairs.y, '#8df2ff', '']);
    else if (h.known) goals.push([h.x, h.y, '#ff5a4a', '!']);
    else {
      const near = [...h.spots.filter(q => !q.done), ...h.tracks.filter(q => !q[5]).map(q => ({x: q[0], y: q[1]}))].sort((a, b) => Math.hypot(a.x - meP.x, a.y - meP.y) - Math.hypot(b.x - meP.x, b.y - meP.y))[0];
      if (near) goals.push([near.x, near.y, '#ffcf40', '?']);
    }
    const c = this.ctx, Z = this.zoom / this.ui, W = this.hudW, H = this.hudH;
    for (const [x, y, color, mark] of goals) {
      const px = (x - this.camX) * Z, py = (y - this.camY) * Z;
      if (px > 24 && px < W - 24 && py > 24 && py < H - 24) continue;
      const a = Math.atan2(py - H / 2, px - W / 2), k = Math.min((W / 2 - 40) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 44) / Math.abs(Math.sin(a) || 1e-6)), ax = Math.round(W / 2 + Math.cos(a) * k), ay = Math.max(this.top.y + 92, Math.round(H / 2 + Math.sin(a) * k)), push = Math.sin(t * 6) * 3;
      c.save(); c.translate(ax + Math.cos(a) * push, ay + Math.sin(a) * push); c.rotate(a);
      c.fillStyle = INK; c.beginPath(); c.moveTo(21, 0); c.lineTo(-10, -16); c.lineTo(-5, 0); c.lineTo(-10, 16); c.closePath(); c.fill();
      c.fillStyle = color; c.beginPath(); c.moveTo(16, 0); c.lineTo(-6, -11); c.lineTo(-2, 0); c.lineTo(-6, 11); c.closePath(); c.fill(); c.restore();
      const far = Math.round(Math.hypot(x - meP.x, y - meP.y) / 64);
      if (mark) this.outlined(mark, ax - Math.cos(a) * 18, ay - Math.sin(a) * 18 + 6, color, 16);
      this.outlined(far + ' bước', ax - Math.cos(a) * 44, ay - Math.sin(a) * 34 + 4, '#f6eccb', 11);
    }
  },
  // The map: the land itself, where somebody has been.
  dungeonMap(s, me, t, rx, ry, rw, rh, full) {
    const h = s.dg.hunt;
    if (!h) { old.dungeonMap.call(this, s, me, t, rx, ry, rw, rh, full); return; }
    const c = this.ctx, H = this.hunt, [a0, b0, a1, b1] = s.plan.view || [0, 0, COLS, ROWS], wide = Math.max(a1 - a0, (b1 - b0) * rw / rh), tall = wide * rh / rw, u0 = (a0 + a1 - wide) / 2, v0 = (b0 + b1 - tall) / 2;
    const k = rw / wide, X = x => rx + (x / T - u0) * k, Y = y => ry + (y / T - v0) * k;
    let fresh = false;
    for (const p of s.players) if (p.team === 'hero' && !p.away) { const cx = Math.floor(p.x / T), cy = Math.floor(p.y / T); if (p.fogAt === cx + cy * COLS) continue; for (let y = cy - 7; y <= cy + 7; y++) for (let x = cx - 10; x <= cx + 10; x++) if (x >= 0 && y >= 0 && x < COLS && y < ROWS && ((x - cx) / 10) ** 2 + ((y - cy) / 7) ** 2 <= 1 && !H.fog[x + y * COLS]) { H.fog[x + y * COLS] = 1; fresh = true; } }
    if (fresh || !H.drawn) { H.drawn = true; const v = H.veil.getContext('2d'); v.clearRect(0, 0, COLS, ROWS); v.fillStyle = 'rgba(16, 13, 26, .8)'; for (let i = 0; i < H.fog.length; i++) if (!H.fog[i]) v.fillRect(i % COLS, Math.floor(i / COLS), 1, 1); }
    const seen = (x, y) => H.fog[Math.floor(x / T) + Math.floor(y / T) * COLS];
    c.save();
    c.fillStyle = '#14101de6'; c.fillRect(rx - 4, ry - 4, rw + 8, rh + 8); c.strokeStyle = '#d6961e'; c.lineWidth = 2; c.strokeRect(rx - 2, ry - 2, rw + 4, rh + 4);
    c.imageSmoothingEnabled = false; c.beginPath(); c.rect(rx, ry, rw, rh); c.save(); c.clip(); for (const el of [H.land, H.veil]) c.drawImage(el, rx - u0 * k, ry - v0 * k, COLS * k, ROWS * k); c.restore();
    const dot = (x, y, color, r) => { c.fillStyle = INK; c.fillRect(Math.round(x - r - 1), Math.round(y - r - 1), r * 2 + 2, r * 2 + 2); c.fillStyle = color; c.fillRect(Math.round(x - r), Math.round(y - r), r * 2, r * 2); };
    const u = full ? 2 : 1;
    if (h.known || h.met) for (const q of h.tracks) if (seen(q[0], q[1])) { c.fillStyle = q[4] ? '#ff6a5a' : 'rgba(40,20,20,.8)'; c.fillRect(X(q[0]) - u / 2, Y(q[1]) - u / 2, u, u); }
    for (const q of h.traps) if (seen(q.x, q.y)) dot(X(q.x), Y(q.y), q.off > 0 ? '#5b6278' : '#d5dbe8', u * 1.5);
    for (const q of s.chests) if (!q.opened && seen(q.x, q.y)) dot(X(q.x), Y(q.y), '#ffcf40', u * 2);
    for (const q of h.spots) if (!q.done && seen(q.x, q.y)) dot(X(q.x), Y(q.y), q.k === 'cu' ? '#5fd35a' : '#ffe27a', u * 2);
    if (h.camp) dot(X(h.camp.x), Y(h.camp.y), '#ff9a3a', u * 2.5); this.trekMap?.(s, X, Y, dot, t, u, full);
    if (full) s.plan.rooms.forEach((r, n) => { if (s.dg.seen[n] === '3') this.outlined(r.name, X(r.x * (r.x < COLS ? T : 1)), Y(r.y * (r.y < ROWS ? T : 1)) - 8, '#f6eccb', 11); });
    s.players.forEach((p, i) => {
      if (p.tankId === 'mob' || p.away) return;
      const r = full ? 5 : i === me ? 3.2 : 2.6; c.fillStyle = INK; c.beginPath(); c.arc(X(p.x), Y(p.y), r + 1.5, 0, TAU); c.fill(); c.fillStyle = !p.alive ? '#ff5a4f' : i === me ? '#ffffff' : '#64f4ff'; c.beginPath(); c.arc(X(p.x), Y(p.y), r, 0, TAU); c.fill();
      if (full) this.outlined(i === me ? 'BẠN' : p.name, X(p.x), Y(p.y) + 16, i === me ? '#ffe875' : '#64f4ff', 11);
    });
    if (h.known && !s.dg.stairs) { const b = 1 + .18 * Math.sin(t * 6), r = (full ? 9 : 6) * b; c.fillStyle = INK; c.beginPath(); c.arc(X(h.x), Y(h.y), r + 2, 0, TAU); c.fill(); c.fillStyle = '#c5233a'; c.beginPath(); c.arc(X(h.x), Y(h.y), r, 0, TAU); c.fill(); glyph(c, crown, X(h.x), Y(h.y), '#ffe27a', full ? 2 : 1); if (full) this.outlined(MOBS[h.boss].name, X(h.x), Y(h.y) - 15, '#ff9a8a', 13); }
    if (s.dg.stairs) dot(X(s.dg.stairs.x), Y(s.dg.stairs.y), Math.floor(t * 4) % 2 ? '#8df2ff' : '#ffffff', u * 3);
    if (!full) {
      c.fillStyle = 'rgba(20, 16, 29, .88)'; c.fillRect(rx - 2, ry + rh + 4, rw + 4, 20); c.strokeStyle = '#d6961e'; c.lineWidth = 1.5; c.strokeRect(rx - 2, ry + rh + 4, rw + 4, 20);
      c.font = '900 11px VN, sans-serif'; c.textAlign = 'left'; c.fillStyle = '#ffcf40'; c.fillText(s.plan.rooms[s.dg.room]?.name || Land.LANDS[s.plan.land].name, rx + 5, ry + rh + 18, rw - (this.pad ? 8 : 34));
      if (!this.pad) { c.textAlign = 'right'; c.fillStyle = '#7dd3fc'; c.fillText('[M]', rx + rw - 5, ry + rh + 18); }
    }
    c.restore();
  },

  dungeonBurst(ev) {
    const {x, y, type, player, item} = ev;
    if (!this.hunt) return old.dungeonBurst.call(this, ev);
    const p = this.s.players[player], me = this.s.players[this.me], close = !me || Math.hypot(me.x - x, me.y - y) < 900, top = p?.kind ? sheetOf(p.kind)?.top || 40 : 50;
    const pop = (text, color, size, life = .8) => { if (p) this.hunt.pops.push({p, text, color, size, t: life, life, top}); };
    const say = (text, color, ttl = 1.4) => this.labels.push({x, y: y - 44, text, color, ttl}), play = n => { const now = performance.now(), last = this.played ??= {}; if (now - (last[n] || 0) > 70) { last[n] = now; this.sound(n); } };
    const shout = (text, color) => { this.banner = {text, ttl: 2.6}; this.bannerColor = color; };
    switch (type) {
      case 'giatminh': if (close) { pop('!', '#ff5a4a', 26, .6); play('dot'); } return true;
      case 'lenlut': pop(p?.kind && MOBS[p.kind].big === 2 ? 'ĐÁNH LÉN! ×3' : 'ĐÁNH LÉN!', '#ffcf40', 16, 1); play('nesat'); return true;
      case 'bochay': shout('NÓ BỎ CHẠY!', '#ff9a7a'); play('gam'); return true;
      case 'mathoi': if (close) pop('?', '#cfe6ff', 24, 1.2); return true;
      case 'sapbay': say('SẬP BẪY!', '#8df2ff', 1.6); play('cong'); this.blast('bui', x, y, 70, {heavy: true}); if (!this.reduced) this.shake = Math.max(this.shake, .5); return true;
      case 'dem': shout('ĐÊM XUỐNG · NÓ ĐANG TÌM BẠN', '#cfe0ff'); play('trumRa'); return true;
      case 'vetrai': shout('TỈNH DẬY Ở TRẠI', '#8dffb0'); play('co'); return true;
      case 'timra': shout(String(item).toUpperCase(), '#ffcf40'); play('qday'); return true;
      case 'dauvet': say(item === 'du' ? 'ĐÃ BIẾT NÓ Ở ĐÂU!' : 'DẤU VẾT ' + item, '#ffe27a', 1.6); play(item === 'du' ? 'sach' : 'nutthe'); return true;
      case 'cuunguoi2': say('CẢM ƠN! NÓ Ở ĐẰNG KIA KÌA!', '#8dffb0', 2.2); play('sach'); this.blast('bui', x, y, 60); return true;
      case 'mocong2': shout('CỔNG VỀ HỘI ĐÃ MỞ', '#8df2ff'); play('mocong'); return true;
    }
    return old.dungeonBurst.call(this, ev);
  },
  areaBanner(s, meP, dt) {
    if (!s.dg?.hunt) { old.areaBanner.call(this, s, meP, dt); return; }
    if (!this.banner || (this.banner.ttl -= dt) <= 0) return;
    const c = this.ctx, X = this.top.x, Y = this.top.y + (s.dg.boss >= 0 ? 96 : 74), a = Math.min(1, this.banner.ttl * 2, (2.6 - this.banner.ttl) * 6), size = this.fit(24);
    c.save(); c.globalAlpha = a; c.font = '900 ' + size + 'px VN, sans-serif'; const w = c.measureText(this.banner.text).width;
    c.fillStyle = 'rgba(20, 16, 29, .6)'; c.fillRect(X - w / 2 - 46, Y, w + 92, 38); c.fillStyle = this.bannerColor; c.fillRect(X - w / 2 - 38, Y + 18, 24, 2); c.fillRect(X + w / 2 + 14, Y + 18, 24, 2);
    this.outlined(this.banner.text, X, Y + 19 + size * .36, this.bannerColor, size); c.restore();
  }
});
globalThis.HuntArt = {gate, base: old, tent, fire, awake, night, boxAt};
})();
