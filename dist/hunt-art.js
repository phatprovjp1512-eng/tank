// Hội Thợ Săn: what a hunt looks like. Wraps the Hầm Ngục drawing in Arena: open-air
// light that goes from day to night, tracks, traps, the camp and its gate, the quest line and the map.
(() => {
'use strict';
const {canvas, once, glyph, crown, sheetOf, INK, T, TAU, clamp} = Arena.dungeonKit, {MOBS} = Dungeon, P = Arena.prototype, old = {};
const COLS = Land.COLS, ROWS = Land.ROWS;
for (const k of ['dungeonStart', 'dungeonZoom', 'dungeonFocus', 'dungeonGround', 'dungeonActors', 'dungeonMob', 'dungeonLight', 'dungeonHud', 'dungeonStairs', 'dungeonArrows', 'dungeonMap', 'dungeonBurst', 'dungeonGate', 'roomFloors', 'roomThings', 'areaBanner']) old[k] = P[k];
// Only those who are awake count for the camera, the bars and the arrows.
const awake = s => ({...s, players: s.players.map(p => p.tankId === 'mob' && p.mood ? {...p, alive: false} : p)});
const night = s => clamp((s.dg.hunt.dark - 0.55) / 0.45, 0, 1), dusk = s => clamp(1 - Math.abs(s.dg.hunt.dark - 0.72) / 0.24, 0, 1);
const boxAt = (c, x, y) => (color, a, b, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x + a), Math.round(y + b), w, h); };

