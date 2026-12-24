// Hội Thợ Săn: what "Chuyến Bay 07" looks like (flight.js tells it): a room whose window is a drawing,
// the plane cut open with the evening going by outside, the wreck on the island, the yard under the
// loudspeakers. Adds things, light and sounds to trek-art.js; changes no rule.
(() => {
'use strict';
const {INK, T, TAU, clamp, once, canvas, BITS} = Arena.dungeonKit, {boxAt, goods, flame, piece} = HuntArt, P = Arena.prototype, old = {};
for (const k of ['dungeonFocus', 'trekThing', 'trekBlock', 'trekLamps', 'trekOver', 'trekFolk', 'taleGround', 'dungeonGround', 'dungeonLight', 'dungeonBurst', 'dungeonStart']) old[k] = P[k];
const mine = s => s?.tale?.quest === 'dao', two = v => Math.round(v / 2) * 2, near = (p, q, r) => Math.hypot(p.x - q.x, p.y - q.y) < r;
const rnd = (x, s = 0) => { let h = Math.imul((x | 0) + 7, 374761393) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const one = (s, k) => s.dg?.trek?.things.find(q => q.k === k), soft = (el, name, goal, dt, speed = 3) => el[name] = (el[name] ?? goal) + clamp(goal - (el[name] ?? goal), -dt * speed, dt * speed);
Object.assign(BITS, {cuongve: ['#faeabc', '#ecd08c', '#94683c'], soatve: ['#faeabc', '#3c4276', '#ffd76a']});
// The rows and columns the two rooms take up (flight.js: MAKE).
const ROOM = [41 * T, 21 * T, 55 * T, 28 * T], HOLD = [22 * T, 22 * T, 29 * T, 27 * T], CABIN = [31 * T, 22 * T, 62 * T, 27 * T], NOSE = [64 * T, 22 * T, 69 * T, 27 * T], AISLE = [[29 * T, 24 * T, 31 * T, 25 * T], [62 * T, 24 * T, 64 * T, 25 * T]];
const DOOR = {x: 53 * T, y: 21 * T}, HOLE = {x: DOOR.x, y: DOOR.y - 66}, HATCH = 32.2 * T, LEVERS = [31.5 * T, 32.9 * T];

const steam = (c, x, y, t, heat, n = 3, tone = '#ffffff') => { for (let k = 0; k < n; k++) { const u = (t * .55 + k / n) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .5 * heat; c.fillStyle = tone; c.fillRect(two(x + Math.sin(u * 7 + k * 2) * 6), two(y - u * 30), 4, 4); } c.globalAlpha = 1; };
// Sound you can see: arcs that leave a loudspeaker.
const waves = (c, x, y, a, t, big, color = '255, 214, 130') => { for (let k = 0; k < 3; k++) { const u = (t * 1.3 + k / 3) % 1; c.strokeStyle = `rgba(${color}, ${(1 - u) * .8 * big})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 8 + u * 34 * big, a - .6, a + .6); c.stroke(); } };
const speaks = s => [s.tale.bark?.who, s.tale.line?.who].some(k => k === 'loadao' || k === 'loasoat');
// A soft round of mist, once; drawn large and often.
const mist = () => once('suong 07', () => canvas(256, 128, c => { const g = c.createRadialGradient(128, 64, 4, 128, 64, 128); g.addColorStop(0, 'rgba(214, 210, 246, .55)'); g.addColorStop(.6, 'rgba(190, 190, 236, .2)'); g.addColorStop(1, 'rgba(190, 190, 236, 0)'); c.setTransform(1, 0, 0, .5, 0, 32); c.fillStyle = g; c.fillRect(0, -64, 256, 256); }));
const cloud = k => once('may 07 ' + k, () => canvas(300, 110, c => {
  for (const [pass, tone] of [[0, '#c98a9a'], [1, '#f2c0a0'], [2, '#ffe6c4']]) { c.fillStyle = tone; for (let i = 0; i < 9; i++) { const x = 40 + i * 27 + rnd(k * 9 + i) * 14, r = (16 + rnd(k * 9 + i, 2) * 26) * (1 - Math.abs(i - 4) * .1); const y = 74 - r * .5 + pass * -7; for (let v = -r; v < r * .6; v += 2) { const w = Math.sqrt(Math.max(0, r * r - v * v)) * (1 - pass * .16); c.fillRect(two(x - w), two(y + v), two(w * 2), 2); } } }
}));

// ==== The room without a window ==============================================================================
function room(A, s, q, t) {
  const c = A.ctx, [x0, y0, x1, y1] = ROOM, W = A.W / A.zoom, H = A.H / A.zoom, L = A.camX - 40, U = A.camY - 40, R = A.camX + W + 40, D = A.camY + H + 40, bar = (tone, x, y, w, h) => { c.fillStyle = tone; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  for (const [a, b, u, v] of [[L, U, R, y0 - 100], [L, y0 - 100, x0, D], [x1, y0 - 100, R, D], [x0, y1, x1, D]]) if (u > a && v > b) bar('#0d0913', a, b, u - a, v - b);
  for (let x = x0; x < x1; x += 128) goods(c, 'tuongvai', x, y0 - 104);
  // The edges of the cut: a beam over the paper, thin side walls, a low front wall.
  bar(INK, x0 - 18, y0 - 126, x1 - x0 + 36, 16); bar('#6b4a30', x0 - 16, y0 - 124, x1 - x0 + 32, 10); bar('#a57c4e', x0 - 16, y0 - 124, x1 - x0 + 32, 3);
  for (const [x, f] of [[x0 - 18, 1], [x1 - 12, 0]]) { bar(INK, x, y0 - 112, 30, y1 - y0 + 130); bar('#5a3d2a', x + 2, y0 - 110, 26, y1 - y0 + 124); bar('#8c623c', x + (f ? 2 : 24), y0 - 110, 4, y1 - y0 + 124); bar('#3f2a1e', x + (f ? 22 : 2), y0 - 110, 6, y1 - y0 + 124); }
  bar(INK, x0 - 18, y1 - 12, x1 - x0 + 36, 32); bar('#a57c4e', x0 - 16, y1 - 10, x1 - x0 + 32, 5); bar('#8c623c', x0 - 16, y1 - 5, x1 - x0 + 32, 6); bar('#5a3d2a', x0 - 16, y1 + 1, x1 - x0 + 32, 17);
  c.fillStyle = 'rgba(8, 6, 16, .28)'; c.fillRect(x0 + 12, y0 + 12, x1 - x0 - 24, 10); c.fillRect(x0 + 12, y0 + 22, 8, y1 - y0 - 34);
  // What hangs there.
  const wall = y0 - 6; goods(c, 'cuaso', 45.3 * T, wall - 96, 56, 0);
  for (const x of [2746, 3053]) goods(c, 'dentuong' + (Math.sin(t * 13 + x) > -.96 || q.night < 1 ? 1 : 0), x, wall - 84, 13, 0);
  goods(c, 'loatuong', 3158, wall - 98, 22, 0); if (s.tale.line?.who === 'loaphong' && !A.reduced) waves(c, 3158, wall - 80, Math.PI / 2, t, .8);
  goods(c, 'khunganh' + (q.anh ? 0 : 1), 50.4 * T, wall - 84, 23, 0);
  goods(c, q.open ? 'cua4mo' : 'cua4', DOOR.x, y0 + 5, 38, 116);
  if (!q.open && q.eye === 1) { const b = boxAt(c, HOLE.x, HOLE.y), look = Math.round(Math.sin(t * 1.7) * 2), blink = Math.floor(t * 3.1) % 9 === 0; b('#f4bf5a', -6, blink ? -1 : -6, 12, blink ? 2 : 12); if (!blink) { b('#fff0b0', -5, -5, 10, 9); b('#120c18', -2 + look, -3, 5, 6); b('#ffffff', -4 + look, -4, 2, 2); } }
}
// ==== The plane ==============================================================================================
// The evening outside goes by from right to left; 18:06 never comes nearer or farther.
function sky(A, t) {
  const c = A.ctx, W = A.W / A.zoom, H = A.H / A.zoom, L = A.camX - 40, U = A.camY - 40, tones = ['#2e1f52', '#4a2c68', '#73397a', '#a34a78', '#d3646a', '#f08a5c', '#ffb46a'], y0 = 17.5 * T, step = 118;
  tones.forEach((tone, k) => { c.fillStyle = tone; const a = k ? y0 + k * step - step : U; c.fillRect(L, a, W + 80, k === tones.length - 1 ? 2000 : k ? step + 1 : y0 - U + 1); });
  c.fillStyle = 'rgba(255, 246, 214, .95)'; const sx = A.camX + W * .72, sy = 28.6 * T; c.beginPath(); c.arc(sx, sy, 34, 0, TAU); c.fill(); c.fillStyle = 'rgba(255, 226, 150, .25)'; c.beginPath(); c.arc(sx, sy, 56, 0, TAU); c.fill();
  const go = A.reduced ? 0 : t; for (let k = 0; k < 9; k++) { const deep = .4 + rnd(k, 5) * .8, span = 5200, x = ((rnd(k, 6) * span - go * 150 * deep) % span + span) % span + 16 * T - 700, y = (k % 2 ? 17.2 + rnd(k, 7) * 1.6 : 27.6 + rnd(k, 7) * 2) * T; c.globalAlpha = .5 + deep * .35; c.drawImage(cloud(k % 4), Math.round(x), Math.round(y)); } c.globalAlpha = 1;
}
const hull = () => once('than 07', () => {   // the skin of the plane and the thickness of its walls, everything but the rooms
  const x0 = 20.2 * T, y0 = 19.9 * T, x1 = 71 * T, y1 = 27.9 * T;
  return Object.assign(canvas(x1 - x0, y1 - y0, c => {
    const w = x1 - x0, h = y1 - y0, shape = d => { c.beginPath(); c.moveTo(90 + d, d); c.lineTo(w - 210, d); c.quadraticCurveTo(w - d, d + 30, w - d, h * .56); c.quadraticCurveTo(w - d, h - d, w - 210, h - d); c.lineTo(90 + d, h - d); c.quadraticCurveTo(d, h - d, d, h * .5); c.quadraticCurveTo(d, d, 90 + d, d); c.closePath(); };
    for (const [d, tone] of [[0, INK], [3, '#eef2f6'], [10, '#b7c4d0'], [15, '#c8463c'], [22, '#8f2f34'], [24, '#dfe6ec'], [30, INK], [32, '#5c6c82']]) { shape(d); c.fillStyle = tone; c.fill(); }
    c.save(); shape(34); c.clip(); for (let x = 0; x < w; x += 64) { c.fillStyle = 'rgba(16, 14, 32, .22)'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(255, 255, 255, .1)'; c.fillRect(x + 3, 0, 2, h); for (let y = 40; y < h; y += 26) { c.fillStyle = 'rgba(16, 14, 32, .35)'; c.fillRect(x + 9, y, 3, 3); c.fillStyle = 'rgba(255, 255, 255, .3)'; c.fillRect(x + 9, y, 2, 1); } } c.restore();
    c.globalCompositeOperation = 'destination-out'; for (const [a, b, u, v] of [HOLD, CABIN, NOSE, ...AISLE]) c.fillRect(a - x0, b - y0, u - a, v - b);
  }), {at: [x0, y0]});
});
function plane(A, s, q, t, dt) {
  const c = A.ctx, el = hull(), shut = soft(A, 'cabin', q.dark ? 1 : 0, dt, 2.4), W = A.W / A.zoom, bar = (tone, x, y, w, h) => { c.fillStyle = tone; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // The rooms are holes in the hull: what is painted there already stays.
  c.save(); c.beginPath(); c.rect(A.camX - 40, A.camY - 40, W + 80, A.H / A.zoom + 80); for (const [a, b, u, v] of [HOLD, CABIN, NOSE, ...AISLE]) { c.moveTo(a, b); c.lineTo(a, v); c.lineTo(u, v); c.lineTo(u, b); c.closePath(); } c.clip(); sky(A, t); c.drawImage(el, Math.round(el.at[0]), Math.round(el.at[1])); c.restore();
  const [x0, y0, x1, y1] = CABIN, top = y0 + 2;
  c.save(); c.beginPath(); c.rect(x0, y0 - 114, x1 - x0, 120); c.clip(); for (let x = x0 + 64; x < x1; x += 192) goods(c, 'thanbay', x, top - 112); goods(c, 'thanbay', x0 - 128, top - 112); c.restore();
  for (const [a, b] of [[HOLD[0], HOLD[2]], [NOSE[0], NOSE[2]]]) { bar(INK, a, y0 - 78, b - a, 82); bar('#7d8da2', a, y0 - 75, b - a, 74); bar('#aab8c6', a, y0 - 75, b - a, 5); bar('#5c6c82', a, y0 - 12, b - a, 12); for (let x = a + 20; x < b; x += 64) { bar('rgba(16,14,32,.3)', x, y0 - 70, 4, 58); bar('rgba(255,255,255,.2)', x + 4, y0 - 70, 2, 58); } }
  // The evening falls in through the windows and lies on the floor, until somebody turns it off.
  if (shut < .98) for (let x = x0 + 64 + 48; x < x1; x += 96) { c.fillStyle = `rgba(255, 176, 96, ${.15 * (1 - shut)})`; c.beginPath(); c.moveTo(x - 17, y0 + 4); c.lineTo(x + 17, y0 + 4); c.lineTo(x - 24, y0 + 150); c.lineTo(x - 70, y0 + 150); c.closePath(); c.fill(); }
  c.fillStyle = 'rgba(8, 6, 16, .3)'; for (const [a, b, u] of [HOLD, CABIN, NOSE]) c.fillRect(a, b + 4, u - a, 9);
  // The back door and its two levers.
  goods(c, q.open ? 'cuabay1' : 'cuabay0', HATCH, y0 + 4, 48, 116);
  LEVERS.forEach((x, k) => goods(c, 'can' + (q.open || s.tale.plates?.look === 'can' && s.tale.plates.list[k]?.on ? 1 : 0), x + (k ? 26 : -26), y0 + 14, 25, 82));
  // In the last minute a red lamp turns over them: that is where to go.
  if (q.red && !q.open) { const on = A.reduced ? .8 : .5 + .5 * Math.sin(t * 9), b = boxAt(c, HATCH, y0 - 118); b(INK, -9, -7, 18, 13); b('#7a2a34', -7, -5, 14, 9); b(on > .5 ? '#ff6a4a' : '#c8463c', -5, -5, 10, 7); b('#ffd0b0', -3, -4, 3, 2); }
  goods(c, 'mui07', 66.5 * T, 22 * T, 0, 15);
  // Small lights along the aisle run towards the tail when it is dark.
  if (shut > .05) for (let k = 0, n = 30; k < n; k++) { const x = x0 + 30 + k * 66, on = ((k + Math.floor(t * 7)) % 6 + 6) % 6 === 0; for (const y of [24 * T - 5, 25 * T + 2]) { bar(INK, x - 1, y - 1, 10, 5); bar(on ? '#ff8a6a' : '#7a2a34', x, y, 8, 3); } }
  if (q.open && !A.reduced) for (let k = 0; k < 3; k++) if (Math.random() < dt * 40) A.particles.push({x: HATCH + (Math.random() - .5) * 700, y: y0 + 40 + Math.random() * 260, vx: 0, vy: -60, ttl: .5, color: Math.random() < .5 ? '#ffffff' : '#ffe0b0', size: 3, pull: 1});
}

Object.assign(P, {
  dungeonStart(s) { old.dungeonStart.call(this, s); this.cabin = undefined; this.veilNow = undefined; },
  // Two small places: the eye stays inside them instead of looking at the dark beside the wall.
  dungeonFocus(s, target) {
    const at = old.dungeonFocus.call(this, s, target), box = !mine(s) || !target ? null : s.mapTheme === 'nhakhach' ? [ROOM[0] - 40, ROOM[1] - 150, ROOM[2] + 40, ROOM[3] + 50] : s.mapTheme === 'maybay' ? [20 * T, 19 * T, 71.4 * T, 28.6 * T] : null;
    if (!box) return at; const Z = this.dungeonZoom(s), w = this.W / Z / 2, h = this.H / Z / 2, hold = (v, a, b, r) => b - a < r * 2 ? (a + b) / 2 : clamp(v, a + r, b - r);
    return {x: hold(at.x, box[0], box[2], w), y: hold(at.y, box[1], box[3], h)};
  },
  dungeonGround(s, t, dt, inView) {
    const q = mine(s) && one(s, s.mapTheme === 'nhakhach' ? 'phong' : 'than');
    if (q) { if (q.k === 'phong') room(this, s, q, t); else plane(this, s, q, t, dt); }
    const p = one(s, 'caubien'); if (p) goods(this.ctx, 'caubien', p.x, p.y, 110, 54);
    old.dungeonGround.call(this, s, t, dt, inView);
  },
  // "Everybody to their own seat": each place on the floor has a number, and a clock round it.
  taleGround(s, t, inView) {
    old.taleGround.call(this, s, t, inView); const w = mine(s) && s.tale.plates; if (!w || w.look !== 'ghe' || s.mapTheme !== 'thaploa') return;
    const c = this.ctx; w.list.forEach((q, k) => { if (!inView(q.x, q.y, 90)) return; const late = w.p > .7 && Math.floor(t * 12) % 2, b = boxAt(c, q.x, q.y); c.fillStyle = q.on ? 'rgba(95, 211, 90, .3)' : late ? 'rgba(255, 90, 74, .45)' : 'rgba(16, 12, 40, .5)'; c.beginPath(); c.ellipse(q.x, q.y + 6, 44, 22, 0, 0, TAU); c.fill(); b(INK, -21, -30, 42, 6); b('#8fa6e6', -20, -29, 40, 3); b(INK, -21, -24, 5, 18); b(INK, 16, -24, 5, 18); this.outlined(String(k + 1), q.x, q.y + 17, q.on ? '#c8f58a' : '#ffffff', 26); });
  },
  trekBlock(w, s, t, put) { if (s.mapTheme !== 'nhakhach' && s.mapTheme !== 'maybay' && s.mapTheme !== 'thaploa') old.trekBlock.call(this, w, s, t, put); },
  trekThing(q, s, t, put, quiet) {
    const c = this.ctx, {x, y} = q, stand = (name, ax, ay, dy = 0, key = 0, pad = 160) => put(x, y + dy + key, pad, () => goods(c, name, x, y + dy, ax, ay));
    switch (q.k) {
      case 'phong': case 'than': case 'buonglai': case 'caubien': return;   // painted with the ground
      // ---- Room 4
      case 'giuong': { const xep = q.n > 3 ? 'xep' : ''; put(x, y - 30, 120, () => goods(c, 'giuong' + xep, x, y, 37, 47)); put(x, y + 24, 120, () => goods(c, 'chan' + xep, x, y, 37, 7)); return; }
      case 'chaucay': stand('chaucay' + (q.heo ? 1 : 0), 40, 96); return;
      case 'bantiep': stand('bantiep', 70, 82, -28); return;
      case 'khaykhan': put(x, y + 12, 120, () => { goods(c, 'khaykhan', x, y + 12, 32, 66); steam(c, x, y - 48, quiet ? 1 : t, 1, 4, '#e6dcff'); }); return;
      case 'vali': stand('vali' + q.n, 99, 77 + (q.n < 5 ? 0 : q.n < 7 ? 22 : 50), 18); return;   // one for everybody, piled up
      case 'tra': put(x, y, 80, () => { goods(c, 'tra' + q.n, x, y, 30 + (q.n - 4) * 5.5, 26); steam(c, x, y - 22, quiet ? 1 : t, 1, 4); }); return;
      // ---- The plane
      case 'ghe': { const seat = q.own && s.players.some(p => p.team === 'hero' && !p.away && near(p, q, 30));
        put(x, y - 8, 90, () => { goods(c, 'ghe07' + (q.who || 0), x, y, 30, 38); if (q.who && !quiet) for (let k = 0; k < 2; k++) { const u = (t * .32 + k / 2 + rnd(q.n) * 9) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .9; this.outlined('z', x + 12 + u * 14, y - 34 - u * 22, '#cfe6ff', 9 + Math.round(u * 5)); c.globalAlpha = 1; } });
        if (seat) put(x, y + 24, 90, () => goods(c, 'ghe076', x, y, 30, 38)); return; }
      case 'thungno': put(x, y + 6, 150, () => { if (q.hot) { const g = c.createRadialGradient(x, y - 44, 8, x, y - 44, 150); g.addColorStop(0, `rgba(255, 170, 60, ${.5 + .16 * Math.sin(t * 9)})`); g.addColorStop(1, 'rgba(255, 120, 40, 0)'); c.fillStyle = g; c.fillRect(x - 150, y - 194, 300, 300); } goods(c, 'thungno' + (q.hot ? 1 : 0), x, y + 6, 70, 94); if (q.hot) steam(c, x, y - 60, quiet ? 1 : t * 1.4, 1, 5, '#ffb45a'); }); return;
      case 'kienhang': stand('kien' + (q.look || 0) % 3, 40, 70, 5); return;
      case 'vach': put(x, y + 34, 160, () => goods(c, 'vach' + (q.shut ? 1 : 0), x, y + 34, 75, 122)); return;
      // ---- The island, and the tower
      case 'xac': stand('xac07', 160, 186, 0, 0, 340); return;
      case 'trai': put(x, y, 260, () => { goods(c, 'trai12', x, y, 112, 128); flame(c, x + 86, y - 18, quiet ? 0 : t, .8); }); return;
      case 'cotloa': put(x, y, 260, () => {
        goods(c, 'cotloa', x, y, 49, 190); const loud = speaks(s), on = q.on === undefined ? 1 : q.on;
        if (on) { const b = boxAt(c, x, y); if (Math.sin(t * 5) > 0) b('#ff6a4a', -6, -84, 4, 4); if (!quiet) { waves(c, x + 24, y - 142, 0, t, loud ? 1 : .35); waves(c, x - 26, y - 138, Math.PI, t, loud ? 1 : .35); } }
      }); return;
      case 'thap': put(x, y - 30, 420, () => {
        goods(c, 'thaploa' + (q.lit ? 1 : 0), x, y - 22, 136, 359); if (!q.lit) return; const b = boxAt(c, x, y - 22);
        if (Math.sin(t * 2.4) > .2) { b('#ff5a4a', -4, -357, 9, 9); b('#ffd0c0', -2, -355, 4, 4); }
        const loud = speaks(s); if (loud && !quiet) for (const [a, d, f] of [[-74, -204, Math.PI], [74, -204, 0], [-56, -262, Math.PI], [56, -254, 0]]) waves(c, x + a, y - 22 + d, f, t, 1);
      }); return;
      case 'mayghi': put(x, y - 8, 160, () => goods(c, 'maiche1', x, y + 6, 70, 134)); put(x, y, 110, () => { goods(c, 'mayghi', x, y, 47, 76); const turn = q.on && !quiet ? t * 2.6 : .4; for (const d of [-17, 17]) { c.save(); c.translate(Math.round(x + d), y - 57); c.rotate(Math.round(turn / (TAU / 24)) * (TAU / 24)); goods(c, 'cuonbang', 0, 0, 14, 14); c.restore(); } if (q.on) { const b = boxAt(c, x, y); b(Math.sin(t * 6) > 0 ? '#ff5a4a' : '#7a2a24', 30, -72, 4, 4); } }); return;
      case 'micro': put(x, y - 8, 160, () => goods(c, 'maiche0', x, y + 10, 70, 134)); put(x, y + 12, 90, () => { if (q.on) { const g = c.createRadialGradient(x, y - 40, 4, x, y - 40, 80); g.addColorStop(0, 'rgba(255, 220, 120, .55)'); g.addColorStop(1, 'rgba(255, 220, 120, 0)'); c.fillStyle = g; c.fillRect(x - 80, y - 120, 160, 160); } goods(c, 'micro', x, y + 12, 17, 66); }); return;
      case 'thuyen': put(x, y + 20, 160, () => { const up = quiet ? 0 : Math.round(Math.sin(t * 1.8) * 2); c.fillStyle = 'rgba(230, 246, 250, .55)'; for (let k = 0; k < 4; k++) { const u = (t * .3 + k / 4) % 1, w = 70 + u * 60; c.globalAlpha = (1 - u) * .8; c.fillRect(two(x - w), two(y + 30 + u * 16), two(20 + u * 16), 2); c.fillRect(two(x + w - 20), two(y + 30 + u * 16), two(20 + u * 16), 2); } c.globalAlpha = 1; goods(c, 'thuyen' + (q.n || 0), x, y + up, 92, 60); }); return;   // 1 to 4 people, a case on every place left; 5: only cases
    }
    old.trekThing.call(this, q, s, t, put, quiet);
  },
  // Wires from pole to pole, and mist that has not moved for seven years.
  trekOver(s, me, t, inView) {
    if (mine(s) && s.mapTheme === 'thaploa' && s.dg?.trek) {
      const c = this.ctx, l = s.dg.trek.things.filter(q => q.k === 'cotloa').map(q => [q.x, q.y - 176]), tower = one(s, 'thap'); if (tower) l.push([tower.x - 40, tower.y - 236]);
      for (let k = 1; k < l.length; k++) { const [a, b] = l[k - 1], [u, v] = l[k], sag = Math.hypot(u - a, v - b) * .1 + (this.reduced ? 0 : Math.sin(t * .9 + k) * 5); for (const [wide, tone] of [[5, 'rgba(16, 12, 26, .85)'], [2, '#6a6488']]) { c.strokeStyle = tone; c.lineWidth = wide; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + u) / 2, (b + v) / 2 + sag, u, v); c.stroke(); } }
      const thick = clamp((s.dg.hunt.dark - .12) / .6, 0, 1); if (thick > .02) { const el = mist(); for (let k = 0; k < 16; k++) { const w = 620 + rnd(k, 3) * 520, x = ((rnd(k, 1) * 84 * T + t * (10 + rnd(k, 4) * 16)) % (88 * T)) - 2 * T, y = (15 + rnd(k, 2) * 25) * T; if (!inView(x + w / 2, y + w / 5, w / 2)) continue; c.globalAlpha = thick * (.5 + .16 * Math.sin(t * .4 + k)); c.drawImage(el, Math.round(x), Math.round(y), w, w * .42); } c.globalAlpha = 1; }
    }
    old.trekOver.call(this, s, me, t, inView);
  },
  trekFolk(f, t, meP) {
    old.trekFolk.call(this, f, t, meP); if (!f.masked) return;
    const b = boxAt(this.ctx, Math.round(f.x), Math.round(f.y + 14)), w = Math.cos(f.a || 0) < -.05 ? -1 : 1; b(INK, -9 + w, -36, 18, 9); b('#8a74c4', -8 + w, -35, 16, 7); b('#b4a4e4', -8 + w, -35, 16, 2); for (const d of [-5, 2]) { b('#35245a', d + w, -32, 1, 1); b('#35245a', d + 1 + w, -31, 2, 1); b('#35245a', d + 3 + w, -32, 1, 1); }
  },

  // ---- Light. Inside there is no weather: a veil of one colour with the lamps cut out of it.
  trekLamps(s, lamp, t) {
    old.trekLamps.call(this, s, lamp, t); if (!mine(s) || !s.dg?.trek) return;
    const boss = s.players.find(p => p.alive && p.kind === 'soatve'); if (boss) lamp(boss.x - 20, boss.y, 240, .95);
    for (const q of s.dg.trek.things) switch (q.k) {
      case 'phong': for (const x of [2746, 3053]) lamp(x, ROOM[1] - 60, 210, .8); if (q.open) lamp(DOOR.x, DOOR.y, 190, .8); if (q.eye) lamp(HOLE.x, HOLE.y, 90, .9); break;
      case 'bantiep': lamp(q.x - 50, q.y - 90, 230, .9); break;
      case 'than': if (q.open) lamp(HATCH, CABIN[1] - 40, 420, 1); else if (q.red) lamp(HATCH, CABIN[1] - 20, 270, .82 + .14 * Math.sin(t * 9)); lamp(NOSE[2], CABIN[1] + 130, 330, .9); break;
      case 'thungno': lamp(q.x, q.y - 40, q.hot ? 330 : 90, q.hot ? 1 : .5); break;
      case 'thap': if (q.lit) { lamp(q.x - 78, q.y - 80, 190, .9); lamp(q.x + 72, q.y - 80, 190, .9); lamp(q.x, q.y - 370, 130, .7); } break;
      case 'mayghi': lamp(q.x, q.y - 40, 170, .8); break; case 'micro': lamp(q.x, q.y - 40, q.on ? 240 : 80, q.on ? 1 : .5); break;
      case 'cotloa': if (q.on) lamp(q.x, q.y - 90, 120, .7); break; case 'thuyen': lamp(q.x, q.y, 190, .7); break;
    }
  },
  dungeonLight(s, target, Z, camX, camY, t, dt) {
    if (!mine(s) || !s.dg?.trek) { old.dungeonLight.call(this, s, target, Z, camX, camY, t, dt); return; }
    const c = this.ctx, dark = s.dg.hunt.dark, theme = s.mapTheme, inside = theme !== 'thaploa', q = theme === 'nhakhach' ? one(s, 'phong') : null;
    // [colour, how thick, light of whoever plays]
    const hush = !inside && dark >= 1 || inside && theme === 'maybay' && this.cabin > .5, goal = theme === 'nhakhach' ? clamp((dark - .3) / .36, 0, 1) * .7 : theme === 'maybay' ? .26 + .54 * (this.cabin || 0) : hush ? .93 : clamp((dark - .14) / .7, 0, 1) * .76, k = soft(this, 'veilNow', goal, dt, 1.1);
    if (theme === 'nhakhach' && k < .05) { c.fillStyle = 'rgba(255, 196, 110, .07)'; c.fillRect(0, 0, this.W, this.H); }
    if (theme === 'thaploa') { const morning = 1 - clamp((dark - .02) / .5, 0, 1); if (morning > 0) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255, 240, 200, ${.8 * morning})`; c.fillRect(0, 0, this.W, this.H); c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(0, 150, 255, ${.28 * morning})`; c.fillRect(0, 0, this.W, this.H); c.restore(); c.fillStyle = `rgba(255, 196, 120, ${.07 * morning})`; c.fillRect(0, 0, this.W, this.H); } }
    if (k > .02) {
      const w = Math.round(this.W / 4), h = Math.round(this.H / 4), f = w / this.W, el = this.dark ??= Object.assign(document.createElement('canvas'), {width: w, height: h}), d = el.getContext('2d');
      d.globalCompositeOperation = 'copy'; d.fillStyle = `rgba(${theme === 'nhakhach' ? '20, 8, 44' : theme === 'maybay' ? '16, 8, 38' : '8, 12, 46'}, ${k})`; d.fillRect(0, 0, w, h); d.globalCompositeOperation = 'destination-out';
      const lamp = (x, y, r, a) => { const px = (x - camX) * Z * f, py = (y - camY) * Z * f, pr = r * Z * f; if (px < -pr || py < -pr || px > w + pr || py > h + pr) return; const g = d.createRadialGradient(px, py, pr * .1, px, py, pr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.5, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(px - pr, py - pr, pr * 2, pr * 2); };
      const far = hush && !inside ? 170 : inside ? 230 : 330; if (target) lamp(target.x, target.y, far, .92);
      this.blastLight(lamp); for (const p of s.players) if (p.alive && p.team === 'hero' && p !== target) lamp(p.x, p.y, far * .7, .8);
      this.trekLamps(s, lamp, t); if (s.dg.stairs) lamp(s.dg.stairs.x, s.dg.stairs.y - 50, 260, 1);
      c.imageSmoothingEnabled = true; c.drawImage(el, 0, 0, this.W, this.H); c.imageSmoothingEnabled = false;
    }
    // His lamp through the hole in the door: a beam that goes over the beds one after the other.
    if (q && q.eye === 2) {
      const u = q.a || 0, X = v => (v - camX) * Z, Y = v => (v - camY) * Z, tx = 3180 - 560 * (u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2), ty = 21.9 * T, R = 84, hx = X(HOLE.x), hy = Y(HOLE.y); c.save(); c.globalCompositeOperation = 'lighter';
      for (const [wide, a] of [[1, .13], [.74, .15], [.46, .17]]) { const g = c.createLinearGradient(hx, hy, X(tx), Y(ty)); g.addColorStop(0, `rgba(255, 226, 140, ${a * 2.2})`); g.addColorStop(.75, `rgba(255, 206, 110, ${a * .7})`); g.addColorStop(1, 'rgba(255, 206, 110, 0)'); c.fillStyle = g; c.beginPath(); c.moveTo(hx, hy - 5); c.lineTo(X(tx), Y(ty - R * wide)); c.lineTo(X(tx - 10), Y(ty + R * wide)); c.lineTo(hx, hy + 6); c.closePath(); c.fill(); }
      const pool = c.createRadialGradient(0, 0, 0, 0, 0, R * Z); pool.addColorStop(0, 'rgba(255, 228, 150, .62)'); pool.addColorStop(.45, 'rgba(255, 214, 124, .36)'); pool.addColorStop(1, 'rgba(255, 206, 110, 0)');
      c.save(); c.translate(X(tx), Y(ty)); c.scale(.72, 1); c.fillStyle = pool; c.fillRect(-R * Z, -R * Z, R * Z * 2, R * Z * 2); c.restore();
      const spark = c.createRadialGradient(hx, hy, 0, hx, hy, 26 * Z); spark.addColorStop(0, '#fff6d8'); spark.addColorStop(.3, 'rgba(255, 236, 170, .8)'); spark.addColorStop(1, 'rgba(255, 220, 130, 0)'); c.fillStyle = spark; c.fillRect(hx - 26 * Z, hy - 26 * Z, 52 * Z, 52 * Z); c.restore();
    }
    if (theme === 'thaploa' && dark < .3 && !this.reduced) { c.save(); c.globalCompositeOperation = 'lighter'; for (let n = 0; n < 5; n++) { const x = this.W * (.1 + n * .22) + Math.sin(t * .2 + n) * 30; c.fillStyle = `rgba(255, 224, 150, ${.05 * (1 - dark / .3) * (1 + .4 * Math.sin(t * .7 + n * 2))})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 90, 0); c.lineTo(x - 160, this.H); c.lineTo(x - 330, this.H); c.closePath(); c.fill(); } c.restore(); }
    // It happened again.
    if (one(s, 'than')?.shake && !this.reduced) this.shake = Math.max(this.shake, .5);
  },

  // ---- What can be heard and what flies about
  dungeonBurst(ev) {
    if (!mine(this.s)) return old.dungeonBurst.call(this, ev);
    const {x, y, type, player, item} = ev, calm = this.reduced, me = this.s.players[this.me], close = !me || Math.hypot(me.x - x, me.y - y) < 900;
    const play = n => { const now = performance.now(), last = this.played ??= {}; if (now - (last[n] || 0) > 70) { last[n] = now; this.sound(n); } }, shake = v => { if (!calm && close) this.shake = Math.max(this.shake, v); };
    const say = (text, color, ttl = 1.3, up = 44) => this.labels.push({x, y: y - up, text, color, ttl}), shout = (text, color) => { this.banner = {text: String(text).toUpperCase(), ttl: 2.6}; this.bannerColor = color; };
    const bits = (n, tones, v, up = 60, size = 4, ttl = .6) => { for (let k = 0; k < (calm ? n / 3 : n); k++) { const a = Math.random() * TAU, w = v * (.35 + Math.random() * .65); this.particles.push({x, y: y - 8, vx: Math.cos(a) * w, vy: Math.sin(a) * w - up, ttl: ttl * (.6 + Math.random() * .4), color: tones[k % tones.length], size}); } };
    const PAPER = ['#faeabc', '#ecd08c', '#94683c', '#ffffff'];
    switch (type) {
      case 'chuong': case 'chuongbay': play('chuongbao'); return true;
      case 'dep': play('dep'); return true;
      case 'lat': play('lat'); bits(6, PAPER, 60, 40, 3); return true;
      case 'khoacua': play('khoacua'); say('CẠCH CẠCH', '#ffb0a0', 1); shake(.12); return true;
      case 'nhinlai': play('rung'); shake(.18); return true;
      case 'soiden': play('rung'); return true;
      case 'daytra': play('tach'); return true;
      case 'heo': play('guc'); bits(12, ['#94863c', '#5a4a26', '#c8b468'], 60, 30, 3); return true;
      case 'uong': play('uong'); say('ỰC', '#ffd0a0', 1); return true;
      case 'mocua': play('cong'); say('CẠCH!', '#ffe27a', 1); return true;
      case 'bamlo': play('bamlo'); bits(7, PAPER, 130, 40, 3, .4); return true;
      case 'dubam': play('bamlo'); say(item || '', '#ff8a6a', 1.5, 52); bits(12, PAPER, 170, 50, 4); if (player === this.me) shake(.3); return true;
      case 'no07': play('noxa'); if (item !== 1) { this.white = .4; this.blast('lua', x, y, 170); this.blast('khoi', x, y - 40, 150); shake(.9); bits(40, ['#ffcf6a', '#ff8a3a', '#fff0c0', '#5a3a30'], 420, 60, 6, 1); } return true;
      case 'laydong': play('lay'); say('DẬY!', '#fff2c8', 1); return true;
      case 'cuabay': play('gio'); play('rung'); shout('CỬA MỞ RỒI!', '#ffd08a'); shake(.6); return true;
      case 'gio': play('gio'); shake(.3); return true;
      case 'tatden': play('tatden'); return true;
      case 'tatbang': play('tatbang'); say('…', '#cfe0ff', 1.6, 80); return true;
      case 'loi': play('loi'); this.blast('gam', x, y - 30, 240, {tone: '#ffd76a'}); bits(22, ['#ffd76a', '#ffffff', '#ffb45a'], 260, 40, 4, .7); shake(.35); return true;
      case 'duave': play('lat'); play('manhmoi'); bits(12, PAPER, 60, 70, 3, .9); return true;
      case 'suongtan': play('trang'); return true;
      case 'lonlen': play('trang'); bits(26, ['#8fe3d0', '#ffffff', '#ffe27a'], 110, 90, 3, .9); return true;
      case 'manhmoi': play('manhmoi'); this.labels.push({x, y: y - 62, text: 'HIỂU RA THÊM ' + (item || ''), color: '#8fe3d0', ttl: 1.8}); bits(10, ['#8fe3d0', '#ffffff'], 70, 70, 3, .7); return true;
      case 'lodien': play('lodien'); shout('NHIỆM VỤ BÍ MẬT', '#d9b8ff'); shake(.4); bits(34, ['#b07cff', '#ead6ff', '#ffffff', '#5fd35a'], 200, 80, 4, 1); return true;
      case 'goi': if (player === -1) { play('goi'); return true; } break;
      case 'vothe': case 'nutthe': case 'choang': { const n = this.labels.length, done = old.dungeonBurst.call(this, ev); for (const l of this.labels.slice(n)) l.y -= ev.type === 'choang' ? 84 : 46; return done; }   // he is tall: not across his face
    }
    return old.dungeonBurst.call(this, ev);
  }
});
})();
