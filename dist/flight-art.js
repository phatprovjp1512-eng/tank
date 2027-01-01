// Hội Thợ Săn: what "Chuyến Bay 07" looks like (flight.js tells it): a room whose window is a drawing, the
// corridor behind its door (dark, then red), people lying in beds instead of standing on them,
// the plane cut open with the evening going by outside, the wreck on the island, the yard under the
// loudspeakers. Adds things, light and sounds to trek-art.js; changes no rule.
(() => {
'use strict';
const {INK, T, TAU, clamp, once, canvas, BITS} = Arena.dungeonKit, {boxAt, goods, flame, piece} = HuntArt, P = Arena.prototype, old = {};
for (const k of ['dungeonFocus', 'trekThing', 'trekBlock', 'trekLamps', 'trekOver', 'taleGround', 'dungeonGround', 'dungeonLight', 'dungeonHud', 'dungeonBurst', 'dungeonStart']) old[k] = P[k];
const mine = s => s?.tale?.quest === 'dao', two = v => Math.round(v / 2) * 2, near = (p, q, r) => Math.hypot(p.x - q.x, p.y - q.y) < r;
const rnd = (x, s = 0) => { let h = Math.imul((x | 0) + 7, 374761393) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const one = (s, k) => s.dg?.trek?.things.find(q => q.k === k), soft = (el, name, goal, dt, speed = 3) => el[name] = (el[name] ?? goal) + clamp(goal - (el[name] ?? goal), -dt * speed, dt * speed);
Object.assign(BITS, {cuongve: ['#faeabc', '#ecd08c', '#94683c'], soatve: ['#faeabc', '#3c4276', '#ffd76a']});
// The rows and columns the two rooms take up (flight.js: MAKE).
const ROOM = [41 * T, 21 * T, 55 * T, 28 * T], HOLD = [22 * T, 22 * T, 29 * T, 27 * T], CABIN = [31 * T, 22 * T, 62 * T, 27 * T], NOSE = [64 * T, 22 * T, 69 * T, 27 * T], AISLE = [[29 * T, 24 * T, 31 * T, 25 * T], [62 * T, 24 * T, 64 * T, 25 * T]];
const HALL = Trek.HALL, LONG = [HALL.x0 * T, HALL.y0 * T, HALL.x1 * T, HALL.y1 * T];
// Where the picture hangs, between the bedside table and the door.
const PHOTO = 50.95 * T;
const DOOR = {x: 52.5 * T, y: 21 * T}, HOLE = {x: DOOR.x, y: DOOR.y - 66}, HATCH = 32.2 * T, LEVERS = [31.5 * T, 32.9 * T];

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
  // Everything but the rooms is dark. The corridor is one of them as soon as somebody has opened the door.
  c.fillStyle = '#0d0913'; c.beginPath(); c.rect(L, U, R - L, D - U); for (const [a, b, u, v] of q.hall ? [ROOM, LONG] : [ROOM]) c.rect(a, b - 100, u - a, v - b + 100); c.fill('evenodd');
  if (q.hall) hall(A, s, q, t, bar);
  c.save(); if (q.hall) { c.beginPath(); c.rect(x0, y0 - 112, x1 - x0, 114); c.rect(DOOR.x - 25, y0 - 114, 50, 118); c.clip('evenodd'); }
  for (let x = x0; x < x1; x += 128) goods(c, 'tuongvai', x, y0 - 104); c.restore();
  // The edges of the cut: a beam over the paper, thin side walls, a low front wall.
  bar(INK, x0 - 18, y0 - 126, x1 - x0 + 36, 16); bar('#6b4a30', x0 - 16, y0 - 124, x1 - x0 + 32, 10); bar('#a57c4e', x0 - 16, y0 - 124, x1 - x0 + 32, 3);
  for (const [x, f] of [[x0 - 18, 1], [x1 - 12, 0]]) { bar(INK, x, y0 - 112, 30, y1 - y0 + 130); bar('#5a3d2a', x + 2, y0 - 110, 26, y1 - y0 + 124); bar('#8c623c', x + (f ? 2 : 24), y0 - 110, 4, y1 - y0 + 124); bar('#3f2a1e', x + (f ? 22 : 2), y0 - 110, 6, y1 - y0 + 124); }
  bar(INK, x0 - 18, y1 - 12, x1 - x0 + 36, 32); bar('#a57c4e', x0 - 16, y1 - 10, x1 - x0 + 32, 5); bar('#8c623c', x0 - 16, y1 - 5, x1 - x0 + 32, 6); bar('#5a3d2a', x0 - 16, y1 + 1, x1 - x0 + 32, 17);
  c.fillStyle = 'rgba(8, 6, 16, .28)'; c.fillRect(x0 + 12, y0 + 12, x1 - x0 - 24, 10); c.fillRect(x0 + 12, y0 + 22, 8, y1 - y0 - 34);
  // What hangs there.
  const wall = y0 - 6; goods(c, 'cuaso', 45.3 * T, wall - 96, 56, 0);
  for (const x of [2746, 3053]) goods(c, 'dentuong' + (Math.sin(t * 13 + x) > -.96 || q.night < 1 ? 1 : 0), x, wall - 84, 13, 0);
  goods(c, 'loatuong', 3158, wall - 98, 22, 0); if (s.tale.line?.who === 'loaphong' && !A.reduced) waves(c, 3158, wall - 80, Math.PI / 2, t, .8);
  goods(c, 'khunganh' + (q.anh ? 0 : 1), PHOTO, wall - 84, 23, 0);
  if (!q.hall) goods(c, q.open ? 'cua4mo' : 'cua4', DOOR.x, y0 + 5, 38, 116);
  else { c.fillStyle = 'rgba(8, 6, 16, .42)'; c.fillRect(DOOR.x - 25, y0 - 108, 50, 22); c.fillStyle = 'rgba(8, 6, 16, .2)'; c.fillRect(DOOR.x - 25, y0 - 86, 50, 86); bar('#3f2a1e', DOOR.x - 25, y0 - 4, 50, 7); bar('#8c623c', DOOR.x - 25, y0 - 4, 50, 2); }   // the doorway: one looks along its floor
  if (!q.open && q.eye === 1) { const b = boxAt(c, HOLE.x, HOLE.y), look = Math.round(Math.sin(t * 1.7) * 2), blink = Math.floor(t * 3.1) % 9 === 0; b('#f4bf5a', -6, blink ? -1 : -6, 12, blink ? 2 : 12); if (!blink) { b('#fff0b0', -5, -5, 10, 9); b('#120c18', -2 + look, -3, 5, 6); b('#ffffff', -4 + look, -4, 2, 2); } }
}
// Forty-five steps of it: the other rooms on one side, lamps that can go out, and at the end a way out that is none.
function hall(A, s, q, t, bar) {
  const c = A.ctx, [x0, y0, x1, y1] = LONG, L = A.camX - 140, R = A.camX + A.W / A.zoom + 140, a = Math.max(x0, x0 + Math.floor((L - x0) / 128) * 128), wall = y0 - 6, still = A.reduced, out = k => k >= HALL.lamps.length - q.tat, seen = x => x > L && x < R;
  for (let x = a; x < Math.min(x1, R); x += 128) { const w = Math.min(128, x1 - x); c.save(); c.beginPath(); c.rect(x, y0 - 104, w, 120); c.clip(); goods(c, 'tuonghanh', x, y0 - 104); c.restore(); }
  // The runner down the middle, worn thin where people walk.
  const u = Math.max(x0 + 40, L), v = Math.min(x1 - 40, R); if (v > u) { bar('rgba(8, 6, 16, .3)', u, 16.1 * T, v - u, 118); bar('#6a2438', u, 16.05 * T, v - u, 112); bar('#8a3246', u, 16.05 * T + 6, v - u, 100); bar('#c59a4e', u, 16.05 * T + 9, v - u, 3); bar('#c59a4e', u, 16.05 * T + 100, v - u, 3); bar('#a24658', u, 16.05 * T + 34, v - u, 40); for (let x = Math.ceil(u / 48) * 48; x < v; x += 48) { bar('#74283c', x, 16.05 * T + 22, 10, 10); bar('#74283c', x + 24, 16.05 * T + 78, 10, 10); bar('#d8b468', x + 3, 16.05 * T + 25, 4, 4); bar('#d8b468', x + 27, 16.05 * T + 81, 4, 4); } }
  bar(INK, x0 - 18, y0 - 126, x1 - x0 + 36, 16); bar('#6b4a30', x0 - 16, y0 - 124, x1 - x0 + 32, 10); bar('#a57c4e', x0 - 16, y0 - 124, x1 - x0 + 32, 3);
  for (const [x, f] of [[x0 - 18, 1], [x1 - 12, 0]]) if (seen(x)) { bar(INK, x, y0 - 112, 30, y1 - y0 + 130); bar('#5a3d2a', x + 2, y0 - 110, 26, y1 - y0 + 124); bar('#8c623c', x + (f ? 2 : 24), y0 - 110, 4, y1 - y0 + 124); bar('#3f2a1e', x + (f ? 22 : 2), y0 - 110, 6, y1 - y0 + 124); }
  for (const [m, n] of [[x0 - 18, DOOR.x - 25], [DOOR.x + 25, x1 + 18]]) { bar(INK, m, y1 - 8, n - m, 28); bar('#a57c4e', m, y1 - 6, n - m, 5); bar('#8c623c', m, y1 - 1, n - m, 5); bar('#5a3d2a', m, y1 + 4, n - m, 14); }
  c.fillStyle = 'rgba(8, 6, 16, .34)'; c.fillRect(x0 + 12, y0 + 4, x1 - x0 - 24, 9); c.fillRect(x0 + 12, y0 + 13, 8, y1 - y0 - 22);
  // The doors. Behind them people sleep, until they no longer do.
  for (const [n, X] of HALL.doors) { const x = X * T; if (!seen(x)) continue; goods(c, 'cua' + n, x, y0 + 5, 38, 116); if ((n !== 5 || q.ngay) && !q.im) for (let k = 0; k < 2; k++) { const w = still ? .5 : (t * .3 + k / 2 + rnd(n) * 9) % 1; c.globalAlpha = Math.sin(w * Math.PI) * .85; A.outlined('z', Math.round(x + 24 + w * 14), Math.round(y0 - 62 - w * 26), '#cfe6ff', 10 + Math.round(w * 5)); c.globalAlpha = 1; } }
  HALL.lamps.forEach((X, k) => { if (seen(X * T)) goods(c, 'dentuong' + (out(k) ? 0 : 1), X * T, wall - 84, 13, 0); });
  HALL.speakers.forEach(X => { const x = X * T; if (!seen(x)) return; goods(c, 'loatuong', x, wall - 98, 22, 0); if (s.tale.line?.who === 'loaphong' || s.tale.bark?.who === 'loaphong') waves(c, x, wall - 80, Math.PI / 2, still ? .3 : t, .9, q.red ? '255, 120, 100' : undefined); });
  HALL.sirens.forEach((X, k) => { if (seen(X * T)) goods(c, 'coi' + (q.red && (still || (t * 1.6 + k * .5) % 1 < .5) ? 1 : 0), X * T, y0 - 114, 15, 0); });
  goods(c, 'loira' + (q.tat > 2 ? 0 : 1), (HALL.exit - 1.75) * T, wall - 92, 38, 0); goods(c, 'cuave', HALL.exit * T, y0 + 4, 44, 116); goods(c, 'cuanv' + (q.nv ? 1 : 0), HALL.staff * T, y0 + 5, 42, 120);
}
// Who sits in that seat of the plane: whoever stands close enough to it.
const sitter = (s, q) => s.players.findIndex(p => p.alive && p.team === 'hero' && !p.away && !p.dash && !p.air && !p.hop && near(p, q, 19));
const FRONT = {aimAngle: Math.PI / 2, walk: 0, moving: false, frame: 0, recoil: 0, time: 0, shield: 0, showShadow: false, ringsHeld: 2, scale: 1};
// Somebody in bed: a head on the pillow, the blanket over the rest of them, up to the hair when they hide.
function sleeper(A, s, q, t, quiet) {
  const c = A.ctx, {x, y} = q, p = s.players[q.in - 1], xep = q.n > 3 ? 'xep' : '', breath = quiet ? 0 : Math.round(Math.sin(t * 1.9 + q.n * 1.3) * .8);
  if (p) { c.save(); c.beginPath(); c.rect(x - 26, y - 44, 52, 44); c.clip(); c.fillStyle = 'rgba(70, 52, 90, .28)'; c.beginPath(); c.ellipse(x, y - 9, 17, 11, 0, 0, TAU); c.fill(); HeroArt.drawHeroSprite(c, p.tankId, {...FRONT, footX: x, footY: y + 20}); c.restore(); }
  goods(c, 'chan' + xep, x, y, 37, 7); if (!p) return;
  // The body under it: a long rise with light on one side, two feet at the end.
  const lump = (dy, w, h, a) => { c.fillStyle = `rgba(16, 20, 44, ${a})`; c.beginPath(); c.ellipse(x + 2, y + dy + 2, w, h, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(255, 255, 255, ${a * .9})`; c.beginPath(); c.ellipse(x - 2, y + dy - 1 - breath, w - 4, h - 3, 0, 0, TAU); c.fill(); };
  c.save(); c.beginPath(); c.rect(x - 34, y + 9, 68, 46); c.clip(); lump(27, 19, 19, .16); lump(49, 13, 7, .16); c.restore();
  if (q.hide) { const k = piece('chan' + xep); if (k.width > 1) { const h = 30; c.drawImage(k, 0, 0, k.width, h, Math.round(x - 37), Math.round(y - 27 + breath), k.width, h); c.fillStyle = 'rgba(16, 20, 44, .18)'; c.fillRect(x - 30, y + 1, 60, 3); for (const d of [-13, 9]) { const b = boxAt(c, x + d, y - 22 + breath); b(INK, -1, -1, 7, 6); b('#f2c79c', 0, 0, 2, 4); b('#ffdcb4', 3, 0, 2, 4); } } }   // eight fingers hold it
}
// The boat, its corner at (x, y). q.who: who sits on the four places, from the left, 'kind,kind,...' (a hero: '@id'); q.cases: a case on every place left.
const PLACES = [42, 75, 108, 141], SIDEWALL = [[6, 34], [20, 48], [52, 60], [92, 64], [132, 60], [164, 48], [178, 34], [178, 92], [6, 92]];
function afloat(c, q, x, y, t) {
  const who = q.who ? q.who.split(',') : [];
  goods(c, 'thuyen0', x, y);
  if (q.cases && who.length < 4) { c.save(); c.beginPath(); c.rect(x + PLACES[who.length] - 16, y, 200, 92); c.clip(); goods(c, 'thuyen5', x, y); c.restore(); }
  who.forEach((kind, i) => { c.save(); c.translate(x + PLACES[i], y + 74 + (i % 2) * 2); const hero = kind[0] === '@'; TrekArt.person(c, {sheet: hero ? 'h' : 'f', kind: hero ? kind.slice(1) : kind, shade: false, a: Math.PI / 2 - .2, act: !hero && i === Math.floor(t * .4) % 4 ? 'vui' : 'dung'}, t + i * 1.3); c.restore(); });
  if (!who.length) return;
  c.save(); c.beginPath(); SIDEWALL.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a, y + b)); c.closePath(); c.clip(); goods(c, 'thuyen0', x, y); c.restore();   // the side of the boat is in front of them
}
// ==== The plane ==============================================================================================
// The evening outside goes by from right to left; 18:06 never comes nearer or farther.
function sky(A, t, still = 0, fog = 0) {
  const c = A.ctx, W = A.W / A.zoom, H = A.H / A.zoom, L = A.camX - 40, U = A.camY - 40, tones = ['#2e1f52', '#4a2c68', '#73397a', '#a34a78', '#d3646a', '#f08a5c', '#ffb46a'], y0 = 17.5 * T, step = 118;
  tones.forEach((tone, k) => { c.fillStyle = tone; const a = k ? y0 + k * step - step : U; c.fillRect(L, a, W + 80, k === tones.length - 1 ? 2000 : k ? step + 1 : y0 - U + 1); });
  c.fillStyle = 'rgba(255, 246, 214, .95)'; const sx = A.camX + W * .72, sy = 28.6 * T; c.beginPath(); c.arc(sx, sy, 34, 0, TAU); c.fill(); c.fillStyle = 'rgba(255, 226, 150, .25)'; c.beginPath(); c.arc(sx, sy, 56, 0, TAU); c.fill();
  const go = A.reduced ? 0 : still || t; for (let k = 0; k < 9; k++) { const deep = .4 + rnd(k, 5) * .8, span = 5200, x = ((rnd(k, 6) * span - go * 150 * deep) % span + span) % span + 16 * T - 700, y = (k % 2 ? 17.2 + rnd(k, 7) * 1.6 : 27.6 + rnd(k, 7) * 2) * T; c.globalAlpha = .5 + deep * .35; c.drawImage(cloud(k % 4), Math.round(x), Math.round(y)); } c.globalAlpha = 1;
  if (fog > .01) { c.fillStyle = `rgba(190, 200, 218, ${fog * .9})`; c.fillRect(L, U, W + 80, H + 80); for (let k = 0; k < 14; k++) { const span = 5200, x = ((rnd(k, 6) * span - go * (60 + k * 9)) % span + span) % span + 16 * T - 700, y = (k % 2 ? 17 + rnd(k, 7) * 2.4 : 27.4 + rnd(k, 7) * 2.6) * T; c.fillStyle = `rgba(${k % 3 ? '222, 228, 240' : '160, 172, 194'}, ${fog * .5})`; c.fillRect(two(x), two(y), 260 + rnd(k, 8) * 300, 12 + two(rnd(k, 9) * 16)); } }
  // On the ground: the runway along the side of the plane, its lamps, dry grass behind it.
  if (still) { const y = 28.4 * T, b = (tone, x, v, w, h) => { c.fillStyle = tone; c.fillRect(two(x), two(v), two(w), h); }; b('#6d7c42', L, y - 14, W + 80, 26); for (let x = Math.floor(L / 12) * 12; x < L + W + 80; x += 12) b(rnd(x, 3) > .5 ? '#a8ae5c' : '#8a944c', x, y - 18 - rnd(x, 4) * 8, 4, 14); b('#8b8894', L, y + 10, W + 80, 700); b('#6c6976', L, y + 10, W + 80, 4); for (let x = Math.floor(L / 160) * 160; x < L + W + 80; x += 160) { b('#6c6976', x, y + 14, 2, 400); b('#f4f0e4', x + 40, y + 74, 84, 12); b(INK, x + 14, y + 22, 18, 12); b('#fff2b0', x + 16, y + 20, 14, 8); } }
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
// The yard under the tower: old flagstones, sunk into the grass at the edges, and four painted places nobody has stood on for seven years.
const YARD = [68 * T, 25.6 * T], yard = () => once('san thap loa', () => canvas(840, 560, c => {
  const W = 840, H = 560, U = 4, SW = 58, SH = 46, hash = (a, b) => rnd(a * 131 + b * 977), tones = [[104, 106, 112], [116, 117, 121], [96, 99, 107], [124, 123, 122]];
  // Every stone is what lies nearest to its own middle; where two are equally near there is moss.
  for (let y = 0; y < H; y += U) for (let x = 0; x < W; x += U) {
    const i0 = Math.floor(x / SW), j0 = Math.floor(y / SH); let d1 = 1e9, d2 = 1e9, m = null;
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const a = (i + .5 + (hash(i, j) - .5) * .62) * SW, b = (j + .5 + (hash(i + 50, j) - .5) * .62) * SH, d = Math.hypot(x - a, (y - b) * 1.25); if (d < d1) { d2 = d1; d1 = d; m = [i, j, a, b]; } else if (d < d2) d2 = d; }
    const [i, j, a, b] = m, g = Math.hypot((a - W / 2) / (W / 2), (b - H / 2) / (H / 2)) + (hash(i + 7, j + 3) - .5) * .24; if (g > .92 || g > .6 && hash(i + 9, j) > 1.55 - g) continue;
    const gap = d2 - d1; if (gap < 5) { if (hash(x, y) > .35) { c.fillStyle = hash(y, x) > .5 ? 'rgba(52, 74, 56, .7)' : 'rgba(38, 48, 52, .6)'; c.fillRect(x, y, U, U); } continue; }
    const lit = gap < 11 ? (x - a) + (y - b) * 1.4 < 0 ? 16 : -15 : 0, q = tones[Math.floor(hash(i, j + 5) * 4)], w = lit + (hash(x + 3, y + 1) > .9 ? -9 : hash(x, y + 5) > .93 ? 8 : 0);
    c.fillStyle = `rgba(${q[0] + w}, ${q[1] + w}, ${q[2] + w}, .92)`; c.fillRect(x, y, U, U);
  }
  // 1 to 4, in paint that is coming off
  c.globalCompositeOperation = 'source-atop'; c.font = '900 34px VN, sans-serif'; c.textAlign = 'center';
  [1, 2, 3, 4].forEach((n, k) => { const x = W / 2 - 180 + k * 120, y = H - 150; c.strokeStyle = 'rgba(244, 226, 168, .6)'; c.lineWidth = 4; c.strokeRect(x - 30, y - 24, 60, 48); c.fillStyle = 'rgba(244, 226, 168, .6)'; c.fillText(n, x, y + 12); for (let q = 0; q < 22; q++) { c.fillStyle = `rgb(${tones[q % 4].join()})`; c.fillRect(x - 32 + two(hash(q, n) * 62), y - 26 + two(hash(n, q + 20) * 50), 4, 2 + two(hash(q, q) * 4)); } });
  c.globalCompositeOperation = 'source-over';
}));
// What the guests put down before they fell asleep, one thing beside each seat, never in the aisle: a bag, a cup, slippers, a bear, a paper, a hat box.
const own07 = (c, x, y, n) => {
  const up = n % 2, b = boxAt(c, x + (n % 4 < 2 ? 46 : 48), y + (up ? 22 : 18)), shade = w => b('rgba(6, 5, 14, .35)', -w / 2 - 1, 0, w + 6, 4), k = [0, 3, 1, 4, 2, 5, 0, 2][(n * 5 + 3) % 8];
  if (k === 0) { shade(26); b(INK, -14, -22, 28, 24); const [m, l, d] = n % 3 ? ['#a4553a', '#c97a4e', '#74372c'] : ['#4f7a5c', '#6fa077', '#365746']; b(m, -12, -14, 24, 14); b(l, -12, -14, 24, 4); b(d, -12, -3, 24, 3); b(INK, -6, -20, 12, 6); b(d, -7, -21, 14, 2); b(d, -8, -21, 2, 7); b(d, 6, -21, 2, 7); b('#ffd76a', -2, -11, 4, 4); }
  else if (k === 1) { shade(12); b(INK, -7, -15, 15, 17); b('#eef0f4', -5, -13, 11, 13); b('#b9c2d2', 3, -13, 3, 13); b('#c8504a', -5, -8, 11, 3); b('#5a3a30', -4, -13, 9, 2); }
  else if (k === 2) for (const u of [-9, 4]) { b(INK, u - 1, -6, 11, 9); b('#d97a98', u + 1, -4, 7, 5); b('#f3b1c3', u + 1, -4, 7, 2); b('#4a2a3c', u + 2, 0, 5, 1); }
  else if (k === 3) { shade(16); b(INK, -10, -26, 20, 28); b(INK, -12, -29, 8, 8); b(INK, 4, -29, 8, 8); b('#b98652', -8, -24, 16, 12); b('#b98652', -10, -27, 4, 4); b('#b98652', 6, -27, 4, 4); b('#a3713f', -8, -11, 16, 11); b('#e2bd8a', -4, -18, 8, 5); b(INK, -5, -21, 2, 2); b(INK, 3, -21, 2, 2); b(INK, -1, -17, 2, 2); b('#c8463c', -5, -11, 10, 3); }
  else if (k === 4) { b(INK, -14, -10, 28, 13); b('#ece4cf', -12, -8, 24, 9); b('#c9bda0', -1, -8, 2, 9); for (const u of [-10, 3]) { b('#4a4458', u, -6, 7, 2); b('#8f8798', u, -3, 7, 1); b('#8f8798', u, -1, 7, 1); } }
  else { shade(22); b(INK, -13, -18, 26, 20); b('#8d6bb0', -11, -12, 22, 12); b('#b392d4', -13, -16, 26, 5); b('#6a4a8c', -11, -3, 22, 3); b('#f2d26a', -2, -16, 4, 16); }
};
// Somebody who sits there and is not asleep (part 7): the seat, whoever it is, then the arm of the seat over them.
const awake = (c, q, x, y, t) => { c.save(); c.translate(x + 2, y + 13); TrekArt.person(c, {sheet: 'f', kind: q.kind, a: 0, act: 'ngoi', look: 'ben'}, t + q.n * .7); c.restore(); goods(c, 'ghe076', x, y, 34, 42); };
// The hatch in the aisle and the shaft under it that lets the wheels down by hand (part 8). turn: eighths of a half turn so far.
const hatch07 = (c, x, y, q) => {
  const b = boxAt(c, x, y);
  if (!q.open) { b(INK, -40, -24, 80, 46); b('#8a97a6', -37, -21, 74, 40); b('#c3ced8', -37, -21, 74, 3); b('#5d6b7c', -37, 16, 74, 3); for (let k = 0; k < 9; k++) { b(k % 2 ? '#2a2438' : '#e8b83c', -34 + k * 8, -17, 8, 4); b(k % 2 ? '#e8b83c' : '#2a2438', -34 + k * 8, 11, 8, 4); } b(INK, -9, -7, 18, 12); b('#5d6b7c', -7, -5, 14, 8); b('#dfe6ec', -7, -5, 14, 2); b(INK, -4, -1, 8, 3); for (const [i, j] of [[-32, -9], [29, -9], [-32, 5], [29, 5]]) b('#4a5666', i, j, 3, 3); return; }
  // open: the lid leans back, below it a cogwheel, the handle and what it turns
  b(INK, -40, -46, 80, 24); b('#6b7888', -37, -43, 74, 18); b('#8a97a6', -37, -43, 74, 3); for (let k = 0; k < 9; k++) b(k % 2 ? '#2a2438' : '#e8b83c', -34 + k * 8, -38, 8, 4);
  b(INK, -40, -24, 80, 46); b('#16121f', -36, -20, 72, 38); b('#2a2438', -36, -20, 72, 5); const a = (q.turn || 0) * Math.PI / 8;
  for (let k = 0; k < 8; k++) { const u = a + k * Math.PI / 4; b('#59636e', Math.round(Math.cos(u) * 15) - 3, Math.round(Math.sin(u) * 12) - 3, 6, 6); } b(INK, -13, -11, 26, 22); b('#94a0ac', -11, -9, 22, 18); b('#dfe6ec', -11, -9, 22, 3); b('#59636e', -4, -3, 8, 6);
  for (let k = 0; k <= 6; k++) { const i = Math.round(Math.cos(a) * k * 4.4), j = Math.round(Math.sin(a) * k * 3); b(INK, i - 3, j - 3, 7, 7); } for (let k = 0; k <= 6; k++) b(k > 4 ? '#c8463c' : '#c9b06a', Math.round(Math.cos(a) * k * 4.4) - 1, Math.round(Math.sin(a) * k * 3) - 1, 4, 4);
};
// The crate before it has blown up: whole, strapped, a clock in the lid, a bolt at each corner while it still is where it was put.
const crated = (c, x, y) => c.drawImage(once('thung con nguyen', () => canvas(152, 112, g => {
  const b = (tone, u, v, w, h) => { g.fillStyle = tone; g.fillRect(u, v, w, h); }; b('rgba(6, 5, 14, .35)', 6, 98, 144, 12); b(INK, 8, 8, 136, 96); b('#6d4a2c', 11, 11, 130, 90); b('#b98650', 11, 11, 130, 26); for (let k = 0; k < 4; k++) { b('#cb9a60', 13, 12 + k * 6, 126, 4); b('#8a5f38', 13, 16 + k * 6, 126, 2); } b('#5a3a22', 11, 36, 130, 3);
  for (let k = 0; k < 6; k++) { const u = 13 + k * 21, tone = ['#9a6a3e', '#a87646', '#8f6038'][k % 3]; b(tone, u, 40, 20, 58); b('#c08c54', u, 40, 3, 58); b('#6d4626', u + 17, 40, 3, 58); for (let j = 0; j < 4; j++) b('#7d5430', u + 6 + j % 2 * 5, 44 + j * 14, 2, 9); }
  for (const u of [26, 112]) { b(INK, u - 2, 9, 16, 94); b('#59636e', u, 11, 12, 90); b('#94a0ac', u, 11, 4, 90); for (const v of [18, 46, 84]) b('#dfe6ec', u + 4, v, 4, 4); }
  b(INK, 56, 46, 40, 40); b('#f0e2bc', 59, 49, 34, 34); b('#c8463c', 59, 49, 34, 8); b('#3a2a34', 66, 62, 4, 14); b('#3a2a34', 72, 62, 8, 4); b('#3a2a34', 76, 66, 4, 10); b('#3a2a34', 64, 62, 2, 14);
  b(INK, 58, 12, 36, 22); b('#eef2f6', 61, 14, 30, 18); b('#c8463c', 75, 16, 3, 9); b('#2a2438', 76, 23, 9, 3); b('#2a2438', 63, 22, 3, 2); b('#2a2438', 86, 22, 3, 2);
})), Math.round(x - 76), Math.round(y - 100));
function plane(A, s, q, t, dt) {
  const c = A.ctx, el = hull(), shut = soft(A, 'cabin', q.dark ? 1 : 0, dt, 2.4), W = A.W / A.zoom, bar = (tone, x, y, w, h) => { c.fillStyle = tone; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // The rooms are holes in the hull: what is painted there already stays.
  c.save(); c.beginPath(); c.rect(A.camX - 40, A.camY - 40, W + 80, A.H / A.zoom + 80); for (const [a, b, u, v] of [HOLD, CABIN, NOSE, ...AISLE]) { c.moveTo(a, b); c.lineTo(a, v); c.lineTo(u, v); c.lineTo(u, b); c.closePath(); } c.clip(); if (q.still) A.landed ??= t; else A.landed = undefined; const fog = soft(A, 'suong', q.fog ? 1 : 0, dt, .8); sky(A, t, A.landed || 0, fog); c.drawImage(el, Math.round(el.at[0]), Math.round(el.at[1])); c.restore();
  const [x0, y0, x1, y1] = CABIN, top = y0 + 2;
  c.save(); c.beginPath(); c.rect(x0, y0 - 114, x1 - x0, 120); c.clip(); for (let x = x0 + 64; x < x1; x += 192) goods(c, 'thanbay', x, top - 112); goods(c, 'thanbay', x0 - 128, top - 112);
  if (fog > .01) for (let x = x0 + 112; x < x1; x += 96) { c.save(); c.beginPath(); c.ellipse(x, y0 - 54, 15, 17, 0, 0, TAU); c.clip(); bar(`rgba(176, 188, 208, ${fog})`, x - 16, y0 - 72, 32, 36); for (let k = 0; k < 4; k++) bar(`rgba(${k % 2 ? '214, 222, 236' : '146, 158, 182'}, ${fog * .8})`, x - 16 + ((t * 30 + k * 13 + x) % 40) - 20, y0 - 68 + k * 9, 22, 4); c.restore(); }
  c.restore();
  for (const [a, b] of [[HOLD[0], HOLD[2]], [NOSE[0], NOSE[2]]]) { bar(INK, a, y0 - 78, b - a, 82); bar('#7d8da2', a, y0 - 75, b - a, 74); bar('#aab8c6', a, y0 - 75, b - a, 5); bar('#5c6c82', a, y0 - 12, b - a, 12); for (let x = a + 20; x < b; x += 64) { bar('rgba(16,14,32,.3)', x, y0 - 70, 4, 58); bar('rgba(255,255,255,.2)', x + 4, y0 - 70, 2, 58); } }
  // The evening falls in through the windows and lies on the floor, until somebody turns it off.
  if (shut < .98) for (let x = x0 + 64 + 48; x < x1; x += 96) { c.fillStyle = `rgba(255, 176, 96, ${.15 * (1 - shut)})`; c.beginPath(); c.moveTo(x - 17, y0 + 4); c.lineTo(x + 17, y0 + 4); c.lineTo(x - 24, y0 + 150); c.lineTo(x - 70, y0 + 150); c.closePath(); c.fill(); }
  c.fillStyle = 'rgba(8, 6, 16, .3)'; for (const [a, b, u] of [HOLD, CABIN, NOSE]) c.fillRect(a, b + 4, u - a, 9);
  // The back door and its two levers.
  goods(c, q.open ? 'cuabay1' : 'cuabay0', HATCH, y0 + 4, 48, 116);
  LEVERS.forEach((x, k) => goods(c, 'can' + (q.open || s.tale.plates?.look === 'can' && s.tale.plates.list[k]?.on ? 1 : 0), x + (k ? 26 : -26), y0 + 14, 25, 82));
  // In the last minute a red lamp turns over them: that is where to go.
  if (q.red && !q.open) { const on = A.reduced ? .8 : .5 + .5 * Math.sin(t * 9), b = boxAt(c, HATCH, y0 - 118); b(INK, -9, -7, 18, 13); b('#7a2a34', -7, -5, 14, 9); b(on > .5 ? '#ff6a4a' : '#c8463c', -5, -5, 10, 7); b('#ffd0b0', -3, -4, 3, 2); }
  // Behind the glass of the cockpit is the wall of the nose, no hole.
  { const a = 66.5 * T + 40, b = NOSE[2], u = NOSE[1], v = NOSE[3]; bar('#5c6c82', a, u, b - a, v - u); bar('#4c5a70', a, u, b - a, 14); for (let y = u + 40; y < v; y += 26) { bar('rgba(16, 14, 32, .35)', b - 22, y, 3, 3); bar('rgba(255, 255, 255, .3)', b - 22, y, 2, 1); } bar('rgba(16, 14, 32, .22)', b - 32, u, 3, v - u); bar('rgba(255, 255, 255, .1)', b - 29, u, 2, v - u); }
  goods(c, 'mui07', 66.5 * T, 22 * T, 0, 15);
  // Small lights along the aisle run towards the tail when it is dark.
  if (shut > .05) for (let k = 0, n = 30; k < n; k++) { const x = x0 + 30 + k * 66, on = ((k + Math.floor(t * 7)) % 6 + 6) % 6 === 0; for (const y of [24 * T - 5, 25 * T + 2]) { bar(INK, x - 1, y - 1, 10, 5); bar(on ? '#ff8a6a' : '#7a2a34', x, y, 8, 3); } }
  if (q.open && !A.reduced) for (let k = 0; k < 3; k++) if (Math.random() < dt * 40) A.particles.push({x: HATCH + (Math.random() - .5) * 700, y: y0 + 40 + Math.random() * 260, vx: 0, vy: -60, ttl: .5, color: Math.random() < .5 ? '#ffffff' : '#ffe0b0', size: 3, pull: 1});
}

// Where the eye may go: inside the room, or along the corridor, and smoothly from one to the other.
const inn = (s, at) => { const q = one(s, 'phong'), k = q?.hall ? clamp((at.y - 18.4 * T) / (3 * T), 0, 1) : 1; return [[LONG[0] - 40, ROOM[0] - 40], [LONG[1] - 142, ROOM[1] - 150], [LONG[2] + 40, ROOM[2] + 40], [LONG[3] + 60, ROOM[3] + 50]].map(([a, b]) => a + (b - a) * k); };
// His lamp goes over every bed, the one by the door first: where it lies when u of its way (0 to 1) is done.
const ray = (s, u) => { const beds = s.dg.trek.things.filter(q => q.k === 'giuong'), l = [6, 7, 3, 2, 1, 0, 4, 5].map(k => beds.find(q => q.n === k)).filter(Boolean).map(q => [q.x, q.y - 6]); if (!l.length) return [46 * T, 22 * T]; l.unshift([l[0][0] + 70, l[0][1]]); l.push([l.at(-1)[0] - 40, l.at(-1)[1]]); const v = clamp(u, 0, .999) * (l.length - 1), k = Math.floor(v), f = v - k, w = f * f * (3 - 2 * f); return [0, 1].map(d => l[k][d] + (l[k + 1][d] - l[k][d]) * w); };
// The edge of the picture in one colour, thick or thin.
const rim = () => once('vien 07', () => canvas(240, 144, c => { for (let y = 0; y < 144; y += 4) for (let x = 0; x < 240; x += 4) { const u = Math.max(Math.abs(x + 2 - 120) / 120, Math.abs(y + 2 - 72) / 72), v = Math.hypot((x + 2 - 120) / 120, (y + 2 - 72) / 72) * .62 + u * .38; c.fillStyle = `rgba(255, 255, 255, ${clamp((v - .62) * 1.7, 0, 1)})`; c.fillRect(x, y, 4, 4); } }));
const edge = (A, color, a) => { if (a < .01) return; const el = once('vien 07 ' + color, () => canvas(240, 144, c => { c.drawImage(rim(), 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, 240, 144); })); const c = A.ctx; c.save(); c.globalAlpha = Math.min(1, a); c.drawImage(el, 0, 0, A.W, A.H); c.restore(); };

const hangs = (of, drop = 0) => (c, s, t, n) => { const [name, x, y, ax, ay] = of(s, n); if (c) goods(c, name, x, y, ax, ay); return {x, y: y + drop}; };

Object.assign(P, {
  // What is painted with the wall and not a thing of its own, by name, so that it can light up as well (trek-art.js: touched).
  // Without a canvas it only says where its foot is.
  litPaint: Object.assign({
    cuaso: hangs(() => ['cuaso', 45.3 * T, ROOM[1] - 102, 56, 0], 96), khung: hangs(s => ['khunganh' + (one(s, 'phong')?.anh ? 0 : 1), PHOTO, ROOM[1] - 90, 23, 0], 84),
    cua4: hangs(s => ['cua4' + (one(s, 'phong')?.open ? 'mo' : ''), DOOR.x, ROOM[1] + 5, 38, 116]), cuave: hangs(() => ['cuave', HALL.exit * T, LONG[1] + 4, 44, 116]), cuanv: hangs(s => ['cuanv' + (one(s, 'phong')?.nv ? 1 : 0), HALL.staff * T, LONG[1] + 5, 42, 120]),
    oto(c, s, t, n) { const x = CABIN[0] + 112 + 96 * Math.round((n.x - CABIN[0] - 112) / 96), y = CABIN[1] - 54; if (c) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, 23, 24, 0, 0, TAU); c.fill(); } return {x, y: y + 60}; },   // a round window of the plane
    cuabay: hangs(s => ['cuabay' + (one(s, 'than')?.open ? 1 : 0), HATCH, CABIN[1] + 4, 48, 116]),
    can: hangs((s, n) => { const k = n.x > HATCH ? 1 : 0; return ['can0', LEVERS[k] + (k ? 26 : -26), CABIN[1] + 16, 25, 82]; })
  }, Object.fromEntries(HALL.doors.map(([n, X]) => ['cua' + n, hangs(() => ['cua' + n, X * T, LONG[1] + 5, 38, 116])]))),
  dungeonStart(s) { old.dungeonStart.call(this, s); this.cabin = this.veilNow = this.alarm = this.violet = undefined; this.slip = null; this.purple = 0; this.abed = null; },
  // Two small places: the eye stays inside them instead of looking at the dark beside the wall.
  dungeonFocus(s, target) {
    const at = old.dungeonFocus.call(this, s, target), box = !mine(s) || !target ? null : s.mapTheme === 'nhakhach' ? inn(s, target) : s.mapTheme === 'maybay' ? [20 * T, 19 * T, 71.4 * T, 28.6 * T] : null;
    if (!box) return at; const Z = this.dungeonZoom(s), w = this.W / Z / 2, h = this.H / Z / 2, hold = (v, a, b, r) => b - a < r * 2 ? (a + b) / 2 : clamp(v, a + r, b - r);
    if (s.mapTheme === 'nhakhach') box[1] -= Math.max(0, (this.top.y + 64) * this.ui / Z - 100);   // a phone held upright: what is written on top must not lie on the pillows
    return {x: hold(at.x, box[0], box[2], w), y: hold(at.y, box[1], box[3], h)};
  },
  dungeonGround(s, t, dt, inView) {
    const q = mine(s) && one(s, s.mapTheme === 'nhakhach' ? 'phong' : 'than');
    if (q) { if (q.k === 'phong') room(this, s, q, t); else plane(this, s, q, t, dt); }
    this.abed = !q ? null : new Set(q.k === 'phong' ? s.dg.trek.things.filter(o => o.k === 'giuong' && o.in).map(o => o.in - 1) : s.dg.trek.things.filter(o => o.k === 'ghe' && o.own).map(o => sitter(s, o)).filter(k => k >= 0));   // drawn with their bed or their seat, not standing on it
    if (s.mapTheme === 'thaploa' && inView(YARD[0], YARD[1], 460)) { const el = yard(); this.ctx.drawImage(el, Math.round(YARD[0] - el.width / 2), Math.round(YARD[1] - el.height / 2)); }
    const p = one(s, 'caubien'); if (p) goods(this.ctx, 'caubien', p.x, p.y, 110, 54);
    old.dungeonGround.call(this, s, t, dt, inView);
  },
  // "Everybody to their own seat": each place on the floor has a number, and a clock round it.
  taleGround(s, t, inView) {
    const beds = mine(s) && (s.tale.plates?.look === 'giuong' || s.tale.plates?.look === 'ghengoi');   // the thing itself lights up
    old.taleGround.call(this, beds ? {...s, tale: {...s.tale, plates: null}} : s, t, inView); const w = mine(s) && s.tale.plates;
    if (!w || w.look !== 'ghe' || s.mapTheme !== 'thaploa') return;
    const c = this.ctx; w.list.forEach((q, k) => { if (!inView(q.x, q.y, 90)) return; const late = w.p > .7 && Math.floor(t * 12) % 2, b = boxAt(c, q.x, q.y); c.fillStyle = q.on ? 'rgba(95, 211, 90, .3)' : late ? 'rgba(255, 90, 74, .45)' : 'rgba(16, 12, 40, .5)'; c.beginPath(); c.ellipse(q.x, q.y + 6, 44, 22, 0, 0, TAU); c.fill(); b(INK, -21, -30, 42, 6); b('#8fa6e6', -20, -29, 40, 3); b(INK, -21, -24, 5, 18); b(INK, 16, -24, 5, 18); this.outlined(String(k + 1), q.x, q.y + 17, q.on ? '#c8f58a' : '#ffffff', 26); });
  },
  trekBlock(w, s, t, put) { if (s.mapTheme !== 'nhakhach' && s.mapTheme !== 'maybay' && s.mapTheme !== 'thaploa') old.trekBlock.call(this, w, s, t, put); },
  trekThing(q, s, t, put, quiet) {
    const c = this.ctx, {x, y} = q, stand = (name, ax, ay, dy = 0, key = 0, pad = 160) => put(x, y + dy + key, pad, () => goods(c, name, x, y + dy, ax, ay));
    switch (q.k) {
      case 'phong': if (q.hall) put(DOOR.x, ROOM[1] + 6, 160, () => goods(c, 'khungcua', DOOR.x, ROOM[1] + 5, 53, 126)); return;   // the frame stands in front of whoever is in it
      case 'than': case 'caubien': return;   // painted with the ground
      case 'buonglai': put(x, y + 278, 90, () => goods(c, 'ghelai', x + 14, y + 278, 13, 27)); return;   // the second chair, before a wheel that is not there
      // ---- Room 4
      case 'giuong': { const xep = q.n > 3 ? 'xep' : ''; put(x, y - 30, 120, () => goods(c, 'giuong' + xep, x, y, 37, 47)); put(x, y + 24, 120, () => { sleeper(this, s, q, t, quiet); const p = s.players[q.in - 1]; if (p) this.outlined(q.in - 1 === this.me ? 'BẠN' : p.name, x, y + 66, q.in - 1 === this.me ? '#ffe27a' : '#a9f0ff', 9); }); return; }
      // What can be gone through, shut or open.
      case 'tuao': stand('tuao' + (q.open ? 1 : 0), 48, 114); return;
      case 'tudau': stand('tudau' + (q.open ? 1 : one(s, 'phong')?.night ? 2 : 0), 28, 76); return;
      case 'tunuoc': stand('tunuoc' + (q.open ? 1 : 0), 28, 76); return;
      case 'tulanh': stand('tulanh' + (q.open ? 1 : 0), 32, 84); return;
      case 'giogiat': stand('giogiat' + (q.open ? 1 : 0), 37, 60); return;
      case 'thungrac': stand('thungrac' + (q.open ? 1 : 0), 29, 47); return;
      case 'gamgiuong': stand('gamgiuong', 24, 20); return;
      case 'thanhroi': { const u = quiet ? 1 : Math.min(1, q.t / .42), up = Math.abs(Math.sin(u * Math.PI * 2)) * 16 * (1 - u); stand('thanhroi', 30, 13, -up, up); return; }   // it jumps once before it lies still
      case 'xeday': stand('xeday' + (q.look || 0), 42, 82, 4); return;
      case 'chaucay': stand('chaucay' + (q.heo ? 1 : 0), 40, 96); return;
      case 'bantiep': stand('bantiep', 70, 82, -28); return;
      case 'khaykhan': put(x, y + 12, 120, () => { goods(c, 'khaykhan', x, y + 12, 32, 66); if (!one(s, 'phong')?.night) steam(c, x, y - 48, quiet ? 1 : t, 1, 4, '#e6dcff'); }); return;
      case 'vali': stand('vali' + q.n, 99, 77 + (q.n < 5 ? 0 : q.n < 7 ? 22 : 50), 18); return;   // one for everybody, piled up
      case 'tra': put(x, y, 80, () => { goods(c, 'tra' + q.n, x, y, 30 + (q.n - 4) * 5.5, 26); steam(c, x, y - 22, quiet ? 1 : t, 1, 4); }); return;
      // ---- The plane
      case 'ghe': { if (!q.own && q.n > 4) own07(c, x + 6, y, q.n);   // every seat looks at the cockpit: one sees them from the side
        const seat = q.own ? sitter(s, q) : -1, p = s.players[seat];
        put(x, y - 8, 90, () => { goods(c, 'ghe07' + (q.who || 0), x, y, 34, 42); if (q.kind) awake(c, q, x, y, quiet ? 0 : t); if (q.who && !quiet) for (let k = 0; k < 2; k++) { const u = (t * .32 + k / 2 + rnd(q.n) * 9) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .9; this.outlined('z', x + 20 + u * 12, y - 36 - u * 20, '#cfe6ff', 9 + Math.round(u * 5)); c.globalAlpha = 1; } });
        // Sitting down takes a moment: turn round, sink into it from where one stood, then the belt over the lap.
        const sat = this.sat ??= new Map(), was = sat.get(q.n); if (!p || p.hop) { sat.delete(q.n); if (!p) return; } else if (was?.i !== seat) sat.set(q.n, {i: seat, t, x: p.x - x, y: p.y - y}); const down = p.hop ? 0 : quiet ? 1 : clamp((t - sat.get(q.n).t) / .26, 0, 1), from = sat.get(q.n);
        if (p.hop) return;
        put(x, y + 24, 90, () => {   // sitting: no legs to be seen
          if (down < 1) { const u = 1 - (1 - down) * (1 - down); HeroArt.drawHeroSprite(c, p.tankId, {...FRONT, aimAngle: 0, footX: x + 2 + from.x * (1 - u), footY: y + 13 + from.y * (1 - u) + 10 * (1 - u) - Math.sin(down * Math.PI) * 9}); }
          else { HeroArt.drawHeroSprite(c, p.tankId, {...FRONT, aimAngle: 0, footX: x + 2, footY: y + 13}); goods(c, 'ghe076', x, y, 34, 42); }
          if (s.tale.naps?.includes(seat) && !quiet) for (let k = 0; k < 3; k++) { const u = (t * .5 + k / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI); this.outlined('z', x + 20 + u * 16, y - 40 - u * 26, '#cfe6ff', 11 + Math.round(u * 7)); c.globalAlpha = 1; }   // his third hole: put to sleep
          this.outlined(seat === this.me ? 'BẠN' : p.name, x, y + 46, seat === this.me ? '#ffe27a' : '#a9f0ff', 9); }); return; }
      case 'thungno': put(x, y + 6, 150, () => { if (q.hot) { const g = c.createRadialGradient(x, y - 44, 8, x, y - 44, 150); g.addColorStop(0, `rgba(255, 170, 60, ${.5 + .16 * Math.sin(t * 9)})`); g.addColorStop(1, 'rgba(255, 120, 40, 0)'); c.fillStyle = g; c.fillRect(x - 150, y - 194, 300, 300); } if (q.whole) crated(c, x, y + 6); else goods(c, 'thungno' + (q.hot ? 1 : 0), x, y + 6, 70, 94); if (q.hot) steam(c, x, y - 60, quiet ? 1 : t * 1.4, 1, 5, '#ffb45a'); }); return;
      case 'napsan': put(x, y - 40, 90, () => hatch07(c, x, y, q)); return;
      case 'kienhang': stand('kien' + (q.look || 0) % 3, 40, 70, 5); return;
      case 'vach': put(x, y + 34, 160, () => goods(c, 'vach' + (q.shut ? 1 : 0), x, y + 34, 75, 122)); return;
      // ---- The island, and the tower
      case 'thungvk': put(x, y + 4, 200, () => { ExploreArt.kit.thungvk(boxAt(c, x, y)); c.save(); c.font = '900 9px VN, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#a8303a'; c.fillText('CỨU TRỢ', x - 3, y - 15); c.restore(); }); return;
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
      case 'thuyen': put(x, y + 20, 160, () => { const up = quiet ? 0 : Math.round(Math.sin(t * 1.8) * 2); c.fillStyle = 'rgba(230, 246, 250, .55)'; for (let k = 0; k < 4; k++) { const u = (t * .3 + k / 4) % 1, w = 70 + u * 60; c.globalAlpha = (1 - u) * .8; c.fillRect(two(x - w), two(y + 30 + u * 16), two(20 + u * 16), 2); c.fillRect(two(x + w - 20), two(y + 30 + u * 16), two(20 + u * 16), 2); } c.globalAlpha = 1; afloat(c, q, Math.round(x) - 92, Math.round(y + up) - 60, t); }); return;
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
    // The violet slip, over everybody's head until the lamps have gone out.
    const z = mine(s) && this.slip; if (z) {
      z.t += 1 / 60; if (z.t > 5.2) this.slip = null; else {
        const c = this.ctx, k = Math.min(1, z.t * 2.4), end = clamp((5.2 - z.t) * 1.6, 0, 1), x = Math.round(z.x), y = Math.round(z.y - 46 - 34 * k + (this.reduced ? 0 : Math.sin(t * 2.2) * 4)), b = boxAt(c, x, y), tilt = this.reduced ? 0 : Math.round(Math.sin(t * 17) * 1.4);
        c.globalAlpha = end; const g = c.createRadialGradient(x, y, 6, x, y, 130 * k); g.addColorStop(0, 'rgba(214, 160, 255, .75)'); g.addColorStop(.4, 'rgba(142, 70, 246, .34)'); g.addColorStop(1, 'rgba(110, 40, 220, 0)'); c.fillStyle = g; c.fillRect(x - 140, y - 140, 280, 280);
        for (const [d, w, f] of [[-15, .9, 0], [0, 1.4, 3], [15, 1, 7]]) flame(c, x + d, y + 14, this.reduced ? f : t + f, w, ['#3a1470', '#6a2cc8', '#9a58f4', '#d4acff', '#ffffff']);
        b(INK, -16 + tilt, -20, 32, 40); b('#7a3cd8', -14 + tilt, -18, 28, 36); b('#b98cff', -14 + tilt, -18, 28, 3); b('#5a24b0', -14 + tilt, 15, 28, 3); for (const [d, w] of [[-10, 20], [-5, 16], [8, 18]]) b('#e6d2ff', -w / 2 + tilt, d, w, 2); b('#ffffff', -6 + tilt, -2, 12, 7); b('#7a3cd8', -2 + tilt, -1, 4, 5); c.globalAlpha = 1;
      }
    }
    old.trekOver.call(this, s, me, t, inView);
  },

  // ---- Light. Inside there is no weather: a veil of one colour with the lamps cut out of it.
  trekLamps(s, lamp, t) {
    old.trekLamps.call(this, s, lamp, t); if (!mine(s) || !s.dg?.trek) return;
    const boss = s.players.find(p => p.alive && p.kind === 'soatve'); if (boss) lamp(boss.x - 20, boss.y, 240, .95);
    for (const q of s.dg.trek.things) switch (q.k) {
      case 'phong': if (!q.night) for (const x of [2746, 3053]) lamp(x, ROOM[1] - 60, 210, .8); lamp(45.3 * T, ROOM[1] - 54, 90, .55); if (q.open && !q.hall) lamp(DOOR.x, DOOR.y, 190, .8); if (q.eye) lamp(HOLE.x, HOLE.y, 90, .9);
        if (!q.hall) break; HALL.lamps.forEach((x, k) => { if (k < HALL.lamps.length - q.tat) lamp(x * T, LONG[1] - 40, 270, .92); }); lamp(DOOR.x, ROOM[1] - 40, 150, .6);
        if (q.tat <= 2) lamp((HALL.exit - 1.75) * T, LONG[1] - 80, 130, .8); if (q.nv) lamp(HALL.staff * T, LONG[1] - 30, 230, 1); if (q.red) HALL.sirens.forEach(x => lamp(x * T, LONG[1] - 70, 330, .72)); break;
      case 'bantiep': if (!one(s, 'phong')?.night) lamp(q.x - 50, q.y - 90, 230, .9); break;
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
    const hush = !inside && dark >= 1 || inside && theme === 'maybay' && this.cabin > .5, red = soft(this, 'alarm', q?.red ? 1 : 0, dt, 5), violet = soft(this, 'violet', q?.so && q.hall && !q.red ? (q.im ? .4 : 1) : 0, dt, 3), goal = theme === 'nhakhach' ? clamp((dark - .3) / .36, 0, 1) * (.7 + .16 * (q?.hall ? q.tat / HALL.lamps.length : 0) - .2 * red) : theme === 'maybay' ? .26 + .54 * (this.cabin || 0) : hush ? .93 : clamp((dark - .14) / .7, 0, 1) * .76, k = soft(this, 'veilNow', goal, dt, 1.1);
    if (theme === 'nhakhach' && k < .05) { c.fillStyle = 'rgba(255, 196, 110, .07)'; c.fillRect(0, 0, this.W, this.H); }
    if (theme === 'thaploa') { const morning = 1 - clamp((dark - .02) / .5, 0, 1); if (morning > 0) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255, 240, 200, ${.8 * morning})`; c.fillRect(0, 0, this.W, this.H); c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(0, 150, 255, ${.28 * morning})`; c.fillRect(0, 0, this.W, this.H); c.restore(); c.fillStyle = `rgba(255, 196, 120, ${.07 * morning})`; c.fillRect(0, 0, this.W, this.H); } }
    if (k > .02) {
      const w = Math.round(this.W / 4), h = Math.round(this.H / 4), f = w / this.W, el = this.dark ??= Object.assign(document.createElement('canvas'), {width: w, height: h}), d = el.getContext('2d');
      d.globalCompositeOperation = 'copy'; d.fillStyle = `rgba(${theme === 'nhakhach' ? Math.round(20 + 62 * red + 24 * violet) + ', ' + Math.round(8 - 6 * red) + ', ' + Math.round(44 - 30 * red + 30 * violet) : theme === 'maybay' ? '16, 8, 38' : '8, 12, 46'}, ${k})`; d.fillRect(0, 0, w, h); d.globalCompositeOperation = 'destination-out';
      const lamp = (x, y, r, a) => { const px = (x - camX) * Z * f, py = (y - camY) * Z * f, pr = r * Z * f; if (px < -pr || py < -pr || px > w + pr || py > h + pr) return; const g = d.createRadialGradient(px, py, pr * .1, px, py, pr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.5, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(px - pr, py - pr, pr * 2, pr * 2); };
      const far = hush && !inside ? 170 : inside ? 230 : 330; if (target) lamp(target.x, target.y, far, .92);
      this.blastLight(lamp); for (const p of s.players) if (p.alive && p.team === 'hero' && p !== target) lamp(p.x, p.y, far * .7, .8);
      this.trekLamps(s, lamp, t); if (s.dg.stairs) lamp(s.dg.stairs.x, s.dg.stairs.y - 50, 260, 1);
      c.imageSmoothingEnabled = true; c.drawImage(el, 0, 0, this.W, this.H); c.imageSmoothingEnabled = false;
    }
    if (q && (red > .01 || violet > .01)) {
      const beat = this.reduced ? .5 : .5 + .5 * Math.sin(t * 5.6), X = v => (v - camX) * Z, Y = v => (v - camY) * Z;   // under one beat a second: it presses, it does not flicker
      if (red > .01) {
        c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255, ${Math.round(104 - 30 * beat)}, ${Math.round(92 - 30 * beat)}, ${red * .62})`; c.fillRect(0, 0, this.W, this.H); c.restore();
        // The lamps turn: two beams each, over walls, floor and people.
        c.save(); c.globalCompositeOperation = 'lighter'; HALL.sirens.concat(q.hall ? [47.9] : []).forEach((x, k) => { const own = k === HALL.sirens.length, sx = X(x * T), sy = Y((own ? ROOM[1] : LONG[1]) - 100), r = 330 * Z; if (!q.red || sx < -r || sx > this.W + r) return;
          const g = once('xoay 07', () => canvas(256, 256, v => { const f = v.createRadialGradient(128, 128, 2, 128, 128, 128); f.addColorStop(0, 'rgba(255, 150, 120, .75)'); f.addColorStop(.3, 'rgba(255, 50, 40, .36)'); f.addColorStop(1, 'rgba(255, 20, 20, 0)'); v.fillStyle = f; for (const a of [0, Math.PI]) { v.beginPath(); v.moveTo(128, 128); v.arc(128, 128, 128, a - .36, a + .36); v.closePath(); v.fill(); } }));
          c.save(); c.translate(sx, sy); c.scale(1, .8); c.rotate(this.reduced ? .9 + k : t * 3.1 + k * 1.1); c.drawImage(g, -r, -r, r * 2, r * 2); c.restore(); }); c.restore();
        edge(this, '#7a0212', red * (.72 + .28 * beat));
      }
      if (violet > .01) { c.fillStyle = `rgba(126, 60, 220, ${.1 * violet})`; c.fillRect(0, 0, this.W, this.H); edge(this, '#3c0f86', violet * (.62 + .24 * beat)); }
    }
    if (this.purple > 0) { this.purple = Math.max(0, this.purple - dt * 1.5); c.save(); c.globalAlpha = Math.min(this.reduced ? .3 : .85, this.purple); c.fillStyle = this.purple > .8 ? '#f4e6ff' : '#8a3cf0'; c.fillRect(0, 0, this.W, this.H); c.restore(); }
    // His lamp through the hole in the door: a beam that goes over the beds one after the other.
    if (q && q.eye === 2) {
      const u = q.a || 0, X = v => (v - camX) * Z, Y = v => (v - camY) * Z, [tx, ty] = ray(s, u), R = 84, hx = X(HOLE.x), hy = Y(HOLE.y); c.save(); c.globalCompositeOperation = 'lighter';
      for (const [wide, a] of [[1, .13], [.74, .15], [.46, .17]]) { const g = c.createLinearGradient(hx, hy, X(tx), Y(ty)); g.addColorStop(0, `rgba(255, 226, 140, ${a * 2.2})`); g.addColorStop(.75, `rgba(255, 206, 110, ${a * .7})`); g.addColorStop(1, 'rgba(255, 206, 110, 0)'); c.fillStyle = g; c.beginPath(); c.moveTo(hx, hy - 5); c.lineTo(X(tx), Y(ty - R * wide)); c.lineTo(X(tx - 10), Y(ty + R * wide)); c.lineTo(hx, hy + 6); c.closePath(); c.fill(); }
      const pool = c.createRadialGradient(0, 0, 0, 0, 0, R * Z); pool.addColorStop(0, 'rgba(255, 228, 150, .62)'); pool.addColorStop(.45, 'rgba(255, 214, 124, .36)'); pool.addColorStop(1, 'rgba(255, 206, 110, 0)');
      c.save(); c.translate(X(tx), Y(ty)); c.scale(.72, 1); c.fillStyle = pool; c.fillRect(-R * Z, -R * Z, R * Z * 2, R * Z * 2); c.restore();
      const spark = c.createRadialGradient(hx, hy, 0, hx, hy, 26 * Z); spark.addColorStop(0, '#fff6d8'); spark.addColorStop(.3, 'rgba(255, 236, 170, .8)'); spark.addColorStop(1, 'rgba(255, 220, 130, 0)'); c.fillStyle = spark; c.fillRect(hx - 26 * Z, hy - 26 * Z, 52 * Z, 52 * Z); c.restore();
    }
    if (theme === 'thaploa' && dark < .3 && !this.reduced) { c.save(); c.globalCompositeOperation = 'lighter'; for (let n = 0; n < 5; n++) { const x = this.W * (.1 + n * .22) + Math.sin(t * .2 + n) * 30; c.fillStyle = `rgba(255, 224, 150, ${.05 * (1 - dark / .3) * (1 + .4 * Math.sin(t * .7 + n * 2))})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 90, 0); c.lineTo(x - 160, this.H); c.lineTo(x - 330, this.H); c.closePath(); c.fill(); } c.restore(); }
    // It happened again.
    if (one(s, 'than')?.shake && !this.reduced) this.shake = Math.max(this.shake, .5);
  },

  // ---- The alarm on top of everything: striped tape along the edges, and the seconds that are left.
  dungeonHud(s, me, t, dt) {
    const q = mine(s) && s.mapTheme === 'nhakhach' && s.phase === 'play' ? one(s, 'phong') : null, c = this.ctx, W = this.hudW, H = this.hudH;
    if (q?.red) { const h = 9, go = this.reduced ? 0 : t * 34 % 36; for (const y of [0, H - h]) { c.save(); c.beginPath(); c.rect(0, y, W, h); c.clip(); c.fillStyle = '#1a0a12'; c.fillRect(0, y, W, h); c.fillStyle = '#ff4a3a'; for (let x = -36 + (y ? -go + 36 : go); x < W + 36; x += 36) { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + 10, y); c.lineTo(x + 28, y); c.lineTo(x + 18, y + h); c.closePath(); c.fill(); } c.fillStyle = INK; c.fillRect(0, y ? y - 2 : h, W, 2); c.restore(); } }
    old.dungeonHud.call(this, s, me, t, dt);
    if (!q?.sec || s.tale?.held || this.banner?.ttl > 0) return;
    const beat = this.reduced ? 0 : Math.max(0, 1 - (this.secAt = q.sec === this.secIs ? this.secAt + dt : 0) * 3), X = this.top.x, Y = Math.max(this.top.y + 48, (this.goalEnd || 0) + 8); this.secIs = q.sec;
    const big = Math.round((q.sec <= 10 ? 46 : 38) + beat * 10); this.outlined('KIỂM TRA SAU', X, Y + 6, '#ffd0c0', this.fit(12)); this.outlined(String(q.sec), X, Y + 12 + big * .84, q.sec <= 10 && beat > .3 ? '#ffffff' : '#ff5a48', big);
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
      case 'luc': case 'rotdo': case 'hithot': case 'run': case 'nac': play(type); return true;
      case 'nay': play('nay'); say('RẮC!', '#ffe27a', 1.2); shake(.3); bits(14, ['#8c623c', '#c8b08a', '#ffffff'], 150, 50, 4, .6); return true;
      case 'ngaxuong': if (item === 1) { play('ngado'); shake(.35); bits(14, ['#8a7ab0', '#5c4c84', '#b8acc8'], 120, 24, 4, .5); } else play('chan'); return true;
      // Somebody is thrown back from the door; words come up through paper; steps far down the corridor; the iron bar falls, and somebody else has it.
      case 'batnga': play('hithot'); shake(.5); bits(10, ['#ffffff', '#ffe27a'], 170, 40, 3, .35); return true;
      case 'hienchu': play('hienchu'); return true;
      case 'dongxa': play('dongxa'); return true;
      case 'rotsat': play('rotsat'); say('KENG!', '#dce6f0', 1.2, 26); bits(10, ['#ffffff', '#ffe27a', '#8d99ae'], 150, 50, 3, .4); return true;
      case 'nhatsat': play('nhatsat'); return true;
      case 'bigap': play('bigap'); say(item || '', '#ff8a6a', 1.5, 52); bits(12, ['#ff8a6a', '#ffd0a0', '#ffffff'], 170, 50, 4); if (player === this.me) shake(.3); return true;
      case 'soiden': play('rung'); return true;
      case 'daytra': play('tach'); return true;
      case 'heo': play('guc'); bits(12, ['#94863c', '#5a4a26', '#c8b468'], 60, 30, 3); return true;
      case 'uong': play('uong'); say('ỰC', '#ffd0a0', 1); return true;
      case 'mocua': play('cong'); say('CẠCH!', '#ffe27a', 1); return true;
      case 'bamlo': play('bamlo'); bits(7, PAPER, 130, 40, 3, .4); return true;
      case 'dubam': play('bamlo'); say(item || '', '#ff8a6a', 1.5, 52); bits(12, PAPER, 170, 50, 4); if (player === this.me) shake(.3); return true;
      case 'no07': play('noxa'); if (item !== 1) { this.white = .4; this.blast('lua', x, y, 170); this.blast('khoi', x, y - 40, 150); shake(.9); bits(40, ['#ffcf6a', '#ff8a3a', '#fff0c0', '#5a3a30'], 420, 60, 6, 1); } return true;
      case 'laydong': play('lay'); say('DẬY!', '#fff2c8', 1); return true;
      case 'caycua': play('caycua'); shake(.25); bits(10, ['#c8d0d8', '#8d97a2', '#ffe27a'], 130, 50, 4, .5); return true;
      case 'mokhoa': play('mokhoa'); say('CẠCH!', '#ffe27a'); return true;
      case 'keotu': play('keotu'); shake(.5); return true;
      case 'nghieng': play('rung'); shake(.7); return true;
      case 'cuoinho': play('cuoinho'); return true;
      case 'sup': play('sup'); shake(.2); return true;
      case 'chop': play('chop'); if (!calm) this.white = Math.max(this.white || 0, .16); return true;
      case 'cuabay': play('gio'); play('rung'); shout('CỬA MỞ RỒI!', '#ffd08a'); shake(.6); return true;
      case 'gio': play('gio'); shake(.3); return true;
      case 'tatden': play('tatden'); shake(.2); return true;
      case 'tatbang': play('tatbang'); say('…', '#cfe0ff', 1.6, 80); return true;
      case 'loi': play('loi'); this.blast('gam', x, y - 30, 240, {tone: '#ffd76a'}); bits(22, ['#ffd76a', '#ffffff', '#ffb45a'], 260, 40, 4, .7); shake(.35); return true;
      case 'duave': play('lat'); play('manhmoi'); bits(12, PAPER, 60, 70, 3, .9); return true;
      case 'suongtan': play('trang'); return true;
      case 'lonlen': play('trang'); bits(26, ['#8fe3d0', '#ffffff', '#ffe27a'], 110, 90, 3, .9); return true;
      case 'manhmoi': play('manhmoi'); bits(10, ['#8fe3d0', '#ffffff'], 70, 70, 3, .7); return true;
      // The slip that was green. It is torn out of the hand, burns over everybody's head, and the light goes with it.
      case 'nong': play('nong'); say('NÓNG!', '#ffb45a', 1.1); bits(8, ['#ff8a3a', '#ffd76a', '#ffffff'], 60, 70, 3); return true;
      case 'chaygiay': play('chaygiay'); this.purple = Math.max(this.purple || 0, .16 + (+item || 0) * .1); shake(.12 + (+item || 0) * .1); bits(10, ['#b07cff', '#5fd35a', '#ead6ff'], 120, 60, 4, .8); return true;
      case 'lodien': play('lodien'); shout('NHIỆM VỤ BÍ MẬT', '#d9b8ff'); shake(1); this.purple = 1.15; this.slip = {t: 0, x, y}; this.blast('gam', x, y - 30, 320, {tone: '#b07cff'}); this.blast('gam', x, y - 30, 190, {tone: '#ffffff', wait: .12}); bits(64, ['#b07cff', '#ead6ff', '#ffffff', '#7a3cf0', '#5fd35a'], 420, 90, 5, 1.2); return true;
      case 'het': { play('het'); const k = this.labels.length; say(item || '!', ['#ffffff', '#ead6ff', '#ffd0a0'][k % 3], 1.35, 48 + k % 3 * 15); const me_ = this.labels.at(-1); for (let r = 0; r < 6 && this.labels.some(l => l !== me_ && Math.abs(l.x - me_.x) < 110 && Math.abs(l.y - me_.y) < 14); r++) me_.y -= 14; for (const d of [-9, 0, 9]) this.particles.push({x: x + d, y: y - 34, vx: d * 6, vy: -70, ttl: .4, color: '#ffffff', size: 3}); return true; }
      case 'dentat': play('dentat'); if (close) { shake(.16); bits(7, ['#ffd76a', '#ffffff', '#8a7a9a'], 90, 10, 3, .5); } return true;
      case 'imlang': play('imlang'); return true;
      case 'baodong': if (this.s.mapTheme !== 'nhakhach') break; play('coi'); shout('VỀ GIƯỜNG NGAY!', '#ff5a48'); shake(.8); return true;
      case 'coi': play('coi'); return true;
      case 'cuabat': play('sapcua'); if (close) { say('RẦM!', '#ffb0a0', 1.2, 90); shake(.6); } return true;
      case 'sapcua': play('sapcua'); say('RẦM!', '#ffb0a0', 1.2, 60); shake(.9); bits(16, ['#8c623c', '#c8b08a', '#ffffff'], 160, 20, 4, .6); return true;
      case 'timdap': play('timdap'); return true;
      case 'gocua': play('gocua'); say('CỐC CỐC CỐC', '#ffe9b8', 1.2, 84); return true;
      case 'dongdau': play('dongdau'); shake(.12); bits(6, ['#fff3d0', '#d8504a'], 60, 22, 4, .4); return true;
      case 'giay': play('giay'); shake(.1); bits(9, ['#fff3d0', '#7fc0b0', '#ffffff'], 80, 30, 4, .5); return true;
      case 'namxuong': case 'ngoiday': if (close) play('chan'); return true;
      case 'goi': if (player === -1) { play('goi'); return true; } break;
      case 'vothe': case 'nutthe': case 'choang': { const n = this.labels.length, done = old.dungeonBurst.call(this, ev); for (const l of this.labels.slice(n)) l.y -= ev.type === 'choang' ? 84 : 46; return done; }   // he is tall: not across his face
    }
    return old.dungeonBurst.call(this, ev);
  }
});
})();
