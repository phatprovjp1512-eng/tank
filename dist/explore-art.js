// Hội Thợ Săn: what a house one searches (explore.js) looks like. One room at a time, everything round it black:
// its walls and floor are painted once and kept, what stands in it is drawn between the people. The same room
// has two faces, the day of the seventh of July and seven years later; the later one is not drawn anew, it is
// aged here: paint comes off, moss, roots, holes in the boards, no light but one's own.
(() => {
'use strict';
const {INK, T, TAU, clamp, once, canvas, BITS} = Arena.dungeonKit, {boxAt, goods, flame, piece} = HuntArt, {HOUSES, view, live, opened, roomAt, DIR} = Explore, P = Arena.prototype, old = {};
for (const k of ['dungeonFocus', 'dungeonGround', 'dungeonLight', 'dungeonHud', 'dungeonMap', 'dungeonStart', 'trekThing', 'trekBlock', 'trekFolk', 'areaBanner', 'dungeonBurst']) old[k] = P[k];
const rnd = (x, y = 0, s = 0) => { let h = Math.imul((x | 0) + 7, 374761393) ^ Math.imul((y | 0) + 13, 668265263) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const two = v => Math.round(v / 2) * 2, gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
Object.assign(BITS, {khanuot: ['#f6eedc', '#b2dec4', '#6a8a94'], validoi: ['#94683c', '#dca46a', '#f0c86a'], chongvali: ['#94683c', '#7a3042', '#f0c86a']});

const houseOf = s => s?.tale?.x ? HOUSES[s.tale.x.id] || null : null;
let memo = {f: null, set: null}; const flags = s => { const f = s.tale.x.f || ''; if (memo.f !== f) memo = {f, set: new Set(f.split(',').filter(Boolean))}; return memo.set; };
// The room one looks into: where whoever plays stands, or where the story points.
function own(A, s) {
  const H = houseOf(s); if (!H) return null; const at = s.tale.look || s.players[A.me] || s.players.find(p => p.team === 'hero' && p.alive) || s.players[0], k = at && roomAt(H, at);
  if (k) A.houseRoom = k; return H.rooms[A.houseRoom] || H.rooms[H.start];
}

// ==== Walls and floors =======================================================================================
// wall: a strip of 128 x 104 that repeats; floor: painted over the whole room; tint: the colour of the paper in this room.
const px = c => (tone, x, y, w, h) => { c.fillStyle = tone; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const shade = (hex, by) => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(d => clamp(Math.round((n >> d & 255) * (1 + by)), 0, 255).toString(16).padStart(2, '0')).join(''); };
const stripe = make => canvas(128, 116, c => make(c, px(c)));
const WALLS = {
  giay: () => piece('tuongvai'), hanh: () => piece('tuonghanh'),
  // Two paints, a line between them: where only the staff walks.
  son: () => once('tuong son', () => stripe((c, b) => { b('#d9d2ba', 0, 0, 128, 116); for (let k = 0; k < 90; k++) b(rnd(k, 1) > .5 ? '#e6dfca' : '#cbc3a8', rnd(k, 2) * 128, 10 + rnd(k, 3) * 50, 2 + rnd(k, 4) * 8, 2); b('#a89f84', 0, 0, 128, 8); b('#5f8f82', 0, 58, 128, 58); for (let k = 0; k < 70; k++) b(rnd(k, 5) > .5 ? '#6fa194' : '#527e73', rnd(k, 6) * 128, 64 + rnd(k, 7) * 46, 2 + rnd(k, 8) * 8, 2); b('#2f4f4a', 0, 56, 128, 4); b('#8fc0b0', 0, 60, 128, 2); b('#38584f', 0, 106, 128, 10); })),
  gach: () => once('tuong gach', () => stripe((c, b) => { b('#a9c0be', 0, 0, 128, 116); for (let y = 0; y < 116; y += 16) for (let x = 0; x < 128; x += 16) { const low = y > 60, u = rnd(x, y, 3), t = low ? (u > .5 ? '#5fa6a0' : '#569a95') : u > .85 ? '#e2ebe6' : '#eef5ef'; b(t, x + 1, y + 1, 14, 14); b(low ? '#8cc8bf' : '#ffffff', x + 1, y + 1, 14, 2); b(low ? '#417c79' : '#c6d6d2', x + 1, y + 13, 14, 2); if (!low && u > .8) b('#ffffff', x + 4, y + 4, 2, 5); } b('#d8a23c', 0, 58, 128, 5); b('#f2cf72', 0, 58, 128, 2); b('#2f5654', 0, 108, 128, 8); })),
  lanh: () => once('tuong lanh', () => stripe((c, b) => { b('#b9d3de', 0, 0, 128, 116); for (let x = 0; x < 128; x += 32) { b('#8fb0c0', x, 0, 2, 116); b('#e6f4f8', x + 2, 0, 2, 116); for (const y of [12, 98]) b('#6f8fa0', x + 8, y, 3, 3); } for (let x = 0; x < 128; x += 4) { const h = 6 + rnd(x, 9) * 22; b('#f4fcff', x, 0, 4, h); b('#d8eef6', x, h, 4, 4); const k = 6 + rnd(x, 5) * 16; b('#f4fcff', x, 116 - k, 4, k); } })),
  kinh: () => once('tuong kinh', () => stripe((c, b) => { for (let y = 0; y < 116; y += 4) b(['#8fd0ea', '#a4dcee', '#bce8f0', '#d4f2ee'][Math.min(3, y / 26 | 0)], 0, y, 128, 4); for (const [x, y, w] of [[14, 22, 34], [70, 14, 40], [40, 46, 30]]) { b('#eefaf6', x, y, w, 6); b('#eefaf6', x + 6, y - 4, w * .5, 4); } b('#6aa85a', 0, 66, 128, 20); for (let x = 0; x < 128; x += 8) b(rnd(x, 3) > .5 ? '#82c06a' : '#5a9650', x, 62 - rnd(x, 4) * 8, 8, 14); for (let x = 0; x < 128; x += 32) { b('#2f5a48', x, 0, 6, 116); b('#5f9478', x, 0, 2, 116); } for (const y of [0, 40, 82]) { b('#2f5a48', 0, y, 128, 6); b('#5f9478', 0, y, 128, 2); } b('#7a4a36', 0, 88, 128, 28); for (let y = 88; y < 116; y += 10) for (let x = (y / 10 | 0) % 2 * 10 - 10; x < 128; x += 20) { b(rnd(x, y) > .5 ? '#9a5e42' : '#8a5440', x + 1, y + 1, 18, 8); } })),
  da: () => once('tuong da', () => stripe((c, b) => { b('#23222c', 0, 0, 128, 116); for (let y = 0, r = 0; y < 116; y += 20, r++) for (let x = r % 2 * -18, k = 0; x < 128; k++) { const w = 26 + ((r * 7 + k * 5) % 4) * 6, W = Math.min(w, 128 - x), u = rnd(k, r, 6), t = u > .66 ? '#5c5a68' : u > .33 ? '#524f5e' : '#494756'; b(t, x + 1, y + 1, W - 2, 18); b(shade(t, .2), x + 1, y + 1, W - 2, 2); b(shade(t, -.28), x + 1, y + 16, W - 2, 3); if (u > .7) b(shade(t, -.2), x + 6, y + 7, 6, 2); x += w; } })),
  toi: () => once('tuong toi', () => stripe((c, b) => { b('#43303c', 0, 0, 128, 116); for (let k = 0; k < 120; k++) b(rnd(k, 1) > .5 ? '#4e3844' : '#392833', rnd(k, 2) * 128, rnd(k, 3) * 116, 4 + rnd(k, 4) * 14, 2); b('#2a1c26', 0, 0, 128, 10); b('#2a1c26', 0, 96, 128, 20); b('#614a58', 0, 94, 128, 2); })),
  dat: () => once('tuong dat', () => stripe((c, b) => { b('#5a3f2e', 0, 0, 128, 116); for (let k = 0; k < 260; k++) { const u = rnd(k, 1); b(u > .7 ? '#6e4e38' : u > .35 ? '#4c3426' : '#61452f', two(rnd(k, 2) * 126), two(rnd(k, 3) * 114), 4 + two(rnd(k, 4) * 10), 2 + two(rnd(k, 5) * 4)); } for (let k = 0; k < 9; k++) { const x = rnd(k, 6) * 116, y = 14 + rnd(k, 7) * 84; b('#7c7a80', x, y, 10, 6); b('#9c9aa0', x, y, 10, 2); b('#54525c', x, y + 6, 10, 2); } for (const x of [0, 64]) { b('#2c1c14', x, 0, 16, 116); b('#7a5636', x + 2, 0, 12, 116); b('#946c46', x + 2, 0, 3, 116); b('#5a3c26', x + 11, 0, 3, 116); } b('#2c1c14', 0, 0, 128, 14); b('#7a5636', 0, 2, 128, 9); b('#946c46', 0, 2, 128, 2); })),
  // The house from outside: plaster, a gutter, small windows with their shutters closed.
  ngoai: () => once('tuong ngoai', () => stripe((c, b) => { b('#e8d6ac', 0, 0, 128, 116); for (let k = 0; k < 110; k++) b(rnd(k, 1) > .5 ? '#f2e4c2' : '#d8c294', rnd(k, 2) * 128, 12 + rnd(k, 3) * 90, 3 + rnd(k, 4) * 12, 2); b('#8a4a3a', 0, 0, 128, 12); for (let x = 0; x < 128; x += 12) { b('#b0604a', x + 1, 1, 10, 9); b('#c97a5e', x + 1, 1, 10, 2); } b('#6a5a4a', 0, 12, 128, 3); for (const x of [44]) { b(INK, x - 2, 28, 44, 46); b('#4a8a78', x, 30, 40, 42); for (let y = 32; y < 70; y += 5) { b('#5fa690', x + 3, y, 15, 3); b('#5fa690', x + 22, y, 15, 3); } b('#2f5a50', x + 19, 30, 2, 42); b('#a07a50', x - 6, 74, 52, 5); } b('#9a8a6e', 0, 96, 128, 20); for (let x = 0; x < 128; x += 22) { b('#7c6e58', x, 98, 2, 18); } b('#b8a888', 0, 96, 128, 3); }))
};
const FLOORS = {
  van(c, b, x0, y0, w, h, m) { const [t1, t2, t3] = m.van || ['#94663e', '#a27348', '#83583a']; for (let y = 0, r = 0; y < h; y += 16, r++) { let x = -rnd(r, 3) * 90; while (x < w) { const L = 84 + rnd(r, x | 0) * 76, u = rnd(r, (x | 0) + 9), t = u > .66 ? t1 : u > .33 ? t2 : t3, a = Math.max(0, x), e = Math.min(w, x + L); if (e > a) { b(t, x0 + a, y0 + y, e - a, 16); b(shade(t, .13), x0 + a, y0 + y, e - a, 2); b(shade(t, -.3), x0 + a, y0 + y + 14, e - a, 2); b(shade(t, -.34), x0 + e - 2, y0 + y, 2, 16); for (let k = 0; k < 3; k++) { const g = a + rnd(r * 5 + k, x | 0) * (e - a - 26); if (g > a) b(shade(t, -.12), x0 + two(g), y0 + y + 4 + k * 4, 14 + rnd(k, r) * 18, 2); } } x += L; } } },
  caro(c, b, x0, y0, w, h, m) { const S = m.o || 32, [p, q] = m.caro || ['#e4ead8', '#6fa79c']; for (let y = 0; y < h; y += S) for (let x = 0; x < w; x += S) { const t = (x / S + y / S) % 2 ? q : p, W = Math.min(S, w - x), H = Math.min(S, h - y), u = (rnd(x, y, 4) - .5) * .1, k = shade(t, u); b(shade(t, -.22), x0 + x, y0 + y, W, H); b(k, x0 + x + 1, y0 + y + 1, W - 2, H - 2); b(shade(t, .1 + u), x0 + x + 1, y0 + y + 1, W - 2, 2); if (rnd(x, y, 8) > .86) b(shade(t, -.12), x0 + x + 8, y0 + y + 12, 10, 2); } },
  da(c, b, x0, y0, w, h) { b('#2b2a34', x0, y0, w, h); for (let y = 0, r = 0; y < h; y += 32, r++) for (let x = r % 2 * -26, k = 0; x < w; k++) { const L = 44 + (r * 5 + k * 7) % 3 * 12, a = Math.max(0, x), e = Math.min(w, x + L), H = Math.min(32, h - y), u = rnd(k, r, 2), t = u > .7 ? '#63606c' : u > .35 ? '#595663' : '#504d5a'; if (e > a) { b(t, x0 + a + 1, y0 + y + 1, e - a - 2, H - 2); b(shade(t, .16), x0 + a + 1, y0 + y + 1, e - a - 2, 2); b(shade(t, -.2), x0 + a + 1, y0 + y + H - 3, e - a - 2, 2); if (u > .6) b(shade(t, -.18), x0 + a + 12, y0 + y + 12, 12, 2); } x += L; } },
  dat(c, b, x0, y0, w, h) { b('#5f4430', x0, y0, w, h); for (let k = 0; k < w * h / 260; k++) { const u = rnd(k, 1); b(u > .66 ? '#70523a' : u > .3 ? '#523927' : '#664a34', x0 + two(rnd(k, 2) * (w - 12)), y0 + two(rnd(k, 3) * (h - 6)), 4 + two(rnd(k, 4) * 12), 2 + two(rnd(k, 5) * 3)); } for (let k = 0; k < w / 40; k++) { const x = x0 + rnd(k, 6) * (w - 14), y = y0 + rnd(k, 7) * (h - 10); b('#3a271b', x - 1, y + 4, 12, 4); b('#8a8690', x, y, 10, 6); b('#aaa6b0', x, y, 10, 2); } },
  // Grass with a way of flat stones from door to door.
  co(c, b, x0, y0, w, h, m, r) {
    b('#5a9448', x0, y0, w, h); for (let k = 0; k < w * h / 200; k++) { const u = rnd(k, 1), x = x0 + two(rnd(k, 2) * (w - 8)), y = y0 + two(rnd(k, 3) * (h - 8)); if (u > .5) { b(u > .75 ? '#6cab54' : '#4c8240', x, y, 4 + two(rnd(k, 4) * 8), 2); } else { b('#467a3c', x, y, 2, 6); b('#7cbc60', x + 2, y - 2, 2, 6); } }
    for (let k = 0; k < w / 26; k++) { const x = x0 + rnd(k, 8) * (w - 8), y = y0 + rnd(k, 9) * (h - 8), t = ['#fff6dc', '#ffd76a', '#f4b8a8'][k % 3]; b(t, x, y, 4, 4); b('#ffffff', x, y, 2, 2); }
    const stone = (x, y, k) => { b('#3c5a38', x - 13, y - 8, 28, 18); b('#b3ad9e', x - 14, y - 10, 28, 17); b('#cfc9ba', x - 14, y - 10, 28, 3); b('#938d80', x - 14, y + 4, 28, 3); if (k % 3 === 0) b('#a09a8c', x - 6, y - 3, 10, 2); };
    const mid = {x: x0 + w / 2, y: y0 + h * .7}; for (const D of r.doors) { const E = D.A.room === r.id ? D.A : D.B, L = gap(E, mid), n = Math.floor(L / 34); for (let k = 0; k <= n; k++) { const u = k / n; stone(E.x + (mid.x - E.x) * u + (rnd(k, 5) - .5) * 10, E.y + (mid.y - E.y) * u + (rnd(k, 6) - .5) * 8, k); } }
  }
};
const LOOKS = {
  phong: {wall: 'giay', floor: 'van', beam: '#6b4a30'}, hanhlang: {wall: 'hanh', floor: 'van', van: ['#6a452f', '#765037', '#5c3b2a'], beam: '#4c3226', runner: true}, nhanvien: {wall: 'son', floor: 'caro', caro: ['#a9ac98', '#969a88'], beam: '#5a5a50'},
  gach: {wall: 'gach', floor: 'caro', beam: '#3f6664'}, lanh: {wall: 'lanh', floor: 'caro', caro: ['#cfe4ec', '#b8d2de'], beam: '#6f8fa0'}, sanh: {wall: 'giay', floor: 'caro', o: 64, caro: ['#f0e2c0', '#b8564a'], beam: '#7a4a28', tint: '#c9483e'},
  san: {wall: 'ngoai', floor: 'co', beam: '#8a4a3a', open: true}, kinh: {wall: 'kinh', floor: 'caro', caro: ['#c08a62', '#a8744f'], beam: '#2f5a48', open: true}, ham: {wall: 'da', floor: 'da', beam: '#35333f'}, do: {wall: 'toi', floor: 'caro', caro: ['#5a4450', '#4c3843'], beam: '#2a1c26'}, dat: {wall: 'dat', floor: 'dat', beam: '#4a3222'}
};
// The colour of the paper: no two bedrooms are alike.
const TINT = {p3: '#4a7ac8', p2: '#c85a72', p1: '#5a9a62', p5: '#b86ac0', vp: '#2f7a6c', doc: '#b0402e', an: '#e07a2e', p6: '#6a58c8'}, RUG = {p3: '#3f62a8', p2: '#a84058', p1: '#4a8452', vp: '#7a3a44', doc: '#3f6a62', an: '#a8503a', p6: '#5646a0', sanh: '#8a2e3a', p5: '#8a4a98', p4: '#4a8a7c'};

// A door in the north wall, its middle at x. leaf: the picture of it; open: one looks through it.
const LEAF = {cuago: [42, 120], cuasat: [42, 120], cuakinh: [42, 120], cuakinhnho: [42, 120], cuacuon: [58, 120], cuanv: [42, 120], cuanha: [130, 136]}, WIDE = {cuacuon: 92, cuanha: 216}, leafOf = look => LEAF[look] || [38, 116], art = look => look === 'cuanv' ? 'cuanv0' : look;
function door(c, x, y0, D, open, now) {
  const b = px(c), [ax, ay] = leafOf(D.look), wide = WIDE[D.look] || 50, hole = (w, h) => { b('#0d0913', x - w / 2, y0 - h, w, h + 6); b(now ? '#1d2624' : '#3a2820', x - w / 2, y0 - 22, w, 28); b(now ? '#141c1c' : '#2a1c1a', x - w / 2, y0 - 30, w, 8); };
  if (!D.look) {   // a hole somebody made: bricks out of the wall, or boards pushed aside
    hole(54, 96); for (let k = 0; k < 26; k++) { const s = k % 2 ? 1 : -1, y = y0 - 96 + (k >> 1) * 8, w = 6 + rnd(k, 3) * 12; b(rnd(k, 4) > .5 ? '#8a4a3a' : '#6e3a30', s > 0 ? x + 27 - w * .4 : x - 27 - w * .6, y, w, 7); } for (let k = 0; k < 7; k++) b(k % 2 ? '#8a4a3a' : '#6e3a30', x - 27 + k * 8, y0 - 102 + rnd(k, 6) * 8, 7, 8); return;
  }
  if (!open) { goods(c, now ? aged(art(D.look)) : art(D.look), x, y0 + 5, ax, ay); return; }
  // Its frame, the dark behind, the leaf turned against the wall.
  hole(wide, 104); const el = piece(now ? aged(art(D.look)) : art(D.look)), edge = (ax * 2 - wide) / 2; if (el.width < 2) return;
  c.drawImage(el, 0, 0, edge, ay, Math.round(x - ax), y0 + 5 - ay, edge, ay); c.drawImage(el, ax * 2 - edge, 0, edge, ay, Math.round(x + ax - edge), y0 + 5 - ay, edge, ay); c.drawImage(el, 0, 0, ax * 2, 14, Math.round(x - ax), y0 + 5 - ay, ax * 2, 14);
  if (D.look === 'cuacuon') { c.drawImage(el, 10, 100, 96, 18, x - 48, y0 - 103, 96, 18); return; }
  if (D.look === 'cuanha') { c.drawImage(el, 22, 112, 216, 22, x - 108, y0 - 108, 216, 22); for (let k = 0; k < 5; k++) b(`rgba(255, 214, 130, ${.1 + k * .05})`, x - 108 + k * 14, y0 - 60 + k * 12, 216 - k * 28, 66 - k * 12); return; } c.drawImage(el, edge, 14, wide, ay - 14, Math.round(x - wide / 2), y0 + 19 - ay, 13, ay - 14); c.fillStyle = 'rgba(12, 8, 20, .3)'; c.fillRect(Math.round(x - wide / 2) + 11, y0 + 19 - ay, 3, ay - 14);
}
// A picture seven years later: `name` + '~'. The colour is gone, dust on top, moss at the foot. find() asks here for it.
const aged = name => { if (!OLDER.has(name)) { const el = piece(name); if (el.width < 2) return name; OLDER.set(name, canvas(el.width, el.height, c => wear(c, el))); } return name + '~'; }, OLDER = new Map();
function wear(c, el) {
  const w = el.width, h = el.height; c.drawImage(el, 0, 0); c.globalCompositeOperation = 'source-atop'; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = .55; c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); c.restore(); c.globalCompositeOperation = 'destination-in'; c.drawImage(el, 0, 0); c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(52, 66, 58, .34)'; c.fillRect(0, 0, w, h);
  for (let k = 0; k < w * h / 160; k++) { const x = two(rnd(k, w, 1) * w), y = two(rnd(k, h, 2) * h), u = rnd(k, 5), low = y / h; c.fillStyle = u < low * .55 ? ['rgba(78, 116, 62, .8)', 'rgba(104, 146, 74, .75)', 'rgba(56, 88, 52, .8)'][k % 3] : u > .7 ? 'rgba(20, 20, 26, .3)' : 'rgba(220, 224, 204, .16)'; c.fillRect(x, y, 2 + two(rnd(k, 7) * 6), 2); }
  c.globalCompositeOperation = 'source-over';
}
const show = (c, name, x, y, ax = 0, ay = 0) => { if (name.endsWith('~')) { const el = OLDER.get(name.slice(0, -1)); if (el) c.drawImage(el, Math.round(x - ax), Math.round(y - ay)); } else goods(c, name, x, y, ax, ay); };

// ==== What hangs and what stands ==============================================================================
const HUNG = {   // picture, or how to find it: [name, how far its foot hangs over the floor line]
  cuaso: () => ['cuaso', 8], khung: () => ['khung', 34], tranhtau: q => q.look === 'gio' ? ['donghotreo', 34] : ['tranhtau', 34], loatuong: () => ['loatuong', 62], cuavehl: () => ['cuave', -4], bangtruc: () => ['bangtruc', 32], bangchia: (q, f) => ['bangchia' + (f.has('u_' + q.id) || f.has('i_k3') ? 1 : 0), 32], dongho: () => ['dongho', 14],
  lich: () => ['lich', 38], aokhoac: () => ['aokhoac', 6], daykhan: () => ['daykhan', 4], thangdo: () => ['thangdo', 10], caudao: () => ['caudao', 26], vannuoc: () => ['vannuoc', 22], ongnuoc: () => ['ongnuoc', 0], guongtuong: () => ['guongtuong', 20], dayanh: () => ['dayanh', 44], tranhtuong: () => ['tranhtuong', 4], giaydan: () => ['giaydan', -2], gachvo: () => ['gachvo', -4], bangve2: () => ['bangve2', 18], cuakinh: () => ['cuakinh', -5]
};
const used = (q, f) => f.has('u_' + q.id), FULL = {giuong: 1};
const STAND = {   // things that take up cells: the picture; its foot is the south side of its cells
  tuao: (q, f) => 'tuao' + (used(q, f) && !q.hide ? 1 : 0), tudau: (q, f, now) => 'tudau' + (used(q, f) ? 1 : now ? 2 : 0), tunuoc: () => 'tunuoc0', tulanh: (q, f, now) => 'tulanh' + (now ? 1 : 0), giogiat: () => 'giogiat0', thungrac: (q, f, now) => 'thungrac' + (now ? 1 : 0), chaucay: (q, f, now) => 'chaucay' + (now ? 1 : 0),
  locker: q => q.id === 'tu1' ? 'locker1' : 'locker2', maygiat: (q, f, now) => 'maygiat' + (!now && q.id === 'may2' && !f.has('i_k2') ? 1 : 0), ghesofa: q => q.look === 'go' ? 'gheda' : 'ghesofa', loahop: q => q.look === 'cat' ? 'chungcat' : 'loahop', vali: () => 'valido', kehanhly: () => 'kehanhly'
};
const LOOSE = {   // things one walks over or that lie on others: [picture, how far up, how much nearer to the eye]
  xeday: q => ['xeday' + (q.look || 0), 0, 4], ghean: q => ['ghean' + (q.quay ? '-' + q.quay : ''), 0, 0], ghenho: q => ['ghenho' + (q.quay ? '-' + q.quay : ''), 0, 0],   // quay: the way its sitter looks (e, w, n; nothing: towards us)
  hopchi: () => ['hopchi', -18, 40], micro2: () => ['micro2', 0, 0], chuongban: () => ['chuongban', 34, 60], soky: () => ['soky', 32, 60], gamgiuong: () => ['gamgiuong', 0, -30], chiaroi: () => ['chiaroi', 0, -30], giaydat: () => ['giaydat', 0, -30], datbang: () => ['datbang', 0, -40], hopsap: () => ['hopsap', 0, 0], canxang: () => ['canxang', 0, 0], xengdung: () => ['xengdung', 0, 0], dau: () => null, giengtroi: () => null
};
// ---- Chairs -------------------------------------------------------------------------------------------
// A chair stands the way its sitter looks: 'E' and 'W' from the side with its back behind them, 'S' towards us, 'N' away from us, so that its back is
// in front of whoever sits there. b: a box counted from the point between its feet. T3: dark, middle, light. high: the seat over the floor, rise: the
// back over the seat, cloth: what lies on the seat. The sitter's feet are at the same point (see seatAt).
function chair(b, way = 'S', T3 = ['#6a4426', '#a0703e', '#cc9a5c'], {high = 9, rise = 14, cloth = null, arms = false, full = false} = {}) {   // full: somebody sits there and hides the seat
  const [lo, mid, hi] = T3, top = -high - rise, w = way === 'W' ? -1 : 1, box = (x, y, W, H, t) => { b(INK, x - 1, y - 1, W + 2, H + 2); b(t, x, y, W, H); }, sit = cloth || [mid, hi];
  b('rgba(10, 8, 18, .32)', -12, -3, 25, 6);
  if (way === 'E' || way === 'W') {
    const at = (x, W) => w > 0 ? x : -x - W, put = (x, y, W, H, t) => box(at(x, W), y, W, H, t), dot = (x, y, W, H, t) => b(t, at(x, W), y, W, H);
    put(-10, -high - 4, 3, high, lo); put(5, -high - 4, 3, high + 1, lo);                          // the far legs
    put(-13, top - 4, 4, rise + 5, lo); dot(-13, top - 4, 4, 4, hi);                               // the far post and the top of the back, seen a little from above
    put(-10, -high - 5, 18, 6, sit[0]); dot(-10, -high - 5, 18, 2, sit[1]); put(-10, -high, 18, 2, lo);
    put(-10, -high + 2, 3, high - 2, mid); put(5, -high + 2, 3, high - 2, mid);
    put(-13, top, 4, rise + 2, mid); dot(-13, top, 1, rise + 2, hi); if (arms) { put(-9, -high - 10, 15, 2, mid); dot(-9, -high - 10, 15, 1, hi); put(4, -high - 8, 2, 7, mid); }
  } else if (way === 'N') {
    if (!full) { box(-9, -high - 5, 18, 6, sit[0]); b(sit[1], -9, -high - 5, 18, 1); } for (const x of [-10, 7]) { box(x, top, 3, high + rise, mid); b(hi, x, top, 1, high + rise); }
    box(-10, top, 20, 5, mid); b(hi, -10, top, 20, 2); if (!full) box(-7, top + 9, 14, 2, mid); box(-7, -high + 1, 14, 2, lo);
  } else {
    for (const x of [-10, 7]) { box(x, top, 3, rise + 2, lo); b(mid, x, top, 1, rise + 2); } box(-10, top, 20, 5, mid); b(hi, -10, top, 20, 2); box(-7, top + 9, 14, 2, lo);
    for (const x of [-9, 6]) box(x, -high + 2, 3, high - 2, mid); box(-10, -high - 5, 20, 6, sit[0]); b(sit[1], -10, -high - 5, 20, 2); box(-10, -high + 1, 20, 2, lo); if (arms) for (const x of [-12, 10]) { box(x, -high - 10, 2, 10, mid); b(hi, x, -high - 10, 2, 1); }
  }
}
// A low stool, for whoever sits down where there is no chair (trek-art.js: don). high: its seat over the floor.
const stool = (b, high = 9, [lo, mid, hi] = ['#6a4426', '#a0703e', '#cc9a5c'], x = -3) => { b('rgba(10, 8, 18, .32)', x - 9, -2, 20, 5); for (const k of [-7, 4]) { b(INK, x + k - 1, -high, 5, high + 1); b(mid, x + k, -high, 3, high); } b(INK, x - 9, -high - 5, 18, 8); b(mid, x - 8, -high - 4, 16, 6); b(hi, x - 8, -high - 4, 16, 2); b(lo, x - 8, -high, 16, 2); };
// What another file draws itself (landing-art.js): ODD a thing on the floor (b: a box counted from its foot), HANG one on the wall, LIVE what moves on a picture, GLOW how far a kind of thing gives light.
const ODD = {}, HANG = {}, LIVE = {}, GLOW = {}, LAMPS = {camden: () => true};   // LAMPS: who carries a light, and when ('nho': only a small flame, no ring of light round them)
const sizeOf = name => { const el = name.endsWith('~') ? OLDER.get(name.slice(0, -1)) || piece(name.slice(0, -1)) : piece(name); return [el.width, el.height]; };
// The picture of a thing as it is now, with the point its foot is at.
function lookOf(q, v, f, now) {
  if (ODD[q.k]) return null;
  if (q.wall) { const h = HUNG[q.k]?.(v, f); if (!h) return null; const name = now && q.k !== 'gachvo' ? aged(h[0]) : h[0], [w, H] = sizeOf(name); return {name, x: q.x, y: q.y - h[1], ax: w / 2, ay: H, foot: q.y}; }
  if (q.k === 'giuong') return {bed: true, name: now ? aged('giuong') : 'giuong', x: q.x, y: q.y - 62, ax: 37, ay: 47, foot: q.y - 40};
  if (q.w) { const n = STAND[q.k]?.(v, f, now) || q.k, name = now ? aged(n) : n, [w, H] = sizeOf(name); return {name, x: q.x, y: q.y - 4, ax: w / 2, ay: H - 6, foot: q.y - 6}; }
  const l = LOOSE[q.k]?.(v); if (!l) return null; const name = now ? aged(l[0]) : l[0], [w, H] = sizeOf(name); return {name, x: q.x, y: q.y - l[1], ax: w / 2, ay: H - 5, foot: q.y + l[2]};
}
// Somebody in bed, the blanket over them.
function bed(A, c, q, v, L, t) {
  const {x, y} = L, now = L.name.endsWith('~'), who = v.who && typeof v.who === 'string' ? v.who : '', up = who && A.houseAwake?.(q), breath = A.reduced ? 0 : Math.round(Math.sin(t * 1.9 + x) * .8);
  if (who) { c.save(); c.beginPath(); c.rect(x - 28, y - 52, 56, 52); c.clip(); c.fillStyle = 'rgba(70, 52, 90, .28)'; c.beginPath(); c.ellipse(x, y - 9, 17, 11, 0, 0, TAU); c.fill(); c.translate(x, y + 20); TrekArt.person(c, who === 'soatve' ? {sheet: 'q', kind: 'soatve', a: Math.PI / 2, act: 'dung', scale: .8} : {sheet: 'f', kind: who, a: Math.PI / 2, act: up ? 'dung' : 'ngu'}, up ? t : .1); c.restore(); }
  show(c, now ? aged('chan') : 'chan', x, y, 37, 7); if (!who && !q.gia) return;
  const lump = (dy, w, h, a) => { c.fillStyle = `rgba(16, 20, 44, ${a})`; c.beginPath(); c.ellipse(x + 2, y + dy + 2, w, h, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(255, 255, 255, ${a * .9})`; c.beginPath(); c.ellipse(x - 2, y + dy - 1 - breath, w - 4, h - 3, 0, 0, TAU); c.fill(); };
  c.save(); c.beginPath(); c.rect(x - 34, y + 9, 68, 46); c.clip(); lump(27, 19, 19, .16); lump(49, 13, 7, .16); c.restore();
  if (who && !up && !A.reduced) for (let k = 0; k < 2; k++) { const u = (t * .32 + k / 2 + rnd(x)) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .9; A.outlined('z', Math.round(x + 18 + u * 12), Math.round(y - 36 - u * 22), '#cfe6ff', 9 + Math.round(u * 5)); c.globalAlpha = 1; }
}
const nowOf = s => s.tale.x.now || 0;
const things = (r, f, now) => r.things.map(q => [q, view(q, f, now)]).filter(([, v]) => v);
// The place in the house a button belongs to: a thing of this room, or one of its shut doors.
function target(s, H, n) {
  const f = flags(s), now = nowOf(s), k = roomAt(H, n), r = H.rooms[k]; if (!r) return null; let best = null, far = 6;
  for (const [q, v] of things(r, f, now)) if (live(v)) { const g = Math.hypot(q.sx - n.x, q.sy - n.y); if (g < far) { far = g; best = {q, v}; } }
  if (!best) for (const D of r.doors) if (!D.hidden && !opened(D, f, now)) { const E = D.A.room === k ? D.A : D.B; if (gap(E, n) < 6) best = {D, E}; }
  return best && {...best, r, f, now};
}

// ==== A room =================================================================================================
const PAD = 44, UP = 142, LOW = 60;
const UNSEEN = new Set(['ham', 'nhapmon']);   // ways nobody draws here: a hole in the ground, a door that is somebody (school-art.js)
// Everything about a room that changes how its shell looks.
function shellKey(r, f, now) { return r.id + now + r.doors.map(D => opened(D, f, now) ? 1 : 0).join('') + things(r, f, now).filter(([q]) => q.wall).map(([q, v]) => HUNG[q.k]?.(v, f)?.[0] || (v.look ? v.look + (v.open ? 1 : 0) : '')).join('.') + (window.SpriteSheets?.ready?.('chuyen-ks.png') ? 1 : 0) + (window.SpriteSheets?.ready?.('chuyen-bay.png') ? 1 : 0) + (window.SpriteSheets?.ready?.('chuyen-dao.png') ? 1 : 0) + (LOOKS[r.look]?.key?.(f) || ''); }
function lampsOf(r, f, now) {
  if (r.look === 'san' || r.look === 'kinh' || r.look === 'dat' || r.look === 'do' || LOOKS[r.look]?.unlit) return []; const out = [], taken = [...r.doors.filter(D => (D.A.room === r.id ? D.A : D.B).dir === 'n').map(D => [(D.A.room === r.id ? D.A : D.B).x, 62]), ...things(r, f, now).filter(([q]) => q.wall).map(([q, v]) => [q.x, (sizeOf(HUNG[q.k]?.(v, f)?.[0] || 'khung')[0] || 60) / 2 + 20]), ...r.things.filter(q => q.w && !q.cy && /tuao|kebep|kesach|tulon|locker|lohoi/.test(q.k)).map(q => [q.x, q.w * 32 + 16])];
  for (let x = r.X0 + 40, last = -999; x < r.X1 - 30; x += 16) if (x - last > 250 && taken.every(([a, g]) => Math.abs(a - x) > g)) { out.push(x); last = x; } return out;
}
const hung = (c, r, f, now) => { for (const [q, v] of things(r, f, now)) if (q.wall) { const l = lookOf(q, v, f, now); if (l) show(c, l.name, l.x, l.y, l.ax, l.ay); else HANG[q.k]?.(px(c), q.x, q.y, v, f, c); } };
function shell(r, f, now) {
  const L = LOOKS[r.look] || LOOKS.phong, W = r.X1 - r.X0, H = r.Y1 - r.Y0, x0 = PAD, y0 = UP;
  return canvas(W + PAD * 2, H + UP + LOW, c => {
    if (L.wild) { L.wild(c, px(c), {r, f, x0, y0, W, H, L, door, hang: () => { c.save(); c.translate(x0 - r.X0, y0 - r.Y0); hung(c, r, f, now); c.restore(); }}); return; }
    const b = px(c), wall = WALLS[L.wall](), tint = TINT[r.id] || L.tint;
    c.save(); c.beginPath(); c.rect(x0, y0 - 104, W, 116); c.clip(); for (let x = 0; x < W; x += 128) c.drawImage(wall, x0 + x, y0 - 104);
    if (tint) { c.globalCompositeOperation = 'color'; c.globalAlpha = .72; c.fillStyle = tint; c.fillRect(x0, y0 - 104, W, 78); } c.restore();
    c.save(); c.beginPath(); c.rect(x0, y0, W, H); c.clip(); FLOORS[L.floor](c, b, x0, y0, W, H, L, {...r, doors: r.doors.map(D => ({...D, A: {...D.A, x: D.A.x - r.X0 + x0, y: D.A.y - r.Y0 + y0}, B: {...D.B, x: D.B.x - r.X0 + x0, y: D.B.y - r.Y0 + y0}}))}); c.restore();
    // A rug where nobody has put anything.
    if (RUG[r.id] && !L.norug) { const t = RUG[r.id], w = Math.min(W - 160, r.id === 'sanh' ? 420 : 300), h = Math.min(H - 170, 150), x = x0 + (W - w) / 2, y = y0 + (r.id === 'sanh' ? 150 : H * .5 - h / 2 + 26); if (h > 60) { b('rgba(8, 6, 16, .3)', x + 4, y + 6, w, h); b(INK, x - 2, y - 2, w + 4, h + 4); b(t, x, y, w, h); b(shade(t, .28), x + 6, y + 6, w - 12, h - 12); b(t, x + 10, y + 10, w - 20, h - 20); b('#e8c878', x + 14, y + 14, w - 28, 2); b('#e8c878', x + 14, y + h - 16, w - 28, 2); b('#e8c878', x + 14, y + 14, 2, h - 28); b('#e8c878', x + w - 16, y + 14, 2, h - 28); for (let k = 0; k < w / 40 - 1; k++) { const u = x + 32 + k * 40, v = y + h / 2; for (const [d, e] of [[0, 8], [4, 5], [7, 2]]) b(shade(t, .45), u - e, v - d - 1, e * 2, d * 2 + 2); b('#e8c878', u - 2, v - 2, 4, 4); } for (let k = 0; k < h; k += 8) { b('#e8d6a8', x - 8, y + k, 6, 3); b('#e8d6a8', x + w + 2, y + k, 6, 3); } } }
    if (L.runner) { const y = y0 + 1.05 * T, u = x0 + 40, w = W - 80; b('rgba(8, 6, 16, .3)', u, y + 4, w, 118); b('#6a2438', u, y, w, 112); b('#8a3246', u, y + 6, w, 100); b('#c59a4e', u, y + 9, w, 3); b('#c59a4e', u, y + 100, w, 3); b('#a24658', u, y + 34, w, 40); for (let x = u; x < u + w - 40; x += 48) { b('#74283c', x, y + 22, 10, 10); b('#74283c', x + 24, y + 78, 10, 10); b('#d8b468', x + 3, y + 25, 4, 4); b('#d8b468', x + 27, y + 81, 4, 4); } }
    b('rgba(8, 6, 16, .3)', x0, y0, W, 10); b('rgba(8, 6, 16, .18)', x0, y0 + 10, W, 6); b('rgba(8, 6, 16, .2)', x0, y0 + 10, 8, H - 10);
    if (now) ruin(c, b, r, L, x0, y0, W, H);
    // Doors, and what hangs between them.
    for (const D of r.doors) { const E = D.A.room === r.id ? D.A : D.B, open = opened(D, f, now); if (E.dir === 'n' && !UNSEEN.has(D.look) && (open || !D.secret)) door(c, E.x - r.X0 + x0, y0, D, open, now); }
    c.save(); c.translate(x0 - r.X0, y0 - r.Y0); hung(c, r, f, now); c.restore();
    for (const x of lampsOf(r, f, now)) goods(c, 'dentuong' + (now && !f.has('dien') ? 0 : 1), x - r.X0 + x0, y0 - 92, 13, 0);
    // The edges of the cut: a beam over the wall, thin side walls, a low front wall; gaps where doors are.
    const m = L.beam, hi = shade(m, .5), lo = shade(m, -.35), bar = (x, y, w, h) => { b(INK, x, y, w, h); };
    bar(x0 - 18, y0 - 126, W + 36, 24); b(m, x0 - 16, y0 - 124, W + 32, 18); b(hi, x0 - 16, y0 - 124, W + 32, 3); b(lo, x0 - 16, y0 - 109, W + 32, 3);
    for (const [x, left] of [[x0 - 18, 1], [x0 + W - 12, 0]]) { bar(x, y0 - 112, 30, H + 130); b(m, x + 2, y0 - 110, 26, H + 124); b(hi, x + (left ? 2 : 24), y0 - 110, 4, H + 124); b(lo, x + (left ? 22 : 2), y0 - 110, 6, H + 124); }
    bar(x0 - 18, y0 + H - 12, W + 36, 32); b(hi, x0 - 16, y0 + H - 10, W + 32, 5); b(shade(m, .2), x0 - 16, y0 + H - 5, W + 32, 6); b(m, x0 - 16, y0 + H + 1, W + 32, 17);
    for (const D of r.doors) {
      const E = D.A.room === r.id ? D.A : D.B, open = opened(D, f, now), x = E.x - r.X0 + x0, y = E.y - r.Y0 + y0; if (D.secret && !open || UNSEEN.has(D.look)) continue;
      if (E.dir === 's') { const w = D.look === 'cuacuon' ? 100 : D.look === 'cuanha' ? 224 : 60; b(INK, x - w / 2 - 6, y0 + H - 14, w + 12, 36); b(hi, x - w / 2 - 4, y0 + H - 12, 4, 32); b(lo, x + w / 2, y0 + H - 12, 4, 32); if (open) { b(now ? '#1a2220' : '#4a3626', x - w / 2, y0 + H - 14, w, 12); b(now ? '#141a1a' : '#33251e', x - w / 2, y0 + H - 2, w, 12); b('#0d0913', x - w / 2, y0 + H + 10, w, 14); b(now ? '#3c4a40' : '#a8804c', x - w / 2 + 8, y0 + H - 24, w - 16, 9); b(now ? '#4c5c4e' : '#c89c60', x - w / 2 + 8, y0 + H - 24, w - 16, 2); } else { const t = /^cua\d/.test(D.look) ? '#3f7f86' : D.look === 'cuasat' || D.look === 'cuanv' ? '#59627a' : D.look === 'cuakinhnho' ? '#4a9a72' : '#8a5a38'; b(t, x - w / 2, y0 + H - 12, w, 32); b(shade(t, .35), x - w / 2, y0 + H - 12, w, 4); b(shade(t, -.3), x - w / 2, y0 + H + 14, w, 6); b(shade(t, -.18), x - w / 2 + 8, y0 + H - 2, w - 16, 10); b('#e8c060', x + w / 2 - 9, y0 + H - 6, 5, 5); b('#fff0b0', x + w / 2 - 9, y0 + H - 6, 2, 2); } }
      if (E.dir === 'e' || E.dir === 'w') { const e = E.dir === 'e', X = e ? x0 + W - 12 : x0 - 18; if (open) { b(now ? '#1a2220' : '#4a3626', X, y - 34, 30, 68); b(now ? '#141a1a' : '#2c201a', e ? X + 14 : X, y - 34, 16, 68); b('#0d0913', e ? X + 22 : X, y - 34, 8, 68); } else { b('#6a4a34', X + 4, y - 34, 22, 68); b('#8c6646', X + 4, y - 34, 4, 68); for (let k = -28; k < 30; k += 9) { b(INK, X + 1, y + k - 1, 28, 6); b('#a8b0bc', X + 2, y + k, 26, 4); b('#e4e8ee', X + 2, y + k, 26, 1); } } for (const d of [-40, 34]) { b(INK, X - 2, y + d, 34, 8); b(hi, X, y + d + 1, 30, 3); b(m, X, y + d + 4, 30, 3); } }
    }
  });
}
// Seven years without anybody: paper hangs down, boards are gone, moss comes in from the corners, roots through the wall.
function ruin(c, b, r, L, x0, y0, W, H) {
  const S = r.X0 / T + r.Y0, inside = !L.open; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = .5; c.fillStyle = '#808080'; c.fillRect(x0, y0 - 104, W, H + 104); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 1; c.fillStyle = '#9aa89c'; c.fillRect(x0, y0 - 104, W, H + 104); c.restore();
  if (L.wall === 'giay' || L.wall === 'hanh') for (let k = 0; k < W / 130; k++) { const x = x0 + rnd(k, S, 1) * (W - 60), w = 24 + two(rnd(k, S, 2) * 40), h = 26 + two(rnd(k, S, 3) * 44); b('#6f6a5c', x, y0 - 96, w, h); for (let j = 0; j < w; j += 4) b('#6f6a5c', x + j, y0 - 96 + h, 4, 2 + two(rnd(j, k, 4) * 8)); b('#57534a', x, y0 - 96, w, 3); for (let j = 8; j < h; j += 9) b('#5f5a4e', x + 2 + (j % 18 ? 8 : 0), y0 - 96 + j, w * .5, 2); b('#a89c80', x + w - 8, y0 - 94 + h, 12, 10); b('#8a8068', x + w - 8, y0 - 86 + h, 12, 2); }
  for (let k = 0; k < W / 170; k++) { let x = x0 + rnd(k, S, 5) * W, y = y0 - 100; for (let j = 0; j < 22; j++) { b('#1f241f', x, y, 2, 6); y += 5; x += (rnd(j, k, S) - .5) * 9; if (y > y0 - 6) break; } }
  if (L.floor === 'van') for (let k = 0; k < W * H / 60000; k++) { const x = x0 + 30 + rnd(k, S, 6) * (W - 130), y = y0 + 32 + Math.floor(rnd(k, S, 7) * (H - 80) / 16) * 16, w = 30 + two(rnd(k, S, 8) * 36); b('#0f0c12', x, y, w, 14); b('#2a2420', x, y, w, 3); for (let j = 0; j < 4; j++) b('#0f0c12', x - 6 + rnd(j, k) * 6, y + j * 3, 7, 3); }
  const moss = (x, y, n, s) => { for (let k = 0; k < n; k++) { const a = rnd(k, s, 9) * TAU, d = Math.sqrt(rnd(k, s, 10)) * (12 + n * .32), X = two(x + Math.cos(a) * d), Y = two(y + Math.sin(a) * d * .55); if (X < x0 || Y < y0 - 40 || X > x0 + W - 6 || Y > y0 + H - 4) continue; b(['#4a6a3e', '#5c8248', '#3a5434', '#74985a'][k % 4], X, Y, 4 + two(rnd(k, s, 11) * 6), 2 + (k % 3 ? 0 : 2)); } };
  for (let k = 0; k < 5 + W / 200; k++) moss(x0 + (k < 2 ? k * W : rnd(k, S, 12) * W), y0 + (k < 2 ? rnd(k, S) * H : k % 2 ? H - 6 : rnd(k, S, 13) * H), 70 + rnd(k, S, 14) * 90, k + S);
  // Roots of the tree in the yard, thick at the wall and thin where they end.
  if (inside && L.wall !== 'lanh') for (let k = 0; k < 2 + W / 500; k++) { const left = k % 2; let x = left ? x0 + 6 : x0 + W - 10, y = y0 + 20 + rnd(k, S, 15) * (H - 50); const n = 26 + rnd(k, S, 16) * 24, way = left ? 1 : -1; let a = (rnd(k, S, 17) - .5) * .8; for (let j = 0; j < n; j++) { const w = Math.max(2, two(10 * (1 - j / n))); b('#241a14', x, y + 1, 7, w + 2); b(j % 5 ? '#5f4a36' : '#6e573f', x, y, 7, w); b('#7c664c', x, y, 7, 2); x += way * 5; y += Math.sin(a) * 4; a += (rnd(j, k, S) - .5) * .7; if (y < y0 + 8 || y > y0 + H - 26) a = -a; } }
  for (let k = 0; k < W * H / 9000; k++) { const x = x0 + rnd(k, S, 18) * (W - 10), y = y0 + 8 + rnd(k, S, 19) * (H - 24), t = ['#8a6a3a', '#a07e44', '#6e5a34', '#c8c0a4'][k % 4]; b(t, x, y, 6, 3); b(shade(t, -.3), x + 2, y + 3, 5, 2); }
  if (L.open) for (let k = 0; k < W / 9; k++) { const x = x0 + rnd(k, S, 20) * W, y = y0 + 12 + rnd(k, S, 21) * (H - 20); b('#3f5e34', x, y - 10, 2, 12); b('#6a8a4c', x + 3, y - 14, 2, 16); b('#54743e', x + 6, y - 8, 2, 10); }
}

Object.assign(P, {
  dungeonStart(s) { old.dungeonStart.call(this, s); this.houseRoom = ''; this.houseIs = ''; this.houseFade = 0; this.shells = new Map(); this.rounds = 0; },
  dungeonFocus(s, target) {
    const r = own(this, s), at = r ? s.tale.look || old.dungeonFocus.call(this, s, target) : old.dungeonFocus.call(this, s, target); this.overTop = 0; if (!r) return at;
    const Z = this.dungeonZoom(s), w = this.W / Z / 2, h = this.H / Z / 2, hold = (v, a, b, q) => b - a < q * 2 ? (a + b) / 2 : clamp(v, a + q, b - q), box = [r.X0 - 34, r.Y0 - (LOOKS[r.look]?.tall || 112) - Math.max(this.top.y + 52, this.goalEnd || 0) * this.ui / Z, r.X1 + 34, r.Y1 + 44];   // what is written on top does not lie on the wall
    const lead = s.tale.look ? 0 : LOOKS[r.look]?.lead || 0, y = at.y - clamp((at.y - (r.Y0 + r.Y1) / 2) * .6, 0, lead);   // lead: from the south end of a room one looks a little further up it
    const to = {x: hold(at.x, box[0], box[2], w), y: hold(y, box[1], box[3], h)};
    to.y += this.aboveWords(s, r, at, to.y, h, Z);
    to.y -= this.underWords(s, r, to.y, h, Z); this.overTop = Math.max(0, h - to.y);   // a room at the edge of the map: black above it, as round every other
    // Another room: a blink of black, and the eye is there already.
    if (this.houseIs !== r.id + nowOf(s)) { if (this.houseIs) this.houseFade = 1; this.houseIs = r.id + nowOf(s); this.camX = to.x - w; this.camY = to.y - h; this.houseAt = 2.6; }
    return to;
  },
  // And the other way round: what is written at the top (the health of a boss, the job, the card of a lesson) must not lie on the face of a boss who stands far up,
  // nor on the two who fall, on a phone held upright. The eye goes up as far as that takes, as long as whoever looks stays well inside the picture.
  underWords(s, r, y, h, Z) {
    const end = (this.goalEnd || 0) * this.ui / Z, me = s.players[this.me], H = houseOf(s); if (!end) return 0;
    if (s.tale.look) return s.tale.learn && this.H > this.W ? end / 2 : 0;
    const p = s.players.find(p => p.alive && p.tankId === 'mob' && !p.mood && window.Dungeon.MOBS[p.kind]?.big && !(p.kind === 'thachmon' && p.guise > 5) && roomAt(H, p) === r.id); if (!p || !me?.alive) return 0;
    return clamp(y - h + end - (p.y - p.r * 2.6), 0, Math.max(0, y + h - 60 - me.y));
  },
  // While somebody talks, the box with the words covers the south of the picture: the eye goes down far enough for the heroes to stand above it, as long as
  // what it looks at stays in sight. It keeps that for a moment after a line, or it would nod between two of them.
  aboveWords(s, r, at, y, h, Z) {
    const q = s.tale.line || s.tale.ask, now = performance.now(), el = q && document.getElementById('tale'); if (el && !el.hidden && this.wordsOf !== q.n) { const a = document.getElementById('arena')?.getBoundingClientRect?.(), b = el.getBoundingClientRect?.(); if (b?.height && a?.height) { this.wordsOf = q.n; this.wordsPart = clamp((a.bottom - b.top) / a.height, 0, .5); } }
    if (q) this.wordsAt = now; if (!(now - this.wordsAt < 900) || !this.wordsPart) return 0;
    const H = houseOf(s), low = Math.max(...s.players.filter(p => p.team === 'hero' && p.alive && roomAt(H, p) === r.id).map(p => p.y)) + 16, top = (this.top.y + 60) * this.ui / Z;
    return clamp(low - (y + h - this.wordsPart * h * 2), 0, Math.max(0, at.y - 60 - (y - h) - top));
  },
  dungeonGround(s, t, dt, inView) {
    const r = own(this, s); if (!r) { old.dungeonGround.call(this, s, t, dt, inView); return; }
    const c = this.ctx, f = flags(s), now = nowOf(s), key = shellKey(r, f, now), W = this.W / this.zoom, H = this.H / this.zoom; this.houseT = t; this.housePut = false;
    c.fillStyle = '#0d0913'; c.fillRect(this.camX - 60, this.camY - 60, W + 120, H + 120); this.shells ??= new Map();
    let el = this.shells.get(key); if (!el) { if (this.shells.size > 7) this.shells.delete(this.shells.keys().next().value); this.shells.set(key, el = shell(r, f, now)); const fires = LOOKS[r.look]?.fires?.(r, f); if (fires?.length) this.lampBake?.(el, fires.map(l => ({...l, x: l.x - r.X0 + PAD, y: l.y - r.Y0 + UP, foot: l.foot - r.Y0 + UP})), UP); } else { this.shells.delete(key); this.shells.set(key, el); }
    if (LOOKS[r.look]?.above) { c.fillStyle = LOOKS[r.look].above; c.fillRect(r.X0 - PAD, r.Y0 - UP - 400, el.width, 401); }   // a sky goes on over the top of its picture
    c.drawImage(el, r.X0 - PAD, r.Y0 - UP);
    // Whoever is in another room is not to be seen from here.
    this.abed = new Set(s.players.map((p, i) => i).filter(i => i !== this.me && roomAt(houseOf(s), s.players[i]) !== r.id)); const H0 = houseOf(s); this.houseAwake = q => f.has('w_' + q.id) || f.has('w_' + (H0.names?.[q.id] || ''));
    old.dungeonGround.call(this, s, t, dt, inView);
  },
  trekFolk(f, t, me) { const r = houseOf(this.s) && own(this, this.s); if (r && roomAt(houseOf(this.s), f) !== r.id) return; old.trekFolk.call(this, f, t, me); },
  trekBlock(w, s, t, put) {
    const r = own(this, s); if (!r) { old.trekBlock.call(this, w, s, t, put); return; } if (this.housePut) return; this.housePut = true; stage = this;
    const c = this.ctx, f = flags(s), now = nowOf(s);
    for (const [q, v] of things(r, f, now)) { if (q.wall) continue; const L = lookOf(q, v, f, now); if (!L) { this.houseOdd(q, v, now, t, put); continue; } put(L.x, L.foot, 220, () => { show(c, L.name, L.x, L.y, L.ax, L.ay); this.houseLive(q, v, now, f, t); }); if (L.bed) put(L.x, L.y + 24, 160, () => bed(this, c, q, v, L, t)); }
  },
  // What is not a picture: wet footprints of a child, light from the sky.
  houseOdd(q, v, now, t, put) {
    const c = this.ctx; if (ODD[q.k]) { const o = ODD[q.k]; put(q.x, q.y + (o.near || 0), o.pad || 160, () => o(boxAt(c, q.x, q.y), v, t, c, this)); return; } if (q.k === 'dau') put(q.x, q.y - 60, 200, () => { for (let k = 0; k < 7; k++) { c.fillStyle = now ? 'rgba(20, 26, 24, .5)' : 'rgba(120, 190, 220, .5)'; const x = q.x + k * 26, y = q.y + (k % 2) * 14 + Math.sin(k) * 6; c.beginPath(); c.ellipse(x, y, 5, 3, .1, 0, TAU); c.fill(); for (let j = 0; j < 3; j++) c.fillRect(two(x + 5), two(y - 4 + j * 3), 2, 2); } });
  },
  // Small things that move.
  houseLive(q, v, now, f, t) {
    const c = this.ctx, b = boxAt(c, q.x, q.y), calm = this.reduced, puff = (x, y, n, tone, h = 34) => { for (let k = 0; k < n; k++) { const u = calm ? .5 : (t * .5 + k / n) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .5; c.fillStyle = tone; c.fillRect(two(q.x + x + Math.sin(u * 7 + k * 2) * 6), two(q.y + y - u * h), 5, 5); } c.globalAlpha = 1; };
    if (q.k === 'bepga' && !now) { puff(-26, -88, 4, '#fff6e8'); flame(c, q.x - 24, q.y - 66, calm ? 1 : t, .4); }
    else if (q.k === 'lohoi' && !now) { puff(-20, -34, 3, '#ffb45a', 20); } else if (q.k === 'mayphat' && now && f.has('dien')) { puff(-32, -94, 5, '#8a868e', 50); b(Math.sin(t * 9) > 0 ? '#ffd76a' : '#c83a2e', 4, -84, 4, 4); }
    else if (q.k === 'loahop' && q.look !== 'cat' && f.has('dien') && !calm) for (const d of [-31, 19]) { c.save(); c.translate(q.x + d, q.y - 62); c.rotate(t * 2.4); c.fillStyle = '#1b171d'; for (let k = 0; k < 3; k++) { c.rotate(TAU / 3); c.fillRect(4, -2, 6, 4); } c.restore(); }
    else if (q.k === 'maygiat' && !now && q.id === 'may2' && !f.has('i_k2') && !calm) { const a = t * 5; b('#ffd76a', Math.cos(a) * 9 - 2, -31 + Math.sin(a) * 9, 5, 5); }
    else if (q.k === 'xichdu' && now && !calm && Math.sin(t * .5) > .2) puff(0, -40, 1, '#dfe8ff', 8);
    else if (q.k === 'denbao') { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(q.x, q.y - 40, 2, q.x, q.y - 40, 60); g.addColorStop(0, 'rgba(255, 190, 90, .5)'); g.addColorStop(1, 'rgba(255, 150, 50, 0)'); c.fillStyle = g; c.fillRect(q.x - 60, q.y - 100, 120, 120); c.globalCompositeOperation = 'source-over'; }
    else if (LIVE[q.k]) LIVE[q.k](this, c, b, q, v, f, calm ? 1 : t, puff);
  },

  // ---- Light
  dungeonLight(s, target, Z, camX, camY, t, dt) {
    const r = own(this, s); if (!r) { old.dungeonLight.call(this, s, target, Z, camX, camY, t, dt); return; }
    const c = this.ctx, f = flags(s), now = nowOf(s), x = s.tale.x, power = now && f.has('dien'), dim = {ham: .5, dat: .74, do: .42, lanh: .16, kinh: 0, san: 0}[r.look] ?? LOOKS[r.look]?.dim ?? .1, k = now ? power ? .4 : ({san: .34, kinh: .36}[r.look] ?? .7) : dim, tone = now ? '8, 18, 26' : r.look === 'do' ? '44, 4, 10' : r.look === 'lanh' ? '10, 30, 60' : LOOKS[r.look]?.tone || '26, 10, 36';
    if (r.look === 'do' && !now) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#ff6a5a'; c.fillRect(0, 0, this.W, this.H); c.restore(); }
    else if (!now && k <= .16 && !LOOKS[r.look]?.wild) { c.fillStyle = r.look === 'lanh' ? 'rgba(150, 214, 255, .1)' : r.look === 'san' || r.look === 'kinh' ? 'rgba(255, 240, 190, .06)' : 'rgba(255, 196, 110, .07)'; c.fillRect(0, 0, this.W, this.H); }
    if (now) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(40, 110, 120, .5)'; c.fillRect(0, 0, this.W, this.H); c.restore(); }
    const g = x.gr === r.id && !now ? x.g || 0 : 0, near = !now && (s.tale.folk || []).some(o => o.guard && !o.hide && roomAt(houseOf(s), o) === r.id);
    this.gloom = (this.gloom || 0) + ((near ? 1 : g * .8) - (this.gloom || 0)) * Math.min(1, dt * 4); const gloom = this.gloom < .02 ? 0 : this.gloom;
    if (k > .02 || gloom > 0) {
      const w = Math.round(this.W / 4), h = Math.round(this.H / 4), q = w / this.W, el = this.dark ??= Object.assign(document.createElement('canvas'), {width: w, height: h}), d = el.getContext('2d');
      d.globalCompositeOperation = 'copy'; d.fillStyle = `rgba(${tone}, ${Math.min(.86, k + gloom * .46)})`; d.fillRect(0, 0, w, h); d.globalCompositeOperation = 'destination-out';
      const lamp = (X, Y, R, a) => { const u = (X - camX) * Z * q, v = (Y - camY) * Z * q, p = R * Z * q; if (u < -p || v < -p || u > w + p || v > h + p) return; const e = d.createRadialGradient(u, v, p * .1, u, v, p); e.addColorStop(0, `rgba(0,0,0,${a})`); e.addColorStop(.5, `rgba(0,0,0,${a * .6})`); e.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = e; d.fillRect(u - p, v - p, p * 2, p * 2); };
      if (target) lamp(target.x, target.y - 10, now ? 380 : 260, .95); this.blastLight(lamp);
      for (const p of s.players) if (p.alive && p.team === 'hero' && p !== target && !p.away && roomAt(houseOf(s), p) === r.id) lamp(p.x, p.y, now ? 250 : 190, .8);
      if (!now || power) for (const X of lampsOf(r, f, now)) { lamp(X, r.Y0 - 60, 250, .9 - gloom * .6); this.lampAdd?.(X, r.Y0 - 34, 330, .8 - gloom * .6); }
      for (const [q2] of things(r, f, now)) { const l = {lohoi: now ? 0 : 230, denbao: 260, bepga: now ? 0 : 150, khayrua: now ? 0 : 200, maygiat: 0, loahop: power ? 150 : 0, mayphat: power ? 220 : 0, caycothu: 330, giengtroi: now ? 260 : 0, cuaso: now ? 150 : 0, dongho: now ? 90 : 60, mo: 150}[q2.k] || (GLOW[q2.k] ? GLOW[q2.k](q2, f) : 0); if (l) { lamp(q2.x, q2.y - 40, l, .85); if (l > 120) this.lampAdd?.(q2.x, q2.y - 34, l, .85); } }
      for (const o of s.tale.folk || []) { const l = LAMPS[o.kind]?.(f); if (l) lamp(o.x, o.y - 10, l === 'nho' ? 230 : 260, l === 'nho' ? .8 : 1); }
      c.imageSmoothingEnabled = true; c.drawImage(el, 0, 0, this.W, this.H); c.imageSmoothingEnabled = false;
    }
    const X = v => (v - camX) * Z, Y = v => (v - camY) * Z;
    // The lamp of the one who goes his rounds: a warm ring that comes along with him.
    for (const o of s.tale.folk || []) if (LAMPS[o.kind]?.(f) && LAMPS[o.kind](f) !== 'nho' && !o.hide && roomAt(houseOf(s), o) === r.id) { c.save(); c.globalCompositeOperation = 'lighter'; const u = X(o.x), v = Y(o.y), R = 300 * Z, e = c.createRadialGradient(u, v - 20 * Z, 4, u, v, R); e.addColorStop(0, 'rgba(255, 196, 96, .3)'); e.addColorStop(.35, 'rgba(255, 170, 70, .12)'); e.addColorStop(1, 'rgba(255, 160, 60, 0)'); c.fillStyle = e; c.fillRect(u - R, v - R, R * 2, R * 2); c.restore(); }
    // Before that: light under the door, a little more with every step.
    if (g > 0) { const D = r.doors.find(o => opened(o, f, 0) && !o.secret), E = D && (D.A.room === r.id ? D.A : D.B); if (E) { const [a, b] = DIR[E.dir], beat = this.reduced ? 1 : .82 + .18 * Math.sin(t * 10), u = X(E.x + a * 20), v = Y(E.y + b * 20), R = (70 + 190 * g) * Z, e = c.createRadialGradient(u, v, 2, u, v, R); e.addColorStop(0, `rgba(255, 224, 140, ${.85 * beat * (.35 + .65 * g)})`); e.addColorStop(.4, `rgba(255, 190, 90, ${.3 * g})`); e.addColorStop(1, 'rgba(255, 170, 60, 0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.rect(X(r.X0 - 12), Y(r.Y0 - 100), (r.X1 - r.X0 + 24) * Z, (r.Y1 - r.Y0 + 112) * Z); c.clip(); c.fillStyle = e; c.fillRect(u - R, v - R, R * 2, R * 2); c.restore(); } }
    if (r.look === 'san' && !now && !this.reduced) { c.save(); c.globalCompositeOperation = 'lighter'; for (let n = 0; n < 4; n++) { const u = this.W * (.15 + n * .25) + Math.sin(t * .2 + n) * 26; c.fillStyle = `rgba(255, 224, 150, ${.05 * (1 + .4 * Math.sin(t * .7 + n * 2))})`; c.beginPath(); c.moveTo(u, 0); c.lineTo(u + 90, 0); c.lineTo(u - 160, this.H); c.lineTo(u - 330, this.H); c.closePath(); c.fill(); } c.restore(); }
    if (now && !this.reduced) { c.fillStyle = '#dfe8d0'; for (let n = 0; n < 26; n++) { const u = (rnd(n, 1) * this.W + t * (4 + rnd(n, 2) * 8)) % this.W, v = (rnd(n, 3) * this.H + Math.sin(t * .4 + n) * 18 + this.H) % this.H; c.globalAlpha = .1 + .16 * Math.abs(Math.sin(t * .5 + n * 1.7)); c.fillRect(two(u), two(v), 2, 2); } c.globalAlpha = 1; }
    if (this.houseFade > 0) { this.houseFade = Math.max(0, this.houseFade - dt * (this.reduced ? 6 : 3.2)); c.fillStyle = `rgba(13, 9, 19, ${Math.min(1, this.houseFade * 1.4)})`; c.fillRect(0, 0, this.W, this.H); }
  },
  // ---- What can be heard and what flies about in the house
  dungeonBurst(ev) {
    if (!houseOf(this.s)) return old.dungeonBurst.call(this, ev); const {x, y, type, player, item} = ev, calm = this.reduced, r = own(this, this.s), here = roomAt(houseOf(this.s), ev) === r?.id;
    const play = n => { const now = performance.now(), last = this.played ??= {}; if (now - (last[n] || 0) > 70) { last[n] = now; this.sound(n); } }, shake = v => { if (!calm) this.shake = Math.max(this.shake, v); }, say = (text, color, ttl = 1.2, up = 50) => here && this.labels.push({x, y: y - up, text, color, ttl});
    const bits = (n, tones, v, up = 60, size = 4, ttl = .6) => { if (here) for (let k = 0; k < (calm ? n / 3 : n); k++) { const a = Math.random() * TAU, w = v * (.35 + Math.random() * .65); this.particles.push({x, y: y - 14, vx: Math.cos(a) * w, vy: Math.sin(a) * w - up, ttl: ttl * (.6 + Math.random() * .4), color: tones[k % tones.length], size}); } };
    switch (type) {
      case 'nhatdo': play('nhatdo'); bits(9, ['#ffe27a', '#ffffff', '#ffcf40'], 80, 60, 3, .6); return true;
      case 'quacua': play('quacua'); return true;
      case 'mokhoa': play('mokhoa'); say('CẠCH!', '#ffe27a'); return true;
      case 'khoacua': play('khoacua'); shake(.1); return true;
      case 'chamcong': play('dongho7'); shake(.5); this.white = 0; return true;
      case 'chuitu': case 'tudong': play('tudong'); return true;
      case 'dongcua': play('sapcua'); shake(.4); return true;
      case 'mocua': play('cong'); return true;
      case 'ungcop': play('chan'); say(typeof item === 'number' && item > 1 ? 'Ồn quá!' : 'cộp', '#ffd0a0', .8, 36); return true;
      case 'batgap': play('batgap'); say('!', '#ff5a48', 1, 66); shake(.5); return true;
      case 'gachlo': play('gachlo'); shake(.6); bits(22, ['#8a4a3a', '#ad5846', '#c8b08a'], 170, 30, 5, .8); return true;
      case 'cuoinho': case 'thangchay': case 'moket': case 'maykhau': case 'xihoi': case 'ngaykho': case 'keotu': case 'rotnuoc': play(type); if (type === 'xihoi') bits(16, ['#eef6ff', '#cfe0ea'], 120, 50, 6, .8); if (type === 'rotnuoc') bits(9, ['#86c8cc', '#c4ecdc'], 60, 30, 3, .5); if (type === 'keotu') shake(.25); return true;
      case 'niuao': play('niuao'); shake(.3); bits(8, ['#e8e0d0', '#b9b0a4'], 90, 24, 4, .4); return true;
      case 'xeao': play('xeao'); shake(.6); bits(14, ['#ffe27a', '#ffcf40', '#5570bd', '#2b3a78'], 170, 60, 4, .6); return true;
      case 'dao': play('dao'); bits(20, ['#5f4430', '#70523a', '#8a8690'], 130, 80, 5, .8); return true;
      case 'mayno': play('mayno'); shake(.5); return true;
      case 'khackhoi': play('khackhoi'); bits(18, ['#2d2833', '#5a535e', '#1c1822'], 70, 70, 7, 1); return true;
      case 'caycua': play('caycua'); say('RẮC!', '#ffe27a'); shake(.3); bits(12, ['#8c623c', '#c8b08a', '#ffffff'], 150, 50, 4, .6); return true;
      case 'khanrot': play('khanrot'); if (here) bits(8, ['#b2dec4', '#86c8cc'], 110, 20, 4, .4); return true;
      case 'ngoam': play('ngoam'); say('NGOẠM!', '#ffd0a0', .8, 44); return true;
      case 'chuongsang': play('chuongbao'); return true;
      case 'gioluat': play('gioluat'); return true;
      case 'tinhday': play('manhmoi'); say('!', '#fff2c8', 1.1, 70); return true;
    }
    return old.dungeonBurst.call(this, ev);
  },
  // The name of a room, small, for a moment.
  areaBanner(s, me, dt) {
    const r = own(this, s); if (!r) { old.areaBanner.call(this, s, me, dt); return; } if (!(this.houseAt > 0) || s.phase !== 'play' || s.tale.held || s.tale.tranh || s.tale.lids > .5) return;
    this.houseAt -= dt; const c = this.ctx, a = clamp(Math.min(2.6 - this.houseAt, this.houseAt) * 3, 0, 1); const size = this.fit(17), Y = Math.max(this.top.y + 40, (this.goalEnd || 0) + 26); c.font = '900 ' + size + 'px VN, sans-serif'; const w = c.measureText(r.name).width; if (this.onWords(this.top.x - w / 2, Y - size, w, size + 6)) return;
    c.save(); c.globalAlpha = a; this.outlined(r.name, this.top.x, Y, nowOf(s) ? '#bfe0d0' : '#ffe9b8', size); c.restore();
  },

  // ---- The plan: rooms one has been in, and doors one has seen
  dungeonMap(s, me, t, rx, ry, rw, rh, full) {
    const H = houseOf(s); if (!H?.plan) { if (!H) old.dungeonMap.call(this, s, me, t, rx, ry, rw, rh, full); return; } if (!full) return;
    const c = this.ctx, f = flags(s), now = nowOf(s), l = Object.entries(H.plan), X0 = Math.min(...l.map(([, q]) => q[0])), Y0 = Math.min(...l.map(([, q]) => q[1])), X1 = Math.max(...l.map(([, q]) => q[0] + q[2])), Y1 = Math.max(...l.map(([, q]) => q[1] + q[3])), u = Math.min((rw - 24) / (X1 - X0), (rh - 24) / (Y1 - Y0)), ox = rx + (rw - (X1 - X0) * u) / 2 - X0 * u, oy = ry + (rh - (Y1 - Y0) * u) / 2 - Y0 * u, here = own(this, s).id, seen = k => f.has('r_' + k);
    c.save(); c.fillStyle = '#1a1626'; c.fillRect(rx, ry, rw, rh); c.fillStyle = '#e9d9b0'; c.fillRect(rx + 4, ry + 4, rw - 8, rh - 8); c.fillStyle = 'rgba(120, 90, 50, .12)'; for (let k = 0; k < 60; k++) c.fillRect(rx + 6 + rnd(k, 1) * (rw - 30), ry + 6 + rnd(k, 2) * (rh - 12), 10 + rnd(k, 3) * 30, 2);
    const known = new Set(l.filter(([k]) => seen(k)).map(([k]) => k)); for (const D of H.doors) if (!D.secret || opened(D, f, 0) || opened(D, f, 1)) for (const [a, b] of [[D.a, D.b], [D.b, D.a]]) if (seen(a) && !seen(b)) known.add(b + '?');
    for (const [k, [x, y, w, h]] of l) { const sure = known.has(k), guess = known.has(k + '?'); if (!sure && !guess) continue; const a = ox + x * u, b = oy + y * u, W = w * u, V = h * u; c.fillStyle = '#5a4028'; c.fillRect(a, b, W, V); c.fillStyle = k === here ? '#ffcf6a' : sure ? '#fbf0d0' : '#cdbb92'; c.fillRect(a + 2, b + 2, W - 4, V - 4);
      const words = sure ? H.rooms[k].name.split(' ') : ['?'], size = clamp(Math.min(V / 3.2, W / 5.4), 7, 15); c.font = `800 ${size}px VN, sans-serif`; c.textAlign = 'center'; c.fillStyle = sure ? '#3a2418' : '#7a6444'; const rows = []; for (const o of words) { const last = rows[rows.length - 1]; if (last && c.measureText(last + ' ' + o).width < W - 8) rows[rows.length - 1] = last + ' ' + o; else rows.push(o); } rows.forEach((o, i) => c.fillText(o, a + W / 2, b + V / 2 + size * .36 + (i - (rows.length - 1) / 2) * size * 1.1)); }
    for (const D of H.doors) {
      const p = H.plan[D.a], q = H.plan[D.b]; if (!p || !q || !(seen(D.a) || seen(D.b)) || D.secret && !opened(D, f, 0) && !opened(D, f, 1)) continue; const free = opened(D, f, now), [a, b] = joint(p, q);
      // A way between two rooms that do not touch: a dotted line.
      const gx = Math.max(p[0], q[0]) - Math.min(p[0] + p[2], q[0] + q[2]), gy = Math.max(p[1], q[1]) - Math.min(p[1] + p[3], q[1] + q[3]); if (gy > .5 && gx < 0) { c.fillStyle = '#8a4a3a'; for (let y = -gy / 2; y < gy / 2; y += .5) c.fillRect(ox + a * u - 2, oy + (b + y) * u, 4, Math.max(2, u * .26)); }
       c.fillStyle = '#3a2418'; c.fillRect(ox + a * u - 5, oy + b * u - 5, 10, 10); c.fillStyle = free ? '#7cba5a' : '#d8584a'; c.fillRect(ox + a * u - 3, oy + b * u - 3, 6, 6); }
    c.textAlign = 'left'; c.restore();
  }
});
// Where two boxes of the plan touch.
const joint = (p, q) => { const x0 = Math.max(p[0], q[0]), x1 = Math.min(p[0] + p[2], q[0] + q[2]), y0 = Math.max(p[1], q[1]), y1 = Math.min(p[1] + p[3], q[1] + q[3]); return [(x0 + x1) / 2, (y0 + y1) / 2]; };

// The gold line round what one can reach (trek-art.js: touched). Without a canvas: only where its foot is.
let stage = null;   // the picture that is being drawn: a thing another file draws itself asks it for the time and the light
P.litPaint = Object.assign(P.litPaint || {}, {
  nha(c, s, t, n) {
    const H = houseOf(s), g = H && target(s, H, n); if (!g) return n;
    if (g.D) { const {E, D, now} = g; if (c) { if (E.dir === 'n') { const [ax, ay] = leafOf(D.look); show(c, now ? aged(art(D.look)) : art(D.look), E.x, g.r.Y0 + 5, ax, ay); } else { c.fillStyle = '#fff'; if (E.dir === 's') c.fillRect(E.x - 32, g.r.Y1 - 12, 64, 32); else c.fillRect(E.dir === 'e' ? g.r.X1 - 12 : g.r.X0 - 18, E.y - 36, 30, 72); } } return {x: E.x, y: E.dir === 'n' ? g.r.Y0 : E.y}; }
    // ai: a place where somebody of the story sits or stands: it is they who light up.
    const f = g.v?.ai && s.tale.folk.find(o => o.kind === g.v.ai && !o.hide); if (f) { if (c) { c.save(); c.translate(Math.round(f.x), Math.round(f.y + 14)); TrekArt.person(c, f, (f.t || 0) + t); c.restore(); } return {x: f.x, y: f.y + 14}; }
    if (stage && g.v && (ODD[g.q.k] && !(ODD[g.q.k].pad > 200) || HANG[g.q.k])) { if (c) { if (ODD[g.q.k]) ODD[g.q.k](boxAt(c, g.q.x, g.q.y), g.v, t, c, stage); else HANG[g.q.k](px(c), g.q.x, g.q.y, g.v, g.f, c); } return {x: g.q.x, y: g.q.y}; }
    const L = lookOf(g.q, g.v, g.f, g.now); if (!L) { if (c) { c.fillStyle = '#fff'; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.fillRect(g.q.x + i * 30 - (i > 0 ? 12 : 0), g.q.y + j * 14 - 2, 12, 4); c.fillRect(g.q.x + i * 30 - (i > 0 ? 4 : 0), g.q.y + j * 14 - (j > 0 ? 10 : 2), 4, 12); } } return {x: g.q.x, y: g.q.y}; }
    if (c) { show(c, L.name, L.x, L.y, L.ax, L.ay); if (L.bed) show(c, 'chan', L.x, L.y, 37, 7); } return {x: L.x, y: Math.max(L.foot, L.y)};
  }
});
globalThis.ExploreArt = {houseOf, own, lookOf, shell, kit: {INK, T, TAU, rnd, two, px, shade, stripe, once, canvas, piece, goods, door, boxAt, flame, show, opened, chair, stool, WALLS, FLOORS, LOOKS, TINT, RUG, HUNG, STAND, LOOSE, ODD, HANG, LIVE, GLOW, LAMPS, UP, PAD}};
})();