// ---- The things of the land -----------------------------------------------------------------------------
// They are painted by assets/art-src/chuyen-di and lie on sheets: chuyen-vat.png, and one for each long story (chuyen-bay.png).
// The things of Hầm Ngục are on chuyen-ham.png (ham.py); each of those knows the point that stands.
// goods(c, name, x, y, ax, ay): the picture with its point (ax, ay) at (x, y). piece(name): it alone, for patterns.
// run(c, name, x, y, w, h): one that repeats, laid over w x h. rise(c, name, x, y, u): the upper part u (0..1) of it, coming out of the floor at (x, y).
const SHEETS = ['vat', 'bay', 'ks', 'dao', 'ham'], find = name => { const all = window.SpriteSheets?.manifest.characters.chuyen; for (const k of SHEETS) { const v = all?.[k], q = v?.items[name]; if (q) return SpriteSheets.ready(v.file) ? [SpriteSheets.images[v.file], q] : null; } return null; };
const goods = (c, name, x, y, ax, ay) => { const f = find(name); if (f) { const [img, q] = f; c.drawImage(img, q[0], q[1], q[2], q[3], Math.round(x - (ax ?? q[4] ?? 0)), Math.round(y - (ay ?? q[5] ?? 0)), q[2], q[3]); } };
const run = (c, name, x, y, w, h) => { const f = find(name); if (!f) return; const [img, q] = f; for (let v = 0; v < h; v += q[3]) for (let u = 0; u < w; u += q[2]) { const a = Math.min(q[2], w - u), b = Math.min(q[3], h - v); c.drawImage(img, q[0], q[1], a, b, Math.round(x + u), Math.round(y + v), a, b); } };
const rise = (c, name, x, y, u) => { const f = find(name); if (!f) return; const [img, q] = f, h = Math.round(q[5] * u); if (h > 0) c.drawImage(img, q[0], q[1], q[2], h, Math.round(x - q[4]), Math.round(y - h), q[2], h); };
const piece = name => { const f = find(name); return f ? once('vat ' + name, () => canvas(f[1][2], f[1][3], c => c.drawImage(f[0], -f[1][0], -f[1][1]))) : canvas(1, 1, () => {}); };
const flag = (box, t) => {
  box(INK, -4, -80, 7, 82); box('#6b4a30', -3, -79, 5, 80); box('#a57c4e', -3, -79, 2, 80); for (const y of [-60, -34, -12]) box('#c2a26c', -3, y, 5, 3); box('#dda83b', -4, -84, 7, 5); box('#ffe27a', -3, -84, 3, 2);
  for (let k = 0; k < 36; k += 2) { const u = k / 36, a = t * 4 - k * .24, w = Math.round(Math.sin(a) * 4 * u), lit = Math.cos(a) * u, tone = lit > .35 ? ['#7cc89a', '#4aa876', '#3a8f66'] : lit > -.3 ? ['#4aa876', '#358a63', '#2a7253'] : ['#358a63', '#276a50', '#1d5344'], h = 24 - Math.round(u * 5); box(INK, 3 + k, -78 + w, 2, h + 3); box(tone[1], 3 + k, -77 + w, 2, h); box(tone[0], 3 + k, -77 + w, 2, 3); box(tone[2], 3 + k, -80 + w + h, 2, 3); if (k > 9 && k < 22) box('#f6eccb', 3 + k, -68 + w - (k > 13 && k < 18 ? 3 : 0), 2, k > 13 && k < 18 ? 10 : 3); }
};
// A flame in steps of two pixels: four colours inside each other, a tongue that splits, sparks above it.
const FLAME = [['#8f2a1a', 1, 1], ['#d9521c', .8, .86], ['#f79a2e', .56, .66], ['#ffe08a', .32, .42], ['#fffbe6', .15, .2]], COLD = ['#2c2260', '#5a48b0', '#8a78e0', '#c8bcff', '#ffffff'];
const flame = (c, x, y, t, big = 1, tones = null) => {
  if (!tones && FxArt.flame(c, x, y, t, big)) return;   // a common fire is played from pictures (fx-art.js); this one below is for the others
  const f = Math.floor(t * 12), n = k => { const v = Math.sin(k * 127.1 + f * 311.7) * 43758.5; return v - Math.floor(v); }, H = Math.round(26 * big + n(1) * 5 * big), W = 9 * big, slow = t * 6;
  FLAME.forEach(([color, wide, tall], i) => {
    c.fillStyle = tones ? tones[i] : color;
    for (let j = 0; j < H * tall; j += 2) { const u = j / (H * tall), w = W * wide * Math.pow(Math.sin(Math.min(1, .28 + u * .5) * Math.PI), .8) * Math.pow(1 - u, .55), sway = Math.sin(slow - j * .16) * u * 4 * big, a = Math.round((x + sway - w) / 2) * 2, b = Math.round((x + sway + w) / 2) * 2; if (b <= a) continue; const split = i < 2 && u > .55 && (f + i) % 3 === 0 ? 2 : 0; c.fillRect(a, Math.round(y - j - 2), split ? Math.max(2, (b - a) / 2 - 2) : b - a, 2); if (split) c.fillRect(Math.round((a + b) / 4) * 2 + 2, Math.round(y - j - 2), Math.max(2, (b - a) / 2 - 4), 2); }
  });
  c.fillStyle = tones ? tones[3] : '#ffb84a'; for (let k = 0; k < 3; k++) { const u = (t * 1.1 + k / 3) % 1; c.fillRect(Math.round((x + Math.sin(k * 5 + u * 6) * 8 * big) / 2) * 2, Math.round(y - H * .6 - u * 30 * big), 2, 2); }
};
const fire = (c, x, y, t, big = 1) => { goods(c, 'vongda', x, y, 32, 22); flame(c, x, y + 1, t, big); };
const print = (kind, run) => once('chan' + kind + run, () => canvas(52, 40, c => {
  c.fillStyle = run ? 'rgba(120, 22, 34, .75)' : 'rgba(38, 24, 20, .62)';
  const e = (x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
  if (kind === 'vua') { e(26, 20, 22, 14); c.fillStyle = 'rgba(150, 225, 110, .4)'; e(24, 18, 15, 8); e(38, 26, 4, 3); }
  else if (kind === 'nhenchua' || kind === 'cua') for (const [x, y] of [[8, 6], [20, 3], [33, 3], [45, 6], [8, 33], [20, 37], [33, 37], [45, 33]]) { e(x, y, 4, 3); }
  else for (const y of [9, 30]) { const o = y < 20 ? 0 : 14; e(12 + o, y, 9, 6.5); e(24 + o, y - 5, 3, 2.4); e(26 + o, y, 3, 2.4); e(24 + o, y + 5, 3, 2.4); }
}));
const bones = box => { for (const [x, y, w] of [[-60, 6, 22], [30, 20, 26], [-20, 34, 18], [56, -18, 16], [-84, -22, 18]]) { box(INK, x - 1, y - 1, w + 2, 6); box('#e9dfc4', x, y, w, 4); box(INK, x - 4, y - 4, 7, 12); box('#fff8e2', x - 3, y - 3, 5, 10); box(INK, x + w - 3, y - 4, 7, 12); box('#d3c7a4', x + w - 2, y - 3, 5, 10); }
  box(INK, -13, -21, 28, 24); box('#e9dfc4', -12, -20, 26, 17); box('#fff8e2', -12, -20, 18, 4); box('#e9dfc4', -7, -3, 16, 5); box(INK, -8, -14, 7, 7); box(INK, 5, -14, 7, 7); for (const x of [-5, 0, 5]) box(INK, x, -2, 2, 4); };
// Light that turns: an oval of two-pixel cells, brighter along the arms and towards the middle, with a torn edge.
const swirl = (c, x, y, w, h, t, hues) => {
  const frame = Math.floor(t * 12) / 12, el = once('xoay', () => canvas(120, 120, () => {})), g = el.getContext('2d'); if (el.at !== frame + hues[2] || el.w !== w) {
    el.at = frame + hues[2]; el.w = w; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 120, 120); const tones = [...hues, '#f2fdff'];
    for (let j = -h; j < h; j += 2) for (let i = -w; i < w; i += 2) { const a = (i + 1) / w, b = (j + 1) / h, r = Math.hypot(a, b), q = Math.atan2(b, a); if (r > 1 - .06 * (1 + Math.sin(q * 7 + frame * 5))) continue; const arm = Math.sin(q * 3 + Math.log(r + .06) * 5.5 + frame * 4.2), v = 1.15 - r * 1.25 + arm * .62 + Math.sin(q * 5 - frame * 3 + r * 9) * .16, k = r < .13 ? 4 : Math.max(0, Math.min(4, Math.floor(v * 2.4 + 1.1))); g.fillStyle = tones[k]; g.fillRect(60 + i, 60 + j, 2, 2); }
  }
  c.drawImage(el, Math.round(x - 60), Math.round(y - 60));
};
// The gate between the lands: two carved posts and light between them. open 0..1.
function gate(c, x, y, t, open, word, color = '#8df2ff', hues = ['#1b5f8f', '#2796b4', '#36c9ee', '#8df2ff']) {
  const glow = hues[3];
  const box = boxAt(c, x, y);
  if (open > 0) {
    c.save(); c.globalAlpha = open; const g = c.createRadialGradient(x, y - 42, 6, x, y - 42, 96); g.addColorStop(0, glow + '80'); g.addColorStop(1, glow + '00'); c.fillStyle = g; c.fillRect(x - 100, y - 142, 200, 190);
swirl(c, x, y - 44, 36, 50, t, hues); c.restore();
  }
  for (const s of [-1, 1]) { goods(c, 'cong_tru', x + s * 46, y, 16, 108); if (open > .4) for (const h of [-78, -54, -30]) { box(glow, s * 46 - 2, h - 4, 4, 8); box(glow, s * 46 - 4, h - 2, 8, 4); box('#ffffff', s * 46 - 1, h - 2, 2, 4); } }
  goods(c, 'cong_xa', x, y, 70, 133); if (open > .4) { box(hues[2], -6, -122, 12, 12); box(glow, -4, -124, 8, 16); box('#ffffff', -3, -121, 4, 5); }
  return word && {word, x, y: y - 136, color};
}

// ---- What shuts a boss's arena (assets/art-src/chuyen-di/gates.py) ------------------------------------------
// nx, ny: how far apart they stand in a gate that runs across, or away from you. way: how they come: 'len' out of
// the ground, 'phinh' swelling, 'lan' pushed in from the sides. post: what stands at both ends all day.
// word, back: what is called out when it shuts and when it opens. noise: its sounds.
const GATES = {
  vua: {nx: 52, ny: 34, way: 'phinh', soft: 1, word: 'NHỚT BÍT LỐI RA', back: 'NHỚT TAN RỒI', noise: ['nuot', 'roi'], floor: ['#63b852', '#36894a'], bits: ['#9edc6c', '#63b852', '#dcf5a6']},
  nhenchua: {nx: 46, ny: 32, way: 'len', word: 'TƠ GIĂNG KÍN LỐI RA', back: 'TƠ ĐỨT, LỐI RA TRỐNG', noise: ['xiu', 'vung'], floor: ['#d4d2de', '#aeabc0'], bits: ['#ffffff', '#d4d2de', '#aeabc0']},
  cua: {nx: 58, ny: 36, way: 'lan', word: 'ĐÁ LẤP LỐI RA', back: 'ĐÁ DẠT RA RỒI', noise: ['hoada', 'dap'], floor: ['#47606a', '#2b3a4a'], bits: ['#a0b4ac', '#6e8a8c', '#47606a']},
  lo: {nx: 46, ny: 42, way: 'len', glow: '#ff8a3a', word: 'CÁT CHẢY THÀNH KÍNH', back: 'KÍNH NGUỘI, VỠ RA RỒI', noise: ['xiu', 'da'], floor: ['#8a1c1c', '#3a0c16'], bits: ['#fdc850', '#f68a2a', '#fff6c4']},
  nghe: {nx: 54, ny: 46, way: 'len', post: 'cong_tru', word: 'CỔNG ĐÁ DỰNG LẠI', back: 'CỔNG ĐÁ HẠ XUỐNG', noise: ['hoada', 'dap'], bits: ['#bcbbab', '#767680', '#53535f']},
  tuongquan: {nx: 42, ny: 43, way: 'len', post: 'cong_tru', word: 'CỔNG ĐỀN ĐÓNG LẠI', back: 'CỔNG ĐỀN MỞ', noise: ['hoada', 'dap'], bits: ['#ecd68e', '#bcbbab', '#767680']},
  nhot: {nx: 52, ny: 40, way: 'phinh', soft: 1, word: 'CỬA CUNG ĐÔNG LẠI', back: 'CỬA CUNG TAN RA', noise: ['nuot', 'roi'], floor: ['#d9607a', '#ab3450'], bits: ['#f09aa8', '#92d4e8', '#ffffff']},
  xe: {nx: 40, ny: 40, way: 'len', post: 'chan_xep', word: 'CỔNG BẾN KHOÁ RỒI', back: 'CỔNG BẾN MỞ', noise: ['khoacua', 'cong'], bits: ['#a57d55', '#5b3c2b', '#c7a578']},
  lang: {nx: 70, ny: 42, way: 'lan', word: 'XE ĐẨY CHẶN ĐƯỜNG VỀ LÀNG', back: 'XE ĐẨY DẠT RA', noise: ['thung', 'dap'], bits: ['#a57d55', '#5b3c2b', '#e2d6b8']},
  phu: {nx: 42, ny: 43, way: 'len', post: 'chan_phup', word: 'CỔNG PHỦ ĐÓNG RỒI', back: 'CỔNG PHỦ MỞ', noise: ['cong', 'dap'], bits: ['#b4513e', '#ecd68e', '#55202c']},
  guong: {nx: 52, ny: 42, way: 'len', glow: '#a9b8ff', word: 'GƯƠNG KHÉP LẠI', back: 'GƯƠNG MỞ RA', noise: ['manhmoi', 'da'], bits: ['#ffffff', '#b4c8e4', '#7e8cba']},
  thaploa: {nx: 46, ny: 40, way: 'len', post: 'chan_thaploap', word: 'CỬA ĐÃ ĐÓNG', back: 'THANH CHẮN ĐÃ NÂNG', noise: ['chuongbao', 'khoacua'], bits: ['#faeabc', '#b4513e', '#ffffff']},
  van: {word: 'VÁN ĐÃ RÚT', back: 'VÁN HẠ LẠI RỒI', noise: ['vung', 'thung'], bits: ['#b7874f', '#6b4428', '#dcb277']}
};
// The places of a gate: its feet, from the back to the front, and how early each one comes (the ends first).
const gateRow = d => {
  const g = GATES[d.look], flat = d.w > d.h, n = Math.max(2, Math.round((flat ? d.w / g.nx : d.h / g.ny)));
  return Array.from({length: n}, (_, i) => ({
    x: flat ? d.x + (i + .5) * d.w / n : d.x + d.w / 2 + (g.post ? 0 : i % 2 ? 5 : -5), y: flat ? d.y + d.h - 8 - (g.post ? 0 : i % 2 * 6) : d.y + (i + .8) * d.h / n,
    k: i % 2, late: 1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2), dx: flat ? (i < n / 2 ? -1 : 1) : 0, dy: flat ? 0 : i < n / 2 ? -1 : 1
  }));
};

Object.assign(P, {
  dungeonGate(d, k, list, shut, t) {
    const g = GATES[d.look];
    if (!g || !g.way) { old.dungeonGate.call(this, d, k, list, shut, t); return; }
    const c = this.ctx, flat = d.w > d.h;
    if (g.post) for (const [x, y] of flat ? [[d.x - 6, d.y + d.h - 4], [d.x + d.w + 6, d.y + d.h - 4]] : [[d.x + d.w / 2, d.y - 2], [d.x + d.w / 2, d.y + d.h + 14]]) {
      const [, q] = find(g.post) || [0, [0, 0, 48, 124]]; list.push([y, () => goods(c, g.post, x, y, q[2] / 2, q[3] - 9)]);
    }
    if (k <= 0) return;
    const wake = this.reduced ? 0 : 1;
    for (const q of gateRow(d)) {
      const u = clamp(k * 1.5 - q.late * .5, 0, 1); if (u <= 0) continue;
      list.push([q.y, () => {
        const f = find('chan_' + d.look + q.k); if (!f) return;
        const [img, [sx, sy, w, h]] = f, foot = 7, x = Math.round(q.x), y = Math.round(q.y), e = 1 - (1 - u) ** 3;
        if (g.glow) { const a = .22 + .08 * Math.sin(t * 5 + q.y) * wake, r = c.createRadialGradient(x, y - 26, 4, x, y - 26, 62); r.addColorStop(0, g.glow); r.addColorStop(1, g.glow + '00'); c.save(); c.globalAlpha = a * u; c.fillStyle = r; c.fillRect(x - 62, y - 88, 124, 124); c.restore(); }
        if (g.way === 'len') {      // out of the ground: only what is above it is drawn
          const up = Math.round((h - foot) * e + (u < 1 ? 0 : foot)); c.drawImage(img, sx, sy, w, up, x - Math.round(w / 2), y + foot - (u < 1 ? foot : 0) - up, w, up);
        } else if (g.way === 'phinh') {
          const over = u < 1 ? Math.sin(u * Math.PI) * .22 : 0, sway = Math.sin(t * 2.4 + q.y * .05 + q.x * .03) * .025 * wake, ww = Math.round(w * (.5 + .5 * e + over - sway)), hh = Math.round(h * (e + sway * 1.4)); c.drawImage(img, sx, sy, w, h, x - Math.round(ww / 2), y + foot - hh, ww, hh);
        } else {                    // rolled or pushed in from the nearer end
          const off = Math.round((1 - e) * 150), hop = wake * Math.round(Math.abs(Math.sin(e * 9)) * 7 * (1 - e)); c.save(); c.globalAlpha = Math.min(1, u * 4); c.drawImage(img, sx, sy, w, h, x + q.dx * off - Math.round(w / 2), y + q.dy * off + foot - h - hop, w, h); c.restore();
        }
      }]);
    }
  },
  // Where it will stand: a groove in the ground, or a little of what it is made of.
  gateFloor(d) {
    const g = GATES[d.look], c = this.ctx; if (!g?.way) return;
    const flat = d.w > d.h, line = (color, o, w) => { c.fillStyle = color; if (flat) c.fillRect(d.x - 4, d.y + d.h - 14 + o, d.w + 8, w); else c.fillRect(d.x + d.w / 2 - 6 + o, d.y - 4, w, d.h + 12); };
    if (g.floor) { for (const q of gateRow(d)) { c.save(); c.globalAlpha = .34; c.fillStyle = g.floor[1]; c.beginPath(); c.ellipse(q.x + (q.k ? 9 : -6), q.y - 2, 25 - q.k * 6, 10, 0, 0, TAU); c.fill(); c.fillStyle = g.floor[0]; c.beginPath(); c.ellipse(q.x + (q.k ? 7 : -9), q.y - 4, 15 - q.k * 4, 6, 0, 0, TAU); c.fill(); c.restore(); } return; }
    if (g.way === 'lan') { for (const o of [-16, 12]) { line('rgba(42, 26, 22, .3)', o, 6); line('rgba(255, 240, 210, .14)', o + 6, 2); } return; }
    line('rgba(14, 10, 22, .62)', 0, 12); line('rgba(255, 240, 210, .2)', 12, 2); line('rgba(0, 0, 0, .4)', 0, 3);
    for (const q of gateRow(d)) { c.fillStyle = '#0b0a14'; c.fillRect(Math.round(q.x) - 7, Math.round(q.y) - 5, 14, 8); }
  },
  dungeonStart(s) {
    old.dungeonStart.call(this, s);
    this.hunt = s.dg.hunt ? {fog: new Uint8Array(COLS * ROWS), pops: [], task: '', taskAt: 0, clueAt: 0} : null;
    if (!this.hunt) return;
    this.landPicture(s);
  },
  landPicture(s) {
    if (!this.hunt) return; this.hunt.drawn = false;
    // The land as a small picture for the map.
    const [grass, far, sand, dirt] = {rung: ['#4d8a4a', '#143226', '#c5a66c', '#8c704c'], dam: ['#3f7d5e', '#12303a', '#b5a06c', '#7a6a50'], samac: ['#d0b071', '#8c5030', '#e0c88c', '#a07a4c'],
      nhot: ['#7d76b6', '#4a1c46', '#e2cec8', '#ba8048'], bien: ['#9d7145', '#163260', '#c5a66c', '#9d7145'], phu: ['#55924b', '#1b1a2c', '#c5a66c', '#8c704c'], guong: ['#4a4580', '#15112c', '#807cac', '#6c6a84'], ho: ['#60a262', '#1b4534', '#c5a66c', '#8c704c'], mui: ['#82a08a', '#1f4c7c', '#d0c6c0', '#8c7c80'], dong: ['#a4b458', '#3e5826', '#d6aa72', '#a67446'],
      nhakhach: ['#8a5c3c', '#1a1220', '#c5a66c', '#8c704c'], maybay: ['#8ea2b4', '#4a3a6a', '#c5a66c', '#8c704c'], thaploa: ['#6a8a84', '#1b2a4a', '#c8b8b4', '#8c7c80']}[s.mapTheme] || ['#4d8a4a', '#143226', '#c5a66c', '#8c704c'];
    this.hunt.land = canvas(COLS, ROWS, (c, box) => { for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) box({v: far, w: {nhot: '#c84c68', bien: '#163260', guong: '#7a72bc', ho: '#429a9c', dong: '#5ea092'}[s.mapTheme] || '#2b6fa8', t: '#6f7088', f: '#8a5c3c', c: '#963e58', x: '#9d7145', s: sand, r: dirt, b: '#2d6139'}[s.terrain[x + y * COLS]] || grass, x, y, 1, 1); });
    this.hunt.veil = canvas(COLS, ROWS, () => {});
  },
  dungeonZoom(s) {
    if (!s.dg.hunt) return old.dungeonZoom.call(this, s);
    const boss = s.dg.boss >= 0 && s.players[s.dg.boss]?.alive;
    return (this.pad ? boss ? 1.02 : 1.12 : boss ? 1.04 : 1.14) * this.near;
  },
  // In a shut arena the picture stays inside it: what lies behind the gate is nobody's business now.
  dungeonFocus(s, target) {
    const at = old.dungeonFocus.call(this, s.dg.hunt ? awake(s) : s, target), r = s.dg.hunt?.ring; if (!r || !at) return at;
    const Z = this.dungeonZoom(s), w = this.W / Z / 2, h = this.H / Z / 2, hold = (v, a, b, q) => b - a < q * 2 ? (a + b) / 2 : clamp(v, a + q, b - q);
    return {...at, x: hold(at.x, (r[0] - 2) * T, (r[2] + 3) * T, w), y: hold(at.y, (r[1] - 3) * T, (r[3] + 3) * T, h)};
  },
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
    for (const d of s.plan.doors) if (d.look && !d.bare && inView(d.x + d.w / 2, d.y + d.h / 2, 200)) this.gateFloor(d);
    // The nearest line of them glints, so an eye that is looking finds it.
    const meP = s.players[this.me];
    if (meP && !h.met) for (const [x, y, , , , read] of h.tracks) if (!read && inView(x, y, 0)) { const u = (t * .8 + x * .013) % 1; c.fillStyle = `rgba(255, 226, 122, ${.5 * Math.sin(u * Math.PI)})`; c.fillRect(Math.round(x) - 2, Math.round(y - 4 - u * 16), 3, 3); }
    if (h.lair && inView(h.lair.x, h.lair.y, 140)) goods(c, 'xuong', h.lair.x, h.lair.y, 96, 44);
    for (const q of h.traps) if (inView(q.x, q.y, 60)) {
      const shut = q.off > 0; goods(c, shut ? 'bay1' : 'bay0', q.x, q.y, 38, 27);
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
    put(cx - 170, cy - 40, 120, () => goods(c, 'leu', cx - 228, cy - 120)); put(cx + 176, cy - 70, 120, () => goods(c, 'leu', cx + 118, cy - 150));
    put(cx + 12, cy - 60, 60, () => fire(c, cx + 12, cy - 60, this.reduced ? 0 : t, 1.5)); put(cx - 96, cy - 104, 100, () => flag(boxAt(c, cx - 96, cy - 104), t));
    for (const q of h.spots) if (q.k === 'cu') put(q.x, q.y + 10, 90, () => this.huntCaged(q, t));
    let word = null;
    if (s.dg.stairs) { this.gateOpen = Math.min(1, (this.gateOpen || 0) + dt * 1.6); put(s.dg.stairs.x, s.dg.stairs.y - 20, 160, () => { const R = Quests.RANKS[s.tale?.rank || Quests.get(h.quest)?.rank] || {}; word = gate(c, s.dg.stairs.x, s.dg.stairs.y - 20, t, this.gateOpen, 'VỀ HỘI', R.gate?.[3], R.gate); }); } else this.gateOpen = 0;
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
    if (!q.done) {
      const v = SpriteSheets.manifest.characters.chuyen.nguoi, k = Math.floor(t * 4) % 2; if (SpriteSheets.ready(v.file)) c.drawImage(SpriteSheets.images[v.file], (v.colOrder.indexOf('glad0') + k) * v.cellW, v.rowOrder.indexOf('phicong') * v.cellH, v.cellW, v.cellH, Math.round(q.x - v.anchor[0]), Math.round(q.y + 4 - v.anchor[1]), v.cellW, v.cellH);
      goods(c, 'cui0', q.x, q.y, 42, 58);
      this.outlined('CỨU VỚI!', q.x, q.y - 58 + Math.round(Math.sin(t * 5) * 2), '#8dffb0', 13);
      if (q.p > 0) { c.lineWidth = 8; c.strokeStyle = INK; c.beginPath(); c.arc(q.x, q.y - 18, 44, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#5fd35a'; c.beginPath(); c.arc(q.x, q.y - 18, 44, -Math.PI / 2, -Math.PI / 2 + TAU * q.p); c.stroke(); }
    } else goods(c, 'cui1', q.x, q.y, 42, 58);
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
    if (h.camp) { lamp(h.camp.x + 12, h.camp.y - 70, 340, 1); this.lampAdd?.(h.camp.x + 12, h.camp.y - 34, 340, 1); } this.trekLamps?.(s, lamp, t); if (s.dg.stairs) lamp(s.dg.stairs.x, s.dg.stairs.y - 50, 260, 1);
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
      this.outlined('Dấu chân dẫn tới ổ của nó. Vào ổ rồi thì đánh tới cùng.', X, low + 456, '#b9f0c4', this.fit(13));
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
      c.fillStyle = 'rgba(16, 12, 26, .84)'; c.fillRect(TX - w / 2, y, w, 28); c.fillStyle = hot ? '#ffffff' : '#ffcf40'; c.fillRect(TX - w / 2, y, w, 2); c.fillRect(TX - w / 2, y + 26, w, 2);
      glyph(c, crown, TX - w / 2 + 18, y + 14, '#ffcf40', 2);
      c.save(); c.beginPath(); c.rect(TX - w / 2 + 30, y, w - 34, 28); c.clip(); this.outlined(h.task, TX + 12, y + 14 + size * .36, '#f6eccb', size); c.restore();
      // Sun or moon: how far the day has gone.
      const bw = Math.min(150, w - 40), u = clamp(h.dark, 0, 1), bx = TX - bw / 2; c.fillStyle = INK; c.fillRect(bx - 1, y + 32, bw + 2, 6); c.fillStyle = '#ffcf40'; c.fillRect(bx, y + 33, bw * u, 4); c.fillStyle = u < 1 ? '#ffe27a' : '#cfe0ff'; c.beginPath(); c.arc(bx + bw * u, y + 35, 6, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      if (u > .8 && u < 1) this.outlined('Sắp tối. Đêm xuống là nó thức cả đêm', TX, y + 56, '#ffb27a', this.fit(12));
    }
  },
  // Arrows: a friend down, and the quarry once somebody has found out where it is. Signs and the way home one looks for oneself.
  dungeonArrows(s, me, t) {
    const h = s.dg.hunt;
    if (!h) { old.dungeonArrows.call(this, s, me, t); return; }
    const meP = s.players[me];
    if (!meP) return;
    const goals = [];
    for (const p of s.players) if (p.team === 'hero' && !p.away && p !== meP && !p.alive) goals.push([p.x, p.y, '#5fd35a', '+']);
    if (!s.dg.stairs && h.known) goals.push([h.x, h.y, '#ff5a4a', '!']);
    const c = this.ctx, Z = this.zoom / this.ui, W = this.hudW, H = this.hudH;
    for (const [x, y, color, mark] of goals) {
      const px = (x - this.camX) * Z, py = (y - this.camY) * Z;
      if (px > 24 && px < W - 24 && py > 24 && py < H - 24) continue;
      const a = Math.atan2(py - H / 2, px - W / 2), k = Math.min((W / 2 - 40) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 44) / Math.abs(Math.sin(a) || 1e-6)), ax = Math.round(W / 2 + Math.cos(a) * k), ay = Math.max(this.top.y + 92, Math.round(H / 2 + Math.sin(a) * k)), push = Math.sin(t * 6) * 3;
      c.save(); c.translate(ax + Math.cos(a) * push, ay + Math.sin(a) * push); c.rotate(a);
      c.fillStyle = INK; c.beginPath(); c.moveTo(21, 0); c.lineTo(-10, -16); c.lineTo(-5, 0); c.lineTo(-10, 16); c.closePath(); c.fill();
      c.fillStyle = color; c.beginPath(); c.moveTo(16, 0); c.lineTo(-6, -11); c.lineTo(-2, 0); c.lineTo(-6, 11); c.closePath(); c.fill(); c.restore();
      if (mark) this.outlined(mark, ax - Math.cos(a) * 18, ay - Math.sin(a) * 18 + 6, color, 16);
    }
  },
  // The map: the land itself, where somebody has been.
  dungeonMap(s, me, t, rx, ry, rw, rh, full) {
    const h = s.dg.hunt;
    if (!h) { old.dungeonMap.call(this, s, me, t, rx, ry, rw, rh, full); return; }
    const c = this.ctx, H = this.hunt, r0 = !full && h.ring, [a0, b0, a1, b1] = r0 ? [r0[0] - 2, r0[1] - 2, r0[2] + 3, r0[3] + 3] : s.plan.view || [0, 0, COLS, ROWS], wide = Math.max(a1 - a0, (b1 - b0) * rw / rh), tall = wide * rh / rw, u0 = (a0 + a1 - wide) / 2, v0 = (b0 + b1 - tall) / 2;
    const k = rw / wide, X = x => rx + (x / T - u0) * k, Y = y => ry + (y / T - v0) * k;
    let fresh = false;
    if (h.ring && !H.ringSeen) { H.ringSeen = fresh = true; for (let y = h.ring[1] - 1; y <= h.ring[3] + 1; y++) for (let x = h.ring[0] - 1; x <= h.ring[2] + 1; x++) if (x >= 0 && y >= 0 && x < COLS && y < ROWS) H.fog[x + y * COLS] = 1; }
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
    // The gate of an arena: red while it is shut.
    s.plan.doors.forEach((d, n) => { if (!d.look || !(s.dg.shut[n] === '1' || seen(d.x + d.w / 2, d.y + d.h / 2) && full)) return; const on = s.dg.shut[n] === '1', x = X(d.x), y = Y(d.y), w = Math.max(3, d.w / T * k), hh = Math.max(3, d.h / T * k); c.save(); c.beginPath(); c.rect(rx, ry, rw, rh); c.clip(); c.fillStyle = INK; c.fillRect(x - 1, y - 1, w + 2, hh + 2); c.fillStyle = on ? Math.floor(t * 3) % 2 ? '#ff7a5a' : '#ff5a4a' : '#dda83b'; c.fillRect(x, y, w, hh); c.restore(); });
    if (h.camp && !r0) dot(X(h.camp.x), Y(h.camp.y), '#ff9a3a', u * 2.5); this.trekMap?.(s, X, Y, dot, t, u, full);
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
      case 'khoasan': case 'mosan': {      // the arena shuts, and opens again
        const g = GATES[item] || GATES.van, on = type === 'khoasan', back = on ? 0 : 1; shout(on ? g.word : g.back, on ? '#ffb27a' : '#8dffb0');
        if (on) for (const n of g.noise) play(n); else play('mocong');
        if (!this.reduced && on) this.shake = Math.max(this.shake, .5);
        for (const d of this.s.plan.doors) if (d.look === item) {
          const row = g.way ? gateRow(d) : [{x: d.x + d.w / 2, y: d.y + d.h / 2}];
          for (const q of row) { if (q.k !== back) this.blast('bui', q.x, q.y - 4, 54, {heavy: on, wait: this.reduced ? 0 : (q.late || 0) * .18}); for (let n = 0; n < (this.reduced ? 1 : 4); n++) this.particles.push({x: q.x, y: q.y - 20, vx: (Math.random() - .5) * 190, vy: -50 - Math.random() * 130, g: 420, ttl: .6, life: .6, size: 4, color: g.bits[n % g.bits.length]}); }
        }
        return true;
      }
      case 'mathoi': if (close) pop('?', '#cfe6ff', 24, 1.2); return true;
      case 'sapbay': say('SẬP BẪY!', '#8df2ff', 1.6); play('cong'); this.blast('bui', x, y, 70, {heavy: true}); if (!this.reduced) this.shake = Math.max(this.shake, .5); return true;
      case 'dem': shout('ĐÊM XUỐNG · NÓ THỨC RỒI', '#cfe0ff'); play('trumRa'); return true;
      case 'vetrai': shout(item === 'cua' ? 'TỈNH DẬY TRƯỚC CỬA' : 'TỈNH DẬY Ở TRẠI', '#8dffb0'); play('co'); return true;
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
    const c = this.ctx, X = this.top.x, Y = Math.max(this.top.y + (s.dg.boss >= 0 ? 96 : 74), s.tale ? (this.goalEnd || 0) + 4 : 0),   // under whatever the story has written up there
      a = Math.min(1, this.banner.ttl * 2, (2.6 - this.banner.ttl) * 6), size = this.fit(24);
    c.save(); c.globalAlpha = a; c.font = '900 ' + size + 'px VN, sans-serif'; const w = c.measureText(this.banner.text).width; if (s.tale && this.onWords(X - w / 2 - 46, Y, w + 92, 38)) { c.restore(); return; }
    c.fillStyle = 'rgba(20, 16, 29, .6)'; c.fillRect(X - w / 2 - 46, Y, w + 92, 38); c.fillStyle = this.bannerColor; c.fillRect(X - w / 2 - 38, Y + 18, 24, 2); c.fillRect(X + w / 2 + 14, Y + 18, 24, 2);
    this.outlined(this.banner.text, X, Y + 19 + size * .36, this.bannerColor, size); c.restore();
  }
});
globalThis.HuntArt = {gate, swirl, base: old, goods, run, rise, piece, flame, COLD, fire, awake, night, boxAt};
})();
